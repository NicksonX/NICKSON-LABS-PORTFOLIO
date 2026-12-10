/**
 * Domain types shared by the public site and the CMS.
 * Rows from Supabase are mapped into these shapes in src/lib/data/mappers.ts,
 * so the rest of the app never handles raw, untyped rows.
 */

export type AvailabilityStatus = "available" | "limited" | "unavailable";

export interface Principle {
  title: string;
  body: string;
}

export interface Profile {
  name: string;
  brandName: string;
  /** Pipe-separated designation, e.g. "Senior Full-Stack Developer | Software Engineer" */
  title: string;
  headline: string;
  intro: string;
  bio: string;
  /** Short, opinionated statements shown beside the biography ("How I work"). */
  principles: Principle[];
  /** Ordered steps of the delivery process, shown as its own section. */
  processSteps: Principle[];
  photoUrl: string | null;
  photoAlt: string | null;
  location: string | null;
  availabilityStatus: AvailabilityStatus;
  availabilityNote: string | null;
  primaryEmail: string;
  secondaryEmail: string | null;
  /** Used for the Call and WhatsApp buttons. */
  phone: string | null;
  updatedAt: string | null;
}

export interface SocialLink {
  label: string;
  url: string;
}

export interface SiteSettings {
  siteTitle: string;
  metaDescription: string;
  seoKeywords: string[];
  faviconUrl: string | null;
  socialLinks: SocialLink[];
  footerText: string | null;
  contactFormEnabled: boolean;
  showTestimonials: boolean;
}

export type SkillCategory = "languages" | "frontend" | "backend" | "tools";

export interface Skill {
  id: string;
  name: string;
  /** One line on what the tool is actually used for. Null when not filled in. */
  note: string | null;
  category: SkillCategory;
  sortOrder: number;
  isEnabled: boolean;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  imageUrl: string | null;
  sortOrder: number;
  isPublished: boolean;
}

export type ProjectStatus = "draft" | "published";
export type BuildStatus = "completed" | "in_progress";

export interface ProjectImage {
  id?: string;
  imageUrl: string;
  altText: string | null;
  caption: string | null;
  sortOrder: number;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string | null;
  technologies: string[];
  thumbnailUrl: string | null;
  thumbnailAlt: string | null;
  liveUrl: string | null;
  githubUrl: string | null;
  completedOn: string | null;
  buildStatus: BuildStatus;
  isFeatured: boolean;
  status: ProjectStatus;
  sortOrder: number;
  publishedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  images: ProjectImage[];
}

export interface Experience {
  id: string;
  role: string;
  organization: string;
  employmentType: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
  highlights: string[];
  sortOrder: number;
  isPublished: boolean;
}

export interface Education {
  id: string;
  institution: string;
  qualification: string | null;
  fieldOfStudy: string | null;
  courses: string[];
  startDate: string | null;
  endDate: string | null;
  description: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface Testimonial {
  id: string;
  authorName: string;
  authorRole: string | null;
  company: string | null;
  quote: string;
  avatarUrl: string | null;
  sortOrder: number;
  isPublished: boolean;
}

export interface CvDocument {
  id: string;
  title: string;
  path: string;
  publicUrl: string;
  fileName: string;
  sizeBytes: number;
  isCurrent: boolean;
  createdAt: string;
}

export type MediaFolder = "general" | "projects" | "profile" | "services" | "testimonials" | "site";

export interface MediaItem {
  id: string;
  path: string;
  publicUrl: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string | null;
  folder: MediaFolder;
  createdAt: string;
}

export type MessageStatus = "unread" | "read" | "archived";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  readAt: string | null;
  createdAt: string;
}

export interface ActivityEntry {
  id: number;
  action: string;
  entityType: string;
  entityId: string | null;
  summary: string;
  createdAt: string;
}

/** Everything the public home page needs, fetched in one go. */
export interface SiteContent {
  profile: Profile;
  settings: SiteSettings;
  skills: Skill[];
  services: Service[];
  projects: Project[];
  experiences: Experience[];
  education: Education[];
  testimonials: Testimonial[];
  cvUrl: string | null;
}

export interface ChatMessage {
  id: number;
  sender: "visitor" | "admin";
  body: string;
  createdAt: string;
}

export interface ChatThread {
  id: string;
  name: string;
  email: string | null;
  status: "open" | "archived";
  unreadAdmin: number;
  lastMessageAt: string | null;
  lastPreview: string | null;
  createdAt: string;
}
