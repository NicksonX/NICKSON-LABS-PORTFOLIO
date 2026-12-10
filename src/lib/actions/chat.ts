"use server";

import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";

import { SUPABASE_URL, isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";
import type { ChatMessage } from "@/types/content";

/**
 * Visitor side of the live chat. The thread id and its secret live in an
 * httpOnly cookie; the database only stores a hash of the secret, and every
 * read or write goes through a SECURITY DEFINER function that checks it.
 */

const COOKIE = "nl_chat";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Result<T> = { ok: true; data: T } | { ok: false; message: string; reset?: boolean };

const hash = (v: string) => createHash("sha256").update(v).digest("hex");

async function session(): Promise<{ thread: string; tokenHash: string } | null> {
  const raw = (await cookies()).get(COOKIE)?.value ?? "";
  const [thread, token] = raw.split(".");
  if (!thread || !token || !UUID.test(thread) || token.length < 32) return null;
  return { thread, tokenHash: hash(token) };
}

async function sameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function friendly(message: string): { message: string; reset?: boolean } {
  if (message.includes("rate_limited")) return { message: "Slow down a little, then try again." };
  if (message.includes("no_session")) return { message: "That chat has ended. Start a new one.", reset: true };
  if (message.includes("invalid_name")) return { message: "Please enter your name." };
  if (message.includes("invalid_body")) return { message: "Messages can be up to 2,000 characters." };
  return { message: "Couldn't reach the server. Try again in a moment." };
}

/** Does this browser already have a chat? */
export async function hasChat(): Promise<boolean> {
  return (await session()) !== null;
}

export async function startChat(name: string): Promise<Result<null>> {
  const clean = String(name ?? "").trim().slice(0, 80);
  if (!clean) return { ok: false, message: "Please enter your name." };
  if (!isSupabaseConfigured()) return { ok: false, message: "Chat isn't connected yet. Please use email for now." };
  if (!(await sameOrigin())) return { ok: false, message: "Chat can't be started from this page." };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "").split(",")[0]?.trim() ?? "";
  const salt = process.env.CONTACT_HASH_SALT || SUPABASE_URL;
  const ipHash = ip ? createHash("sha256").update(`${salt}:${ip}`).digest("hex") : null;

  const token = randomBytes(32).toString("base64url");
  const { data, error } = await createPublicClient().rpc("chat_start", {
    p_name: clean,
    p_token_hash: hash(token),
    p_ip_hash: ipHash,
  });
  if (error || typeof data !== "string") {
    if (error) console.error("[chat] start failed", error.message);
    return { ok: false, ...friendly(error?.message ?? "") };
  }

  (await cookies()).set(COOKIE, `${data}.${token}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  return { ok: true, data: null };
}

export async function sendChat(body: string): Promise<Result<null>> {
  const text = String(body ?? "").trim();
  if (!text) return { ok: false, message: "Type a message first." };
  const s = await session();
  if (!s) return { ok: false, message: "Start a chat first.", reset: true };
  if (!(await sameOrigin())) return { ok: false, message: "Messages can't be sent from this page." };

  const { error } = await createPublicClient().rpc("chat_send", {
    p_thread: s.thread,
    p_token_hash: s.tokenHash,
    p_body: text.slice(0, 2000),
  });
  if (error) {
    if (!error.message.includes("no_session")) console.error("[chat] send failed", error.message);
    return { ok: false, ...friendly(error.message) };
  }
  return { ok: true, data: null };
}

export async function fetchChat(after: number): Promise<Result<ChatMessage[]>> {
  const s = await session();
  if (!s) return { ok: false, message: "No chat yet.", reset: true };
  const { data, error } = await createPublicClient().rpc("chat_history", {
    p_thread: s.thread,
    p_token_hash: s.tokenHash,
    p_after: Number.isFinite(after) ? Math.max(0, Math.floor(after)) : 0,
  });
  if (error) return { ok: false, ...friendly(error.message) };
  const rows = (data ?? []) as { id: number; sender: string; body: string; created_at: string }[];
  return {
    ok: true,
    data: rows.map((r) => ({
      id: Number(r.id),
      sender: r.sender === "admin" ? "admin" : "visitor",
      body: r.body,
      createdAt: r.created_at,
    })),
  };
}

/** Forget this browser's chat (the thread stays in the admin inbox). */
export async function leaveChat(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
