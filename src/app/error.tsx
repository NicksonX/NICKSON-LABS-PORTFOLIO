"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-[1200px] flex-col justify-center px-5 py-24 sm:px-8">
      <p className="font-mono text-label text-fg-3">Error{error.digest ? ` · ${error.digest}` : ""}</p>
      <h1 className="mt-4 max-w-xl text-display-sm font-medium text-fg">Something broke while loading this page</h1>
      <p className="mt-4 max-w-md text-[17px] leading-7 text-fg-2">Try again. If it keeps happening, the problem is on my side.</p>
      <div className="mt-10">
        <Button size="lg" onClick={() => reset()}>
          Try again
        </Button>
      </div>
    </main>
  );
}
