import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { handleOAuthUserInfo } from "better-auth/oauth2";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The real database isn't needed: the sign-up hook only asks how many users
// exist, so the mock answers that from `state.userCount`.
const state = vi.hoisted(() => ({ userCount: 0 }));

vi.mock("@/lib/db", () => ({
  db: {
    select: () => ({ from: async () => [{ n: state.userCount }] }),
    insert: () => ({ values: async () => undefined }),
  },
}));
vi.mock("@/lib/activity", () => ({ logActivity: async () => undefined }));

const OWNER = "owner@example.com";

/** A brand-new account as Better Auth hands it to the create hook. */
function newUser(email: string, emailVerified = true) {
  const now = new Date();
  return { id: crypto.randomUUID(), name: email, email, emailVerified, createdAt: now, updatedAt: now };
}

/** Runs the `user.create.before` hook and returns the role it assigns. */
async function roleOnSignUp(user: ReturnType<typeof newUser>) {
  const { auth } = await import("./auth");
  const before = auth.options.databaseHooks?.user?.create?.before;
  if (!before) throw new Error("no user.create.before hook");
  const result = await before(user);
  if (!result || typeof result !== "object") return undefined;
  return (result.data as { role?: string }).role;
}

describe("admin role on sign-up", () => {
  beforeEach(() => {
    vi.stubEnv("ADMIN_EMAILS", OWNER);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    state.userCount = 0;
  });

  it("does not make a stranger admin just because they signed up first", async () => {
    state.userCount = 0; // fresh database
    expect(await roleOnSignUp(newUser("stranger@example.com"))).not.toBe("admin");
  });

  it("does not make two simultaneous first sign-ups both admin", async () => {
    state.userCount = 0; // neither insert has landed when both hooks count
    const roles = await Promise.all([
      roleOnSignUp(newUser("first@example.com")),
      roleOnSignUp(newUser("second@example.com")),
    ]);
    expect(roles.filter((role) => role === "admin")).toHaveLength(0);
  });

  it("makes the owner admin even when someone else signed up first", async () => {
    state.userCount = 1; // a stranger got there before the owner
    expect(await roleOnSignUp(newUser(OWNER))).toBe("admin");
  });

  it("does not make an unverified account admin, even with the owner's email", async () => {
    // A password account can type any email; only Google verifies one.
    expect(await roleOnSignUp(newUser(OWNER, false))).toBe("user");
  });

  it("makes nobody admin when ADMIN_EMAILS isn't set", async () => {
    vi.stubEnv("ADMIN_EMAILS", undefined);
    expect(await roleOnSignUp(newUser(OWNER))).toBe("user");
  });

  it("reads a comma-separated list, ignoring case and spaces", async () => {
    vi.stubEnv("ADMIN_EMAILS", " Someone@Example.com ,  OWNER@example.COM ");
    expect(await roleOnSignUp(newUser(OWNER))).toBe("admin");
    expect(await roleOnSignUp(newUser("someone@example.com"))).toBe("admin");
    expect(await roleOnSignUp(newUser("example.com"))).toBe("user");
  });
});

type Row = Record<string, unknown>;

/**
 * The app's own auth rules (account linking, hooks, the admin rule) on an
 * in-memory database, so sign-ups and Google sign-ins really run end to end.
 */
async function appAuthInMemory() {
  const { auth } = await import("./auth");
  const tables: Record<string, Row[]> = { user: [], session: [], account: [], verification: [] };
  const instance = betterAuth({
    database: memoryAdapter(tables),
    secret: "a-test-secret-that-is-long-enough-to-be-used",
    baseURL: "http://localhost:3000",
    emailAndPassword: auth.options.emailAndPassword,
    socialProviders: { google: { clientId: "test", clientSecret: "test" } },
    account: auth.options.account,
    user: { additionalFields: auth.options.user.additionalFields },
    databaseHooks: auth.options.databaseHooks,
    hooks: auth.options.hooks,
  });

  /** What Better Auth does once Google hands back a verified profile. */
  async function signInWithGoogle(email: string, googleId = crypto.randomUUID()) {
    const context = await instance.$context;
    return handleOAuthUserInfo({ context, headers: new Headers() } as never, {
      userInfo: { id: googleId, email, emailVerified: true, name: "From Google", image: null },
      account: { providerId: "google", accountId: googleId },
    });
  }

  const accountsOf = (userId: unknown) =>
    tables.account.filter((row) => row.userId === userId).map((row) => row.providerId);
  const sessionsOf = (userId: unknown) => tables.session.filter((row) => row.userId === userId).length;

  return { api: instance.api, tables, signInWithGoogle, accountsOf, sessionsOf };
}

