"use client";

import { useEffect, useState } from "react";

import { NAV_ITEMS } from "@/data/site";

/** Section ids the navigation can point at, taken from NAV_ITEMS. */
export const NAV_SECTION_IDS = NAV_ITEMS.map((i) => i.href.split("#")[1]).filter(Boolean);

/**
 * The navigation section currently crossing the middle of the viewport on the
 * home page, or null (at the hero, or on any other page).
 */
export function useActiveSection(enabled: boolean): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || !("IntersectionObserver" in window)) return;
    const targets = ["home", ...NAV_SECTION_IDS]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id === "home" ? null : hit.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [enabled]);

  return enabled ? active : null;
}
