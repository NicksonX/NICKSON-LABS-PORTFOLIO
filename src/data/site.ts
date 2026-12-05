import type { SkillCategory } from "@/types/content";

/**
 * Primary navigation, in the order the sections appear on the home page.
 * The logo links home. `dock` marks the five shown in the phone dock.
 */
export const NAV_ITEMS = [
  { label: "About", href: "/#about", dock: true },
  { label: "Services", href: "/#services", dock: true },
  { label: "Process", href: "/#process", dock: false },
  { label: "Projects", href: "/#projects", dock: true },
  { label: "Experience", href: "/#experience", dock: true },
  { label: "Skills", href: "/#skills", dock: false },
  { label: "Contact", href: "/#contact", dock: true },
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
