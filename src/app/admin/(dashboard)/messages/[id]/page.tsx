import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MarkReadOnOpen, MessageActions } from "@/components/admin/messages";
import { PageHeader, Panel, StatusPill } from "@/components/admin/ui";
import { getMessage } from "@/lib/data/admin";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Message" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const message = await getMessage(id);
  if (!message) notFound();

  return (
    <>
      <MarkReadOnOpen id={message.id} unread={message.status === "unread"} />
      <PageHeader
        eyebrow={
          <Link href="/admin/messages" className="inline-flex items-center gap-1.5 hover:text-fg-2">
            <ArrowLeft className="size-3.5" /> Messages
          </Link>
        }
        title={message.subject}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <StatusPill tone={message.status === "unread" ? "warn" : message.status === "archived" ? "muted" : "live"}>
              {message.status === "unread" ? "Unread" : message.status === "archived" ? "Archived" : "Read"}
            </StatusPill>
            <span className="font-mono text-label text-fg-3">{formatDateTime(message.createdAt)}</span>
          </span>
        }
      />
      <div className="grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Panel>
          <p className="whitespace-pre-wrap text-[15px] leading-7 text-fg">{message.message}</p>
        </Panel>
        <Panel title="From">
          <dl className="grid gap-3 text-sm">
            <div>
              <dt className="text-label text-fg-3">Name</dt>
              <dd className="text-fg">{message.name}</dd>
            </div>
            <div>
              <dt className="text-label text-fg-3">Email</dt>
              <dd className="break-all font-mono text-fg-2">
                <a href={`mailto:${message.email}`} className="hover:text-fg">
                  {message.email}
                </a>
              </dd>
            </div>
          </dl>
        </Panel>
      </div>
      <div className="mt-6 max-w-5xl">
        <MessageActions message={message} />
      </div>
    </>
  );
}
