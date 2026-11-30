"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";

export function ProfileForm({ name }: { name: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(form: FormData) {
    const next = String(form.get("name") ?? "").trim();
    if (!next) return setError("Your name can't be empty.");
    if (next.length > 60) return setError("Keep your name to 60 characters or fewer.");
    setPending(true);
    setError(null);
    const { error } = await authClient.updateUser({ name: next });
    setPending(false);
    if (error) return setError("That didn't save. Try again in a moment.");
    toast.add({ title: "Name saved.", type: "success" });
    router.refresh();
  }

  return (
    <form action={save}>
      <FieldGroup>
        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        <Field>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input id="name" name="name" defaultValue={name} maxLength={60} autoComplete="name" required />
        </Field>
        <Button type="submit" className="self-start" disabled={pending}>
          {pending ? <Spinner data-icon="inline-start" /> : null}
          Save name
        </Button>
      </FieldGroup>
    </form>
  );
}
