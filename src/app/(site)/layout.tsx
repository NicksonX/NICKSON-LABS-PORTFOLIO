import type { ReactNode } from "react";

import { TalkModal } from "@/components/chat/talk-modal";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { RevealObserver } from "@/components/layout/reveal-observer";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getSiteContent } from "@/lib/data/public";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { profile, settings } = await getSiteContent();

  return (
    <div id="top">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-control focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:text-accent-ink"
      >
        Skip to content
      </a>
      <div className="scroll-progress no-print" aria-hidden="true" />
      <SiteHeader brand={profile.brandName} />
      <main id="main">{children}</main>
      <SiteFooter profile={profile} settings={settings} />
      <MobileTabBar initial={(profile.name.trim()[0] ?? "N").toUpperCase()} />
      <RevealObserver />
      <TalkModal owner={profile.name} phone={profile.phone} email={profile.primaryEmail} />
    </div>
  );
}
