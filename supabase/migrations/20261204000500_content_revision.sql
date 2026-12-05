-- =============================================================================
-- NICKSON LABS portfolio: public copy, revised
--
-- Rewrites the seeded profile, settings, skills, services and projects to the
-- approved copy in docs/home-copy.md. Every claim here is either supplied by
-- Caleb or verifiable on the live site it describes.
--
-- Facts deliberately absent, because they are not known: years of experience,
-- employers, client names, project outcomes, ratings and testimonials.
--
-- Run after 20261204000400_process_steps_and_skill_notes.sql. Safe to re-run.
-- =============================================================================

-- Profile ---------------------------------------------------------------------
update public.profiles set
  name = 'Caleb',
  brand_name = 'NICKSON LABS',
  title = 'Full-Stack Developer | Software Engineer | Digital Product Builder',
  headline = 'I build the storefront and the system behind it.',
  intro = $intro$I'm Caleb, a full-stack developer working under NICKSON LABS. I build business websites and the applications behind them: React and Next.js on the front, Node, Postgres and Supabase behind. Two are live; the third is this site.$intro$,
  bio = $bio$I'm Caleb, and NICKSON LABS is the name I work under. It is one person: me. Most of the work starts the same way, with a business that has real customers and no system. The menu lives in a message, the bookings live in a notebook, the prices live with whoever answers the phone.

I work out what has to happen before I choose anything. What is being sold, what the customer has to decide, what still needs a human to confirm. On the food site that meant a menu grouped by dish type with a price per portion, a cart that keeps its contents while you browse, and a checkout that ends with a reference the customer can quote. On the beauty site it meant appointment slots and a handoff to WhatsApp, so a booking starts on the site and finishes in a conversation.

Those two are front-end builds: one HTML file each, no framework, state held in the browser. That was the right scope for businesses whose value sat in the interface, and it is also the boundary of what they do. This portfolio is the other half of the story: Next.js, Postgres and Supabase, row-level security on every table, and a CMS, so each section on the page is a database row with a form in front of it.

I iterate small and show something clickable early. A screenshot of a screen you cannot use is a worse conversation than a rough page that works.$bio$,
  principles = $principles$[
    {"title": "Failure states come first", "body": "A card that fails, a request that times out, an email that is already registered. Most of the work is there, and it is the part a demo never shows."},
    {"title": "A demo is not a deployment", "body": "Both live sites keep their state in the browser. That is honest for a front-end build and useless for real orders, so the difference gets stated rather than discovered."},
    {"title": "Persistence is a design decision", "body": "Where state lives decides what the product can do. Browser storage carries a catalogue; an order belongs in a database, with constraints enforced on the server."},
    {"title": "Test the journey, not the landing page", "body": "A homepage that looks right proves very little. The paths worth testing start at add-to-cart and end at a confirmation someone can quote."},
    {"title": "Content the owner can change", "body": "If changing a price needs a developer, the site is not finished. Every section here is a row in the CMS, not a line in a template."},
    {"title": "Readable beats clever", "body": "The next person to read the code is usually me six months later, with no memory of the clever part. Names and types cost an hour and save a day."}
  ]$principles$::jsonb,
  process_steps = $steps$[
    {"title": "Understand the business", "body": "How orders arrive today, who confirms them, what a customer asks before buying. This is the brief; the feature list comes after it."},
    {"title": "Define what has to work", "body": "A short list of must-haves and a shorter list of must-work-well. Scope gets decided here, in writing, before any code."},
    {"title": "Plan the interface and the data together", "body": "Screens and tables on the same page. A field with nowhere to be stored is a bug that has not happened yet."},
    {"title": "Build in thin vertical slices", "body": "One journey at a time, from the screen through to the data it needs, so there is something clickable early and nothing gets built blind."},
    {"title": "Test the paths people take", "body": "Order, book, sign in, fail, retry. On a phone, on a slow connection, and with the form filled in wrongly on purpose."},
    {"title": "Ship, watch, improve", "body": "Deploy, then look at where people stop. The first release is a starting point with a changelog, not a finished monument."}
  ]$steps$::jsonb,
  photo_alt = 'NICKSON LABS nameplate with an N monogram',
  location = null,
  availability_status = 'available',
  availability_note = 'Remote roles and freelance projects',
  primary_email = 'web3kelep@gmail.com',
  secondary_email = 'nixonlabs@gmail.com'
