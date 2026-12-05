import { ChevronLeft, ChevronRight, Plus, Search, Star } from "lucide-react";
import Link from "next/link";

import { Thumb } from "@/components/admin/media-picker";
import { ProjectRowActions } from "@/components/admin/project-row-actions";
import { EmptyState, PageHeader, StatusPill } from "@/components/admin/ui";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { controlClasses } from "@/components/ui/field";
import type { ProjectFilters } from "@/lib/data/admin";
import { cn, formatDate } from "@/lib/utils";
import type { Project } from "@/types/content";

export function ProjectsTable({
  projects,
  total,
  categories,
  filters,
  pageSize,
  notice,
}: {
  projects: Project[];
  total: number;
  categories: string[];
  filters: ProjectFilters;
  pageSize: number;
  notice?: string | null;
}) {
  const page = filters.page ?? 1;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const filtered = Boolean(filters.q || filters.status || filters.category);
  // Manual ordering only makes sense on the unfiltered, default-sorted list
  const canMove = !filtered && (!filters.sort || filters.sort === "order");

  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.status) params.set("status", filters.status);
    if (filters.category) params.set("category", filters.category);
    if (filters.sort) params.set("sort", filters.sort);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/admin/projects${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Projects"
        description="Published projects appear on the site straight away. Drafts stay private."
        actions={
          <ButtonLink href="/admin/projects/new">
            <Plus />
            New project
          </ButtonLink>
        }
      />

      {notice && (
        <p role="status" className="mb-6 rounded-control border border-line-strong bg-raised px-4 py-3 text-sm text-fg">
          {notice}
        </p>
      )}

      <form method="get" className="mb-4 grid gap-2 rounded-card border border-line bg-surface p-3 md:grid-cols-[minmax(0,1fr)_160px_180px_170px_auto]">
        <label className="relative">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-steel" strokeWidth={1.5} aria-hidden="true" />
          <input name="q" defaultValue={filters.q ?? ""} placeholder="Search" className={cn(controlClasses, "h-10 pl-9 text-sm")} />
        </label>
        <label>
          <span className="sr-only">Status</span>
          <select name="status" defaultValue={filters.status ?? ""} className={cn(controlClasses, "h-10 text-sm")}>
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select name="category" defaultValue={filters.category ?? ""} className={cn(controlClasses, "h-10 text-sm")}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Sort</span>
          <select name="sort" defaultValue={filters.sort ?? "order"} className={cn(controlClasses, "h-10 text-sm")}>
            <option value="order">Site order</option>
            <option value="updated">Recently updated</option>
            <option value="newest">Newest first</option>
            <option value="title">Title A to Z</option>
          </select>
        </label>
        <div className="flex gap-2">
          <button type="submit" className={buttonClasses("secondary", "md", "h-10")}>
            Apply
          </button>
          {filtered && (
            <Link href="/admin/projects" className={buttonClasses("ghost", "md", "h-10")}>
              Clear
            </Link>
          )}
        </div>
      </form>

      {projects.length === 0 ? (
        filtered ? (
          <EmptyState title="No projects match">Try a different search or clear the filters.</EmptyState>
        ) : (
          <EmptyState title="No projects yet" action={<ButtonLink href="/admin/projects/new" size="sm">Create a project</ButtonLink>}>
            Add your first project. Save it as a draft until it is ready.
          </EmptyState>
        )
      ) : (
        <div className="overflow-hidden rounded-card border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-label text-fg-3">
              <tr>
                <th scope="col" className="px-4 py-3 font-normal">Project</th>
                <th scope="col" className="hidden px-4 py-3 font-normal md:table-cell">Status</th>
                <th scope="col" className="hidden px-4 py-3 font-normal lg:table-cell">Category</th>
                <th scope="col" className="hidden px-4 py-3 font-normal xl:table-cell">Updated</th>
                <th scope="col" className="px-4 py-3 text-right font-normal">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {projects.map((p, i) => (
                <tr key={p.id} className="transition-colors duration-150 ease-soft hover:bg-raised/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="plate relative hidden aspect-[16/10] w-16 shrink-0 overflow-hidden rounded-[6px] border border-line sm:block">
                        {p.thumbnailUrl ? (
                          <Thumb src={p.thumbnailUrl} alt="" />
                        ) : (
                          <span className="flex h-full items-center justify-center font-mono text-[11px] text-fg-3">
                            {p.title.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link href={`/admin/projects/${p.id}`} className="flex items-center gap-1.5 truncate text-fg hover:underline hover:decoration-line-strong hover:underline-offset-4">
                          {p.title}
                          {p.isFeatured && <Star className="size-3.5 shrink-0 fill-silver/40 text-silver" strokeWidth={1.5} aria-label="Featured" />}
                        </Link>
                        <p className="truncate font-mono text-[12px] text-fg-3">/projects/{p.slug}</p>
                        <div className="mt-1 md:hidden">
                          <StatusPill tone={p.status === "published" ? "live" : "draft"}>{p.status === "published" ? "Published" : "Draft"}</StatusPill>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <div className="flex flex-wrap gap-1.5">
                      <StatusPill tone={p.status === "published" ? "live" : "draft"}>{p.status === "published" ? "Published" : "Draft"}</StatusPill>
                      {p.buildStatus === "in_progress" && <StatusPill tone="muted">In progress</StatusPill>}
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 text-fg-2 lg:table-cell">{p.category ?? "—"}</td>
                  <td className="hidden px-4 py-3 font-mono text-[12px] text-fg-3 xl:table-cell">{formatDate(p.updatedAt)}</td>
                  <td className="px-2 py-3">
                    <ProjectRowActions
                      id={p.id}
                      title={p.title}
                      status={p.status}
                      canMove={canMove}
                      isFirst={page === 1 && i === 0}
                      isLast={page === pages && i === projects.length - 1}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-sm text-fg-2">
          <span className="font-mono text-label text-fg-3 tabular-nums">
            {total} project{total === 1 ? "" : "s"} · page {page} of {pages}
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link href={pageHref(page - 1)} className={buttonClasses("secondary", "sm")}>
                <ChevronLeft />
                Previous
              </Link>
            ) : null}
            {page < pages ? (
              <Link href={pageHref(page + 1)} className={buttonClasses("secondary", "sm")}>
                Next
                <ChevronRight />
              </Link>
            ) : null}
          </div>
        </nav>
      )}
    </>
  );
}
