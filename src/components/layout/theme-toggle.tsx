"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore, type MouseEvent } from "react";

import { THEME_COLORS, THEME_KEY, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function apply(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private mode or storage disabled: the choice lasts for this page only
  }
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

/**
 * Light / dark switch: two buttons on a track with a sliding knob. Where the
 * browser supports view transitions, the new theme opens as a circle from
 * the button that was pressed.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, read, () => "dark" as Theme);

  const choose = (next: Theme) => (e: MouseEvent<HTMLButtonElement>) => {
    if (next === read()) return;
    const doc = document as ViewTransitionDocument;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!doc.startViewTransition || reduced) {
      apply(next);
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = doc.startViewTransition(() => apply(next));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 700, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
  };

  const options: { value: Theme; label: string; Icon: typeof Sun }[] = [
    { value: "light", label: "Light theme", Icon: Sun },
    { value: "dark", label: "Dark theme", Icon: Moon },
  ];

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className={cn("relative flex h-10 shrink-0 items-center rounded-full border border-line bg-charcoal/70 p-1", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-1 top-1 size-8 rounded-full border border-line-strong bg-raised shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] transition-transform duration-500 ease-glide motion-reduce:transition-none",
          theme === "dark" ? "translate-x-8" : "translate-x-0",
        )}
      />
      {options.map(({ value, label, Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={active}
            onClick={choose(value)}
            className={cn(
              "relative inline-flex size-8 items-center justify-center rounded-full transition-colors duration-200 ease-soft",
              active ? "text-fg" : "text-fg-3 hover:text-fg",
            )}
          >
            <Icon
              className={cn(
                "size-4 transition-transform duration-500 ease-glide motion-reduce:transition-none",
                active ? "rotate-0 scale-100" : "-rotate-45 scale-90",
              )}
              strokeWidth={1.75}
            />
          </button>
        );
      })}
    </div>
  );
}
