"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Fades sections in once as they enter the viewport. Content is visible by
 * default; hiding only starts after this runs, and anything already on screen
 * is marked visible first, so nothing flickers and no-JS visitors see all.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const root = document.documentElement;
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible), [data-stagger]:not(.is-visible)"));
    const viewport = window.innerHeight;

    for (const el of elements) {
      const rect = (el.dataset.reveal === "media" ? (el.parentElement ?? el) : el).getBoundingClientRect();
      if (rect.top < viewport && rect.bottom > 0) el.classList.add("is-visible");
    }
    root.classList.add("reveal-ready");

    // A clipped media element has no visible area, so watch its frame instead
    const targetOf = (el: HTMLElement) => (el.dataset.reveal === "media" ? (el.parentElement ?? el) : el);
    const waiting = new Map<Element, HTMLElement[]>();
    for (const el of elements) {
      if (el.classList.contains("is-visible")) continue;
      const target = targetOf(el);
      waiting.set(target, [...(waiting.get(target) ?? []), el]);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          waiting.get(entry.target)?.forEach((el) => el.classList.add("is-visible"));
          waiting.delete(entry.target);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    waiting.forEach((_, target) => observer.observe(target));

    return () => {
      observer.disconnect();
      // Leaving this layout (e.g. into /admin) must not leave content hidden
      root.classList.remove("reveal-ready");
    };
  }, [pathname]);

  return null;
}
