# Redesign brief — NICKSON LABS portfolio

Caleb's developer portfolio, live-coded as a Next.js application with a private
CMS. This package is the full project source, minus `node_modules`, `.next`,
and the replaced legacy site.

## What is being asked for

A visual redesign: layout, typography, colour, spacing, motion, and how the
existing sections are presented. The information architecture, the copy, and
the content model are settled and should survive it.

## What must not break

- **Routes:** `/`, `/projects`, `/projects/[slug]`, `/about`, `/contact`,
  `/resume`, `/cv`, `/admin/*`, `/api/health`, `/api/og`, `sitemap.xml`,
  `robots.txt`.
- **The content contract.** Public copy is fetched in `src/lib/data/public.ts`
  and mapped in `src/lib/data/mappers.ts`; it comes from Supabase when
  configured and from `src/data/seed.ts` otherwise. No copy should be hardcoded
  into a component. If a new field is needed, it has to be added to the type,
  the mapper, the validation schema, the admin form and a migration.
- **The admin CMS** at `/admin` is a separate, denser interface. Do not restyle
  it unless that is explicitly part of the job.
- **Server behaviour:** server actions in `src/lib/actions`, Supabase clients in
  `src/lib/supabase`, row-level security assumptions in
  `supabase/migrations`. The migrations are the schema, not suggestions.
- **Accessibility:** keyboard reachability, visible focus, reduced-motion
  fallbacks (see `src/components/portfolio/reveal-observer.tsx`), alt text that
  describes the actual image.
- **SEO plumbing:** `generateMetadata` in `src/app/layout.tsx` and per page,
  the `Person` JSON-LD on the home page, the OG image route.

## Where things live

| Path | Contents |
| --- | --- |
| `src/app/(site)/` | Public pages: home, about, projects, contact, resume, cv |
| `src/app/admin/` | CMS dashboard |
| `src/components/portfolio/` | The public sections (hero, about, skills, services, process, projects, background, testimonials, contact) |
| `src/components/ui/` | Buttons, fields, images, icons |
| `src/app/globals.css` | Design tokens and the small motion system — start here |
| `src/data/seed.ts` | Fallback content, useful to see realistic data without a database |
| `src/data/site.ts` | Navigation and skill category labels |
| `docs/home-copy.md` | The approved copy, mapped to CMS fields |
| `docs/VERIFICATION.md` | What has and has not been tested |
| `public/images/projects/` | Real screenshots of three live projects |

## Current direction

Graphite and steel, near-black surfaces, a single warm accent used sparingly,
mono labels for metadata, no emoji, no glassmorphism, no gradient text. Motion
is small: a word-by-word hero rise and section reveals that respect
`prefers-reduced-motion`. The tone of the copy is plain and specific — the
design should feel like the same person wrote it.

That restraint is deliberate, not a lack of ideas. A redesign can change the
type scale, grid, section rhythm, imagery treatment, or the whole visual world;
it should not reintroduce the generic startup-portfolio look the copy was
rewritten to escape.

## Known gaps

- The portfolio has no screenshot of itself yet (not deployed).
- ~~`public/images/profile.jpg` is a nameplate graphic~~ Replaced with Caleb's
  illustrated portrait (migration `20261205000100_profile_portrait.sql`).
- No location, years of experience or testimonials: deliberate, nothing invented.

## How to run

```bash
npm install
npm run dev        # http://localhost:3000 — works with no environment at all,
                   # rendering the seed content
npm run typecheck
npm run lint
npm run build
```

Supabase is optional for design work; without it the site renders
`src/data/seed.ts` and `/admin` shows a setup notice. Connecting it is
described in `README.md`.

## A fair test of the redesign

1. Does the home page still read as one person's work, not a template?
2. Is the first screen honest about what is live and clickable?
3. Do the three case studies still feel like different projects?
4. Does it hold together at 390px and with the keyboard only?
