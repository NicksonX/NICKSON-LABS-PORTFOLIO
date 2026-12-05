"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";

import { SubmitBar } from "@/components/admin/actions";
import { MediaField } from "@/components/admin/media-field";
import { Panel } from "@/components/admin/ui";
import { buttonClasses } from "@/components/ui/button";
import { Field, Input, Select, Switch, Textarea } from "@/components/ui/field";
import { SERVICE_ICONS } from "@/components/ui/service-icon";
import { SERVICE_ICON_KEYS, SKILL_CATEGORIES } from "@/data/site";
import { useActionForm } from "@/hooks/use-action-form";
import { saveCollectionItem, type CollectionKey } from "@/lib/actions/collections";
import type { Education, Experience, Service, Skill, Testimonial } from "@/types/content";

type Errors = Record<string, string>;

function CollectionForm({
  collection,
  id,
  title,
  cancelHref,
  children,
}: {
  collection: CollectionKey;
  id?: string;
  title: string;
  cancelHref: string;
  children: (errors: Errors) => ReactNode;
}) {
  const action = useMemo(() => saveCollectionItem.bind(null, collection), [collection]);
  const { state, pending, formAction, onSubmit, errors } = useActionForm(action);
  // After adding a new item the fields remount empty, ready for the next one
  const round = state?.ok && !id ? (state.id ?? "added") : "form";

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate>
      <input type="hidden" name="id" value={id ?? ""} />
      <Panel
        title={title}
        actions={
          id ? (
            <Link href={cancelHref} className={buttonClasses("ghost", "sm")}>
              New instead
            </Link>
          ) : undefined
        }
      >
        <div key={round} className="grid gap-5">
          {children(errors)}
        </div>
        <SubmitBar pending={pending} state={state} label={id ? "Save changes" : "Add"} />
      </Panel>
    </form>
  );
}

