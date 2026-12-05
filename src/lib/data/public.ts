import "server-only";

import { cache } from "react";

import { seedContent, seedProjects } from "@/data/seed";
import { HAS_STATIC_CV, STATIC_CV_PATH, isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";
import type { Project, SiteContent } from "@/types/content";

import {
  mapEducation,
  mapExperience,
  mapProfile,
  mapProject,
  mapService,
  mapSettings,
  mapSkill,
  mapTestimonial,
} from "./mappers";

/**
 * Read-only queries for the public site. They use the cookie-less client, so
 * RLS only returns published content. When Supabase is not configured the
 * seed content is used, so a fresh clone still renders.
 */

export const PROJECT_COLUMNS =
  "id, title, slug, short_description, full_description, category, technologies, thumbnail_url, thumbnail_alt, live_url, github_url, completed_on, build_status, is_featured, status, sort_order, published_at, created_at, updated_at, project_images(id, image_url, alt_text, caption, sort_order)";

function logQueryError(scope: string, error: { message: string } | null) {
  if (error) console.error(`[content] ${scope} query failed: ${error.message}`);
}

function staticCvUrl(): string | null {
  return HAS_STATIC_CV ? STATIC_CV_PATH : null;
}

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  if (!isSupabaseConfigured()) {
    return { ...seedContent, cvUrl: staticCvUrl() };
  }

  const db = createPublicClient();
  const [profile, settings, skills, services, projects, experiences, education, testimonials, cv] = await Promise.all([
    db.from("profiles").select("*").eq("id", 1).maybeSingle(),
    db.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    db.from("skills").select("*").eq("is_enabled", true).order("sort_order").order("name"),
    db.from("services").select("*").eq("is_published", true).order("sort_order"),
    db.from("projects").select(PROJECT_COLUMNS).eq("status", "published").order("sort_order").order("created_at", { ascending: false }),
    db.from("experiences").select("*").eq("is_published", true).order("sort_order").order("start_date", { ascending: false }),
    db.from("education").select("*").eq("is_published", true).order("sort_order"),
    db.from("testimonials").select("*").eq("is_published", true).order("sort_order"),
    db.from("documents").select("public_url").eq("kind", "cv").eq("is_current", true).maybeSingle(),
  ]);

  logQueryError("profile", profile.error);
  logQueryError("settings", settings.error);
  logQueryError("skills", skills.error);
  logQueryError("services", services.error);
  logQueryError("projects", projects.error);
  logQueryError("experiences", experiences.error);
  logQueryError("education", education.error);
  logQueryError("testimonials", testimonials.error);
  logQueryError("documents", cv.error);

  const cvUrl = typeof cv.data?.public_url === "string" ? cv.data.public_url : staticCvUrl();

  return {
    profile: profile.data ? mapProfile(profile.data) : seedContent.profile,
    settings: settings.data ? mapSettings(settings.data) : seedContent.settings,
    skills: skills.error ? seedContent.skills : (skills.data ?? []).map(mapSkill),
    services: services.error ? seedContent.services : (services.data ?? []).map(mapService),
    projects: projects.error ? seedContent.projects : (projects.data ?? []).map(mapProject),
    experiences: experiences.error ? [] : (experiences.data ?? []).map(mapExperience),
    education: education.error ? seedContent.education : (education.data ?? []).map(mapEducation),
    testimonials: testimonials.error ? [] : (testimonials.data ?? []).map(mapTestimonial),
    cvUrl,
  };
});

export const getPublishedProjectBySlug = cache(async (slug: string): Promise<Project | null> => {
  if (!isSupabaseConfigured()) {
    return seedProjects.find((p) => p.slug === slug) ?? null;
  }
  const db = createPublicClient();
  const { data, error } = await db
    .from("projects")
    .select(PROJECT_COLUMNS)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  logQueryError("project by slug", error);
  return data ? mapProject(data) : null;
});

export async function getPublishedSlugs(): Promise<string[]> {
  if (!isSupabaseConfigured()) return seedProjects.map((p) => p.slug);
  const db = createPublicClient();
  const { data, error } = await db.from("projects").select("slug").eq("status", "published");
  logQueryError("project slugs", error);
  return (data ?? []).map((r: { slug: unknown }) => String(r.slug));
}

/** The URL behind the public "Download CV" link, resolved live. */
export async function getCurrentCvUrl(): Promise<string | null> {
  if (!isSupabaseConfigured()) return staticCvUrl();
  const db = createPublicClient();
  const { data, error } = await db
    .from("documents")
    .select("public_url")
    .eq("kind", "cv")
    .eq("is_current", true)
    .maybeSingle();
  logQueryError("current CV", error);
  return typeof data?.public_url === "string" ? data.public_url : staticCvUrl();
}
