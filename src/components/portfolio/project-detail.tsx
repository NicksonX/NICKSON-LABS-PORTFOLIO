import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { BuildStatus } from "@/components/portfolio/project-card";
import { ProjectMedia } from "@/components/portfolio/project-media";
import { RichText } from "@/components/portfolio/rich-text";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { displayHost, formatMonthYear, safeHref } from "@/lib/utils";
import type { Project } from "@/types/content";

/** Case study page body. Shared by the public page and the admin preview. */
export function ProjectDetail({ project, next }: { project: Project; next?: Project | null }) {
  const live = safeHref(project.liveUrl);
  const repo = safeHref(project.githubUrl);
  const completed = formatMonthYear(project.completedOn);

  const facts = [
    project.category && { label: "Category", value: project.category },
    { label: "Status", value: project.buildStatus === "in_progress" ? "In progress" : "Completed" },
    completed && { label: "Completed", value: completed },
    live && { label: "Live site", value: displayHost(live), href: live },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];

  return (
    <article className="mx-auto max-w-[1200px] px-5 pb-24 pt-10 sm:px-8 md:pt-14">
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 rounded-control text-sm text-fg-2 transition-colors duration-150 ease-soft hover:text-fg"
      >
        <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden="true" />
        All projects
      </Link>

      <header className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
        <div className="rise">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {project.category && <span className="font-mono text-label text-fg-3">{project.category}</span>}
            <BuildStatus project={project} />
          </div>
          <h1 className="mt-4 text-balance text-display-sm font-medium text-fg md:text-[3.5rem] md:leading-[1.05] md:tracking-[-0.025em]">
            {project.title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-fg-2">{project.shortDescription}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {live && (
              <ButtonLink href={live} target="_blank" rel="noopener noreferrer" size="lg">
                Visit live site
                <ArrowUpRight aria-hidden="true" strokeWidth={1.75} />
              </ButtonLink>
            )}
            {repo && (
              <ButtonLink href={repo} target="_blank" rel="noopener noreferrer" variant="secondary" size="lg">
                <GitHubIcon />
                View source
              </ButtonLink>
            )}
          </div>
        </div>

        <dl className="rise grid h-fit grid-cols-[auto_1fr] gap-x-6 border-t border-line pt-6 font-mono text-label lg:mt-9" style={{ "--i": 1 } as CSSProperties}>
          {facts.map((f) => (
            <div key={f.label} className="contents">
              <dt className="whitespace-nowrap py-2 text-fg-3">{f.label}</dt>
              <dd className="py-2 text-right text-fg-2">
                {f.href ? (
                  <a href={f.href} target="_blank" rel="noopener noreferrer" className="hover:text-fg">
                    {f.value}
                  </a>
                ) : (
                  f.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="ticks mt-14">
        <ProjectMedia project={project} large priority sizes="(min-width: 1200px) 1136px, 100vw" />
      </div>

      <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16">
        <div className="max-w-[680px]">
          {project.fullDescription ? (
            <RichText text={project.fullDescription} className="text-[17px]" />
          ) : (
            <p className="text-[17px] leading-7 text-fg-2">{project.shortDescription}</p>
          )}
        </div>
        {project.technologies.length > 0 && (
          <aside>
            <h2 className="mb-4 text-sm text-fg-3">Built with</h2>
            <ul className="flex flex-wrap gap-1.5">
              {project.technologies.map((t) => (
                <li key={t} className="rounded-[6px] border border-line px-2 py-1 font-mono text-label text-fg-2">
                  {t}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      {project.images.length > 0 && (
        <section aria-labelledby="gallery-title" className="mt-20">
          <h2 id="gallery-title" className="mb-6 text-sm text-fg-3">
            Screens
          </h2>
          <ul className="grid gap-6 md:grid-cols-2">
            {project.images.map((img, i) => (
              <li key={img.id ?? `${img.imageUrl}-${i}`} className={i === 0 && project.images.length % 2 === 1 ? "md:col-span-2" : ""}>
                <figure>
                  <a
                    href={img.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative block aspect-[16/10] overflow-hidden rounded-card border border-line bg-surface"
                    data-reveal="media"
                  >
                    <SmartImage
                      src={img.imageUrl}
                      alt={img.altText || `${project.title}, screen ${i + 1}`}
                      fill
                      sizes="(min-width: 768px) 560px, 100vw"
                      className="object-cover object-top"
                    />
                  </a>
                  {img.caption && <figcaption className="mt-3 text-sm text-fg-3">{img.caption}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      {next && next.slug !== project.slug && (
        <nav aria-label="Next project" className="mt-24 border-t border-line pt-8">
          <Link href={`/projects/${next.slug}`} className="group flex items-center justify-between gap-6">
            <span className="flex flex-col gap-1">
              <span className="text-sm text-fg-3">Next project</span>
              <span className="text-2xl font-medium text-fg transition-colors duration-150 ease-soft group-hover:text-accent">
                {next.title}
              </span>
            </span>
            <ArrowRight className="size-6 text-fg-2 transition-transform duration-200 ease-soft group-hover:translate-x-1" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </nav>
      )}
    </article>
  );
}
