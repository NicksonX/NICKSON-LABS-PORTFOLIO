import { z } from "zod";

import { SERVICE_ICON_KEYS } from "@/data/site";

/**
 * Input validation for every form. The database enforces the same limits
 * with CHECK constraints; validating here gives friendly per-field errors.
 */

// --- helpers ------------------------------------------------------------------

/** Turns FormData into a plain object; checkboxes become booleans later. */
export function formToObject(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (typeof value === "string" && !key.startsWith("$ACTION")) out[key] = value;
  });
  return out;
}

/** First error message per field, keyed by the top-level field name. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

const text = (label: string, max: number) =>
  z
    .string({ message: `${label} is required` })
    .trim()
    .min(1, { message: `${label} is required` })
    .max(max, { message: `${label} must be ${max} characters or fewer` });

const optionalText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, { message: `${label} must be ${max} characters or fewer` })
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null));

const isHttpUrl = (v: string) => {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
};

const optionalUrl = (label: string) =>
  z
    .string()
    .trim()
    .max(500, { message: `${label} is too long` })
    .optional()
    .refine((v) => !v || isHttpUrl(v), { message: `${label} must start with https://` })
    .transform((v) => (v && v.length > 0 ? v : null));

/** An image reference: a site path like /images/x.jpg or an http(s) URL. */
const optionalImage = z
  .string()
  .trim()
  .max(600)
  .optional()
  .refine((v) => !v || v.startsWith("/") || isHttpUrl(v), { message: "Choose an image from the library" })
  .transform((v) => (v && v.length > 0 ? v : null));

const email = (label: string) =>
  z
    .string({ message: `${label} is required` })
    .trim()
    .toLowerCase()
    .min(1, { message: `${label} is required` })
    .max(254, { message: `${label} is too long` })
    .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, { message: "Enter a valid email address" });

const optionalEmail = (label: string) =>
  z
    .string()
    .trim()
    .toLowerCase()
    .max(254, { message: `${label} is too long` })
    .optional()
    .refine((v) => !v || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), { message: "Enter a valid email address" })
    .transform((v) => (v && v.length > 0 ? v : null));

const checkbox = z
  .string()
  .optional()
  .transform((v) => v === "on" || v === "true" || v === "1");

const optionalDate = (label: string) =>
  z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), { message: `${label} must be a valid date` })
    .transform((v) => (v && v.length > 0 ? v : null));

/** Accepts "2026-03" from <input type="month"> or a full date. */
const optionalMonth = (label: string) =>
  z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^\d{4}-\d{2}(-\d{2})?$/.test(v), { message: `${label} must be a valid month` })
    .transform((v) => (v && v.length > 0 ? (v.length === 7 ? `${v}-01` : v) : null));

const list = (max: number, itemMax: number) =>
  z
    .string()
    .optional()
    .transform((v) =>
      (v ?? "")
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter((s, i, arr) => s.length > 0 && arr.findIndex((x) => x.toLowerCase() === s.toLowerCase()) === i)
        .slice(0, max)
        .map((s) => s.slice(0, itemMax)),
    );

