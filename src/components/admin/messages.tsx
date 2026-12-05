"use client";

import { Archive, ArchiveRestore, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { ConfirmAction } from "@/components/admin/actions";
import { FormMessage } from "@/components/admin/ui";
import { Button, buttonClasses } from "@/components/ui/button";
import { deleteMessage, markMessageRead, setMessageStatus } from "@/lib/actions/messages";
import type { ActionState } from "@/types/actions";
import type { ContactMessage } from "@/types/content";

/** Marks a message read once it is opened in the browser (never on prefetch). */
export function MarkReadOnOpen({ id, unread }: { id: string; unread: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!unread) return;
    void markMessageRead(id).then(() => router.refresh());
  }, [id, unread, router]);
  return null;
}

export function MessageActions({ message }: { message: ContactMessage }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<ActionState>(null);

  const run = (fn: () => Promise<ActionState>) =>
    startTransition(async () => {
      setState(await fn());
      router.refresh();
    });

  const replyHref = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <a href={replyHref} className={buttonClasses("primary", "md")}>
          <Reply />
          Reply by email
        </a>
        {message.status === "unread" ? (
          <Button variant="secondary" onClick={() => run(() => setMessageStatus(message.id, "read"))} disabled={pending}>
            <MailOpen />
            Mark as read
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => run(() => setMessageStatus(message.id, "unread"))} disabled={pending}>
            <Mail />
            Mark as unread
          </Button>
        )}
        {message.status === "archived" ? (
          <Button variant="secondary" onClick={() => run(() => setMessageStatus(message.id, "read"))} disabled={pending}>
            <ArchiveRestore />
            Move to inbox
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => run(() => setMessageStatus(message.id, "archived"))} disabled={pending}>
            <Archive />
            Archive
          </Button>
        )}
        <ConfirmAction
          title="Delete this message?"
          body="It is removed from the database permanently."
          action={() => deleteMessage(message.id)}
          trigger={(open) => (
            <Button variant="danger" onClick={open} disabled={pending}>
              <Trash2 />
              Delete
            </Button>
          )}
        />
      </div>
      <FormMessage state={state} />
    </div>
  );
}
