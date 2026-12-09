"use client";

import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useServerForm } from "@/lib/use-server-form";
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
  const form = useServerForm(action);
  const name = form.field("name");
  const budget = form.field("budget");
  const exchangeDate = form.field("exchangeDate");
  const note = form.field("note");

  return (
    <form {...form.formProps}>
      <FieldGroup>
        {form.formError ? (
          <Alert variant="destructive">
            <AlertDescription>{form.formError}</AlertDescription>
          </Alert>
        ) : null}
        <Field data-invalid={name.invalid}>
          <FieldLabel htmlFor="name">Group name</FieldLabel>
          <Input
            id="name"
            name="name"
            required
            maxLength={80}
            defaultValue={values?.name}
            placeholder="Van Zyl Christmas 2026"
            {...name.inputProps}
          />
          <FieldError id={name.errorId}>{name.error}</FieldError>
        </Field>
        <Field data-invalid={budget.invalid}>
          <FieldLabel htmlFor="budget">Spending limit</FieldLabel>
          <Input
            id="budget"
            name="budget"
            maxLength={40}
            defaultValue={values?.budget ?? ""}
            placeholder="About $30"
            {...budget.inputProps}
          />
          <FieldDescription>Write it however you like. Optional.</FieldDescription>
          <FieldError id={budget.errorId}>{budget.error}</FieldError>
        </Field>
        <Field data-invalid={exchangeDate.invalid}>
          <FieldLabel htmlFor="exchangeDate">Gift exchange date</FieldLabel>
          <Input
            id="exchangeDate"
            name="exchangeDate"
            type="date"
            defaultValue={values?.exchangeDate ?? ""}
            {...exchangeDate.inputProps}
          />
          <FieldDescription>Optional.</FieldDescription>
          <FieldError id={exchangeDate.errorId}>{exchangeDate.error}</FieldError>
        </Field>
        <Field data-invalid={note.invalid}>
          <FieldLabel htmlFor="note">Note for everyone</FieldLabel>
          <Textarea
            id="note"
            name="note"
            maxLength={500}
            defaultValue={values?.note ?? ""}
            placeholder="We'll swap presents after lunch on Christmas Day."
            {...note.inputProps}
          />
          <FieldDescription>Optional.</FieldDescription>
          <FieldError id={note.errorId}>{note.error}</FieldError>
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={form.pending}>
            {form.pending ? <Spinner data-icon="inline-start" /> : null}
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
