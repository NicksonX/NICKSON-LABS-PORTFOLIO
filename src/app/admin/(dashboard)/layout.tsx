import type { ReactNode } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { AuthCard } from "@/components/admin/auth-forms";
import { SetupNotice } from "@/components/admin/setup-notice";
import { requireAdminPage } from "@/lib/auth";
import { getChatUnreadCount, getUnreadCount } from "@/lib/data/admin";
import { isSupabaseConfigured } from "@/lib/env";

// Admin pages are per-user and always rendered fresh.
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <AuthCard title="Connect Supabase first" description="The admin area needs a Supabase project for sign-in and storage.">
        <SetupNotice />
      </AuthCard>
    );
  }

  // Server-side check on every request; the proxy is only a first gate.
  const user = await requireAdminPage();
  const [unread, chats] = await Promise.all([getUnreadCount(), getChatUnreadCount()]);

  return (
    <AdminShell email={user.email} unread={unread} chats={chats}>
      {children}
    </AdminShell>
  );
}