export function SkillForm({ skill }: { skill?: Skill | null }) {
  return (
    <CollectionForm key={skill?.id ?? "new"} collection="skills" id={skill?.id} title={skill ? "Edit skill" : "Add a skill"} cancelHref="/admin/skills">
      {(errors) => (
        <>
          <Field id="name" label="Skill name" error={errors.name}>
            <Input id="name" defaultValue={skill?.name ?? ""} maxLength={60} placeholder="TypeScript" error={errors.name} />
          </Field>
          <Field id="category" label="Category" error={errors.category}>
            <Select id="category" defaultValue={skill?.category ?? "frontend"}>
              {SKILL_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="note" label="What it is used for" optional error={errors.note} hint="One line, shown under the name on the site.">
            <Input id="note" hasHint defaultValue={skill?.note ?? ""} maxLength={240} error={errors.note} />
          </Field>
          <Switch id="is_enabled" label="Show on the website" defaultChecked={skill?.isEnabled ?? true} />
        </>
      )}
    </CollectionForm>
  );
}

export function ServiceForm({ service }: { service?: Service | null }) {
  return (
    <CollectionForm key={service?.id ?? "new"} collection="services" id={service?.id} title={service ? "Edit service" : "Add a service"} cancelHref="/admin/services">
      {(errors) => (
        <>
          <Field id="title" label="Title" error={errors.title}>
            <Input id="title" defaultValue={service?.title ?? ""} maxLength={80} error={errors.title} />
          </Field>
          <Field id="description" label="Description" error={errors.description}>
            <Textarea id="description" rows={4} maxLength={600} defaultValue={service?.description ?? ""} error={errors.description} />
          </Field>
          <Field id="icon" label="Icon" error={errors.icon} hint="Used when no image is set.">
            <Select id="icon" defaultValue={service?.icon ?? "layers"}>
              {SERVICE_ICON_KEYS.map((key) => (
                <option key={key} value={key}>
                  {SERVICE_ICONS[key].label}
                </option>
              ))}
            </Select>
          </Field>
          <MediaField name="image_url" label="Image or icon" folder="services" aspect="aspect-square" defaultValue={service?.imageUrl} error={errors.image_url} hint="Optional. Replaces the line icon." />
          <Switch id="is_published" label="Published" defaultChecked={service?.isPublished ?? true} />
        </>
      )}
    </CollectionForm>
  );
}

const monthValue = (date: string | null | undefined) => (date ? date.slice(0, 7) : "");

export function ExperienceForm({ item }: { item?: Experience | null }) {
  return (
    <CollectionForm key={item?.id ?? "new"} collection="experiences" id={item?.id} title={item ? "Edit experience" : "Add experience"} cancelHref="/admin/experience">
      {(errors) => (
        <>
          <Field id="role" label="Job title" error={errors.role}>
            <Input id="role" defaultValue={item?.role ?? ""} maxLength={120} error={errors.role} />
          </Field>
          <Field id="organization" label="Organization" error={errors.organization}>
            <Input id="organization" defaultValue={item?.organization ?? ""} maxLength={120} error={errors.organization} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="employment_type" label="Employment type" optional error={errors.employment_type}>
              <Input id="employment_type" defaultValue={item?.employmentType ?? ""} maxLength={60} placeholder="Full-time, contract…" />
            </Field>
            <Field id="location" label="Location" optional error={errors.location}>
              <Input id="location" defaultValue={item?.location ?? ""} maxLength={120} />
            </Field>
            <Field id="start_date" label="Start" error={errors.start_date}>
              <Input id="start_date" type="month" defaultValue={monthValue(item?.startDate)} error={errors.start_date} />
            </Field>
            <Field id="end_date" label="End" optional error={errors.end_date}>
              <Input id="end_date" type="month" defaultValue={monthValue(item?.endDate)} error={errors.end_date} />
            </Field>
          </div>
          <Switch id="is_current" label="I currently work here" description="Shows “Present” and ignores the end date." defaultChecked={item?.isCurrent ?? false} />
          <Field id="description" label="Description" optional error={errors.description}>
            <Textarea id="description" rows={4} maxLength={4000} defaultValue={item?.description ?? ""} />
          </Field>
          <Field id="highlights" label="Highlights" optional hint="One per line." error={errors.highlights}>
            <Textarea id="highlights" rows={4} hasHint defaultValue={(item?.highlights ?? []).join("\n")} />
          </Field>
          <Switch id="is_published" label="Published" defaultChecked={item?.isPublished ?? true} />
        </>
      )}
    </CollectionForm>
  );
}

export function EducationForm({ item }: { item?: Education | null }) {
  return (
    <CollectionForm key={item?.id ?? "new"} collection="education" id={item?.id} title={item ? "Edit education" : "Add education"} cancelHref="/admin/education">
      {(errors) => (
        <>
          <Field id="institution" label="Institution" error={errors.institution}>
            <Input id="institution" defaultValue={item?.institution ?? ""} maxLength={160} error={errors.institution} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="qualification" label="Qualification" optional error={errors.qualification}>
              <Input id="qualification" defaultValue={item?.qualification ?? ""} maxLength={160} />
            </Field>
            <Field id="field_of_study" label="Field of study" optional error={errors.field_of_study}>
              <Input id="field_of_study" defaultValue={item?.fieldOfStudy ?? ""} maxLength={160} />
            </Field>
            <Field id="start_date" label="Start" optional error={errors.start_date}>
              <Input id="start_date" type="month" defaultValue={monthValue(item?.startDate)} error={errors.start_date} />
            </Field>
            <Field id="end_date" label="End" optional error={errors.end_date}>
              <Input id="end_date" type="month" defaultValue={monthValue(item?.endDate)} error={errors.end_date} />
            </Field>
          </div>
          <Field id="courses" label="Courses" optional hint="One per line." error={errors.courses}>
            <Textarea id="courses" rows={4} hasHint defaultValue={(item?.courses ?? []).join("\n")} />
          </Field>
          <Field id="description" label="Description" optional error={errors.description}>
            <Textarea id="description" rows={3} maxLength={4000} defaultValue={item?.description ?? ""} />
          </Field>
          <Switch id="is_published" label="Published" defaultChecked={item?.isPublished ?? true} />
        </>
      )}
    </CollectionForm>
  );
}

export function TestimonialForm({ item }: { item?: Testimonial | null }) {
  return (
    <CollectionForm key={item?.id ?? "new"} collection="testimonials" id={item?.id} title={item ? "Edit testimonial" : "Add a testimonial"} cancelHref="/admin/testimonials">
      {(errors) => (
        <>
          <Field id="author_name" label="Name" error={errors.author_name}>
            <Input id="author_name" defaultValue={item?.authorName ?? ""} maxLength={120} error={errors.author_name} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="author_role" label="Role" optional error={errors.author_role}>
              <Input id="author_role" defaultValue={item?.authorRole ?? ""} maxLength={120} />
            </Field>
            <Field id="company" label="Company" optional error={errors.company}>
              <Input id="company" defaultValue={item?.company ?? ""} maxLength={120} />
            </Field>
          </div>
          <Field id="quote" label="Testimonial" error={errors.quote} hint="Only add words the person actually wrote, with their permission.">
            <Textarea id="quote" rows={5} hasHint maxLength={1200} defaultValue={item?.quote ?? ""} error={errors.quote} />
          </Field>
          <MediaField name="avatar_url" label="Photo" folder="testimonials" aspect="aspect-square" defaultValue={item?.avatarUrl} error={errors.avatar_url} hint="Optional." />
          <Switch id="is_published" label="Published" description="New testimonials start hidden." defaultChecked={item?.isPublished ?? false} />
        </>
      )}
    </CollectionForm>
  );
}
