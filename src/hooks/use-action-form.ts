"use client";

import { startTransition, useActionState, type FormEvent } from "react";

import type { ActionState } from "@/types/actions";

type Action = (prev: ActionState, formData: FormData) => Promise<ActionState>;

/**
 * useActionState plus an onSubmit handler.
 *
 * React 19 resets uncontrolled fields after a form `action` runs, which would
 * wipe what the user typed when validation fails. Submitting through onSubmit
 * keeps their input. The `action` prop is still passed for progressive
 * enhancement before hydration.
 */
export function useActionForm(action: Action, extra?: (fd: FormData) => void) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(action, null);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter ?? undefined;
    const formData = new FormData(event.currentTarget, submitter);
    extra?.(formData);
    startTransition(() => formAction(formData));
  };

  const errors: Record<string, string> = state && !state.ok ? (state.fieldErrors ?? {}) : {};

  return { state, pending, formAction, onSubmit, errors };
}
