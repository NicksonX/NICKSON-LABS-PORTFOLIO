import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Page width for the public site. Frames are wider; text columns sit inside this. */
export const CONTAINER = "mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-12";

/**
 * Page section. "plain" sits on the page background; "shell" is an inset,
 * rounded frame that runs nearly edge to edge, used for the few sections the
 * page turns on (work, contact).
 */
export function Section({
  id,
  children,
  className,
  variant = "plain",
  labelledBy,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  variant?: "plain" | "shell";
  labelledBy?: string;
}) {
  if (variant === "shell") {
    return (
      <section id={id} aria-labelledby={labelledBy} className={cn("scroll-mt-4 px-2 sm:px-2.5", className)}>
        <div className="scene grain overflow-hidden rounded-[28px] border border-line py-20 sm:rounded-shell md:py-28">
          <div className={CONTAINER}>{children}</div>
        </div>
      </section>
    );
  }

  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("scroll-mt-4 py-24 md:py-32", className)}>
      <div className={CONTAINER}>{children}</div>
    </section>
  );
}

/** Small mono label with the brand's yellow square in front of it. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-2.5 font-mono text-eyebrow uppercase text-fg-3", className)}>
      <span aria-hidden="true" className="eyebrow-mark size-1.5 shrink-0 rounded-[1px] bg-accent" />
      {children}
    </p>
  );
}

/**
 * A page title whose words rise one after another as the page loads (the
 * first screen, where there is no scroll to wait for).
 */
export function RiseWords({ text, delay = 0 }: { text: string; delay?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <span className="word">
              <span className="silver-ink" style={{ "--w": i + delay } as CSSProperties}>
                {word}
              </span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </>
  );
}

/**
 * A title split into words that rise one after another when the nearest
 * [data-reveal] ancestor comes into view. Screen readers get the plain text.
 * Non-string titles are rendered as they are.
 */
export function SplitWords({ text, className = "silver-ink" }: { text: ReactNode; className?: string }) {
  if (typeof text !== "string") return <span className={className}>{text}</span>;
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <span key={`${word}-${i}`}>
            <span className="split-word">
              <span className={className} style={{ "--w": i } as CSSProperties}>
                {word}
              </span>
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </>
  );
}

/**
 * Section opener: eyebrow and a large title on the left, the lead and any
 * action on the right, sitting on the title's baseline.
 */
export function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
  action,
  className,
  as: Tag = "h2",
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div
      className={cn(
        "mb-14 grid gap-8 md:mb-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end lg:gap-16",
        className,
      )}
      data-reveal
    >
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Tag
          id={id}
          className="mt-6 max-w-[16ch] pb-1 text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.03em] text-balance sm:text-[3.25rem] lg:text-section"
        >
          <SplitWords text={title} />
        </Tag>
      </div>
      {(lead || action) && (
        <div className="flex flex-col items-start gap-6 lg:pb-3">
          {lead && <p className="max-w-[30rem] text-[17px] leading-7 text-fg-2 md:text-lg md:leading-8">{lead}</p>}
          {action}
        </div>
      )}
    </div>
  );
}
