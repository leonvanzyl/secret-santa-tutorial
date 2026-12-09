"use server";

import { and, eq, inArray, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { logActivity } from "@/lib/activity";
import { db } from "@/lib/db";
import {
  coupleRule,
  groupMember,
  santaGroup,
  santaMatch,
  wishlistItem,
} from "@/lib/db/schema";
import { drawNames } from "@/lib/draw";
import { isUuid } from "@/lib/groups";
import { requireUser } from "@/lib/session";
import { dateOnly, FormError, inviteCode, link, text } from "@/lib/validation";

/** `field` names the input the error is about, when the action can tell. */
export type ActionState = { error?: string; field?: string; ok?: boolean };

/** Runs a form action and turns validation problems into a message for the form. */
async function attempt(run: () => Promise<void>): Promise<ActionState> {
  try {
    await run();
    return { ok: true };
  } catch (error) {
    if (error instanceof FormError) return { error: error.message, field: error.field };
    throw error;
  }
}

async function loadMembership(groupId: string, userId: string) {
  if (!isUuid(groupId)) notFound();
  const [row] = await db
    .select({ group: santaGroup, member: groupMember })
    .from(santaGroup)
    .innerJoin(
      groupMember,
      and(eq(groupMember.groupId, santaGroup.id), eq(groupMember.userId, userId)),
    )
    .where(eq(santaGroup.id, groupId));
  if (!row) notFound();
  return row;
}

async function requireOrganizer(groupId: string) {
  const session = await requireUser();
  const { group, member } = await loadMembership(groupId, session.user.id);
  if (group.organizerId !== session.user.id) notFound();
  return { session, group, member };
}

function readGroupFields(form: FormData) {
  return {
    name: text(form, "name", "The group name", 80, true)!,
    budget: text(form, "budget", "The spending limit", 40),
    exchangeDate: dateOnly(form, "exchangeDate"),
    note: text(form, "note", "The note", 500),
  };
}

// ---------------------------------------------------------------- groups

export async function createGroup(_: ActionState, form: FormData): Promise<ActionState> {
  const session = await requireUser();
  let groupId = "";
  const result = await attempt(async () => {
    const fields = readGroupFields(form);
    groupId = await db.transaction(async (tx) => {
      const [group] = await tx
        .insert(santaGroup)
        .values({ ...fields, organizerId: session.user.id, inviteCode: inviteCode() })
        .returning({ id: santaGroup.id });
      await tx.insert(groupMember).values({ groupId: group.id, userId: session.user.id });
      return group.id;
    });
    await logActivity("group.created", { groupId }, session.user.id);
  });
  if (result.error) return result;
  redirect(`/groups/${groupId}`);
}

export async function updateGroup(
  groupId: string,
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const { session } = await requireOrganizer(groupId);
  const result = await attempt(async () => {
    await db.update(santaGroup).set(readGroupFields(form)).where(eq(santaGroup.id, groupId));
    await logActivity("group.updated", { groupId }, session.user.id);
  });
  if (result.error) return result;
  redirect(`/groups/${groupId}`);
}

export async function deleteGroup(groupId: string) {
  const { session } = await requireOrganizer(groupId);
  await db.delete(santaGroup).where(eq(santaGroup.id, groupId));
  await logActivity("group.deleted", { groupId }, session.user.id);
  redirect("/groups");
}

// ---------------------------------------------------------------- membership

export async function joinGroup(code: string): Promise<ActionState> {
  const session = await requireUser(`/invite/${code}`);
  const [group] = await db
    .select({ id: santaGroup.id, drawnAt: santaGroup.drawnAt })
    .from(santaGroup)
    .where(eq(santaGroup.inviteCode, code));
  if (!group) return { error: "This invite link doesn't work any more. Ask the organiser for a new one." };

  const [existing] = await db
    .select({ id: groupMember.id })
    .from(groupMember)
    .where(and(eq(groupMember.groupId, group.id), eq(groupMember.userId, session.user.id)));

  if (!existing) {
    if (group.drawnAt) {
      return { error: "Names have already been drawn for this group, so it can't take anyone new." };
    }
    await db
      .insert(groupMember)
      .values({ groupId: group.id, userId: session.user.id })
      .onConflictDoNothing();
    await logActivity("member.joined", { groupId: group.id }, session.user.id);
  }
  redirect(`/groups/${group.id}`);
}

export async function leaveGroup(groupId: string): Promise<ActionState> {
  const session = await requireUser();
  const { group, member } = await loadMembership(groupId, session.user.id);
  if (group.organizerId === session.user.id) {
    return { error: "You're the organiser. Delete the group instead if it's no longer needed." };
  }
  if (group.drawnAt) {
    return { error: "Names have been drawn, so you can't leave now. Ask the organiser to cancel the draw first." };
  }
  await db.delete(groupMember).where(eq(groupMember.id, member.id));
  await logActivity("member.left", { groupId }, session.user.id);
  redirect("/groups");
}

export async function removeMember(groupId: string, memberId: string): Promise<ActionState> {
  const { session, group, member: me } = await requireOrganizer(groupId);
  if (!isUuid(memberId) || memberId === me.id) return { error: "You can't remove yourself." };

  await db.transaction(async (tx) => {
    // Taking someone out after the draw leaves a hole in it, so the draw is undone.
    if (group.drawnAt) {
      await tx.delete(santaMatch).where(eq(santaMatch.groupId, groupId));
      await tx.update(santaGroup).set({ drawnAt: null }).where(eq(santaGroup.id, groupId));
    }
    await tx
      .delete(groupMember)
      .where(and(eq(groupMember.id, memberId), eq(groupMember.groupId, groupId)));
  });
  await logActivity(
    "member.removed",
    { groupId, drawCancelled: Boolean(group.drawnAt) },
    session.user.id,
  );
  revalidatePath(`/groups/${groupId}`);
  return { ok: true };
}

// ---------------------------------------------------------------- wish lists

function readWish(form: FormData) {
  return {
    title: text(form, "title", "The wish", 120, true)!,
    url: link(form, "url"),
    note: text(form, "note", "The note", 300),
  };
}

export async function addWish(groupId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const session = await requireUser();
  const { member } = await loadMembership(groupId, session.user.id);
  const result = await attempt(async () => {
    await db.insert(wishlistItem).values({ ...readWish(form), memberId: member.id });
    await logActivity("wish.added", { groupId }, session.user.id);
  });
  revalidatePath(`/groups/${groupId}`);
  return result;
}

/** The item, only if it belongs to the signed-in person. */
async function ownWish(itemId: string, userId: string) {
  if (!isUuid(itemId)) notFound();
  const [row] = await db
    .select({ id: wishlistItem.id, groupId: groupMember.groupId })
    .from(wishlistItem)
    .innerJoin(groupMember, eq(groupMember.id, wishlistItem.memberId))
    .where(and(eq(wishlistItem.id, itemId), eq(groupMember.userId, userId)));
  if (!row) notFound();
  return row;
}

export async function updateWish(itemId: string, _: ActionState, form: FormData): Promise<ActionState> {
  const session = await requireUser();
  const item = await ownWish(itemId, session.user.id);
  const result = await attempt(async () => {
    await db.update(wishlistItem).set(readWish(form)).where(eq(wishlistItem.id, item.id));
    await logActivity("wish.updated", { groupId: item.groupId }, session.user.id);
  });
  revalidatePath(`/groups/${item.groupId}`);
  return result;
}

export async function deleteWish(itemId: string): Promise<ActionState> {
  const session = await requireUser();
  const item = await ownWish(itemId, session.user.id);
  await db.delete(wishlistItem).where(eq(wishlistItem.id, item.id));
  await logActivity("wish.removed", { groupId: item.groupId }, session.user.id);
  revalidatePath(`/groups/${item.groupId}`);
  return { ok: true };
}

// ---------------------------------------------------------------- couple rules

export async function addCoupleRule(
  groupId: string,
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const { session, group } = await requireOrganizer(groupId);
  if (group.drawnAt) return { error: "Cancel the draw before changing the rules." };

  const a = String(form.get("memberA") ?? "");
  const b = String(form.get("memberB") ?? "");
  if (!isUuid(a) || !isUuid(b)) return { error: "Pick two people." };
  if (a === b) return { error: "Pick two different people." };

  const found = await db
    .select({ id: groupMember.id })
    .from(groupMember)
    .where(and(eq(groupMember.groupId, groupId), inArray(groupMember.id, [a, b])));
  if (found.length !== 2) return { error: "Both people need to be in this group." };

  const [memberAId, memberBId] = a < b ? [a, b] : [b, a];
  await db.insert(coupleRule).values({ groupId, memberAId, memberBId }).onConflictDoNothing();
  await logActivity("rule.added", { groupId }, session.user.id);
  revalidatePath(`/groups/${groupId}`);
  return { ok: true };
}

export async function removeCoupleRule(groupId: string, ruleId: string): Promise<ActionState> {
  const { session, group } = await requireOrganizer(groupId);
  if (group.drawnAt) return { error: "Cancel the draw before changing the rules." };
  if (!isUuid(ruleId)) notFound();
  await db
    .delete(coupleRule)
    .where(and(eq(coupleRule.id, ruleId), eq(coupleRule.groupId, groupId)));
  await logActivity("rule.removed", { groupId }, session.user.id);
  revalidatePath(`/groups/${groupId}`);
  return { ok: true };
}

// ---------------------------------------------------------------- the draw

export async function drawGroupNames(groupId: string): Promise<ActionState> {
  const { session } = await requireOrganizer(groupId);

  const outcome: ActionState & { people?: number } = await db.transaction(async (tx) => {
    const members = await tx
      .select({ id: groupMember.id })
      .from(groupMember)
      .where(eq(groupMember.groupId, groupId));
    const rules = await tx
      .select({ memberAId: coupleRule.memberAId, memberBId: coupleRule.memberBId })
      .from(coupleRule)
      .where(eq(coupleRule.groupId, groupId));

    const result = drawNames(members.map((m) => m.id), rules);
    if (!result.ok) {
      return {
        error:
          result.reason === "too-few"
            ? "You need at least three people to draw names. Invite a few more first."
            : "With these couple rules there's no way to draw names. Remove a rule or invite more people.",
      };
    }

    // Claim the draw, so two clicks can't both draw.
    const [claimed] = await tx
      .update(santaGroup)
      .set({ drawnAt: new Date() })
      .where(and(eq(santaGroup.id, groupId), isNull(santaGroup.drawnAt)))
      .returning({ id: santaGroup.id });
    if (!claimed) return { error: "Names have already been drawn." };

    await tx.insert(santaMatch).values(result.pairs.map((p) => ({ ...p, groupId })));
    return { ok: true, people: members.length };
  });

  if (outcome.error) return { error: outcome.error };

  // Never log who drew whom: only that it happened.
  await logActivity("names.drawn", { groupId, people: outcome.people }, session.user.id);
  revalidatePath(`/groups/${groupId}`);
  return { ok: true };
}

export async function cancelDraw(groupId: string): Promise<ActionState> {
  const { session, group } = await requireOrganizer(groupId);
  if (!group.drawnAt) return { ok: true };
  await db.transaction(async (tx) => {
    await tx.delete(santaMatch).where(eq(santaMatch.groupId, groupId));
    await tx.update(santaGroup).set({ drawnAt: null }).where(eq(santaGroup.id, groupId));
  });
  await logActivity("draw.cancelled", { groupId, reason: "organiser" }, session.user.id);
  revalidatePath(`/groups/${groupId}`);
  return { ok: true };
}
