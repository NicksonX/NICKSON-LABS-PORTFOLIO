import type {
  ActivityEntry,
  AvailabilityStatus,
  ContactMessage,
  CvDocument,
  Education,
  Experience,
  MediaFolder,
  MediaItem,
  MessageStatus,
  Principle,
  Profile,
  Project,
  ProjectImage,
  Service,
  SiteSettings,
  Skill,
  SkillCategory,
  SocialLink,
  Testimonial,
} from "@/types/content";

/**
 * Supabase returns loosely typed rows. Every row passes through one of these
 * mappers, which coerce types and supply safe defaults, so a missing column
 * can never crash a page.
 */

type Row = Record<string, unknown>;

const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : fallback);
const strOrNull = (v: unknown): string | null => (typeof v === "string" && v.length > 0 ? v : null);
const num = (v: unknown, fallback = 0): number => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
const numOrNull = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const bool = (v: unknown, fallback = false): boolean => (typeof v === "boolean" ? v : fallback);
const strArray = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function oneOf<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  return typeof v === "string" && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
}

function principles(v: unknown): Principle[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((p) => (p && typeof p === "object" ? (p as Row) : null))
    .filter((p): p is Row => p !== null)
    .map((p) => ({ title: str(p.title), body: str(p.body) }))
    .filter((p) => p.title.length > 0);
}


