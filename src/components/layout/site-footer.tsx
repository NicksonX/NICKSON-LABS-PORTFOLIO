import { ArrowUp, ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { CONTAINER } from "@/components/portfolio/section";
import { SocialIcon } from "@/components/ui/brand-icons";
import { buttonClasses } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { NAV_ITEMS } from "@/data/site";
import { cn, safeHref } from "@/lib/utils";
import type { Profile, SiteSettings } from "@/types/content";

/**
 * Closing frame: the brand line, direct routes, navigation, and the brand
 * name engraved across the bottom edge.
 */
export function SiteFooter({ profile, settings }: { profile: Profile; settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const socials = settings.socialLinks
    .map((l) => ({ ...l, href: safeHref(l.url) }))
    .filter((l): l is typeof l & { href: string } => Boolean(l.href));

  return (
    <footer className="no-print px-2 pb-2 pt-2 sm:px-2.5 sm:pb-2.5 sm:pt-2.5">
      <div className="grain relative overflow-hidden rounded-[28px] border border-line bg-charcoal sm:rounded-shell">
        <div className={cn(CONTAINER, "grid gap-14 pb-10 pt-16 md:pt-20 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]")}>
          <div className="flex flex-col gap-8" data-reveal>
            <Logo brand={profile.brandName} />
            {settings.footerText && (
              <p className="max-w-[30rem] text-xl leading-8 tracking-[-0.01em] text-fg-2 md:text-2xl md:leading-9">{settings.footerText}</p>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <a href={`mailto:${profile.primaryEmail}`} className={buttonClasses("primary", "lg", "max-w-full", "pill")}>
                <span className="truncate">{profile.primaryEmail}</span>
                <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className="transition-transform duration-200 ease-soft group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
              </a>
              {profile.secondaryEmail && (
                <a href={`mailto:${profile.secondaryEmail}`} className={buttonClasses("glass", "lg", "max-w-full", "pill")}>
                  <span className="truncate">{profile.secondaryEmail}</span>
                </a>
              )}
              {socials.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses("glass", "lg", undefined, "pill")}
                >
                  <SocialIcon label={link.label} url={link.href} className="size-4" />
                  {link.label}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              ))}
            </div>
            {profile.location && <p className="text-sm text-fg-3">{profile.location}</p>}
          </div>

          <nav aria-label="Footer" className="lg:justify-self-end" data-reveal>
            <h2 className="font-mono text-eyebrow uppercase text-fg-3">Navigate</h2>
            <ul className="mt-6 grid grid-cols-2 gap-x-10 gap-y-3" data-stagger>
              {[...NAV_ITEMS, { label: "Resume", href: "/resume" }].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block text-[15px] text-fg-2 transition-[color,transform] duration-300 ease-glide hover:translate-x-1 hover:text-fg motion-reduce:hover:translate-x-0"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* The brand name engraved across the bottom, cropped by the frame */}
        <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden px-4">
          <p className="wordmark-rise engraved whitespace-nowrap text-center text-[14.5vw] font-semibold leading-[0.8] tracking-[-0.05em] xl:text-[12.5rem]">
            {profile.brandName}
          </p>
        </div>

        <div className={cn(CONTAINER, "flex items-center justify-between gap-4 border-t border-line pb-24 pt-6 lg:pb-6")}>
          <p className="font-mono text-eyebrow uppercase text-fg-3">
            © {year} {profile.brandName}
          </p>
          <a
            href="#top"
            className="group inline-flex items-center gap-2 rounded-full px-2 py-1 font-mono text-eyebrow uppercase text-fg-2 transition-colors duration-150 ease-soft hover:text-fg"
          >
            Back to top
            <ArrowUp className="size-4 transition-transform duration-300 ease-glide group-hover:-translate-y-0.5" strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
