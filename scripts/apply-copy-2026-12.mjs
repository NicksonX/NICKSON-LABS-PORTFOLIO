/**
 * December 2026 content refresh: shorter, first-person copy, updated project
 * screenshots, EXAMIFY added, Goodlicious moved to its full-stack rebuild.
 *
 *   node --env-file=.env.local scripts/apply-copy-2026-12.mjs
 *
 * Uses the secret key, so it bypasses RLS. Safe to re-run: every write is an
 * update or an upsert keyed on slug / name.
 */
import { createClient } from "@supabase/supabase-js";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});

function check(label, { error }) {
  if (error) {
    console.error(`✗ ${label}: ${error.message}`);
    process.exitCode = 1;
  } else console.log(`✓ ${label}`);
}

/* ------------------------------------------------------------------ profile */

check(
  "profile",
  await db
    .from("profiles")
    .update({
      title: "Full-Stack Developer | Software Engineer",
      headline: "I build the site your customers use, and the *system* behind it.",
      intro:
        "I'm Caleb, a full-stack developer. I take products from the first screen to the database and the payments, and I ship them live. Next.js, TypeScript and Postgres are home.",
      bio: [
        "I build under the name NICKSON LABS. It's just me, which means you talk to the person writing the code.",
        "Most of my clients already have customers but run everything through WhatsApp, notebooks and memory. I turn that into a product they can actually run: online orders, bookings, wallets, admin dashboards.",
        "I spend most of my time on the parts nobody screenshots. The payment that fails halfway. The order that needs a reference. The dashboard the owner checks at 10pm. If it works on a cheap phone on a slow network, it's done.",
      ].join("\n\n"),
      principles: [
        { title: "Plan for what breaks", body: "Failed payments, timeouts, double bookings. I build those paths first." },
        { title: "Show it early", body: "You get a working link in the first week, not a slide deck." },
        { title: "You stay in control", body: "Prices, photos and text change from your admin panel, not through me." },
      ],
      process_steps: [
        { title: "Talk", body: "We go through how your business runs today and what has to change." },
        { title: "Plan", body: "A short written scope: what we build, what we don't, and when." },
        { title: "Build", body: "Working links every week that you can click through and comment on." },
        { title: "Launch", body: "Deployed, tested on real phones, and handed over with a walkthrough." },
      ],
      availability_note: "Freelance projects and remote roles",
    })
    .eq("id", 1),
);

/* ----------------------------------------------------------------- settings */

check(
  "settings",
  await db
    .from("site_settings")
    .update({
      meta_description:
        "Caleb is a full-stack developer building websites, web apps and payment systems with Next.js, TypeScript and Postgres. See live work and get in touch.",
      footer_text: "Designed and built by Caleb. One developer, no agency.",
    })
    .eq("id", 1),
);

/* ----------------------------------------------------------------- services */

const { data: services } = await db.from("services").select("id, title");
const byTitle = Object.fromEntries((services ?? []).map((s) => [s.title, s.id]));
const keep = [
  ["Business websites", "Websites that sell", "Fast, mobile-first sites that turn visitors into orders, bookings and enquiries.", "monitor"],
  ["Web applications", "Web apps & dashboards", "Customer accounts, admin panels and the database behind them, built to grow with you.", "app-window"],
  ["API development and integration", "Payments & integrations", "Paystack, WhatsApp, email and third-party APIs, wired in properly, including when they fail.", "plug"],
  ["Website improvements", "Fix & speed up", "Already live but slow, or broken on mobile? I find the cause and fix it.", "gauge"],
];
for (const [i, [oldTitle, title, description, icon]] of keep.entries()) {
  const id = byTitle[oldTitle] ?? byTitle[title];
  if (!id) continue;
  check(`service ${title}`, await db.from("services").update({ title, description, icon, sort_order: i, is_published: true }).eq("id", id));
}
const keepIds = keep.map(([o, t]) => byTitle[o] ?? byTitle[t]).filter(Boolean);
check(
  "hide other services",
  await db.from("services").update({ is_published: false }).not("id", "in", `(${keepIds.join(",")})`),
);

/* ------------------------------------------------------------------- skills */

