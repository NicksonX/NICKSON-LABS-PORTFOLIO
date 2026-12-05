import "server-only";

import { revalidatePath } from "next/cache";

import { UnauthorizedError, requireAdmin, type SessionUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/types/actions";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export interface AdminContext {
  user: SessionUser;
  supabase: Supabase;
}

/**
 * Wraps every admin Server Action: verifies the caller is an admin on the
 * server, then runs the body. Unexpected errors are logged and turned into a
 * generic message so database details never reach the browser.
 */
export async function withAdmin(run: (ctx: AdminContext) => Promise<ActionState>): Promise<ActionState> {
  try {
    const user = await requireAdmin();
    const supabase = await createClient();
    return await run({ user, supabase });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, message: error.message };
    }
    // redirect() and notFound() work by throwing; let them through.
    if (isNextControlFlow(error)) throw error;
    console.error("[admin action] failed", error);
    return { ok: false, message: "Something went wrong on the server. Nothing was saved." };
  }
}

function isNextControlFlow(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("digest" in error)) return false;
  const digest = String((error as { digest?: unknown }).digest ?? "");
  return digest.startsWith("NEXT_REDIRECT") || digest.startsWith("NEXT_HTTP_ERROR_FALLBACK") || digest === "NEXT_NOT_FOUND";
}

interface DbError {
  code?: string;
  message: string;
}

/** Converts a PostgREST/Postgres error into a message for the form. */
export function dbErrorState(error: DbError, fallback = "Could not save. Please try again."): NonNullable<ActionState> {
  if (error.code === "23505") return { ok: false, message: "That value is already in use." };
  if (error.code === "23514") return { ok: false, message: "One of the values is not allowed. Check the fields and try again." };
  if (error.code === "42501") return { ok: false, message: "You need to be signed in as an administrator to do that." };
  console.error("[admin action] database error", error);
  return { ok: false, message: fallback };
}

export type ActivityAction =
  | "create"
  | "update"
  | "delete"
  | "publish"
  | "unpublish"
  | "upload"
  | "replace"
  | "reorder"
  | "status";

/** Records what an admin changed. Never blocks the action if logging fails. */
export async function logActivity(
  ctx: AdminContext,
  action: ActivityAction,
  entityType: string,
  summary: string,
  entityId?: string | null,
) {
  const { error } = await ctx.supabase.from("admin_activity").insert({
    actor_id: ctx.user.id,
    action,
    entity_type: entityType,
    entity_id: entityId ?? null,
    summary: summary.slice(0, 300),
  });
  if (error) console.error("[activity] could not log", error.message);
}

/**
 * Public pages are statically cached. After any content change, purge every
 * page under the root layout so visitors see the update on their next request.
 */
export function revalidateSite() {
  revalidatePath("/", "layout");
}
