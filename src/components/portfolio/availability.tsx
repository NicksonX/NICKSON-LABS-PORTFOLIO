import { cn } from "@/lib/utils";
import type { AvailabilityStatus } from "@/types/content";

const LABELS: Record<AvailabilityStatus, string> = {
  available: "Available for work",
  limited: "Limited availability",
  unavailable: "Not taking new work",
};

/** Static status dot. Yellow when available, steel otherwise. It does not pulse. */
export function Availability({
  status,
  note,
  className,
}: {
  status: AvailabilityStatus;
  note?: string | null;
  className?: string;
}) {
  return (
    <p className={cn("inline-flex max-w-full items-center gap-2.5 rounded-full border border-line-strong bg-surface/70 px-3.5 py-1.5 text-label text-fg-2 backdrop-blur", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "size-2 shrink-0 rounded-full",
          status === "available" && "bg-[#e6e6e6] shadow-[0_0_0_4px_rgb(255_255_255/0.08),0_0_12px_rgb(255_255_255/0.6)]",
          status === "limited" && "bg-accent/50",
          status === "unavailable" && "bg-steel",
        )}
      />
      <span className="min-w-0">
        {LABELS[status]}
        {note ? <span className="hidden text-fg-3 sm:inline"> · {note}</span> : null}
      </span>
    </p>
  );
}
