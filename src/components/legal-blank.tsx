/**
 * A missing legal detail. Deliberately not themed: it is meant to look like
 * something that doesn't belong, so nobody ships it by accident.
 */
export function Blank({ field }: { field: string }) {
  return (
    <mark className="rounded bg-yellow-200 px-1 text-black dark:bg-yellow-300">
      Needs your details — set <code>{field}</code> in <code>src/lib/legal.ts</code>
    </mark>
  );
}
