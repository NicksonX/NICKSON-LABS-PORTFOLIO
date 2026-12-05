import type { Metadata } from "next";

import { PageHero } from "@/components/portfolio/page-hero";
import { CONTAINER } from "@/components/portfolio/section";
import { cn } from "@/lib/utils";
import { ProjectsBrowser } from "@/components/portfolio/projects-browser";
import { getSiteContent } from "@/lib/data/public";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "Projects",
  description: "Case studies: two live business sites and this portfolio, with the decisions and the limits of each build.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const { projects } = await getSiteContent();

  return (
    <>
      <PageHero
        eyebrow="Projects"
        title="Selected work"
        lead="Four builds: three live sites and this portfolio. Open one for the brief, the decisions, and what it does not do yet."
      />
      <div className={cn(CONTAINER, "pb-24 pt-16 md:pb-32 md:pt-20")}>
        {projects.length > 0 ? (
          <ProjectsBrowser projects={projects} />
        ) : (
          <p className="text-fg-2">Projects are being written up. Check back soon.</p>
        )}
      </div>
    </>
  );
}
