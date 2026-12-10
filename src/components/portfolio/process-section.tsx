import { Section, SectionHeading } from "@/components/portfolio/section";
import type { Principle } from "@/types/content";

/** Delivery process, in order. Steps come from the CMS (Profile -> Process). */
export function ProcessSection({ steps }: { steps: Principle[] }) {
  if (steps.length === 0) return null;

  return (
    <Section id="process" labelledBy="process-title" tone="charcoal">
      <SectionHeading id="process-title" eyebrow="Process" title="From first call to launch." />

      <ol className="relative grid gap-8 md:grid-cols-4 md:gap-6" data-stagger>
        <span aria-hidden="true" className="absolute left-[11px] top-3 h-[calc(100%-1.5rem)] w-px bg-line-strong md:left-0 md:top-[11px] md:h-px md:w-full" />
        {steps.map((step, i) => (
          <li key={step.title} className="relative flex gap-5 md:flex-col md:gap-5">
            <span className="relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border border-accent bg-surface font-mono text-[11px] text-accent">
              {i + 1}
            </span>
            <div>
              <h3 className="text-lg font-medium text-fg">{step.title}</h3>
              {step.body && <p className="mt-2 text-[15px] leading-6 text-fg-2">{step.body}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
