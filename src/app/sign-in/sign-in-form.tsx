"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import { emailSignInErrorMessage } from "@/lib/sign-in-errors";
import { MAX_NAME_LENGTH, signUpNameProblem } from "@/lib/validation";

const googleErrorMessages = {
  // auth.ts never links Google to an account that signs in with a password.
  "account-not-linked":
    "This email already has an account here that signs in with a password. Sign in with your email and password below.",
  failed:
    "Signing in with Google didn't finish. If you cancelled, that's fine. Try again when you're ready.",
};

export function SignInForm({
  next,
  missing,
  googleError,
}: {
  next: string;
  missing: string[];
  googleError: keyof typeof googleErrorMessages | null;
}) {
  const googleReady = missing.length === 0;
  const router = useRouter();
  const [pending, setPending] = useState<"google" | "email" | null>(null);
  const [googleProblem, setGoogleProblem] = useState<string | null>(
    googleError ? googleErrorMessages[googleError] : null,
  );
  const [emailProblem, setEmailProblem] = useState<string | null>(null);
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const signingUp = mode === "sign-up";

  async function google() {
    setPending("google");
    setGoogleProblem(null);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: next,
      // Better Auth adds `error=…` to this address when Google sign-in fails.
      errorCallbackURL: `/sign-in?next=${encodeURIComponent(next)}`,
    });
    if (error) {
      setPending(null);
      setGoogleProblem("Google sign-in didn't start. Try again in a moment.");
    }
  }

  // An onSubmit handler, not a form action: React resets a form after its
  // action runs, which would wipe the email someone just typed.
  async function withEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "");
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    if (signingUp) {
      const problem = signUpNameProblem(name);
      if (problem) {
        setEmailProblem(problem);
        return;
      }
    }

    setPending("email");
    setEmailProblem(null);
    const { error } = signingUp
      ? await authClient.signUp.email({ name: name.trim(), email, password })
      : await authClient.signIn.email({ email, password });
    if (error) {
      setPending(null);
      setEmailProblem(emailSignInErrorMessage(error));
      return;
    }
    router.push(next);
    router.refresh();
  }

  function switchMode() {
    setMode(signingUp ? "sign-in" : "sign-up");
    setEmailProblem(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="flex flex-col gap-4">
          {googleProblem ? (
            <Alert variant="destructive">
              <AlertDescription>{googleProblem}</AlertDescription>
            </Alert>
          ) : null}
          {googleReady ? null : (
            <Alert>
              <AlertDescription>
                Google sign-in isn&apos;t set up here yet. Whoever runs this app needs to set{" "}
                {missing.map((name, i) => (
                  <span key={name}>
                    {i > 0 ? (i === missing.length - 1 ? " and " : ", ") : null}
                    <code>{name}</code>
                  </span>
                ))}
                . You can still use your email below.
              </AlertDescription>
            </Alert>
          )}
          <Button size="lg" onClick={google} disabled={pending !== null || !googleReady}>
            {pending === "google" ? <Spinner data-icon="inline-start" /> : <GoogleMark />}
            Continue with Google
          </Button>
        </CardContent>
      </Card>

      <FieldSeparator>or</FieldSeparator>

      <Card>
        <CardHeader>
          <CardTitle>{signingUp ? "Make an account with your email" : "Sign in with your email"}</CardTitle>
          <CardDescription className="text-base">
            {signingUp
              ? "Your name is how you'll show up in your groups, so use the one everyone knows you by."
              : "No Google account? Use the email and password you made your account with."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={withEmail}>
            <FieldGroup>
              {emailProblem ? (
                <Alert variant="destructive">
                  <AlertDescription>{emailProblem}</AlertDescription>
                </Alert>
              ) : null}
              {signingUp ? (
                <Field>
                  <FieldLabel htmlFor="name">Your name</FieldLabel>
                  <Input
                    id="name"
                    name="name"
                    autoComplete="name"
                    placeholder="Gran"
                    maxLength={MAX_NAME_LENGTH}
                    required
                  />
                </Field>
              ) : null}
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" name="email" type="email" autoComplete="email" required />
              </Field>
              <Field>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={signingUp ? "new-password" : "current-password"}
                  minLength={signingUp ? 8 : undefined}
                  maxLength={128}
                  aria-describedby="password-help"
                  required
                />
                {/* No email can be sent yet, so there's no reset link. Say so plainly. */}
                <FieldDescription id="password-help">
                  {signingUp
                    ? "At least 8 characters. There's no password reset yet, so pick one you'll remember."
                    : "Forgot it? There's no reset yet. Make a new account with a different email, then ask your organiser to send the invite link again."}
                </FieldDescription>
              </Field>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  type="submit"
                  variant="secondary"
                  className="w-full sm:w-auto"
                  disabled={pending !== null}
                >
                  {pending === "email" ? <Spinner data-icon="inline-start" /> : null}
                  {signingUp ? "Create account" : "Sign in"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full sm:w-auto"
                  onClick={switchMode}
                  disabled={pending !== null}
                >
                  {signingUp ? "I already have an account" : "Make an account"}
                </Button>
              </div>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

/** Google's "G", drawn with currentColor so it follows the button's colours. */
function GoogleMark() {
  return (
    <svg data-icon="inline-start" viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M21.35 11.1H12v2.98h5.35c-.23 1.4-1.66 4.1-5.35 4.1-3.22 0-5.85-2.67-5.85-5.96S8.78 6.26 12 6.26c1.83 0 3.06.78 3.76 1.45l2.57-2.47C16.7 3.72 14.56 2.8 12 2.8 6.92 2.8 2.8 6.92 2.8 12s4.12 9.2 9.2 9.2c5.31 0 8.83-3.73 8.83-8.99 0-.6-.07-1.06-.15-1.51z" />
    </svg>
  );
}
