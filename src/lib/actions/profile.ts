"use server";

import { dbErrorState, logActivity, revalidateSite, withAdmin } from "@/lib/actions/helpers";
import { availabilitySchema, fieldErrors, formToObject, profileSchema, settingsSchema } from "@/lib/validation";
import type { ActionState } from "@/types/actions";

export async function saveProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = profileSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  return withAdmin(async (ctx) => {
    const { error } = await ctx.supabase.from("profiles").upsert({ id: 1, ...parsed.data }, { onConflict: "id" });
    if (error) return dbErrorState(error);
    await logActivity(ctx, "update", "profile", "Updated profile");
    revalidateSite();
    return { ok: true, message: "Profile saved. The public site is updated." };
  });
}

export async function saveAvailability(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = availabilitySchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  return withAdmin(async (ctx) => {
    const { error } = await ctx.supabase.from("profiles").update(parsed.data).eq("id", 1);
    if (error) return dbErrorState(error);
    await logActivity(ctx, "update", "profile", `Availability set to ${parsed.data.availability_status}`);
    revalidateSite();
    return { ok: true, message: "Availability updated" };
  });
}

export async function saveSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = settingsSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  return withAdmin(async (ctx) => {
    const { error } = await ctx.supabase.from("site_settings").upsert({ id: 1, ...parsed.data }, { onConflict: "id" });
    if (error) return dbErrorState(error);
    await logActivity(ctx, "update", "settings", "Updated website settings");
    revalidateSite();
    return { ok: true, message: "Settings saved" };
  });
}
