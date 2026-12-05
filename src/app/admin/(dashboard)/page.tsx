import type { Metadata } from "next";

import { Overview } from "@/components/admin/overview";
import { getDashboard } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminOverviewPage({ searchParams }: { searchParams: Promise<{ password?: string }> }) {
  const [{ stats, activity, recentMessages, error }, { password }] = await Promise.all([getDashboard(), searchParams]);
  return <Overview stats={stats} activity={activity} messages={recentMessages} error={error} passwordUpdated={password === "updated"} />;
}
