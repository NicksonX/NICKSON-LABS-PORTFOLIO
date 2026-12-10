"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { SubmitBar } from "@/components/admin/actions";
import { IconButton, MediaField } from "@/components/admin/media-field";
import { Panel } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Switch, Textarea, controlClasses } from "@/components/ui/field";
import { useActionForm } from "@/hooks/use-action-form";
import { saveAvailability, saveProfile, saveSettings } from "@/lib/actions/profile";
import { cn } from "@/lib/utils";
import type { Principle, Profile, SiteSettings, SocialLink } from "@/types/content";

/** Editable list of { a, b } pairs submitted as JSON through a hidden input. */
function PairList<T extends Record<string, string>>({
  name,
  initial,
  fields,
  empty,
  addLabel,
  max,
}: {
  name: string;
  initial: T[];
  fields: { key: keyof T & string; label: string; placeholder?: string; multiline?: boolean; mono?: boolean }[];
  empty: T;
  addLabel: string;
  max: number;
}) {
  const [items, setItems] = useState<T[]>(initial);
  const move = (i: number, d: number) =>
    setItems((list) => {
      const next = [...list];
      const t = i + d;
      if (t < 0 || t >= next.length) return list;
      [next[i], next[t]] = [next[t], next[i]];
      return next;
    });

  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name={name} value={JSON.stringify(items)} />
      {items.map((item, i) => (
        <div key={i} className="flex gap-2 rounded-control border border-line bg-raised p-3">
          <div className="grid flex-1 gap-2">
            {fields.map((f) =>
              f.multiline ? (
                <textarea
                  key={f.key}
                  aria-label={`${f.label} ${i + 1}`}
                  placeholder={f.placeholder ?? f.label}
                  value={item[f.key]}
                  rows={2}
                  onChange={(e) => setItems((list) => list.map((x, j) => (j === i ? { ...x, [f.key]: e.target.value } : x)))}
                  className={cn(controlClasses, "resize-y py-2 text-sm leading-6")}
                />
              ) : (
                <input
                  key={f.key}
                  aria-label={`${f.label} ${i + 1}`}
                  placeholder={f.placeholder ?? f.label}
                  value={item[f.key]}
                  onChange={(e) => setItems((list) => list.map((x, j) => (j === i ? { ...x, [f.key]: e.target.value } : x)))}
                  className={cn(controlClasses, "h-9 text-sm", f.mono && "font-mono")}
                />
              ),
            )}
          </div>
          <div className="flex flex-col gap-1">
            <IconButton label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
              <ArrowUp />
            </IconButton>
            <IconButton label="Move down" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
              <ArrowDown />
            </IconButton>
            <IconButton label="Remove" tone="danger" onClick={() => setItems((list) => list.filter((_, j) => j !== i))}>
              <Trash2 />
            </IconButton>
          </div>
        </div>
      ))}
      {items.length < max && (
        <div>
          <Button size="sm" variant="secondary" onClick={() => setItems((list) => [...list, { ...empty }])}>
            <Plus />
            {addLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const { state, pending, formAction, onSubmit, errors } = useActionForm(saveProfile);

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <Panel title="Identity">
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="name" label="Name" error={errors.name}>
            <Input id="name" defaultValue={profile.name} maxLength={80} error={errors.name} />
          </Field>
          <Field id="brand_name" label="Brand name" error={errors.brand_name}>
            <Input id="brand_name" defaultValue={profile.brandName} maxLength={80} error={errors.brand_name} />
          </Field>
          <Field
            id="title"
            label="Professional title"
            error={errors.title}
            hint="Separate several titles with |. The first one is used as your main role."
            className="md:col-span-2"
          >
            <Input id="title" hasHint defaultValue={profile.title} maxLength={160} error={errors.title} />
          </Field>
          <Field id="location" label="Location" optional error={errors.location} className="md:col-span-2">
            <Input id="location" defaultValue={profile.location ?? ""} maxLength={120} error={errors.location} />
          </Field>
        </div>
      </Panel>

      <Panel title="Photograph" description="Shown in the hero. A portrait in 4:5 proportions works best.">
        <MediaField
          name="photo_url"
          label="Profile photograph"
          folder="profile"
          aspect="aspect-[4/5]"
          defaultValue={profile.photoUrl}
          altName="photo_alt"
          altDefault={profile.photoAlt}
          error={errors.photo_url}
        />
      </Panel>

      <Panel title="Introduction and biography">
        <div className="grid gap-5">
          <Field id="headline" label="Hero headline" error={errors.headline}>
            <Input id="headline" defaultValue={profile.headline} maxLength={160} error={errors.headline} />
          </Field>
          <Field id="intro" label="Short introduction" error={errors.intro} hint="Under the headline and on the CV card.">
            <Textarea id="intro" rows={3} hasHint maxLength={600} defaultValue={profile.intro} error={errors.intro} />
          </Field>
          <Field id="bio" label="Biography" error={errors.bio} hint="About section. Leave a blank line between paragraphs.">
            <Textarea id="bio" rows={10} hasHint maxLength={6000} defaultValue={profile.bio} error={errors.bio} />
          </Field>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-fg-2">How I work</span>
            <p className="text-label text-fg-3">Short principles shown beside the biography.</p>
            <PairList<{ title: string; body: string }>
              name="principles"
              initial={profile.principles.map((p: Principle) => ({ title: p.title, body: p.body }))}
              fields={[
                { key: "title", label: "Title" },
                { key: "body", label: "Description", multiline: true },
              ]}
              empty={{ title: "", body: "" }}
              addLabel="Add principle"
              max={12}
            />
            {errors.principles && <p className="text-label text-[#ff8b8f]">{errors.principles}</p>}
          </div>
        </div>
      </Panel>

      <Panel title="Process" description="The steps shown in the “How a project runs” section, in order.">
        <PairList<{ title: string; body: string }>
          name="process_steps"
          initial={profile.processSteps.map((p: Principle) => ({ title: p.title, body: p.body }))}
          fields={[
            { key: "title", label: "Step" },
            { key: "body", label: "Description", multiline: true },
          ]}
          empty={{ title: "", body: "" }}
          addLabel="Add step"
          max={8}
        />
        {errors.process_steps && <p className="mt-2 text-label text-[#ff8b8f]">{errors.process_steps}</p>}
      </Panel>

      <Panel title="Contact">
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="primary_email" label="Primary email" error={errors.primary_email}>
            <Input id="primary_email" type="email" defaultValue={profile.primaryEmail} error={errors.primary_email} />
          </Field>
          <Field id="secondary_email" label="Secondary email" optional error={errors.secondary_email}>
            <Input id="secondary_email" type="email" defaultValue={profile.secondaryEmail ?? ""} error={errors.secondary_email} />
          </Field>
          <Field id="phone" label="Phone and WhatsApp number" optional error={errors.phone}>
            <Input id="phone" type="tel" inputMode="tel" placeholder="+234 801 234 5678" defaultValue={profile.phone ?? ""} error={errors.phone} />
          </Field>
        </div>
        <SubmitBar pending={pending} state={state} label="Save profile" />
      </Panel>
    </form>
  );
}

export function AvailabilityForm({ profile }: { profile: Profile }) {
  const { state, pending, formAction, onSubmit, errors } = useActionForm(saveAvailability);
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate>
      <Panel title="Availability" description="The status line at the top of the hero.">
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="availability_status" label="Status" error={errors.availability_status}>
            <Select id="availability_status" defaultValue={profile.availabilityStatus}>
              <option value="available">Available for work</option>
              <option value="limited">Limited availability</option>
              <option value="unavailable">Not taking new work</option>
            </Select>
          </Field>
          <Field id="availability_note" label="Note" optional error={errors.availability_note}>
            <Input id="availability_note" defaultValue={profile.availabilityNote ?? ""} maxLength={120} placeholder="Open to remote opportunities" />
          </Field>
        </div>
        <SubmitBar pending={pending} state={state} label="Save availability" />
      </Panel>
    </form>
  );
}

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const { state, pending, formAction, onSubmit, errors } = useActionForm(saveSettings);

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <Panel title="Search and sharing" description="Title and description used by search engines and link previews.">
        <div className="grid gap-5">
          <Field id="site_title" label="Website title" error={errors.site_title}>
            <Input id="site_title" defaultValue={settings.siteTitle} maxLength={120} error={errors.site_title} />
          </Field>
          <Field id="meta_description" label="Meta description" error={errors.meta_description} hint="Aim for 140 to 160 characters.">
            <Textarea id="meta_description" rows={3} hasHint maxLength={320} defaultValue={settings.metaDescription} error={errors.meta_description} />
          </Field>
          <Field id="seo_keywords" label="Keywords" optional error={errors.seo_keywords} hint="Comma separated.">
            <Input id="seo_keywords" hasHint defaultValue={settings.seoKeywords.join(", ")} />
          </Field>
          <MediaField
            name="favicon_url"
            label="Favicon"
            folder="site"
            aspect="aspect-square"
            defaultValue={settings.faviconUrl}
            error={errors.favicon_url}
            hint="A square PNG or ICO, 512×512 recommended. Leave empty to use the built-in NICKSON LABS icon."
          />
        </div>
      </Panel>

      <Panel title="Social links" description="Shown in the contact section and footer. GitHub, X and LinkedIn get their own icons.">
        <PairList<SocialLink & Record<string, string>>
          name="social_links"
          initial={settings.socialLinks.map((l) => ({ label: l.label, url: l.url }))}
          fields={[
            { key: "label", label: "Label", placeholder: "GitHub" },
            { key: "url", label: "URL", placeholder: "https://", mono: true },
          ]}
          empty={{ label: "", url: "" }}
          addLabel="Add link"
          max={12}
        />
        {errors.social_links && <p className="mt-2 text-label text-[#ff8b8f]">{errors.social_links}</p>}
      </Panel>

      <Panel title="Footer and sections">
        <div className="grid gap-5">
          <Field id="footer_text" label="Footer text" optional error={errors.footer_text}>
            <Textarea id="footer_text" rows={2} maxLength={280} defaultValue={settings.footerText ?? ""} />
          </Field>
          <Switch id="contact_form_enabled" label="Contact form" description="When off, visitors see your email address instead." defaultChecked={settings.contactFormEnabled} />
          <Switch id="show_testimonials" label="Testimonials section" description="Only appears when at least one testimonial is published." defaultChecked={settings.showTestimonials} />
        </div>
        <SubmitBar pending={pending} state={state} label="Save settings" />
      </Panel>
    </form>
  );
}
