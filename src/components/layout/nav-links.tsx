"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { NAV_ITEMS } from "@/data/site";
import { cn } from "@/lib/utils";

/** Desktop navigation that marks the section currently in view on the home page. */
export function NavLinks() {
  const pathname = usePathname();
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (pathname !== "/" || !("IntersectionObserver" in window)) return;
    const ids = NAV_ITEMS.map((i) => i.href.split("#")[1]).filter(Boolean);
    const sections = ids
      .map((id) => (id === "top" ? document.getElementById("home") : document.getElementById(id)))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id === "home" ? "top" : visible.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [pathname]);

  const current = pathname === "/" ? active : null;

  return (
    <ul className="flex items-center gap-1">
      {NAV_ITEMS.map((item) => {
        const id = item.href.split("#")[1];
        const isActive = current === id;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={isActive ? "location" : undefined}
              className={cn(
                "relative block rounded-control px-3 py-2 text-sm transition-colors duration-200 ease-soft hover:text-fg",
                isActive ? "text-fg" : "text-fg-2",
              )}
            >
              {item.label}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-3 -bottom-px h-px origin-left bg-accent transition-transform duration-300 ease-soft",
                  isActive ? "scale-x-100" : "scale-x-0",
                )}
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
