import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

const app = "https://secret-santa.example";

/** What the sign-in page receives as `next` for a given query string, already decoded. */
const nextFrom = (query: string) => new URLSearchParams(query).get("next") ?? undefined;

/** Where a browser ends up when the page redirects to `path`. */
const landsOn = (path: string) => new URL(path, `${app}/sign-in`).origin;

describe("sign-in return path (?next=)", () => {
  it("keeps same-site paths so people come back where they started", () => {
    for (const path of ["/groups", "/invite/AbC123xyz789", "/settings/account", "/groups/1?tab=wishes#me"]) {
      expect(safeNext(path)).toBe(path);
    }
  });

  it("falls back to /groups when there's nothing usable", () => {
    expect(safeNext(undefined)).toBe("/groups");
    expect(safeNext("")).toBe("/groups");
    expect(safeNext("groups")).toBe("/groups");
  });

  // Each of these is a link on the real domain that would send a signed-in visitor elsewhere.
  const offSite = [
    "next=//evil.example",
    "next=/%5Cevil.example", // /\evil.example: browsers read \ as /
    "next=/%5C/evil.example", // /\/evil.example
    "next=/%09/evil.example", // /<tab>/evil.example: URL parsing drops the tab
    "next=/.//evil.example", // normalises to //evil.example
    "next=/%252e//evil.example", // /%2e//evil.example: %2e is a dot segment too
    "next=https://evil.example",
    "next=https:evil.example",
  ];

  it.each(offSite)("refuses %s and sends people to /groups instead", (query) => {
    const next = nextFrom(query);
    expect(safeNext(next)).toBe("/groups");
    expect(landsOn(safeNext(next))).toBe(app);
  });

  it("still lands on this site when the value arrives percent-encoded", () => {
    expect(landsOn(safeNext("/%5Cevil.example"))).toBe(app);
  });

  it("checks the first value when ?next= is repeated", () => {
    expect(safeNext(["/\\evil.example", "/groups"])).toBe("/groups");
  });
});