where id = 1;

-- Settings --------------------------------------------------------------------
update public.site_settings set
  site_title = 'Caleb, Full-Stack Developer | NICKSON LABS',
  meta_description = 'Caleb builds business websites and web applications as NICKSON LABS: React, Next.js and TypeScript on the front, Node, PostgreSQL and Supabase behind.',
  seo_keywords = array['full-stack developer', 'React developer', 'Next.js developer', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'NICKSON LABS'],
  footer_text = 'NICKSON LABS is Caleb: full-stack development, one developer, no agency.'
where id = 1;

-- Skills ----------------------------------------------------------------------
-- Web3 and smart contracts are removed: nothing in the published work backs the
-- claim, and the brief lists nine technologies, not twelve.
delete from public.skills where name in ('Web3 integrations', 'Smart contracts');

insert into public.skills (name, category, note, sort_order) values
  ('TypeScript', 'languages', 'Types on the data that crosses a server boundary, so a renamed column breaks the build instead of the page.', 0),
  ('JavaScript', 'languages', 'The language under everything here, including both live sites, which ship as plain JS.', 1),
  ('Python', 'languages', 'Scripts, data work and small services: the tool I reach for outside the browser.', 2),
  ('React.js', 'frontend', 'Component-based interfaces, with the loading, empty and error states built as components too.', 0),
  ('Next.js', 'frontend', 'App Router, server components, server actions and revalidation. This site runs on it.', 1),
  ('HTML5', 'frontend', 'Semantic structure first, because it decides what a screen reader and a search engine get.', 2),
  ('CSS3', 'frontend', 'Layout, type and interaction states. Tailwind on this site, hand-written CSS on the two live builds.', 3),
  ('Node.js', 'backend', 'APIs, server actions and the build tooling around them.', 0),
  ('Express.js', 'backend', 'Small HTTP services with explicit routing, validation and error shapes.', 1),
  ('PostgreSQL', 'tools', 'Relational data with real constraints, indexes and row-level security.', 0),
  ('Supabase', 'tools', 'Postgres, auth, storage and policies behind this portfolio''s CMS.', 1),
  ('REST APIs', 'tools', 'Endpoints, status codes and error bodies that a client can actually act on.', 2)
on conflict (category, name) do update
  set note = excluded.note,
      sort_order = excluded.sort_order;

-- Services --------------------------------------------------------------------
drop table if exists _cms_services;
create temporary table _cms_services (title text, description text, icon text, sort_order integer);

insert into _cms_services (title, description, icon, sort_order) values
  ('Business websites', 'A site that explains what you do and gives people a way to act on it, from the pages and navigation to the route between reading and contacting you.', 'monitor', 0),
  ('Web applications', 'For when a page is not enough: accounts, dashboards, records, approvals. I build the interface and the data model that sits behind it.', 'app-window', 1),
  ('Front-end development', 'React and Next.js interfaces built from components that stay consistent, with the loading, empty and error states designed instead of forgotten.', 'layers', 2),
  ('Backend development', 'Node, Express or Python behind the site: endpoints, validation and a schema with constraints, so bad data cannot get in through the front door.', 'server', 3),
  ('API development and integration', 'Connecting your site to payments, email, WhatsApp or an internal system, with the error handling and retry behaviour tested while the failure cases are still available.', 'plug', 4),
  ('Online ordering and booking', 'Menu or service list through to a confirmed order or appointment: cart, quantities, contact details, a reference number, and the screen the owner checks it on.', 'gauge', 5),
  ('Website improvements', 'Already live and quietly broken: a layout that collapses on a phone, a form that sends nothing, a page that takes six seconds. I find the causes and fix them in order of cost.', 'wrench', 6),
  ('Performance optimization', 'Measure first, then fix the largest cause. Usually images, then bundle size, then a query that runs on every request. No rewrites until the numbers ask for one.', 'shield-check', 7);

delete from public.services
where title in (
  'Full-stack web development',
  'Frontend engineering',
  'Web application development',
  'Website performance optimization',
  'Technical consulting',
  'Website maintenance'
);

