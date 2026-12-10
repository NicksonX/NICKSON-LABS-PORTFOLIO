"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { buttonClasses } from "@/components/ui/button";
import { NAV_ITEMS } from "@/data/site";
import { cn } from "@/lib/utils";

/** Collapsed navigation for small screens: a menu button and a panel. */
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenOn(null);
        buttonRef.current?.focus();
      }
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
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
        className="inline-flex size-10 items-center justify-center rounded-control text-fg-2 transition-colors duration-150 ease-soft hover:bg-raised hover:text-fg"
      >
        {open ? <X className="size-5" strokeWidth={1.5} /> : <Menu className="size-5" strokeWidth={1.5} />}
      </button>

      <div
        id={panelId}
        inert={!open}
        className={cn(
          "fixed inset-x-0 top-16 bottom-0 z-40 border-t border-line bg-charcoal transition-[opacity,transform,visibility] duration-300 ease-soft motion-reduce:transition-none",
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0",
        )}
      >
        <nav aria-label="Mobile" className="mx-auto flex h-full max-w-[1200px] flex-col px-5 pb-8 pt-4 sm:px-8">
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item, i) => (
              <li
                key={item.href}
                style={{ transitionDelay: open ? `${60 + i * 35}ms` : "0ms" }}
                className={cn(
                  "border-b border-line transition-[opacity,transform] duration-500 ease-soft motion-reduce:transition-none",
                  open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
                )}
              >
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex h-14 items-center text-lg text-fg-2 transition-colors duration-150 ease-soft hover:text-fg"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/#talk" onClick={() => setOpen(false)} className={buttonClasses("primary", "lg", "mt-8")}>
            Let&apos;s talk
          </Link>
        </nav>
      </div>
    </div>
  );
}
