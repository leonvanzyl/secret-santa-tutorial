/** Plain words for what went wrong with an email sign-in or sign-up. Never Better Auth's own text. */

type AuthClientError = { code?: string; status?: number; message?: string };

const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match. Check them and try again.",
  USER_ALREADY_EXISTS:
    "There's already an account with that email. Sign in instead, or continue with Google if that's how you joined.",
  INVALID_EMAIL: "That email address doesn't look right. Check it and try again.",
  PASSWORD_TOO_SHORT: "Use at least 8 characters for your password.",
  PASSWORD_TOO_LONG: "Keep your password to 128 characters or fewer.",
};
messages.USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL = messages.USER_ALREADY_EXISTS;

export const RATE_LIMITED_MESSAGE = "Too many tries. Wait a few seconds and try again.";
export const FALLBACK_MESSAGE = "That didn't work. Check your details and try again.";

export function emailSignInErrorMessage(error: AuthClientError) {
  if (error.status === 429) return RATE_LIMITED_MESSAGE;
  // The sign-up name check in auth.ts writes its own copy, in the app's voice.
  if (error.code === "INVALID_NAME" && error.message) return error.message;
  return (error.code && messages[error.code]) || FALLBACK_MESSAGE;
}
