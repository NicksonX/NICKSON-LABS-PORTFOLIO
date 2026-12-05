# NICKSON LABS portfolio

Caleb's developer portfolio with a private content management system. Built
with Next.js (App Router), React, TypeScript, Tailwind CSS v4 and Supabase
(PostgreSQL, Auth and Storage).

- **Public site:** home page with hero, about, skills, services, process,
  projects, experience and education, CV, testimonials and contact. Also
  project case studies, a printable resume, and `/about`, `/projects` and
  `/contact` pages.
- **CMS at `/admin`:** projects (with drafts, gallery images and a preview),
  media library, profile and photograph, skills, services, experience,
  education, testimonials, CV upload, contact messages and site settings.
- **Database:** Supabase Postgres with Row Level Security on every table.
  Media and CVs are stored in Supabase Storage, so uploads survive redeploys.

> Without Supabase configured, `npm run dev` still renders the public site
> from the starting content in `src/data/seed.ts`. The admin area then shows
> setup instructions.

---

## Contents

1. [Quick start](#1-quick-start)
2. [Supabase setup](#2-supabase-setup)
3. [Create your admin login](#3-create-your-admin-login)
4. [Environment variables](#4-environment-variables)
5. [Using the CMS](#5-using-the-cms)
6. [Deployment](#6-deployment)
7. [Project structure](#7-project-structure)
8. [Security model](#8-security-model)
9. [Testing](#9-testing)
10. [Placeholders and things to supply](#10-placeholders-and-things-to-supply)

---

## 1. Quick start

Requirements: **Node.js 20.9 or newer** and npm.

```bash
npm install          # creates package-lock.json; commit it
cp .env.example .env.local
npm run dev          # http://localhost:3000
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with Turbopack |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (flat config, `eslint-config-next`) |
| `npm run typecheck` | Generates Next.js route types, then runs `tsc --noEmit` |
| `npm run check` | Type check and lint |
| `npm run admin:create` | Create or promote the administrator (see step 3) |

> Next.js 16 no longer runs ESLint during `next build`, so run `npm run check`
> before you deploy.

## 2. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Apply the database migrations in `supabase/migrations`, **in filename
   order**. Use either option:
   - **SQL editor (no tools needed):** open each file in Supabase Dashboard →
     SQL Editor and run it, in this order:
     1. `20261204000100_schema.sql`: tables, constraints, indexes, triggers
     2. `20261204000200_security.sql`: Row Level Security, grants, database functions, storage buckets and policies
     3. `20261204000300_seed_content.sql`: starting content (safe to run again)
     4. `20261204000400_process_steps_and_skill_notes.sql`: adds the process steps and per-skill notes columns (safe to run again)
     5. `20261204000500_content_revision.sql`: the current public copy (safe to run again)
     6. `20261204000600_buybiz_project.sql`: adds BUYBIZ as the first project (safe to run again)
   - **Supabase CLI:**
     ```bash
     npx supabase login
     npx supabase init            # once; keeps the existing migrations folder
     npx supabase link --project-ref <your-project-ref>
     npx supabase db push
     ```
3. Under **Authentication → Sign In / Providers → Email**, turn off
   **Allow new users to sign up**. Admin rights are enforced by the database
   either way, but there is no reason to allow sign-ups.
4. Under **Authentication → URL Configuration**, set **Site URL** to your
   domain. Add these to **Redirect URLs**:
   - `http://localhost:3000/admin/auth/callback`
   - `https://<your-domain>/admin/auth/callback`

   Password-reset emails land on that callback.
5. Copy the project URL and keys from **Project Settings → API Keys** into
   `.env.local` (see section 4).

The migrations create two **public** Storage buckets:

| Bucket | Accepts | Max size |
| --- | --- | --- |
| `media` | JPG, PNG, WebP, AVIF, GIF, ICO | 8 MB |
| `documents` | PDF | 10 MB |

Anyone can read files by URL. Only administrators can upload, replace or
delete them. SVG uploads are not allowed because SVG files can contain scripts.

## 3. Create your admin login

There is no public registration. An administrator is a Supabase Auth user
whose id appears in the `public.admins` table.

**Option A (script):** put `SUPABASE_SECRET_KEY` in `.env.local`, then run:

```bash
npm run admin:create
# or: npm run admin:create -- you@example.com
```

It asks for a password of at least 12 characters, creates the user with the
email already confirmed, and adds the user to `admins`. If the user already
exists, it only grants admin rights.

**Option B (dashboard):** create the user under **Authentication → Users →
Add user**, then run this in the SQL editor:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com';
```

Then sign in at `/admin/login`. To recover a forgotten password, use
`/admin/forgot-password`.

## 4. Environment variables

| Variable | Required | Used by | Notes |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | App | `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | App | The `sb_publishable_…` key. A legacy `anon` key also works, or you can set `NEXT_PUBLIC_SUPABASE_ANON_KEY` instead. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | App | Your real domain, e.g. `https://example.com`. Enables canonical URLs, the sitemap and absolute Open Graph URLs. Leave it empty until you have a domain; none is assumed. |
| `CONTACT_HASH_SALT` | Optional | App | Random string mixed into the hashed visitor IP used for contact-form rate limiting. |
| `SUPABASE_SECRET_KEY` | Only for `admin:create` | Your machine | The `sb_secret_…` key (or the legacy `service_role` key). **Never** add it to the hosting provider; the app does not use it. |

`.env.local` is ignored by git. Only `.env.example`, which contains no values,
is committed.

## 5. Using the CMS

| Section | What you can do |
| --- | --- |
| **Overview** | Counts of projects (published and draft), services, skills and messages (with unread), plus recent activity and quick actions |
| **Projects** | Create, edit, publish, unpublish and delete projects. Each has a thumbnail, ordered screenshots with alt text and captions, technologies, category, live and GitHub URLs, completion date and a featured flag. You get search, filters, sorting, pagination, manual ordering and a preview of drafts. |
| **Media library** | Upload several images at once, add descriptions, copy URLs, replace a file everywhere it is used, and delete files that nothing uses. Deleting is refused while a file is in use, and you are told where. |
| **Profile** | Name, brand, title (separate several roles with `\|`), headline, introduction, biography, "how I work" principles, photograph, location, availability and both emails |
| **Skills** | Four categories. Add, edit, delete, reorder, and enable or disable skills. |
| **Services** | Add, edit, reorder, publish or hide services. Each has a line icon or an uploaded image. |
| **Experience / Education** | A timeline with dates, descriptions, highlights and courses. The experience timeline stays hidden on the site until an entry is published. |
| **Testimonials** | Only real quotes. New ones start hidden, and the section appears on the site when one is published. |
| **CV and documents** | Upload a PDF, preview it, publish it, replace it or delete it. The public **Download CV** link (`/cv`) always redirects to the published one. |
| **Messages** | Inbox, unread and archived views with search. Open, mark read or unread, archive, delete, and reply by email. |
| **Settings** | Website title, meta description, keywords, favicon, social links, footer text, the contact-form switch and the testimonials switch |

**Text formatting in project descriptions:** start a line with `## ` for a
subheading and `- ` for a bullet point. Leave a blank line between paragraphs.
HTML is never rendered.

**How changes reach the site:** public pages are statically cached. Every
save in the CMS calls `revalidatePath("/", "layout")`, so visitors see the
change on their next page load. Pages also refresh themselves at least every
10 minutes, which catches edits made directly in the Supabase dashboard.

## 6. Deployment

Vercel is the simplest option. Any Node.js host that runs `next start` also
works.

1. Push the project to a **new** GitHub repository.
2. Import it in Vercel. The framework preset is detected automatically.
3. Add the environment variables from section 4, except `SUPABASE_SECRET_KEY`.
4. Deploy. Then:
   - set `NEXT_PUBLIC_SITE_URL` to the final domain and redeploy,
   - add `https://<domain>/admin/auth/callback` to Supabase Redirect URLs,
   - open `https://<domain>/api/health`. It should report
     `"database": "ok"`. It never returns keys or data.

The build reads published content from Supabase, so the database must be
reachable while building. Images and CVs live in Supabase Storage, not on the
web server, so redeploys never lose uploads.

## 7. Project structure

```
src/
  app/
    (site)/              public pages: home, about, projects, projects/[slug], contact, resume
    admin/               login, password reset, auth callback
    admin/(dashboard)/   protected CMS pages (layout checks admin rights)
    api/health/          deployment health check
    api/og/              generated Open Graph images
    cv/                  /cv redirects to the published CV
    globals.css          Tailwind v4 config (@theme design tokens) and motion
    layout.tsx, robots.ts, sitemap.ts, not-found.tsx, error.tsx
  components/
    layout/  portfolio/  admin/  ui/
  data/          seed content (fallback) and static labels
  hooks/         useActionForm, useActiveSection
  lib/
    actions/     Server Actions (every one checks admin rights on the server)
    data/        public and admin queries, row mappers
    supabase/    server, browser and proxy clients
    auth.ts env.ts storage.ts upload-client.ts validation.ts utils.ts
  proxy.ts       session refresh and /admin gate (Next.js 16 "proxy", formerly middleware)
  types/
public/          images/profile.jpg (portrait), images/projects/ (screenshots), icons/, documents/
supabase/migrations/   schema, security, seed
scripts/create-admin.mjs
tests/database/  migration and RLS tests that run on plain PostgreSQL
legacy/nicksonworks-original/   the original site, untouched (not deployed)
docs/            audit of the original site, design notes (DESIGN.md), verification notes
```

**Tailwind configuration:** Tailwind CSS v4 is configured in CSS, not in a
`tailwind.config` file. The design tokens are in the `@theme` blocks at the
top of `src/app/globals.css`. PostCSS is set up in `postcss.config.mjs`.

## 8. Security model

- **Authentication:** Supabase Auth with email and password. Sessions are
  kept in HTTP-only cookies by `@supabase/ssr`.
- **Authorization runs on the server in three layers:**
  1. `src/proxy.ts` sends signed-out visitors away from `/admin` (a first gate only).
  2. The admin layout and **every Server Action** call `requireAdmin`. It
     verifies the user with Supabase Auth (`getUser`) and checks `is_admin()`.
  3. **Row Level Security** in Postgres: visitors can read only published
     content, and only rows in `public.admins` can write. The tests in
     `tests/database` cover all three.
- **No service-role key in the app.** The app uses only the publishable key.
  Admin writes run with the admin's own session, so RLS always applies.
- **Uploads** go from the browser straight to Storage with the admin's
  session. Storage policies check `is_admin()`, the bucket limits enforce file
  type and size, and a Server Action re-validates the path, type and size and
  confirms the object exists before recording it.
- **Contact form:** zod validation, a hidden honeypot field, a minimum fill
  time, a same-origin check, and a database function
  (`submit_contact_message`) that is the only way to insert a message. That
  function rate-limits each sender (5 per hour) and the whole site (50 per
  10 minutes). Visitor IPs are stored only as salted hashes. The form reports
  success only after the database confirms the insert.
- **Other measures:** no raw HTML from the CMS is ever rendered. Links from
  content are restricted to `http(s)`. Security headers are set in
  `next.config.ts`, including `frame-ancestors 'none'`, `nosniff`, HSTS and
  `Referrer-Policy`. `/admin` is marked `noindex`.

## 9. Testing

```bash
npm run check        # TypeScript and ESLint
npm run build        # production build
./tests/database/run.sh   # migrations + RLS tests (needs psql and a local PostgreSQL)
```

`tests/database/run.sh` applies the real migrations to a scratch database,
with small stand-ins for Supabase's `auth` and `storage` schemas, and runs 58
checks. These cover anonymous visitors, signed-in non-admins and admins:
drafts stay private, writes are refused, the contact rate limit works, there
is exactly one published CV, media usage and replacement work, and more. See
`docs/VERIFICATION.md` for what was and was not tested before handover.

## 10. Placeholders and things to supply

| Item | Status | How to replace |
| --- | --- | --- |
| Profile photograph | `public/images/profile.jpg` is Caleb's illustrated portrait. | Admin → Profile → Photograph (or overwrite the file) |
| CV | None supplied. The site offers the printable web resume (`/resume`) until a PDF is published. | Admin → CV and documents, or drop `public/documents/nickson-cv.pdf` and rebuild |
| Project screenshots | Supplied for BUYBIZ, Goodylicious Foods and Lo Ma's Empires, captured from the live sites and stored in `public/images/projects/`. The portfolio itself has no screenshot yet, because the site is not deployed. | Admin → Projects → Thumbnail and Screenshots |
| Technologies and completion dates | Technologies filled in per project. Completion dates are still unknown and left empty. | Admin → Projects |
| Location | Not supplied, so the contact section omits it | Admin → Profile → Location |
| Experience | None added (nothing invented) | Admin → Experience |
| Education details beyond "Uptake" | Not known: no qualification, field of study or dates | Admin → Education |
| Testimonials | None (nothing invented); the section stays hidden until one is published | Admin → Testimonials |
| Domain | Not assumed | `NEXT_PUBLIC_SITE_URL` |

---

Design note: the interface direction was refined with the *unslop* method by
Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0.
