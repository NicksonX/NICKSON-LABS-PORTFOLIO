"use client";

import { Copy, LoaderCircle, RefreshCw, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";

import { ConfirmAction } from "@/components/admin/actions";
import { IconButton } from "@/components/admin/media-field";
import { Thumb } from "@/components/admin/media-picker";
import { EmptyState, FormMessage } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { controlClasses } from "@/components/ui/field";
import { deleteMedia, updateMediaAlt } from "@/lib/actions/media";
import { MEDIA_FOLDERS } from "@/lib/storage";
import { uploadImage, uploadReplacement } from "@/lib/upload-client";
import { cn, formatBytes, formatDate } from "@/lib/utils";
import type { ActionState } from "@/types/actions";
import type { MediaFolder, MediaItem } from "@/types/content";

export function MediaLibrary({ items }: { items: MediaItem[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState<MediaFolder>("general");
  const [filter, setFilter] = useState<MediaFolder | "all">("all");
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<ActionState>(null);

  const shown = useMemo(() => (filter === "all" ? items : items.filter((i) => i.folder === filter)), [items, filter]);

  async function onUpload(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, 20);
    let done = 0;
    const failures: string[] = [];
    for (const file of list) {
      setBusy(`Uploading ${done + 1} of ${list.length}`);
      const res = await uploadImage(file, folder);
      if (res.ok) done += 1;
      else failures.push(`${file.name}: ${res.message}`);
    }
    setBusy(null);
    setStatus(
      failures.length
        ? { ok: false, message: `${done} uploaded. ${failures.length} failed. ${failures.slice(0, 2).join(" ")}` }
        : { ok: true, message: `${done} file${done === 1 ? "" : "s"} uploaded` },
    );
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by folder">
          {(["all", ...MEDIA_FOLDERS.map((f) => f.value)] as const).map((value) => {
            const count = value === "all" ? items.length : items.filter((i) => i.folder === value).length;
            const label = value === "all" ? "All" : (MEDIA_FOLDERS.find((f) => f.value === value)?.label ?? value);
            return (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={cn(
                  "h-8 rounded-control border px-2.5 text-label transition-colors duration-150 ease-soft",
                  filter === value ? "border-silver/50 bg-raised-2 text-fg" : "border-line text-fg-2 hover:text-fg",
                )}
              >
                {label} <span className="font-mono text-fg-3 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="upload-folder">
            Upload to folder
          </label>
          <select
            id="upload-folder"
            value={folder}
            onChange={(e) => setFolder(e.target.value as MediaFolder)}
            className={cn(controlClasses, "h-9 w-auto text-sm")}
          >
            {MEDIA_FOLDERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/x-icon"
            className="sr-only"
            onChange={(e) => {
              void onUpload(e.target.files);
              e.target.value = "";
            }}
          />
          <Button onClick={() => fileRef.current?.click()} disabled={Boolean(busy)}>
            {busy ? <LoaderCircle className="animate-spin" /> : <Upload />}
            {busy ?? "Upload images"}
          </Button>
        </div>
      </div>

      <FormMessage state={status} />

      {shown.length === 0 ? (
        <EmptyState title={items.length === 0 ? "The library is empty" : "Nothing in this folder"}>
          Upload JPG, PNG, WebP, AVIF or GIF images up to 8 MB. They are stored in Supabase Storage and stay available after redeploys.
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {shown.map((item) => (
            <MediaCard key={item.id} item={item} onResult={setStatus} />
          ))}
        </ul>
      )}
    </div>
  );
}

function MediaCard({ item, onResult }: { item: MediaItem; onResult: (s: ActionState) => void }) {
  const router = useRouter();
  const replaceRef = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState(item.altText ?? "");
  const [pending, startTransition] = useTransition();
  const [replacing, setReplacing] = useState(false);

  const saveAlt = () => {
    if ((item.altText ?? "") === alt) return;
    startTransition(async () => {
      onResult(await updateMediaAlt(item.id, alt));
      router.refresh();
    });
  };

  async function onReplace(files: FileList | null) {
    if (!files?.length) return;
    setReplacing(true);
    const res = await uploadReplacement(item.id, files[0], item.folder);
    setReplacing(false);
    onResult({ ok: res.ok, message: res.message ?? (res.ok ? "Replaced" : "Could not replace the file") });
    router.refresh();
  }

  return (
    <li className="group flex flex-col overflow-hidden rounded-card border border-line bg-surface transition-colors duration-200 ease-soft hover:border-line-strong">
      <a href={item.publicUrl} target="_blank" rel="noopener noreferrer" className="plate relative block aspect-[4/3] overflow-hidden border-b border-line">
        <Thumb src={item.publicUrl} alt={alt} className="transition-transform duration-500 ease-soft group-hover:scale-[1.02]" />
        {replacing && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm text-fg">
            <LoaderCircle className="mr-2 size-4 animate-spin" /> Replacing
          </span>
        )}
      </a>
      <div className="flex flex-1 flex-col gap-3 p-3">
        <div className="min-w-0">
          <p className="truncate text-sm text-fg" title={item.fileName}>
            {item.fileName}
          </p>
          <p className="font-mono text-[11px] text-fg-3">
            {item.width && item.height ? `${item.width}×${item.height} · ` : ""}
            {formatBytes(item.sizeBytes)} · {formatDate(item.createdAt)}
          </p>
        </div>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] text-fg-3">Description</span>
          <input
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            onBlur={saveAlt}
            onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
            maxLength={300}
            placeholder="What the image shows"
            disabled={pending}
            className={cn(controlClasses, "h-8 text-label")}
          />
        </label>
        <div className="mt-auto flex items-center justify-between">
          <span className="rounded-[5px] border border-line px-1.5 font-mono text-[11px] leading-5 text-fg-3">{item.folder}</span>
          <div className="flex">
            <IconButton
              label="Copy URL"
              onClick={() => {
                void navigator.clipboard?.writeText(item.publicUrl);
                onResult({ ok: true, message: "URL copied" });
              }}
            >
              <Copy />
            </IconButton>
            <input
              ref={replaceRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/x-icon"
              className="sr-only"
              onChange={(e) => {
                void onReplace(e.target.files);
                e.target.value = "";
              }}
            />
            <IconButton label="Replace file everywhere it is used" onClick={() => replaceRef.current?.click()} disabled={replacing}>
              <RefreshCw />
            </IconButton>
            <ConfirmAction
              title="Delete this image?"
              body="Only unused images can be deleted. If it is used on a page, you will be told where."
              action={() => deleteMedia(item.id)}
              onDone={onResult}
              trigger={(open) => (
                <IconButton label="Delete image" tone="danger" onClick={open}>
                  <Trash2 />
                </IconButton>
              )}
            />
          </div>
        </div>
      </div>
    </li>
  );
}
