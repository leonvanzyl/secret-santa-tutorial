"use client";

import { Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";

export function DeleteAccount({
  email,
  groupCount,
  organisedCount,
}: {
  email: string;
  groupCount: number;
  organisedCount: number;
}) {
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsSignIn, setNeedsSignIn] = useState(false);

  async function remove() {
    setPending(true);
    setError(null);
    const { error } = await authClient.deleteUser({ callbackURL: "/goodbye" });
    if (error) {
      setPending(false);
      if (error.code === "SIGN_IN_AGAIN") {
        setNeedsSignIn(true);
        return;
      }
      setError("Your account wasn't deleted. Try again in a moment.");
      return;
    }
    router.push("/goodbye");
  }

  async function signInAgain() {
    await authClient.signOut();
    router.push(`/sign-in?next=${encodeURIComponent("/settings/account")}`);
  }

  return (
    <AlertDialog
      onOpenChange={(open) => {
        if (!open) {
          setTyped("");
          setError(null);
          setNeedsSignIn(false);
        }
      }}
    >
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <Trash2Icon data-icon="inline-start" />
        Delete my account
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete your account?</AlertDialogTitle>
          <AlertDialogDescription>
            {`This removes you from ${groupCount} ${groupCount === 1 ? "group" : "groups"} along with your wish lists. `}
            {organisedCount > 0
              ? `The ${organisedCount} ${organisedCount === 1 ? "group" : "groups"} you organise will be deleted for everyone in them. `
              : ""}
            Where names were already drawn, the draw is cancelled so the organiser can draw again.
            This can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {needsSignIn ? (
          <Alert>
            <AlertDescription>
              For your safety, sign in again before deleting your account. You&apos;ll come back to
              this page.
            </AlertDescription>
          </Alert>
        ) : (
          <Field>
            <FieldLabel htmlFor="confirm-email">Type {email} to confirm</FieldLabel>
            <Input
              id="confirm-email"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
          </Field>
        )}
        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Keep my account</AlertDialogCancel>
          {needsSignIn ? (
            <Button onClick={signInAgain}>Sign in again</Button>
          ) : (
            <Button
              variant="destructive"
              disabled={pending || typed.trim().toLowerCase() !== email.toLowerCase()}
              onClick={remove}
            >
              {pending ? <Spinner data-icon="inline-start" /> : null}
              Delete my account
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
