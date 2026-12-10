import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";

import { Availability } from "@/components/portfolio/availability";
import { HeroShowcase } from "@/components/portfolio/hero-showcase";
import { Spotlight } from "@/components/portfolio/spotlight";
import { ButtonLink } from "@/components/ui/button";
import type { Profile, Project } from "@/types/content";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/** Giant chrome wordmark. Letters rise one after another; a glint sweeps across. */
function Wordmark({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  let n = 0;
  return (
    <p
      aria-hidden="true"
      className="flex select-none flex-wrap justify-between gap-x-[0.18em] font-display text-[calc((100vw-2.5rem)/3.2)] uppercase leading-[0.82] tracking-[-0.01em] sm:flex-nowrap sm:text-[min(calc((100vw-4rem)/5.15),16.6rem)]"
    >
      {words.map((word) => (
        <span key={word} className="glint block overflow-hidden whitespace-nowrap pb-[0.04em]" data-text={word}>
          {Array.from(word).map((ch, i) => (
            <span key={i} className="chrome wm-letter" style={{ "--l": n++ } as CSSProperties}>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </p>
  );
}

export function Hero({ profile, projects }: { profile: Profile; projects: Project[] }) {
  const live = projects.filter((p) => p.liveUrl);
  const desktop = live.find((p) => p.slug === "buybiz") ?? live[0];
  const phone = live.find((p) => p.slug === "goodylicious-foods") ?? live[1];
  const headline = profile.headline.replace(/\*/g, "");

  return (
    <section id="home" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[90vh] bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,#1c1c1c_0%,#0a0a0a_70%)]"
      />

      <Spotlight>
        <div className="mx-auto max-w-[1440px] px-5 pt-8 sm:px-8 md:pt-12">
          {/* Meta row */}
          <div className="rise flex items-center justify-between gap-4 border-b border-line pb-5">
            <Availability status={profile.availabilityStatus} note={profile.availabilityNote} />
            <p className="hidden font-mono text-label text-fg-3 sm:block">Full-stack developer · {new Date().getFullYear()}</p>
          </div>

          {/* Wordmark */}
          <h1 id="hero-title" className="sr-only">
            {profile.name}, {profile.brandName}. {headline}
          </h1>
          <div className="mt-8 md:mt-10">
            <Wordmark text={profile.brandName} />
          </div>

          {/* Statement + intro */}
          <div className="mt-8 grid gap-8 border-t border-line pt-8 md:mt-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-16 md:pt-10">
            <p className="rise silver text-balance text-[1.75rem] font-medium leading-[1.12] tracking-[-0.03em] md:text-[2.6rem]" style={step(3)}>
              {headline}
            </p>
            <div className="rise flex flex-col gap-7" style={step(4)}>
              <p className="text-[16px] leading-7 text-fg-2 md:text-[17px]">{profile.intro}</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/#work" size="lg" className="rounded-full px-6">
                  See the work
                  <ArrowDown aria-hidden="true" strokeWidth={2} />
                </ButtonLink>
                <ButtonLink href="/#talk" variant="secondary" size="lg" className="rounded-full px-6">
                  Let&apos;s talk
                  <ArrowUpRight aria-hidden="true" strokeWidth={1.75} />
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </Spotlight>

      {/* Showreel panel: the live work, framed */}
      {desktop && (
        <div className="mx-auto mt-14 max-w-[1440px] px-3 pb-6 sm:px-6 md:mt-20">
          <div className="relative overflow-hidden rounded-[28px] border border-line bg-[radial-gradient(ellipse_at_50%_120%,#2a2a2a_0%,#111111_45%,#0b0b0b_100%)] px-4 pb-8 pt-8 sm:px-10 md:rounded-[36px] md:px-16 md:pb-14 md:pt-12">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/40 to-transparent" />
            <div className="mb-6 flex items-end justify-between gap-6 md:mb-10">
              <p className="flex items-center gap-2.5 font-mono text-label text-fg-2"><span aria-hidden="true" className="live-dot size-1.5 rounded-full bg-white shadow-[0_0_8px_rgb(255_255_255/0.8)]" />Live now</p>
              <p className="font-mono text-label text-fg-3">
                {String(live.length).padStart(2, "0")} products shipped
              </p>
            </div>
            <div className="mx-auto max-w-[1080px]">
              <HeroShowcase desktop={desktop} phone={phone} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
