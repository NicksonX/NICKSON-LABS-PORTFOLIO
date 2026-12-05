/** Joins class names, skipping falsy values. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** "Lo Ma's Empires" -> "lo-mas-empires" */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const dateTime = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

function toDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "2026-03-01" -> "Mar 2026" */
export function formatMonthYear(value: string | null | undefined): string {
  const date = toDate(value);
  return date ? monthYear.format(date) : "";
}

/** "2026-03-01" -> "1 Mar 2026" */
export function formatDate(value: string | null | undefined): string {
  const date = toDate(value);
  return date ? fullDate.format(date) : "";
}

/** Timestamp -> "1 Mar 2026, 14:05" (UTC) */
export function formatDateTime(value: string | null | undefined): string {
  const date = toDate(value);
  return date ? `${dateTime.format(date)} UTC` : "";
}

export function formatRange(start: string | null, end: string | null, isCurrent = false): string {
  const from = formatMonthYear(start);
  const to = isCurrent ? "Present" : formatMonthYear(end);
  if (from && to) return `${from} – ${to}`;
  return from || to;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Host name for display: "https://lomasempires.netlify.app/" -> "lomasempires.netlify.app" */
export function displayHost(url: string | null | undefined): string {
  if (!url) return "";
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Only allow http(s) links into hrefs built from content. */
export function safeHref(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith("/")) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

/** "Senior Full-Stack Developer | Software Engineer" -> ["Senior Full-Stack Developer", "Software Engineer"] */
export function splitTitle(title: string): string[] {
  return title
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Splits free text into paragraphs on blank lines. */
export function paragraphs(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Splits a comma or newline separated list into trimmed unique values. */
export function parseList(value: string | null | undefined, max = 40): string[] {
  if (!value) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of value.split(/[\n,]/)) {
    const item = raw.trim();
    const key = item.toLowerCase();
    if (!item || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= max) break;
  }
  return out;
}
