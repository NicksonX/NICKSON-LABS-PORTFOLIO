"use client";

import { useState } from "react";

import { ServiceIcon } from "@/components/ui/service-icon";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";
import type { Service } from "@/types/content";

/**
 * One row of services. On wide screens the row is a horizontal accordion:
 * one card stands open and the others narrow to their number and title;
 * pointing at or tabbing to a card opens it. Below that width every card is
 * open and the row is an ordinary grid.
 */
export function ServicesAccordion({ services, offset }: { services: Service[]; offset: number }) {
  const [open, setOpen] = useState(0);

  return (
    // Revealed as a row: the cards' own transitions (width, colour) would
    // otherwise replace a per-card reveal transition and make it snap
    <ul className="grid gap-3 sm:grid-cols-2 lg:flex lg:h-[440px] lg:gap-3" data-reveal>
      {services.map((service, i) => {
        const isOpen = open === i;
        return (
          <li
            key={service.id}
            tabIndex={0}
            data-open={isOpen}
            data-spotlight
            onMouseEnter={() => setOpen(i)}
            onFocus={() => setOpen(i)}
            className={cn(
              "group relative flex min-w-0 flex-col justify-between gap-12 overflow-hidden rounded-tile border p-6 outline-offset-4 sm:min-h-[300px] md:p-7",
              "transition-[flex-grow,background-color,border-color,--spot] duration-[900ms] ease-glide motion-reduce:transition-none lg:min-h-0 lg:flex-1 lg:basis-0",
              isOpen
                ? "border-line-strong bg-raised lg:grow-[2.6]"
                : "border-line bg-surface hover:border-line-strong",
            )}
          >
            {/* Light falls on the open card; a service image from the CMS shows through it */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_85%_0%,rgb(255_255_255/0.08),transparent_70%)] opacity-0 transition-opacity duration-700 ease-glide group-data-[open=true]:opacity-100"
            />
            {service.imageUrl && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-30 transition-opacity duration-700 ease-glide lg:opacity-0 lg:group-data-[open=true]:opacity-35"
              >
                <SmartImage src={service.imageUrl} alt="" fill sizes="(min-width: 1024px) 560px, 50vw" className="object-cover" />
                <div className="absolute inset-0 bg-linear-to-t from-raised via-raised/70 to-transparent" />
              </div>
            )}

            <div className="relative flex items-center justify-between gap-4">
              <span className="font-mono text-eyebrow text-fg-3 tabular-nums transition-colors duration-500 group-data-[open=true]:text-accent-strong">
                {String(offset + i + 1).padStart(2, "0")}
              </span>
              <span className="inline-flex size-10 items-center justify-center rounded-full border border-line-strong bg-charcoal/60 text-silver-hi transition-transform duration-700 ease-glide group-data-[open=true]:rotate-[360deg] motion-reduce:transition-none">
                <ServiceIcon name={service.icon} className="size-[18px]" />
              </span>
            </div>

            <div className="relative">
              <h3 className="text-xl font-medium leading-7 tracking-[-0.015em] text-fg lg:text-[1.375rem] lg:leading-8">{service.title}</h3>
              {/* Height opens from zero, so narrow cards keep their titles at the bottom */}
              <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-[900ms] ease-glide motion-reduce:transition-none lg:grid-rows-[0fr] lg:group-data-[open=true]:grid-rows-[1fr]">
                <div className="min-h-0 overflow-hidden">
                  <p className="pt-3 text-[15px] leading-6 text-fg-2 transition-opacity duration-500 lg:min-w-[18rem] lg:opacity-0 lg:group-data-[open=true]:opacity-100 lg:group-data-[open=true]:delay-300">
                    {service.description}
                  </p>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
