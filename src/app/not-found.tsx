import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[1200px] flex-col px-5 py-8 sm:px-8">
      <Link href="/" aria-label="Home" className="w-fit rounded-[4px]">
        <Logo />
      </Link>
      <div className="flex flex-1 flex-col justify-center py-24">
        <p className="font-mono text-label text-fg-3">404</p>
        <h1 className="mt-4 max-w-xl text-display-sm font-medium text-fg">This page is not on the bench</h1>
        <p className="mt-4 max-w-md text-[17px] leading-7 text-fg-2">
          The link may be old, or the project may have been moved back to drafts.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className={buttonClasses("primary", "lg")}>
            Back to the homepage
          </Link>
          <Link href="/projects" className={buttonClasses("secondary", "lg")}>
            See projects
          </Link>
        </div>
      </div>
    </main>
  );
}
