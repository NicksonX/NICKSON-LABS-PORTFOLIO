import type { Metadata } from "next";

import { AuthCard, ForgotPasswordForm } from "@/components/admin/auth-forms";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Reset your password" description="Enter your admin email and we will send you a link to choose a new password.">
      <ForgotPasswordForm />
    </AuthCard>
  );
}
