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
    // A password test account can type any email; only Google verifies one.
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
