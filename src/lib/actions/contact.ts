"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";

import { SUPABASE_URL, isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";
import { contactSchema, fieldErrors, formToObject } from "@/lib/validation";
import type { ActionState } from "@/types/actions";

const MIN_FILL_MS = 3000;

/**
 * Stores a contact message. Success is only reported after the database has
 * confirmed the insert. Spam protection, in layers:
 *  1. a hidden honeypot field that people never fill in,
 *  2. a minimum time between the form rendering and submitting,
 *  3. same-origin check on the request,
 *  4. per-sender and global rate limits inside submit_contact_message().
 */
export async function submitContactMessage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = formToObject(formData);

  // 1. Honeypot. Pretend it worked so bots learn nothing.
  if (raw.company && raw.company.trim().length > 0) {
    return { ok: true, message: "Thanks, your message has been received." };
  }

  // 2. Filled in faster than a person could
  const startedAt = Number(raw.started_at);
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return { ok: false, message: "That was quick. Please wait a moment and send it again." };
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Please check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message: "The contact form is not connected yet, so your message was not sent. Please use the email address on this page.",
    };
  }

  const h = await headers();

  // 3. Same-origin check (browsers always send Origin on POST)
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return { ok: false, message: "Your message could not be sent from this page." };
      }
    } catch {
      return { ok: false, message: "Your message could not be sent from this page." };
    }
  }

  const ip = (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "").split(",")[0]?.trim() ?? "";
  const salt = process.env.CONTACT_HASH_SALT || SUPABASE_URL;
  const ipHash = ip ? createHash("sha256").update(`${salt}:${ip}`).digest("hex") : null;
  const userAgent = (h.get("user-agent") ?? "").slice(0, 400) || null;

  const db = createPublicClient();
  const { data, error } = await db.rpc("submit_contact_message", {
    p_name: parsed.data.name,
    p_email: parsed.data.email,
    p_subject: parsed.data.subject,
    p_message: parsed.data.message,
    p_ip_hash: ipHash,
    p_user_agent: userAgent,
  });

  if (error) {
    if (error.message.includes("rate_limited")) {
      return { ok: false, message: "You have sent several messages recently. Please try again in an hour, or email me directly." };
    }
    if (error.code === "22023") {
      return { ok: false, message: "Please check the fields and try again." };
    }
    console.error("[contact] insert failed", error.message);
    return { ok: false, message: "Your message could not be saved. Please try again or email me directly." };
  }

  if (!data) {
    return { ok: false, message: "Your message could not be saved. Please try again or email me directly." };
  }

  return { ok: true, message: "Thanks, your message has been received. I'll reply by email." };
}
