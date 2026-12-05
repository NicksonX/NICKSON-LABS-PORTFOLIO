/** What every Server Action returns to the form that called it. */
export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Id of a created or updated record, when relevant. */
  id?: string;
} | null;

export const initialActionState: ActionState = null;
