import { Download, FileText } from "lucide-react";

import { Section, SectionHeading } from "@/components/portfolio/section";
import { ButtonLink } from "@/components/ui/button";
import { cn, formatRange, splitTitle } from "@/lib/utils";
import type { Education, Experience, Profile } from "@/types/content";

/**
 * Experience timeline, education and the CV, in one section.
 * Experience only renders when real entries exist in the CMS.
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
    <Section id="experience" labelledBy="experience-title" tone="charcoal">
      <SectionHeading
        id="experience-title"
        eyebrow="Experience"
        title={hasExperience ? "Where I have worked and studied" : "Education and resume"}
      />

      {hasExperience ? (
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20">
          <div className="flex flex-col gap-14">
            <ExperienceList experiences={experiences} />
            {education.length > 0 && <EducationList education={education} />}
          </div>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <CvPanel profile={profile} cvUrl={cvUrl} />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-14">
          {education.length > 0 && <EducationList education={education} />}
          <CvPanel profile={profile} cvUrl={cvUrl} horizontal />
        </div>
      )}
    </Section>
  );
}

function ExperienceList({ experiences }: { experiences: Experience[] }) {
  return (
    <div data-reveal>
      <h3 className="mb-6 text-sm text-fg-3">Experience</h3>
      <ol className="flex flex-col">
        {experiences.map((item) => (
          <li key={item.id} className="grid gap-2 border-t border-line py-6 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8">
            <p className="font-mono text-label text-fg-3 tabular-nums">{formatRange(item.startDate, item.endDate, item.isCurrent)}</p>
            <div>
              <p className="text-[17px] font-medium text-fg">{item.role}</p>
              <p className="mt-1 text-sm text-fg-2">
                {item.organization}
                {item.employmentType && <span className="text-fg-3"> · {item.employmentType}</span>}
                {item.location && <span className="text-fg-3"> · {item.location}</span>}
              </p>
              {item.description && <p className="mt-3 text-[15px] leading-7 text-fg-2">{item.description}</p>}
              {item.highlights.length > 0 && (
                <ul className="mt-3 flex flex-col gap-1.5">
                  {item.highlights.map((h) => (
                    <li key={h} className="flex gap-3 text-[15px] leading-7 text-fg-2">
                      <span aria-hidden="true" className="mt-3 size-1 shrink-0 bg-steel" />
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
  );
}

function EducationList({ education }: { education: Education[] }) {
  return (
    <div data-reveal>
      <h3 className="mb-6 text-sm text-fg-3">Education</h3>
      <ol className="flex flex-col border-b border-line">
        {education.map((item) => {
          const range = formatRange(item.startDate, item.endDate);
          const detail = [item.qualification, item.fieldOfStudy].filter(Boolean).join(", ");
          return (
            <li key={item.id} className="grid gap-2 border-t border-line py-6 md:grid-cols-[180px_minmax(0,1fr)] md:gap-8">
              {range && <p className="font-mono text-label text-fg-3 tabular-nums">{range}</p>}
              <div className={cn(!range && "md:col-span-2")}>
                <p className="text-[17px] font-medium text-fg">{item.institution}</p>
                {detail && <p className="mt-1 text-sm text-fg-2">{detail}</p>}
                {item.description && <p className="mt-3 text-[15px] leading-7 text-fg-2">{item.description}</p>}
                {item.courses.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Courses">
                    {item.courses.map((c) => (
                      <li key={c} className="rounded-[6px] border border-line px-2 py-0.5 font-mono text-label text-fg-2">
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function CvPanel({ profile, cvUrl, horizontal = false }: { profile: Profile; cvUrl: string | null; horizontal?: boolean }) {
  const role = splitTitle(profile.title)[0] ?? profile.title;
  return (
    <aside
      id="cv"
      aria-labelledby="cv-title"
      className={cn(
        "plate scroll-mt-24 rounded-panel border border-line-strong p-6 md:p-8",
        horizontal && "grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-16",
      )}
      data-reveal
    >
      <div>
        <p className="font-mono text-label text-fg-3">Curriculum vitae</p>
        <h3 id="cv-title" className="mt-3 text-xl font-medium text-fg">
          {profile.name}, {role}
        </h3>
        <p className="mt-4 max-w-2xl text-[15px] leading-7 text-fg-2">{profile.intro}</p>
        {!cvUrl && (
          <p className="mt-4 text-label text-fg-3">
            Prefer a PDF? Email{" "}
            <a href={`mailto:${profile.primaryEmail}`} className="text-fg-2 underline decoration-line-strong underline-offset-4 hover:text-fg">
              {profile.primaryEmail}
            </a>
          </p>
        )}
      </div>
      <div className={cn("flex flex-col gap-2", horizontal ? "md:w-[220px]" : "mt-8")}>
        {cvUrl && (
          <ButtonLink href="/cv" size="lg" className="w-full">
            <Download aria-hidden="true" strokeWidth={1.75} />
            Download CV
          </ButtonLink>
        )}
        <ButtonLink href="/resume" variant={cvUrl ? "secondary" : "primary"} size="lg" className="w-full">
          <FileText aria-hidden="true" strokeWidth={1.75} />
          View resume
        </ButtonLink>
      </div>
    </aside>
  );
}
