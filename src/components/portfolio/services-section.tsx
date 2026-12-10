import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Section, SectionHeading } from "@/components/portfolio/section";
import type { Service } from "@/types/content";

/** Services as big numbered rows. On hover a silver sheet slides up behind the row. */
export function ServicesSection({ services }: { services: Service[] }) {
  if (services.length === 0) return null;

  return (
    <Section id="services" labelledBy="services-title">
      <SectionHeading id="services-title" eyebrow="Services" title="How I can help." />

      <ul className="border-b border-line-strong" data-stagger>
        {services.map((service, i) => (
          <li key={service.id} className="svc-row border-t border-line-strong">
            <Link
              href="/#talk"
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2 px-1 py-7 md:grid-cols-[6rem_minmax(0,1.1fr)_minmax(0,1fr)_auto] md:px-4 md:py-10"
            >
              <span className="font-mono text-label text-fg-3 tabular-nums transition-colors">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="font-display text-[2rem] uppercase leading-none text-fg transition-colors md:text-[3.25rem]">{service.title}</h3>
              <p className="col-span-3 col-start-1 text-[15px] leading-6 text-fg-2 transition-colors md:col-span-1 md:col-start-auto md:text-base">
                {service.description}
              </p>
              <ArrowUpRight className="col-start-3 row-start-1 size-6 text-fg-3 transition-[color,transform] duration-300 md:col-start-auto md:row-start-auto" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
