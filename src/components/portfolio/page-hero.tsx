import type { CSSProperties, ReactNode } from "react";

import { CONTAINER, Eyebrow, RiseWords } from "@/components/portfolio/section";
import { cn } from "@/lib/utils";

/**
 * Opening frame for inner pages: the same graphite frame as the home hero,
 * shorter, with the page title set large and the lead beside it.
 */
export function PageHero({
  eyebrow,
  title,
  lead,
  meta,
  children,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  meta?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("px-2 pt-2 sm:px-2.5 sm:pt-2.5", className)}>
      <div className="shell-in scene grain relative overflow-hidden rounded-[28px] border border-line pb-14 pt-32 sm:rounded-shell md:pb-20 md:pt-44">
        <div aria-hidden="true" className="grid-paper pointer-events-none absolute inset-0" />
        <div className={cn(CONTAINER, "grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-16")}>
          <div>
            <div className="rise">
              <Eyebrow>{eyebrow}</Eyebrow>
            </div>
            <h1 className="mt-6 pb-1 text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-[4rem] xl:text-hero">
              {typeof title === "string" ? <RiseWords text={title} delay={2} /> : <span className="silver-ink">{title}</span>}
            </h1>
            {meta && (
              <div className="rise mt-5" style={{ "--i": 2 } as CSSProperties}>
                {meta}
              </div>
            )}
          </div>
          {(lead || children) && (
            <div className="rise flex flex-col items-start gap-6 lg:pb-3" style={{ "--i": 3 } as CSSProperties}>
              {lead && <p className="max-w-[32rem] text-[17px] leading-7 text-fg-2 md:text-lg md:leading-8">{lead}</p>}
              {children}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
