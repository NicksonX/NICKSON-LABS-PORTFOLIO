"use client";

import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { FormMessage } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Logo } from "@/components/ui/logo";
import { useActionForm } from "@/hooks/use-action-form";
import { requestPasswordReset, signIn, updatePassword } from "@/lib/actions/auth";

export function AuthCard({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden px-4 py-16">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,#1d1d1d_0%,#0b0b0b_50%,#050505_85%)]" />
      <div aria-hidden="true" className="grid-paper absolute inset-0 -z-10" />
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <div className="ticks">
          <div className="plate rounded-panel border border-line-strong p-6 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] sm:p-8">
            <h1 className="text-silver text-xl font-medium">{title}</h1>
            {description && <p className="mt-2 text-sm leading-6 text-fg-2">{description}</p>}
            <div className="mt-6">{children}</div>
          </div>
        </div>
        <p className="mt-6 text-center text-label text-fg-3">
          <Link href="/" className="hover:text-fg-2">
            Back to the website
          </Link>
        </p>
      </div>
    </main>
  );
}

export function LoginForm({ next, notice }: { next?: string; notice?: string | null }) {
  const { state, pending, formAction, onSubmit, errors } = useActionForm(signIn);
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="next" value={next ?? ""} />
      {notice && !state && <FormMessage state={{ ok: false, message: notice }} />}
      <Field id="email" label="Email" error={errors.email}>
        <Input id="email" type="email" autoComplete="username" autoFocus required error={errors.email} />
      </Field>
      <Field id="password" label="Password" error={errors.password}>
        <Input id="password" type="password" autoComplete="current-password" required error={errors.password} />
      </Field>
      <FormMessage state={state && !state.ok ? state : null} />
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending && <LoaderCircle className="animate-spin" />}
        {pending ? "Signing in" : "Sign in"}
      </Button>
      <Link href="/admin/forgot-password" className="text-center text-sm text-fg-2 hover:text-fg">
        Forgot your password?
      </Link>
    </form>
  );
}

export function ForgotPasswordForm() {
  const { state, pending, formAction, onSubmit, errors } = useActionForm(requestPasswordReset);
  if (state?.ok) {
    return (
      <div className="flex flex-col gap-5">
        <FormMessage state={state} />
        <Link href="/admin/login" className="text-center text-sm text-fg-2 hover:text-fg">
          Back to sign in
        </Link>
      </div>
    );
  }
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <Field id="email" label="Email" error={errors.email}>
        <Input id="email" type="email" autoComplete="username" required error={errors.email} />
      </Field>
      <FormMessage state={state} />
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending && <LoaderCircle className="animate-spin" />}
        Send reset link
      </Button>
      <Link href="/admin/login" className="text-center text-sm text-fg-2 hover:text-fg">
        Back to sign in
      </Link>
    </form>
  );
}

export function ResetPasswordForm() {
  const { state, pending, formAction, onSubmit, errors } = useActionForm(updatePassword);
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <Field id="password" label="New password" error={errors.password} hint="At least 12 characters.">
        <Input id="password" type="password" autoComplete="new-password" required hasHint error={errors.password} />
      </Field>
      <Field id="confirm" label="Repeat password" error={errors.confirm}>
        <Input id="confirm" type="password" autoComplete="new-password" required error={errors.confirm} />
      </Field>
      <FormMessage state={state} />
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending && <LoaderCircle className="animate-spin" />}
        Update password
      </Button>
    </form>
  );
}
