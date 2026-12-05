import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProjectDetail } from "@/components/portfolio/project-detail";
import { getPublishedProjectBySlug, getPublishedSlugs, getSiteContent } from "@/lib/data/public";

export const revalidate = 600;
// Projects published after the build render on first request, then are cached.
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await getPublishedSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) return { title: "Project not found", robots: { index: false } };

  const image = project.thumbnailUrl ?? project.images[0]?.imageUrl ?? `/api/og?project=${encodeURIComponent(project.slug)}`;
  return {
    title: project.title,
    description: project.shortDescription,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      title: project.title,
      description: project.shortDescription,
      images: [{ url: image, alt: project.thumbnailAlt ?? project.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.shortDescription,
      images: [image],
    },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, { projects }] = await Promise.all([getPublishedProjectBySlug(slug), getSiteContent()]);
  if (!project) notFound();

  const index = projects.findIndex((p) => p.slug === project.slug);
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;

  return <ProjectDetail project={project} next={next} />;
}
