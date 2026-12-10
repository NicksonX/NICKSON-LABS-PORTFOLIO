import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "quiet" | "accent";
type Size = "lg" | "md" | "sm";

const base =
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium " +
  "transition-[background-color,border-color,color,transform] duration-150 ease-soft active:scale-[0.98] " +
  "disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";

const variants: Record<Variant, string> = {
  // Brushed silver with a band of light on hover
  primary: "metal sheen",
  // Graphite with a silver hairline
  secondary:
    "border border-line-strong bg-raised/80 text-fg hover:border-silver/50 hover:bg-raised-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]",
  // Premium yellow, for the rare moment that needs it
  accent: "bg-accent text-accent-ink hover:bg-accent-hover shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]",
  ghost: "text-fg-2 hover:bg-raised hover:text-fg",
  quiet: "text-fg-2 hover:text-fg",
  danger: "border border-danger/40 bg-danger/10 text-[#ff8b8f] hover:bg-danger/20",
};

const sizes: Record<Size, string> = {
  lg: "h-12 px-5 text-[15px]",
  md: "h-10 px-4 text-sm",
  sm: "h-8 px-3 text-label",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant = "primary", size = "md", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

interface ButtonLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

/** Internal links use next/link; external and mailto links use a plain anchor. */
export function ButtonLink({ href, variant = "primary", size = "md", className, children, ...props }: ButtonLinkProps) {
  const classes = buttonClasses(variant, size, className);
  const external = /^(https?:|mailto:|tel:)/.test(href) || href.endsWith(".pdf");
  if (external) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...props}>
      {children}
    </Link>
  );
}
