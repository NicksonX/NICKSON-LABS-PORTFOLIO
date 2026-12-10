import type { Metadata } from "next";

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
    <div className="mx-auto max-w-[1200px] px-5 pb-24 pt-16 sm:px-8 md:pt-24">
      <header className="mb-14 max-w-2xl">
        <p className="rise font-mono text-label text-fg-3">Projects</p>
        <h1 className="rise mt-4 text-balance text-display-sm font-medium text-fg md:text-[3.5rem] md:leading-[1.05] md:tracking-[-0.025em]">
          Selected work
        </h1>
        <p className="rise mt-6 text-lg leading-8 text-fg-2">
          Four builds: three live sites and this portfolio. Short case studies, in three parts.
        </p>
      </header>
      {projects.length > 0 ? (
        <ProjectsBrowser projects={projects} />
      ) : (
        <p className="text-fg-2">Projects are being written up. Check back soon.</p>
      )}
    </div>
  );
}
