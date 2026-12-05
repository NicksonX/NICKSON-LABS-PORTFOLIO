import type { Metadata } from "next";

import { MediaLibrary } from "@/components/admin/media-library";
import { PageHeader } from "@/components/admin/ui";
import { listMediaItems } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Media library" };

export default async function MediaPage() {
  const items = await listMediaItems();
  return (
    <>
      <PageHeader
        title="Media library"
        description="Images for projects, your profile, services and the site. Replacing a file updates every page that uses it; files in use cannot be deleted."
      />
      <MediaLibrary items={items} />
    </>
  );
}
