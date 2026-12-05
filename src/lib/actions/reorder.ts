import "server-only";

import type { AdminContext } from "@/lib/actions/helpers";
import { dbErrorState, logActivity } from "@/lib/actions/helpers";
import type { ActionState } from "@/types/actions";

export type OrderedTable = "projects" | "skills" | "services" | "experiences" | "education" | "testimonials";

/**
 * Moves one row up or down within its list and rewrites sort_order for the
 * whole list in a single database call (reorder_items). Skills are ordered
 * within their category.
 */
export async function reorderWithin(
  ctx: AdminContext,
  table: OrderedTable,
  id: string,
  direction: "up" | "down",
): Promise<NonNullable<ActionState>> {
  let query = ctx.supabase.from(table).select("id, sort_order, created_at").order("sort_order").order("created_at");

  if (table === "skills") {
    const { data: row } = await ctx.supabase.from("skills").select("category").eq("id", id).maybeSingle();
    if (!row) return { ok: false, message: "That item no longer exists." };
    query = query.eq("category", String(row.category));
  }

  const { data, error } = await query;
  if (error) return dbErrorState(error, "Could not reorder.");

  const ids = (data ?? []).map((r: { id: unknown }) => String(r.id));
  const index = ids.indexOf(id);
  if (index === -1) return { ok: false, message: "That item no longer exists." };

  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= ids.length) return { ok: true, message: "Already at the edge" };

  [ids[index], ids[target]] = [ids[target], ids[index]];

  const { error: rpcError } = await ctx.supabase.rpc("reorder_items", { p_table: table, p_ids: ids });
  if (rpcError) return dbErrorState(rpcError, "Could not reorder.");

  await logActivity(ctx, "reorder", table, `Reordered ${table}`, id);
  return { ok: true, message: "Order updated" };
}
