import { Section, SectionHeading } from "@/components/portfolio/section";
import { SmartImage } from "@/components/ui/smart-image";
import type { Testimonial } from "@/types/content";

/** Only renders when published testimonials exist. None are seeded. */
export function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  if (testimonials.length === 0) return null;

  return (
    <Section id="testimonials" labelledBy="testimonials-title" className="pt-0 md:pt-0">
      <SectionHeading id="testimonials-title" eyebrow="Testimonials" title="What clients say" />
      <ul className="grid gap-4 md:grid-cols-2" data-stagger>
        {testimonials.map((t) => (
          <li key={t.id}>
            <figure className="flex h-full flex-col justify-between gap-10 rounded-tile border border-line bg-surface p-7 md:p-9">
              <blockquote className="text-xl leading-8 tracking-[-0.01em] text-fg">“{t.quote}”</blockquote>
              <figcaption className="flex items-center gap-3 border-t border-line pt-6">
                {t.avatarUrl ? (
                  <span className="relative size-11 overflow-hidden rounded-full border border-line bg-raised">
                    <SmartImage src={t.avatarUrl} alt="" fill sizes="44px" className="object-cover" />
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-raised text-sm text-fg-2"
                  >
                    {t.authorName.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="flex flex-col">
                  <span className="text-[15px] text-fg">{t.authorName}</span>
                  {(t.authorRole || t.company) && (
                    <span className="font-mono text-eyebrow uppercase text-fg-3">{[t.authorRole, t.company].filter(Boolean).join(", ")}</span>
                  )}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
