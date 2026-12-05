"use client";

import { ArrowDown, ArrowUp, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";

import { MediaPicker, Thumb } from "@/components/admin/media-picker";
import { Button } from "@/components/ui/button";
import { controlClasses } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import type { MediaFolder } from "@/types/content";

/**
 * Single image input backed by the media library. Submits the chosen image
 * URL through a hidden input, so it works inside any Server Action form.
 */
export function MediaField({
  name,
  label,
  defaultValue,
  folder,
  hint,
  error,
  aspect = "aspect-[16/10]",
  altName,
  altDefault,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  folder: MediaFolder;
  hint?: string;
  error?: string;
  aspect?: string;
  altName?: string;
  altDefault?: string | null;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [alt, setAlt] = useState(altDefault ?? "");
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm text-fg-2">{label}</span>
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className={cn("ticks ticks-tight relative w-full max-w-[260px] shrink-0 overflow-visible", aspect)}>
          <div className="plate absolute inset-0 overflow-hidden rounded-control border border-line">
            {value ? (
              <Thumb src={value} alt={alt} />
            ) : (
              <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-label text-fg-3">
                <ImageIcon className="size-5 text-steel" strokeWidth={1.5} aria-hidden="true" />
                No image
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
              {value ? "Replace image" : "Choose or upload"}
            </Button>
            {value && (
              <Button size="sm" variant="ghost" onClick={() => setValue("")}>
                Remove
              </Button>
            )}
          </div>
          {altName && (
            <label className="flex flex-col gap-1.5">
              <span className="text-label text-fg-3">Description for screen readers</span>
              <input
                name={altName}
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                maxLength={300}
                className={cn(controlClasses, "h-9 text-sm")}
              />
            </label>
          )}
          {error ? <p className="text-label text-[#ff8b8f]">{error}</p> : hint ? <p className="text-label text-fg-3">{hint}</p> : null}
        </div>
      </div>
      <MediaPicker
        open={open}
        onClose={() => setOpen(false)}
        folder={folder}
        onSelect={(item) => {
          setValue(item.publicUrl);
          if (altName && !alt && item.altText) setAlt(item.altText);
        }}
      />
    </div>
  );
}

export interface GalleryItem {
  image_url: string;
  alt_text: string;
  caption: string;
}

/** Ordered list of project screenshots with alt text and captions. */
export function GalleryField({ name, defaultValue, error }: { name: string; defaultValue: GalleryItem[]; error?: string }) {
  const [items, setItems] = useState<GalleryItem[]>(defaultValue);
  const [open, setOpen] = useState(false);

  const update = (index: number, patch: Partial<GalleryItem>) =>
    setItems((list) => list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const move = (index: number, delta: number) =>
    setItems((list) => {
      const next = [...list];
      const target = index + delta;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name={name} value={JSON.stringify(items)} />
      {items.length === 0 ? (
        <p className="rounded-control border border-dashed border-line-strong px-4 py-6 text-sm text-fg-3">
          No screenshots yet. Add images from the library or upload new ones.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {items.map((item, i) => (
            <li key={`${item.image_url}-${i}`} className="flex flex-col gap-3 rounded-control border border-line bg-raised p-3 sm:flex-row sm:items-center">
              <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[6px] border border-line sm:w-36">
                <Thumb src={item.image_url} alt={item.alt_text} />
              </div>
              <div className="grid flex-1 gap-2">
                <input
                  aria-label={`Screenshot ${i + 1} description`}
                  placeholder="Description for screen readers"
                  value={item.alt_text}
                  maxLength={300}
                  onChange={(e) => update(i, { alt_text: e.target.value })}
                  className={cn(controlClasses, "h-9 text-sm")}
                />
                <input
                  aria-label={`Screenshot ${i + 1} caption`}
                  placeholder="Caption (optional)"
                  value={item.caption}
                  maxLength={300}
                  onChange={(e) => update(i, { caption: e.target.value })}
                  className={cn(controlClasses, "h-9 text-sm")}
                />
              </div>
              <div className="flex gap-1 sm:flex-col">
                <IconButton label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                  <ArrowUp />
                </IconButton>
                <IconButton label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
                  <ArrowDown />
                </IconButton>
                <IconButton label="Remove screenshot" onClick={() => setItems((list) => list.filter((_, x) => x !== i))}>
                  <Trash2 />
                </IconButton>
              </div>
            </li>
          ))}
        </ol>
      )}
      {error && <p className="text-label text-[#ff8b8f]">{error}</p>}
      <div>
        <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
          <Plus />
          Add screenshot
        </Button>
      </div>
      <MediaPicker
        open={open}
        onClose={() => setOpen(false)}
        folder="projects"
        title="Add a screenshot"
        onSelect={(media) => setItems((list) => [...list, { image_url: media.publicUrl, alt_text: media.altText ?? "", caption: "" }])}
      />
    </div>
  );
}

export function IconButton({
  label,
  children,
  onClick,
  disabled,
  type = "button",
  tone = "default",
}: {
  label: string;
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  tone?: "default" | "danger";
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-control text-fg-2 transition-colors duration-150 ease-soft disabled:pointer-events-none disabled:opacity-30 [&_svg]:size-4 [&_svg]:stroke-[1.5]",
        tone === "danger" ? "hover:bg-danger/15 hover:text-[#ff8b8f]" : "hover:bg-raised-2 hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}
