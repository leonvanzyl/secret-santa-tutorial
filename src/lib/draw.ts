/**
 * The draw: give every member exactly one person to buy for, such that
 * nobody draws themselves and no couple rule is broken.
 *
 * Pure and deterministic given `random`, so it can be tested without a database.
 */

export type DrawResult =
  | { ok: true; pairs: { giverId: string; receiverId: string }[] }
  | { ok: false; reason: "too-few" | "impossible" };

/** Two-way exclusions keyed as "a|b" with a < b. */
export function pairKey(a: string, b: string) {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function drawNames(
  memberIds: string[],
  rules: { memberAId: string; memberBId: string }[],
  random: () => number = cryptoRandom,
): DrawResult {
  if (memberIds.length < 3) return { ok: false, reason: "too-few" };

  const blocked = new Set(rules.map((r) => pairKey(r.memberAId, r.memberBId)));
  const allowed = (giver: string, receiver: string) =>
    giver !== receiver && !blocked.has(pairKey(giver, receiver));

  // Shuffle the givers so the search order (and so the result) is random,
  // then find a perfect matching by backtracking. Groups are small, and
  // shuffling the candidates at each step keeps every valid draw possible.
  const givers = shuffle(memberIds, random);
  const taken = new Set<string>();
  const result = new Map<string, string>();

  const assign = (index: number): boolean => {
    if (index === givers.length) return true;
    const giver = givers[index];
    for (const receiver of shuffle(memberIds, random)) {
      if (taken.has(receiver) || !allowed(giver, receiver)) continue;
      taken.add(receiver);
      result.set(giver, receiver);
      if (assign(index + 1)) return true;
      taken.delete(receiver);
      result.delete(giver);
    }
    return false;
  };

  if (!assign(0)) return { ok: false, reason: "impossible" };

  return {
    ok: true,
    pairs: memberIds.map((giverId) => ({ giverId, receiverId: result.get(giverId)! })),
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function cryptoRandom() {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return buffer[0] / 2 ** 32;
}
