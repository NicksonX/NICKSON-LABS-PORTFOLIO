import type { Metadata } from "next";

import { CollectionList } from "@/components/admin/collection-list";
import { SkillForm } from "@/components/admin/collection-forms";
import { PageHeader } from "@/components/admin/ui";
import { SKILL_CATEGORIES } from "@/data/site";
import { listSkills } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Skills" };

export default async function SkillsPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const [{ edit }, skills] = await Promise.all([searchParams, listSkills()]);
  const editing = skills.find((s) => s.id === edit) ?? null;

  return (
    <>
      <PageHeader title="Skills" description="Grouped into four categories on the site. Order within a category with the arrows; hide a skill without deleting it." />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex flex-col gap-6">
          {SKILL_CATEGORIES.map((category) => (
            <CollectionList
              key={category.value}
              collection="skills"
              basePath="/admin/skills"
              activeId={editing?.id}
              title={category.label}
              description={category.description}
              emptyTitle="No skills in this category"
              hiddenLabel="Disabled"
              rows={skills
                .filter((s) => s.category === category.value)
                .map((s) => ({ id: s.id, title: s.name, visible: s.isEnabled }))}
            />
          ))}
        </div>
        <div className="xl:sticky xl:top-6 xl:self-start">
          <SkillForm skill={editing} />
        </div>
      </div>
    </>
  );
}
