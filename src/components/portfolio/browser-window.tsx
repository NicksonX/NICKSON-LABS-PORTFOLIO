import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * A plain browser window around a real screenshot. The address pill shows the
 * project's live host, so a preview says where the real thing is.
 */
export function BrowserWindow({
  host,
  children,
  className,
  bodyClassName,
}: {
  host?: string | null;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={cn("window rounded-[14px]", className)}>
      <div className="flex h-8 items-center gap-3 border-b border-line bg-raised-2/80 px-3">
        <span aria-hidden="true" className="flex w-10 shrink-0 gap-1.5">
          <span className="size-2 rounded-full bg-fg-3/35" />
          <span className="size-2 rounded-full bg-fg-3/35" />
          <span className="size-2 rounded-full bg-fg-3/35" />
        </span>
        <span className="mx-auto min-w-0 truncate rounded-full bg-charcoal/80 px-3 py-0.5 font-mono text-[11px] leading-4 text-fg-3">
          {host || "No public URL yet"}
        </span>
        <span aria-hidden="true" className="w-10 shrink-0" />
      </div>
      <div className={cn("relative aspect-[16/10] overflow-hidden bg-surface", bodyClassName)}>{children}</div>
    </div>
  );
}
