import { and, eq, inArray } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { groupMember, santaGroup, santaMatch, user, wishlistItem } from "@/lib/db/schema";

/** "Download my data": the signed-in person's own rows, as JSON. */
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return new Response("Sign in first.", { status: 401 });

  const memberships = await db
    .select({
      memberId: groupMember.id,
      joinedAt: groupMember.joinedAt,
      groupId: santaGroup.id,
      name: santaGroup.name,
      budget: santaGroup.budget,
      exchangeDate: santaGroup.exchangeDate,
      organizerId: santaGroup.organizerId,
      drawnAt: santaGroup.drawnAt,
    })
    .from(groupMember)
    .innerJoin(santaGroup, eq(santaGroup.id, groupMember.groupId))
    .where(eq(groupMember.userId, session.user.id));

  const memberIds = memberships.map((m) => m.memberId);
  const [wishes, matches] = memberIds.length
    ? await Promise.all([
        db
          .select({
            memberId: wishlistItem.memberId,
            title: wishlistItem.title,
            url: wishlistItem.url,
            note: wishlistItem.note,
            createdAt: wishlistItem.createdAt,
          })
          .from(wishlistItem)
          .where(inArray(wishlistItem.memberId, memberIds)),
        // Only matches where this person is the giver: their own match, nobody else's.
        db
          .select({ giverId: santaMatch.giverId, receiverName: user.name })
          .from(santaMatch)
          .innerJoin(groupMember, eq(groupMember.id, santaMatch.receiverId))
          .innerJoin(user, eq(user.id, groupMember.userId))
          .where(and(inArray(santaMatch.giverId, memberIds))),
      ])
    : [[], []];

  const data = {
    exportedAt: new Date().toISOString(),
    account: {
      name: session.user.name,
      email: session.user.email,
      createdAt: session.user.createdAt,
    },
    groups: memberships.map((m) => ({
      name: m.name,
      budget: m.budget,
      exchangeDate: m.exchangeDate,
      youOrganise: m.organizerId === session.user.id,
      joinedAt: m.joinedAt,
      namesDrawnAt: m.drawnAt,
      youAreBuyingFor: matches.find((x) => x.giverId === m.memberId)?.receiverName ?? null,
      yourWishList: wishes
        .filter((w) => w.memberId === m.memberId)
        .map(({ title, url, note, createdAt }) => ({ title, url, note, createdAt })),
    })),
  };

  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="secret-santa-my-data.json"',
      "Cache-Control": "no-store",
    },
  });
}
