import { ArrowRight, FileText, Images, Plus, User } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { EmptyState, PageHeader, Panel } from "@/components/admin/ui";
import { ButtonLink } from "@/components/ui/button";
import type { DashboardStats } from "@/lib/data/admin";
import { cn, formatDateTime } from "@/lib/utils";
import type { ActivityEntry, ContactMessage } from "@/types/content";

function Stat({ label, value, detail, href, children }: { label: string; value: number; detail?: ReactNode; href: string; children?: ReactNode }) {
  return (
    <Link
      href={href}
      className="group plate flex flex-col justify-between gap-6 rounded-card border border-line p-5 transition-colors duration-200 ease-soft hover:border-line-strong"
    >
      <span className="flex items-center justify-between text-sm text-fg-2">
        {label}
        <ArrowRight className="size-4 text-steel transition-transform duration-200 ease-soft group-hover:translate-x-0.5 group-hover:text-fg-2" strokeWidth={1.5} />
      </span>
      <span>
        <span className="text-silver block text-[2rem] font-medium leading-none tabular-nums">{value}</span>
        {detail && <span className="mt-2 block text-label text-fg-3">{detail}</span>}
        {children ?? <span className="mt-3 block h-1" aria-hidden="true" />}
      </span>
    </Link>
  );
}

export function Overview({
  stats,
  activity,
  messages,
  error,
  passwordUpdated,
}: {
  stats: DashboardStats;
  activity: ActivityEntry[];
  messages: ContactMessage[];
  error: string | null;
  passwordUpdated?: boolean;
}) {
  const publishedShare = stats.projectsTotal ? Math.round((stats.projectsPublished / stats.projectsTotal) * 100) : 0;
  const today = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date());

  return (
    <>
      <PageHeader
        eyebrow={today}
        title="Overview"
        description="What is live on the site, what is waiting, and who wrote in."
        actions={
          <ButtonLink href="/admin/projects/new" size="md">
            <Plus />
            New project
          </ButtonLink>
        }
      />

      {passwordUpdated && (
        <p role="status" className="mb-6 rounded-control border border-line-strong bg-raised px-4 py-3 text-sm text-fg">
          Your password was updated.
        </p>
      )}
      {error && (
        <p role="alert" className="mb-6 rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-[#ffb3b5]">
          The dashboard could not load its figures ({error}). Check that the database migrations have been applied.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Projects"
          value={stats.projectsTotal}
          href="/admin/projects"
          detail={`${stats.projectsPublished} published · ${stats.projectsDraft} draft${stats.projectsDraft === 1 ? "" : "s"}`}
        >
          <span className="mt-3 flex h-1 overflow-hidden rounded-full bg-raised-2" aria-hidden="true">
            <span className="h-full bg-silver" style={{ width: `${publishedShare}%` }} />
          </span>
        </Stat>
        <Stat
          label="Messages"
          value={stats.messagesTotal}
          href="/admin/messages"
          detail={stats.messagesUnread ? `${stats.messagesUnread} unread` : "All read"}
        />
        <Stat label="Services" value={stats.servicesTotal} href="/admin/services" detail="Listed on the home page" />
        <Stat label="Skills" value={stats.skillsTotal} href="/admin/skills" detail="Across four categories" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel
          title="Recent messages"
          actions={
            <Link href="/admin/messages" className="text-label text-fg-2 hover:text-fg">
              All messages
            </Link>
          }
        >
          {messages.length === 0 ? (
            <p className="text-sm text-fg-3">No messages yet. They appear here when someone uses the contact form.</p>
          ) : (
            <ul className="-my-2 divide-y divide-line">
              {messages.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/messages/${m.id}`} className="group flex items-start gap-3 py-3">
                    <span className={cn("mt-2 size-1.5 shrink-0 rounded-full", m.status === "unread" ? "bg-accent" : "bg-transparent")} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className={cn("truncate text-sm", m.status === "unread" ? "text-fg" : "text-fg-2")}>{m.name}</span>
                        <span className="shrink-0 font-mono text-[11px] text-fg-3">{formatDateTime(m.createdAt)}</span>
                      </span>
                      <span className="block truncate text-sm text-fg-3 group-hover:text-fg-2">{m.subject}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent activity">
          {activity.length === 0 ? (
            <p className="text-sm text-fg-3">Changes you make in the CMS are listed here.</p>
          ) : (
            <ol className="relative flex flex-col gap-4 before:absolute before:bottom-1 before:left-[3px] before:top-1 before:w-px before:bg-line">
              {activity.map((a) => (
                <li key={a.id} className="relative flex gap-4 pl-0">
                  <span className="relative z-10 mt-1.5 size-[7px] shrink-0 rounded-full border border-silver/60 bg-surface" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block text-sm text-fg-2">{a.summary}</span>
                    <span className="block font-mono text-[11px] text-fg-3">{formatDateTime(a.createdAt)}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>

      <Panel title="Quick actions" className="mt-6">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { href: "/admin/projects/new", label: "Add a project", icon: Plus },
            { href: "/admin/media", label: "Upload images", icon: Images },
            { href: "/admin/profile", label: "Update profile and photo", icon: User },
            { href: "/admin/documents", label: "Replace the CV", icon: FileText },
          ].map((q) => (
            <Link
              key={q.href}
              href={q.href}
              className="group flex h-12 items-center gap-3 rounded-control border border-line bg-raised px-4 text-sm text-fg-2 transition-colors duration-150 ease-soft hover:border-line-strong hover:text-fg"
            >
              <q.icon className="size-4 text-steel group-hover:text-fg-2" strokeWidth={1.5} aria-hidden="true" />
              {q.label}
            </Link>
          ))}
        </div>
      </Panel>

      {stats.projectsTotal === 0 && !error && (
        <div className="mt-6">
          <EmptyState title="No projects yet" action={<ButtonLink href="/admin/projects/new" size="sm">Add the first one</ButtonLink>}>
            Projects you publish appear on the home page and get their own case-study page.
          </EmptyState>
        </div>
      )}
    </>
  );
}
