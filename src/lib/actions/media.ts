"use server";

import { dbErrorState, logActivity, revalidateSite, withAdmin, type AdminContext } from "@/lib/actions/helpers";
import { mapMedia } from "@/lib/data/mappers";
import { SUPABASE_URL } from "@/lib/env";
import {
  MAX_IMAGE_BYTES,
  MEDIA_BUCKET,
  MEDIA_PATH_PATTERN,
  isAllowedImageType,
  publicStorageUrl,
} from "@/lib/storage";
import { mediaRegisterSchema } from "@/lib/validation";
import type { ActionState } from "@/types/actions";
import type { MediaItem } from "@/types/content";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Confirms the browser really uploaded the object before we record it. */
async function objectExists(ctx: AdminContext, path: string): Promise<boolean> {
  const slash = path.lastIndexOf("/");
  const dir = path.slice(0, slash);
  const name = path.slice(slash + 1);
  const { data, error } = await ctx.supabase.storage.from(MEDIA_BUCKET).list(dir, { search: name, limit: 5 });
  if (error) return false;
  return (data ?? []).some((o: { name: string }) => o.name === name);
}

export interface RegisteredMedia {
  ok: boolean;
  message?: string;
  media?: MediaItem;
}

/**
 * Called after the browser uploaded a file straight to Supabase Storage with
 * the admin's session. Validates everything again on the server, checks the
 * object exists and records it in the media library.
 */
export async function registerMedia(input: unknown): Promise<RegisteredMedia> {
  const parsed = mediaRegisterSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "The upload details were not valid." };
  const file = parsed.data;

  if (!MEDIA_PATH_PATTERN.test(file.path)) return { ok: false, message: "Unexpected storage path." };
  if (!isAllowedImageType(file.mimeType)) return { ok: false, message: "That file type is not allowed." };
  if (file.sizeBytes > MAX_IMAGE_BYTES) return { ok: false, message: "Images must be 8 MB or smaller." };

  let media: MediaItem | undefined;
  const result = await withAdmin(async (ctx) => {
    if (!(await objectExists(ctx, file.path))) {
      return { ok: false, message: "The file did not finish uploading. Please try again." };
    }

    const { data, error } = await ctx.supabase
      .from("media")
      .insert({
        bucket: MEDIA_BUCKET,
        path: file.path,
        public_url: publicStorageUrl(SUPABASE_URL, MEDIA_BUCKET, file.path),
        file_name: file.fileName,
        mime_type: file.mimeType,
        size_bytes: file.sizeBytes,
        width: file.width ?? null,
        height: file.height ?? null,
        alt_text: file.altText || null,
        folder: file.folder,
        created_by: ctx.user.id,
      })
      .select("*")
      .single();
    if (error) return dbErrorState(error, "The file uploaded but could not be added to the library.");

    media = mapMedia(data);
    await logActivity(ctx, "upload", "media", `Uploaded ${file.fileName}`, media.id);
    return { ok: true };
  });

  return { ok: Boolean(result?.ok), message: result?.message, media };
}

/** Recent media for the picker dialog. */
export async function listMedia(): Promise<{ ok: boolean; items: MediaItem[]; message?: string }> {
  let items: MediaItem[] = [];
  const result = await withAdmin(async (ctx) => {
    const { data, error } = await ctx.supabase
      .from("media")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) return dbErrorState(error, "Could not load the media library.");
    items = (data ?? []).map(mapMedia);
    return { ok: true };
  });
  return { ok: Boolean(result?.ok), items, message: result?.message };
}

export async function updateMediaAlt(id: string, altText: string): Promise<ActionState> {
  if (!UUID.test(id)) return { ok: false, message: "Unknown file." };
  const alt = altText.trim().slice(0, 300);
  return withAdmin(async (ctx) => {
    const { error } = await ctx.supabase.from("media").update({ alt_text: alt || null }).eq("id", id);
    if (error) return dbErrorState(error);
    return { ok: true, message: "Description saved" };
  });
}

export interface MediaUsage {
  source: string;
  label: string;
  entityId: string | null;
}

