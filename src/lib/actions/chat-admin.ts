"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { dbErrorState, logActivity, withAdmin } from "@/lib/actions/helpers";
import { requireAdmin } from "@/lib/auth";
import { chatEmailConfigured, sendReplyEmail } from "@/lib/chat-email";
import { mapChatMessage } from "@/lib/data/admin";
import { getSiteUrl } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/types/actions";
import type { ChatMessage } from "@/types/content";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const AWAY_MS = 2 * 60 * 1000; // not polled for 2 minutes = not on the site
const EMAIL_GAP_MS = 10 * 60 * 1000; // at most one email per 10 minutes per chat

export async function replyChat(threadId: string, body: string): Promise<ActionState> {
  const text = String(body ?? "").trim();
  if (!UUID.test(threadId)) return { ok: false, message: "Unknown chat." };
  if (!text || text.length > 2000) return { ok: false, message: "Replies are 1 to 2,000 characters." };
  return withAdmin(async (ctx) => {
    const { error } = await ctx.supabase.from("chat_messages").insert({ thread_id: threadId, sender: "admin", body: text });
    if (error) return dbErrorState(error, "Reply not sent. Try again.");
    await ctx.supabase.from("chat_threads").update({ unread_admin: 0 }).eq("id", threadId);

    // Email them if they've left the site
    const { data: t } = await ctx.supabase
      .from("chat_threads")
      .select("name, email, visitor_seen_at, emailed_at")
      .eq("id", threadId)
      .maybeSingle();
    if (!t?.email || !chatEmailConfigured()) return { ok: true };
    const now = Date.now();
    const seen = t.visitor_seen_at ? Date.parse(t.visitor_seen_at) : 0;
    const emailed = t.emailed_at ? Date.parse(t.emailed_at) : 0;
    if (now - seen < AWAY_MS) return { ok: true, message: "They're on the site, so no email." };
    if (now - emailed < EMAIL_GAP_MS) return { ok: true, message: "Already emailed them a few minutes ago." };

    // A fresh key for the email link, so it opens this chat on any device
    const key = randomBytes(32).toString("base64url");
    const { error: keyError } = await ctx.supabase
      .from("chat_keys")
      .insert({ thread_id: threadId, key_hash: createHash("sha256").update(key).digest("hex") });
    if (keyError) return { ok: true, message: "Reply sent, but the email link couldn't be created." };

    const h = await headers();
    const origin = getSiteUrl() ?? `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
    const { data: profile } = await ctx.supabase.from("profiles").select("name").eq("id", 1).maybeSingle();
    const sent = await sendReplyEmail({
      to: t.email,
      name: t.name,
      from: (profile?.name as string | undefined)?.split(/\s+/)[0] || "Caleb",
      reply: text,
      link: `${origin}/chat/${threadId}.${key}`,
    });
    if (sent) await ctx.supabase.from("chat_threads").update({ emailed_at: new Date().toISOString() }).eq("id", threadId);
    return { ok: true, message: sent ? `Emailed ${t.email}` : "Reply sent, but the email failed." };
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
