import { describe, expect, it } from "vitest";
import { drawNames, pairKey } from "./draw";

const people = (n: number) => Array.from({ length: n }, (_, i) => `member-${i}`);

/** A seeded random source, so a failure can be reproduced. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 2 ** 32;
    return state / 2 ** 32;
  };
}

describe("drawNames", () => {
  it("needs at least three people", () => {
    expect(drawNames(people(2), [])).toEqual({ ok: false, reason: "too-few" });
  });

  it("gives everyone exactly one person to buy for, never themselves", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const members = people(3 + (seed % 8));
      const result = drawNames(members, [], seeded(seed));
      if (!result.ok) throw new Error(`no draw for seed ${seed}`);

      expect(result.pairs.map((p) => p.giverId).sort()).toEqual([...members].sort());
      expect(result.pairs.map((p) => p.receiverId).sort()).toEqual([...members].sort());
      for (const pair of result.pairs) expect(pair.giverId).not.toBe(pair.receiverId);
    }
  });

  it("never pairs a couple, in either direction", () => {
    const members = people(6);
    const rules = [
      { memberAId: "member-0", memberBId: "member-1" },
      { memberAId: "member-2", memberBId: "member-3" },
    ];
    const blocked = new Set(rules.map((r) => pairKey(r.memberAId, r.memberBId)));

    for (let seed = 1; seed <= 200; seed++) {
      const result = drawNames(members, rules, seeded(seed));
      if (!result.ok) throw new Error(`no draw for seed ${seed}`);
      for (const { giverId, receiverId } of result.pairs) {
        expect(blocked.has(pairKey(giverId, receiverId))).toBe(false);
      }
    }
  });

  it("says so when the couple rules leave no possible draw", () => {
    // With three people and one couple, both halves of the couple would have
    // to buy for the third person.
    const result = drawNames(people(3), [{ memberAId: "member-0", memberBId: "member-1" }]);
    expect(result).toEqual({ ok: false, reason: "impossible" });
  });

  it("doesn't always produce the same draw", () => {
    const members = people(6);
    const draws = new Set<string>();
    for (let seed = 1; seed <= 50; seed++) {
      const result = drawNames(members, [], seeded(seed));
      if (result.ok) draws.add(result.pairs.map((p) => p.receiverId).join(","));
    }
    expect(draws.size).toBeGreaterThan(10);
  });
});
