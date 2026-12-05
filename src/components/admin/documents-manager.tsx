"use client";

import { ExternalLink, FileText, LoaderCircle, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";

import { ConfirmAction } from "@/components/admin/actions";
import { IconButton } from "@/components/admin/media-field";
import { EmptyState, FormMessage, Panel, StatusPill } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Field, Switch, controlClasses } from "@/components/ui/field";
import { deleteDocument, publishDocument, unpublishDocument } from "@/lib/actions/documents";
import { uploadCv } from "@/lib/upload-client";
import { cn, formatBytes, formatDate } from "@/lib/utils";
import type { ActionState } from "@/types/actions";
import type { CvDocument } from "@/types/content";

export function DocumentsManager({ documents, staticFallback }: { documents: CvDocument[]; staticFallback: boolean }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [publish, setPublish] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<ActionState>(null);
  const [pending, startTransition] = useTransition();
  const current = documents.find((d) => d.isCurrent);

  async function upload() {
    if (!file) return;
    setUploading(true);
    const res = await uploadCv(file, title.trim() || file.name.replace(/\.pdf$/i, ""), publish);
    setUploading(false);
    setStatus(res);
    if (res?.ok) {
      setFile(null);
      setTitle("");
    }
    router.refresh();
  }

  const run = (fn: () => Promise<ActionState>) =>
    startTransition(async () => {
      setStatus(await fn());
      router.refresh();
    });

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
      <Panel
        title="Your CVs"
        description={
          current
            ? "The published CV is what the Download CV button on the site serves."
            : staticFallback
              ? "No CV is published here, so the site uses public/documents/nickson-cv.pdf."
              : "No CV is published, so the site offers the web resume instead."
        }
      >
        <FormMessage state={status} className="mb-4" />
        {documents.length === 0 ? (
          <EmptyState title="No CV uploaded">Upload a PDF to give visitors a Download CV button.</EmptyState>
        ) : (
          <ul className="flex flex-col divide-y divide-line">
            {documents.map((doc) => (
              <li key={doc.id} className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                <span className="plate inline-flex size-10 shrink-0 items-center justify-center rounded-control border border-line text-fg-2">
                  <FileText className="size-4" strokeWidth={1.5} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 truncate text-sm text-fg">
                    {doc.title}
                    {doc.isCurrent && <StatusPill tone="live">Published</StatusPill>}
                  </p>
                  <p className="font-mono text-[11px] text-fg-3">
                    {doc.fileName} · {formatBytes(doc.sizeBytes)} · {formatDate(doc.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {doc.isCurrent ? (
                    <Button size="sm" variant="ghost" onClick={() => run(() => unpublishDocument(doc.id))} disabled={pending}>
                      Unpublish
                    </Button>
                  ) : (
                    <Button size="sm" variant="secondary" onClick={() => run(() => publishDocument(doc.id))} disabled={pending}>
                      Publish
                    </Button>
                  )}
                  <a
                    href={doc.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Preview ${doc.title}`}
                    title="Preview"
                    className="inline-flex size-8 items-center justify-center rounded-control text-fg-2 hover:bg-raised-2 hover:text-fg"
                  >
                    <ExternalLink className="size-4" strokeWidth={1.5} />
                  </a>
                  <ConfirmAction
                    title={`Delete “${doc.title}”?`}
                    body={doc.isCurrent ? "This is the published CV. After deleting, the site falls back to the web resume." : "The PDF is removed from storage."}
                    action={() => deleteDocument(doc.id)}
                    onDone={setStatus}
                    trigger={(open) => (
                      <IconButton label={`Delete ${doc.title}`} tone="danger" onClick={open}>
                        <Trash2 />
                      </IconButton>
                    )}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Upload a CV" description="PDF, up to 10 MB. Uploading and publishing replaces the current one on the site.">
        <div className="flex flex-col gap-5">
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setFile(f);
              if (f && !title) setTitle(f.name.replace(/\.pdf$/i, ""));
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="plate flex flex-col items-center justify-center gap-2 rounded-card border border-dashed border-line-strong px-4 py-8 text-sm text-fg-2 transition-colors duration-150 ease-soft hover:border-silver/50 hover:text-fg"
          >
            <Upload className="size-5 text-steel" strokeWidth={1.5} />
            {file ? `${file.name} · ${formatBytes(file.size)}` : "Choose a PDF"}
          </button>
          <Field id="cv-title" label="Title">
            <input id="cv-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} placeholder="CV, December 2026" className={cn(controlClasses, "h-11")} />
          </Field>
          <Switch id="cv-publish" label="Publish after upload" checked={publish} onChange={(e) => setPublish(e.target.checked)} />
          <Button onClick={upload} disabled={!file || uploading}>
            {uploading && <LoaderCircle className="animate-spin" />}
            {uploading ? "Uploading" : "Upload CV"}
          </Button>
        </div>
      </Panel>
    </div>
  );
}
