"use server";

import { dbErrorState, logActivity, revalidateSite, withAdmin } from "@/lib/actions/helpers";
import { reorderWithin, type OrderedTable } from "@/lib/actions/reorder";
import {
  educationSchema,
  experienceSchema,
  fieldErrors,
  formToObject,
  serviceSchema,
  skillSchema,
  testimonialSchema,
} from "@/lib/validation";
import type { ActionState } from "@/types/actions";

/**
 * Create, update, delete, show/hide and reorder for the simple content
 * collections. Table names come from a fixed map, never from the client.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const COLLECTIONS = {
  skills: { table: "skills", flag: "is_enabled", label: "skill", nameField: "name" },
  services: { table: "services", flag: "is_published", label: "service", nameField: "title" },
  experiences: { table: "experiences", flag: "is_published", label: "experience entry", nameField: "role" },
  education: { table: "education", flag: "is_published", label: "education entry", nameField: "institution" },
  testimonials: { table: "testimonials", flag: "is_published", label: "testimonial", nameField: "author_name" },
} as const;

export type CollectionKey = keyof typeof COLLECTIONS;

const SCHEMAS = {
  skills: skillSchema,
  services: serviceSchema,
  experiences: experienceSchema,
  education: educationSchema,
  testimonials: testimonialSchema,
} as const;

function isCollection(key: string): key is CollectionKey {
  return Object.prototype.hasOwnProperty.call(COLLECTIONS, key);
}

export async function saveCollectionItem(
  collection: CollectionKey,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!isCollection(collection)) return { ok: false, message: "Unknown collection." };
  const config = COLLECTIONS[collection];
  const raw = formToObject(formData);
  const id = UUID.test(raw.id ?? "") ? raw.id : null;

  const parsed = SCHEMAS[collection].safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  const values = parsed.data as Record<string, unknown>;
  const name = String(values[config.nameField] ?? config.label);

  return withAdmin(async (ctx) => {
    if (id) {
      const { data, error } = await ctx.supabase.from(config.table).update(values).eq("id", id).select("id").maybeSingle();
      if (error) {
        if (error.code === "23505") return { ok: false, message: `That ${config.label} already exists.` };
        return dbErrorState(error);
      }
      if (!data) return { ok: false, message: `This ${config.label} no longer exists.` };
      await logActivity(ctx, "update", config.table, `Updated ${config.label} “${name}”`, id);
      revalidateSite();
      return { ok: true, id, message: "Saved" };
    }

    // New rows go to the end of their list
    let lastQuery = ctx.supabase.from(config.table).select("sort_order").order("sort_order", { ascending: false }).limit(1);
    if (collection === "skills") lastQuery = lastQuery.eq("category", String(values.category));
    const { data: last } = await lastQuery.maybeSingle();
    const sortOrder = typeof last?.sort_order === "number" ? last.sort_order + 1 : 0;

    const { data, error } = await ctx.supabase
      .from(config.table)
      .insert({ ...values, sort_order: sortOrder })
      .select("id")
      .single();
    if (error) {
      if (error.code === "23505") return { ok: false, message: `That ${config.label} already exists.` };
      return dbErrorState(error);
    }
    const newId = String(data.id);
    await logActivity(ctx, "create", config.table, `Added ${config.label} “${name}”`, newId);
    revalidateSite();
    return { ok: true, id: newId, message: "Added" };
  });
}

export async function deleteCollectionItem(collection: CollectionKey, id: string): Promise<ActionState> {
  if (!isCollection(collection) || !UUID.test(id)) return { ok: false, message: "Unknown item." };
  const config = COLLECTIONS[collection];

  return withAdmin(async (ctx) => {
    const { data, error } = await ctx.supabase
      .from(config.table)
      .delete()
      .eq("id", id)
      .select(config.nameField)
      .maybeSingle();
    if (error) return dbErrorState(error, "Could not delete.");
    if (!data) return { ok: false, message: `This ${config.label} no longer exists.` };
    const name = String((data as Record<string, unknown>)[config.nameField] ?? "");
    await logActivity(ctx, "delete", config.table, `Deleted ${config.label} “${name}”`, id);
    revalidateSite();
    return { ok: true, message: "Deleted" };
  });
}

export async function toggleCollectionItem(collection: CollectionKey, id: string, visible: boolean): Promise<ActionState> {
  if (!isCollection(collection) || !UUID.test(id)) return { ok: false, message: "Unknown item." };
  const config = COLLECTIONS[collection];

  return withAdmin(async (ctx) => {
    const { data, error } = await ctx.supabase
      .from(config.table)
      .update({ [config.flag]: visible })
      .eq("id", id)
      .select(config.nameField)
      .maybeSingle();
    if (error) return dbErrorState(error);
    if (!data) return { ok: false, message: `This ${config.label} no longer exists.` };
    const name = String((data as Record<string, unknown>)[config.nameField] ?? "");
    await logActivity(ctx, visible ? "publish" : "unpublish", config.table, `${visible ? "Showing" : "Hid"} ${config.label} “${name}”`, id);
    revalidateSite();
    return { ok: true, message: visible ? "Now visible on the site" : "Hidden from the site" };
  });
}

export async function moveCollectionItem(collection: CollectionKey, id: string, direction: "up" | "down"): Promise<ActionState> {
  if (!isCollection(collection) || !UUID.test(id)) return { ok: false, message: "Unknown item." };
  return withAdmin(async (ctx) => {
    const res = await reorderWithin(ctx, COLLECTIONS[collection].table as OrderedTable, id, direction);
    if (res.ok) revalidateSite();
    return res;
  });
}