function socialLinks(v: unknown): SocialLink[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((p) => (p && typeof p === "object" ? (p as Row) : null))
    .filter((p): p is Row => p !== null)
    .map((p) => ({ label: str(p.label), url: str(p.url) }))
    .filter((p) => p.label && /^https?:\/\//i.test(p.url));
}

export function mapProfile(r: Row): Profile {
  return {
    name: str(r.name),
    brandName: str(r.brand_name, "NICKSON LABS"),
    title: str(r.title),
    headline: str(r.headline),
    intro: str(r.intro),
    bio: str(r.bio),
    principles: principles(r.principles),
    processSteps: principles(r.process_steps),
    photoUrl: strOrNull(r.photo_url),
    photoAlt: strOrNull(r.photo_alt),
    location: strOrNull(r.location),
    availabilityStatus: oneOf<AvailabilityStatus>(r.availability_status, ["available", "limited", "unavailable"], "available"),
    availabilityNote: strOrNull(r.availability_note),
    primaryEmail: str(r.primary_email),
    secondaryEmail: strOrNull(r.secondary_email),
    phone: strOrNull(r.phone),
    updatedAt: strOrNull(r.updated_at),
  };
}

export function mapSettings(r: Row): SiteSettings {
  return {
    siteTitle: str(r.site_title),
    metaDescription: str(r.meta_description),
    seoKeywords: strArray(r.seo_keywords),
    faviconUrl: strOrNull(r.favicon_url),
    socialLinks: socialLinks(r.social_links),
    footerText: strOrNull(r.footer_text),
    contactFormEnabled: bool(r.contact_form_enabled, true),
    showTestimonials: bool(r.show_testimonials, true),
  };
}

export function mapSkill(r: Row): Skill {
  return {
    id: str(r.id),
    name: str(r.name),
    note: strOrNull(r.note),
    category: oneOf<SkillCategory>(r.category, ["languages", "frontend", "backend", "tools"], "tools"),
    sortOrder: num(r.sort_order),
    isEnabled: bool(r.is_enabled, true),
  };
}

export function mapService(r: Row): Service {
  return {
    id: str(r.id),
    title: str(r.title),
    description: str(r.description),
    icon: str(r.icon, "layers"),
    imageUrl: strOrNull(r.image_url),
    sortOrder: num(r.sort_order),
    isPublished: bool(r.is_published, true),
  };
}

export function mapProjectImage(r: Row): ProjectImage {
  return {
    id: strOrNull(r.id) ?? undefined,
    imageUrl: str(r.image_url),
    altText: strOrNull(r.alt_text),
    caption: strOrNull(r.caption),
    sortOrder: num(r.sort_order),
  };
}

export function mapProject(r: Row): Project {
  const images = Array.isArray(r.project_images)
    ? (r.project_images as Row[]).map(mapProjectImage).sort((a, b) => a.sortOrder - b.sortOrder)
    : [];
  return {
    id: str(r.id),
    title: str(r.title),
    slug: str(r.slug),
    shortDescription: str(r.short_description),
    fullDescription: str(r.full_description),
    category: strOrNull(r.category),
    technologies: strArray(r.technologies),
    thumbnailUrl: strOrNull(r.thumbnail_url),
    thumbnailAlt: strOrNull(r.thumbnail_alt),
    liveUrl: strOrNull(r.live_url),
    githubUrl: strOrNull(r.github_url),
    completedOn: strOrNull(r.completed_on),
    buildStatus: oneOf(r.build_status, ["completed", "in_progress"] as const, "completed"),
    isFeatured: bool(r.is_featured),
    status: oneOf(r.status, ["draft", "published"] as const, "draft"),
    sortOrder: num(r.sort_order),
    publishedAt: strOrNull(r.published_at),
    createdAt: strOrNull(r.created_at),
    updatedAt: strOrNull(r.updated_at),
    images,
  };
}

export function mapExperience(r: Row): Experience {
  return {
    id: str(r.id),
    role: str(r.role),
    organization: str(r.organization),
    employmentType: strOrNull(r.employment_type),
    location: strOrNull(r.location),
    startDate: str(r.start_date),
    endDate: strOrNull(r.end_date),
    isCurrent: bool(r.is_current),
    description: str(r.description),
    highlights: strArray(r.highlights),
    sortOrder: num(r.sort_order),
    isPublished: bool(r.is_published, true),
  };
}

export function mapEducation(r: Row): Education {
  return {
    id: str(r.id),
    institution: str(r.institution),
    qualification: strOrNull(r.qualification),
    fieldOfStudy: strOrNull(r.field_of_study),
    courses: strArray(r.courses),
    startDate: strOrNull(r.start_date),
    endDate: strOrNull(r.end_date),
    description: str(r.description),
    sortOrder: num(r.sort_order),
    isPublished: bool(r.is_published, true),
  };
}

export function mapTestimonial(r: Row): Testimonial {
  return {
    id: str(r.id),
    authorName: str(r.author_name),
    authorRole: strOrNull(r.author_role),
    company: strOrNull(r.company),
    quote: str(r.quote),
    avatarUrl: strOrNull(r.avatar_url),
    sortOrder: num(r.sort_order),
    isPublished: bool(r.is_published),
  };
}

export function mapDocument(r: Row): CvDocument {
  return {
    id: str(r.id),
    title: str(r.title),
    path: str(r.path),
    publicUrl: str(r.public_url),
    fileName: str(r.file_name),
    sizeBytes: num(r.size_bytes),
    isCurrent: bool(r.is_current),
    createdAt: str(r.created_at),
  };
}

export function mapMedia(r: Row): MediaItem {
  return {
    id: str(r.id),
    path: str(r.path),
    publicUrl: str(r.public_url),
    fileName: str(r.file_name),
    mimeType: str(r.mime_type),
    sizeBytes: num(r.size_bytes),
    width: numOrNull(r.width),
    height: numOrNull(r.height),
    altText: strOrNull(r.alt_text),
    folder: oneOf<MediaFolder>(r.folder, ["general", "projects", "profile", "services", "testimonials", "site"], "general"),
    createdAt: str(r.created_at),
  };
}

export function mapMessage(r: Row): ContactMessage {
  return {
    id: str(r.id),
    name: str(r.name),
    email: str(r.email),
    subject: str(r.subject),
    message: str(r.message),
    status: oneOf<MessageStatus>(r.status, ["unread", "read", "archived"], "unread"),
    readAt: strOrNull(r.read_at),
    createdAt: str(r.created_at),
  };
}

export function mapActivity(r: Row): ActivityEntry {
  return {
    id: num(r.id),
    action: str(r.action),
    entityType: str(r.entity_type),
    entityId: strOrNull(r.entity_id),
    summary: str(r.summary),
    createdAt: str(r.created_at),
  };
}
