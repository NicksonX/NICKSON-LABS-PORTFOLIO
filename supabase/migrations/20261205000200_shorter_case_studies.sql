-- =============================================================================
-- NICKSON LABS portfolio: shorter case studies
--
-- The case studies were five sections and roughly 450 words each. They are now
-- three: what it is, what I built, what is missing. Nothing factual was
-- dropped except detail that repeated what the screenshots already show.
--
-- Run after 20261204000600_buybiz_project.sql. Safe to re-run.
-- =============================================================================

update public.projects set
  short_description = 'A Nigerian marketplace selling time-limited proxy access, paid from a naira wallet. Money moves, so the failure path was designed first.',
  full_description = $b$## What it is
A Nigerian marketplace selling time-limited proxy access, paid from a naira wallet. Money moves here, so the failure path was designed before the happy one.

## What I built
- A wallet that is an append-only ledger, so every naira can be traced to a row
- Paystack deposits credited only after the server verifies the payment
- Allocations that expire in the database, and refund themselves in the same transaction when stock runs out
- An admin console for stock, orders, payments and campaigns

## Limits
- Wallet credit cannot be withdrawn
- A shared upstream password cannot be revoked for one customer$b$
where slug = 'buybiz';

update public.projects set
  short_description = 'A catering site where the menu is the product: five categories, prices per plate, and an order that ends in a quotable reference.',
  full_description = $g$## What it is
A catering brand selling Nigerian food by the plate. The menu is the product, so it got the attention.

## What I built
- Five categories with prices per serving and dietary tags
- A cart with quantities and a running total in naira
- Checkout with delivery details, ending on a reference the customer can quote
- An in-page dashboard for orders and menu items

## Limits
- Orders live in the browser; nothing reaches a server
- Checkout presents payment methods but calls no processor$g$
where slug = 'goodylicious-foods';

update public.projects set
  short_description = 'A studio site that takes the appointment and hands it to WhatsApp, instead of pretending to be a booking engine.',
  full_description = $l$## What it is
A hair, nail and lash studio that books by conversation. The site collects the appointment and hands it to WhatsApp.

## What I built
- A service shop for hair, nails and lashes
- A booking form with service, date and five time slots
- Bank-transfer checkout with full or half payment
- A session-only admin for products and bookings

## Limits
- No calendar, so two people can request the same slot
- Admin changes do not survive a refresh$l$
where slug = 'lo-mas-empires';

update public.projects set
  short_description = 'The page you are reading and the CMS behind it: content is database rows, not JSX.',
  full_description = $p$## What it is
The page you are reading, and the CMS behind it. Every word here is a database row, not a line of JSX.

## What I built
- A public site, project pages and a printable resume
- A CMS for projects, media, profile, skills, services, messages and the CV
- Row-level security on every table; the service key never reaches the browser
- A contact form written through a database function with per-address rate limits

## Limits
- One admin role, with no narrower editor permissions
- The database is tested; the interface is not$p$
where slug = 'nickson-labs-portfolio';
