import { ArrowUpRight, GitCommitHorizontal } from "lucide-react";

import { ExplodedStack, type StackLayer } from "@/components/portfolio/exploded-stack";
import { Section, SectionHeading } from "@/components/portfolio/section";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { getGitHubActivity, timeAgo } from "@/lib/github";

/* -------------------------------------------------------------------------- */
/* Inside BUYBIZ: exploded view of the layers                                   */
/* -------------------------------------------------------------------------- */

const BUYBIZ_LAYERS: StackLayer[] = [
  { name: "Storefront", detail: "Next.js app router, naira pricing, live stock" },
  { name: "Accounts & checkout", detail: "Auth, server actions, wallet-first checkout" },
  { name: "Wallet ledger", detail: "Append-only Postgres ledger, every naira traceable" },
  { name: "Payments & allocation", detail: "Paystack verified on the server, auto refunds" },
];

export function InsideSection() {
  return (
    <section id="inside" aria-labelledby="inside-title" className="border-t border-line bg-bg">
      <div className="mx-auto max-w-[1240px] px-5 pt-20 sm:px-8 md:pt-28">
        <SectionHeading
          id="inside-title"
          eyebrow="Under the hood"
          title="What's inside BUYBIZ."
          lead="The part clients never see, and the part that keeps their money safe. Scroll to take it apart."
          className="mb-0 md:mb-0"
        />
      </div>
      <ExplodedStack layers={BUYBIZ_LAYERS} />
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* GitHub: what I pushed recently, pulled live                                  */
/* -------------------------------------------------------------------------- */

export async function GitHubSection() {
  const activity = await getGitHubActivity();
  if (!activity || activity.repos.length === 0) return null;

  return (
    <Section id="github" labelledBy="github-title" tone="charcoal">
      <SectionHeading
        id="github-title"
        eyebrow="Shipping log"
        title="Latest from my GitHub."
        lead="Pulled live from GitHub every hour. The newest commits, as they landed."
        action={
          <a
            href={activity.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-sm text-fg hover:border-fg-3"
          >
            <GitHubIcon className="size-4" />
            {activity.publicRepos} public repos
            <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          </a>
        }
      />

      <ol className="grid gap-3 md:grid-cols-2" data-stagger>
        {activity.repos.map((repo) => (
          <li key={repo.url} className="group relative flex flex-col gap-3 rounded-card border border-line bg-bg p-5 transition-colors duration-200 hover:border-line-strong md:p-6">
            <div className="flex items-center justify-between gap-3">
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate font-mono text-[15px] text-fg after:absolute after:inset-0 hover:text-accent"
              >
                {repo.name}
              </a>
              <span className="flex shrink-0 items-center gap-1.5 text-label text-fg-3">
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent/50 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-accent" />
                </span>
                {timeAgo(repo.lastCommit?.date ?? repo.pushedAt)}
              </span>
            </div>
            {repo.lastCommit && (
              <p className="flex gap-2.5 text-sm leading-6 text-fg-2">
                <GitCommitHorizontal className="mt-1 size-4 shrink-0 text-fg-3" strokeWidth={1.5} aria-hidden="true" />
                <span className="line-clamp-2">{repo.lastCommit.message}</span>
              </p>
            )}
            {repo.language && <p className="mt-auto font-mono text-[12px] text-fg-3">{repo.language}</p>}
          </li>
        ))}
      </ol>
    </Section>
  );
}
