const fallback = "/groups";
// Any fixed origin works: a relative path that stays on it would stay on the real site too.
const base = "https://secret-santa.invalid";

/**
 * Only same-site paths, so the link can't bounce someone to another website.
 *
 * Parses the value the way a browser will, so tricks that a prefix check misses
 * (`/\evil.example`, a tab between the slashes) are caught, then returns the
 * parsed path rather than the raw text.
 */
export function safeNext(value: string | string[] | undefined) {
  const next = Array.isArray(value) ? value[0] : value;
  if (!next?.startsWith("/")) return fallback;

  let url: URL;
  try {
    url = new URL(next, base);
  } catch {
    return fallback;
  }
  if (url.origin !== base) return fallback;

  // `/.//evil.example` stays on this origin but normalises to `//evil.example`.
  const path = `${url.pathname}${url.search}${url.hash}`;
  return path.startsWith("//") ? fallback : path;
}