update public.services s
set description = v.description, icon = v.icon, sort_order = v.sort_order
from _cms_services v
where s.title = v.title;

insert into public.services (title, description, icon, sort_order)
select v.title, v.description, v.icon, v.sort_order
from _cms_services v
where not exists (select 1 from public.services s where s.title = v.title);

drop table if exists _cms_services;

-- Projects --------------------------------------------------------------------
insert into public.projects (
  title, slug, short_description, full_description, category, technologies,
  thumbnail_url, thumbnail_alt, live_url, build_status, is_featured, status, sort_order, published_at
) values
(
  'Goodylicious Foods',
  'goodylicious-foods',
  'A Nigerian catering site with a category menu, a cart, a checkout flow and an order dashboard. One HTML file, no framework, live on Netlify.',
  $g_desc$## The business
A catering kitchen selling Nigerian food by the plate: rice dishes, swallow, proteins, sides and drinks, each with a price per serving. The site is the shopfront and the argument for ordering instead of messaging.

## What it needed
A menu that survives a phone screen, prices that move with the cart, a checkout that does not demand an account first, and somewhere the owner can see what came in.

## What I built
- A menu grouped into five categories, with tags for popular, vegetarian and spicy, and a price per serving
- Filters that rebuild the grid from the same data the cart reads, so the two cannot disagree
- A cart with quantities and a running total in naira
- A checkout that collects name, phone, address and notes, then presents Paystack, bank transfer and crypto as payment routes
- An order reference the customer can quote and a WhatsApp button that follows them down the page
- An admin view with orders, menu items and users, so the owner has one screen instead of none

## Decisions
No framework and no build step. The site is a single HTML document with inline CSS and JavaScript, served straight from Netlify. For a shopfront this size, a component framework would have added a toolchain and a bundle without changing what the customer sees. The menu is data rather than markup: one array drives the grid, the filters and the cart. Ordering does not require an account, because every extra field before payment is a reason to leave.

## What it does not do yet
- Orders are not stored. The confirmation and the reference are generated in the browser, and the admin tables show sample data. Nothing reaches a server.
- The payment step presents three methods but calls no processor. No card details are collected and no money moves.
- The counters and reviews on the page are placeholder content, not real business results, and should be replaced or removed before the site is shown to customers.$g_desc$,
  'Food and ordering',
  array['HTML5', 'CSS3', 'JavaScript', 'Netlify'],
  '/images/projects/goodylicious-home.webp',
  'The Goodylicious Foods home page: a dark serif headline over a warm cream hero with an order button and a delivery card.',
  'https://goodylicousfoodss.netlify.app/',
  'completed', true, 'published', 0, now()
),
(
  'Lo Ma''s Empires',
  'lo-mas-empires',
  'A beauty studio site where services, appointment slots and a WhatsApp handoff replace phoning the salon. One HTML file, live on Netlify.',
  $l_desc$## The business
A beauty studio working in hair, nails and lashes, with services and products sold side by side and appointments booked ahead.

## What it needed
Services presented as something you can book, not a list you have to phone about. A booking that ends where the studio already answers messages. A way to take payment without a payment gateway.

## What I built
- A shop collection for human hair, custom nails and lash work
- A booking form with service, date and five fixed time slots
- A confirmation step that carries the booking into WhatsApp, with Instagram and TikTok for customers who prefer them
- A cart and a bank-transfer checkout showing the account, the amount and a choice of full or half payment
- A session-level admin view for products and bookings

## Decisions
Browsing and booking are different jobs, so the hero gives each its own button instead of pretending a single path serves both. Payment is a bank transfer with the account and amount visible before checkout, because that needs no merchant account and no processor approval. The site's job ends at a complete booking request; the conversation closes it. That is a smaller claim than a booking engine, and it is the one the business can actually run today.

## What it does not do yet
- The admin view is session-only. Products added there do not survive a refresh, and no booking is stored anywhere.
- Availability is not checked against a calendar, so two customers can request the same slot.
- The product photography is stock imagery, not the studio's own.
$l_desc$,
  'Beauty and booking',
  array['HTML5', 'CSS3', 'JavaScript', 'WhatsApp', 'Netlify'],
  '/images/projects/lomas-home.webp',
  'The Lo Ma''s Empires home page: gold lettering over a black-and-white salon photograph.',
  'https://lomasempires.netlify.app/',
  'completed', true, 'published', 1, now()
),
(
  'This portfolio',
  'nickson-labs-portfolio',
  'This site: Next.js and Supabase, a private CMS, row-level security on every table, and content that changes without a deploy.',
  $p_desc$## The business
The site you are reading. A portfolio has to survive a recruiter skimming it and a founder checking whether the claims hold up, while the content keeps changing. Editing case studies in JSX would have been the wrong kind of maintenance.

## What it needed
Publish a project without a deploy. Keep drafts invisible. Hold screenshots and a CV somewhere that survives a rebuild. Validate everything on the server, because a public form is the only write path an attacker can reach.

## What I built
- A public site: home, project index, case studies, about, contact and a printable resume
- A private CMS at /admin for projects, media, profile, skills, services, experience, education, testimonials, the CV, contact messages and site settings
- Supabase Postgres with row-level security on every table, one administrator role, and storage buckets for media and documents
- A contact form that writes through a database function with validation and a per-address rate limit
- Structured data, a sitemap, robots rules and generated Open Graph images
- A migration set that can be applied to an empty database and re-applied safely

## Decisions
The public site reads from Postgres, but falls back to seeded content when Supabase is not configured. A fresh clone renders without credentials, and the design can be reviewed before a backend exists. Reads use a cookie-less client so row-level security is the only access rule, and every row is mapped into a typed object at the boundary, which means a missing column degrades to a default instead of crashing a page. Drafts are enforced by the database rather than the UI: a drafted project returns nothing at its URL even if someone guesses the slug. Every admin write goes through a server action that re-checks the session and the admin row; the browser never holds a service key.

## What it does not do yet
- One role only. Everyone with admin access can do everything; there are no narrower editor permissions.
- The database layer has an automated test suite. The interface does not, and a browser test that walks sign-in, publish and the contact form is the obvious next one to write.
- English only, single locale, no translation layer.
- The photograph slot holds a nameplate graphic rather than a portrait, which is stated here rather than passed off as a photo.$p_desc$,
  'Full-stack application',
  array['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Supabase', 'Tailwind CSS'],
  null,
  null,
  null,
  'completed', true, 'published', 2, now()
)
on conflict (slug) do update set
  title = excluded.title,
  short_description = excluded.short_description,
  full_description = excluded.full_description,
  category = excluded.category,
  technologies = excluded.technologies,
  thumbnail_url = excluded.thumbnail_url,
  thumbnail_alt = excluded.thumbnail_alt,
  live_url = excluded.live_url,
  build_status = excluded.build_status,
  is_featured = excluded.is_featured,
  status = excluded.status,
  sort_order = excluded.sort_order;

