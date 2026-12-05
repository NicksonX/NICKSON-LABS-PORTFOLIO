"use server";

import { dbErrorState, logActivity, revalidateSite, withAdmin } from "@/lib/actions/helpers";
import { SUPABASE_URL } from "@/lib/env";
import { DOCUMENTS_BUCKET, DOCUMENT_PATH_PATTERN, MAX_DOCUMENT_BYTES, publicStorageUrl } from "@/lib/storage";
import { documentRegisterSchema } from "@/lib/validation";
import type { ActionState } from "@/types/actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Records a CV the browser uploaded to the documents bucket. */
export async function registerDocument(input: unknown): Promise<ActionState> {
  const parsed = documentRegisterSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "The upload details were not valid." };
  const doc = parsed.data;
  if (!DOCUMENT_PATH_PATTERN.test(doc.path)) return { ok: false, message: "Unexpected storage path." };
  if (!doc.fileName.toLowerCase().endsWith(".pdf")) return { ok: false, message: "Upload your CV as a PDF." };
  if (doc.sizeBytes > MAX_DOCUMENT_BYTES) return { ok: false, message: "PDFs must be 10 MB or smaller." };

  return withAdmin(async (ctx) => {
    const slash = doc.path.lastIndexOf("/");
    const { data: listed, error: listError } = await ctx.supabase.storage
      .from(DOCUMENTS_BUCKET)
      .list(doc.path.slice(0, slash), { search: doc.path.slice(slash + 1), limit: 5 });
    if (listError || !(listed ?? []).some((o: { name: string }) => o.name === doc.path.slice(slash + 1))) {
      return { ok: false, message: "The PDF did not finish uploading. Please try again." };
    }

    const { data, error } = await ctx.supabase
      .from("documents")
      .insert({
        kind: "cv",
        title: doc.title,
        path: doc.path,
        public_url: publicStorageUrl(SUPABASE_URL, DOCUMENTS_BUCKET, doc.path),
        file_name: doc.fileName,
        size_bytes: doc.sizeBytes,
        created_by: ctx.user.id,
      })
      .select("id")
      .single();
    if (error) return dbErrorState(error);

    const id = String(data.id);
    if (doc.makeCurrent) {
      const { error: currentError } = await ctx.supabase.rpc("set_current_document", { p_id: id });
      if (currentError) return dbErrorState(currentError, "Uploaded, but could not publish it. Use Publish in the list.");
    }

    await logActivity(ctx, "upload", "document", `Uploaded CV “${doc.title}”${doc.makeCurrent ? " and published it" : ""}`, id);
    revalidateSite();
    return { ok: true, id, message: doc.makeCurrent ? "CV uploaded and published" : "CV uploaded" };
  });
}

export async function publishDocument(id: string): Promise<ActionState> {
  if (!UUID.test(id)) return { ok: false, message: "Unknown document." };
  return withAdmin(async (ctx) => {
    const { error } = await ctx.supabase.rpc("set_current_document", { p_id: id });
    if (error) return dbErrorState(error);
    await logActivity(ctx, "publish", "document", "Published a CV", id);
    revalidateSite();
    return { ok: true, message: "This CV is now the one visitors download" };
  });
}

export async function unpublishDocument(id: string): Promise<ActionState> {
  if (!UUID.test(id)) return { ok: false, message: "Unknown document." };
  return withAdmin(async (ctx) => {
    const { error } = await ctx.supabase.from("documents").update({ is_current: false }).eq("id", id);
    if (error) return dbErrorState(error);
    await logActivity(ctx, "unpublish", "document", "Unpublished the CV", id);
    revalidateSite();
    return { ok: true, message: "CV unpublished. The download button is hidden." };
  });
}

export async function deleteDocument(id: string): Promise<ActionState> {
  if (!UUID.test(id)) return { ok: false, message: "Unknown document." };
  return withAdmin(async (ctx) => {
    const { data: row, error } = await ctx.supabase.from("documents").select("path, title").eq("id", id).maybeSingle();
    if (error) return dbErrorState(error);
    if (!row) return { ok: false, message: "That document no longer exists." };

    const { error: storageError } = await ctx.supabase.storage.from(DOCUMENTS_BUCKET).remove([String(row.path)]);
    if (storageError) return { ok: false, message: "Could not remove the PDF from storage." };

    const { error: deleteError } = await ctx.supabase.from("documents").delete().eq("id", id);
    if (deleteError) return dbErrorState(deleteError);

    await logActivity(ctx, "delete", "document", `Deleted CV “${String(row.title)}”`, id);
    revalidateSite();
    return { ok: true, message: "CV deleted" };
  });
}
