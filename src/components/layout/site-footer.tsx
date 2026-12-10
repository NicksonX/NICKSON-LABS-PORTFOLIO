import { ArrowUp } from "lucide-react";
import Link from "next/link";

import { SocialIcon } from "@/components/ui/brand-icons";
import { Logo } from "@/components/ui/logo";
import { NAV_ITEMS } from "@/data/site";
import { safeHref } from "@/lib/utils";
import type { Profile, SiteSettings } from "@/types/content";

export function SiteFooter({ profile, settings }: { profile: Profile; settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const emails = [profile.primaryEmail, profile.secondaryEmail].filter((e): e is string => Boolean(e));
  const socials = settings.socialLinks
    .map((l) => ({ ...l, href: safeHref(l.url) }))
    .filter((l): l is typeof l & { href: string } => Boolean(l.href));

  return (
    <footer className="no-print border-t border-line bg-bg">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <Logo brand={profile.brandName} />
          {settings.footerText && <p className="max-w-sm text-sm leading-6 text-fg-3">{settings.footerText}</p>}
          {socials.length > 0 && (
            <ul className="mt-2 flex gap-2">
              {socials.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    className="inline-flex size-10 items-center justify-center rounded-control border border-line text-fg-2 transition-colors duration-150 ease-soft hover:border-line-strong hover:text-fg"
                  >
                    <SocialIcon label={link.label} url={link.href} className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Footer">
          <h2 className="mb-4 text-sm text-fg-3">Navigate</h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 md:grid-cols-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-fg-2 transition-colors duration-150 ease-soft hover:text-fg">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/resume" className="text-sm text-fg-2 transition-colors duration-150 ease-soft hover:text-fg">
                Resume
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="mb-4 text-sm text-fg-3">Email</h2>
          <ul className="flex flex-col gap-2">
            {emails.map((email) => (
              <li key={email}>
                <a
                  href={`mailto:${email}`}
                  className="break-all font-mono text-sm text-fg-2 transition-colors duration-150 ease-soft hover:text-fg"
                >
                  {email}
                </a>
              </li>
            ))}
          </ul>
          {profile.location && <p className="mt-6 text-sm leading-6 text-fg-3">{profile.location}</p>}
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-6 sm:px-8">
          <p className="text-label text-fg-3">
            © {year} {profile.brandName}
          </p>
          <a
            href="#top"
            className="inline-flex items-center gap-2 rounded-control px-2 py-1 text-label text-fg-2 transition-colors duration-150 ease-soft hover:text-fg"
          >
            Back to top
            <ArrowUp className="size-4" strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
