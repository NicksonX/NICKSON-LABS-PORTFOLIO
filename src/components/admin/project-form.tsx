"use client";

import { useState } from "react";

import { SubmitBar } from "@/components/admin/actions";
import { GalleryField, MediaField } from "@/components/admin/media-field";
import { Panel } from "@/components/admin/ui";
import { Field, Input, Select, Switch, Textarea } from "@/components/ui/field";
import { useActionForm } from "@/hooks/use-action-form";
import { saveProject } from "@/lib/actions/projects";
import { slugify } from "@/lib/utils";
import type { Project } from "@/types/content";

export function ProjectForm({ project, categories }: { project?: Project | null; categories: string[] }) {
  const { state, pending, formAction, onSubmit, errors } = useActionForm(saveProject);
  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <input type="hidden" name="id" value={project?.id ?? ""} />

      <div className="flex min-w-0 flex-col gap-6">
        <Panel title="Basics">
          <div className="grid gap-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field id="title" label="Project name" error={errors.title}>
                <Input
                  id="title"
                  value={title}
                  maxLength={120}
                  required
                  error={errors.title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!slugTouched) setSlug(slugify(e.target.value));
                  }}
                />
              </Field>
              <Field id="slug" label="Slug" error={errors.slug} hint={`Public address: /projects/${slug || "your-project"}`}>
                <Input
                  id="slug"
                  value={slug}
                  maxLength={100}
                  required
                  hasHint
                  error={errors.slug}
                  className="font-mono text-sm"
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                  }}
                />
              </Field>
            </div>
            <Field id="short_description" label="Short description" error={errors.short_description} hint="One or two sentences for cards and search results. Up to 300 characters.">
              <Textarea id="short_description" rows={3} maxLength={300} required hasHint defaultValue={project?.shortDescription ?? ""} error={errors.short_description} />
            </Field>
            <Field
              id="full_description"
              label="Full description"
              optional
              error={errors.full_description}
              hint="Shown on the project page. Start a line with ## for a subheading and - for a bullet. Leave a blank line between paragraphs."
            >
              <Textarea id="full_description" rows={12} hasHint defaultValue={project?.fullDescription ?? ""} error={errors.full_description} className="font-mono text-sm leading-6" />
            </Field>
          </div>
        </Panel>

        <Panel title="Images" description="Pick from the media library or upload. Files are stored in Supabase Storage and survive redeploys.">
          <div className="grid gap-8">
            <MediaField
              name="thumbnail_url"
              label="Thumbnail"
              folder="projects"
              defaultValue={project?.thumbnailUrl}
              altName="thumbnail_alt"
              altDefault={project?.thumbnailAlt}
              error={errors.thumbnail_url}
              hint="Shown on cards and as the social preview. 16:10 works best, at least 1600px wide."
            />
            <div className="flex flex-col gap-2">
              <span className="text-sm text-fg-2">Screenshots</span>
              <GalleryField
                name="gallery"
                error={errors.gallery}
                defaultValue={(project?.images ?? []).map((img) => ({
                  image_url: img.imageUrl,
                  alt_text: img.altText ?? "",
                  caption: img.caption ?? "",
                }))}
              />
            </div>
          </div>
        </Panel>

        <Panel title="Details">
          <div className="grid gap-5 md:grid-cols-2">
            <Field id="category" label="Category" optional error={errors.category}>
              <Input id="category" list="project-categories" maxLength={60} defaultValue={project?.category ?? ""} error={errors.category} />
              <datalist id="project-categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field id="completed_on" label="Completion date" optional error={errors.completed_on}>
              <Input id="completed_on" type="date" defaultValue={project?.completedOn ?? ""} error={errors.completed_on} />
            </Field>
            <Field id="technologies" label="Technologies" optional error={errors.technologies} hint="Comma separated, e.g. Next.js, TypeScript, Supabase" className="md:col-span-2">
              <Input id="technologies" hasHint defaultValue={(project?.technologies ?? []).join(", ")} error={errors.technologies} />
            </Field>
            <Field id="live_url" label="Live website URL" optional error={errors.live_url}>
              <Input id="live_url" type="url" inputMode="url" placeholder="https://" defaultValue={project?.liveUrl ?? ""} error={errors.live_url} />
            </Field>
            <Field id="github_url" label="GitHub repository URL" optional error={errors.github_url}>
              <Input id="github_url" type="url" inputMode="url" placeholder="https://github.com/" defaultValue={project?.githubUrl ?? ""} error={errors.github_url} />
            </Field>
          </div>
        </Panel>
      </div>

      <div className="flex flex-col gap-6 xl:sticky xl:top-6 xl:self-start">
        <Panel title="Publishing">
          <div className="grid gap-5">
            <Field id="status" label="Visibility" error={errors.status} hint="Drafts are only visible here.">
              <Select id="status" defaultValue={project?.status ?? "draft"} error={errors.status}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Select>
            </Field>
            <Field id="build_status" label="Build status" error={errors.build_status}>
              <Select id="build_status" defaultValue={project?.buildStatus ?? "completed"} error={errors.build_status}>
                <option value="completed">Completed</option>
                <option value="in_progress">In progress</option>
              </Select>
            </Field>
            <Switch id="is_featured" label="Featured on the home page" defaultChecked={project?.isFeatured ?? false} />
          </div>
          <SubmitBar pending={pending} state={state} label={project ? "Save project" : "Create project"} />
        </Panel>
      </div>
    </form>
  );
}
