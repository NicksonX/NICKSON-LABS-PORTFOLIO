"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { buttonClasses } from "@/components/ui/button";
import { NAV_ITEMS } from "@/data/site";
import { cn } from "@/lib/utils";

/** Collapsed navigation for small screens: a round menu button and a framed panel. */
export function MobileNav() {
  const pathname = usePathname();
  // The menu belongs to the page it was opened on, so a route change closes it
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenOn(null);
        buttonRef.current?.focus();
      }
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Lets the phone dock step aside while the menu is open
    root.dataset.menuOpen = "true";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      delete root.dataset.menuOpen;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
        className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-raised/70 text-fg-2 transition-colors duration-150 ease-soft hover:border-line-strong hover:text-fg"
      >
        {open ? <X className="size-5" strokeWidth={1.5} /> : <Menu className="size-5" strokeWidth={1.5} />}
      </button>

      <div
        id={panelId}
        inert={!open}
        className={cn(
          "shadow-float fixed inset-x-2 bottom-2 top-[76px] z-40 overflow-y-auto rounded-[28px] border border-line bg-surface/95 backdrop-blur-xl transition-[opacity,transform,visibility] duration-500 ease-glide motion-reduce:transition-none sm:inset-x-2.5 sm:top-[84px]",
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-3 opacity-0",
        )}
      >
        <nav aria-label="Mobile" className="flex min-h-full flex-col px-6 pb-8 pt-4 sm:px-8">
          <ul className="flex flex-col">
            {[...NAV_ITEMS, { label: "Resume", href: "/resume" }].map((item, i) => (
              <li
                key={item.href}
                style={{ transitionDelay: open ? `${80 + i * 40}ms` : "0ms" }}
                className={cn(
                  "border-b border-line transition-[opacity,transform] duration-500 ease-glide motion-reduce:transition-none",
                  open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
                )}
              >
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex h-16 items-center gap-4 text-2xl font-medium tracking-[-0.02em] text-fg-2 transition-colors duration-150 ease-soft hover:text-fg"
                >
                  <span className="w-6 font-mono text-eyebrow text-fg-3 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-10">
            <Link href="/#contact" onClick={() => setOpen(false)} className={buttonClasses("primary", "lg", "w-full", "pill")}>
              Let&apos;s talk
              <ArrowUpRight aria-hidden="true" strokeWidth={1.75} />
            </Link>
          </div>
        </nav>
      </div>
    </div>
  );
}
