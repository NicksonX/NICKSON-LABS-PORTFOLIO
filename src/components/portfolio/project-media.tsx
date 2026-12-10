import { SmartImage } from "@/components/ui/smart-image";
import { cn, displayHost } from "@/lib/utils";
import type { Project } from "@/types/content";

/**
 * A project's thumbnail, or a cover plate when no screenshot has been
 * uploaded yet: the project's initials engraved large, with a title block of
 * category, status and address, like the corner of a technical drawing.
 */
export function ProjectMedia({
  project,
  sizes,
  priority = false,
  className,
  large = false,
}: {
  project: Project;
  sizes: string;
  priority?: boolean;
  className?: string;
  large?: boolean;
}) {
  return (
    <div
      className={cn(
        "sheen sheen-hover relative aspect-[16/10] overflow-hidden rounded-card border border-line bg-surface transition-colors duration-300 ease-soft group-hover:border-silver/40",
        className,
      )}
    >
      <div className="absolute inset-0" data-reveal="media">
        {project.thumbnailUrl ? (
          <SmartImage
            src={project.thumbnailUrl}
            alt={project.thumbnailAlt || `${project.title} screenshot`}
            fill
            priority={priority}
            sizes={sizes}
            className="object-cover object-top transition-transform duration-700 ease-soft group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        ) : (
          <ProjectCover project={project} large={large} />
        )}
      </div>
    </div>
  );
}

function initials(title: string): string {
  const words = title
    .replace(/[^A-Za-z0-9\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
  return words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function ProjectCover({ project, large }: { project: Project; large: boolean }) {
  const host = displayHost(project.liveUrl);
  return (
    <div className="plate absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Engraved initials, cropped by the frame */}
      <span
        className={cn(
          "absolute -bottom-[0.18em] -right-[0.04em] select-none font-medium leading-none tracking-[-0.04em] text-transparent transition-transform duration-700 ease-soft group-hover:-translate-x-2 motion-reduce:transition-none",
          large ? "text-[clamp(10rem,22vw,20rem)]" : "text-[clamp(8rem,16vw,14rem)]",
        )}
        style={{ WebkitTextStroke: "1px rgb(192 192 192 / 0.3)" }}
      >
        {initials(project.title)}
      </span>

      {/* Title block */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-5 font-mono text-label text-fg-3 md:p-6">
        <span>{project.category ?? "Project"}</span>
        <span className="text-fg-2">{project.buildStatus === "in_progress" ? "In progress" : "Shipped"}</span>
      </div>
      <div className="absolute bottom-0 left-0 flex items-center gap-3 p-5 md:p-6">
        <span className="h-px w-8 bg-accent" />
        <span className="font-mono text-label text-fg-2">{host || "In development"}</span>
      </div>
    </div>
  );
}
