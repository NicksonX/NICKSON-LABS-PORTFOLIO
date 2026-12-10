"use client";

import Link from "next/link";
import { useRef, type CSSProperties, type PointerEvent } from "react";

import { SmartImage } from "@/components/ui/smart-image";
import { displayHost } from "@/lib/utils";
import type { Project } from "@/types/content";

/** Mobile screenshot of a project, if one was uploaded (image named *-mobile*). */
function phoneShot(project: Project | undefined): string | null {
  if (!project) return null;
  return project.images.find((i) => /mobile/i.test(i.imageUrl))?.imageUrl ?? null;
}

/**
 * A browser window and a phone, layered in depth. On a mouse or trackpad the
 * pair tilts towards the cursor; on touch screens and with reduced motion it
 * stays still.
 */
export function HeroShowcase({ desktop, phone }: { desktop: Project; phone?: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  const phoneSrc = phoneShot(phone) ?? phoneShot(desktop);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${x * 10}deg`);
    el.style.setProperty("--rx", `${y * -8}deg`);
  };
  const onLeave = () => {
    ref.current?.style.setProperty("--ry", "0deg");
    ref.current?.style.setProperty("--rx", "0deg");
  };

  return (
    <div className="frame-in group/show relative mx-auto w-full max-w-[900px] grayscale transition-[filter] duration-700 hover:grayscale-0" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={ref} className="tilt relative pb-[12%] pr-[14%]">
        <Link
          href={`/projects/${desktop.slug}`}
          className="tilt-depth block overflow-hidden rounded-[14px] border border-line-strong bg-raised shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)]"
          style={{ "--z": "0px" } as CSSProperties}
          aria-label={`${desktop.title} case study`}
        >
          <div className="flex h-8 items-center gap-1.5 border-b border-line px-3">
            <span className="size-2.5 rounded-full bg-[#ff5f57]/80" />
            <span className="size-2.5 rounded-full bg-[#febc2e]/80" />
            <span className="size-2.5 rounded-full bg-[#28c840]/80" />
            <span className="ml-3 truncate rounded-md bg-bg/60 px-2.5 py-0.5 font-mono text-[11px] text-fg-3">
              {displayHost(desktop.liveUrl) || desktop.title}
            </span>
          </div>
          {desktop.thumbnailUrl && (
            <div className="relative aspect-[16/10]">
              <SmartImage
                src={desktop.thumbnailUrl}
                alt={desktop.thumbnailAlt ?? ""}
                fill
                priority
                sizes="(min-width: 1024px) 540px, 90vw"
                className="object-cover object-top"
              />
            </div>
          )}
        </Link>

        {phoneSrc && phone && (
          <Link
            href={`/projects/${phone.slug}`}
            className="tilt-depth absolute bottom-0 right-0 w-[34%] overflow-hidden rounded-[22px] border-[5px] border-[#1d1e21] bg-black shadow-[0_30px_60px_-20px_rgb(0_0_0/0.95)]"
            style={{ "--z": "70px" } as CSSProperties}
            aria-label={`${phone.title} case study`}
          >
            <div className="relative aspect-[390/844]">
              <SmartImage src={phoneSrc} alt="" fill sizes="200px" className="object-cover object-top" />
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}
