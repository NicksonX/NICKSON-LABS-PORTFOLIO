"use client";

import { Briefcase, Cpu, ExternalLink, FileText, FolderKanban, GraduationCap, Images, Inbox, LayoutDashboard, LogOut, Menu, MessagesSquare, Quote, Settings, User, Wrench, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { Logo } from "@/components/ui/logo";
import { signOut } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  count?: number;
}

function navGroups(unread: number, chats: number): { label: string; items: NavItem[] }[] {
  return [
    { label: "Workspace", items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard }] },
    {
      label: "Content",
      items: [
        { href: "/admin/projects", label: "Projects", icon: FolderKanban },
        { href: "/admin/media", label: "Media library", icon: Images },
        { href: "/admin/profile", label: "Profile", icon: User },
        { href: "/admin/skills", label: "Skills", icon: Cpu },
        { href: "/admin/services", label: "Services", icon: Wrench },
        { href: "/admin/experience", label: "Experience", icon: Briefcase },
        { href: "/admin/education", label: "Education", icon: GraduationCap },
        { href: "/admin/testimonials", label: "Testimonials", icon: Quote },
        { href: "/admin/documents", label: "CV and documents", icon: FileText },
      ],
    },
    {
      label: "Inbox",
      items: [
        { href: "/admin/chats", label: "Live chats", icon: MessagesSquare, count: chats },
        { href: "/admin/messages", label: "Messages", icon: Inbox, count: unread },
      ],
    },
    { label: "Site", items: [{ href: "/admin/settings", label: "Settings", icon: Settings }] },
  ];
}

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

function Sidebar({ email, unread, chats, onNavigate }: { email: string | null; unread: number; chats: number; onNavigate?: () => void }) {
  const pathname = usePathname();
  const groups = navGroups(unread, chats);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link href="/admin" onClick={onNavigate} className="rounded-[4px]" aria-label="Admin overview">
          <Logo />
        </Link>
      </div>

      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 pb-6">
        {groups.map((group) => (
          <div key={group.label} className="mt-6 first:mt-2">
            <p className="mb-2 px-2.5 text-label text-fg-3">{group.label}</p>
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex h-9 items-center gap-2.5 rounded-control px-2.5 text-sm transition-colors duration-150 ease-soft",
                        active
                          ? "bg-raised-2 text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.07),0_0_0_1px_rgb(192_192_192/0.14)]"
                          : "text-fg-2 hover:bg-raised hover:text-fg",
                      )}
                    >
                      <Icon className={cn("size-4 shrink-0", active ? "text-fg" : "text-steel group-hover:text-fg-2")} strokeWidth={1.5} aria-hidden="true" />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.count ? (
                        <span className="rounded-[5px] bg-accent px-1.5 font-mono text-[11px] leading-[18px] text-accent-ink tabular-nums">
                          {item.count}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-line p-3">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-9 items-center gap-2.5 rounded-control px-2.5 text-sm text-fg-2 transition-colors duration-150 ease-soft hover:bg-raised hover:text-fg"
        >
          <ExternalLink className="size-4 text-steel" strokeWidth={1.5} aria-hidden="true" />
          View live site
        </Link>
        <div className="mt-2 flex items-center gap-2 rounded-control px-2.5 py-2">
          <span className="metal inline-flex size-7 shrink-0 items-center justify-center rounded-full text-[12px] font-medium">
            {(email ?? "A").slice(0, 1).toUpperCase()}
          </span>
          <span className="min-w-0 flex-1 truncate text-label text-fg-2" title={email ?? undefined}>
            {email ?? "Administrator"}
          </span>
          <form action={signOut}>
            <button
              type="submit"
              aria-label="Sign out"
              className="inline-flex size-8 items-center justify-center rounded-control text-steel transition-colors duration-150 ease-soft hover:bg-raised hover:text-fg"
            >
              <LogOut className="size-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function AdminShell({ email, unread, chats = 0, children }: { email: string | null; unread: number; chats?: number; children: ReactNode }) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="min-h-dvh bg-bg lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh border-r border-line bg-charcoal lg:block">
        <Sidebar email={email} unread={unread} chats={chats} />
      </aside>

      {/* Mobile top bar and drawer */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-charcoal/90 px-4 backdrop-blur-md lg:hidden">
        <Link href="/admin" aria-label="Admin overview">
          <Logo />
        </Link>
        <button
          type="button"
          onClick={() => setOpenOn(open ? null : pathname)}
          aria-expanded={open}
          aria-label={open ? "Close navigation" : "Open navigation"}
          className="inline-flex size-10 items-center justify-center rounded-control text-fg-2 hover:bg-raised hover:text-fg"
        >
          {open ? <X className="size-5" strokeWidth={1.5} /> : <Menu className="size-5" strokeWidth={1.5} />}
        </button>
      </div>
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          open ? "visible" : "invisible",
        )}
        inert={!open}
      >
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setOpenOn(null)}
          className={cn("absolute inset-0 bg-black/60 transition-opacity duration-300 ease-soft", open ? "opacity-100" : "opacity-0")}
        />
        <aside
          className={cn(
            "absolute inset-y-0 left-0 w-[280px] border-r border-line bg-charcoal transition-transform duration-300 ease-soft motion-reduce:transition-none",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <Sidebar email={email} unread={unread} chats={chats} onNavigate={() => setOpenOn(null)} />
        </aside>
      </div>

      <main id="admin-main" className="min-w-0">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
