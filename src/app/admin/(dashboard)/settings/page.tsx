import type { Metadata } from "next";

import { AvailabilityForm, SettingsForm } from "@/components/admin/profile-forms";
import { PageHeader } from "@/components/admin/ui";
import { getProfileForEdit, getSettingsForEdit } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [settings, profile] = await Promise.all([getSettingsForEdit(), getProfileForEdit()]);
  return (
    <>
      <PageHeader title="Website settings" description="Search information, favicon, social links and what the public site shows." />
      <div className="flex max-w-4xl flex-col gap-6">
        <SettingsForm settings={settings} />
        <AvailabilityForm profile={profile} />
      </div>
    </>
  );
}
