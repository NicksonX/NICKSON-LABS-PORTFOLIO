import { ArrowDown, ArrowRight, Download, FileText } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";

import { AVAILABILITY_LABELS } from "@/components/portfolio/availability";
import { BrowserWindow } from "@/components/portfolio/browser-window";
import { CONTAINER, RiseWords } from "@/components/portfolio/section";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { cn, displayHost, splitTitle } from "@/lib/utils";
import type { Profile, Project } from "@/types/content";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * First screen: an inset graphite frame with the headline on its calm side
 * and real screenshots of the latest live work rising from the bottom edge.
 */
export function Hero({ profile, cvUrl, projects }: { profile: Profile; cvUrl: string | null; projects: Project[] }) {
  const role = splitTitle(profile.title)[0] ?? profile.title;
  const shots = projects.filter((p) => p.thumbnailUrl).slice(0, 2);
  const photo = profile.photoUrl || "/images/profile.jpg";

  return (
    <section id="home" aria-labelledby="hero-title" className="px-2 pt-2 sm:px-2.5 sm:pt-2.5">
      <div className="shell-in scene grain relative flex min-h-[calc(100svh-16px)] flex-col overflow-hidden rounded-[28px] border border-line sm:min-h-[calc(100svh-20px)] sm:rounded-shell xl:h-[calc(100svh-20px)] xl:max-h-[980px] xl:min-h-[720px]">
        <div aria-hidden="true" className="grid-paper pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="ambient absolute -right-[10%] -top-[20%] h-[80%] w-[60%] rounded-full opacity-90" />
        </div>

        <div className={cn(CONTAINER, "flex flex-1 flex-col pt-28 sm:pt-36 xl:justify-center xl:pb-28 xl:pt-24")}>
          <div className="max-w-[44rem] xl:max-w-[40rem] 2xl:max-w-[44rem]">
            <p className="rise text-[15px] text-fg-2 sm:text-[17px]">
              {profile.name} <span className="text-steel">/</span> {role}
            </p>

            <h1
              id="hero-title"
              className="mt-5 text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-[4rem] xl:text-[4.5rem] 2xl:text-hero"
            >
              <RiseWords text={profile.headline} />
            </h1>

            <p className="rise mt-7 max-w-[34rem] text-[17px] leading-7 text-fg-2 sm:text-lg sm:leading-8" style={step(5)}>
              {profile.intro}
            </p>

            <div className="rise mt-10 flex flex-wrap items-center gap-3" style={step(6)}>
              <ButtonLink href="/#projects" size="lg" shape="pill">
                Explore the work
                <ArrowRight aria-hidden="true" strokeWidth={1.75} className="transition-transform duration-200 ease-soft group-hover/btn:translate-x-0.5" />
              </ButtonLink>
              <ButtonLink href="/#contact" variant="glass" size="lg" shape="pill">
                Let&apos;s discuss a project
              </ButtonLink>
              {cvUrl ? (
                <ButtonLink href="/cv" variant="quiet" size="lg" shape="pill">
                  <Download aria-hidden="true" strokeWidth={1.75} />
                  Download CV
                </ButtonLink>
              ) : (
                <ButtonLink href="/resume" variant="quiet" size="lg" shape="pill">
                  <FileText aria-hidden="true" strokeWidth={1.75} />
                  View resume
                </ButtonLink>
              )}
            </div>
          </div>
        </div>

        {/* Real screenshots of the newest live work, cropped by the frame */}
        {shots.length > 0 && (
          <div className="relative mt-12 h-[300px] sm:h-[420px] xl:absolute xl:bottom-0 xl:right-[-3%] xl:mt-0 xl:h-[80%] xl:w-[50%]">
            <div className="drift absolute inset-x-5 top-0 sm:inset-x-8 xl:inset-0">
              {shots.map((p, i) => {
                const front = i === 0;
                return (
                  <Link
                    key={p.id}
                    href={`/projects/${p.slug}`}
                    aria-label={`${p.title} case study`}
                    style={step(shots.length - 1 - i)}
                    className={cn(
                      "window-in group absolute block rounded-[14px] outline-offset-4",
                      front ? "left-0 top-[18%] z-10 w-[86%] xl:top-[48%] xl:w-[84%]" : "right-0 top-0 w-[72%] xl:top-[12%] xl:w-[76%]",
                    )}
                  >
                    <div className="float" style={{ "--f": i } as CSSProperties}>
                      <BrowserWindow
                        host={displayHost(p.liveUrl)}
                        className={cn(
                          "transition-[transform,border-color] duration-500 ease-glide group-hover:-translate-y-2 group-hover:border-silver/40",
                          !front && "opacity-80 transition-[transform,border-color,opacity] group-hover:opacity-100",
                        )}
                      >
                        <SmartImage
                          src={p.thumbnailUrl as string}
                          alt=""
                          fill
                          priority={front}
                          sizes="(min-width: 1280px) 640px, 90vw"
                          className="object-cover object-top transition-transform duration-[1200ms] ease-glide group-hover:scale-[1.03]"
                        />
                      </BrowserWindow>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Status chip and scroll cue, pinned to the frame's lower corners */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex items-end justify-between gap-3 sm:inset-x-6 sm:bottom-6">
          <div className="rise shadow-float pointer-events-auto flex min-w-0 max-w-[26rem] items-center gap-3 rounded-full border border-line bg-surface/80 p-1.5 pr-5 backdrop-blur-xl" style={step(8)}>
            <span className="relative size-11 shrink-0 overflow-hidden rounded-full border border-line-strong bg-raised">
              <SmartImage src={photo} alt="" fill sizes="44px" className="object-cover object-[50%_30%]" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="flex items-center gap-2 font-mono text-eyebrow uppercase text-fg-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 rounded-full",
                    profile.availabilityStatus === "available" && "bg-accent",
                    profile.availabilityStatus === "limited" && "bg-accent/50",
                    profile.availabilityStatus === "unavailable" && "bg-steel",
                  )}
                />
                Now
              </span>
              <span className="truncate text-sm text-fg sm:text-[15px]">
                {AVAILABILITY_LABELS[profile.availabilityStatus]}
                {profile.availabilityNote && <span className="text-fg-2"> · {profile.availabilityNote}</span>}
              </span>
            </span>
          </div>

          <a
            href="#about"
            className="rise shadow-float pointer-events-auto inline-flex size-12 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-surface/80 font-mono text-eyebrow uppercase text-fg-2 backdrop-blur-xl transition-colors duration-200 ease-soft hover:border-line-strong hover:text-fg sm:h-11 sm:w-auto sm:px-5"
            style={step(9)}
          >
            <span className="sr-only sm:not-sr-only">Scroll</span>
            <ArrowDown className="size-4 motion-safe:animate-bounce" strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
