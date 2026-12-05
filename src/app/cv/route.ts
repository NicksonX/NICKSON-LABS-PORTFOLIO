import { NextResponse, type NextRequest } from "next/server";

import { getCurrentCvUrl } from "@/lib/data/public";

// Always resolved live, so the link on cached pages follows the published CV.
export const dynamic = "force-dynamic";

/** /cv redirects to whichever CV is currently published in the CMS. */
export async function GET(request: NextRequest) {
  const url = await getCurrentCvUrl();
  const target = url ? new URL(url, request.url) : new URL("/resume", request.url);
  const response = NextResponse.redirect(target, 302);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
