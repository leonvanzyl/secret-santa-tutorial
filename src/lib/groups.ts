import "server-only";
import { and, asc, count, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  coupleRule,
  groupMember,
  santaGroup,
  santaMatch,
  user,
  wishlistItem,
} from "@/lib/db/schema";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: string) => UUID.test(value);

export type WishItem = { id: string; title: string; url: string | null; note: string | null };

/** The groups this person belongs to, newest first. */
export async function listGroupsForUser(userId: string) {
  const groups = await db
    .select({
      id: santaGroup.id,
      name: santaGroup.name,
      budget: santaGroup.budget,
      exchangeDate: santaGroup.exchangeDate,
      drawnAt: santaGroup.drawnAt,
      organizerId: santaGroup.organizerId,
    })
    .from(groupMember)
    .innerJoin(santaGroup, eq(santaGroup.id, groupMember.groupId))
    .where(eq(groupMember.userId, userId))
    .orderBy(desc(santaGroup.createdAt));

  if (groups.length === 0) return [];

  const counts = await db
    .select({ groupId: groupMember.groupId, n: count() })
    .from(groupMember)
    .where(inArray(groupMember.groupId, groups.map((g) => g.id)))
    .groupBy(groupMember.groupId);
  const countBy = new Map(counts.map((c) => [c.groupId, c.n]));

  return groups.map((g) => ({
    ...g,
    memberCount: countBy.get(g.id) ?? 0,
    isOrganizer: g.organizerId === userId,
  }));
}

/**
 * Everything one member may see about a group. Returns null when the person
 * isn't in it, so the page can 404 rather than reveal the group exists.
 * The only match included is the viewer's own.
 */
export async function getGroupForMember(groupId: string, userId: string) {
  if (!isUuid(groupId)) return null;

  const [[group], members] = await Promise.all([
    db.select().from(santaGroup).where(eq(santaGroup.id, groupId)),
    db
      .select({
        id: groupMember.id,
        userId: groupMember.userId,
        joinedAt: groupMember.joinedAt,
        name: user.name,
        image: user.image,
      })
      .from(groupMember)
      .innerJoin(user, eq(user.id, groupMember.userId))
      .where(eq(groupMember.groupId, groupId))
      .orderBy(asc(groupMember.joinedAt)),
  ]);
  if (!group) return null;

  const me = members.find((m) => m.userId === userId);
  if (!me) return null;

  const [items, rules, [matchRow]] = await Promise.all([
    db
      .select({
        id: wishlistItem.id,
        memberId: wishlistItem.memberId,
        title: wishlistItem.title,
        url: wishlistItem.url,
        note: wishlistItem.note,
      })
      .from(wishlistItem)
      .where(inArray(wishlistItem.memberId, members.map((m) => m.id)))
      .orderBy(asc(wishlistItem.createdAt)),
    db
      .select({ id: coupleRule.id, memberAId: coupleRule.memberAId, memberBId: coupleRule.memberBId })
      .from(coupleRule)
      .where(eq(coupleRule.groupId, groupId)),
    // Only the viewer's own match is ever read.
    group.drawnAt
      ? db
          .select({ receiverId: santaMatch.receiverId })
          .from(santaMatch)
          .where(and(eq(santaMatch.groupId, groupId), eq(santaMatch.giverId, me.id)))
      : Promise.resolve([]),
  ]);

  const wishesBy = new Map<string, WishItem[]>();
  for (const { memberId, ...item } of items) {
    wishesBy.set(memberId, [...(wishesBy.get(memberId) ?? []), item]);
  }

  const receiver = matchRow && members.find((m) => m.id === matchRow.receiverId);
  const myMatch = receiver
    ? {
        memberId: receiver.id,
        name: receiver.name,
        image: receiver.image,
        wishes: wishesBy.get(receiver.id) ?? [],
      }
    : null;

  return {
    group,
    me,
    isOrganizer: group.organizerId === userId,
    members: members.map((m) => ({ ...m, wishes: wishesBy.get(m.id) ?? [] })),
    rules,
    myMatch,
  };
}

/** What a signed-out visitor holding an invite link may see. */
export async function getInvitePreview(code: string) {
  if (!/^[A-Za-z0-9]{6,32}$/.test(code)) return null;
  const [group] = await db
    .select({
      id: santaGroup.id,
      name: santaGroup.name,
      budget: santaGroup.budget,
      exchangeDate: santaGroup.exchangeDate,
      drawnAt: santaGroup.drawnAt,
      organizerName: user.name,
    })
    .from(santaGroup)
    .innerJoin(user, eq(user.id, santaGroup.organizerId))
    .where(eq(santaGroup.inviteCode, code));
  if (!group) return null;

  const [{ n }] = await db
    .select({ n: count() })
    .from(groupMember)
    .where(eq(groupMember.groupId, group.id));

  return { ...group, memberCount: n };
}

export function formatExchangeDate(date: string | null) {
  if (!date) return null;
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
