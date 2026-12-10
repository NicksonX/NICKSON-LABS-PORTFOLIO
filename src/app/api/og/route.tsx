import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

import { getPublishedProjectBySlug, getSiteContent } from "@/lib/data/public";
import { splitTitle } from "@/lib/utils";

/**
 * Open Graph image (1200x630) for social previews, drawn from CMS content.
 * /api/og                 -> profile card
 * /api/og?project=<slug>  -> project card (used when a project has no screenshot)
 */
export async function GET(request: NextRequest) {
  const { profile } = await getSiteContent();
  const slug = request.nextUrl.searchParams.get("project")?.slice(0, 100);
  const project = slug ? await getPublishedProjectBySlug(slug) : null;

  const eyebrow = project ? (project.category ?? "Project") : profile.brandName;
  const title = project ? project.title : profile.headline.replace(/\*/g, "");
  const footer = project ? `${profile.name} · ${profile.brandName}` : `${profile.name} · ${splitTitle(profile.title)[0] ?? ""}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#050505",
          color: "#f5f5f5",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 26, color: "#c0c0c0", letterSpacing: 2 }}>
          <div style={{ width: 16, height: 16, backgroundColor: "#e5b93d", borderRadius: 3 }} />
          {eyebrow}
        </div>
        <div style={{ display: "flex", fontSize: title.length > 48 ? 64 : 80, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1000 }}>
          {title}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 26, color: "#8c8c8c" }}>
          <div style={{ width: 48, height: 2, backgroundColor: "#e5b93d" }} />
          {footer}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
    },
  );
}
