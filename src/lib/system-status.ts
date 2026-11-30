import "server-only";
import { count, desc, eq, isNotNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { activityLog, santaGroup, user } from "@/lib/db/schema";
import { getSiteUrl } from "@/lib/site";

export type Check = { name: string; ready: boolean; hint: string };

/** What's configured. Presence only: never a value, never part of one. */
export async function getSystemStatus() {
  let database = false;
  try {
    await db.execute(sql`select 1`);
    database = true;
  } catch {
    database = false;
  }

  const checks: Check[] = [
    { name: "Database", ready: database, hint: "DATABASE_URL, set by the Neon integration on Vercel" },
    {
      name: "Google sign-in",
      ready: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
      hint: "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET",
    },
    {
      name: "Session signing secret",
      ready: Boolean(process.env.BETTER_AUTH_SECRET),
      hint: "BETTER_AUTH_SECRET",
    },
    {
      name: "Google sign-in on preview deployments",
      ready: Boolean(process.env.OAUTH_PROXY_SECRET) || !process.env.VERCEL,
      hint: "OAUTH_PROXY_SECRET, the same value in preview and production",
    },
  ];

  return {
    checks,
    environment: process.env.VERCEL_ENV ?? "local",
    siteUrl: getSiteUrl(),
    testSignIn: process.env.ENABLE_PASSWORD_SIGN_IN === "true",
  };
}

export async function getTotals() {
  const [[people], [groups], [drawn]] = await Promise.all([
    db.select({ n: count() }).from(user),
    db.select({ n: count() }).from(santaGroup),
    db.select({ n: count() }).from(santaGroup).where(isNotNull(santaGroup.drawnAt)),
  ]);
  return { people: people.n, groups: groups.n, drawn: drawn.n };
}

export async function getRecentActivity(limit = 200) {
  return db
    .select({
      id: activityLog.id,
      action: activityLog.action,
      detail: activityLog.detail,
      createdAt: activityLog.createdAt,
      userName: user.name,
    })
    .from(activityLog)
    .leftJoin(user, eq(user.id, activityLog.userId))
    .orderBy(desc(activityLog.createdAt))
    .limit(limit);
}

/** The log's verbs, in plain words. */
export const actionLabels: Record<string, string> = {
  "account.created": "Created an account",
  "account.deleted": "Deleted their account",
  "group.created": "Started a group",
  "group.updated": "Edited a group",
  "group.deleted": "Deleted a group",
  "member.joined": "Joined a group",
  "member.left": "Left a group",
  "member.removed": "Removed someone from a group",
  "rule.added": "Added a couple rule",
  "rule.removed": "Removed a couple rule",
  "wish.added": "Added a wish",
  "wish.updated": "Edited a wish",
  "wish.removed": "Removed a wish",
  "names.drawn": "Drew names",
  "draw.cancelled": "Cancelled a draw",
};
