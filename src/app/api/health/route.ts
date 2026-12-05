import { NextResponse } from "next/server";

import { getSiteUrl, isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Deployment check. Reports whether Supabase is configured and reachable and
 * whether the migrations have been applied. Never returns keys or row data.
 */
export async function GET() {
  const configured = isSupabaseConfigured();
  let database: "ok" | "unreachable" | "not_migrated" | "not_configured" = "not_configured";

  if (configured) {
    const { error } = await createPublicClient().from("site_settings").select("id").limit(1);
    if (!error) database = "ok";
    else if (error.code === "42P01" || error.code === "PGRST205") database = "not_migrated";
    else database = "unreachable";
  }

  return NextResponse.json(
    {
      status: database === "ok" ? "ok" : "degraded",
      supabaseConfigured: configured,
      database,
      siteUrlConfigured: Boolean(getSiteUrl()),
      time: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
