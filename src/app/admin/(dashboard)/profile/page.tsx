import type { Metadata } from "next";

import { AvailabilityForm, ProfileForm } from "@/components/admin/profile-forms";
import { PageHeader } from "@/components/admin/ui";
import { getProfileForEdit } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const profile = await getProfileForEdit();
  return (
    <>
      <PageHeader title="Profile" description="Your name, photograph, biography and contact details. Saving updates the public site." />
      <div className="flex max-w-4xl flex-col gap-6">
        <AvailabilityForm profile={profile} />
        <ProfileForm profile={profile} />
      </div>
    </>
  );
}
