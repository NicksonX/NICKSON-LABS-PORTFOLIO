"use client";

import { createBrowserClient } from "@supabase/ssr";

import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/env";

/**
 * Browser client. Used only inside the admin area for direct uploads to
 * Supabase Storage with the admin's own session; storage policies check
 * is_admin() on every upload, so the publishable key is enough.
 */
export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
}
