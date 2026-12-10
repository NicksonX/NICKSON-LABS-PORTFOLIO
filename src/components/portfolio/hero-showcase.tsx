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
    <div className="frame-in group/show relative mx-auto w-full grayscale transition-[filter] duration-700 hover:grayscale-0" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={ref} className="tilt relative pr-[13%] md:pr-[15%]">
        {/* Browser */}
        <Link
          href={`/projects/${desktop.slug}`}
          className="tilt-depth block overflow-hidden rounded-[12px] border border-line-strong bg-[#151515] shadow-[0_50px_100px_-40px_rgb(0_0_0/0.95)] md:rounded-[16px]"
          style={{ "--z": "0px" } as CSSProperties}
          aria-label={`${desktop.title} case study`}
        >
          <div className="flex h-7 items-center gap-1.5 border-b border-line bg-[#1a1a1a] px-3 md:h-9 md:px-4">
            <span className="size-2 rounded-full bg-white/20 md:size-2.5" />
            <span className="size-2 rounded-full bg-white/20 md:size-2.5" />
            <span className="size-2 rounded-full bg-white/20 md:size-2.5" />
            <span className="mx-auto w-1/2 max-w-[260px] truncate rounded-md bg-black/50 px-3 py-0.5 text-center font-mono text-[10px] text-fg-3 md:text-[11px]">
              {displayHost(desktop.liveUrl) || desktop.title}
            </span>
            <span className="w-[42px]" aria-hidden="true" />
          </div>
          {desktop.thumbnailUrl && (
            <div className="relative aspect-[16/10]">
              <SmartImage
                src={desktop.thumbnailUrl}
                alt={desktop.thumbnailAlt ?? ""}
                fill
                priority
                sizes="(min-width: 1024px) 900px, 90vw"
                className="object-cover object-top"
              />
            </div>
          )}
        </Link>

        {/* Phone: small, overlapping only the browser's right edge */}
        {phoneSrc && phone && (
          <Link
            href={`/projects/${phone.slug}`}
            className="tilt-depth absolute right-0 top-[16%] w-[24%] md:w-[23%]"
            style={{ "--z": "40px" } as CSSProperties}
            aria-label={`${phone.title} case study`}
          >
            <div className="rounded-[18px] bg-[linear-gradient(160deg,#3a3a3a,#111_40%,#2a2a2a)] p-[3px] shadow-[0_40px_70px_-20px_rgb(0_0_0/0.95)] md:rounded-[30px] md:p-[5px]">
              <div className="relative overflow-hidden rounded-[15px] bg-black md:rounded-[25px]">
                <div className="relative aspect-[9/19]">
                  <SmartImage src={phoneSrc} alt="" fill sizes="(min-width: 1024px) 240px, 24vw" className="object-cover object-top" />
                </div>
              </div>
            </div>
          </Link>
        )}
      </div>

      {/* Captions */}
      <div className="mt-6 flex items-center justify-between gap-4 font-mono text-[11px] text-fg-3 md:mt-8 md:text-label">
        <Link href={`/projects/${desktop.slug}`} className="hover:text-fg">
          {desktop.title} <span className="text-steel">/ {displayHost(desktop.liveUrl)}</span>
        </Link>
        {phone && (
          <Link href={`/projects/${phone.slug}`} className="text-right hover:text-fg">
            {phone.title} <span className="text-steel">/ mobile</span>
          </Link>
        )}
      </div>
    </div>
  );
}
