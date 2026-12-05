"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { dbErrorState, logActivity, withAdmin } from "@/lib/actions/helpers";
import type { ActionState } from "@/types/actions";
import type { MessageStatus } from "@/types/content";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STATUSES: MessageStatus[] = ["unread", "read", "archived"];

export async function setMessageStatus(id: string, status: MessageStatus): Promise<ActionState> {
  if (!UUID.test(id) || !STATUSES.includes(status)) return { ok: false, message: "Unknown message." };
  return withAdmin(async (ctx) => {
    const { error } = await ctx.supabase
      .from("contact_messages")
      .update({ status, read_at: status === "unread" ? null : new Date().toISOString() })
      .eq("id", id);
    if (error) return dbErrorState(error);
    if (status === "archived") await logActivity(ctx, "status", "message", "Archived a message", id);
    revalidatePath("/admin", "layout");
    const label = status === "unread" ? "Marked as unread" : status === "read" ? "Marked as read" : "Archived";
    return { ok: true, message: label };
  });
}

/** Opening a message marks it read. Called from the browser, never during render. */
export async function markMessageRead(id: string): Promise<ActionState> {
  if (!UUID.test(id)) return { ok: false, message: "Unknown message." };
  return withAdmin(async (ctx) => {
    const { error } = await ctx.supabase
      .from("contact_messages")
      .update({ status: "read", read_at: new Date().toISOString() })
      .eq("id", id)
      .eq("status", "unread");
    if (error) return dbErrorState(error);
    revalidatePath("/admin", "layout");
    return { ok: true };
  });
}

export async function deleteMessage(id: string): Promise<ActionState> {
  if (!UUID.test(id)) return { ok: false, message: "Unknown message." };
  const result = await withAdmin(async (ctx) => {
    const { error } = await ctx.supabase.from("contact_messages").delete().eq("id", id);
    if (error) return dbErrorState(error, "Could not delete the message.");
    await logActivity(ctx, "delete", "message", "Deleted a message", id);
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Message deleted" };
  });
  if (result?.ok) redirect("/admin/messages?deleted=1");
  return result;
}
