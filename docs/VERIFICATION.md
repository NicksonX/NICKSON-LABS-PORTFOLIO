# Verification notes

This records what was actually checked before handover, how it was checked,
and what was not. The build environment had **no access to the npm
registry**, so `npm install` could not be run. Everything that depends on
installed packages is listed as **not yet run**.

## Done, and passing

| Check | How |
| --- | --- |
| Database migrations apply cleanly | All three migrations applied to PostgreSQL 16, with stand-ins for Supabase's `auth` and `storage` schemas (`tests/database/00_supabase_stubs.sql`). The seed was applied twice to prove it is idempotent. |
| Row Level Security and database functions | `tests/database/run.sh`: **58 of 58 checks passed**. Covers anonymous visitors, signed-in non-admins and admins; drafts and their images staying private; refused writes and self-promotion; the contact function's validation and rate limits; atomic project and gallery saves; slug, URL and `javascript:` rejection; reordering; exactly one published CV; media usage, replacement and deletion; dashboard stats; the activity log; storage upload policies; cascade deletes. |
| TypeScript, partial | `tsc --strict` passed with zero errors against every file in `src/` and `next.config.ts`. It used the real `zod` and `@types/node`, but hand-written stand-in declarations for `react`, `next`, `@supabase/*` and `lucide-react`, because those packages could not be installed. This checks our own code, the props of our own components and the validation schemas. It does **not** replace `npm run typecheck`. |
| Rendering of the public site and the CMS | The real components were bundled with esbuild and rendered with React 19.2. Tailwind v4 was compiled from the real `globals.css`. Screenshots were taken in Chromium (Playwright) at 1440×900 and 390×844 for the home page, project list (with the category filter), project case study, resume, login, overview, projects table, project editor, skills, services, profile, media library and CV manager. No console errors and no hydration errors. |
| Interactions in the browser | Mobile menu open and close (this found and fixed a bug: the header's backdrop blur trapped the fixed-position menu). Project category filter. Admin mobile drawer. Hero entrance and headline word animation (frames captured at 350, 800 and 1700 ms). Scroll reveals: all 20 sections and groups become visible while scrolling (this found and fixed a bug: clipped project images never revealed). The active nav item follows the section in view. Reduced-motion fallback. |
| Admin bootstrap script | `node --check scripts/create-admin.mjs` |

## Not yet run (run these after `npm install`)

| Check | Command |
| --- | --- |
| Install and lockfile | `npm install`, then commit `package-lock.json`. No lockfile is included, because one could not be generated without the registry. |
| Full type check with real package types | `npm run typecheck` |
| ESLint | `npm run lint` |
| Production build | `npm run build`, then `npm run start` |
| Sign-in, password reset, uploads, publishing, contact form and the other flows against a live Supabase project | Manual checklist below |

## Manual checklist against your Supabase project

1. `/api/health` reports `"database": "ok"`.
2. Signed out, `/admin` redirects to `/admin/login`.
3. Signing in as a non-admin user is refused.
4. Sign in as the admin. The overview shows 3 projects, 8 services and 12 skills.
5. Create a project as a **draft** with a thumbnail and two screenshots. It
   is not visible at `/projects/<slug>` in a private window.
6. Publish it. It appears on `/` and `/projects`, and its page loads with the
   images.
7. Edit it, change the slug, then delete it (with the confirmation dialog).
8. Media library: upload, add a description, replace the file (pages using it
   update), try to delete a file that is in use (refused), then delete an
   unused one.
9. Profile: replace the photograph and change the headline. The home page
   updates on reload.
10. Skills, services, experience, education and testimonials: add, edit,
    reorder, hide and delete.
11. CV: upload a PDF and publish it. `/cv` downloads it. Unpublish it, and
    `/cv` falls back to `/resume`.
12. Contact form: send a message. It appears under Messages as unread, and
    opening it marks it read. Sending a sixth message within an hour from the
    same address is refused.
13. Forgot password: the email arrives, and the link opens
    `/admin/reset-password`.

---

## Revision: full content rewrite

Recorded after the site copy, process section and project case studies were
rewritten (see `docs/home-copy.md` for the copy and the field mapping).

### Done, and passing

| Check | How |
| --- | --- |
| Migrations 001 to 005 apply to an empty database | Applied in order to a real PostgreSQL engine (PGlite) with the `auth` and `storage` stand-ins from `tests/database/00_supabase_stubs.sql`. All five ran without error. |
| Migrations are re-runnable | `20261204000300_seed_content.sql` and `20261204000500_content_revision.sql` were each applied twice. No duplicate rows, no errors, 12 skills, 8 services, 4 project rows (3 published, 1 draft) and 4 gallery images afterwards. |
| Row Level Security and database functions still hold | `tests/database/10_rls_and_functions.sql` passed: 40 of 40 assertions, run against the new content. Three expectations were updated because the content changed by design (4 project rows instead of 3, and 4 seeded screenshots now visible to anonymous visitors). |
| TypeScript | `tsc --noEmit` with zero errors across 113 project files. It used real `react`, `next`, `zod`, `@supabase/*` and `lucide-react` type packages borrowed from a neighbouring project, not the project's own `node_modules`. |
| ESLint | `eslint .` with zero errors and zero warnings. One pre-existing `react-hooks/refs` false positive in `src/components/admin/actions.tsx` was suppressed with a one-line comment and an explanation, because the render prop is not called during render. |

### Not run, and why

| Check | Reason |
| --- | --- |
| `npm install` and a lockfile | The environment had no working access to the npm registry (DNS failures). No package was added or removed; `package.json` is unchanged. |
| `npm run typecheck`, `npm run lint` as defined in package.json | Both scripts need a local `node_modules`. Their underlying commands (`tsc --noEmit`, `eslint .`) were run directly with borrowed dependencies, as above. `next typegen` could not run. |
| `next build`, `next dev` | The bundled Node binary cannot load `@next/swc-darwin-arm64`: macOS rejects the native module's code signature in that process. No production build or local server was possible, so the new Process section, the reworked skills layout and the eight-item header have **not** been checked in a browser. Run `npm install && npm run dev` and look at the home page before deploying. |
| Visual review of the new sections | Follows from the item above. |

### Content changes that affect the database

- `profiles.process_steps` and `skills.note` are new columns (migration 004).
  **Apply migration 004 before opening Admin → Profile**, otherwise saving the
  profile will fail on the unknown column. Reads are unaffected: the mapper
  defaults a missing column to an empty list.
- The DeFi Dashboard project is now a draft, so it is hidden from the public
  site while the row is preserved.
- Web3 integrations and smart contracts were removed from skills, and the
  technical consulting service was removed.

### Follow-up: BUYBIZ added as the first project

| Check | How |
| --- | --- |
| Migration 006 applies and re-runs | Applied on top of 001 to 005 in PGlite, then applied a second time. 5 project rows afterwards (4 published, 1 draft), BUYBIZ first at `sort_order = 0`, and 2 gallery images attached to it. |
| RLS and function suite still passes | 40 of 40 assertions. Three were rewritten rather than re-numbered, so adding a project no longer breaks them: the image checks now assert that no image of the draft is visible and that one specific published image is, instead of counting every image in the table. |
| TypeScript and ESLint | Zero errors and zero warnings after the change. |
| Rendering | Checked in the running dev server: BUYBIZ appears first on the projects section and the index, its case study returns 200 at `/projects/buybiz`, and the hero, biography and projects leads all read the new counts. |

## Revision: UI redesign (emreocel.com layout language)

See `docs/DESIGN.md` for what changed. No migration, schema, server action,
route or content field changed.

### Done, and passing

| Check | How |
| --- | --- |
| TypeScript | `tsc --noEmit` (strict, `noUnusedLocals`) over all of `src`, exit 0. It ran against hand-written type stubs for `react`, `next` and `lucide-react`, not the real packages. |
| Database tests | `tests/database/run.sh` on PostgreSQL 16: all migrations applied to an empty database, the content migrations re-applied, then `ALL DATABASE TESTS PASSED` (59 assertions). |
| Public pages render | Home, About, Projects, a case study, Contact, Resume and the 404 page were server-rendered from the real components with the seed content and hydrated in Chromium (Playwright). Zero console errors and zero hydration warnings on every page. |
| No sideways scrolling | At 360, 390, 768, 1024, 1280 and 1440 px wide, no element sticks out past the viewport on any of those pages (checked element by element, not only `scrollWidth`). |
| Motion | With motion on, every reveal target ended up visible after scrolling each page; the services accordion opened the hovered card (465 px against 214 px); the nav plate moved under the active section; the phone dock stayed hidden over the hero and tracked Services, Projects, Experience and Contact; filtering projects and returning to All left no card hidden. |
| Reduced motion | With `prefers-reduced-motion: reduce`, every page rendered fully with nothing hidden or moving. |
| CMS unchanged | The admin screens (overview, projects, project editor, profile, services, login) were rendered from the same source with zero console errors; buttons and fields keep their original shapes. |

### Fixed along the way

`tests/database/run.sh` used to re-apply only the seed migration after the
full chain. That put back the two skills the content revision removes, so the
"12 skills" assertion failed on the project as uploaded. The runner now
re-applies every content migration in order, which is what the earlier notes
describe and what a real deploy does.

### Not run, and why

| Check | Reason |
| --- | --- |
| `npm install`, `npm run lint`, `next build`, `next dev` | No npm registry access in this environment. `package.json` is unchanged and no dependency was added. |
| The real Next.js runtime | The previews above used the real components with small stand-ins for `next/link`, `next/image` and `next/navigation`. Run `npm install && npm run dev` and click through once before deploying. |
| A live Supabase project | Not available here. The pages read the same fields as before. |

## Revision: light and dark themes, more motion, portrait

| Check | How |
| --- | --- |
| TypeScript | `tsc --noEmit` over all of `src`, exit 0 (same stub setup as above). |
| Database tests | `tests/database/run.sh` on PostgreSQL 16: `ALL DATABASE TESTS PASSED`, 62 assertions. Three are new: the profile is Caleb under NICKSON LABS, the portrait's alt text describes the portrait, and the case study no longer mentions a nameplate. |
| Both themes render | Every public page rendered in dark and in light (Chromium), zero console errors. |
| Theme switch | Clicking Light turned the page light and saved the choice; after a reload it was still light; Dark and keyboard (Enter) also worked. No errors. |
| CMS stays dark | With light saved, the admin screens still rendered on the dark background. |
| Motion | Every reveal target ended visible after scrolling each page; accordion, nav plate, phone dock and project filter behaved as before. |
| No sideways scrolling | Re-checked at 360, 390, 768, 1024, 1280 and 1440 px with the theme switch in the navigation: nothing sticks out. |

Fixed while checking: the headline gradient class was named `text-silver`,
which Tailwind also generates as a plain colour utility; the utility won, so
headings showed flat silver and would have turned grey in light mode. The
class is now `silver-ink`. The CMS still uses the plain `text-silver`
colour, so it looks the same.

Not run: `npm install`, lint, `next build`, a live Supabase project (same
reasons as above).
