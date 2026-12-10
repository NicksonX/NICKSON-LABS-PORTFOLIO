"use client";

import { Archive, ArrowLeft, ArrowUp, ArchiveRestore, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

import { buttonClasses } from "@/components/ui/button";
import { deleteChat, markChatRead, pollChat, replyChat, setChatStatus } from "@/lib/actions/chat-admin";
import { cn } from "@/lib/utils";
import type { ChatMessage, ChatThread } from "@/types/content";

const POLL_MS = 3000;

/** One live chat in the admin: messages update every few seconds, reply below. */
export function ChatThreadView({ thread, initial }: { thread: ChatThread; initial: ChatMessage[] }) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>(initial);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const lastId = useRef(initial.at(-1)?.id ?? 0);
  const listRef = useRef<HTMLDivElement>(null);

  const pull = useCallback(async () => {
    const fresh = await pollChat(thread.id, lastId.current);
    if (fresh.length === 0) return;
    lastId.current = fresh[fresh.length - 1].id;
    setMessages((prev) => {
      const known = new Set(prev.map((m) => m.id));
      return [...prev, ...fresh.filter((m) => !known.has(m.id))];
    });
  }, [thread.id]);

  useEffect(() => {
    if (thread.unreadAdmin > 0) void markChatRead(thread.id).then(() => router.refresh());
  }, [thread.id, thread.unreadAdmin, router]);

  useEffect(() => {
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") void pull();
    }, POLL_MS);
    return () => window.clearInterval(t);
  }, [pull]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  async function send(e?: FormEvent) {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    setBusy(true);
    setError(null);
    const res = await replyChat(thread.id, text);
    setBusy(false);
    if (!res?.ok) return setError(res?.message ?? "Reply not sent.");
    setNote(res.message ?? null);
    setDraft("");
    await pull();
  }

  function onKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send();
    }
  }

  return (
    <div className="flex h-[calc(100dvh-9rem)] min-h-[480px] flex-col overflow-hidden rounded-card border border-line bg-surface">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <Link href="/admin/chats" aria-label="All chats" className="inline-flex size-9 items-center justify-center rounded-full text-fg-2 hover:bg-raised hover:text-fg">
          <ArrowLeft className="size-5" strokeWidth={1.75} />
        </Link>
        <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-full bg-[linear-gradient(180deg,#f5f5f5,#9a9a9a)] font-display text-[16px] text-[#0a0a0a]">
          {thread.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[15px] font-semibold text-fg">{thread.name}</h1>
          <p className="truncate text-[12px] text-fg-3">
            {thread.email ? (
              <a href={`mailto:${thread.email}`} className="hover:text-fg">
                {thread.email}
              </a>
            ) : (
              "No email"
            )}{" "}
            · started {new Date(thread.createdAt).toLocaleString()}
          </p>
        </div>
        <button
          type="button"
          onClick={async () => {
            await setChatStatus(thread.id, thread.status === "archived" ? "open" : "archived");
            router.push("/admin/chats");
          }}
          className={buttonClasses("secondary", "sm")}
        >
          {thread.status === "archived" ? <ArchiveRestore /> : <Archive />}
          {thread.status === "archived" ? "Reopen" : "Archive"}
        </button>
        <button
          type="button"
          onClick={async () => {
            if (confirm(`Delete the chat with ${thread.name}? This can't be undone.`)) await deleteChat(thread.id);
          }}
          aria-label="Delete chat"
          className={buttonClasses("ghost", "sm")}
        >
          <Trash2 />
        </button>
      </header>

      <div ref={listRef} className="flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-5" aria-live="polite">
        {messages.length === 0 && <p className="m-auto text-sm text-fg-3">{thread.name} hasn&apos;t written anything yet.</p>}
        {messages.map((m) => {
          const mine = m.sender === "admin";
          return (
            <div key={m.id} className={cn("flex max-w-[75%] flex-col gap-1", mine ? "items-end self-end" : "items-start self-start")}>
              <p
                className={cn(
                  "whitespace-pre-wrap break-words rounded-[18px] px-4 py-2.5 text-[15px] leading-[1.45]",
                  mine ? "rounded-br-md bg-[linear-gradient(180deg,#f2f2f2,#c4c4c4)] text-[#0a0a0a]" : "rounded-bl-md border border-line-strong bg-raised text-fg",
                )}
              >
                {m.body}
              </p>
              <span className="px-1 text-[10px] text-fg-3">{new Date(m.createdAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}</span>
            </div>
          );
        })}
      </div>

      {note && !error && (
        <p role="status" className="px-4 pb-2 text-[12px] text-fg-3">
          {note}
        </p>
      )}
      {error && (
        <p role="alert" className="px-4 pb-2 text-[13px] text-[#ff8b8f]">
          {error}
        </p>
      )}
      <form onSubmit={send} className="flex items-end gap-2 border-t border-line px-3 py-3">
        <label className="flex-1">
          <span className="sr-only">Reply</span>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKey}
            rows={1}
            maxLength={2000}
            placeholder={`Reply to ${thread.name}`}
            className="field-sizing-content block max-h-40 min-h-11 w-full resize-none rounded-3xl border border-line-strong bg-bg px-4 py-2.5 text-[15px] leading-6 text-fg outline-none placeholder:text-fg-3 focus:border-white/35"
          />
        </label>
        <button type="submit" disabled={!draft.trim() || busy} aria-label="Send reply" className="metal inline-flex size-11 shrink-0 items-center justify-center rounded-full disabled:opacity-40">
          <ArrowUp className="size-5" strokeWidth={2.25} />
        </button>
      </form>
    </div>
  );
}
