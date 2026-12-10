import "server-only";

import { cache } from "react";

import { seedProfile, seedSettings } from "@/data/seed";
import { createClient } from "@/lib/supabase/server";
import type {
  ActivityEntry,
  ChatMessage,
  ChatThread,
  ContactMessage,
  CvDocument,
  Education,
  Experience,
  MediaItem,
  MessageStatus,
  Profile,
  Project,
  Service,
  SiteSettings,
  Skill,
  Testimonial,
} from "@/types/content";

import {
  mapActivity,
  mapDocument,
  mapEducation,
  mapExperience,
  mapMedia,
  mapMessage,
  mapProfile,
  mapProject,
  mapService,
  mapSettings,
  mapSkill,
  mapTestimonial,
} from "./mappers";
import { PROJECT_COLUMNS } from "./public";

/**
 * Queries for admin pages. They run with the admin's session, so RLS returns
 * drafts, hidden items and messages. Pages call requireAdminPage() first.
 */

export interface DashboardStats {
  projectsTotal: number;
  projectsPublished: number;
  projectsDraft: number;
  servicesTotal: number;
  skillsTotal: number;
  messagesTotal: number;
  messagesUnread: number;
  mediaTotal: number;
}

export async function getDashboard(): Promise<{
  stats: DashboardStats;
  activity: ActivityEntry[];
  recentMessages: ContactMessage[];
  error: string | null;
}> {
  const supabase = await createClient();
  const [stats, activity, messages] = await Promise.all([
    supabase.rpc("admin_dashboard_stats"),
    supabase.from("admin_activity").select("*").order("created_at", { ascending: false }).limit(8),
    supabase
      .from("contact_messages")
      .select("*")
      .neq("status", "archived")
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  const s = (stats.data ?? {}) as Record<string, unknown>;
  const n = (k: string) => (typeof s[k] === "number" ? (s[k] as number) : Number(s[k] ?? 0) || 0);

  return {
    stats: {
      projectsTotal: n("projects_total"),
      projectsPublished: n("projects_published"),
      projectsDraft: n("projects_draft"),
      servicesTotal: n("services_total"),
      skillsTotal: n("skills_total"),
      messagesTotal: n("messages_total"),
      messagesUnread: n("messages_unread"),
      mediaTotal: n("media_total"),
    },
    activity: (activity.data ?? []).map(mapActivity),
    recentMessages: (messages.data ?? []).map(mapMessage),
    error: stats.error ? stats.error.message : null,
  };
}

export const getUnreadCount = cache(async (): Promise<number> => {
  const supabase = await createClient();
  const { count } = await supabase
    .from("contact_messages")
    .select("id", { count: "exact", head: true })
    .eq("status", "unread");
  return count ?? 0;
});

export interface ProjectFilters {
  q?: string;
  status?: string;
  category?: string;
  sort?: string;
  page?: number;
}

export const PROJECTS_PAGE_SIZE = 10;

/** Removes characters that have meaning in PostgREST filter strings. */
function cleanSearch(q: string | undefined): string {
  return (q ?? "").replace(/[%_*,()"'\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

export async function listProjects(filters: ProjectFilters): Promise<{
  projects: Project[];
  total: number;
  categories: string[];
}> {
  const supabase = await createClient();
  const page = Math.max(1, filters.page ?? 1);
  const from = (page - 1) * PROJECTS_PAGE_SIZE;

  let query = supabase.from("projects").select(PROJECT_COLUMNS, { count: "exact" });

  const q = cleanSearch(filters.q);
  if (q) query = query.or(`title.ilike.%${q}%,short_description.ilike.%${q}%,category.ilike.%${q}%`);
  if (filters.status === "draft" || filters.status === "published") query = query.eq("status", filters.status);
  if (filters.category) query = query.eq("category", filters.category.slice(0, 60));

  switch (filters.sort) {
    case "title":
      query = query.order("title");
      break;
    case "updated":
      query = query.order("updated_at", { ascending: false });
      break;
    case "newest":
      query = query.order("created_at", { ascending: false });
      break;
    default:
      query = query.order("sort_order").order("created_at", { ascending: false });
  }

  const [{ data, count, error }, cats] = await Promise.all([
    query.range(from, from + PROJECTS_PAGE_SIZE - 1),
    supabase.from("projects").select("category").not("category", "is", null),
  ]);
  if (error) console.error("[admin] list projects", error.message);

  const categories = Array.from(new Set<string>((cats.data ?? []).map((r: { category: unknown }) => String(r.category)))).sort();
  return { projects: (data ?? []).map(mapProject), total: count ?? 0, categories };
}

export async function getProject(id: string): Promise<Project | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("projects").select(PROJECT_COLUMNS).eq("id", id).maybeSingle();
  return data ? mapProject(data) : null;
}

export async function getProfileForEdit(): Promise<Profile> {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", 1).maybeSingle();
  return data ? mapProfile(data) : seedProfile;
}

export async function getSettingsForEdit(): Promise<SiteSettings> {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  return data ? mapSettings(data) : seedSettings;
}

export async function listSkills(): Promise<Skill[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("skills").select("*").order("category").order("sort_order");
  return (data ?? []).map(mapSkill);
}

export async function listServices(): Promise<Service[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("services").select("*").order("sort_order");
  return (data ?? []).map(mapService);
}

export async function listExperiences(): Promise<Experience[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("experiences").select("*").order("sort_order").order("start_date", { ascending: false });
  return (data ?? []).map(mapExperience);
}

export async function listEducation(): Promise<Education[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("education").select("*").order("sort_order");
  return (data ?? []).map(mapEducation);
}

export async function listTestimonials(): Promise<Testimonial[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("testimonials").select("*").order("sort_order");
  return (data ?? []).map(mapTestimonial);
}

export async function listMediaItems(folder?: string): Promise<MediaItem[]> {
  const supabase = await createClient();
  let query = supabase.from("media").select("*").order("created_at", { ascending: false }).limit(300);
  if (folder) query = query.eq("folder", folder);
  const { data } = await query;
  return (data ?? []).map(mapMedia);
}

export async function listDocuments(): Promise<CvDocument[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("documents").select("*").order("created_at", { ascending: false });
  return (data ?? []).map(mapDocument);
}

export const MESSAGES_PAGE_SIZE = 20;

export async function listMessages(opts: { view?: string; q?: string; page?: number }): Promise<{
  messages: ContactMessage[];
  total: number;
}> {
  const supabase = await createClient();
  const page = Math.max(1, opts.page ?? 1);
  const from = (page - 1) * MESSAGES_PAGE_SIZE;

  let query = supabase.from("contact_messages").select("*", { count: "exact" });
  const view = opts.view as MessageStatus | "inbox" | undefined;
  if (view === "unread") query = query.eq("status", "unread");
  else if (view === "archived") query = query.eq("status", "archived");
  else query = query.neq("status", "archived");

  const q = cleanSearch(opts.q);
  if (q) query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%,subject.ilike.%${q}%,message.ilike.%${q}%`);

  const { data, count } = await query.order("created_at", { ascending: false }).range(from, from + MESSAGES_PAGE_SIZE - 1);
  return { messages: (data ?? []).map(mapMessage), total: count ?? 0 };
}

export async function getMessage(id: string): Promise<ContactMessage | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("contact_messages").select("*").eq("id", id).maybeSingle();
  return data ? mapMessage(data) : null;
}

// -----------------------------------------------------------------------------
// Live chat
// -----------------------------------------------------------------------------

type ChatRow = Record<string, unknown>;

function mapThread(r: ChatRow): ChatThread {
  return {
    id: String(r.id),
    name: String(r.name ?? ""),
    email: (r.email as string | null) ?? null,
    status: r.status === "archived" ? "archived" : "open",
    unreadAdmin: Number(r.unread_admin ?? 0),
    lastMessageAt: (r.last_message_at as string | null) ?? null,
    lastPreview: (r.last_preview as string | null) ?? null,
    createdAt: String(r.created_at ?? ""),
  };
}

export function mapChatMessage(r: ChatRow): ChatMessage {
  return {
    id: Number(r.id),
    sender: r.sender === "admin" ? "admin" : "visitor",
    body: String(r.body ?? ""),
    createdAt: String(r.created_at ?? ""),
  };
}

/** Sum of unread visitor messages across open chats. 0 if the table is missing. */
export const getChatUnreadCount = cache(async (): Promise<number> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("chat_threads").select("unread_admin").gt("unread_admin", 0);
  if (error) return 0;
  return (data ?? []).reduce((sum, r) => sum + Number(r.unread_admin ?? 0), 0);
});

export async function listChats(view: "open" | "archived"): Promise<{ threads: ChatThread[]; error: string | null }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("chat_threads")
    .select("id, name, email, status, unread_admin, last_message_at, last_preview, created_at")
    .eq("status", view)
    .order("last_message_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(200);
  return { threads: (data ?? []).map(mapThread), error: error ? error.message : null };
}

export async function getChat(id: string): Promise<{ thread: ChatThread; messages: ChatMessage[] } | null> {
  const supabase = await createClient();
  const [t, m] = await Promise.all([
    supabase.from("chat_threads").select("id, name, email, status, unread_admin, last_message_at, last_preview, created_at").eq("id", id).maybeSingle(),
    supabase.from("chat_messages").select("id, sender, body, created_at").eq("thread_id", id).order("id").limit(500),
  ]);
  if (!t.data) return null;
  return { thread: mapThread(t.data), messages: (m.data ?? []).map(mapChatMessage) };
}
