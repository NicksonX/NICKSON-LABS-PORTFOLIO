import type { CSSProperties } from "react";

import { Section, SectionHeading } from "@/components/portfolio/section";
import { SKILL_CATEGORIES } from "@/data/site";
import type { Skill } from "@/types/content";

/** One endless row of skill names. Decorative: the full list with notes follows. */
function MarqueeRow({ names, reverse = false }: { names: string[]; reverse?: boolean }) {
  // Repeat short lists so one copy is always wider than the screen
  const copies = Math.max(2, Math.ceil(16 / Math.max(1, names.length)) * 2);
  const track = Array.from({ length: copies }, () => names).flat();
  return (
    <div className="marquee overflow-hidden py-1.5">
      <ul
        className="marquee-track gap-3"
        data-direction={reverse ? "reverse" : undefined}
        style={{ "--marquee-duration": `${Math.max(30, track.length * 2.4)}s` } as CSSProperties}
      >
        {track.map((name, i) => (
          <li
            key={`${name}-${i}`}
            className="flex h-12 shrink-0 items-center gap-3 rounded-full border border-line bg-surface px-5 text-[15px] text-fg-2 transition-colors duration-300 hover:border-line-strong hover:text-fg"
          >
            <span className="size-1.5 shrink-0 rounded-[1px] bg-silver/60" />
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SkillsSection({ skills }: { skills: Skill[] }) {
  const groups = SKILL_CATEGORIES.map((c) => ({
    ...c,
    items: skills.filter((s) => s.category === c.value).sort((a, b) => a.sortOrder - b.sortOrder),
  })).filter((g) => g.items.length > 0);

  if (groups.length === 0) return null;

  const names = groups.flatMap((g) => g.items.map((s) => s.name));
  const half = Math.ceil(names.length / 2);

  return (
    <Section id="skills" labelledBy="skills-title">
      <SectionHeading
        id="skills-title"
        eyebrow="Technical expertise"
        title="What each tool is for"
        lead="Grouped by where it sits in the stack, with a line on what I actually use it for."
      />

      {/* Full-bleed rows running in opposite directions */}
      <div aria-hidden="true" className="-mx-5 flex flex-col gap-1 sm:-mx-8 lg:-mx-12" data-reveal>
        <MarqueeRow names={names.slice(0, half)} />
        <MarqueeRow names={names.slice(half).length > 0 ? names.slice(half) : names} reverse />
      </div>

      <div className="mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4 md:mt-20" data-stagger>
        {groups.map((group) => (
          <article key={group.value}>
            <span aria-hidden="true" className="rule-draw mb-5 block h-px bg-line-strong" />
            <header className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-[17px] font-medium text-fg">{group.label}</h3>
                <p className="mt-1 text-sm text-fg-3">{group.description}</p>
              </div>
              <span className="font-mono text-eyebrow text-fg-3 tabular-nums">{String(group.items.length).padStart(2, "0")}</span>
            </header>
            <ul className="mt-6 flex flex-col gap-4">
              {group.items.map((skill) => (
                <li key={skill.id} className="group flex flex-col gap-1">
                  <span className="flex items-center gap-2.5 text-[15px] text-fg transition-transform duration-300 ease-glide group-hover:translate-x-1 motion-reduce:transition-none">
                    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-[1px] bg-silver/70 transition-colors duration-300 group-hover:bg-accent" />
                    {skill.name}
                  </span>
                  {skill.note && <p className="pl-4 text-[13px] leading-5 text-fg-3">{skill.note}</p>}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Section>
  );
}
