import type { ReactNode } from "react";

import { SKILL_CATEGORIES } from "@/data/site";
import { displayHost, formatRange, paragraphs, safeHref, splitTitle } from "@/lib/utils";
import type { SiteContent } from "@/types/content";

/**
 * A one-page resume generated from CMS content. Prints cleanly on white
 * (File > Print > Save as PDF) when no PDF CV has been uploaded.
 */
export function Resume({ content }: { content: SiteContent }) {
  const { profile, skills, experiences, education, projects, settings } = content;
  const roles = splitTitle(profile.title);
  const summary = paragraphs(profile.bio)[0] ?? profile.intro;
  const links = settings.socialLinks
    .map((l) => ({ ...l, href: safeHref(l.url) }))
    .filter((l): l is typeof l & { href: string } => Boolean(l.href));

  return (
    <div className="resume mx-auto max-w-[820px] rounded-tile border border-line bg-surface p-6 text-fg sm:p-10 md:p-12 print:max-w-none print:border-0 print:bg-white print:p-0 print:text-black">
      <header className="flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between print:border-black/20">
        <div>
          <h1 className="text-3xl font-medium">{profile.name}</h1>
          <p className="mt-2 text-fg-2 print:text-black/70">{roles.join(" · ")}</p>
        </div>
        <ul className="flex flex-col gap-1 font-mono text-label text-fg-2 sm:text-right print:text-black/70">
          <li>
            <a href={`mailto:${profile.primaryEmail}`}>{profile.primaryEmail}</a>
          </li>
          {profile.secondaryEmail && (
            <li>
              <a href={`mailto:${profile.secondaryEmail}`}>{profile.secondaryEmail}</a>
            </li>
          )}
          {profile.location && <li>{profile.location}</li>}
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href}>{l.href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a>
            </li>
          ))}
        </ul>
      </header>

      <ResumeBlock title="Summary">
        <p className="leading-7 text-fg-2 print:text-black/80">{summary}</p>
      </ResumeBlock>

      <ResumeBlock title="Technical skills">
        <dl className="grid gap-2">
          {SKILL_CATEGORIES.map((c) => {
            const items = skills.filter((s) => s.category === c.value);
            if (items.length === 0) return null;
            return (
              <div key={c.value} className="grid gap-1 sm:grid-cols-[200px_1fr]">
                <dt className="text-sm text-fg-3 print:text-black/60">{c.label}</dt>
                <dd className="text-sm text-fg-2 print:text-black/80">{items.map((s) => s.name).join(", ")}</dd>
              </div>
            );
          })}
        </dl>
      </ResumeBlock>

      {experiences.length > 0 && (
        <ResumeBlock title="Experience">
          <ol className="flex flex-col gap-6">
            {experiences.map((e) => (
              <li key={e.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium">
                    {e.role}, {e.organization}
                  </p>
                  <p className="font-mono text-label text-fg-3 print:text-black/60">{formatRange(e.startDate, e.endDate, e.isCurrent)}</p>
                </div>
                {e.description && <p className="mt-1 text-sm leading-6 text-fg-2 print:text-black/80">{e.description}</p>}
                {e.highlights.length > 0 && (
                  <ul className="mt-2 list-[square] pl-5 text-sm leading-6 text-fg-2 print:text-black/80">
                    {e.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </ResumeBlock>
      )}

      {education.length > 0 && (
        <ResumeBlock title="Education">
          <ol className="flex flex-col gap-4">
            {education.map((e) => (
              <li key={e.id} className="flex flex-wrap items-baseline justify-between gap-2">
                <p>
                  <span className="font-medium">{e.institution}</span>
                  {(e.qualification || e.fieldOfStudy) && (
                    <span className="text-fg-2 print:text-black/80">, {[e.qualification, e.fieldOfStudy].filter(Boolean).join(", ")}</span>
                  )}
                </p>
                <p className="font-mono text-label text-fg-3 print:text-black/60">{formatRange(e.startDate, e.endDate)}</p>
              </li>
            ))}
          </ol>
        </ResumeBlock>
      )}

      {projects.length > 0 && (
        <ResumeBlock title="Selected projects">
          <ul className="flex flex-col gap-3">
            {projects.slice(0, 6).map((p) => (
              <li key={p.id} className="text-sm leading-6">
                <span className="font-medium">{p.title}</span>
                <span className="text-fg-2 print:text-black/80"> · {p.shortDescription}</span>
                {p.liveUrl && <span className="font-mono text-label text-fg-3 print:text-black/60"> {displayHost(p.liveUrl)}</span>}
              </li>
            ))}
          </ul>
        </ResumeBlock>
      )}
    </div>
  );
}

function ResumeBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 border-b border-line py-7 last:border-b-0 sm:grid-cols-[160px_1fr] sm:gap-8 print:border-black/20">
      <h2 className="text-sm text-fg-3 print:text-black/60">{title}</h2>
      <div>{children}</div>
    </section>
  );
}
