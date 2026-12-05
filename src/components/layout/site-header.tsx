import Link from "next/link";

import { MobileDock } from "@/components/layout/mobile-dock";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLinks } from "@/components/layout/nav-links";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

/** Floating pill navigation, centred over the page, plus the phone dock. */
export function SiteHeader({ brand }: { brand: string }) {
  return (
    <>
      <header className="no-print pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
        <div className="nav-in pointer-events-auto relative isolate mx-auto flex h-14 w-full max-w-[1040px] items-center justify-between gap-4 rounded-full pl-5 pr-1.5 sm:h-[60px] sm:pl-6 lg:w-fit xl:gap-6">
          {/* The blur sits on its own layer: backdrop-filter on the pill itself
              would trap the fixed-position mobile menu inside the pill's box. */}
          <div
            aria-hidden="true"
            className="shadow-float absolute inset-0 -z-10 rounded-full border border-line bg-surface/75 backdrop-blur-xl"
          />
          <Link href="/" className="rounded-full" aria-label={`${brand}, home`}>
            <Logo brand={brand} />
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <NavLinks />
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <span className="hidden sm:block">
              <ButtonLink href="/#contact" size="md" shape="pill">
                Let&apos;s talk
              </ButtonLink>
            </span>
            <MobileNav />
          </div>
        </div>
      </header>
      <MobileDock />
    </>
  );
}
