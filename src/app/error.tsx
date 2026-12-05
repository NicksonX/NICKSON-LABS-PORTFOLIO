"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-[1240px] flex-col justify-center px-5 py-32 sm:px-8 lg:px-12">
      <p className="font-mono text-eyebrow uppercase text-fg-3">Error{error.digest ? ` · ${error.digest}` : ""}</p>
      <h1 className="mt-6 max-w-[16ch] text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.03em] text-fg sm:text-[3.25rem]">
        Something broke while loading this page
      </h1>
      <p className="mt-6 max-w-md text-[17px] leading-7 text-fg-2">Try again. If it keeps happening, the problem is on my side.</p>
      <div className="mt-10">
        <Button size="lg" shape="pill" onClick={() => reset()}>
          Try again
        </Button>
      </div>
    </main>
  );
}
