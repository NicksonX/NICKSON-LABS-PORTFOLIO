/**
 * Environment access in one place. NEXT_PUBLIC_* values are inlined at build
 * time, so they must be read with the literal property names below.
 */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";

/** Publishable key, with the legacy anon key as a fallback. */
export const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export function isSupabaseConfigured(): boolean {
  return SUPABASE_URL.length > 0 && SUPABASE_PUBLISHABLE_KEY.length > 0;
}

/** The configured public site URL without a trailing slash, or null. */
export function getSiteUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.origin;
  } catch {
    return null;
  }
}

export const HAS_STATIC_CV = process.env.NEXT_PUBLIC_HAS_STATIC_CV === "1";
export const STATIC_CV_PATH = "/documents/nickson-cv.pdf";
