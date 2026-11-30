import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { oAuthProxy } from "better-auth/plugins/oauth-proxy";
import { and, eq, inArray, isNotNull, ne } from "drizzle-orm";
import { logActivity } from "@/lib/activity";
import { db } from "@/lib/db";
import { groupMember, santaGroup, santaMatch } from "@/lib/db/schema";

/** How recent a sign-in must be before the account can be deleted. */
export const DELETE_ACCOUNT_MAX_SESSION_AGE_MS = 5 * 60 * 1000;

/** The emails that get the admin role: ADMIN_EMAILS, comma-separated, any case. */
function adminEmails() {
  return new Set(
    (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

// The hosts this deployment answers on. Vercel provides these at build and run
// time; locally there are none, so the dev server's address is used.
const vercelHosts = [
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_URL,
].filter((host): host is string => Boolean(host));

export const auth = betterAuth({
  appName: "Secret Santa",
  database: drizzleAdapter(db, { provider: "pg" }),

  baseURL: {
    allowedHosts: process.env.VERCEL ? vercelHosts : ["localhost:3000"],
  },

  // A failed or cancelled sign-in comes back to the app's own sign-in page.
  onAPIError: { errorURL: "/sign-in" },

  // Google is the only way in for real people. Email and password exists only
  // where ENABLE_PASSWORD_SIGN_IN is set (development), so test accounts can be
  // created without a Google login. It sends no email.
  emailAndPassword: {
    enabled: process.env.ENABLE_PASSWORD_SIGN_IN === "true",
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      prompt: "select_account",
    },
  },

  session: {
    // Better Auth refuses to list sessions older than `freshAge` (a day by
    // default), which would break the "where you're signed in" panel for every
    // returning user. The one dangerous action, deleting the account, checks
    // its own recency in the hook below instead. Don't "fix" this back.
    freshAge: 0,
  },

  user: {
    additionalFields: {
      // input: false is the security control: nobody can make themselves admin.
      role: { type: ["user", "admin"], required: false, defaultValue: "user", input: false },
    },
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => {
        // Groups they organise are deleted with them (cascade): record that.
        const organised = await db
          .select({ id: santaGroup.id })
          .from(santaGroup)
          .where(eq(santaGroup.organizerId, user.id));
        for (const group of organised) {
          await logActivity("group.deleted", { groupId: group.id, reason: "organiser deleted their account" }, user.id);
        }
        // In groups they
        // only belong to, a finished draw would be left with a hole in it, so
        // cancel it and let the organiser draw again.
        const drawn = await db
          .select({ groupId: santaGroup.id })
          .from(groupMember)
          .innerJoin(santaGroup, eq(santaGroup.id, groupMember.groupId))
          .where(
            and(
              eq(groupMember.userId, user.id),
              isNotNull(santaGroup.drawnAt),
              ne(santaGroup.organizerId, user.id),
            ),
          );
        const groupIds = drawn.map((row) => row.groupId);
        if (groupIds.length > 0) {
          await db.delete(santaMatch).where(inArray(santaMatch.groupId, groupIds));
          await db.update(santaGroup).set({ drawnAt: null }).where(inArray(santaGroup.id, groupIds));
          for (const groupId of groupIds) {
            await logActivity("draw.cancelled", { groupId, reason: "member deleted their account" });
          }
        }
      },
      afterDelete: async () => {
        await logActivity("account.deleted");
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        // Admin comes from an explicit list, never from who signed up first, and
        // only for an email the provider verified (Google). Test accounts made
        // with a password are never verified, so they can't claim an admin email.
        before: async (user) => {
          const isAdmin = user.emailVerified === true && adminEmails().has(user.email.trim().toLowerCase());
          return { data: { ...user, role: isAdmin ? "admin" : "user" } };
        },
        after: async (user) => {
          await logActivity("account.created", undefined, user.id);
        },
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/delete-user") return;
      // There's no password to confirm with, so deleting needs a recent sign-in.
      const session = await getSessionFromCtx(ctx);
      const signedInAt = session ? new Date(session.session.createdAt).getTime() : 0;
      if (Date.now() - signedInAt > DELETE_ACCOUNT_MAX_SESSION_AGE_MS) {
        throw new APIError("FORBIDDEN", {
          code: "SIGN_IN_AGAIN",
          message: "For your safety, sign in again before deleting your account.",
        });
      }
    }),
  },

  rateLimit: {
    enabled: true,
    storage: "database",
    customRules: { "/delete-user": { window: 60, max: 3 } },
  },

  plugins: [
    // Lets Google sign-in work on preview deployments by routing the callback
    // through production. Only set up where OAUTH_PROXY_SECRET exists.
    ...(process.env.OAUTH_PROXY_SECRET && process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? [
          oAuthProxy({
            productionURL: `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
            secret: process.env.OAUTH_PROXY_SECRET,
          }),
        ]
      : []),
    nextCookies(), // must stay last
  ],
});

export type Session = typeof auth.$Infer.Session;
