# Site copy

The approved public copy, mapped to the field it lives in. Every string here is
already in the database migration (`20261204000500_content_revision.sql`) and in
`src/data/seed.ts`, so this document is a record, not a second source of truth.
Edit the site from `/admin`; edit this file only when the copy changes.

**Rule for anything added later:** if it cannot be checked on a live site, in the
repository or by Caleb himself, it does not go on the page.

Character limits enforced by the CMS: headline 160, intro 600, biography 6,000,
principle or process step 80 + 300, service 80 + 600, project summary 300,
project body 20,000, skill 60 + note 240, meta description 320, footer 280.

---

## 1. Identity and hero

### Profile — Admin → Profile

| Field | Value |
| --- | --- |
| Name | `Caleb` |
| Brand name | `NICKSON LABS` |
| Professional title | `Full-Stack Developer \| Software Engineer \| Digital Product Builder` |
| Availability | `available` |
| Availability note | `Available for remote roles and freelance projects` |
| Primary email | `web3kelep@gmail.com` |
| Secondary email | `nixonlabs@gmail.com` |
| Location | *empty* — not supplied, so the contact section omits it |
| Photograph alt text | `Illustrated portrait of Caleb in round yellow-tinted glasses and a black hoodie` |

The professional title is pipe-separated because the hero renders the first
segment as the role beside the name: **Caleb / Full-Stack Developer**.

### Hero headline — Admin → Profile → Hero headline

```
I build the storefront and the system behind it.
```

48 characters. It names the two halves of the work — the customer-facing
screen and the machinery behind it — without using the words "solutions",
"experiences" or "digital products".

### Hero introduction — Admin → Profile → Short introduction

```
I'm Caleb, a full-stack developer working under NICKSON LABS. I build business websites and the applications behind them: React and Next.js on the front, Node, Postgres and Supabase behind. Three are live; the fourth is this site.
```

Who, what, which technologies, and a reason to keep scrolling. The last
sentence is checkable in two clicks, which is the point.

### Hero buttons — `src/components/portfolio/hero.tsx`

| Button | Label | Destination |
| --- | --- | --- |
| Primary | Explore the work | `/#projects` |
| Secondary | Let's discuss a project | `/#contact` |
| Quiet | View resume (or Download CV once a PDF is published) | `/resume` or `/cv` |

## 2. About

### Section heading — `src/components/portfolio/about-section.tsx`

`About` / `What I build`

### Biography — Admin → Profile → Biography

Four paragraphs, blank line between each.

```
I'm Caleb, and NICKSON LABS is the name I work under. It is one person: me. Most of the work starts the same way, with a business that has real customers and no system. The menu lives in a message, the bookings live in a notebook, the prices live with whoever answers the phone.

I work out what has to happen before I choose anything. What is being sold, what the customer has to decide, what still needs a human to confirm. On the food site that meant a menu grouped by dish type with a price per portion, a cart that keeps its contents while you browse, and a checkout that ends with a reference the customer can quote. On the beauty site it meant appointment slots and a handoff to WhatsApp, so a booking starts on the site and finishes in a conversation.

The two business sites are front-end builds: one HTML file each, no framework, state in the browser. That was the right scope for businesses whose value sat in the interface. BUYBIZ is the other end of it: accounts, Paystack deposits, a wallet ledger, allocations that expire and an admin console. This portfolio is the same shape at a smaller size, with row-level security on every table and a CMS, so each section here is a database row with a form in front of it.

I iterate small and show something clickable early. A screenshot of a screen you cannot use is a worse conversation than a rough page that works.
```

Paragraph three is the one that matters. It states the limitation of the two
live builds before a visitor finds it, and then points at the work that closes
it.

### How I work — Admin → Profile → How I work (principles)

Six items. Title, then description.

| # | Title | Description |
| --- | --- | --- |
| 01 | Failure states come first | A card that fails, a request that times out, an email that is already registered. Most of the work is there, and it is the part a demo never shows. |
| 02 | A demo is not a deployment | Two of these projects keep their state in the browser; BUYBIZ moves money and cannot. The gap between them is scope, and it gets stated rather than discovered. |
| 03 | Persistence is a design decision | Where state lives decides what the product can do. Browser storage carries a catalogue; an order belongs in a database, with constraints enforced on the server. |
| 04 | Test the journey, not the landing page | A homepage that looks right proves very little. The paths worth testing start at add-to-cart and end at a confirmation someone can quote. |
| 05 | Content the owner can change | If changing a price needs a developer, the site is not finished. Every section here is a row in the CMS, not a line in a template. |
| 06 | Readable beats clever | The next person to read the code is usually me six months later, with no memory of the clever part. Names and types cost an hour and save a day. |

