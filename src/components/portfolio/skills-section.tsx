/* eslint-disable @next/next/no-img-element -- small brand SVGs from the Simple Icons CDN, nothing to optimise */
import { Braces } from "lucide-react";

import { Section, SectionHeading } from "@/components/portfolio/section";
import { SKILL_CATEGORIES } from "@/data/site";
import type { Skill } from "@/types/content";

/**
 * Simple Icons slug per skill name, all drawn in one silver so the strip stays
 * monochrome. Unknown names get a code icon.
 */
const LOGOS: Record<string, [slug: string, color: string]> = {
  typescript: ["typescript", "c4c4c4"],
  javascript: ["javascript", "c4c4c4"],
  python: ["python", "c4c4c4"],
  "react.js": ["react", "c4c4c4"],
  react: ["react", "c4c4c4"],
  "next.js": ["nextdotjs", "c4c4c4"],
  html5: ["html5", "c4c4c4"],
  css3: ["css", "c4c4c4"],
  css: ["css", "c4c4c4"],
  "node.js": ["nodedotjs", "c4c4c4"],
  "express.js": ["express", "c4c4c4"],
  postgresql: ["postgresql", "c4c4c4"],
  supabase: ["supabase", "c4c4c4"],
  "tailwind css": ["tailwindcss", "c4c4c4"],
  "drizzle orm": ["drizzle", "c4c4c4"],
  git: ["git", "c4c4c4"],
  vercel: ["vercel", "c4c4c4"],
  vite: ["vite", "c4c4c4"],
};

function Logo({ name }: { name: string }) {
  const logo = LOGOS[name.toLowerCase()];
  if (!logo) return <Braces className="size-5 text-fg-2" strokeWidth={1.5} aria-hidden="true" />;
  const [slug, color] = logo;
  return <img src={`https://cdn.simpleicons.org/${slug}/${color}`} alt="" width={20} height={20} loading="lazy" className="size-5" />;
}

function Chip({ skill }: { skill: Skill }) {
  return (
    <li className="flex shrink-0 items-center gap-2.5 rounded-full border border-line-strong bg-[linear-gradient(180deg,var(--color-raised),var(--color-charcoal))] px-5 py-3 text-[15px] text-fg-2">
      <Logo name={skill.name} />
      {skill.name}
    </li>
  );
}

export function SkillsSection({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) return null;
  const order = SKILL_CATEGORIES.map((c) => c.value);
  const sorted = [...skills].sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category) || a.sortOrder - b.sortOrder);

  return (
    <Section id="skills" labelledBy="skills-title" className="[&>div]:py-16 md:[&>div]:py-20">
      <SectionHeading id="skills-title" eyebrow="Stack" title="The tools I ship with." className="md:mb-10" />

      <div className="marquee -mx-5 overflow-hidden sm:-mx-8" data-reveal>
        <ul className="marquee-track py-1" aria-label="Skills">
          {sorted.map((s) => (
            <Chip key={s.id} skill={s} />
          ))}
          {/* Second copy makes the loop seamless; hidden from screen readers */}
          {sorted.map((s) => (
            <li key={`${s.id}-dup`} aria-hidden="true" className="flex shrink-0 items-center gap-2.5 rounded-full border border-line-strong bg-[linear-gradient(180deg,var(--color-raised),var(--color-charcoal))] px-5 py-3 text-[15px] text-fg-2">
              <Logo name={s.name} />
              {s.name}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
