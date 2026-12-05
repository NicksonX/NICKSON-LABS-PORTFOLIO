import Link from "next/link";

import { Eyebrow, RiseWords } from "@/components/portfolio/section";
import { buttonClasses } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh p-2 sm:p-2.5">
      <div className="shell-in scene grain relative flex flex-1 flex-col overflow-hidden rounded-[28px] border border-line sm:rounded-shell">
        <div aria-hidden="true" className="grid-paper pointer-events-none absolute inset-0" />
        <div className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col px-5 py-8 sm:px-8 lg:px-12">
          <Link href="/" aria-label="Home" className="w-fit rounded-full">
            <Logo />
          </Link>
          <div className="flex flex-1 flex-col justify-center py-24">
            <Eyebrow>404</Eyebrow>
            <h1 className="mt-6 max-w-[14ch] pb-1 text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.035em] text-balance sm:text-[4rem] xl:text-hero">
              <RiseWords text="This page is not on the bench" />
            </h1>
            <p className="mt-6 max-w-md text-[17px] leading-7 text-fg-2 md:text-lg md:leading-8">
              The link may be old, or the project may have been moved back to drafts.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/" className={buttonClasses("primary", "lg", undefined, "pill")}>
                Back to the homepage
              </Link>
              <Link href="/projects" className={buttonClasses("glass", "lg", undefined, "pill")}>
                See projects
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
