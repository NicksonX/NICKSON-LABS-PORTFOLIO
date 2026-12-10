import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { Section, SectionHeading } from "@/components/portfolio/section";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { displayHost, safeHref } from "@/lib/utils";
import type { Project } from "@/types/content";

/**
 * Selected work as sticky stacking cards: from tablet width up each card pins
 * near the top and the next one slides over it. On phones they are plain cards.
 */
function StackCard({ project, index, total }: { project: Project; index: number; total: number }) {
  const live = safeHref(project.liveUrl);
  const repo = safeHref(project.githubUrl);

  return (
    <li className="stack-card md:h-[78vh] md:max-h-[760px] md:min-h-[560px]" style={{ "--i": index } as CSSProperties}>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-line-strong bg-[linear-gradient(160deg,var(--color-raised)_0%,var(--color-charcoal)_55%,var(--color-surface)_100%)] shadow-[0_-30px_60px_-30px_rgb(0_0_0/0.9)] md:grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:rounded-[32px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/35 to-transparent" />

        {/* Text */}
        <div className="order-2 flex flex-col gap-5 p-6 md:order-1 md:justify-between md:p-12">
          <div className="flex items-center justify-between font-mono text-label text-fg-3">
            <span>{project.category}</span>
            <span className="tabular-nums">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>

          <div>
            <h3 className="font-display text-[3rem] uppercase leading-[0.9] md:text-[5rem] lg:text-[5.5rem]">
              <Link href={`/projects/${project.slug}`} className="chrome outline-none after:absolute after:inset-0 after:z-10 focus-visible:underline">
                {project.title}
              </Link>
            </h3>
            <p className="mt-5 max-w-[30rem] text-[15px] leading-7 text-fg-2 md:text-[17px]">{project.shortDescription}</p>
          </div>

          <div className="flex flex-col gap-5">
            {project.technologies.length > 0 && (
              <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
                {project.technologies.slice(0, 5).map((t) => (
                  <li key={t} className="rounded-full border border-line-strong px-3 py-1 font-mono text-[11px] text-fg-2">
                    {t}
                  </li>
                ))}
              </ul>
            )}
            <div className="relative z-20 flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="metal inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium">
                Case study
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
              </span>
              {live && (
                <a href={live} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1 font-mono text-label text-fg-2 hover:text-fg">
                  {displayHost(live)}
                  <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
              {repo && (
                <a href={repo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 font-mono text-label text-fg-2 hover:text-fg">
                  <GitHubIcon className="size-3.5" />
                  Code
                  <span className="sr-only">(opens GitHub in a new tab)</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Screenshot */}
        <div className="order-1 p-3 pb-0 md:order-2 md:p-5 md:pl-0">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[16px] border border-line bg-black md:aspect-auto md:h-full md:rounded-[22px]">
            {project.thumbnailUrl && (
              <SmartImage
                src={project.thumbnailUrl}
                alt={project.thumbnailAlt ?? ""}
                fill
                sizes="(min-width: 768px) 760px, 100vw"
                className="object-cover object-left-top grayscale transition-[transform,filter] duration-[1200ms] ease-soft group-hover:scale-[1.03] group-hover:grayscale-0"
              />
            )}
            <div aria-hidden="true" className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06),inset_0_-80px_80px_-40px_rgb(0_0_0/0.6)]" />
          </div>
        </div>
      </article>
    </li>
  );
}

export function ProjectsSection({ projects }: { projects: Project[] }) {
  const featured = projects.filter((p) => p.isFeatured && p.thumbnailUrl);
  const shown = (featured.length > 0 ? featured : projects).slice(0, 5);
  if (shown.length === 0) return null;

  return (
    <Section id="work" labelledBy="work-title">
      <SectionHeading
        id="work-title"
        eyebrow="Selected work"
        title="Built, shipped, live."
        lead="Real products with payments, accounts and admin panels. Open any of them."
        action={
          <ButtonLink href="/projects" variant="secondary" size="md" className="rounded-full">
            All projects
            <ArrowRight aria-hidden="true" strokeWidth={1.75} />
          </ButtonLink>
        }
      />
      <ol className="flex flex-col gap-5 md:gap-[12vh]">
        {shown.map((p, i) => (
          <StackCard key={p.id} project={p} index={i} total={shown.length} />
        ))}
      </ol>
    </Section>
  );
}