describe("email and password sign-in", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("won't let Google sign in to a password account someone made with that email", async () => {
    const app = await appAuthInMemory();
    // Someone makes a password account with another person's Gmail address.
    const squatter = await app.api.signUpEmail({
      body: { name: "Not really Gran", email: "gran@gmail.com", password: "squatters-password" },
    });
    const sessionsBefore = app.sessionsOf(squatter.user.id);

    // The real owner signs in with Google, which says the address is theirs.
    const result = await app.signInWithGoogle("gran@gmail.com");

    expect(result.error).toBe("account not linked"); // /sign-in?error=account_not_linked
    expect(result.data).toBeNull();
    expect(app.accountsOf(squatter.user.id)).toEqual(["credential"]); // Google wasn't attached
    expect(app.sessionsOf(squatter.user.id)).toBe(sessionsBefore); // and nobody got signed in
  });

  it("keeps signing returning Google users in as themselves", async () => {
    const app = await appAuthInMemory();
    const first = await app.signInWithGoogle("cousin@gmail.com", "google-cousin");
    const again = await app.signInWithGoogle("cousin@gmail.com", "google-cousin");
    expect(first.error).toBeNull();
    expect(again.error).toBeNull();
    expect(again.data?.user.id).toBe(first.data?.user.id);
    expect(app.accountsOf(first.data?.user.id)).toEqual(["google"]);
  });

  it("pins the linking guard rather than trusting a library default", async () => {
    const { auth } = await import("./auth");
    expect(auth.options.account.accountLinking.disableImplicitLinking).toBe(true);
  });

  it("never makes a password account admin, even with an admin email", async () => {
    vi.stubEnv("ADMIN_EMAILS", OWNER);
    const app = await appAuthInMemory();
    const { user } = await app.api.signUpEmail({
      body: { name: "Owner?", email: OWNER, password: "long-enough-password" },
    });
    expect(app.tables.user.find((row) => row.id === user.id)?.role).toBe("user");
  });

  it("rate limits email sign-in and sign-up explicitly", async () => {
    const { auth } = await import("./auth");
    const rules = auth.options.rateLimit.customRules;
    expect(rules["/sign-in/email"]).toEqual({ window: 10, max: 3 });
    expect(rules["/sign-up/email"]).toEqual({ window: 10, max: 3 });
    expect(rules["/delete-user"]).toBeDefined();
  });

  it("asks for a real name on sign-up, checked on the server", async () => {
    const app = await appAuthInMemory();
    const signUp = (name: string, email: string) =>
      app.api.signUpEmail({ body: { name, email, password: "long-enough-password" } });

    await expect(signUp("   ", "blank@example.com")).rejects.toMatchObject({
      body: { code: "INVALID_NAME" },
    });
    await expect(signUp("x".repeat(61), "long@example.com")).rejects.toMatchObject({
      body: { code: "INVALID_NAME" },
    });
    const { user } = await signUp("  Gran  ", "gran@example.com");
    expect(user.name).toBe("Gran");
  });

  it("refuses a password shorter than 8 characters", async () => {
    const app = await appAuthInMemory();
    await expect(
      app.api.signUpEmail({ body: { name: "Gran", email: "short@example.com", password: "1234567" } }),
    ).rejects.toMatchObject({ body: { code: "PASSWORD_TOO_SHORT" } });
  });
});
