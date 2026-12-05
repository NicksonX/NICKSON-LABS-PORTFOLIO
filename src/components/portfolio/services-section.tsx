import { Section, SectionHeading } from "@/components/portfolio/section";
import { ServicesAccordion } from "@/components/portfolio/services-accordion";
import type { Service } from "@/types/content";

/** Splits n services into rows of at most four, as evenly as possible. */
function rowsOf<T>(items: T[]): T[][] {
  const rowCount = Math.max(1, Math.ceil(items.length / 4));
  const perRow = Math.ceil(items.length / rowCount);
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += perRow) rows.push(items.slice(i, i + perRow));
  return rows;
}

export function ServicesSection({ services }: { services: Service[] }) {
  if (services.length === 0) return null;
  const rows = rowsOf(services);

  return (
    <Section id="services" labelledBy="services-title">
      <SectionHeading
        id="services-title"
        eyebrow="Services"
        title="What I can take on"
        lead="Written from your side of the table: the problem first, then what gets built."
      />

      <div className="flex flex-col gap-3">
        {rows.map((row, r) => (
          <ServicesAccordion key={row[0]?.id ?? r} services={row} offset={rows.slice(0, r).reduce((n, x) => n + x.length, 0)} />
        ))}
      </div>
    </Section>
  );
}
