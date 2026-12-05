import { ArrowUpRight, Mail, MapPin } from "lucide-react";

import { ContactForm } from "@/components/portfolio/contact-form";
import { CONTAINER, Eyebrow, SplitWords } from "@/components/portfolio/section";
import { SocialIcon } from "@/components/ui/brand-icons";
import { cn, safeHref } from "@/lib/utils";
import type { Profile, SiteSettings } from "@/types/content";

/**
 * Contact, in its own frame: the invitation and direct routes on the left,
 * the form on a raised card to the right. On /contact it opens the page, so
 * the title becomes the h1 and the frame clears the floating navigation.
 */
export function ContactSection({
  profile,
  settings,
  standalone = false,
}: {
  profile: Profile;
  settings: SiteSettings;
  standalone?: boolean;
}) {
  const emails = [
    { label: "Primary email", address: profile.primaryEmail },
    ...(profile.secondaryEmail ? [{ label: "Secondary email", address: profile.secondaryEmail }] : []),
  ];
  const socials = settings.socialLinks
    .map((l) => ({ ...l, href: safeHref(l.url) }))
    .filter((l): l is typeof l & { href: string } => Boolean(l.href));
  const Title = standalone ? "h1" : "h2";

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className={cn("scroll-mt-4 px-2 sm:px-2.5", standalone ? "pt-2 sm:pt-2.5" : "pb-2 sm:pb-2.5")}
    >
      <div
        className={cn(
          "scene grain relative overflow-hidden rounded-[28px] border border-line pb-16 sm:rounded-shell md:pb-24",
          standalone ? "shell-in pt-32 md:pt-40" : "pt-20 md:pt-28",
        )}
      >
        <div aria-hidden="true" className="grid-paper pointer-events-none absolute inset-0 opacity-80" />
        <div className={cn(CONTAINER, "grid gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16")}>
          <div className="flex flex-col">
            <div data-reveal>
              <Eyebrow>Contact</Eyebrow>
              <Title
                id="contact-title"
                className="mt-6 max-w-[14ch] pb-1 text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.03em] text-balance sm:text-[3.25rem] lg:text-section"
              >
                <SplitWords text="Have something that needs building?" />
              </Title>
              <p className="mt-6 max-w-[28rem] text-[17px] leading-7 text-fg-2 md:text-lg md:leading-8">
                Freelance projects, full-time roles, or a second opinion on an architecture. Email is fastest; the form works too.
              </p>
            </div>

            <div className="mt-10 flex flex-col gap-6 lg:mt-auto lg:pt-12" data-stagger>
              <ul className="flex flex-col gap-2">
                {emails.map((e) => (
                  <li key={e.address}>
                    <a
                      href={`mailto:${e.address}`}
                      className="group flex items-center gap-4 rounded-full border border-line bg-charcoal/50 p-1.5 pr-5 backdrop-blur-md transition-[border-color,background-color] duration-300 ease-soft hover:border-line-strong hover:bg-raised/70"
                    >
                      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-raised-2 text-fg-2 transition-colors duration-200 ease-soft group-hover:text-fg">
                        <Mail className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="font-mono text-eyebrow uppercase text-fg-3">{e.label}</span>
                        <span className="truncate text-[15px] text-fg-2 transition-colors duration-150 ease-soft group-hover:text-fg">
                          {e.address}
                        </span>
                      </span>
                      <ArrowUpRight
                        className="ml-auto size-4 shrink-0 text-steel transition-[color,transform] duration-200 ease-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
              </ul>

              {(profile.location || socials.length > 0) && (
                <div className="flex flex-wrap items-center gap-2">
                  {profile.location && (
                    <p className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm text-fg-2">
                      <MapPin className="size-4" strokeWidth={1.5} aria-hidden="true" />
                      {profile.location}
                    </p>
                  )}
                  {socials.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-charcoal/40 px-4 text-sm text-fg-2 transition-colors duration-150 ease-soft hover:border-line-strong hover:text-fg"
                    >
                      <SocialIcon label={link.label} url={link.href} className="size-4" />
                      {link.label}
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div data-reveal className="relative">
            {settings.contactFormEnabled ? (
              <ContactForm />
            ) : (
              <div className="rounded-tile border border-line-strong bg-raised/80 p-8 text-[15px] leading-7 text-fg-2 md:p-10">
                The contact form is switched off for now. Email{" "}
                <a className="text-fg underline decoration-line-strong underline-offset-4" href={`mailto:${profile.primaryEmail}`}>
                  {profile.primaryEmail}
                </a>{" "}
                and I will reply there.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
