import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { ProjectCard } from "@/components/portfolio/project-card";
import { Section, SectionHeading } from "@/components/portfolio/section";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/content";

function gridCols(count: number): string {
  if (count === 3 || count >= 5) return "md:grid-cols-2 lg:grid-cols-3";
  return "md:grid-cols-2";
}

/**
 * Featured projects on the home page, in their own frame: the lead project as
 * a wide card with a large screenshot, then the rest as tiles.
 */
export function ProjectsSection({ projects, githubUrl }: { projects: Project[]; githubUrl?: string | null }) {
  const featured = projects.filter((p) => p.isFeatured);
  const shown = (featured.length > 0 ? featured : projects).slice(0, 5);
  if (shown.length === 0) return null;

  const [first, ...rest] = shown;
  const hasMore = projects.length > shown.length;

  return (
    <Section id="projects" labelledBy="projects-title" variant="shell">
      <SectionHeading
        id="projects-title"
        eyebrow="Projects"
        title="Work you can open"
        lead="Three live sites and this portfolio. Each one takes a minute: what it is, what I built, what is missing."
        action={
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
            <Link
              href="/projects"
              className="group inline-flex items-center gap-1.5 text-fg underline decoration-line-strong underline-offset-[6px] transition-colors duration-150 ease-soft hover:decoration-silver"
            >
              All projects
              <ArrowRight className="size-4 transition-transform duration-200 ease-soft group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden="true" />
            </Link>
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-fg-2 underline decoration-line underline-offset-[6px] transition-colors duration-150 ease-soft hover:text-fg hover:decoration-silver"
              >
                Code on GitHub
                <ArrowUpRight className="size-4" strokeWidth={1.5} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
        }
      />

      <div className="flex flex-col gap-4">
        <ProjectCard project={first} layout="feature" />
        {rest.length > 0 && (
          <div className={cn("grid gap-4", gridCols(rest.length))}>
            {rest.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </div>

      {hasMore && (
        <p className="mt-10 text-sm text-fg-3">
          {projects.length - shown.length} more on the{" "}
          <Link href="/projects" className="text-fg-2 underline decoration-line-strong underline-offset-4 hover:text-fg">
            projects page
          </Link>
        </p>
      )}
    </Section>
  );
}
