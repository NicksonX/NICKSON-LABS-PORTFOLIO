import { Section, SectionHeading } from "@/components/portfolio/section";
import type { Principle } from "@/types/content";

/**
 * Delivery process, in order, laid out as a rail: each step hangs from a
 * hairline with its number on it. Steps come from the CMS (Profile ->
 * Process), so the wording is editable without a deploy.
 */
export function ProcessSection({ steps }: { steps: Principle[] }) {
  if (steps.length === 0) return null;

  return (
    <Section id="process" labelledBy="process-title" className="pt-0 md:pt-0">
      <SectionHeading
        id="process-title"
        eyebrow="Process"
        title="How a project runs"
        lead="Six steps, in the order they actually happen. The scope is agreed in step two, not discovered in step five."
      />

      <ol className="grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3" data-stagger>
        {steps.map((step, i) => (
          <li key={step.title} className="group flex flex-col">
            <div className="flex items-center gap-4">
              <span className="inline-flex h-8 min-w-12 items-center justify-center rounded-full border border-line-strong bg-surface px-3 font-mono text-eyebrow text-fg-2 tabular-nums transition-colors duration-300 group-hover:border-accent/60 group-hover:bg-raised group-hover:text-fg">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span aria-hidden="true" className="rule-draw h-px flex-1 bg-linear-to-r from-line-strong to-transparent" />
            </div>
            <h3 className="mt-6 text-xl font-medium leading-7 tracking-[-0.015em] text-fg">{step.title}</h3>
            {step.body && <p className="mt-3 max-w-[24rem] text-[15px] leading-6 text-fg-2">{step.body}</p>}
          </li>
        ))}
      </ol>
    </Section>
  );
}
