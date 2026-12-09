/** Small, dependency-free form helpers shared by the server actions. */

/** A message for the person filling in the form, and the name of the field it's about. */
export class FormError extends Error {
  constructor(
    message: string,
    readonly field?: string,
  ) {
    super(message);
  }
}

export function text(form: FormData, name: string, label: string, max: number, required = false) {
  const value = String(form.get(name) ?? "").trim();
  if (required && !value) throw new FormError(`${label} can't be empty.`, name);
  if (value.length > max) throw new FormError(`${label} can be at most ${max} characters.`, name);
  return value || null;
}

export function link(form: FormData, name: string) {
  const value = String(form.get(name) ?? "").trim();
  if (!value) return null;
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
    if (!url.hostname.includes(".")) throw new Error();
    if (withScheme.length > 500) throw new FormError("That link is too long.", name);
    return url.toString();
  } catch (error) {
    if (error instanceof FormError) throw error;
    throw new FormError(
      "That doesn't look like a web link. Try copying it from the shop's page.",
      name,
    );
  }
}

export function dateOnly(form: FormData, name: string) {
  const value = String(form.get(name) ?? "").trim();
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
    throw new FormError("Pick the exchange date from the calendar.", name);
  }
  return value;
}

/** The longest name a person can go by (the profile form uses the same limit). */
export const MAX_NAME_LENGTH = 60;

/** What's wrong with a name typed at sign-up, in words that say what to do, or null if it's fine. */
export function signUpNameProblem(name: unknown) {
  const trimmed = typeof name === "string" ? name.trim() : "";
  if (!trimmed) return "Add your name so your group knows who you are.";
  if (trimmed.length > MAX_NAME_LENGTH) return `Keep your name to ${MAX_NAME_LENGTH} characters or fewer.`;
  return null;
}

/** A short random code for invite links. 12 characters of base62. */
export function inviteCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}
