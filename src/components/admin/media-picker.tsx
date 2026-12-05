"use client";

import { Check, Image as ImageIcon, LoaderCircle, Search, Upload, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { listMedia } from "@/lib/actions/media";
import { uploadImage } from "@/lib/upload-client";
import { cn, formatBytes } from "@/lib/utils";
import type { MediaFolder, MediaItem } from "@/types/content";

/** A small <img> for admin previews; the admin area doesn't need image optimization. */
export function Thumb({ src, alt = "", className }: { src: string; alt?: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={cn("h-full w-full object-cover", className)} />;
}

/**
 * Modal for choosing an image from the media library or uploading a new one.
 * Uses the native <dialog> element for focus trapping and Escape handling.
 */
export function MediaPicker({
  open,
  onClose,
  onSelect,
  folder,
  title = "Choose an image",
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (item: MediaItem) => void;
  folder: MediaFolder;
  title?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await listMedia();
    setItems(res.items);
    setError(res.ok ? null : (res.message ?? "Could not load the library."));
    setLoading(false);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      void load();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, load]);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    const res = await uploadImage(files[0], folder);
    setUploading(false);
    if (!res.ok || !res.media) {
      setError(res.message ?? "Upload failed.");
      return;
    }
    onSelect(res.media);
    onClose();
  }

  const shown = query ? items.filter((i) => `${i.fileName} ${i.altText ?? ""}`.toLowerCase().includes(query.toLowerCase())) : items;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={onClose}
      className="m-auto w-[min(920px,calc(100vw-2rem))] rounded-panel border border-line-strong bg-surface p-0 text-fg shadow-[0_40px_80px_-20px_rgb(0_0_0/0.9)] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
        <h2 className="text-[15px] font-medium">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="inline-flex size-8 items-center justify-center rounded-control text-fg-2 hover:bg-raised hover:text-fg">
          <X className="size-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
        <label className="relative flex-1">
          <span className="sr-only">Search images</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-steel" strokeWidth={1.5} aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            placeholder="Search"
            className="h-9 w-full rounded-control border border-line bg-raised pl-9 pr-3 text-sm text-fg placeholder:text-fg-3 focus:border-silver/50 focus:outline-none"
          />
        </label>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/x-icon"
          className="sr-only"
          onChange={(e) => {
            void onFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <Button size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? <LoaderCircle className="animate-spin" /> : <Upload />}
          {uploading ? "Uploading" : "Upload new"}
        </Button>
      </div>

      {error && <p className="border-b border-line bg-danger/10 px-5 py-2.5 text-sm text-[#ffb3b5]">{error}</p>}

      <div className="max-h-[60vh] overflow-y-auto p-5">
        {loading ? (
          <p className="flex items-center gap-2 text-sm text-fg-2">
            <LoaderCircle className="size-4 animate-spin" /> Loading library
          </p>
        ) : shown.length === 0 ? (
          <div className="flex flex-col items-start gap-2 py-6 text-sm text-fg-2">
            <ImageIcon className="size-5 text-steel" strokeWidth={1.5} />
            {items.length === 0 ? "The library is empty. Upload the first image." : "No images match that search."}
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {shown.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="group block w-full overflow-hidden rounded-control border border-line bg-raised text-left transition-colors duration-150 ease-soft hover:border-silver/50 focus-visible:border-accent"
                >
                  <span className="relative block aspect-[4/3] bg-surface">
                    <Thumb src={item.publicUrl} alt={item.altText ?? ""} />
                    <span className="absolute right-2 top-2 hidden size-6 items-center justify-center rounded-full bg-black/70 text-fg group-hover:inline-flex">
                      <Check className="size-3.5" />
                    </span>
                  </span>
                  <span className="block truncate px-2.5 pt-2 text-label text-fg">{item.fileName}</span>
                  <span className="block px-2.5 pb-2 font-mono text-[11px] text-fg-3">
                    {item.width && item.height ? `${item.width}×${item.height} · ` : ""}
                    {formatBytes(item.sizeBytes)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
