import type { Metadata } from "next";

import { CollectionList } from "@/components/admin/collection-list";
import { ExperienceForm } from "@/components/admin/collection-forms";
import { PageHeader } from "@/components/admin/ui";
import { listExperiences } from "@/lib/data/admin";
import { formatRange } from "@/lib/utils";

export const metadata: Metadata = { title: "Experience" };

export default async function ExperiencePage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const [{ edit }, items] = await Promise.all([searchParams, listExperiences()]);
  const editing = items.find((s) => s.id === edit) ?? null;

  return (
    <>
      <PageHeader
        title="Experience"
        description="Roles shown on the timeline and the resume. The timeline is hidden on the site until at least one entry is published."
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_460px]">
        <CollectionList
          collection="experiences"
          basePath="/admin/experience"
          activeId={editing?.id}
          title="Timeline"
          emptyTitle="No experience added"
          emptyBody="Add a role with its organization and dates. Nothing is pre-filled."
          rows={items.map((x) => ({
            id: x.id,
            title: `${x.role}, ${x.organization}`,
            subtitle: formatRange(x.startDate, x.endDate, x.isCurrent),
            visible: x.isPublished,
          }))}
        />
        <div className="xl:sticky xl:top-6 xl:self-start">
          <ExperienceForm item={editing} />
        </div>
      </div>
    </>
  );
}
