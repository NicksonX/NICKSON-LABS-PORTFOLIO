"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, LoaderCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";

import { IconButton } from "@/components/admin/media-field";
import { FormMessage } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { deleteCollectionItem, moveCollectionItem, toggleCollectionItem, type CollectionKey } from "@/lib/actions/collections";
import type { ActionState } from "@/types/actions";

/** Save button and result message for admin forms. */
export function SubmitBar({
  pending,
  state,
  label = "Save changes",
  children,
}: {
  pending: boolean;
  state: ActionState;
  label?: string;
  children?: ReactNode;
}) {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-2 flex flex-col gap-3 border-t border-line bg-surface/95 px-5 py-4 backdrop-blur md:-mx-6 md:flex-row md:items-center md:justify-between md:px-6">
      <div className="min-h-5 flex-1">
        <FormMessage state={state} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        <Button type="submit" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {pending ? "Saving" : label}
        </Button>
      </div>
    </div>
  );
}

/**
 * A button that asks for confirmation in a modal before running a
 * destructive Server Action.
 */
export function ConfirmAction({
  trigger,
  title,
  body,
  confirmLabel = "Delete",
  action,
  onDone,
}: {
  trigger: (open: () => void) => ReactNode;
  title: string;
  body: ReactNode;
  confirmLabel?: string;
  action: () => Promise<ActionState>;
  onDone?: (state: ActionState) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<ActionState>(null);
  const router = useRouter();

  const open = () => {
    setState(null);
    dialogRef.current?.showModal();
  };

  const confirm = () =>
    startTransition(async () => {
      const result = await action();
      setState(result);
      if (result?.ok) {
        dialogRef.current?.close();
        onDone?.(result);
        router.refresh();
      }
    });

  return (
    <>
      {/* The render prop receives the opener, it is not called during render. */}
      {/* eslint-disable-next-line react-hooks/refs */}
      {trigger(open)}
      <dialog
        ref={dialogRef}
        className="m-auto w-[min(440px,calc(100vw-2rem))] rounded-panel border border-line-strong bg-surface p-0 text-fg shadow-[0_40px_80px_-20px_rgb(0_0_0/0.9)] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        <div className="p-6">
          <h2 className="text-lg font-medium">{title}</h2>
          <div className="mt-2 text-sm leading-6 text-fg-2">{body}</div>
          <FormMessage state={state} className="mt-4" />
        </div>
        <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <Button variant="ghost" onClick={() => dialogRef.current?.close()} disabled={pending}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirm} disabled={pending}>
            {pending && <LoaderCircle className="animate-spin" />}
            {confirmLabel}
          </Button>
        </div>
      </dialog>
    </>
  );
}

/** Show or hide, move up or down, and delete, for rows in a collection list. */
export function CollectionRowActions({
  collection,
  id,
  name,
  visible,
  isFirst,
  isLast,
}: {
  collection: CollectionKey;
  id: string;
  name: string;
  visible: boolean;
  isFirst: boolean;
  isLast: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 5000);
    return () => clearTimeout(t);
  }, [error]);

  const run = (fn: () => Promise<ActionState>) =>
    startTransition(async () => {
      const res = await fn();
      if (!res?.ok) setError(res?.message ?? "Something went wrong");
      router.refresh();
    });

  return (
    <div className="flex items-center gap-0.5" aria-busy={pending}>
      {error && (
        <span role="alert" className="mr-2 text-label text-[#ff8b8f]">
          {error}
        </span>
      )}
      <IconButton label={visible ? `Hide ${name}` : `Show ${name}`} onClick={() => run(() => toggleCollectionItem(collection, id, !visible))} disabled={pending}>
        {visible ? <Eye /> : <EyeOff />}
      </IconButton>
      <IconButton label="Move up" onClick={() => run(() => moveCollectionItem(collection, id, "up"))} disabled={pending || isFirst}>
        <ArrowUp />
      </IconButton>
      <IconButton label="Move down" onClick={() => run(() => moveCollectionItem(collection, id, "down"))} disabled={pending || isLast}>
        <ArrowDown />
      </IconButton>
      <ConfirmAction
        title={`Delete “${name}”?`}
        body="This removes it from the site and the CMS. It cannot be undone."
        action={() => deleteCollectionItem(collection, id)}
        trigger={(open) => (
          <IconButton label={`Delete ${name}`} onClick={open} tone="danger" disabled={pending}>
            <Trash2 />
          </IconButton>
        )}
      />
    </div>
  );
}
