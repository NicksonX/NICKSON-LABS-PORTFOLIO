import type { ReactNode } from "react";

import { PointerLight } from "@/components/layout/pointer-light";
import { RevealObserver } from "@/components/layout/reveal-observer";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getSiteContent } from "@/lib/data/public";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { profile, settings } = await getSiteContent();

  return (
    <div id="top" className="overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:text-accent-ink"
      >
        Skip to content
      </a>
      <div className="scroll-progress no-print" aria-hidden="true" />
      <SiteHeader brand={profile.brandName} />
      <main id="main">{children}</main>
      <SiteFooter profile={profile} settings={settings} />
      <RevealObserver />
      <PointerLight />
    </div>
  );
}
