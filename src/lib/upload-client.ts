"use client";

import { registerDocument } from "@/lib/actions/documents";
import { registerMedia, replaceMedia, type RegisteredMedia } from "@/lib/actions/media";
import { createClient } from "@/lib/supabase/client";
import {
  DOCUMENTS_BUCKET,
  MAX_DOCUMENT_BYTES,
  MAX_IMAGE_BYTES,
  MEDIA_BUCKET,
  buildStoragePath,
  isAllowedImageType,
} from "@/lib/storage";
import type { ActionState } from "@/types/actions";
import type { MediaFolder } from "@/types/content";

/**
 * Browser-side uploads. Files go straight from the admin's browser to
 * Supabase Storage using the admin's own session (storage policies check
 * is_admin()), then a Server Action re-validates and records them.
 * Large files never pass through the Next.js server.
 */

export function validateImage(file: File): string | null {
  if (!isAllowedImageType(file.type)) return "Use a JPG, PNG, WebP, AVIF or GIF image (ICO or PNG for favicons).";
  if (file.size > MAX_IMAGE_BYTES) return "Images must be 8 MB or smaller.";
  if (file.size === 0) return "That file is empty.";
  return null;
}

async function readImageSize(file: File): Promise<{ width: number; height: number } | null> {
  if (file.type === "image/x-icon" || file.type === "image/vnd.microsoft.icon") return null;
  try {
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return size;
  } catch {
    return null;
  }
}

async function putImage(file: File, folder: MediaFolder) {
  const supabase = createClient();
  const path = buildStoragePath(folder, file.name, crypto.randomUUID());
  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
  if (error) return { error: error.message, path, supabase };
  const size = await readImageSize(file);
  return {
    error: null,
    path,
    supabase,
    details: {
      path,
      fileName: file.name.slice(0, 200),
      mimeType: file.type,
      sizeBytes: file.size,
      width: size?.width ?? null,
      height: size?.height ?? null,
      folder,
    },
  };
}

export async function uploadImage(file: File, folder: MediaFolder, altText?: string): Promise<RegisteredMedia> {
  const invalid = validateImage(file);
  if (invalid) return { ok: false, message: invalid };

  const put = await putImage(file, folder);
  if (put.error || !put.details) return { ok: false, message: `Upload failed: ${put.error ?? "unknown error"}` };

  const result = await registerMedia({ ...put.details, altText });
  if (!result.ok) await put.supabase.storage.from(MEDIA_BUCKET).remove([put.path]);
  return result;
}

export async function uploadReplacement(mediaId: string, file: File, folder: MediaFolder): Promise<RegisteredMedia> {
  const invalid = validateImage(file);
  if (invalid) return { ok: false, message: invalid };

  const put = await putImage(file, folder);
  if (put.error || !put.details) return { ok: false, message: `Upload failed: ${put.error ?? "unknown error"}` };

  const result = await replaceMedia(mediaId, put.details);
  if (!result.ok) await put.supabase.storage.from(MEDIA_BUCKET).remove([put.path]);
  return result;
}

export async function uploadCv(file: File, title: string, makeCurrent: boolean): Promise<ActionState> {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return { ok: false, message: "Upload your CV as a PDF." };
  }
  if (file.size > MAX_DOCUMENT_BYTES) return { ok: false, message: "PDFs must be 10 MB or smaller." };

  const supabase = createClient();
  const path = buildStoragePath("cv", file.name, crypto.randomUUID());
  const { error } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .upload(path, file, { cacheControl: "3600", upsert: false, contentType: "application/pdf" });
  if (error) return { ok: false, message: `Upload failed: ${error.message}` };

  const result = await registerDocument({ path, fileName: file.name.slice(0, 200), sizeBytes: file.size, title, makeCurrent });
  if (!result?.ok) await supabase.storage.from(DOCUMENTS_BUCKET).remove([path]);
  return result;
}
