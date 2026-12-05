# Public site design

The public pages follow the layout language of emreocel.com: inset rounded
frames, a floating pill navigation, large tight headlines, mono eyebrows, a
horizontal accordion for services, a framed work panel and a closing frame.
The colours, logo, fonts and copy are NICKSON LABS's own and did not change.
The CMS at `/admin` was not restyled and is always dark.

## What was kept exactly

- Palette: every colour token in `@theme` in `src/app/globals.css` is
  unchanged. Yellow (`--color-accent`) is still used only in small places: the
  square in front of each eyebrow, the availability dot, the active step
  number, focus rings.
- Logo, fonts (Fira Sans and Fira Code), routes, metadata, JSON-LD, the
  contact form and its server action, every CMS field.
- Section titles and leads are the approved strings from `docs/home-copy.md`.
  Everything else on the page comes from the CMS.

## Light and dark themes

- Dark is the default. The switch in the navigation pill (sun / moon) changes
  it, and the choice is remembered in `localStorage` (`nl-theme`).
- A tiny script in `<head>` (`src/lib/theme.ts`, used by `app/layout.tsx`)
  applies the saved theme before the first paint, so there is no flash.
- Light is the same greys turned over: page `#f5f5f5`, frames `#ebebeb`,
  cards white, text `#0c0c0c`, the same yellow. Where yellow is used as ink
  (step numbers, focus rings) light mode uses a deeper shade (`accent-strong`)
  so it stays readable.
- Every colour and material (metal buttons, plates, bezel, scene, grid,
  shadows) reads CSS variables declared per theme at the top of
  `globals.css`, so components did not need theme-specific classes.
- Where the browser supports view transitions, the new theme opens as a
  circle from the switch.
- The CMS root sets `data-theme="dark"`, and the head script never applies
  light on `/admin`, so the CMS keeps its look.

## New tokens (additive)

| Token | Use |
| --- | --- |
| `--text-hero`, `--text-section`, `--text-eyebrow` | Display headline, section titles, mono labels |
| `--radius-shell` (36px) | Inset page frames (hero, work, contact, footer, page openers) |
| `--radius-tile` (24px) | Cards inside frames |
| `--ease-glide` | Page motion: reveals, accordion, nav plate |
| `--color-accent-strong` | Yellow used as text or focus ring (deeper in light mode) |
| `--color-danger-text` | Error text, readable in both themes |

The existing `--radius-control/card/panel` and `--ease-soft` are untouched,
so the CMS looks the same.

## New and changed parts

| Part | File |
| --- | --- |
| Floating pill navigation with a sliding plate under the active section | `components/layout/site-header.tsx`, `nav-links.tsx` |
| Phone dock (five sections, icons), shown after the hero | `components/layout/mobile-dock.tsx` |
| Full-screen framed menu for small screens | `components/layout/mobile-nav.tsx` |
| Hero frame with real screenshots rising from the lower edge and a "Now" status chip | `components/portfolio/hero.tsx` |
| Browser window around screenshots, showing the live host | `components/portfolio/browser-window.tsx` |
| Page opener frame for /about, /projects | `components/portfolio/page-hero.tsx` |
| Services as a horizontal accordion (hover or Tab opens a card) | `components/portfolio/services-accordion.tsx` |
| Work panel: lead project as a wide card, the rest as tiles | `components/portfolio/projects-section.tsx`, `project-card.tsx` |
| Case study header frame with the main screenshot rising out of it | `components/portfolio/project-detail.tsx` |
| Year rail for experience (only drawn when roles exist in the CMS) | `components/portfolio/background-section.tsx` |
| Skills marquee (decorative, `aria-hidden`) above the full list with notes | `components/portfolio/skills-section.tsx` |
| Closing footer frame with the brand name engraved across it | `components/layout/site-footer.tsx` |

The profile picture is `public/images/profile.jpg` (Caleb's illustrated
portrait). Migration `20261205000100_profile_portrait.sql` updates its alt
text in the database.

Shared UI got two additive options: `Button`/`ButtonLink` take
`shape="pill"` and a `glass` variant; `ServiceIcon` takes `strokeWidth`.
Defaults are unchanged.

## Home page order

Hero, About, Services, Process, Projects, Experience, Skills, Testimonials
(only when published), Contact. The navigation order follows it
(`NAV_ITEMS` in `src/data/site.ts`).

## Motion

CSS, one IntersectionObserver and two small pointer handlers. No animation
library.

- Load: the nav pill drops in, the frame settles, headline words rise one by
  one (hero, page titles, case study titles, 404), screenshots rise into the
  hero and then float gently, a slow light drifts across the hero.
- Scroll: section titles rise word by word; sections fade, rise and come into
  focus; eyebrow squares turn into place; rules and process rails draw across;
  screenshots open with a shutter; hero screenshots drift up and the footer
  wordmark rises with the scroll where the browser supports it; the nav plate
  and phone dock follow the section in view.
- Pointer: a soft light follows the pointer across cards
  (`components/layout/pointer-light.tsx`); the About portrait tilts toward it
  (`components/portfolio/tilt.tsx`); services cards open on hover; cards lift
  and images zoom; arrows nudge.
- Theme: the switch's knob slides, the icons turn, and the new theme opens as
  a circle.
- Everything above is inside `@media (prefers-reduced-motion: no-preference)`,
  has a `motion-reduce:` override, or checks the setting in JS. With reduced
  motion, all content is shown at once and nothing moves; the theme changes
  instantly.
- Reveals sit on wrapper elements, never on an element that has its own hover
  transition: a Tailwind `transition-[...]` utility would replace the reveal's
  transition and make it snap.
- `RevealObserver` now also picks up elements added after load (for example
  when the project filter changes), so nothing stays hidden.
