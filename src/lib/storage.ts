import type { MediaFolder } from "@/types/content";

/**
 * Upload rules shared by the browser (early feedback) and the server
 * (enforcement). Supabase Storage enforces the same limits per bucket.
 */

export const MEDIA_BUCKET = "media";
export const DOCUMENTS_BUCKET = "documents";

export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
] as const;

export const FAVICON_MIME_TYPES = ["image/png", "image/x-icon", "image/vnd.microsoft.icon"] as const;

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10 MB

export const MEDIA_FOLDERS: { value: MediaFolder; label: string }[] = [
  { value: "general", label: "General" },
  { value: "projects", label: "Projects" },
  { value: "profile", label: "Profile" },
  { value: "services", label: "Services" },
  { value: "testimonials", label: "Testimonials" },
  { value: "site", label: "Site" },
];

const ALL_MEDIA_TYPES = new Set<string>([...IMAGE_MIME_TYPES, ...FAVICON_MIME_TYPES]);

export function isAllowedImageType(type: string): boolean {
  return ALL_MEDIA_TYPES.has(type);
}

/** Storage paths look like "projects/2026/12/<uuid>-file-name.webp". */
export const MEDIA_PATH_PATTERN = /^(general|projects|profile|services|testimonials|site)\/\d{4}\/\d{2}\/[0-9a-f-]{36}-[a-z0-9._-]{1,120}$/;
export const DOCUMENT_PATH_PATTERN = /^cv\/\d{4}\/\d{2}\/[0-9a-f-]{36}-[a-z0-9._-]{1,120}$/;

/** Lowercase, dash-separated file name that keeps its extension. */
export function safeFileName(name: string): string {
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot + 1) : "";
  const cleanBase =
    base
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "file";
  const cleanExt = ext.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
  return cleanExt ? `${cleanBase}.${cleanExt}` : cleanBase;
}

export function buildStoragePath(prefix: string, fileName: string, id: string, now = new Date()): string {
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${prefix}/${yyyy}/${mm}/${id}-${safeFileName(fileName)}`;
}

/** Public URL of an object in a public bucket. */
export function publicStorageUrl(supabaseUrl: string, bucket: string, path: string): string {
  const base = supabaseUrl.replace(/\/+$/, "");
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${base}/storage/v1/object/public/${bucket}/${encoded}`;
}
