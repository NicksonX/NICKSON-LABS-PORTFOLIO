import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The link in a reply email: /chat/<thread>.<key>. If the key opens that chat,
 * this browser gets the chat cookie and lands on the site with the chat open.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const [thread, token] = decodeURIComponent(key).split(".");
  const home = new URL("/", request.url);

  if (!thread || !token || !UUID.test(thread) || token.length < 32 || !isSupabaseConfigured()) {
    return NextResponse.redirect(home);
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const { data, error } = await createPublicClient().rpc("chat_me", { p_thread: thread, p_token_hash: tokenHash });
  if (error || !Array.isArray(data) || data.length === 0) {
    return NextResponse.redirect(home);
  }

  const res = NextResponse.redirect(new URL("/#talk", request.url));
  res.cookies.set("nl_chat", `${thread}.${token}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}
