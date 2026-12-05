import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/env";
import { getSiteContent } from "@/lib/data/public";

export const revalidate = 600;

/** Only produced when NEXT_PUBLIC_SITE_URL is set; no domain is assumed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  if (!siteUrl) return [];

  const { projects, profile } = await getSiteContent();
  const now = new Date();
  const staticPages = ["", "/about", "/projects", "/contact", "/resume"].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: profile.updatedAt ? new Date(profile.updatedAt) : now,
  }));

  const projectPages = projects.map((p) => ({
    url: `${siteUrl}/projects/${p.slug}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
  }));

  return [...staticPages, ...projectPages];
}
