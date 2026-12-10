import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState, PageHeader } from "@/components/admin/ui";
import { listChats } from "@/lib/data/admin";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Live chats" };

const VIEWS = [
  { value: "open", label: "Open" },
  { value: "archived", label: "Archived" },
] as const;

export default async function ChatsPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const sp = await searchParams;
  const view = sp.view === "archived" ? "archived" : "open";
  const { threads, error } = await listChats(view);

  return (
    <>
      <PageHeader title="Live chats" description="People who clicked Let's talk on the site. Open one to reply; they see your answer in their chat window." />

      <nav aria-label="Chat views" className="mb-4 inline-flex gap-1 rounded-control border border-line bg-surface p-1">
        {VIEWS.map((v) => (
          <Link
            key={v.value}
            href={v.value === "open" ? "/admin/chats" : "/admin/chats?view=archived"}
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

      {error ? (
        <EmptyState title="Chat isn't set up yet">
          Run the migration supabase/migrations/20261210000100_live_chat.sql in the Supabase SQL editor, then reload this page.
        </EmptyState>
      ) : threads.length === 0 ? (
        <EmptyState title={view === "archived" ? "Nothing archived" : "No chats yet"}>
          {view === "archived" ? "Archived chats show up here." : "When someone starts a chat from the site, it appears here."}
        </EmptyState>
      ) : (
        <ul className="overflow-hidden rounded-card border border-line bg-surface">
          {threads.map((t) => {
            const unread = t.unreadAdmin > 0;
            return (
              <li key={t.id} className="border-b border-line last:border-b-0">
                <Link href={`/admin/chats/${t.id}`} className="flex items-center gap-4 px-4 py-4 transition-colors duration-150 ease-soft hover:bg-raised/60">
                  <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(180deg,#f5f5f5,#9a9a9a)] font-display text-[16px] text-[#0a0a0a]">
                    {t.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-4">
                      <span className={cn("truncate text-sm", unread ? "font-semibold text-fg" : "text-fg-2")}>
                        {t.name} {t.email && <span className="font-normal text-fg-3">· {t.email}</span>}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-fg-3">{formatDateTime(t.lastMessageAt ?? t.createdAt)}</span>
                    </span>
                    <span className={cn("block truncate text-sm", unread ? "text-fg" : "text-fg-3")}>{t.lastPreview ?? "Started a chat, no message yet"}</span>
                  </span>
                  {unread && (
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-fg px-2 text-[12px] font-semibold text-bg tabular-nums">
                      {t.unreadAdmin}
                      <span className="sr-only"> unread</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
