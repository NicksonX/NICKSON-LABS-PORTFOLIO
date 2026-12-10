"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { dbErrorState, logActivity, withAdmin } from "@/lib/actions/helpers";
import { requireAdmin } from "@/lib/auth";
import { mapChatMessage } from "@/lib/data/admin";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/types/actions";
import type { ChatMessage } from "@/types/content";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function replyChat(threadId: string, body: string): Promise<ActionState> {
  const text = String(body ?? "").trim();
  if (!UUID.test(threadId)) return { ok: false, message: "Unknown chat." };
  if (!text || text.length > 2000) return { ok: false, message: "Replies are 1 to 2,000 characters." };
  return withAdmin(async (ctx) => {
    const { error } = await ctx.supabase.from("chat_messages").insert({ thread_id: threadId, sender: "admin", body: text });
    if (error) return dbErrorState(error, "Reply not sent. Try again.");
    await ctx.supabase.from("chat_threads").update({ unread_admin: 0 }).eq("id", threadId);
    return { ok: true };
  });
}

/** New messages after `after`, and marks the chat read. Polled by the thread page. */
export async function pollChat(threadId: string, after: number): Promise<ChatMessage[]> {
  if (!UUID.test(threadId)) return [];
  try {
    await requireAdmin();
  } catch {
    return [];
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("chat_messages")
    .select("id, sender, body, created_at")
    .eq("thread_id", threadId)
    .gt("id", Math.max(0, Math.floor(after) || 0))
    .order("id")
    .limit(200);
  if (data && data.length > 0) {
    await supabase.from("chat_threads").update({ unread_admin: 0 }).eq("id", threadId).gt("unread_admin", 0);
  }
  return (data ?? []).map(mapChatMessage);
}

export async function markChatRead(threadId: string): Promise<ActionState> {
  if (!UUID.test(threadId)) return { ok: false, message: "Unknown chat." };
  return withAdmin(async (ctx) => {
    const { error } = await ctx.supabase.from("chat_threads").update({ unread_admin: 0 }).eq("id", threadId);
    if (error) return dbErrorState(error);
    revalidatePath("/admin", "layout");
    return { ok: true };
  });
}

export async function setChatStatus(threadId: string, status: "open" | "archived"): Promise<ActionState> {
  if (!UUID.test(threadId)) return { ok: false, message: "Unknown chat." };
  return withAdmin(async (ctx) => {
    const { error } = await ctx.supabase.from("chat_threads").update({ status }).eq("id", threadId);
    if (error) return dbErrorState(error);
    revalidatePath("/admin", "layout");
    return { ok: true, message: status === "archived" ? "Chat archived" : "Chat reopened" };
  });
}

export async function deleteChat(threadId: string): Promise<ActionState> {
  if (!UUID.test(threadId)) return { ok: false, message: "Unknown chat." };
  const result = await withAdmin(async (ctx) => {
    const { error } = await ctx.supabase.from("chat_threads").delete().eq("id", threadId);
    if (error) return dbErrorState(error, "Could not delete the chat.");
    await logActivity(ctx, "delete", "message", "Deleted a live chat", threadId);
    revalidatePath("/admin", "layout");
    return { ok: true };
  });
  if (result?.ok) redirect("/admin/chats");
  return result;
}
