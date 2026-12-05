"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { ConfirmAction } from "@/components/admin/actions";
import { IconButton } from "@/components/admin/media-field";
import { deleteProject, moveProject, setProjectStatus } from "@/lib/actions/projects";
import type { ActionState } from "@/types/actions";

export function ProjectRowActions({
  id,
  title,
  status,
  canMove,
  isFirst,
  isLast,
}: {
  id: string;
  title: string;
  status: "draft" | "published";
  canMove: boolean;
  isFirst: boolean;
  isLast: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const run = (fn: () => Promise<ActionState>) =>
    startTransition(async () => {
      const res = await fn();
      setError(res?.ok ? null : (res?.message ?? "Something went wrong"));
      router.refresh();
    });

  return (
    <div className="flex items-center justify-end gap-0.5" aria-busy={pending}>
      {error && (
        <span role="alert" className="mr-2 max-w-48 truncate text-label text-[#ff8b8f]" title={error}>
          {error}
        </span>
      )}
      <Link
        href={`/admin/projects/${id}`}
        aria-label={`Edit ${title}`}
        title="Edit"
        className="inline-flex size-8 items-center justify-center rounded-control text-fg-2 transition-colors duration-150 ease-soft hover:bg-raised-2 hover:text-fg"
      >
        <Pencil className="size-4" strokeWidth={1.5} />
      </Link>
      <IconButton
        label={status === "published" ? `Unpublish ${title}` : `Publish ${title}`}
        onClick={() => run(() => setProjectStatus(id, status === "published" ? "draft" : "published"))}
        disabled={pending}
      >
        {status === "published" ? <EyeOff /> : <Eye />}
      </IconButton>
      {canMove && (
        <>
          <IconButton label="Move up" onClick={() => run(() => moveProject(id, "up"))} disabled={pending || isFirst}>
            <ArrowUp />
          </IconButton>
          <IconButton label="Move down" onClick={() => run(() => moveProject(id, "down"))} disabled={pending || isLast}>
            <ArrowDown />
          </IconButton>
        </>
      )}
      <ConfirmAction
        title={`Delete “${title}”?`}
        body="The project and its gallery entries are removed. Images stay in the media library. This cannot be undone."
        confirmLabel="Delete project"
        action={() => deleteProject(id)}
        trigger={(open) => (
          <IconButton label={`Delete ${title}`} tone="danger" onClick={open} disabled={pending}>
            <Trash2 />
          </IconButton>
        )}
      />
    </div>
  );
}
