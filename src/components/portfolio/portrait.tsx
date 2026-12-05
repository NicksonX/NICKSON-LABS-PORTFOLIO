import { SmartImage } from "@/components/ui/smart-image";
import { cn, splitTitle } from "@/lib/utils";
import type { Profile } from "@/types/content";

/**
 * The portrait in a machined bezel on a graphite card, with a name card
 * overlapping its lower edge. The image is replaceable from the CMS.
 */
export function Portrait({ profile, className, priority = false }: { profile: Profile; className?: string; priority?: boolean }) {
  const role = splitTitle(profile.title)[0] ?? profile.title;
  const src = profile.photoUrl || "/images/profile.jpg";

  return (
    <figure
      className={cn(
        "group scene grain relative overflow-hidden rounded-[28px] border border-line px-8 pb-10 pt-10 sm:rounded-shell sm:px-12 sm:pt-12",
        className,
      )}
    >
      <div aria-hidden="true" className="grid-paper pointer-events-none absolute inset-0 opacity-70" />
      <div className="relative mx-auto w-full max-w-[340px]">
        <div className="bezel relative aspect-[4/5] rounded-[22px] p-[7px] transition-transform duration-700 ease-glide group-hover:-translate-y-1.5 group-hover:-rotate-1 motion-reduce:transition-none">
          <div className="relative h-full w-full overflow-hidden rounded-[16px] border border-line-strong bg-raised">
            <SmartImage
              src={src}
              alt={profile.photoAlt || `Portrait of ${profile.name}`}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 340px, 80vw"
              className="object-cover object-[50%_30%] transition-transform duration-[1200ms] ease-glide group-hover:scale-[1.04] motion-reduce:transition-none"
            />
            <div aria-hidden="true" className="absolute inset-0 rounded-[16px] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]" />
          </div>
        </div>

        <figcaption className="shadow-float relative z-10 mx-auto -mt-9 w-[86%] rounded-[18px] border border-line-strong bg-raised/90 px-5 py-4 text-center backdrop-blur-md">
          <span className="block text-lg font-medium tracking-[-0.01em] text-fg">{profile.name}</span>
          <span className="mt-1 block font-mono text-eyebrow uppercase text-fg-3">
            {role} · {profile.brandName}
          </span>
        </figcaption>
      </div>
    </figure>
  );
}
