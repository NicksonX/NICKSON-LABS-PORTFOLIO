import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProjectDetail } from "@/components/portfolio/project-detail";
import { StatusPill } from "@/components/admin/ui";
import { getProject } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Preview project" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Renders a project exactly as the public page will, including drafts. Admin only. */
export default async function PreviewProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const project = await getProject(id);
  if (!project) notFound();

  return (
    <div className="-mx-4 -my-8 sm:-mx-6 lg:-mx-10 lg:-my-10">
      <div className="sticky top-14 z-30 flex items-center justify-between gap-4 border-b border-line bg-charcoal/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:top-0 lg:px-10">
        <Link href={`/admin/projects/${project.id}`} className="inline-flex items-center gap-2 text-sm text-fg-2 hover:text-fg">
          <ArrowLeft className="size-4" strokeWidth={1.5} /> Back to editing
        </Link>
        <span className="flex items-center gap-2 text-label text-fg-3">
          Preview
          <StatusPill tone={project.status === "published" ? "live" : "draft"}>{project.status === "published" ? "Published" : "Draft"}</StatusPill>
        </span>
      </div>
      <ProjectDetail project={project} />
    </div>
  );
}
