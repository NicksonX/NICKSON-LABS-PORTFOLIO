"use server";

import { redirect } from "next/navigation";

import { dbErrorState, logActivity, revalidateSite, withAdmin } from "@/lib/actions/helpers";
import { reorderWithin } from "@/lib/actions/reorder";
import { fieldErrors, formToObject, projectSchema } from "@/lib/validation";
import type { ActionState } from "@/types/actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function saveProject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = formToObject(formData);
  const id = UUID.test(raw.id ?? "") ? raw.id : null;

  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const { gallery, ...project } = parsed.data;

  const result = await withAdmin(async (ctx) => {
    let previousStatus: string | null = null;
    if (id) {
      const { data: existing } = await ctx.supabase.from("projects").select("status").eq("id", id).maybeSingle();
      if (!existing) return { ok: false, message: "This project no longer exists." };
      previousStatus = String(existing.status);
    }

    const { data, error } = await ctx.supabase.rpc("save_project", {
      p_id: id,
      p_project: project,
      p_images: gallery,
    });

    if (error) {
      if (error.code === "23505") {
        return {
          ok: false,
          message: "Another project already uses that slug.",
          fieldErrors: { slug: "This slug is already in use" },
        };
      }
      return dbErrorState(error);
    }

    const savedId = String(data);
    const published = project.status === "published";
    const action = !id
      ? "create"
      : previousStatus !== project.status
        ? published
          ? "publish"
          : "unpublish"
        : "update";
    await logActivity(ctx, action, "project", `${actionVerb(action)} project “${project.title}”`, savedId);
    revalidateSite();

    return {
      ok: true,
      id: savedId,
      message: published ? "Saved and published. It is live on the site." : "Saved as a draft. Only admins can see it.",
    };
  });

  // A new project continues on its own edit page
  if (!id && result?.ok && result.id) redirect(`/admin/projects/${result.id}?created=1`);
  return result;
}

function actionVerb(action: string) {
  switch (action) {
    case "create":
      return "Created";
    case "publish":
      return "Published";
    case "unpublish":
      return "Moved to drafts:";
    default:
      return "Updated";
  }
}

export async function setProjectStatus(id: string, status: "draft" | "published"): Promise<ActionState> {
  if (!UUID.test(id)) return { ok: false, message: "Unknown project." };
  return withAdmin(async (ctx) => {
    const { data: existing } = await ctx.supabase.from("projects").select("title, published_at").eq("id", id).maybeSingle();
    if (!existing) return { ok: false, message: "This project no longer exists." };

    const update: Record<string, unknown> = { status };
    if (status === "published" && !existing.published_at) update.published_at = new Date().toISOString();

    const { error } = await ctx.supabase.from("projects").update(update).eq("id", id);
    if (error) return dbErrorState(error);

    await logActivity(
      ctx,
      status === "published" ? "publish" : "unpublish",
      "project",
      `${status === "published" ? "Published" : "Moved to drafts:"} “${String(existing.title)}”`,
      id,
    );
    revalidateSite();
    return { ok: true, message: status === "published" ? "Published" : "Moved to drafts" };
  });
}

export async function deleteProject(id: string): Promise<ActionState> {
  if (!UUID.test(id)) return { ok: false, message: "Unknown project." };
  const result = await withAdmin(async (ctx) => {
    const { data: existing } = await ctx.supabase.from("projects").select("title").eq("id", id).maybeSingle();
    if (!existing) return { ok: false, message: "This project no longer exists." };

    const { error } = await ctx.supabase.from("projects").delete().eq("id", id);
    if (error) return dbErrorState(error, "Could not delete the project.");

    await logActivity(ctx, "delete", "project", `Deleted project “${String(existing.title)}”`, id);
    revalidateSite();
    return { ok: true, message: "Project deleted" };
  });
  if (result?.ok) redirect("/admin/projects?deleted=1");
  return result;
}

export async function moveProject(id: string, direction: "up" | "down"): Promise<ActionState> {
  if (!UUID.test(id)) return { ok: false, message: "Unknown project." };
  return withAdmin(async (ctx) => {
    const res = await reorderWithin(ctx, "projects", id, direction);
    if (res.ok) revalidateSite();
    return res;
  });
}
