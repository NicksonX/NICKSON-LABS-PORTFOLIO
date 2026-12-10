import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Page section. Sections alternate between black and deep charcoal so the
 * page reads in grey steps rather than one flat black.
 */
export function Section({
  id,
  children,
  className,
  tone = "base",
  labelledBy,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  tone?: "base" | "charcoal";
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        "scroll-mt-16 border-t border-line",
        tone === "charcoal" ? "bg-surface" : "bg-bg",
        className,
      )}
    >
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 md:py-32">{children}</div>
    </section>
  );
}

/** Eyebrow with a drawn silver rule, title and an optional lead paragraph. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
  action,
  className,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between", className)} data-reveal>
      <div className="max-w-3xl">
        <p className="mb-5 flex items-center gap-3 font-mono text-label text-fg-3">
          <span aria-hidden="true" className="rule-draw h-px w-8 bg-linear-to-r from-white to-white/10" />
          {eyebrow}
        </p>
        <h2 id={id} className="silver text-balance pb-1 text-[2.4rem] font-medium leading-[1.02] tracking-[-0.04em] md:text-[4rem]">
          {title}
        </h2>
        {lead && <p className="mt-4 max-w-xl text-[17px] leading-7 text-fg-2">{lead}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
