import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { ProjectForm } from "@/components/admin/project-form";
import { PageHeader } from "@/components/admin/ui";
import { listProjects } from "@/lib/data/admin";

export const metadata: Metadata = { title: "New project" };

export default async function NewProjectPage() {
  const { categories } = await listProjects({ page: 1 });
  return (
    <>
      <PageHeader
        eyebrow={
          <Link href="/admin/projects" className="inline-flex items-center gap-1.5 hover:text-fg-2">
            <ArrowLeft className="size-3.5" /> Projects
          </Link>
        }
        title="New project"
        description="Start as a draft. Publish when it is ready and it appears on the site immediately."
      />
      <ProjectForm categories={categories} />
    </>
  );
}
