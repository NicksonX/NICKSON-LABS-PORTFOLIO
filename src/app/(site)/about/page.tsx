import type { Metadata } from "next";

import { PageHero } from "@/components/portfolio/page-hero";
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
      <PageHero
        eyebrow="About"
        title={content.profile.name}
        meta={
          <p className="font-mono text-eyebrow uppercase text-fg-2">
            {splitTitle(content.profile.title)[0]} · {content.profile.brandName}
          </p>
        }
        lead={content.profile.intro}
      />
      <AboutSection profile={content.profile} />
      <BackgroundSection
        profile={content.profile}
        experiences={content.experiences}
        education={content.education}
        cvUrl={content.cvUrl}
      />
      <SkillsSection skills={content.skills} />
    </>
  );
}