-- DeFi Dashboard has no public URL, no screenshots and no verifiable build, so
-- it is kept as a draft rather than shown next to work that exists.
update public.projects set status = 'draft' where slug = 'defi-dashboard';

-- Screenshots -----------------------------------------------------------------
insert into public.project_images (project_id, image_url, alt_text, caption, sort_order)
select p.id, v.image_url, v.alt_text, v.caption, v.sort_order
from public.projects p
join (values
  ('goodylicious-foods', '/images/projects/goodylicious-home.webp', 'Goodylicious Foods landing screen', 'The home page. One warm colour, one action, no carousel.', 0),
  ('goodylicious-foods', '/images/projects/goodylicious-menu.webp', 'Menu categories and dish cards with naira prices', 'Categories filter the menu; every dish carries a price per serving.', 1),
  ('lo-mas-empires', '/images/projects/lomas-home.webp', 'Lo Ma''s Empires landing screen', 'Browsing and booking get their own entrances, because they are different jobs.', 0),
  ('lo-mas-empires', '/images/projects/lomas-shop.webp', 'Signature service cards for human hair, custom nails and lash artistry', 'Three services, three photographs, one row that does not move when the page scrolls.', 1)
) as v(slug, image_url, alt_text, caption, sort_order) on p.slug = v.slug
where not exists (
  select 1 from public.project_images pi where pi.project_id = p.id and pi.image_url = v.image_url
);
