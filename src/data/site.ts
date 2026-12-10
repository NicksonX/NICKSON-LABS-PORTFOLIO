import type { SkillCategory } from "@/types/content";

/** Primary navigation. Items point at sections on the home page. */
export const NAV_ITEMS = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Process", href: "/#process" },
  { label: "GitHub", href: "/#github" },
  { label: "Contact", href: "/#contact" },
] as const;

export const SKILL_CATEGORIES: { value: SkillCategory; label: string; description: string }[] = [
  { value: "languages", label: "Programming languages", description: "What the code is written in" },
  { value: "frontend", label: "Frontend development", description: "What runs in the browser" },
  { value: "backend", label: "Backend development", description: "What runs on the server" },
  { value: "tools", label: "Development technologies", description: "Data and the pieces around it" },
];

export function skillCategoryLabel(category: SkillCategory): string {
  return SKILL_CATEGORIES.find((c) => c.value === category)?.label ?? category;
}

/** Icons a service may use. Keys are stored in the database. */
export const SERVICE_ICON_KEYS = [
  "layers",
  "monitor",
  "server",
  "app-window",
  "plug",
  "gauge",
  "messages-square",
  "wrench",
  "code",
  "database",
  "shield-check",
  "smartphone",
] as const;

export type ServiceIconKey = (typeof SERVICE_ICON_KEYS)[number];
