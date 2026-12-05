import Image, { type ImageProps } from "next/image";

import { SUPABASE_URL } from "@/lib/env";

/**
 * next/image for files on this site or in Supabase Storage (optimized), and an
 * unoptimized pass-through for anything else, so an unexpected host can never
 * break a page.
 */
export function isOptimizable(src: string): boolean {
  if (/\.(ico|gif|svg)(\?|$)/i.test(src)) return false;
  if (src.startsWith("/")) return true;
  return Boolean(SUPABASE_URL) && src.startsWith(`${SUPABASE_URL.replace(/\/+$/, "")}/storage/v1/object/public/`);
}

export function SmartImage({ src, alt, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  return <Image src={src} alt={alt} unoptimized={!isOptimizable(src)} {...props} />;
}
