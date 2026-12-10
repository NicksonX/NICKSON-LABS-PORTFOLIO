import { Download } from "lucide-react";
import type { Metadata } from "next";

import { PrintButton } from "@/components/portfolio/print-button";
import { Resume } from "@/components/portfolio/resume";
import { ButtonLink } from "@/components/ui/button";
import { getSiteContent } from "@/lib/data/public";

export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getSiteContent();
  return {
    title: "Resume",
    description: `Resume of ${profile.name}: ${profile.title.split("|")[0]?.trim()}.`,
    alternates: { canonical: "/resume" },
  };
}

export default async function ResumePage() {
  const content = await getSiteContent();

  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-24 pt-12 sm:px-8 md:pt-16 print:p-0">
      <div className="no-print mx-auto mb-8 flex max-w-[820px] flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-label text-fg-3">Resume</p>
          <h1 className="mt-2 text-2xl font-medium text-fg">{content.profile.name}</h1>
        </div>
        <div className="flex gap-2">
          {content.cvUrl && (
            <ButtonLink href="/cv" variant="primary" size="md">
              <Download aria-hidden="true" strokeWidth={1.75} />
              Download CV
            </ButtonLink>
          )}
          <PrintButton />
        </div>
      </div>
      <Resume content={content} />
    </div>
  );
}