const lines = (max: number, itemMax: number) =>
  z
    .string()
    .optional()
    .transform((v) =>
      (v ?? "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, max)
        .map((s) => s.slice(0, itemMax)),
    );

function jsonArray<T extends z.ZodType>(item: T, max: number, label: string) {
  return z
    .string()
    .optional()
    .transform((raw, ctx) => {
      if (!raw) return [] as z.infer<T>[];
      try {
        const parsed: unknown = JSON.parse(raw);
        const result = z.array(item).max(max).safeParse(parsed);
        if (!result.success) {
          ctx.addIssue({ code: "custom", message: result.error.issues[0]?.message ?? `${label} is invalid` });
          return z.NEVER;
        }
        return result.data as z.infer<T>[];
      } catch {
        ctx.addIssue({ code: "custom", message: `${label} is invalid` });
        return z.NEVER;
      }
    });
}

// --- public -------------------------------------------------------------------

export const contactSchema = z.object({
  name: text("Name", 120),
  email: email("Email"),
  subject: text("Subject", 200),
  message: z
    .string({ message: "Message is required" })
    .trim()
    .min(10, { message: "Tell me a little more, at least 10 characters" })
    .max(5000, { message: "Message must be 5,000 characters or fewer" }),
});

// --- auth ---------------------------------------------------------------------

export const loginSchema = z.object({
  email: email("Email"),
  password: z.string().min(1, { message: "Password is required" }).max(200),
});

export const forgotPasswordSchema = z.object({ email: email("Email") });

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(12, { message: "Use at least 12 characters" })
      .max(200, { message: "Password is too long" }),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match", path: ["confirm"] });

// --- content ------------------------------------------------------------------

const principleSchema = z.object({
  title: z.string().trim().min(1, { message: "Each principle needs a title" }).max(80),
  body: z.string().trim().max(300),
});

export const profileSchema = z.object({
  name: text("Name", 80),
  brand_name: text("Brand name", 80),
  title: text("Professional title", 160),
  headline: text("Headline", 160),
  intro: text("Introduction", 600),
  bio: z.string().trim().max(6000, { message: "Biography must be 6,000 characters or fewer" }),
  principles: jsonArray(principleSchema, 12, "Principles"),
  process_steps: jsonArray(principleSchema, 8, "Process steps"),
  photo_url: optionalImage,
  photo_alt: optionalText("Photo description", 300),
  location: optionalText("Location", 120),
  primary_email: email("Primary email"),
  secondary_email: optionalEmail("Secondary email"),
  phone: optionalText("Phone", 24).refine((v) => v === null || /^\+?[0-9 ()-]{7,24}$/.test(v), {
    message: "Use digits only, with the country code, like +234 801 234 5678",
  }),
});

export const availabilitySchema = z.object({
  availability_status: z.enum(["available", "limited", "unavailable"], { message: "Choose a status" }),
  availability_note: optionalText("Availability note", 120),
});

const socialLinkSchema = z.object({
  label: z.string().trim().min(1, { message: "Each link needs a label" }).max(40),
  url: z
    .string()
    .trim()
    .refine(isHttpUrl, { message: "Each link needs a URL starting with https://" }),
});

export const settingsSchema = z.object({
  site_title: text("Website title", 120),
  meta_description: text("Meta description", 320),
  seo_keywords: list(20, 60),
  favicon_url: optionalImage,
  social_links: jsonArray(socialLinkSchema, 12, "Social links"),
  footer_text: optionalText("Footer text", 280),
  contact_form_enabled: checkbox,
  show_testimonials: checkbox,
});

const galleryImageSchema = z.object({
  image_url: z
    .string()
    .trim()
    .min(1)
    .max(600)
    .refine((v) => v.startsWith("/") || isHttpUrl(v), { message: "Gallery images must come from the media library" }),
  alt_text: z.string().trim().max(300).optional().default(""),
  caption: z.string().trim().max(300).optional().default(""),
});

export const projectSchema = z.object({
  title: text("Project name", 120),
  slug: z
    .string({ message: "Slug is required" })
    .trim()
    .toLowerCase()
    .min(1, { message: "Slug is required" })
    .max(100, { message: "Slug must be 100 characters or fewer" })
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, { message: "Use lowercase letters, numbers and single dashes" }),
  short_description: text("Short description", 300),
  full_description: z.string().trim().max(20000, { message: "Full description is too long" }),
  category: optionalText("Category", 60),
  technologies: list(30, 40),
  thumbnail_url: optionalImage,
  thumbnail_alt: optionalText("Thumbnail description", 300),
  live_url: optionalUrl("Live website URL"),
  github_url: optionalUrl("GitHub URL"),
  completed_on: optionalDate("Completion date"),
  build_status: z.enum(["completed", "in_progress"], { message: "Choose a build status" }),
  is_featured: checkbox,
  status: z.enum(["draft", "published"], { message: "Choose draft or published" }),
  gallery: jsonArray(galleryImageSchema, 24, "Gallery"),
});

export const skillSchema = z.object({
  name: text("Skill name", 60),
  note: optionalText("What it is used for", 240),
  category: z.enum(["languages", "frontend", "backend", "tools"], { message: "Choose a category" }),
  is_enabled: checkbox,
});

export const serviceSchema = z.object({
  title: text("Title", 80),
  description: text("Description", 600),
  icon: z.enum(SERVICE_ICON_KEYS, { message: "Choose an icon" }),
  image_url: optionalImage,
  is_published: checkbox,
});

export const experienceSchema = z
  .object({
    role: text("Job title", 120),
    organization: text("Organization", 120),
    employment_type: optionalText("Employment type", 60),
    location: optionalText("Location", 120),
    start_date: optionalMonth("Start date").refine((v) => v !== null, { message: "Start date is required" }),
    end_date: optionalMonth("End date"),
    is_current: checkbox,
    description: z.string().trim().max(4000, { message: "Description is too long" }),
    highlights: lines(12, 300),
    is_published: checkbox,
  })
  .refine((v) => !v.end_date || !v.start_date || v.end_date >= v.start_date, {
    message: "End date must be after the start date",
    path: ["end_date"],
  })
  .transform((v) => ({ ...v, end_date: v.is_current ? null : v.end_date }));

export const educationSchema = z
  .object({
    institution: text("Institution", 160),
    qualification: optionalText("Qualification", 160),
    field_of_study: optionalText("Field of study", 160),
    courses: lines(30, 160),
    start_date: optionalMonth("Start date"),
    end_date: optionalMonth("End date"),
    description: z.string().trim().max(4000, { message: "Description is too long" }),
    is_published: checkbox,
  })
  .refine((v) => !v.end_date || !v.start_date || v.end_date >= v.start_date, {
    message: "End date must be after the start date",
    path: ["end_date"],
  });

export const testimonialSchema = z.object({
  author_name: text("Name", 120),
  author_role: optionalText("Role", 120),
  company: optionalText("Company", 120),
  quote: text("Testimonial", 1200),
  avatar_url: optionalImage,
  is_published: checkbox,
});

export const mediaRegisterSchema = z.object({
  path: z.string().min(1).max(400),
  fileName: z.string().trim().min(1).max(200),
  mimeType: z.string().min(1).max(100),
  sizeBytes: z.number().int().positive(),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  folder: z.enum(["general", "projects", "profile", "services", "testimonials", "site"]),
  altText: z.string().trim().max(300).optional(),
});

export const documentRegisterSchema = z.object({
  path: z.string().min(1).max(400),
  fileName: z.string().trim().min(1).max(200),
  sizeBytes: z.number().int().positive(),
  title: z.string().trim().min(1).max(160),
  makeCurrent: z.boolean(),
});
