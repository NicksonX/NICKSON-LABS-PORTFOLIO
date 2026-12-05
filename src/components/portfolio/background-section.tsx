import { Download, FileText } from "lucide-react";
import type { CSSProperties } from "react";

import { Eyebrow, Section, SectionHeading } from "@/components/portfolio/section";
import { ButtonLink } from "@/components/ui/button";
import { cn, formatRange, splitTitle } from "@/lib/utils";
import type { Education, Experience, Profile } from "@/types/content";

/**
 * Experience, education and the CV, in one section. The year rail and the
 * role cards only render when real entries exist in the CMS.
 */
export function BackgroundSection({
  profile,
  experiences,
  education,
  cvUrl,
}: {
  profile: Profile;
  experiences: Experience[];
  education: Education[];
  cvUrl: string | null;
}) {
  const hasExperience = experiences.length > 0;

  return (
    <Section id="experience" labelledBy="experience-title">
      <SectionHeading
        id="experience-title"
        eyebrow="Experience"
        title={hasExperience ? "Where I have worked and studied" : "Education and resume"}
      />

      {hasExperience && (
        <div className="flex flex-col gap-4">
          <YearRail experiences={experiences} />
          <ol className={cn("grid gap-4", experiences.length > 1 && "md:grid-cols-2", experiences.length > 2 && "lg:grid-cols-3")} data-stagger>
            {experiences.map((item) => (
              <li key={item.id} className="flex">
                <div
                  data-spotlight
                  className="flex flex-1 flex-col rounded-tile border border-line bg-surface p-6 transition-[border-color,--spot] duration-500 hover:border-line-strong md:p-7"
                >
                  <p className="font-mono text-eyebrow uppercase text-fg-3 tabular-nums">
                    {formatRange(item.startDate, item.endDate, item.isCurrent)}
                  </p>
                  <h3 className="mt-4 text-xl font-medium leading-7 tracking-[-0.015em] text-fg">{item.role}</h3>
                  <p className="mt-1 text-sm text-fg-2">
                    {item.organization}
                    {item.employmentType && <span className="text-fg-3"> · {item.employmentType}</span>}
                    {item.location && <span className="text-fg-3"> · {item.location}</span>}
                  </p>
                  {item.description && <p className="mt-4 text-[15px] leading-6 text-fg-2">{item.description}</p>}
                  {item.highlights.length > 0 && (
                    <ul className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
                      {item.highlights.map((h) => (
                        <li key={h} className="flex gap-3 text-sm leading-6 text-fg-2">
                          <span aria-hidden="true" className="mt-2.5 size-1 shrink-0 bg-steel" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className={cn("flex flex-col gap-4", hasExperience && "mt-4")}>
        {education.length > 0 && <EducationCard education={education} />}
        <CvCard profile={profile} cvUrl={cvUrl} />
      </div>
    </Section>
  );
}

const yearOf = (date: string | null) => (date ? Number(date.slice(0, 4)) : NaN);
const monthOf = (date: string | null) => (date ? Number(date.slice(5, 7)) || 1 : 1);

/**
 * Roles drawn on a rail of years, from the earliest start to now. Built only
 * from the dates in the CMS.
 */
function YearRail({ experiences }: { experiences: Experience[] }) {
  const now = new Date();
  const thisYear = now.getUTCFullYear();
  const starts = experiences.map((e) => yearOf(e.startDate)).filter(Number.isFinite);
  if (starts.length === 0) return null;
  const first = Math.min(...starts);
  const last = Math.max(thisYear, ...experiences.map((e) => (e.isCurrent || !e.endDate ? thisYear : yearOf(e.endDate))).filter(Number.isFinite));
  const span = last - first + 1;
  const years = Array.from({ length: span }, (_, i) => first + i);
  const at = (date: string | null, fallbackNow: boolean) => {
    if (!date || fallbackNow) return (thisYear - first + (now.getUTCMonth() + 1) / 12) / span;
    return (yearOf(date) - first + (monthOf(date) - 1) / 12) / span;
  };

  return (
    <div className="overflow-hidden rounded-tile border border-line bg-surface p-6 md:p-8" data-reveal>
      <Eyebrow>Timeline</Eyebrow>
      <div className="relative mt-8">
        <ol className="grid" style={{ gridTemplateColumns: `repeat(${span}, minmax(0, 1fr))` }} aria-hidden="true">
          {years.map((y) => (
            <li key={y} className="border-l border-line pl-2 font-mono text-eyebrow text-fg-3 tabular-nums">
              {y}
            </li>
          ))}
        </ol>
        <ul className="mt-6 flex flex-col gap-3">
          {experiences.map((e) => {
            const start = at(e.startDate, false);
            const end = Math.max(start + 0.04, at(e.endDate, e.isCurrent || !e.endDate));
            return (
              <li key={e.id} className="relative h-9">
                <span
                  className="absolute inset-y-0 flex items-center overflow-hidden rounded-full border border-line-strong bg-raised px-3"
                  style={{ left: `${start * 100}%`, width: `${Math.min(1, end) * 100 - start * 100}%` } as CSSProperties}
                >
                  <span className="truncate text-sm text-fg">
                    {e.role}
                    <span className="text-fg-3"> · {e.organization}</span>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function initialOf(name: string) {
  return name.replace(/[^A-Za-z0-9]/g, "").slice(0, 1).toUpperCase() || "·";
}

function EducationCard({ education }: { education: Education[] }) {
  return (
    <div data-reveal>
      <div className="rounded-tile border border-line bg-surface p-6 transition-[border-color,--spot] duration-500 hover:border-line-strong md:p-8" data-spotlight>
        <Eyebrow>Education</Eyebrow>
        <ol className="mt-6 flex flex-col">
          {education.map((item) => {
            const range = formatRange(item.startDate, item.endDate);
            const detail = [item.qualification, item.fieldOfStudy].filter(Boolean).join(", ");
            return (
              <li
                key={item.id}
                className="grid gap-5 border-t border-line py-6 first:border-t-0 first:pt-2 last:pb-0 sm:grid-cols-[auto_minmax(0,1fr)] md:grid-cols-[auto_minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-8"
              >
                <span
                  aria-hidden="true"
                  className="plate inline-flex size-14 shrink-0 items-center justify-center rounded-[16px] border border-line-strong text-2xl font-semibold text-silver-hi"
                >
                  {initialOf(item.institution)}
                </span>
                <div className="min-w-0 self-center">
                  <h3 className="text-xl font-medium tracking-[-0.015em] text-fg">{item.institution}</h3>
                  {detail && <p className="mt-1 text-sm text-fg-2">{detail}</p>}
                  {range && <p className="mt-2 font-mono text-eyebrow uppercase text-fg-3 tabular-nums">{range}</p>}
                </div>
                {(item.description || item.courses.length > 0) && (
                  <div className="min-w-0 sm:col-span-2 md:col-span-1">
                    {item.description && <p className="text-[15px] leading-6 text-fg-2">{item.description}</p>}
                    {item.courses.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Courses">
                        {item.courses.map((c) => (
                          <li key={c} className="rounded-full border border-line px-3 py-1 font-mono text-eyebrow uppercase text-fg-2">
                            {c}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function CvCard({ profile, cvUrl }: { profile: Profile; cvUrl: string | null }) {
  const role = splitTitle(profile.title)[0] ?? profile.title;
  return (
    <aside
      id="cv"
      aria-labelledby="cv-title"
      className="scene grain grid scroll-mt-28 gap-8 overflow-hidden rounded-tile border border-line-strong p-6 md:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16"
      data-reveal
    >
      <div>
        <Eyebrow>Curriculum vitae</Eyebrow>
        <h3 id="cv-title" className="mt-6 text-2xl font-semibold tracking-[-0.02em] text-fg">
          {profile.name}, {role}
        </h3>
        <p className="mt-4 max-w-2xl text-[15px] leading-7 text-fg-2">{profile.intro}</p>
        {!cvUrl && (
          <p className="mt-4 text-sm text-fg-3">
            Prefer a PDF? Email{" "}
            <a href={`mailto:${profile.primaryEmail}`} className="text-fg-2 underline decoration-line-strong underline-offset-4 hover:text-fg">
              {profile.primaryEmail}
            </a>
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        {cvUrl && (
          <ButtonLink href="/cv" size="lg" shape="pill">
            <Download aria-hidden="true" strokeWidth={1.75} />
            Download CV
          </ButtonLink>
        )}
        <ButtonLink href="/resume" variant={cvUrl ? "glass" : "primary"} size="lg" shape="pill">
          <FileText aria-hidden="true" strokeWidth={1.75} />
          View resume
        </ButtonLink>
      </div>
    </aside>
  );
}
