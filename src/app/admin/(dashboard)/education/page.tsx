import type { Metadata } from "next";

import { CollectionList } from "@/components/admin/collection-list";
import { EducationForm } from "@/components/admin/collection-forms";
import { PageHeader } from "@/components/admin/ui";
import { listEducation } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Education" };

export default async function EducationPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const [{ edit }, items] = await Promise.all([searchParams, listEducation()]);
  const editing = items.find((s) => s.id === edit) ?? null;

  return (
    <>
      <PageHeader title="Education" description="Institutions, qualifications and courses. Add details here when you are ready; nothing is assumed." />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_460px]">
        <CollectionList
          collection="education"
          basePath="/admin/education"
          activeId={editing?.id}
          title="Education"
          emptyTitle="No education added"
          rows={items.map((x) => ({
            id: x.id,
            title: x.institution,
            subtitle: [x.qualification, x.fieldOfStudy].filter(Boolean).join(", ") || "No qualification added yet",
            visible: x.isPublished,
          }))}
        />
        <div className="xl:sticky xl:top-6 xl:self-start">
          <EducationForm item={editing} />
        </div>
      </div>
    </>
  );
}
