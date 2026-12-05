import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { ProjectMedia } from "@/components/portfolio/project-media";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { cn, displayHost, safeHref } from "@/lib/utils";
import type { Project } from "@/types/content";

export function BuildStatus({ project, className }: { project: Project; className?: string }) {
  if (project.buildStatus !== "in_progress") return null;
  return (
    <span className={cn("inline-flex items-center gap-2 font-mono text-eyebrow uppercase text-fg-2", className)}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-accent/70" />
      In progress
    </span>
  );
}

/** Mono list of the stack, separated by thin slashes. */
function TechLine({ items, max }: { items: string[]; max: number }) {
  if (items.length === 0) return null;
  return (
    <ul aria-label="Technologies" className="flex flex-wrap gap-x-2 gap-y-1 font-mono text-eyebrow uppercase text-fg-3">
      {items.slice(0, max).map((t, i) => (
        <li key={t} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true" className="text-steel/60">/</span>}
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Case study cue plus the outbound links, which sit above the card's stretched link. */
function CardLinks({ project, className }: { project: Project; className?: string }) {
  const live = safeHref(project.liveUrl);
  const repo = safeHref(project.githubUrl);
  return (
    <div className={cn("flex flex-wrap items-center gap-x-5 gap-y-3", className)}>
      <span className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong bg-charcoal/50 px-4 text-sm text-fg transition-[border-color,background-color] duration-300 ease-soft group-hover:border-silver/45 group-hover:bg-raised-2">
        Case study
        <ArrowRight className="size-4 transition-transform duration-300 ease-glide group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden="true" />
      </span>
      {live && (
        <a
          href={live}
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 inline-flex items-center gap-1.5 font-mono text-eyebrow uppercase text-fg-2 underline decoration-line-strong underline-offset-4 transition-colors duration-150 ease-soft hover:text-fg hover:decoration-silver"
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
          className="relative z-10 inline-flex items-center gap-1.5 font-mono text-eyebrow uppercase text-fg-2 transition-colors duration-150 ease-soft hover:text-fg"
        >
          <GitHubIcon className="size-3.5" />
          Source
          <span className="sr-only">(opens GitHub in a new tab)</span>
        </a>
      )}
    </div>
  );
}

function TitleLink({ project, className }: { project: Project; className?: string }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className={cn(
        "outline-none after:absolute after:inset-0 after:z-0 focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent-strong",
        className,
      )}
    >
      {project.title}
    </Link>
  );
}

/**
 * Project card.
 * - "feature": the lead project, text on the left and a large browser window
 *   rising out of the card's lower right edge.
 * - "tile": a framed screenshot with the write-up underneath.
 * The title link stretches over the whole card; outbound links sit above it.
 */
export function ProjectCard({
  project,
  layout = "tile",
  priority = false,
}: {
  project: Project;
  layout?: "feature" | "tile";
  priority?: boolean;
}) {
  if (layout === "feature") {
    // The reveal sits on a wrapper: an element's own hover transitions would
    // otherwise replace the reveal's transition and make it snap
    return (
      <div data-reveal>
        <article
          className="group relative grid overflow-hidden rounded-[28px] border border-line bg-raised/60 transition-[border-color,--spot] duration-500 ease-glide hover:border-line-strong lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]"
          data-spotlight
        >
          <div className="flex flex-col p-7 sm:p-10 lg:py-12 lg:pl-12 lg:pr-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {project.category && <span className="font-mono text-eyebrow uppercase text-fg-3">{project.category}</span>}
              <BuildStatus project={project} />
            </div>
            <h3 className="mt-5 text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-fg sm:text-[2.75rem]">
              <TitleLink project={project} className="after:rounded-[28px]" />
            </h3>
            <p className="mt-5 max-w-[30rem] text-[17px] leading-7 text-fg-2">{project.shortDescription}</p>
            <div className="mt-6">
              <TechLine items={project.technologies} max={8} />
            </div>
            <CardLinks project={project} className="mt-10 lg:mt-auto lg:pt-10" />
          </div>

          <div className="relative min-h-[240px] overflow-hidden pl-7 sm:min-h-[360px] sm:pl-10 lg:min-h-[520px] lg:pl-4 lg:pt-12">
            <ProjectMedia
              project={project}
              large
              priority={priority}
              sizes="(min-width: 1024px) 760px, 100vw"
              className="absolute left-7 top-0 w-[118%] translate-y-6 group-hover:translate-y-3 sm:left-10 lg:left-4 lg:top-12 lg:w-[112%]"
            />
          </div>
        </article>
      </div>
    );
  }

  return (
    <div data-reveal className="flex">
      <article
        className="group relative flex flex-1 flex-col rounded-tile border border-line bg-raised/40 p-2 transition-[border-color,background-color,translate,--spot] duration-500 ease-glide hover:-translate-y-1 hover:border-line-strong hover:bg-raised/80 motion-reduce:hover:translate-y-0"
        data-spotlight
      >
        <ProjectMedia
          project={project}
          chrome={false}
          priority={priority}
          sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
          className="rounded-[18px] border border-line"
        />
        <div className="flex flex-1 flex-col px-3 pb-3 pt-6 sm:px-4 sm:pb-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {project.category && <span className="font-mono text-eyebrow uppercase text-fg-3">{project.category}</span>}
            <BuildStatus project={project} />
          </div>
          <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-[-0.02em] text-fg">
            <TitleLink project={project} className="after:rounded-tile" />
          </h3>
          <p className="mt-3 text-[15px] leading-6 text-fg-2">{project.shortDescription}</p>
          <div className="mt-5">
            <TechLine items={project.technologies} max={5} />
          </div>
          <CardLinks project={project} className="mt-auto pt-8" />
        </div>
      </article>
    </div>
  );
}