Principle 02 is deliberately self-critical. It is also the reason a client can
trust the numbers elsewhere on the page: there are none.

## 3. Process

### Section heading — `src/components/portfolio/process-section.tsx`

`Process` / `How a project runs` — lead: *Six steps, in the order they actually
happen. The scope is agreed in step two, not discovered in step five.*

### Steps — Admin → Profile → Process

| # | Step | Description |
| --- | --- | --- |
| 01 | Understand the business | How orders arrive today, who confirms them, what a customer asks before buying. This is the brief; the feature list comes after it. |
| 02 | Define what has to work | A short list of must-haves and a shorter list of must-work-well. Scope gets decided here, in writing, before any code. |
| 03 | Plan the interface and the data together | Screens and tables on the same page. A field with nowhere to be stored is a bug that has not happened yet. |
| 04 | Build in thin vertical slices | One journey at a time, from the screen through to the data it needs, so there is something clickable early and nothing gets built blind. |
| 05 | Test the paths people take | Order, book, sign in, fail, retry. On a phone, on a slow connection, and with the form filled in wrongly on purpose. |
| 06 | Ship, watch, improve | Deploy, then look at where people stop. The first release is a starting point with a changelog, not a finished monument. |

## 4. Technical expertise

### Section heading — `src/components/portfolio/skills-section.tsx`

`Technical expertise` / `What each tool is for` — lead: *Grouped by where it
sits in the stack, with a line on what I actually use it for.*

### Skills — Admin → Skills

| Skill | Category | Note |
| --- | --- | --- |
| TypeScript | Programming languages | Types on the data that crosses a server boundary, so a renamed column breaks the build instead of the page. |
| JavaScript | Programming languages | The language under everything here, including both live sites, which ship as plain JS. |
| Python | Programming languages | Scripts, data work and small services: the tool I reach for outside the browser. |
| React.js | Frontend development | Component-based interfaces, with the loading, empty and error states built as components too. |
| Next.js | Frontend development | App Router, server components, server actions and revalidation. This site runs on it. |
| HTML5 | Frontend development | Semantic structure first, because it decides what a screen reader and a search engine get. |
| CSS3 | Frontend development | Layout, type and interaction states. Tailwind on this site, hand-written CSS on the two live builds. |
| Node.js | Backend development | APIs, server actions and the build tooling around them. |
| Express.js | Backend development | Small HTTP services with explicit routing, validation and error shapes. |
| PostgreSQL | Development technologies | Relational data with real constraints, indexes and row-level security. |
| Supabase | Development technologies | Postgres, auth, storage and policies behind this portfolio's CMS. |
| REST APIs | Development technologies | Endpoints, status codes and error bodies that a client can actually act on. |

Web3 integrations and smart contracts were removed. The brief lists nine
technologies, and nothing in the published work supports a Web3 claim: the DeFi
dashboard was never built.

## 5. Services

### Section heading — `src/components/portfolio/services-section.tsx`

`Services` / `What I can take on` — lead: *Written from your side of the table:
the problem first, then what gets built.*

### Services — Admin → Services

| Title | Description |
| --- | --- |
| Business websites | A site that explains what you do and gives people a way to act on it, from the pages and navigation to the route between reading and contacting you. |
| Web applications | For when a page is not enough: accounts, dashboards, records, approvals. I build the interface and the data model that sits behind it. |
| Front-end development | React and Next.js interfaces built from components that stay consistent, with the loading, empty and error states designed instead of forgotten. |
| Backend development | Node, Express or Python behind the site: endpoints, validation and a schema with constraints, so bad data cannot get in through the front door. |
| API development and integration | Connecting your site to payments, email, WhatsApp or an internal system, with the error handling and retry behaviour tested while the failure cases are still available. |
| Online ordering and booking | Menu or service list through to a confirmed order or appointment: cart, quantities, contact details, a reference number, and the screen the owner checks it on. |
| Website improvements | Already live and quietly broken: a layout that collapses on a phone, a form that sends nothing, a page that takes six seconds. I find the causes and fix them in order of cost. |
| Performance optimization | Measure first, then fix the largest cause. Usually images, then bundle size, then a query that runs on every request. No rewrites until the numbers ask for one. |

