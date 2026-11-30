"use client";

import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import type { ActionState } from "../actions";

/** The page keys this by the number of rules, so it starts fresh after each one is added. */
export function CoupleRuleForm({
  action,
  members,
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  members: { id: string; name: string }[];
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const items = [
    { label: "Pick someone", value: null },
    ...members.map((m) => ({ label: m.name, value: m.id })),
  ];

  return (
    <form action={formAction}>
      <FieldGroup>
        {state.error ? (
          <Alert variant="destructive">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          {(["memberA", "memberB"] as const).map((name, index) => (
            <Field key={name}>
              <FieldLabel htmlFor={name}>{index === 0 ? "This person" : "won't draw"}</FieldLabel>
              <Select name={name} items={items} required>
                <SelectTrigger id={name} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {items.map((item) => (
                      <SelectItem key={item.value ?? "none"} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          ))}
        </div>
        <Button type="submit" variant="secondary" className="self-start" disabled={pending}>
          {pending ? <Spinner data-icon="inline-start" /> : null}
          Add couple rule
        </Button>
      </FieldGroup>
    </form>
  );
}
