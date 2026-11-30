"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";

export function SignInForm({
  next,
  passwordEnabled,
  missing,
  failed,
  joining,
}: {
  next: string;
  passwordEnabled: boolean;
  missing: string[];
  failed: boolean;
  joining: boolean;
}) {
  const googleReady = missing.length === 0;
  const router = useRouter();
  const [pending, setPending] = useState<"google" | "password" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");

  async function google() {
    setPending("google");
    setError(null);
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: next,
      errorCallbackURL: `/sign-in?error=google&next=${encodeURIComponent(next)}`,
    });
    if (error) {
      setPending(null);
      setError("Google sign-in didn't start. Try again in a moment.");
    }
  }

  async function password(form: FormData) {
    setPending("password");
    setError(null);
    const email = String(form.get("email") ?? "");
    const pass = String(form.get("password") ?? "");
    const result =
      mode === "sign-up"
        ? await authClient.signUp.email({ email, password: pass, name: String(form.get("name") ?? "") })
        : await authClient.signIn.email({ email, password: pass });
    if (result.error) {
      setPending(null);
      setError(result.error.message ?? "That didn't work. Check the details and try again.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">
            {joining ? "Sign in to join the group" : "Sign in to Secret Santa"}
          </CardTitle>
          <CardDescription className="text-base">
            {joining
              ? "Use your Google account, then you'll come back to the invite to join."
              : "Use your Google account. There's no password to remember."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {error ? (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          {failed && !error ? (
            <Alert variant="destructive">
              <AlertDescription>
                Signing in with Google didn&apos;t finish. If you cancelled, that&apos;s fine. Try
                again when you&apos;re ready.
              </AlertDescription>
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
                .
              </AlertDescription>
            </Alert>
          )}
          <Button size="lg" onClick={google} disabled={pending !== null || !googleReady}>
            {pending === "google" ? <Spinner data-icon="inline-start" /> : <GoogleMark />}
            Continue with Google
          </Button>
        </CardContent>
      </Card>

      {passwordEnabled ? (
        <Card size="sm">
          <CardHeader>
            <CardTitle>Test accounts</CardTitle>
            <CardDescription>
              Development only. Email and password sign-in exists so the app can be tested without
              a Google account. It is switched off in preview and production.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={password}>
              <FieldGroup>
                {mode === "sign-up" ? (
                  <Field>
                    <FieldLabel htmlFor="name">Name</FieldLabel>
                    <Input id="name" name="name" autoComplete="name" required />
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
                    autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
                    minLength={8}
                    required
                  />
                </Field>
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" variant="secondary" disabled={pending !== null}>
                    {pending === "password" ? <Spinner data-icon="inline-start" /> : null}
                    {mode === "sign-up" ? "Create test account" : "Sign in with password"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setMode(mode === "sign-up" ? "sign-in" : "sign-up")}
                  >
                    {mode === "sign-up" ? "I already have one" : "Create a test account"}
                  </Button>
                </div>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      ) : null}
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
