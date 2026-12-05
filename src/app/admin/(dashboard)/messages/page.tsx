import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState, PageHeader } from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";
import { controlClasses } from "@/components/ui/field";
import { MESSAGES_PAGE_SIZE, listMessages } from "@/lib/data/admin";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Messages" };

const VIEWS = [
  { value: "inbox", label: "Inbox" },
  { value: "unread", label: "Unread" },
  { value: "archived", label: "Archived" },
];

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; q?: string; page?: string; deleted?: string }>;
}) {
  const sp = await searchParams;
  const view = VIEWS.some((v) => v.value === sp.view) ? (sp.view as string) : "inbox";
  const q = sp.q?.slice(0, 80) ?? "";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const { messages, total } = await listMessages({ view, q, page });
  const pages = Math.max(1, Math.ceil(total / MESSAGES_PAGE_SIZE));

  const href = (patch: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    const merged = { view, q, page, ...patch };
    if (merged.view && merged.view !== "inbox") params.set("view", String(merged.view));
    if (merged.q) params.set("q", String(merged.q));
    if (merged.page && Number(merged.page) > 1) params.set("page", String(merged.page));
    const qs = params.toString();
    return `/admin/messages${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <PageHeader title="Messages" description="Everything sent through the contact form, stored in your database." />
      {sp.deleted && (
        <p role="status" className="mb-6 rounded-control border border-line-strong bg-raised px-4 py-3 text-sm text-fg">
          Message deleted.
        </p>
      )}

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Message views" className="flex gap-1 rounded-control border border-line bg-surface p-1">
          {VIEWS.map((v) => (
            <Link
              key={v.value}
              href={href({ view: v.value, page: 1 })}
              aria-current={view === v.value ? "page" : undefined}
              className={cn(
                "rounded-[6px] px-3 py-1.5 text-sm transition-colors duration-150 ease-soft",
                view === v.value ? "bg-raised-2 text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]" : "text-fg-2 hover:text-fg",
              )}
            >
              {v.label}
            </Link>
          ))}
        </nav>
        <form method="get" className="flex gap-2">
          {view !== "inbox" && <input type="hidden" name="view" value={view} />}
          <label className="relative">
            <span className="sr-only">Search messages</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-steel" strokeWidth={1.5} aria-hidden="true" />
            <input name="q" defaultValue={q} placeholder="Search" className={cn(controlClasses, "h-10 w-64 pl-9 text-sm")} />
          </label>
          <button type="submit" className={buttonClasses("secondary", "md", "h-10")}>
            Search
          </button>
        </form>
      </div>

      {messages.length === 0 ? (
        <EmptyState title={q ? "No messages match" : view === "archived" ? "Nothing archived" : "No messages yet"}>
          {q ? "Try a different search." : "Messages sent through the contact form appear here."}
        </EmptyState>
      ) : (
        <ul className="overflow-hidden rounded-card border border-line bg-surface">
          {messages.map((m) => (
            <li key={m.id} className="border-b border-line last:border-b-0">
              <Link href={`/admin/messages/${m.id}`} className="group flex items-start gap-4 px-4 py-4 transition-colors duration-150 ease-soft hover:bg-raised/60">
                <span className={cn("mt-2 size-2 shrink-0 rounded-full", m.status === "unread" ? "bg-accent" : "bg-transparent")} aria-label={m.status === "unread" ? "Unread" : undefined} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-4">
                    <span className={cn("truncate text-sm", m.status === "unread" ? "font-medium text-fg" : "text-fg-2")}>
                      {m.name} <span className="font-normal text-fg-3">· {m.email}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-fg-3">{formatDateTime(m.createdAt)}</span>
                  </span>
                  <span className={cn("block truncate text-sm", m.status === "unread" ? "text-fg" : "text-fg-2")}>{m.subject}</span>
                  <span className="block truncate text-sm text-fg-3">{m.message}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-4 flex items-center justify-between">
          <span className="font-mono text-label text-fg-3 tabular-nums">
            {total} message{total === 1 ? "" : "s"} · page {page} of {pages}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link href={href({ page: page - 1 })} className={buttonClasses("secondary", "sm")}>
                <ChevronLeft />
                Previous
              </Link>
            )}
            {page < pages && (
              <Link href={href({ page: page + 1 })} className={buttonClasses("secondary", "sm")}>
                Next
                <ChevronRight />
              </Link>
            )}
          </div>
        </nav>
      )}
    </>
  );
}
