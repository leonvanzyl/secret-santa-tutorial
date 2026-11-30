/** Small, dependency-free form helpers shared by the server actions. */

export class FormError extends Error {}

export function text(form: FormData, name: string, label: string, max: number, required = false) {
  const value = String(form.get(name) ?? "").trim();
  if (required && !value) throw new FormError(`${label} can't be empty.`);
  if (value.length > max) throw new FormError(`${label} can be at most ${max} characters.`);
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
    if (withScheme.length > 500) throw new FormError("That link is too long.");
    return url.toString();
  } catch (error) {
    if (error instanceof FormError) throw error;
    throw new FormError("That doesn't look like a web link. Try copying it from the shop's page.");
  }
}

export function dateOnly(form: FormData, name: string) {
  const value = String(form.get(name) ?? "").trim();
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
    throw new FormError("Pick the exchange date from the calendar.");
  }
  return value;
}

/** A short random code for invite links. 12 characters of base62. */
export function inviteCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}
