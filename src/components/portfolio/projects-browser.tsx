"use client";

import { useMemo, useState } from "react";

import { ProjectCard } from "@/components/portfolio/project-card";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/content";

/** All published projects with a category filter. Filtering is client-side so the page stays static. */
export function ProjectsBrowser({ projects }: { projects: Project[] }) {
  const categories = useMemo(
    () => Array.from(new Set(projects.map((p) => p.category).filter((c): c is string => Boolean(c)))).sort(),
    [projects],
  );
  const [active, setActive] = useState<string | null>(null);
  const shown = active ? projects.filter((p) => p.category === active) : projects;

  return (
    <div>
      {categories.length > 1 && (
        <div role="group" aria-label="Filter by category" className="mb-10 flex flex-wrap gap-2">
          {[null, ...categories].map((c) => {
            const selected = active === c;
            return (
              <button
                key={c ?? "all"}
                type="button"
                aria-pressed={selected}
                onClick={() => setActive(c)}
                className={cn(
                  "h-9 rounded-control border px-3 text-sm transition-colors duration-150 ease-soft",
                  selected
                    ? "border-accent/60 bg-raised text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]"
                    : "border-line text-fg-2 hover:border-line-strong hover:text-fg",
                )}
              >
                {c ?? "All"}
                <span className="ml-2 font-mono text-label text-fg-3 tabular-nums">
                  {c ? projects.filter((p) => p.category === c).length : projects.length}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="text-fg-2">No projects in this category yet.</p>
      ) : (
        <div className="grid gap-x-8 gap-y-16 md:grid-cols-2">
          {shown.map((p, i) => (
            <ProjectCard key={p.id} project={p} priority={i < 2} />
          ))}
        </div>
      )}
    </div>
  );
}
