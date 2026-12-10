"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";

import { SmartImage } from "@/components/ui/smart-image";
import { displayHost } from "@/lib/utils";
import type { Project } from "@/types/content";

/**
 * Full-length captures that play inside the devices like a screen recording.
 * Anything not listed falls back to its normal (static) screenshot.
 */
const REELS: Record<string, { desktop?: [string, number, number]; phone?: [string, number, number] }> = {
  buybiz: { desktop: ["/images/projects/buybiz-full.jpg", 1200, 5835] },
  "goodylicious-foods": { phone: ["/images/projects/goodlicious-mobile-full.jpg", 520, 6133] },
};

/** Mobile screenshot of a project, if one was uploaded (image named *-mobile*). */
function phoneShot(project: Project | undefined): string | null {
  if (!project) return null;
  return project.images.find((i) => /mobile/i.test(i.imageUrl))?.imageUrl ?? null;
}

/**
 * A browser window and a phone. Motion, all of it skipped with reduced motion:
 *  - the screens scroll through the real sites like a recording (pause on hover),
 *  - the pair rises into place at different speeds as the panel scrolls in,
 *  - on a mouse, the pair tilts towards the cursor.
 */
export function HeroShowcase({ desktop, phone }: { desktop: Project; phone?: Project }) {
  const root = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const phoneSrc = phoneShot(phone) ?? phoneShot(desktop);
  const deskReel = REELS[desktop.slug]?.desktop;
  const phoneReel = phone ? REELS[phone.slug]?.phone : undefined;

  // Scroll progress of the panel through the viewport -> --sp (0 entering, 1 settled)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--sp", "1");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
      el.style.setProperty("--sp", p.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = tilt.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${x * 8}deg`);
    el.style.setProperty("--rx", `${y * -6}deg`);
  };
  const onLeave = () => {
    tilt.current?.style.setProperty("--ry", "0deg");
    tilt.current?.style.setProperty("--rx", "0deg");
  };

  return (
    <div ref={root} className="showcase relative mx-auto w-full" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={tilt} className="tilt relative pr-[13%] md:pr-[15%]">
        {/* Browser */}
        <div className="showcase-desk">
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
            <div className="screen relative aspect-[16/10] overflow-hidden">
              {deskReel ? (
                <SmartImage
                  src={deskReel[0]}
                  width={deskReel[1]}
                  height={deskReel[2]}
                  alt={desktop.thumbnailAlt ?? `${desktop.title} home page`}
                  priority
                  sizes="(min-width: 1024px) 900px, 90vw"
                  className="reel block h-auto w-full"
                />
              ) : (
                desktop.thumbnailUrl && (
                  <SmartImage src={desktop.thumbnailUrl} alt={desktop.thumbnailAlt ?? ""} fill priority sizes="(min-width: 1024px) 900px, 90vw" className="object-cover object-top" />
                )
              )}
              <span aria-hidden="true" className="glare" />
            </div>
          </Link>
        </div>

        {/* Phone: small, overlapping only the browser's right edge */}
        {(phoneReel || phoneSrc) && phone && (
          <div className="showcase-phone absolute right-0 top-[16%] w-[24%] md:w-[23%]">
            <Link
              href={`/projects/${phone.slug}`}
              className="tilt-depth block"
              style={{ "--z": "40px" } as CSSProperties}
              aria-label={`${phone.title} case study`}
            >
              <div className="rounded-[18px] bg-[linear-gradient(160deg,#3a3a3a,#111_40%,#2a2a2a)] p-[3px] shadow-[0_40px_70px_-20px_rgb(0_0_0/0.95)] md:rounded-[30px] md:p-[5px]">
                <div className="screen relative aspect-[9/19] overflow-hidden rounded-[15px] bg-black md:rounded-[25px]">
                  {phoneReel ? (
                    <SmartImage src={phoneReel[0]} width={phoneReel[1]} height={phoneReel[2]} alt="" sizes="(min-width: 1024px) 240px, 24vw" className="reel reel-phone block h-auto w-full" />
                  ) : (
                    <SmartImage src={phoneSrc as string} alt="" fill sizes="(min-width: 1024px) 240px, 24vw" className="object-cover object-top" />
                  )}
                  <span aria-hidden="true" className="glare glare-late" />
                </div>
              </div>
            </Link>
          </div>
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
