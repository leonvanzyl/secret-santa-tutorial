"use client";

import { ExternalLinkIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { ConfirmAction } from "@/components/confirm-action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { WishItem } from "@/lib/groups";
import type { ActionState } from "../actions";
import { addWish, deleteWish, updateWish } from "../actions";

export function WishListEditor({ groupId, items }: { groupId: string; items: WishItem[] }) {
  const [adding, setAdding] = useState(items.length === 0);

  return (
    <div className="flex flex-col gap-4">
      {items.length > 0 ? (
        <ul className="flex flex-col divide-y">
          {items.map((item) => (
            <EditableWish key={item.id} item={item} />
          ))}
        </ul>
      ) : null}

      {adding ? (
        <WishForm
          action={addWish.bind(null, groupId)}
          submitLabel="Add to my list"
          onDone={() => setAdding(items.length === 0)}
          onCancel={items.length > 0 ? () => setAdding(false) : undefined}
          resetOnSuccess
        />
      ) : (
        <Button variant="secondary" className="self-start" onClick={() => setAdding(true)}>
          <PlusIcon data-icon="inline-start" />
          Add a wish
        </Button>
      )}
    </div>
  );
}

function EditableWish({ item }: { item: WishItem }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li className="py-4">
        <WishForm
          action={updateWish.bind(null, item.id)}
          values={item}
          submitLabel="Save"
          onDone={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className="flex items-start justify-between gap-3 py-3">
      <WishLine item={item} />
      <div className="flex shrink-0 gap-1">
        <Button variant="ghost" size="icon" aria-label={`Edit ${item.title}`} onClick={() => setEditing(true)}>
          <PencilIcon />
        </Button>
        <ConfirmAction
          action={() => deleteWish(item.id)}
          label={`Remove ${item.title}`}
          icon={<Trash2Icon />}
          variant="ghost"
          size="icon"
          title="Remove this wish?"
          description={`"${item.title}" comes off your list. Your Santa won't see it any more.`}
          confirmLabel="Remove wish"
          destructive
        />
      </div>
    </li>
  );
}

/** One wish, read-only. Used for your own list and for everyone else's. */
export function WishLine({ item }: { item: WishItem }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="font-medium break-words">{item.title}</span>
      {item.note ? <span className="text-sm text-muted-foreground break-words">{item.note}</span> : null}
      {item.url ? (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline"
        >
          <ExternalLinkIcon className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{new URL(item.url).hostname.replace(/^www\./, "")}</span>
        </a>
      ) : null}
    </div>
  );
}

function WishForm({
  action,
  values,
  submitLabel,
  onDone,
  onCancel,
  resetOnSuccess = false,
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  values?: WishItem;
  submitLabel: string;
  onDone: () => void;
  onCancel?: () => void;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      if (resetOnSuccess) formRef.current?.reset();
      onDone();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form ref={formRef} action={formAction}>
      <FieldGroup>
        {state.error ? (
          <Alert variant="destructive">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        ) : null}
        <Field>
          <FieldLabel htmlFor={`title-${values?.id ?? "new"}`}>What would you like?</FieldLabel>
          <Input
            id={`title-${values?.id ?? "new"}`}
            name="title"
            required
            maxLength={120}
            defaultValue={values?.title}
            placeholder="A good paperback mystery"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`url-${values?.id ?? "new"}`}>Link (optional)</FieldLabel>
          <Input
            id={`url-${values?.id ?? "new"}`}
            name="url"
            inputMode="url"
            defaultValue={values?.url ?? ""}
            placeholder="https://"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`note-${values?.id ?? "new"}`}>Note (optional)</FieldLabel>
          <Textarea
            id={`note-${values?.id ?? "new"}`}
            name="note"
            maxLength={300}
            defaultValue={values?.note ?? ""}
            placeholder="Size M, any colour but yellow"
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="secondary" disabled={pending}>
            {pending ? <Spinner data-icon="inline-start" /> : null}
            {submitLabel}
          </Button>
          {onCancel ? (
            <Button type="button" variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
        </div>
      </FieldGroup>
    </form>
  );
}
