"use client";

import { FolderGit2, Home, LayoutGrid, MessageCircle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

const TABS = [
  { label: "Home", id: "home", href: "/#top", Icon: Home },
  { label: "Work", id: "work", href: "/#work", Icon: LayoutGrid },
  { label: "GitHub", id: "github", href: "/#github", Icon: FolderGit2 },
  { label: "Chat", id: "contact", href: "/#talk", Icon: MessageCircle },
  { label: "Me", id: "about", href: "/#about", Icon: null },
] as const;

/**
 * Phone navigation modelled on Chowdeck's app bar: a flat bar flush with the
 * bottom edge, outline icons with labels, the last tab a round avatar. The tab
 * for the section in view turns bright silver. Hidden from tablet width up.
 */
export function MobileTabBar({ initial }: { initial: string }) {
  const pathname = usePathname();
  const [active, setActive] = useState<string>("home");

  useEffect(() => {
    if (pathname !== "/" || !("IntersectionObserver" in window)) return;
    const sections = TABS.map((t) => document.getElementById(t.id)).filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [pathname]);

  const current = pathname === "/" ? active : pathname.startsWith("/projects") ? "work" : pathname.startsWith("/about") ? "about" : null;

  return (
    <>
      <div aria-hidden="true" className="h-[calc(4.5rem+env(safe-area-inset-bottom))] md:hidden" />
      <nav
        aria-label="Sections"
        className="no-print fixed inset-x-0 bottom-0 z-40 rounded-t-[22px] border-t border-line-strong bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_40px_rgb(0_0_0/0.6)] backdrop-blur-xl md:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-5 px-2">
          {TABS.map(({ label, id, href, Icon }) => {
            const on = current === id;
            return (
              <li key={id}>
                <Link
                  href={href}
                  aria-current={on ? "location" : undefined}
                  className={cn(
                    "flex h-[4.5rem] flex-col items-center justify-center gap-1.5 text-[11px] tracking-[0.01em] transition-colors duration-200 active:scale-95",
                    on ? "font-semibold text-fg" : "text-fg-3",
                  )}
                >
                  {Icon ? (
                    <Icon
                      className={cn("size-[23px] transition-[fill] duration-200", on ? "fill-white/15" : "fill-transparent")}
                      strokeWidth={on ? 2 : 1.6}
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-[26px] items-center justify-center rounded-full bg-[linear-gradient(180deg,#f5f5f5,#9a9a9a)] font-display text-[13px] leading-none text-[#0a0a0a] transition-shadow duration-200",
                        on ? "shadow-[0_0_0_2px_var(--color-surface),0_0_0_3.5px_#e6e6e6]" : "opacity-80",
                      )}
                    >
                      {initial}
                    </span>
                  )}
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
