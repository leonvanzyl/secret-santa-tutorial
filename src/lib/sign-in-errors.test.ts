import { describe, expect, it } from "vitest";
import { emailSignInErrorMessage, FALLBACK_MESSAGE, RATE_LIMITED_MESSAGE } from "./sign-in-errors";

describe("email sign-in error messages", () => {
  it("explains a wrong email or password without saying which", () => {
    expect(emailSignInErrorMessage({ code: "INVALID_EMAIL_OR_PASSWORD", status: 401 })).toBe(
      "That email and password don't match. Check them and try again.",
    );
  });

  it("points someone who already has an account back to signing in", () => {
    for (const code of ["USER_ALREADY_EXISTS", "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"]) {
      expect(emailSignInErrorMessage({ code, status: 422 })).toMatch(/^There's already an account with that email/);
    }
  });

  it("says how long a password needs to be", () => {
    expect(emailSignInErrorMessage({ code: "PASSWORD_TOO_SHORT", status: 400 })).toBe(
      "Use at least 8 characters for your password.",
    );
  });

  it("asks people to slow down when rate limited", () => {
    expect(emailSignInErrorMessage({ status: 429, message: "Too many requests. Please try again later." })).toBe(
      RATE_LIMITED_MESSAGE,
    );
  });

  it("uses the app's own name message", () => {
    const message = "Add your name so your group knows who you are.";
    expect(emailSignInErrorMessage({ code: "INVALID_NAME", status: 400, message })).toBe(message);
  });

  it("never shows Better Auth's own text for anything else", () => {
    expect(emailSignInErrorMessage({ code: "SOMETHING_NEW", status: 500, message: "Internal detail" })).toBe(
      FALLBACK_MESSAGE,
    );
    expect(emailSignInErrorMessage({})).toBe(FALLBACK_MESSAGE);
  });
});
