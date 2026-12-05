"use client";

import { Briefcase, FolderKanban, Layers, Mail, User, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

import { NAV_ITEMS } from "@/data/site";
import { useActiveSection } from "@/hooks/use-active-section";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  about: User,
  services: Layers,
  projects: FolderKanban,
  experience: Briefcase,
  contact: Mail,
};

const ITEMS = NAV_ITEMS.filter((i) => i.dock).map((i) => ({ ...i, id: i.href.split("#")[1] }));

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

/**
 * Phone and tablet dock: five sections with icons, pinned to the bottom edge.
 * On the home page it waits until the hero has been scrolled past.
 */
export function MobileDock() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const active = useActiveSection(onHome);
  const pastHero = useSyncExternalStore(
    subscribe,
    () => window.scrollY > window.innerHeight * 0.6,
    () => false,
  );
  const shown = !onHome || pastHero;

  return (
    <nav
      aria-label="Sections"
      inert={!shown}
      className={cn(
        "dock no-print fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 transition-[opacity,transform] duration-500 ease-glide motion-reduce:transition-none lg:hidden",
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <ul className="shadow-float flex w-full max-w-[420px] items-center justify-between gap-1 rounded-full border border-line bg-surface/85 p-1.5 backdrop-blur-xl">
        {ITEMS.map((item) => {
          const Icon = ICONS[item.id] ?? Layers;
          const isActive = active === item.id;
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-1 rounded-full text-[11px] leading-none transition-colors duration-300 ease-soft",
                  isActive ? "bg-fg text-bg" : "text-fg-2 hover:text-fg",
                )}
              >
                <Icon className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
