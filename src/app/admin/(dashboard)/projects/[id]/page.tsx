import { ArrowLeft, ArrowUpRight, Eye } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectForm } from "@/components/admin/project-form";
import { PageHeader, StatusPill } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import { getProject, listProjects } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Edit project" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  if (!UUID.test(id)) notFound();

  const [project, { categories }] = await Promise.all([getProject(id), listProjects({ page: 1 })]);
  if (!project) notFound();

  return (
    <>
      <PageHeader
        eyebrow={
          <Link href="/admin/projects" className="inline-flex items-center gap-1.5 hover:text-fg-2">
            <ArrowLeft className="size-3.5" /> Projects
          </Link>
        }
        title={project.title}
        description={
          <span className="inline-flex items-center gap-2">
            <StatusPill tone={project.status === "published" ? "live" : "draft"}>
              {project.status === "published" ? "Published" : "Draft"}
            </StatusPill>
            <span className="font-mono text-label text-fg-3">/projects/{project.slug}</span>
          </span>
        }
        actions={
          <>
            <ButtonLink href={`/admin/projects/${project.id}/preview`} variant="secondary" size="md">
              <Eye />
              Preview
            </ButtonLink>
            {project.status === "published" && (
              <ButtonLink href={`/projects/${project.slug}`} target="_blank" rel="noopener noreferrer" variant="ghost" size="md">
                View live
                <ArrowUpRight />
              </ButtonLink>
            )}
          </>
        }
      />
      {created && (
        <p role="status" className="mb-6 rounded-control border border-line-strong bg-raised px-4 py-3 text-sm text-fg">
          Project created. Keep editing, or publish it when it is ready.
        </p>
      )}
      <ProjectForm project={project} categories={categories} />
    </>
  );
}
