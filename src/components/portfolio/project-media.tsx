import { BrowserWindow } from "@/components/portfolio/browser-window";
import { SmartImage } from "@/components/ui/smart-image";
import { cn, displayHost } from "@/lib/utils";
import type { Project } from "@/types/content";

/**
 * A project's screenshot in a browser window, or a cover plate when no
 * screenshot has been uploaded yet: the project's initials engraved large,
 * with a title block of category, status and address.
 */
export function ProjectMedia({
  project,
  sizes,
  priority = false,
  className,
  large = false,
  chrome = true,
}: {
  project: Project;
  sizes: string;
  priority?: boolean;
  className?: string;
  large?: boolean;
  /** Draw the browser frame around the image */
  chrome?: boolean;
}) {
  const image = (
    <div className="absolute inset-0" data-reveal="media">
      {project.thumbnailUrl ? (
        <SmartImage
          src={project.thumbnailUrl}
          alt={project.thumbnailAlt || `${project.title} screenshot`}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover object-top transition-transform duration-[1200ms] ease-glide group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      ) : (
        <ProjectCover project={project} large={large} />
      )}
    </div>
  );

  if (!chrome) {
    return <div className={cn("relative aspect-[16/10] overflow-hidden bg-surface", className)}>{image}</div>;
  }

  return (
    <BrowserWindow
      host={displayHost(project.liveUrl)}
      className={cn("transition-[border-color,transform] duration-500 ease-glide group-hover:border-silver/40", className)}
    >
      {image}
    </BrowserWindow>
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
      <div className="grid-paper absolute inset-0 opacity-60" />
      {/* Engraved initials, cropped by the frame */}
      <span
        className={cn(
          "engraved absolute -bottom-[0.18em] -right-[0.04em] select-none font-semibold leading-none tracking-[-0.05em] transition-transform duration-[1200ms] ease-glide group-hover:-translate-x-3 motion-reduce:transition-none",
          large ? "text-[clamp(10rem,22vw,20rem)]" : "text-[clamp(8rem,16vw,13rem)]",
        )}
      >
        {initials(project.title)}
      </span>

      {/* Title block */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-5 font-mono text-eyebrow uppercase text-fg-3 md:p-6">
        <span>{project.category ?? "Project"}</span>
        {project.buildStatus === "in_progress" && <span className="text-fg-2">In progress</span>}
      </div>
      <div className="absolute bottom-0 left-0 flex items-center gap-3 p-5 md:p-6">
        <span className="h-px w-8 bg-accent" />
        <span className="font-mono text-eyebrow uppercase text-fg-2">{host || "No public URL yet"}</span>
      </div>
    </div>
  );
}
