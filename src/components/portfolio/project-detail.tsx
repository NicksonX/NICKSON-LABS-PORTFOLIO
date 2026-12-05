import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { BuildStatus } from "@/components/portfolio/project-card";
import { ProjectMedia } from "@/components/portfolio/project-media";
import { RichText } from "@/components/portfolio/rich-text";
import { CONTAINER, Eyebrow, RiseWords } from "@/components/portfolio/section";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { cn, displayHost, formatMonthYear, safeHref } from "@/lib/utils";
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
    <article className="pb-24 md:pb-32">
      <header className="px-2 pt-2 sm:px-2.5 sm:pt-2.5">
        <div className="shell-in scene grain relative overflow-hidden rounded-[28px] border border-line pb-40 pt-28 sm:rounded-shell sm:pb-52 md:pt-36 lg:pb-64">
          <div aria-hidden="true" className="grid-paper pointer-events-none absolute inset-0" />
          <div className={CONTAINER}>
            <Link
              href="/projects"
              className="rise inline-flex h-10 items-center gap-2 rounded-full border border-line bg-charcoal/50 px-4 text-sm text-fg-2 backdrop-blur-md transition-colors duration-150 ease-soft hover:border-line-strong hover:text-fg"
            >
              <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden="true" />
              All projects
            </Link>

            <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
              <div className="rise" style={{ "--i": 1 } as CSSProperties}>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  {project.category && <Eyebrow>{project.category}</Eyebrow>}
                  <BuildStatus project={project} />
                </div>
                <h1 className="mt-6 pb-1 text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-[4rem] xl:text-hero">
                  <RiseWords text={project.title} delay={2} />
                </h1>
              </div>
              <div className="rise flex flex-col items-start gap-8 lg:pb-3" style={{ "--i": 2 } as CSSProperties}>
                <p className="max-w-[32rem] text-[17px] leading-7 text-fg-2 md:text-lg md:leading-8">{project.shortDescription}</p>
                {(live || repo) && (
                  <div className="flex flex-wrap gap-3">
                    {live && (
                      <ButtonLink href={live} target="_blank" rel="noopener noreferrer" size="lg" shape="pill">
                        Visit live site
                        <ArrowUpRight
                          aria-hidden="true"
                          strokeWidth={1.75}
                          className="transition-transform duration-200 ease-soft group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                        />
                      </ButtonLink>
                    )}
                    {repo && (
                      <ButtonLink href={repo} target="_blank" rel="noopener noreferrer" variant="glass" size="lg" shape="pill">
                        <GitHubIcon />
                        View source
                      </ButtonLink>
                    )}
                  </div>
                )}
              </div>
            </div>

            <dl className="rise mt-14 grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-4" style={{ "--i": 3 } as CSSProperties}>
              {facts.map((f) => (
                <div key={f.label} className="border-t border-line-strong pt-4">
                  <dt className="font-mono text-eyebrow uppercase text-fg-3">{f.label}</dt>
                  <dd className="mt-2 truncate text-[15px] text-fg">
                    {f.href ? (
                      <a href={f.href} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-4 hover:decoration-silver">
                        {f.value}
                      </a>
                    ) : (
                      f.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </header>

      {/* The main screenshot rises out of the header frame */}
      <div className={cn(CONTAINER, "relative z-10 -mt-28 sm:-mt-40 lg:-mt-52")}>
        <div className="window-in group">
          <ProjectMedia project={project} large priority sizes="(min-width: 1240px) 1144px, 100vw" />
        </div>
      </div>

      <div className={CONTAINER}>
      <div className="mt-20 grid gap-12 md:mt-28 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-20">
        <div className="max-w-[680px]" data-reveal>
          {project.fullDescription ? (
            <RichText text={project.fullDescription} className="text-[17px]" />
          ) : (
            <p className="text-[17px] leading-7 text-fg-2">{project.shortDescription}</p>
          )}
        </div>
        {project.technologies.length > 0 && (
          <aside className="lg:sticky lg:top-28 lg:self-start" data-reveal>
            <h2 className="mb-5 font-mono text-eyebrow uppercase text-fg-3">Built with</h2>
            <ul className="flex flex-wrap gap-2">
              {project.technologies.map((t) => (
                <li key={t} className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm text-fg-2">
                  {t}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      {project.images.length > 0 && (
        <section aria-labelledby="gallery-title" className="mt-24 md:mt-32">
          <h2 id="gallery-title" className="mb-8" data-reveal>
            <Eyebrow>Screens</Eyebrow>
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {project.images.map((img, i) => (
              <li key={img.id ?? `${img.imageUrl}-${i}`} className={i === 0 && project.images.length % 2 === 1 ? "md:col-span-2" : ""}>
                <figure>
                  <a
                    href={img.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block aspect-[16/10] overflow-hidden rounded-[20px] border border-line bg-surface transition-colors duration-300 ease-soft hover:border-line-strong"
                  >
                    <span className="absolute inset-0" data-reveal="media">
                      <SmartImage
                        src={img.imageUrl}
                        alt={img.altText || `${project.title}, screen ${i + 1}`}
                        fill
                        sizes="(min-width: 768px) 600px, 100vw"
                        className="object-cover object-top transition-transform duration-[1200ms] ease-glide group-hover:scale-[1.03] motion-reduce:transition-none"
                      />
                    </span>
                  </a>
                  {img.caption && <figcaption className="mt-3 px-1 text-sm text-fg-3">{img.caption}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}

      {next && next.slug !== project.slug && (
        <nav aria-label="Next project" className="mt-24 md:mt-32" data-reveal>
          <Link
            href={`/projects/${next.slug}`}
            className="group grid overflow-hidden rounded-[28px] border border-line bg-surface transition-colors duration-500 ease-glide hover:border-line-strong md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
          >
            <span className="flex flex-col justify-between gap-10 p-7 sm:p-10">
              <Eyebrow>Next project</Eyebrow>
              <span className="flex items-end justify-between gap-6">
                <span className="text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-fg sm:text-[2.75rem]">{next.title}</span>
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-line-strong text-fg-2 transition-[transform,color,border-color] duration-300 ease-glide group-hover:translate-x-1 group-hover:border-silver/50 group-hover:text-fg">
                  <ArrowRight className="size-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
              </span>
            </span>
            <span className="block p-2 md:pl-0">
              <ProjectMedia project={next} chrome={false} sizes="(min-width: 768px) 640px, 100vw" className="rounded-[20px] border border-line" />
            </span>
          </Link>
        </nav>
      )}
      </div>
    </article>
  );
}
