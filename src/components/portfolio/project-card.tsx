import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { ProjectMedia } from "@/components/portfolio/project-media";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { cn, displayHost, safeHref } from "@/lib/utils";
import type { Project } from "@/types/content";

export function BuildStatus({ project, className }: { project: Project; className?: string }) {
  if (project.buildStatus !== "in_progress") return null;
  return (
    <span className={cn("inline-flex items-center gap-2 font-mono text-label text-fg-2", className)}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-accent/70" />
      In progress
    </span>
  );
}

/** Project card. The title link stretches over the card; outbound links sit above it. */
export function ProjectCard({ project, layout = "stacked", priority = false }: { project: Project; layout?: "wide" | "stacked"; priority?: boolean }) {
  const live = safeHref(project.liveUrl);
  const repo = safeHref(project.githubUrl);
  const wide = layout === "wide";

  return (
    <article
      className={cn("group relative grid gap-6", wide ? "md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-center md:gap-12" : "")}
      data-reveal
    >
      <div className="ticks ticks-tight ticks-hover">
        <ProjectMedia
          project={project}
          large={wide}
          priority={priority}
          sizes={wide ? "(min-width: 768px) 640px, 100vw" : "(min-width: 768px) 560px, 100vw"}
        />
      </div>

      <div className={cn("flex flex-col", wide ? "md:pr-6" : "pb-2")}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {project.category && <span className="font-mono text-label text-fg-3">{project.category}</span>}
          <BuildStatus project={project} />
        </div>

        <h3 className={cn("mt-3 font-medium text-fg", wide ? "text-2xl md:text-[2rem] md:leading-[1.15]" : "text-xl")}>
          <Link
            href={`/projects/${project.slug}`}
            className="outline-none transition-colors duration-150 ease-soft after:absolute after:-inset-2 after:rounded-panel group-hover:text-fg focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
          >
            {project.title}
          </Link>
        </h3>

        <p className="mt-3 text-[15px] leading-7 text-fg-2">{project.shortDescription}</p>

        {project.technologies.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
            {project.technologies.slice(0, wide ? 8 : 5).map((t) => (
              <li key={t} className="rounded-[6px] border border-line px-2 py-0.5 font-mono text-label text-fg-2">
                {t}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <span className="inline-flex items-center gap-1.5 text-sm text-fg-2 transition-colors duration-200 ease-soft group-hover:text-fg">
            Case study
            <ArrowRight className="size-4 transition-transform duration-200 ease-soft group-hover:translate-x-1" strokeWidth={1.5} aria-hidden="true" />
          </span>
          {live && (
            <a
              href={live}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-1.5 font-mono text-label text-fg-2 transition-colors duration-150 ease-soft hover:text-fg"
            >
              {displayHost(live)}
              <ArrowUpRight className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
              <span className="sr-only">(opens live site in a new tab)</span>
            </a>
          )}
          {repo && (
            <a
              href={repo}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-1.5 font-mono text-label text-fg-2 transition-colors duration-150 ease-soft hover:text-fg"
            >
              <GitHubIcon className="size-3.5" />
              Source
              <span className="sr-only">(opens GitHub in a new tab)</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
