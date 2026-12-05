import type { Metadata } from "next";

import { ProjectsTable } from "@/components/admin/projects-table";
import { PROJECTS_PAGE_SIZE, listProjects } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Projects" };

type Search = { q?: string; status?: string; category?: string; sort?: string; page?: string; deleted?: string };

export default async function AdminProjectsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const filters = {
    q: sp.q?.slice(0, 80) || undefined,
    status: sp.status === "draft" || sp.status === "published" ? sp.status : undefined,
    category: sp.category?.slice(0, 60) || undefined,
    sort: ["order", "updated", "newest", "title"].includes(sp.sort ?? "") ? sp.sort : undefined,
    page: Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1),
  };
  const { projects, total, categories } = await listProjects(filters);

  return (
    <ProjectsTable
      projects={projects}
      total={total}
      categories={categories}
      filters={filters}
      pageSize={PROJECTS_PAGE_SIZE}
      notice={sp.deleted ? "Project deleted." : null}
    />
  );
}
