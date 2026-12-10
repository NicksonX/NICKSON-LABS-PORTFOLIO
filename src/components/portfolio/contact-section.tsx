import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { ReactNode } from "react";

import { Section } from "@/components/portfolio/section";
import { SocialIcon, WhatsAppIcon } from "@/components/ui/brand-icons";
import { telHref, whatsappHref } from "@/lib/contact-links";
import { safeHref } from "@/lib/utils";
import type { Profile, SiteSettings } from "@/types/content";

/** A big channel card. Links to #talk open the chat modal. */
function Channel({ href, icon, title, detail, external }: { href: string; icon: ReactNode; title: string; detail: string; external?: boolean }) {
  return (
    <li>
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="group relative flex h-full flex-col justify-between gap-10 overflow-hidden rounded-[24px] border border-line-strong bg-[linear-gradient(160deg,var(--color-raised)_0%,var(--color-charcoal)_100%)] p-6 transition-[border-color,transform] duration-500 ease-soft hover:-translate-y-1 hover:border-white/30 md:p-7"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/35 to-transparent" />
        <div className="flex items-start justify-between">
          <span className="flex size-14 items-center justify-center rounded-2xl border border-line-strong bg-[linear-gradient(180deg,var(--color-raised-2),var(--color-surface))] text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] transition-colors duration-300 group-hover:bg-[linear-gradient(180deg,#f5f5f5,#b5b5b5)] group-hover:text-[#0a0a0a]">
            {icon}
          </span>
          <ArrowUpRight className="size-5 text-fg-3 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <div>
          <p className="font-display text-[2.2rem] uppercase leading-none text-fg">{title}</p>
          <p className="mt-2 text-[14px] text-fg-3">{detail}</p>
        </div>
      </a>
    </li>
  );
}

export function ContactSection({ profile, settings }: { profile: Profile; settings: SiteSettings }) {
  const emails = [profile.primaryEmail, profile.secondaryEmail].filter((e): e is string => Boolean(e));
  const socials = settings.socialLinks
    .map((l) => ({ ...l, href: safeHref(l.url) }))
    .filter((l): l is typeof l & { href: string } => Boolean(l.href));
  const tel = telHref(profile.phone);
  const wa = whatsappHref(profile.phone);

  return (
    <Section id="contact" labelledBy="contact-title">
      <p className="mb-6 flex items-center gap-3 font-mono text-label text-fg-3">
        <span aria-hidden="true" className="h-px w-8 bg-linear-to-r from-white to-white/10" />
        Contact
      </p>
      <h2 id="contact-title" className="font-display text-[22vw] uppercase leading-[0.82] md:text-[13vw] xl:text-[11.5rem]" data-reveal>
        <a href="#talk" className="chrome glint inline-block transition-opacity hover:opacity-90" data-text="Let's talk">
          Let&apos;s talk
        </a>
      </h2>
      <p className="mb-12 mt-6 max-w-xl text-[17px] leading-7 text-fg-2 md:mb-16" data-reveal>
        A new product, a rebuild, or a full-time role. Pick whatever is easiest for you.
      </p>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 md:gap-4" data-stagger>
        <Channel href="#talk" icon={<MessageCircle className="size-6" strokeWidth={1.6} />} title="Chat here" detail="Leave your name and message me right on this site." />
        {tel && <Channel href={tel} icon={<Phone className="size-6" strokeWidth={1.6} />} title="Call me" detail={profile.phone ?? ""} />}
        {wa && <Channel href={wa} external icon={<WhatsAppIcon className="size-6" />} title="WhatsApp" detail="Send me a message on WhatsApp." />}
        {!tel && <Channel href={`mailto:${profile.primaryEmail}`} icon={<Mail className="size-6" strokeWidth={1.6} />} title="Email" detail={profile.primaryEmail} />}
      </ul>

      <div className="mt-12 flex flex-col gap-6 border-t border-line pt-8 md:flex-row md:items-center md:justify-between" data-reveal>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8">
          {emails.map((address) => (
            <a key={address} href={`mailto:${address}`} className="group inline-flex items-center gap-2.5 font-mono text-[14px] text-fg-2 hover:text-fg">
              <Mail className="size-4 text-fg-3 group-hover:text-fg" strokeWidth={1.5} aria-hidden="true" />
              {address}
            </a>
          ))}
          {profile.location && (
            <p className="inline-flex items-center gap-2.5 text-[14px] text-fg-3">
              <MapPin className="size-4" strokeWidth={1.5} aria-hidden="true" />
              {profile.location}
            </p>
          )}
        </div>
        {socials.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {socials.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-sm text-fg-2 transition-colors duration-150 ease-soft hover:border-white/30 hover:text-fg"
                >
                  <SocialIcon label={link.label} url={link.href} className="size-4" />
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}
