import type { Metadata } from "next";

import { AboutSection } from "@/components/portfolio/about-section";
import { BackgroundSection } from "@/components/portfolio/background-section";
import { ContactSection } from "@/components/portfolio/contact-section";
import { Hero } from "@/components/portfolio/hero";
import { ProcessSection } from "@/components/portfolio/process-section";
import { ProjectsSection } from "@/components/portfolio/projects-section";
import { ServicesSection } from "@/components/portfolio/services-section";
import { SkillsSection } from "@/components/portfolio/skills-section";
import { TestimonialsSection } from "@/components/portfolio/testimonials-section";
import { getSiteUrl } from "@/lib/env";
import { getSiteContent } from "@/lib/data/public";
import { safeHref, splitTitle } from "@/lib/utils";

// Static, refreshed on demand when content changes in the CMS (revalidatePath),
// and at most every 10 minutes as a safety net.
export const revalidate = 600;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const content = await getSiteContent();
  const { profile, settings } = content;
  const siteUrl = getSiteUrl();
  const githubUrl = settings.socialLinks.map((l) => safeHref(l.url)).find((u) => u && /github\.com/i.test(u)) ?? null;

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: splitTitle(profile.title)[0],
    email: `mailto:${profile.primaryEmail}`,
    worksFor: { "@type": "Organization", name: profile.brandName },
    knowsAbout: content.skills.map((s) => s.name),
    sameAs: settings.socialLinks.map((l) => l.url),
    ...(siteUrl ? { url: siteUrl } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify output with "<" escaped cannot break out of the script tag
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero profile={profile} cvUrl={content.cvUrl} projects={content.projects} />
      <AboutSection profile={profile} />
      <ServicesSection services={content.services} />
      <ProcessSection steps={profile.processSteps} />
      <ProjectsSection projects={content.projects} githubUrl={githubUrl} />
      <BackgroundSection
        profile={profile}
        experiences={content.experiences}
        education={content.education}
        cvUrl={content.cvUrl}
      />
      <SkillsSection skills={content.skills} />
      {settings.showTestimonials && <TestimonialsSection testimonials={content.testimonials} />}
      <ContactSection profile={profile} settings={settings} />
    </>
  );
}