const extraSkills = [
  ["Tailwind CSS", "frontend", 4],
  ["Vite", "frontend", 5],
  ["Drizzle ORM", "tools", 3],
  ["Git", "tools", 4],
  ["Vercel", "tools", 5],
];
const { data: existingSkills } = await db.from("skills").select("name");
const have = new Set((existingSkills ?? []).map((s) => s.name.toLowerCase()));
for (const [name, category, sort_order] of extraSkills) {
  if (have.has(name.toLowerCase())) continue;
  check(`skill ${name}`, await db.from("skills").insert({ name, category, sort_order, is_enabled: true, note: null }));
}

/* ----------------------------------------------------------------- projects */

const projects = [
  {
    slug: "buybiz",
    title: "BUYBIZ",
    sort_order: 0,
    is_featured: true,
    category: "Marketplace & payments",
    short_description:
      "A proxy marketplace priced in naira. Top up a wallet, pick a plan and get connection details the moment allocation completes.",
    full_description: `## The problem
Buying proxies from Nigeria usually means dollar cards and foreign checkouts. BUYBIZ sells them in naira, from a wallet.

## What I built
- A wallet where every naira is a ledger entry, so balances can always be traced
- Paystack deposits that only count after the server confirms them
- Instant allocation, automatic expiry, and an automatic refund if stock runs out
- An admin console for stock, orders, payments and campaigns

## Stack
Next.js, TypeScript, PostgreSQL, Supabase, Paystack, Tailwind CSS.`,
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Supabase", "Paystack", "Tailwind CSS"],
    thumbnail_url: "/images/projects/buybiz-home-v2.jpg",
    thumbnail_alt: "BUYBIZ home page: Proxy access, priced in naira, beside a plan picker showing ₦3,000 for 30 days.",
    live_url: "https://www.buybiz.store",
    github_url: null,
    images: [
      ["/images/projects/buybiz-home-v2.jpg", "BUYBIZ home page", "The plan picker is on the first screen: price, expiry and renewal at a glance."],
      ["/images/projects/buybiz-pricing-v2.jpg", "BUYBIZ pricing page", "Four plans, one wallet, no extra fees at checkout."],
      ["/images/projects/buybiz-mobile.jpg", "BUYBIZ on a phone", "Built for the phone first; that's where most customers buy."],
    ],
  },
  {
    slug: "goodylicious-foods",
    title: "Goodlicious Kitchen",
    sort_order: 1,
    is_featured: true,
    category: "Food delivery & catering",
    short_description:
      "Food delivery and event catering for a Port Harcourt kitchen. Order jollof in a few taps, or plan a 2,000-guest wedding and get a quote.",
    full_description: `## The problem
Orders came in by chat, one message at a time, and catering quotes lived in someone's head.

## What I built
- A menu with photos and options, a cart, and checkout for delivery or pickup, now or scheduled
- Live order tracking for customers
- A step-by-step catering booking with a live estimate and a written quote the customer accepts
- Customer accounts, a support centre with chat, and a dashboard for the kitchen

## Stack
Next.js, React, TypeScript, PostgreSQL with Drizzle ORM, Tailwind CSS, Motion.

## Version one
The first Goodylicious site was a single HTML page with orders stored in the browser. This rebuild replaced it with a real backend.`,
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle ORM", "Tailwind CSS", "Motion"],
    thumbnail_url: "/images/projects/goodlicious-home.jpg",
    thumbnail_alt: "Goodlicious home page: a split hero with food delivery on the left and event catering on the right.",
    live_url: "https://goodlious-kitchen.vercel.app/",
    github_url: "https://github.com/NicksonX/GOODLIOUS-KITCHEN-",
    images: [
      ["/images/projects/goodlicious-home.jpg", "Goodlicious home page", "One hero, two businesses: drag the divider between delivery and catering."],
      ["/images/projects/goodlicious-menu.jpg", "Goodlicious menu", "Categories, filters and an order panel that follows you down the page."],
      ["/images/projects/goodlicious-mobile.jpg", "Goodlicious on a phone", "On phones, a bottom tab bar keeps menu, events and orders in thumb reach."],
    ],
  },
  {
    slug: "examify",
    title: "EXAMIFY",
    sort_order: 2,
    is_featured: true,
    category: "EdTech platform",
    short_description:
      "Exam practice for WAEC, JAMB, NECO and Post-UTME. Study by subject, sit timed CBT exams, and review every answer after.",
    full_description: `## The problem
Students prepare for computer-based exams on paper. EXAMIFY lets them practise the real format.

## What I built
- Sign in with Google or Apple
- Structured study material for secondary-school subjects and university courses
- Timed CBT practice with a full results review
- A wallet with Paystack top-ups, referrals and withdrawals, behind admin review queues

## Stack
React, TypeScript, Vite, Supabase (Auth and PostgreSQL), Paystack, Tailwind CSS.`,
    technologies: ["React", "TypeScript", "Vite", "Supabase", "PostgreSQL", "Paystack"],
    thumbnail_url: "/images/projects/examify-home.jpg",
    thumbnail_alt: "EXAMIFY home page: Practise like it's the real thing, beside an example physics result card.",
    live_url: "https://examifycom.vercel.app",
    github_url: "https://github.com/NicksonX/EXAMIFY",
    images: [
      ["/images/projects/examify-home.jpg", "EXAMIFY home page", "An exam-paper look, so practice feels like the real hall."],
      ["/images/projects/examify-mobile.jpg", "EXAMIFY on a phone", "Most students practise on their phones, so every screen starts there."],
    ],
  },
  {
    slug: "lo-mas-empires",
    title: "Lo Ma's Empires",
    sort_order: 3,
    is_featured: true,
    category: "Beauty & booking",
    short_description:
      "A booking site for a hair, nails and lash studio. Pick a service and a time slot, and the booking lands in the owner's WhatsApp.",
    full_description: `## The problem
The studio booked everything by DM, so slots and prices got lost in the chat.

## What I built
- A service shop for hair, nails and lashes
- A booking form with service, date and time slots
- Bank-transfer checkout with full or half payment
- A handoff to WhatsApp, where the studio already talks to clients

## Stack
HTML, CSS, JavaScript, WhatsApp, Netlify.`,
    technologies: ["HTML5", "CSS3", "JavaScript", "WhatsApp", "Netlify"],
    live_url: "https://lomasempires.netlify.app/",
    images: null,
  },
  {
    slug: "nickson-labs-portfolio",
    title: "This portfolio",
    sort_order: 4,
    is_featured: false,
    category: "Full-stack app",
    short_description: "This site and the CMS behind it. Every word and image here can be edited from a private admin panel.",
    full_description: `## What it is
The site you're on, plus a private CMS. Projects, services, skills and this text are all database rows.

## What I built
- Public site, case studies and a printable resume
- An admin panel for projects, media, profile, services, messages and the CV
- Row-level security on every table
- A contact form with per-address rate limits
- A live GitHub feed that refreshes every hour

## Stack
Next.js, TypeScript, PostgreSQL, Supabase, Tailwind CSS.`,
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Supabase", "Tailwind CSS"],
    live_url: "https://nicksonlabsss.vercel.app",
    github_url: "https://github.com/NicksonX/NICKSON-LABS-PORTFOLIO",
    images: null,
  },
];

for (const { images, ...p } of projects) {
  const { data: existing } = await db.from("projects").select("id").eq("slug", p.slug).maybeSingle();
  let id = existing?.id;
  if (id) {
    check(`project ${p.slug}`, await db.from("projects").update(p).eq("id", id));
  } else {
    const res = await db
      .from("projects")
      .insert({ ...p, status: "published", build_status: "completed", published_at: new Date().toISOString() })
      .select("id")
      .single();
    check(`project ${p.slug} (new)`, res);
    id = res.data?.id;
  }
  if (!id || !images) continue;
  check(`images ${p.slug} cleared`, await db.from("project_images").delete().eq("project_id", id));
  check(
    `images ${p.slug}`,
    await db.from("project_images").insert(
      images.map(([image_url, alt_text, caption], sort_order) => ({ project_id: id, image_url, alt_text, caption, sort_order })),
    ),
  );
}
