import Link from "next/link";
import type { CSSProperties } from "react";

import { SmartImage } from "@/components/ui/smart-image";
import type { Project } from "@/types/content";

interface Tile {
  src: string;
  alt: string;
  slug: string;
  title: string;
}

const COLUMNS = 4;
const PER_COLUMN = 5;

/**
 * A tilted wall of real project screens. Each column drifts up or down on a
 * loop; hovering a screen brings back its colour and lifts it. Built only from
 * desktop screenshots (anything named *-mobile* is skipped). Still with
 * reduced motion.
 */
export function WorkWall({ projects }: { projects: Project[] }) {
  const tiles: Tile[] = projects.flatMap((p) => {
    const urls = [p.thumbnailUrl, ...p.images.map((i) => i.imageUrl)].filter((u): u is string => Boolean(u) && !/mobile/i.test(u as string));
    return [...new Set(urls)].map((src) => ({ src, alt: `${p.title} screen`, slug: p.slug, title: p.title }));
  });
  if (tiles.length < 3) return null;

  // Spread the screens so neighbours differ: column c starts at a different offset
  const columns = Array.from({ length: COLUMNS }, (_, c) =>
    Array.from({ length: PER_COLUMN }, (_, r) => tiles[(c * 2 + r * 3) % tiles.length]),
  );

  return (
    <div className="wall relative h-[420px] overflow-hidden sm:h-[560px] md:h-[720px]" aria-label="Screens from my live projects">
      <div className="wall-plane">
        {columns.map((col, c) => (
          <div key={c} className="wall-col" style={{ "--dur": `${38 + c * 6}s`, "--dir": c % 2 ? "reverse" : "normal" } as CSSProperties}>
            {/* Two copies so the loop is seamless; the second is hidden from screen readers */}
            {[0, 1].map((copy) => (
              <div key={copy} className="flex flex-col gap-5 pb-5" aria-hidden={copy === 1 ? true : undefined}>
                {col.map((t, r) => (
                  <Link
                    key={`${copy}-${r}`}
                    href={`/projects/${t.slug}`}
                    tabIndex={copy === 1 ? -1 : undefined}
                    className="wall-tile group relative block aspect-[16/10] overflow-hidden rounded-[14px] border border-white/10 bg-raised"
                  >
                    <SmartImage src={t.src} alt={copy === 1 ? "" : t.alt} fill sizes="380px" loading="eager" className="object-cover object-top" />
                    <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent px-4 pb-3 pt-8 font-mono text-[11px] uppercase tracking-[0.12em] text-white/0 transition-colors duration-300 group-hover:text-white">
                      {t.title}
                    </span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      {/* Fade the wall into the page on every side */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_50%,transparent_35%,var(--color-bg)_100%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-bg to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-bg to-transparent" />
    </div>
  );
}
