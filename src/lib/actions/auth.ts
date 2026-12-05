"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getSiteUrl, isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors, forgotPasswordSchema, formToObject, loginSchema, resetPasswordSchema } from "@/lib/validation";
import type { ActionState } from "@/types/actions";

/** Only ever redirect inside the admin area after sign-in. */
function safeNext(next: string | undefined): string {
  if (next && next.startsWith("/admin") && !next.startsWith("//") && !next.includes("://")) return next;
  return "/admin";
}

export async function signIn(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Supabase is not configured yet. See the README for setup." };
  }

  const raw = formToObject(formData);
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Enter your email and password.", fieldErrors: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    // Same message for unknown email and wrong password
    return { ok: false, message: "Email or password is incorrect." };
  }

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut();
    return { ok: false, message: "This account does not have access to the admin area." };
  }

  redirect(safeNext(raw.next));
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

async function originForLinks(): Promise<string> {
  const configured = getSiteUrl();
  if (configured) return configured;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function requestPasswordReset(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Supabase is not configured yet. See the README for setup." };
  }
  const parsed = forgotPasswordSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Enter a valid email address.", fieldErrors: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const origin = await originForLinks();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/admin/auth/callback?next=/admin/reset-password`,
  });
  if (error) console.error("[auth] reset email failed", error.message);

  // Same answer whether or not the address exists
  return {
    ok: true,
    message: "If that address belongs to an administrator, a reset link is on its way. Check your inbox.",
  };
}

export async function updatePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Supabase is not configured yet." };
  }
  const parsed = resetPasswordSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { ok: false, message: "Your reset link has expired. Request a new one." };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return { ok: false, message: error.message || "Could not update the password." };
  }

  redirect("/admin?password=updated");
}
