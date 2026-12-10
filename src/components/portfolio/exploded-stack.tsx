"use client";

import { useEffect, useRef, type CSSProperties } from "react";

export interface StackLayer {
  name: string;
  detail: string;
}

/**
 * "Exploded view" of a product: its layers sit flat on top of each other, and
 * scrolling through the section pulls them apart with a label on each. With
 * reduced motion the stack is shown already apart.
 */
export function ExplodedStack({ layers }: { layers: StackLayer[] }) {
  const section = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = section.current;
    const target = stage.current;
    if (!el || !target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      target.style.setProperty("--p", "1");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      const raw = travel > 0 ? -r.top / travel : 1;
      // Hold together for the first fifth, fully apart by four fifths
      const p = Math.min(1, Math.max(0, (raw - 0.15) / 0.6));
      target.style.setProperty("--p", p.toFixed(3));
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
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const mid = (layers.length - 1) / 2;

  return (
    <div ref={section} className="relative h-[170vh] md:h-[190vh]">
      <div className="sticky top-16 flex h-[calc(100dvh-4rem)] items-center">
        <div ref={stage} className="exploded relative mx-auto h-[440px] w-full max-w-[560px] [--gap:78px] [perspective:1600px] md:h-[520px] md:[--gap:92px]">
          {layers.map((layer, i) => {
            const n = i - mid;
            const top = i === 0;
            return (
              <div key={layer.name} className="absolute inset-x-0 top-1/2 -translate-y-1/2" style={{ zIndex: layers.length - i }}>
                <div className="relative flex -translate-x-14 items-center justify-center md:-translate-x-24">
                  <div
                    className={`exploded-layer h-[150px] w-[220px] rounded-[18px] border md:h-[190px] md:w-[280px] ${
                      top
                        ? "border-white/40 bg-[linear-gradient(135deg,rgb(255_255_255/0.22),rgb(255_255_255/0.03))]"
                        : "border-line-strong bg-[linear-gradient(135deg,var(--color-raised),var(--color-surface))]"
                    } shadow-[0_30px_60px_-20px_rgb(0_0_0/0.9)]`}
                    style={{ "--n": n } as CSSProperties}
                  >
                    <div className="grid h-full grid-cols-3 gap-2 p-4 opacity-60">
                      {Array.from({ length: 6 }).map((_, k) => (
                        <span key={k} className={`rounded-md ${top ? "bg-white/20" : "bg-white/6"}`} />
                      ))}
                    </div>
                  </div>
                  <div
                    className="exploded-label absolute left-[calc(50%+90px)] w-[140px] md:left-[calc(50%+150px)] md:w-[220px]"
                    style={{ top: `calc(50% + ${n} * var(--p) * var(--gap) - 18px)` } as CSSProperties}
                  >
                    <p className="flex items-center gap-2 text-sm font-medium text-fg md:text-[15px]">
                      <span aria-hidden="true" className="h-px w-5 bg-accent" />
                      {layer.name}
                    </p>
                    <p className="mt-1 hidden pl-7 text-[13px] leading-5 text-fg-3 md:block">{layer.detail}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
