import { cn } from "@/lib/utils";

/**
 * NICKSON LABS wordmark. The mark is a small square of work-lamp yellow,
 * flat and solid, sitting on the baseline grid of the letters.
 */
export function Logo({ brand = "NICKSON LABS", className }: { brand?: string; className?: string }) {
  const [first, ...rest] = brand.split(" ");
  return (
    <span className={cn("inline-flex items-center gap-2.5 font-medium leading-none tracking-[0.08em]", className)}>
      <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-accent" />
      <span className="text-[15px] text-fg">
        {first}
        {rest.length > 0 && <span className="text-fg-3"> {rest.join(" ")}</span>}
      </span>
    </span>
  );
}
