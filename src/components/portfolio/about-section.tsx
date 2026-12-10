import { Portrait } from "@/components/portfolio/portrait";
import { Section, SectionHeading } from "@/components/portfolio/section";
import { paragraphs } from "@/lib/utils";
import type { Profile } from "@/types/content";

export function AboutSection({ profile }: { profile: Profile }) {
  const bio = paragraphs(profile.bio);

  return (
    <Section id="about" labelledBy="about-title">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-20">
        <div>
          <SectionHeading id="about-title" eyebrow="About" title={`Hi, I'm ${profile.name}.`} className="md:mb-10" />
          <div className="flex flex-col gap-5" data-reveal>
            {bio.map((p, i) => (
              <p key={i} className={i === 0 ? "text-xl leading-8 text-fg md:text-2xl md:leading-9" : "text-[17px] leading-7 text-fg-2"}>
                {p}
              </p>
            ))}
          </div>

          {profile.principles.length > 0 && (
            <dl className="mt-12 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-3" data-stagger>
              {profile.principles.map((p) => (
                <div key={p.title} className="bg-bg p-5">
                  <dt className="text-[15px] font-medium text-fg">{p.title}</dt>
                  {p.body && <dd className="mt-2 text-sm leading-6 text-fg-2">{p.body}</dd>}
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="mx-auto w-full max-w-[360px] lg:mx-0 lg:mt-24">
          <Portrait profile={profile} />
        </div>
      </div>
    </Section>
  );
}
