import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { ActionState } from "@/types/actions";

/** Building blocks shared by every admin page. Server-safe (no hooks). */

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-2 font-mono text-label text-fg-3">{eyebrow}</div>}
        <h1 className="text-silver pb-0.5 text-[1.75rem] font-medium leading-tight tracking-[-0.01em]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-fg-2">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({
  title,
  description,
  children,
  className,
  actions,
}: {
  title?: string;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}) {
  return (
    <section className={cn("rounded-card border border-line bg-surface", className)}>
      {(title || actions) && (
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 md:px-6">
          <div>
            {title && <h2 className="text-[15px] font-medium text-fg">{title}</h2>}
            {description && <p className="mt-1 text-label text-fg-3">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className="p-5 md:p-6">{children}</div>
    </section>
  );
}

export function FormMessage({ state, className }: { state: ActionState; className?: string }) {
  if (!state?.message) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={cn(
        "flex items-start gap-2 rounded-control border px-3 py-2.5 text-sm",
        state.ok ? "border-line-strong bg-raised text-fg" : "border-danger/40 bg-danger/10 text-[#ffb3b5]",
        className,
      )}
    >
      {state.ok ? (
        <CircleCheck className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <CircleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      )}
      <span>{state.message}</span>
    </p>
  );
}

export function StatusPill({ tone, children }: { tone: "live" | "draft" | "muted" | "warn"; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[6px] border px-2 py-0.5 font-mono text-[12px] leading-5",
        tone === "live" && "border-line-strong text-fg",
        tone === "draft" && "border-line text-fg-3",
        tone === "muted" && "border-line text-fg-3",
        tone === "warn" && "border-accent/40 text-accent",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          tone === "live" && "bg-accent",
          tone === "draft" && "bg-steel",
          tone === "muted" && "bg-steel/60",
          tone === "warn" && "bg-accent",
        )}
      />
      {children}
    </span>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-card border border-dashed border-line-strong px-6 py-10">
      <p className="text-[15px] font-medium text-fg">{title}</p>
      {children && <p className="max-w-md text-sm leading-6 text-fg-2">{children}</p>}
      {action}
    </div>
  );
}
