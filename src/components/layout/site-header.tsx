import Link from "next/link";

import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLinks } from "@/components/layout/nav-links";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export function SiteHeader({ brand }: { brand: string }) {
  return (
    <header className="no-print sticky top-0 z-50 isolate border-b border-line">
      {/* The blur sits on its own layer: backdrop-filter on the header itself would
          trap the fixed-position mobile menu inside the header's box. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-bg/70 backdrop-blur-xl" />
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="rounded-[4px]" aria-label={`${brand}, home`}>
          <Logo brand={brand} />
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <NavLinks />
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <ButtonLink href="/#talk" size="sm" className="rounded-full px-4">
            Let&apos;s talk
          </ButtonLink>
          {/* Phones use the bottom tab bar; the menu only fills the tablet gap */}
          <div className="hidden md:block lg:hidden">
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  );
}
