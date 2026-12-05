import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export interface SessionUser {
  id: string;
  email: string | null;
  isAdmin: boolean;
}

/**
 * The signed-in user for this request, verified against Supabase Auth
 * (getUser makes a network call, so a forged or revoked cookie fails here),
 * plus whether they are listed in public.admins. Cached per request.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const { data: isAdmin, error: rpcError } = await supabase.rpc("is_admin");
  return {
    id: data.user.id,
    email: data.user.email ?? null,
    isAdmin: !rpcError && isAdmin === true,
  };
});

/** For admin pages: redirects anyone who is not a signed-in admin. */
export async function requireAdminPage(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (!user.isAdmin) redirect("/admin/login?error=not_admin");
  return user;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("You need to be signed in as an administrator to do that.");
    this.name = "UnauthorizedError";
  }
}

/** For Server Actions: throws unless the caller is a signed-in admin. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user || !user.isAdmin) throw new UnauthorizedError();
  return user;
}
