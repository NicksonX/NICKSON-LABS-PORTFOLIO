import { cn } from "@/lib/utils";
import type { AvailabilityStatus } from "@/types/content";

export const AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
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
    <p className={cn("flex max-w-full items-start gap-2.5 font-mono text-label text-fg-2", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "mt-1.5 size-2 shrink-0 rounded-full",
          status === "available" && "bg-accent",
          status === "limited" && "bg-accent/50",
          status === "unavailable" && "bg-steel",
        )}
      />
      <span className="min-w-0">
        {AVAILABILITY_LABELS[status]}
        {note ? <span className="text-fg-3"> · {note}</span> : null}
      </span>
    </p>
  );
}
