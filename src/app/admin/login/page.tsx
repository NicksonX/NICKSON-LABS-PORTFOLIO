import type { Metadata } from "next";

import { AuthCard, LoginForm } from "@/components/admin/auth-forms";
import { SetupNotice } from "@/components/admin/setup-notice";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

const NOTICES: Record<string, string> = {
  not_admin: "That account is signed in but is not an administrator.",
  link_expired: "That link has expired or was already used. Request a new one.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;

  if (!isSupabaseConfigured()) {
    return (
      <AuthCard title="Connect Supabase first" description="The admin area needs a Supabase project for sign-in and storage.">
        <SetupNotice />
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Sign in to NICKSON LABS" description="Administrators only. There is no public sign-up.">
      <LoginForm next={next} notice={error ? (NOTICES[error] ?? null) : null} />
    </AuthCard>
  );
}
