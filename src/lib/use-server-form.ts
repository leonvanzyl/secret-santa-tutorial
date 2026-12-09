import { type FormEvent, startTransition, useActionState, useEffect, useId, useRef } from "react";

/** What a form's server action answers. `field` names the input an error is about, when known. */
export type FormState = { error?: string; field?: string; ok?: boolean };

/**
 * A form that submits to a server action and keeps what the person typed when the server says no.
 *
 * React resets a `<form action>` as soon as its action finishes, and an action that returns
 * `{ error }` has finished as far as React can tell, so the fields would empty (or snap back
 * to the saved values). Submitting from `onSubmit` inside a transition keeps the pending state
 * but skips that reset. Pass `resetOnSuccess` to clear the form only when the action worked.
 *
 * When the server names the field it rejected, that field is marked invalid, described by
 * the message and focused.
 */
export function useServerForm(
  action: (state: FormState, form: FormData) => Promise<FormState>,
  { resetOnSuccess = false } = {},
) {
  const [state, formAction, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  const id = useId();

  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
    if (!state.field) return;
    const input = ref.current?.elements.namedItem(state.field);
    if (input instanceof HTMLElement) input.focus();
  }, [state, resetOnSuccess]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  return {
    state,
    pending,
    /** Spread onto the `<form>`. `action` stays so the form still posts before hydration. */
    formProps: { ref, action: formAction, onSubmit },
    /** An error the server couldn't pin on one field. It goes in the Alert at the top. */
    formError: state.field ? undefined : state.error,
    /** Everything the field with this `name` needs to show the server's complaint about it. */
    field(name: string) {
      const invalid = state.field === name;
      const errorId = `${id}-${name}-error`;
      return {
        invalid,
        error: invalid ? state.error : undefined,
        errorId,
        inputProps: invalid ? { "aria-invalid": true, "aria-describedby": errorId } : {},
      };
    },
  };
}