"Technical consulting" was removed: selling advice as a service while the
portfolio shows no advisory work is the exact claim this revision is meant to
stop making.

## 6. Projects

### Section heading — `src/components/portfolio/projects-section.tsx`

`Projects` / `Work you can open` — lead: *Three live sites and this portfolio.
Each one takes a minute: what it is, what I built, what is missing.*

Projects index (`/projects`): `Selected work` — *Four builds: three live sites
and this portfolio. Short case studies, in three parts.*

### 6.1 BUYBIZ — Admin → Projects

The first project in the list, because it is the first complete product.

| Field | Value |
| --- | --- |
| Slug | `buybiz` |
| Category | Payments and marketplace |
| Summary | A Nigerian marketplace selling time-limited proxy access, paid from a naira wallet. Money moves, so the failure path was designed first. |
| Live site | https://www.buybiz.store |
| Technologies | Next.js, React, TypeScript, PostgreSQL, Supabase, Paystack, Tailwind CSS, PGlite |
| Thumbnail | `/images/projects/buybiz-home.webp` |
| Screenshots | `buybiz-home.webp`, `buybiz-pricing.webp` |

```
## What it is
A Nigerian marketplace selling time-limited proxy access, paid from a naira wallet. Money moves here, so the failure path was designed before the happy one.

## What I built
- A wallet that is an append-only ledger, so every naira can be traced to a row
- Paystack deposits credited only after the server verifies the payment
- Allocations that expire in the database, and refund themselves in the same transaction when stock runs out
- An admin console for stock, orders, payments and campaigns

## Limits
- Wallet credit cannot be withdrawn
- A shared upstream password cannot be revoked for one customer
```

Deliberately absent: customer counts, revenue, ratings and named clients. The
live site publishes those limits itself, which is stronger than a portfolio
claiming otherwise.

### 6.2 Goodylicious Foods — Admin → Projects

| Field | Value |
| --- | --- |
| Slug | `goodylicious-foods` |
| Category | Food and ordering |
| Summary | A catering site where the menu is the product: five categories, prices per plate, and an order that ends in a quotable reference. |
| Live site | https://goodylicousfoodss.netlify.app/ |
| Technologies | HTML5, CSS3, JavaScript, Netlify |
| Thumbnail | `/images/projects/goodylicious-home.webp` |
| Screenshots | `goodylicious-home.webp`, `goodylicious-menu.webp` |

