"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { NAV_ITEMS } from "@/data/site";
import { useActiveSection } from "@/hooks/use-active-section";
import { cn } from "@/lib/utils";

const LINKS = NAV_ITEMS.filter((i) => i.href !== "/#contact");

/**
 * Desktop navigation inside the floating pill. A raised plate slides under
 * the section currently in view on the home page.
 */
export function NavLinks() {
  const pathname = usePathname();
  const active = useActiveSection(pathname === "/");
  const listRef = useRef<HTMLUListElement>(null);
  const plateRef = useRef<HTMLSpanElement>(null);

  // Position the plate directly on the DOM: no re-render, no layout thrash
  useEffect(() => {
    const plate = plateRef.current;
    const list = listRef.current;
    // offsetLeft is measured from the wrapper, the links' positioned ancestor
    if (!plate || !list) return;
    const link = active ? list.querySelector<HTMLElement>(`a[data-section="${active}"]`) : null;
    if (!link) {
      plate.style.opacity = "0";
      return;
    }
    const firstMove = plate.style.opacity !== "1";
    if (firstMove) plate.style.transitionProperty = "opacity";
    plate.style.width = `${link.offsetWidth}px`;
    plate.style.transform = `translateX(${link.offsetLeft}px)`;
    plate.style.opacity = "1";
    if (firstMove) requestAnimationFrame(() => (plate.style.transitionProperty = ""));
  }, [active]);

  return (
    <div className="relative">
      <span
        ref={plateRef}
        aria-hidden="true"
        className="absolute left-0 top-0 h-full rounded-full border border-line bg-raised-2/90 opacity-0 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] transition-[transform,width,opacity] duration-500 ease-glide motion-reduce:transition-none"
      />
      <ul ref={listRef} className="relative flex items-center">
      {LINKS.map((item) => {
        const id = item.href.split("#")[1];
        const isActive = active === id;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              data-section={id}
              aria-current={isActive ? "location" : undefined}
              className={cn(
                "block rounded-full px-3 py-2 text-sm transition-colors duration-200 ease-soft hover:text-fg xl:px-4",
                isActive ? "text-fg" : "text-fg-2",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
      </ul>
    </div>
  );
}
