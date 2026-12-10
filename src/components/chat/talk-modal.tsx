"use client";

import { ArrowLeft, ArrowRight, ArrowUp, LoaderCircle, Mail, MessageCircle, Phone, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";

import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { chatMe, fetchChat, leaveChat, sendChat, startChat } from "@/lib/actions/chat";
import { telHref, whatsappHref } from "@/lib/contact-links";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/content";

type View = "name" | "pick" | "chat";
type Pending = ChatMessage & { pending?: boolean };

const SEEN_KEY = "nl_chat_seen"; // newest reply this browser has seen
const POLL_MS = 2500;
// Read before hydration: the router can drop an unknown hash by the time effects run
const OPEN_ON_LOAD = typeof window !== "undefined" && window.location.hash === "#talk";

/**
 * "Let's talk": any link to #talk opens this. The visitor gives a name (saved
 * to the database as a new chat), then picks how to reach me: chat right
 * here, call, or WhatsApp. On phones it is a bottom sheet, on desktop a card.
 */
export function TalkModal({ owner, phone, email }: { owner: string; phone: string | null; email: string }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("name");
  const [name, setName] = useState("");
  const [mail, setMail] = useState("");
  const [unseen, setUnseen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Pending[]>([]);
  const [draft, setDraft] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const lastId = useRef(0);

  const first = owner.split(/\s+/)[0] || owner;
  const tel = telHref(phone);
  const wa = whatsappHref(phone, name ? `Hi ${first}, it's ${name}. ` : undefined);

  const show = useCallback(async () => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
    setError(null);
    // A browser that already chatted goes straight back to its chat
    const me = await chatMe();
    if (me) {
      setName(me.name);
      setMail(me.email ?? "");
      setView("chat");
    } else {
      setView("name");
    }
  }, []);

  // On any page load: if I've replied since this browser last looked, say so
  useEffect(() => {
    let alive = true;
    void chatMe().then((me) => {
      if (!alive || !me || me.lastAdminId === 0) return;
      const seen = Number(localStorage.getItem(SEEN_KEY) ?? 0);
      if (me.lastAdminId > seen) {
        setName(me.name);
        setUnseen(true);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    if (location.hash === "#talk") history.replaceState(null, "", location.pathname + location.search);
    lastFocus.current?.focus?.();
  }, []);

  // Open from any link to #talk, and from a page loaded with #talk
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      if (href === "#talk" || href.endsWith("/#talk")) {
        e.preventDefault();
        void show();
      }
    };
    // Capture phase, so it runs before next/link and stops its navigation
    document.addEventListener("click", onClick, true);
    const onHash = () => {
      if (location.hash === "#talk") void show();
    };
    window.addEventListener("hashchange", onHash);
    const initial = OPEN_ON_LOAD || location.hash === "#talk" ? window.setTimeout(() => void show(), 0) : 0;
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("hashchange", onHash);
      window.clearTimeout(initial);
    };
  }, [show]);

  // Esc closes; the page behind does not scroll
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, close]);

  // Move focus into the panel whenever the view changes
  useEffect(() => {
    if (!open) return;
    const el = panelRef.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panelRef.current;
    el?.focus();
  }, [open, view]);

  const reset = useCallback(async () => {
    await leaveChat();
    localStorage.removeItem(SEEN_KEY);
    lastId.current = 0;
    setMessages([]);
    setView("name");
  }, []);

  const pull = useCallback(async () => {
    const res = await fetchChat(lastId.current);
    if (!res.ok) {
      if (res.reset) await reset();
      return;
    }
    if (res.data.length === 0) return;
    lastId.current = res.data[res.data.length - 1].id;
    // Everything on screen now counts as seen
    const newestAdmin = [...res.data].reverse().find((m) => m.sender === "admin");
    if (newestAdmin && newestAdmin.id > Number(localStorage.getItem(SEEN_KEY) ?? 0)) {
      localStorage.setItem(SEEN_KEY, String(newestAdmin.id));
    }
    setUnseen(false);
    setMessages((prev) => {
      const known = new Set(prev.filter((m) => !m.pending).map((m) => m.id));
      const fresh = res.data.filter((m) => !known.has(m.id));
      // A server copy replaces the optimistic bubble with the same text
      const pending = prev.filter((m) => m.pending && !fresh.some((f) => f.sender === "visitor" && f.body === m.body));
      return [...prev.filter((m) => !m.pending), ...fresh, ...pending];
    });
  }, [reset]);

  // Poll while the chat is on screen and the tab is visible
  useEffect(() => {
    if (!open || view !== "chat") return;
    void pull();
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") void pull();
    }, POLL_MS);
    return () => window.clearInterval(t);
  }, [open, view, pull]);

  // Keep the newest message in view
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, view]);

  async function submitName(e: FormEvent) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return setError("Please enter your name.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.trim())) return setError("Please enter a valid email, so I can tell you when I reply.");
    setBusy(true);
    setError(null);
    const res = await startChat(clean, mail.trim());
    setBusy(false);
    if (!res.ok) return setError(res.message);
    setName(clean);
    lastId.current = 0;
    setMessages([]);
    setView("pick");
  }

  async function submitMessage(e?: FormEvent) {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    setDraft("");
    setError(null);
    const temp: Pending = { id: -Date.now(), sender: "visitor", body: text, createdAt: new Date().toISOString(), pending: true };
    setMessages((m) => [...m, temp]);
    setBusy(true);
    const res = await sendChat(text);
    setBusy(false);
    if (!res.ok) {
      setMessages((m) => m.filter((x) => x.id !== temp.id));
      setDraft(text);
      setError(res.message);
      if (res.reset) await reset();
      return;
    }
    await pull();
  }

  function onComposerKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void submitMessage();
    }
  }

  if (!open) {
    if (!unseen) return null;
    return (
      <button
        type="button"
        onClick={() => void show()}
        className="talk-bubble fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 z-[60] flex items-center gap-3 rounded-full border border-line-strong bg-raised/95 py-2 pl-2 pr-4 text-left shadow-[0_20px_50px_-10px_rgb(0_0_0/0.9)] backdrop-blur-xl md:bottom-6 md:right-6"
      >
        <span aria-hidden="true" className="relative flex size-9 items-center justify-center rounded-full bg-[linear-gradient(180deg,#f5f5f5,#9a9a9a)] font-display text-[15px] text-[#0a0a0a]">
          {first.charAt(0).toUpperCase()}
          <span className="live-dot absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-white" />
        </span>
        <span>
          <span className="block text-[13px] font-semibold text-fg">{first} replied</span>
          <span className="block text-[12px] text-fg-3">Tap to open your chat</span>
        </span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center md:items-center md:p-6">
      <button type="button" aria-label="Close" tabIndex={-1} onClick={close} className="talk-backdrop absolute inset-0 cursor-default bg-black/70 backdrop-blur-md" />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="talk-title"
        tabIndex={-1}
        className={cn(
          "talk-panel relative flex w-full flex-col overflow-hidden rounded-t-[28px] border border-line-strong bg-[linear-gradient(180deg,var(--color-raised)_0%,var(--color-charcoal)_100%)] shadow-[0_-20px_80px_rgb(0_0_0/0.8)] outline-none md:max-w-[440px] md:rounded-[28px]",
          view === "chat" ? "h-[88dvh] md:h-[640px]" : "max-h-[88dvh]",
        )}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/40 to-transparent" />
        <div aria-hidden="true" className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-white/15 md:hidden" />

        {/* Header */}
        <div className="flex items-center gap-3 px-5 pb-4 pt-4 md:px-6 md:pt-5">
          {view === "chat" ? (
            <button type="button" onClick={() => setView("pick")} aria-label="Back" className="-ml-2 inline-flex size-9 items-center justify-center rounded-full text-fg-2 hover:bg-white/5 hover:text-fg">
              <ArrowLeft className="size-5" strokeWidth={1.75} />
            </button>
          ) : null}
          <span aria-hidden="true" className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(180deg,#f5f5f5,#9a9a9a)] font-display text-[17px] text-[#0a0a0a]">
            {first.charAt(0).toUpperCase()}
            <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-surface bg-[#e6e6e6] shadow-[0_0_8px_rgb(255_255_255/0.7)]" />
          </span>
          <div className="min-w-0 flex-1">
            <p id="talk-title" className="truncate text-[15px] font-semibold text-fg">
              {view === "chat" ? first : "Let's talk"}
            </p>
            <p className="truncate text-[12px] text-fg-3">{view === "chat" ? (mail ? `I'll email ${mail} when I reply` : "Usually replies within a few hours") : `Chat with ${first} at NICKSON LABS`}</p>
          </div>
          <button type="button" onClick={close} aria-label="Close" className="-mr-2 inline-flex size-9 items-center justify-center rounded-full text-fg-2 hover:bg-white/5 hover:text-fg">
            <X className="size-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* 1. Name */}
        {view === "name" && (
          <form onSubmit={submitName} className="flex flex-col gap-5 border-t border-line px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-6 md:px-6 md:pb-6">
            <div>
              <h2 className="font-display text-[2.6rem] uppercase leading-[0.9]">
                <span className="chrome">Say hi first</span>
              </h2>
              <p className="mt-3 text-[15px] leading-6 text-fg-2">No sign-up. Your email is only used to tell you when I reply.</p>
            </div>
            <label className="flex flex-col gap-2">
              <span className="sr-only">Your name</span>
              <input
                data-autofocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                autoComplete="name"
                placeholder="Your name"
                className="h-14 rounded-2xl border border-line-strong bg-black/40 px-4 text-[17px] text-fg outline-none transition-[border-color,box-shadow] placeholder:text-fg-3 focus:border-white/40 focus:shadow-[0_0_0_4px_rgb(255_255_255/0.06)]"
              />
            </label>
            <label className="-mt-2 flex flex-col gap-2">
              <span className="sr-only">Your email</span>
              <input
                type="email"
                inputMode="email"
                value={mail}
                onChange={(e) => setMail(e.target.value)}
                maxLength={254}
                autoComplete="email"
                placeholder="you@email.com"
                className="h-14 rounded-2xl border border-line-strong bg-black/40 px-4 text-[17px] text-fg outline-none transition-[border-color,box-shadow] placeholder:text-fg-3 focus:border-white/40 focus:shadow-[0_0_0_4px_rgb(255_255_255/0.06)]"
              />
            </label>
            {error && (
              <p role="alert" className="text-[13px] text-danger-fg">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy} className="metal inline-flex h-14 items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold disabled:opacity-70">
              {busy ? <LoaderCircle className="size-5 animate-spin" /> : <>Continue <ArrowRight className="size-[18px]" strokeWidth={2} /></>}
            </button>
          </form>
        )}

        {/* 2. Pick a channel */}
        {view === "pick" && (
          <div className="flex flex-col gap-3 border-t border-line px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-6 md:px-6 md:pb-6">
            <h2 className="mb-2 text-[1.6rem] font-medium leading-tight tracking-[-0.03em]">
              <span className="silver">Hi {name}. How do you want to reach me?</span>
            </h2>
            <Option data-autofocus onClick={() => setView("chat")} icon={<MessageCircle className="size-[22px]" strokeWidth={1.75} />} title="Chat here" detail="Message me now. Replies show up right here." badge="Fastest" />
            {tel && <Option href={tel} icon={<Phone className="size-[21px]" strokeWidth={1.75} />} title="Call me" detail={phone ?? ""} />}
            {wa && <Option href={wa} external icon={<WhatsAppIcon className="size-[21px]" />} title="WhatsApp" detail="Opens a chat in WhatsApp" />}
            <a href={`mailto:${email}`} className="mt-2 inline-flex items-center justify-center gap-2 py-2 text-[13px] text-fg-3 hover:text-fg">
              <Mail className="size-4" strokeWidth={1.5} />
              Or email {email}
            </a>
            <button type="button" onClick={() => void reset()} className="text-[12px] text-fg-3 underline decoration-white/15 underline-offset-4 hover:text-fg-2">
              Not {name}? Start over
            </button>
          </div>
        )}

        {/* 3. Chat */}
        {view === "chat" && (
          <>
            <div ref={listRef} className="flex flex-1 flex-col gap-2 overflow-y-auto overscroll-contain border-t border-line px-4 py-5 md:px-5" aria-live="polite">
              <Bubble mine={false}>Hey {name}, thanks for reaching out. What are you working on?</Bubble>
              {messages.map((m) => (
                <Bubble key={m.id} mine={m.sender === "visitor"} pending={m.pending} time={m.createdAt}>
                  {m.body}
                </Bubble>
              ))}
            </div>
            {error && (
              <p role="alert" className="px-5 pb-2 text-[13px] text-danger-fg">
                {error}
              </p>
            )}
            <form onSubmit={submitMessage} className="flex items-end gap-2 border-t border-line bg-black/30 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 md:pb-3">
              <label className="flex-1">
                <span className="sr-only">Message</span>
                <textarea
                  data-autofocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={onComposerKey}
                  rows={1}
                  maxLength={2000}
                  placeholder="Write a message"
                  className="field-sizing-content block max-h-36 min-h-12 w-full resize-none rounded-3xl border border-line-strong bg-raised px-4 py-3 text-[16px] leading-6 text-fg outline-none placeholder:text-fg-3 focus:border-white/35"
                />
              </label>
              <button type="submit" disabled={!draft.trim()} aria-label="Send" className="metal inline-flex size-12 shrink-0 items-center justify-center rounded-full transition-opacity disabled:opacity-40">
                <ArrowUp className="size-5" strokeWidth={2.25} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function Option({
  icon,
  title,
  detail,
  badge,
  href,
  external,
  onClick,
  ...rest
}: {
  icon: ReactNode;
  title: string;
  detail: string;
  badge?: string;
  href?: string;
  external?: boolean;
  onClick?: () => void;
  "data-autofocus"?: boolean;
}) {
  const inner = (
    <>
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-line-strong bg-[linear-gradient(180deg,var(--color-raised-2),var(--color-surface))] text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] transition-colors group-hover:bg-[linear-gradient(180deg,#f5f5f5,#b5b5b5)] group-hover:text-[#0a0a0a]">
        {icon}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="flex items-center gap-2 text-[16px] font-semibold text-fg">
          {title}
          {badge && <span className="rounded-full border border-line-strong px-2 py-0.5 font-mono text-[10px] font-normal uppercase tracking-wider text-fg-2">{badge}</span>}
        </span>
        <span className="mt-0.5 block truncate text-[13px] text-fg-3">{detail}</span>
      </span>
      <ArrowRight className="size-[18px] shrink-0 text-fg-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-fg" strokeWidth={1.75} />
    </>
  );
  const cls =
    "group flex w-full items-center gap-4 rounded-[20px] border border-line bg-white/[0.02] p-3 pr-4 transition-colors hover:border-line-strong hover:bg-white/[0.05] focus-visible:border-white/40 focus-visible:outline-none active:scale-[0.99]";
  if (href) {
    return (
      <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls} {...rest}>
      {inner}
    </button>
  );
}

function Bubble({ mine, pending, time, children }: { mine: boolean; pending?: boolean; time?: string; children: ReactNode }) {
  return (
    <div className={cn("talk-bubble flex max-w-[82%] flex-col gap-1", mine ? "self-end items-end" : "self-start items-start")}>
      <p
        className={cn(
          "whitespace-pre-wrap break-words rounded-[20px] px-4 py-2.5 text-[15px] leading-[1.45]",
          mine
            ? "rounded-br-md bg-[linear-gradient(180deg,#f2f2f2,#c4c4c4)] text-[#0a0a0a]"
            : "rounded-bl-md border border-line-strong bg-raised-2 text-fg",
          pending && "opacity-60",
        )}
      >
        {children}
      </p>
      {time && (
        <span className="px-1 text-[10px] text-fg-3">
          {pending ? "Sending…" : new Date(time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
        </span>
      )}
    </div>
  );
}
