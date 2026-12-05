import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthCard, ResetPasswordForm } from "@/components/admin/auth-forms";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Choose a new password" };
export const dynamic = "force-dynamic";

/** Reached from the reset email via /admin/auth/callback, which signs the user in. */
export default async function ResetPasswordPage() {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login?error=link_expired");

  return (
    <AuthCard title="Choose a new password" description={user.email ? `For ${user.email}` : undefined}>
      <ResetPasswordForm />
    </AuthCard>
  );
}
