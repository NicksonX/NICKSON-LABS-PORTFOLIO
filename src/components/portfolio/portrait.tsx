import type { CSSProperties } from "react";

import { SmartImage } from "@/components/ui/smart-image";
import { cn, splitTitle } from "@/lib/utils";
import type { Profile } from "@/types/content";

/**
 * The portrait in a machined silver bezel with corner ticks and a spec plate
 * underneath. A band of light crosses the frame once when the page loads.
 * The image is replaceable from the CMS.
 */
export function Portrait({ profile, className, priority = false }: { profile: Profile; className?: string; priority?: boolean }) {
  const role = splitTitle(profile.title)[0] ?? profile.title;
  const src = profile.photoUrl || "/images/profile.jpg";

  return (
    <figure className={cn("w-full", className)}>
      <div className="ticks">
        <div className="bezel frame-in sheen relative aspect-[4/5] rounded-card p-[7px]">
          <div className="relative h-full w-full overflow-hidden rounded-[9px] border border-black/60 bg-raised">
            <SmartImage
              src={src}
              alt={profile.photoAlt || `Portrait of ${profile.name}`}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 400px, (min-width: 640px) 60vw, 90vw"
              className="object-cover object-[50%_30%]"
            />
            <div aria-hidden="true" className="absolute inset-0 rounded-[9px] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]" />
          </div>
        </div>
      </div>
      <figcaption style={{ "--i": 5 } as CSSProperties} className="rise plate mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-control border border-line px-4 py-3 font-mono text-label">
        <span className="text-fg-3">Name</span>
        <span className="text-fg-2">
          {profile.name}, {profile.brandName}
        </span>
        <span className="text-fg-3">Role</span>
        <span className="text-fg-2">{role}</span>
        {profile.location && (
          <>
            <span className="text-fg-3">Based</span>
            <span className="text-fg-2">{profile.location}</span>
          </>
        )}
      </figcaption>
    </figure>
  );
}
