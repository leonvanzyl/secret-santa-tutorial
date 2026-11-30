"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { ActionState } from "./actions";

type Values = {
  name: string;
  budget: string | null;
  exchangeDate: string | null;
  note: string | null;
};

export function GroupForm({
  action,
  values,
  submitLabel,
  cancelHref,
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  values?: Values;
  submitLabel: string;
  cancelHref: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction}>
      <FieldGroup>
        {state.error ? (
          <Alert variant="destructive">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}
        <Field>
          <FieldLabel htmlFor="name">Group name</FieldLabel>
          <Input
            id="name"
            name="name"
            required
            maxLength={80}
            defaultValue={values?.name}
            placeholder="Van Zyl Christmas 2026"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="budget">Spending limit</FieldLabel>
          <Input
            id="budget"
            name="budget"
            maxLength={40}
            defaultValue={values?.budget ?? ""}
            placeholder="About $30"
          />
          <FieldDescription>Write it however you like. Optional.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="exchangeDate">Gift exchange date</FieldLabel>
          <Input
            id="exchangeDate"
            name="exchangeDate"
            type="date"
            defaultValue={values?.exchangeDate ?? ""}
          />
          <FieldDescription>Optional.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="note">Note for everyone</FieldLabel>
          <Textarea
            id="note"
            name="note"
            maxLength={500}
            defaultValue={values?.note ?? ""}
            placeholder="We'll swap presents after lunch on Christmas Day."
          />
          <FieldDescription>Optional.</FieldDescription>
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending}>
            {pending ? <Spinner data-icon="inline-start" /> : null}
            {submitLabel}
          </Button>
          <Link href={cancelHref} className={buttonVariants({ variant: "ghost" })}>
            Cancel
          </Link>
        </div>
      </FieldGroup>
    </form>
  );
}
