-- =============================================================================
-- NICKSON LABS portfolio: BUYBIZ as the first project
--
-- BUYBIZ is the first complete product in the portfolio, so it takes the first
-- slot in the list and the copy that used to describe "two live sites" now
-- describes three. Everything here is verifiable on https://www.buybiz.store
-- or in the project itself. No customer numbers, revenue or ratings.
--
-- Run after 20261204000500_content_revision.sql. Safe to re-run.
-- =============================================================================

-- Profile: the count of live work changed, and the biography now names the
-- product instead of stopping at the two storefronts.
update public.profiles set
  intro = $intro$I'm Caleb, a full-stack developer working under NICKSON LABS. I build business websites and the applications behind them: React and Next.js on the front, Node, Postgres and Supabase behind. Three are live; the fourth is this site.$intro$,
  bio = $bio$I'm Caleb, and NICKSON LABS is the name I work under. It is one person: me. Most of the work starts the same way, with a business that has real customers and no system. The menu lives in a message, the bookings live in a notebook, the prices live with whoever answers the phone.

I work out what has to happen before I choose anything. What is being sold, what the customer has to decide, what still needs a human to confirm. On the food site that meant a menu grouped by dish type with a price per portion, a cart that keeps its contents while you browse, and a checkout that ends with a reference the customer can quote. On the beauty site it meant appointment slots and a handoff to WhatsApp, so a booking starts on the site and finishes in a conversation.

The two business sites are front-end builds: one HTML file each, no framework, state in the browser. That was the right scope for businesses whose value sat in the interface. BUYBIZ is the other end of it: accounts, Paystack deposits, a wallet ledger, allocations that expire and an admin console. This portfolio is the same shape at a smaller size, with row-level security on every table and a CMS, so each section here is a database row with a form in front of it.

I iterate small and show something clickable early. A screenshot of a screen you cannot use is a worse conversation than a rough page that works.$bio$,
  principles = $principles$[
    {"title": "Failure states come first", "body": "A card that fails, a request that times out, an email that is already registered. Most of the work is there, and it is the part a demo never shows."},
    {"title": "A demo is not a deployment", "body": "Two of these projects keep their state in the browser; BUYBIZ moves money and cannot. The gap between them is scope, and it gets stated rather than discovered."},
    {"title": "Persistence is a design decision", "body": "Where state lives decides what the product can do. Browser storage carries a catalogue; an order belongs in a database, with constraints enforced on the server."},
    {"title": "Test the journey, not the landing page", "body": "A homepage that looks right proves very little. The paths worth testing start at add-to-cart and end at a confirmation someone can quote."},
    {"title": "Content the owner can change", "body": "If changing a price needs a developer, the site is not finished. Every section here is a row in the CMS, not a line in a template."},
    {"title": "Readable beats clever", "body": "The next person to read the code is usually me six months later, with no memory of the clever part. Names and types cost an hour and save a day."}
  ]$principles$::jsonb
where id = 1;

-- The project ------------------------------------------------------------------
insert into public.projects (
  title, slug, short_description, full_description, category, technologies,
  thumbnail_url, thumbnail_alt, live_url, build_status, is_featured, status, sort_order, published_at
) values (
  'BUYBIZ',
  'buybiz',
  'A Nigerian marketplace selling proxy access for naira from a wallet: Paystack deposits, verified credit, time-limited allocations, automatic refunds and an admin console.',
  $bb$## The business
BUYBIZ sells proxy access to customers in Nigeria who do not want to pay for it with a dollar card. Customers fund a naira wallet, buy a plan that runs for 24 hours, 7 days or 30 days, and get connection details in a dashboard with a real expiry and no auto-renewal.

This is the first complete product I built. The two sites further down this page sell an idea of a business; this one takes money, holds stock and has to be right when something fails.

## What it needed
Accounts and email verification, because there is a wallet behind the login. A Paystack deposit path that credits nothing until the payment is verified on the server. Inventory that reflects what can actually be allocated right now. A refund that happens on its own when stock runs out mid-purchase, instead of becoming a support ticket. An admin console that can see orders, allocations, payments and stock without touching the database by hand.

## What I built
- A marketing site, an auth and onboarding flow, a customer dashboard and a separate admin console in one Next.js application
- Supabase Auth with Postgres through a connection pool, across 83 migrations
- Paystack deposits credited only after server verification or a verified webhook
- An append-only wallet ledger: deposits, purchases, refunds and adjustments are rows, and a balance can always be rebuilt from them
- Proxy inventory and allocations with an expiry timestamp; expired allocations stop serving credentials
- Automatic refund to the wallet when allocation fails after payment, written in the same transaction
- Referral campaign and Featured Task rewards with their own verification path
- Transactional email through Resend over HTTPS, PDF reports with PDFKit, and a demo mode on PGlite so the whole product runs without a database account
- 36 test files covering the money and allocation rules

## Decisions
The wallet is a ledger, not a balance column. Every movement is a row with a reason, so a balance is a query rather than a number that can drift, and every naira in the product can be traced. Credit only happens after the server has verified the payment; the webhook and the manual verify path call the same service, so they cannot disagree. When allocation fails after a payment has gone through, the refund runs inside the same transaction as the failed purchase: the customer does not have to ask. Expiry is enforced in the database, and the interface stops showing credentials after it. The shared-access model is stated next to the price instead of in a footnote, including that a shared upstream credential cannot be revoked for one customer only. Services that do not exist yet have no price and no checkout button, so nothing can be bought that cannot be delivered.

## What it does not do yet
- Wallet credit cannot be withdrawn. It is an internal purchasing balance, and the site says so before anyone deposits.
- Shared upstream credentials cannot be revoked per customer. Expiry is enforced in BUYBIZ's own database, and a customer who has already copied a shared password keeps it until the upstream login changes.
- Upstream credential rotation is manual: the provider has no per-customer API, so rotation is an admin action with a confirmation step and an audit entry.
- Virtual numbers and PayPal services are placeholder pages marked coming soon, with no prices and no checkout.
- Email and SMS reminders are switched off until an approved provider is configured; reminders inside the app work today.$bb$,
  'Payments and marketplace',
  array['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Supabase', 'Paystack', 'Tailwind CSS', 'PGlite'],
  '/images/projects/buybiz-home.webp',
  'BUYBIZ home page: a black headline reading Proxy access. Pay in naira. beside a wireframe globe of proxy regions.',
  'https://www.buybiz.store',
  'completed', true, 'published', 0, now()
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

-- The other three move down one place -----------------------------------------
update public.projects set sort_order = 1 where slug = 'goodylicious-foods';
update public.projects set sort_order = 2 where slug = 'lo-mas-empires';
update public.projects set sort_order = 3 where slug = 'nickson-labs-portfolio';

-- Screenshots ------------------------------------------------------------------
insert into public.project_images (project_id, image_url, alt_text, caption, sort_order)
select p.id, v.image_url, v.alt_text, v.caption, v.sort_order
from public.projects p
join (values
  ('buybiz', '/images/projects/buybiz-home.webp', 'BUYBIZ landing page', 'The storefront states the model on the first screen: wallet first, naira prices, real expiry.', 0),
  ('buybiz', '/images/projects/buybiz-pricing.webp', 'BUYBIZ pricing page with four wallet-funded plans and a country filter', 'Pricing reads stock as well as price, so a plan that cannot be allocated says so.', 1)
) as v(slug, image_url, alt_text, caption, sort_order) on p.slug = v.slug
where not exists (
  select 1 from public.project_images pi where pi.project_id = p.id and pi.image_url = v.image_url
);