export async function getMediaUsage(url: string): Promise<{ ok: boolean; usage: MediaUsage[] }> {
  let usage: MediaUsage[] = [];
  const result = await withAdmin(async (ctx) => {
    const { data, error } = await ctx.supabase.rpc("media_usage", { p_url: url });
    if (error) return dbErrorState(error);
    usage = ((data ?? []) as Array<Record<string, unknown>>).map((r) => ({
      source: String(r.source),
      label: String(r.label),
      entityId: r.entity_id ? String(r.entity_id) : null,
    }));
    return { ok: true };
  });
  return { ok: Boolean(result?.ok), usage };
}

/** Deletes a file only when nothing on the site uses it. */
export async function deleteMedia(id: string): Promise<ActionState> {
  if (!UUID.test(id)) return { ok: false, message: "Unknown file." };
  return withAdmin(async (ctx) => {
    const { data: row, error } = await ctx.supabase.from("media").select("*").eq("id", id).maybeSingle();
    if (error) return dbErrorState(error);
    if (!row) return { ok: false, message: "That file no longer exists." };
    const item = mapMedia(row);

    const { data: usage, error: usageError } = await ctx.supabase.rpc("media_usage", { p_url: item.publicUrl });
    if (usageError) return dbErrorState(usageError);
    const uses = (usage ?? []) as Array<Record<string, unknown>>;
    if (uses.length > 0) {
      const where = uses.map((u) => String(u.label)).slice(0, 3).join(", ");
      return { ok: false, message: `This file is still in use (${where}). Replace or remove it there first.` };
    }

    const { error: storageError } = await ctx.supabase.storage.from(MEDIA_BUCKET).remove([item.path]);
    if (storageError) return { ok: false, message: "Could not remove the file from storage." };

    const { error: deleteError } = await ctx.supabase.from("media").delete().eq("id", id);
    if (deleteError) return dbErrorState(deleteError);

    await logActivity(ctx, "delete", "media", `Deleted ${item.fileName}`, id);
    return { ok: true, message: "File deleted" };
  });
}

/**
 * Swaps the file behind a media item for a newly uploaded one and points
 * every page that used the old file at the new one, then removes the old file.
 */
export async function replaceMedia(id: string, input: unknown): Promise<RegisteredMedia> {
  if (!UUID.test(id)) return { ok: false, message: "Unknown file." };
  const parsed = mediaRegisterSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "The upload details were not valid." };
  const file = parsed.data;
  if (!MEDIA_PATH_PATTERN.test(file.path)) return { ok: false, message: "Unexpected storage path." };
  if (!isAllowedImageType(file.mimeType)) return { ok: false, message: "That file type is not allowed." };
  if (file.sizeBytes > MAX_IMAGE_BYTES) return { ok: false, message: "Images must be 8 MB or smaller." };

  let media: MediaItem | undefined;
  const result = await withAdmin(async (ctx) => {
    const { data: row } = await ctx.supabase.from("media").select("*").eq("id", id).maybeSingle();
    if (!row) return { ok: false, message: "That file no longer exists." };
    const old = mapMedia(row);

    if (!(await objectExists(ctx, file.path))) {
      return { ok: false, message: "The new file did not finish uploading. Please try again." };
    }

    const newUrl = publicStorageUrl(SUPABASE_URL, MEDIA_BUCKET, file.path);
    const { data, error } = await ctx.supabase
      .from("media")
      .update({
        path: file.path,
        public_url: newUrl,
        file_name: file.fileName,
        mime_type: file.mimeType,
        size_bytes: file.sizeBytes,
        width: file.width ?? null,
        height: file.height ?? null,
      })
      .eq("id", id)
      .select("*")
      .single();
    if (error) return dbErrorState(error);

    const { error: refError } = await ctx.supabase.rpc("replace_media_url", { p_old: old.publicUrl, p_new: newUrl });
    if (refError) return dbErrorState(refError, "The file was replaced, but some pages still point at the old one.");

    await ctx.supabase.storage.from(MEDIA_BUCKET).remove([old.path]);

    media = mapMedia(data);
    await logActivity(ctx, "replace", "media", `Replaced ${old.fileName} with ${file.fileName}`, id);
    revalidateSite();
    return { ok: true, message: "File replaced everywhere it was used" };
  });

  return { ok: Boolean(result?.ok), message: result?.message, media };
}
