"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const SELECTOR = "[data-reveal]:not(.is-visible), [data-stagger]:not(.is-visible)";

/**
 * Fades sections in once as they enter the viewport. Content is visible by
 * default; hiding only starts after this runs, and anything already on screen
 * is marked visible first, so nothing flickers and no-JS visitors see all.
 * Elements added later (a filtered list, a client-side form state) are picked
 * up as they appear.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const root = document.documentElement;
    // A clipped media element has no visible area, so watch its frame instead
    const targetOf = (el: HTMLElement) => (el.dataset.reveal === "media" ? (el.parentElement ?? el) : el);
    const waiting = new Map<Element, HTMLElement[]>();
    const seen = new WeakSet<HTMLElement>();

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

    const scan = () => {
      const viewport = window.innerHeight;
      for (const el of document.querySelectorAll<HTMLElement>(SELECTOR)) {
        if (seen.has(el)) continue;
        seen.add(el);
        const target = targetOf(el);
        const rect = target.getBoundingClientRect();
        if (rect.top < viewport && rect.bottom > 0) {
          el.classList.add("is-visible");
          continue;
        }
        const list = waiting.get(target);
        if (list) list.push(el);
        else {
          waiting.set(target, [el]);
          observer.observe(target);
        }
      }
    };

    scan();
    root.classList.add("reveal-ready");

    let frame = 0;
    const mutations = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      mutations.disconnect();
      observer.disconnect();
      // Leaving this layout (e.g. into /admin) must not leave content hidden
      root.classList.remove("reveal-ready");
    };
  }, [pathname]);

  return null;
}