Case study body (four headings, rendered by the site's small text format):

```
## What it is
A catering brand selling Nigerian food by the plate. The menu is the product, so it got the attention.

## What I built
- Five categories with prices per serving and dietary tags
- A cart with quantities and a running total in naira
- Checkout with delivery details, ending on a reference the customer can quote
- An in-page dashboard for orders and menu items

## Limits
- Orders live in the browser; nothing reaches a server
- Checkout presents payment methods but calls no processor
```

The final bullet is not sabotage. A live site carrying invented reviews is a
problem the owner of the portfolio should name before a visitor does.

### 6.3 Lo Ma's Empires — Admin → Projects

| Field | Value |
| --- | --- |
| Slug | `lo-mas-empires` |
| Category | Beauty and booking |
| Summary | A studio site that takes the appointment and hands it to WhatsApp, instead of pretending to be a booking engine. |
| Live site | https://lomasempires.netlify.app/ |
| Technologies | HTML5, CSS3, JavaScript, WhatsApp, Netlify |
| Thumbnail | `/images/projects/lomas-home.webp` |
| Screenshots | `lomas-home.webp`, `lomas-shop.webp` |

```
## What it is
A hair, nail and lash studio that books by conversation. The site collects the appointment and hands it to WhatsApp.

## What I built
- A service shop for hair, nails and lashes
- A booking form with service, date and five time slots
- Bank-transfer checkout with full or half payment
- A session-only admin for products and bookings

## Limits
- No calendar, so two people can request the same slot
- Admin changes do not survive a refresh
```

### 6.4 This portfolio — Admin → Projects

| Field | Value |
| --- | --- |
| Slug | `nickson-labs-portfolio` |
| Category | Full-stack application |
| Summary | The page you are reading and the CMS behind it: content is database rows, not JSX. |
| Live site | *empty* — the site is not deployed yet |
| Source | *empty* — no public repository |
| Technologies | Next.js, React, TypeScript, PostgreSQL, Supabase, Tailwind CSS |
| Thumbnail | *empty* — capture one after the first deploy and add it here |

```
## What it is
The page you are reading, and the CMS behind it. Every word here is a database row, not a line of JSX.

## What I built
- A public site, project pages and a printable resume
- A CMS for projects, media, profile, skills, services, messages and the CV
- Row-level security on every table; the service key never reaches the browser
- A contact form written through a database function with per-address rate limits

## Limits
- One admin role, with no narrower editor permissions
- The database is tested; the interface is not
```

### Removed: DeFi Dashboard

It had no URL, no screenshot and no verifiable build ("the smart contract
architecture is complete" cannot be checked by anyone). The row is kept in the
database as a **draft**, so it is invisible on the site and can be republished
the day there is something to look at.

## 7. Education and experience

| Item | Value |
| --- | --- |
| Education (Admin → Education) | `Uptake` — nothing else. No qualification, field, dates or description was supplied, and none was invented. |
| Experience (Admin → Experience) | Empty. No employer, role or period was supplied. The section renders as "Education and resume" while it stays empty. |

Both are fully editable in the CMS and both should be completed as soon as the
facts are available. Until then, an empty experience list is the honest state,
not a bug.

## 8. Contact

### Section heading — `src/components/portfolio/contact-section.tsx`

`Contact` / `Have something that needs building?` — lead: *Freelance projects,
full-time roles, or a second opinion on an architecture. Email is fastest; the
form works too.*

The email addresses and the optional location come from the profile. The form
is the existing CMS-backed contact form; messages land in Admin → Messages.

### Footer — Admin → Settings → Footer text

```
NICKSON LABS is Caleb: full-stack development, one developer, no agency.
```

## 9. Search and sharing — Admin → Settings

| Field | Value |
| --- | --- |
| Website title | `Caleb, Full-Stack Developer \| NICKSON LABS` |
| Meta description | `Caleb builds business websites and web applications as NICKSON LABS: React, Next.js and TypeScript on the front, Node, PostgreSQL and Supabase behind.` (150 characters) |
| Keywords | full-stack developer, React developer, Next.js developer, TypeScript, Node.js, Python, PostgreSQL, NICKSON LABS |

Per-page titles and descriptions are code-level and already updated:

| Page | Title | Description |
| --- | --- | --- |
| `/` | Site title | Meta description above |
| `/about` | About | `profile.intro` |
| `/projects` | Projects | Case studies: two live business sites and this portfolio, with the decisions and the limits of each build. |
| `/contact` | Contact | Contact Caleb at NICKSON LABS about a freelance build, a full-time role, or a project that needs a developer. |
| `/resume` | Resume | Generated from the profile |

## 10. Code-level strings

Section headings and leads are structural, so they live in the components
rather than the CMS. If one of them changes, change it here too.

| File | String |
| --- | --- |
| `hero.tsx` | Explore the work; Let's discuss a project; View resume |
| `about-section.tsx` | About / What I build; label "How I work" |
| `skills-section.tsx` | Technical expertise / What each tool is for |
| `services-section.tsx` | Services / What I can take on |
| `process-section.tsx` | Process / How a project runs |
| `projects-section.tsx` | Projects / Work you can open |
| `contact-section.tsx` | Contact / Have something that needs building? |
| `data/site.ts` | Navigation order; the four skill category labels and descriptions |

## 11. Facts deliberately not on the page

These are absent because nobody supplied them and guessing would be the exact
thing this revision exists to prevent. Each one is a line that would improve the
site the moment it is real.

1. **Location and working hours.** Not supplied. The contact section hides the
   field while it is empty.
2. **Years of experience.** No number anywhere, including the title.
3. **Employers or roles.** No experience entries.
4. **What Uptake was.** Bootcamp, employer or course, and when.
5. **Whether the two live sites are paid client work.** The case studies are
   written to be true either way, as front-end builds. If they were commissioned
   work, "built for" plus the owner's name would be stronger than anything else
   on this page.
6. **Completion dates.** The schema supports a completion date per project; none
   is known.
7. **Real screenshots of the portfolio itself.** Capture after the first deploy.
8. ~~**A portrait.**~~ Done: Caleb's illustrated portrait is in the profile slot.
9. **Testimonials.** None, and none invented. The section stays hidden until a
   real one is published.
10. **BUYBIZ numbers.** No customer count, revenue figure or rating appears on
    the case study. The live site is the place for anything like that, and it
    currently doesn't publish it either.
