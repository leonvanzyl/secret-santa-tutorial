import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { oAuthProxy } from "better-auth/plugins/oauth-proxy";
import { and, eq, inArray, isNotNull, ne } from "drizzle-orm";
import { logActivity } from "@/lib/activity";
import { db } from "@/lib/db";
import { groupMember, santaGroup, santaMatch } from "@/lib/db/schema";
import { signUpNameProblem } from "@/lib/validation";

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

  // Two ways in: Google, or an email and a password for anyone without a Google
  // account. No email is ever sent (there's no sender yet), so a password
  // account's email is never verified and there's no password reset.
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },

  account: {
    accountLinking: {
      // Account-takeover guard. Anyone can make a password account with any
      // email, including someone else's Gmail address, because nothing verifies
      // it. If Google sign-in then quietly linked to that account, the real
      // owner would sign in to it while whoever made it kept their password.
      // So Google is never linked to an existing account by email: a Google
      // sign-in whose email already has a password account is refused with
      // `account_not_linked`, and /sign-in explains what to do. Better Auth's
      // `requireLocalEmailVerified` default also blocks this today, but that's
      // a default that can change between versions; this setting can't drift.
      // Covered by auth.test.ts. Don't remove it.
      disableImplicitLinking: true,
    },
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
        // only for an email the provider verified (Google). Accounts made with a
        // password are never verified, so they can't claim an admin email.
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
      if (ctx.path === "/sign-up/email") {
        // The same rule as the profile form, checked here so the API can't skip it.
        const problem = signUpNameProblem(ctx.body?.name);
        if (problem) throw new APIError("BAD_REQUEST", { code: "INVALID_NAME", message: problem });
        return { context: { body: { ...ctx.body, name: String(ctx.body.name).trim() } } };
      }
      if (ctx.path !== "/delete-user") return;
      // Google accounts have no password to confirm with, so deleting any
      // account needs a recent sign-in instead.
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
    customRules: {
      // Better Auth limits these by default; pinned here so an upgrade can't
      // quietly lift the brake on password guessing. Three tries per 10 seconds
      // per IP: a family signing up on one home connection waits seconds, not minutes.
      "/sign-in/email": { window: 10, max: 3 },
      "/sign-up/email": { window: 10, max: 3 },
      "/delete-user": { window: 60, max: 3 },
    },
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
