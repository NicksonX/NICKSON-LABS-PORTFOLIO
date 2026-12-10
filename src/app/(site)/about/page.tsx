import type { Metadata } from "next";

import { AboutSection } from "@/components/portfolio/about-section";
import { BackgroundSection } from "@/components/portfolio/background-section";
import { SkillsSection } from "@/components/portfolio/skills-section";
import { getSiteContent } from "@/lib/data/public";
import { splitTitle } from "@/lib/utils";

export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getSiteContent();
  return {
    title: "About",
    description: profile.intro,
    alternates: { canonical: "/about" },
  };
}

export default async function AboutPage() {
  const content = await getSiteContent();
  return (
    <>
      <div className="mx-auto max-w-[1200px] px-5 pt-16 sm:px-8 md:pt-24">
        <p className="rise font-mono text-label text-fg-3">About</p>
        <h1 className="rise mt-4 max-w-3xl text-balance text-display-sm font-medium text-fg md:text-[3.5rem] md:leading-[1.05] md:tracking-[-0.025em]">
          {content.profile.name}
        </h1>
        <p className="rise mt-4 font-mono text-label text-fg-2">
          {splitTitle(content.profile.title)[0]} · {content.profile.brandName}
        </p>
        <p className="rise mt-6 max-w-2xl text-lg leading-8 text-fg-2">{content.profile.intro}</p>
      </div>
      <AboutSection profile={content.profile} />
      <SkillsSection skills={content.skills} />
      <BackgroundSection
        profile={content.profile}
        experiences={content.experiences}
        education={content.education}
        cvUrl={content.cvUrl}
      />
    </>
  );
}
