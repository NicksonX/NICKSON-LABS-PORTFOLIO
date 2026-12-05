import { AVAILABILITY_LABELS } from "@/components/portfolio/availability";
import { Portrait } from "@/components/portfolio/portrait";
import { Eyebrow, Section, SplitWords } from "@/components/portfolio/section";
import { Tilt } from "@/components/portfolio/tilt";
import { cn, paragraphs, splitTitle } from "@/lib/utils";
import type { Profile } from "@/types/content";

/**
 * Who is behind the work: the bio with its first paragraph set as a lead,
 * a row of plain facts, the portrait card, and the working principles.
 */
export function AboutSection({ profile }: { profile: Profile }) {
  const [lead, ...rest] = paragraphs(profile.bio);
  const roles = splitTitle(profile.title);

  const facts = [
    { label: "Works as", value: profile.brandName },
    roles.length > 0 && { label: "Roles", value: roles.join(", ") },
    profile.location && { label: "Based", value: profile.location },
    {
      label: "Availability",
      value: profile.availabilityNote ?? AVAILABILITY_LABELS[profile.availabilityStatus],
    },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <Section id="about" labelledBy="about-title">
      <div className="grid gap-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-20">
        <div>
          <div data-reveal>
            <Eyebrow>About</Eyebrow>
            <h2
              id="about-title"
              className="mt-6 pb-1 text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.03em] sm:text-[3.25rem] lg:text-section"
            >
              <SplitWords text="What I build" />
            </h2>
          </div>

          {lead && (
            <p className="mt-10 text-[1.375rem] leading-[1.45] tracking-[-0.01em] text-fg sm:text-[1.625rem]" data-reveal>
              {lead}
            </p>
          )}
          {rest.length > 0 && (
            <div className="mt-8 flex max-w-[40rem] flex-col gap-5" data-stagger>
              {rest.map((p, i) => (
                <p key={i} className="text-[17px] leading-7 text-fg-2">
                  {p}
                </p>
              ))}
            </div>
          )}

          <dl className={cn("mt-12 grid gap-x-8 gap-y-6", facts.length === 4 ? "sm:grid-cols-2" : "sm:grid-cols-3")} data-stagger>
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="font-mono text-eyebrow uppercase text-fg-3">
                  <span aria-hidden="true" className="rule-draw mb-4 block h-px bg-line-strong" />
                  {f.label}
                </dt>
                <dd className="mt-2 text-[15px] leading-6 text-fg">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:sticky lg:top-28 lg:self-start" data-reveal>
          <Tilt>
            <Portrait profile={profile} />
          </Tilt>
        </div>
      </div>

      {profile.principles.length > 0 && (
        <div className="mt-24 md:mt-32">
          <p className="font-mono text-eyebrow uppercase text-fg-3" data-reveal>
            How I work
          </p>
          <ol className="mt-8 grid gap-px overflow-hidden rounded-tile border border-line bg-line sm:grid-cols-2 lg:grid-cols-3" data-stagger>
            {profile.principles.map((p, i) => (
              <li key={p.title} className="flex bg-bg">
                <div
                  data-spotlight
                  className="group flex flex-1 flex-col gap-3 p-6 transition-[background-color,--spot] duration-500 ease-glide hover:bg-surface md:p-8"
                >
                  <span className="font-mono text-eyebrow text-steel tabular-nums transition-colors duration-300 group-hover:text-accent-strong">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-lg font-medium leading-7 tracking-[-0.01em] text-fg">{p.title}</h3>
                  {p.body && <p className="text-[15px] leading-6 text-fg-2">{p.body}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Section>
  );
}
