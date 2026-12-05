import type { Education, Profile, Project, Service, SiteContent, SiteSettings, Skill } from "@/types/content";

/**
 * Starting content, identical to supabase/migrations/*_seed_content.sql.
 *
 * The site renders this when Supabase is not configured yet, so `npm run dev`
 * works on a fresh clone. Once Supabase is connected, the database is the only
 * source of truth and this file is not used.
 *
 * Everything here is either supplied by Caleb or verifiable on the live sites.
 * No employers, dates, qualifications, client names, metrics or testimonials
 * are invented. Anything unknown is left null or empty and can be filled in
 * from /admin.
 */

export const seedProfile: Profile = {
  name: "Caleb",
  brandName: "NICKSON LABS",
  title: "Full-Stack Developer | Software Engineer | Digital Product Builder",
  headline: "I build the storefront and the system behind it.",
  intro:
    "I'm Caleb, a full-stack developer working under NICKSON LABS. I build business websites and the applications behind them: React and Next.js on the front, Node, Postgres and Supabase behind. Three are live; the fourth is this site.",
  bio: [
    "I'm Caleb, and NICKSON LABS is the name I work under. It is one person: me. Most of the work starts the same way, with a business that has real customers and no system. The menu lives in a message, the bookings live in a notebook, the prices live with whoever answers the phone.",
    "I work out what has to happen before I choose anything. What is being sold, what the customer has to decide, what still needs a human to confirm. On the food site that meant a menu grouped by dish type with a price per portion, a cart that keeps its contents while you browse, and a checkout that ends with a reference the customer can quote. On the beauty site it meant appointment slots and a handoff to WhatsApp, so a booking starts on the site and finishes in a conversation.",
    "The two business sites are front-end builds: one HTML file each, no framework, state in the browser. That was the right scope for businesses whose value sat in the interface. BUYBIZ is the other end of it: accounts, Paystack deposits, a wallet ledger, allocations that expire and an admin console. This portfolio is the same shape at a smaller size, with row-level security on every table and a CMS, so each section here is a database row with a form in front of it.",
    "I iterate small and show something clickable early. A screenshot of a screen you cannot use is a worse conversation than a rough page that works.",
  ].join("\n\n"),
  principles: [
    {
      title: "Failure states come first",
      body: "A card that fails, a request that times out, an email that is already registered. Most of the work is there, and it is the part a demo never shows.",
    },
    {
      title: "A demo is not a deployment",
      body: "Two of these projects keep their state in the browser; BUYBIZ moves money and cannot. The gap between them is scope, and it gets stated rather than discovered.",
    },
    {
      title: "Persistence is a design decision",
      body: "Where state lives decides what the product can do. Browser storage carries a catalogue; an order belongs in a database, with constraints enforced on the server.",
    },
    {
      title: "Test the journey, not the landing page",
      body: "A homepage that looks right proves very little. The paths worth testing start at add-to-cart and end at a confirmation someone can quote.",
    },
    {
      title: "Content the owner can change",
      body: "If changing a price needs a developer, the site is not finished. Every section here is a row in the CMS, not a line in a template.",
    },
    {
      title: "Readable beats clever",
      body: "The next person to read the code is usually me six months later, with no memory of the clever part. Names and types cost an hour and save a day.",
    },
  ],
  processSteps: [
    {
      title: "Understand the business",
      body: "How orders arrive today, who confirms them, what a customer asks before buying. This is the brief; the feature list comes after it.",
    },
    {
      title: "Define what has to work",
      body: "A short list of must-haves and a shorter list of must-work-well. Scope gets decided here, in writing, before any code.",
    },
    {
      title: "Plan the interface and the data together",
      body: "Screens and tables on the same page. A field with nowhere to be stored is a bug that has not happened yet.",
    },
    {
      title: "Build in thin vertical slices",
      body: "One journey at a time, from the screen through to the data it needs, so there is something clickable early and nothing gets built blind.",
    },
    {
      title: "Test the paths people take",
      body: "Order, book, sign in, fail, retry. On a phone, on a slow connection, and with the form filled in wrongly on purpose.",
    },
    {
      title: "Ship, watch, improve",
      body: "Deploy, then look at where people stop. The first release is a starting point with a changelog, not a finished monument.",
    },
  ],
  photoUrl: "/images/profile.jpg",
  photoAlt: "Illustrated portrait of Caleb in round yellow-tinted glasses and a black hoodie",
  location: null,
  availabilityStatus: "available",
  availabilityNote: "Remote roles and freelance projects",
  primaryEmail: "web3kelep@gmail.com",
  secondaryEmail: "nixonlabs@gmail.com",
  updatedAt: null,
};

export const seedSettings: SiteSettings = {
  siteTitle: "Caleb, Full-Stack Developer | NICKSON LABS",
  metaDescription:
    "Caleb builds business websites and web applications as NICKSON LABS: React, Next.js and TypeScript on the front, Node, PostgreSQL and Supabase behind.",
  seoKeywords: [
    "full-stack developer",
    "React developer",
    "Next.js developer",
    "TypeScript",
    "Node.js",
    "Python",
    "PostgreSQL",
    "NICKSON LABS",
  ],
  faviconUrl: null,
  socialLinks: [
    { label: "GitHub", url: "https://github.com/NicksonX" },
    { label: "X", url: "https://x.com/WEB3_NICKS" },
  ],
  footerText: "NICKSON LABS is Caleb: full-stack development, one developer, no agency.",
  contactFormEnabled: true,
  showTestimonials: true,
};

const skill = (
  id: string,
  name: string,
  category: Skill["category"],
  note: string,
  sortOrder: number,
): Skill => ({
  id,
  name,
  note,
  category,
  sortOrder,
  isEnabled: true,
});

export const seedSkills: Skill[] = [
  skill(
    "seed-skill-ts",
    "TypeScript",
    "languages",
    "Types on the data that crosses a server boundary, so a renamed column breaks the build instead of the page.",
    0,
  ),
  skill("seed-skill-js", "JavaScript", "languages", "The language under everything here, including both live sites, which ship as plain JS.", 1),
  skill("seed-skill-py", "Python", "languages", "Scripts, data work and small services: the tool I reach for outside the browser.", 2),
  skill("seed-skill-react", "React.js", "frontend", "Component-based interfaces, with the loading, empty and error states built as components too.", 0),
  skill("seed-skill-next", "Next.js", "frontend", "App Router, server components, server actions and revalidation. This site runs on it.", 1),
  skill("seed-skill-html", "HTML5", "frontend", "Semantic structure first, because it decides what a screen reader and a search engine get.", 2),
  skill("seed-skill-css", "CSS3", "frontend", "Layout, type and interaction states. Tailwind on this site, hand-written CSS on the two live builds.", 3),
  skill("seed-skill-node", "Node.js", "backend", "APIs, server actions and the build tooling around them.", 0),
  skill("seed-skill-express", "Express.js", "backend", "Small HTTP services with explicit routing, validation and error shapes.", 1),
  skill("seed-skill-postgres", "PostgreSQL", "tools", "Relational data with real constraints, indexes and row-level security.", 0),
  skill("seed-skill-supabase", "Supabase", "tools", "Postgres, auth, storage and policies behind this portfolio's CMS.", 1),
  skill("seed-skill-rest", "REST APIs", "tools", "Endpoints, status codes and error bodies that a client can actually act on.", 2),
];

const service = (id: string, title: string, description: string, icon: string, sortOrder: number): Service => ({
  id,
  title,
  description,
  icon,
  imageUrl: null,
  sortOrder,
  isPublished: true,
});

export const seedServices: Service[] = [
  service(
    "seed-service-1",
    "Business websites",
    "A site that explains what you do and gives people a way to act on it, from the pages and navigation to the route between reading and contacting you.",
    "monitor",
    0,
  ),
  service(
    "seed-service-2",
    "Web applications",
    "For when a page is not enough: accounts, dashboards, records, approvals. I build the interface and the data model that sits behind it.",
    "app-window",
    1,
  ),
  service(
    "seed-service-3",
    "Front-end development",
    "React and Next.js interfaces built from components that stay consistent, with the loading, empty and error states designed instead of forgotten.",
    "layers",
    2,
  ),
  service(
    "seed-service-4",
    "Backend development",
    "Node, Express or Python behind the site: endpoints, validation and a schema with constraints, so bad data cannot get in through the front door.",
    "server",
    3,
  ),
  service(
    "seed-service-5",
    "API development and integration",
    "Connecting your site to payments, email, WhatsApp or an internal system, with the error handling and retry behaviour tested while the failure cases are still available.",
    "plug",
    4,
  ),
  service(
    "seed-service-6",
    "Online ordering and booking",
    "Menu or service list through to a confirmed order or appointment: cart, quantities, contact details, a reference number, and the screen the owner checks it on.",
    "gauge",
    5,
  ),
  service(
    "seed-service-7",
    "Website improvements",
    "Already live and quietly broken: a layout that collapses on a phone, a form that sends nothing, a page that takes six seconds. I find the causes and fix them in order of cost.",
    "wrench",
    6,
  ),
  service(
    "seed-service-8",
    "Performance optimization",
    "Measure first, then fix the largest cause. Usually images, then bundle size, then a query that runs on every request. No rewrites until the numbers ask for one.",
    "shield-check",
    7,
  ),
];

const project = (p: Partial<Project> & Pick<Project, "id" | "title" | "slug" | "shortDescription">): Project => ({
  fullDescription: "",
  category: null,
  technologies: [],
  thumbnailUrl: null,
  thumbnailAlt: null,
  liveUrl: null,
  githubUrl: null,
  completedOn: null,
  buildStatus: "completed",
  isFeatured: true,
  status: "published",
  sortOrder: 0,
  publishedAt: null,
  createdAt: null,
  updatedAt: null,
  images: [],
  ...p,
});

export const seedProjects: Project[] = [
  project({
    id: "seed-project-buybiz",
    title: "BUYBIZ",
    slug: "buybiz",
    shortDescription:
      "A Nigerian marketplace selling proxy access for naira from a wallet: Paystack deposits, verified credit, time-limited allocations, automatic refunds and an admin console.",
    fullDescription: [
      "## The business",
      "BUYBIZ sells proxy access to customers in Nigeria who do not want to pay for it with a dollar card. Customers fund a naira wallet, buy a plan that runs for 24 hours, 7 days or 30 days, and get connection details in a dashboard with a real expiry and no auto-renewal.",
      "",
      "This is the first complete product I built. The two sites further down this page sell an idea of a business; this one takes money, holds stock and has to be right when something fails.",
      "",
      "## What it needed",
      "Accounts and email verification, because there is a wallet behind the login. A Paystack deposit path that credits nothing until the payment is verified on the server. Inventory that reflects what can actually be allocated right now. A refund that happens on its own when stock runs out mid-purchase, instead of becoming a support ticket. An admin console that can see orders, allocations, payments and stock without touching the database by hand.",
      "",
      "## What I built",
      "- A marketing site, an auth and onboarding flow, a customer dashboard and a separate admin console in one Next.js application",
      "- Supabase Auth with Postgres through a connection pool, across 83 migrations",
      "- Paystack deposits credited only after server verification or a verified webhook",
      "- An append-only wallet ledger: deposits, purchases, refunds and adjustments are rows, and a balance can always be rebuilt from them",
      "- Proxy inventory and allocations with an expiry timestamp; expired allocations stop serving credentials",
      "- Automatic refund to the wallet when allocation fails after payment, written in the same transaction",
      "- Referral campaign and Featured Task rewards with their own verification path",
      "- Transactional email through Resend over HTTPS, PDF reports with PDFKit, and a demo mode on PGlite so the whole product runs without a database account",
      "- 36 test files covering the money and allocation rules",
      "",
      "## Decisions",
      "The wallet is a ledger, not a balance column. Every movement is a row with a reason, so a balance is a query rather than a number that can drift, and every naira in the product can be traced. Credit only happens after the server has verified the payment; the webhook and the manual verify path call the same service, so they cannot disagree. When allocation fails after a payment has gone through, the refund runs inside the same transaction as the failed purchase: the customer does not have to ask. Expiry is enforced in the database, and the interface stops showing credentials after it. The shared-access model is stated next to the price instead of in a footnote, including that a shared upstream credential cannot be revoked for one customer only. Services that do not exist yet have no price and no checkout button, so nothing can be bought that cannot be delivered.",
      "",
      "## What it does not do yet",
      "- Wallet credit cannot be withdrawn. It is an internal purchasing balance, and the site says so before anyone deposits.",
      "- Shared upstream credentials cannot be revoked per customer. Expiry is enforced in BUYBIZ's own database, and a customer who has already copied a shared password keeps it until the upstream login changes.",
      "- Upstream credential rotation is manual: the provider has no per-customer API, so rotation is an admin action with a confirmation step and an audit entry.",
      "- Virtual numbers and PayPal services are placeholder pages marked coming soon, with no prices and no checkout.",
      "- Email and SMS reminders are switched off until an approved provider is configured; reminders inside the app work today.",
    ].join("\n"),
    category: "Payments and marketplace",
    technologies: ["Next.js", "React", "TypeScript", "PostgreSQL", "Supabase", "Paystack", "Tailwind CSS", "PGlite"],
    thumbnailUrl: "/images/projects/buybiz-home.webp",
    thumbnailAlt: "BUYBIZ home page: a black headline reading Proxy access. Pay in naira. beside a wireframe globe of proxy regions.",
    liveUrl: "https://www.buybiz.store",
    sortOrder: 0,
    images: [
      {
        imageUrl: "/images/projects/buybiz-home.webp",
        altText: "BUYBIZ landing page",
        caption: "The storefront states the model on the first screen: wallet first, naira prices, real expiry.",
        sortOrder: 0,
      },
      {
        imageUrl: "/images/projects/buybiz-pricing.webp",
        altText: "BUYBIZ pricing page with four wallet-funded plans and a country filter",
        caption: "Pricing reads stock as well as price, so a plan that cannot be allocated says so.",
        sortOrder: 1,
      },
    ],
  }),
  project({
    id: "seed-project-goodylicious",
    title: "Goodylicious Foods",
    slug: "goodylicious-foods",
    shortDescription:
      "A Nigerian catering site with a category menu, a cart, a checkout flow and an order dashboard. One HTML file, no framework, live on Netlify.",
    fullDescription: [
      "## The business",
      "A catering kitchen selling Nigerian food by the plate: rice dishes, swallow, proteins, sides and drinks, each with a price per serving. The site is the shopfront and the argument for ordering instead of messaging.",
      "",
      "## What it needed",
      "A menu that survives a phone screen, prices that move with the cart, a checkout that does not demand an account first, and somewhere the owner can see what came in.",
      "",
      "## What I built",
      "- A menu grouped into five categories, with tags for popular, vegetarian and spicy, and a price per serving",
      "- Filters that rebuild the grid from the same data the cart reads, so the two cannot disagree",
      "- A cart with quantities and a running total in naira",
      "- A checkout that collects name, phone, address and notes, then presents Paystack, bank transfer and crypto as payment routes",
      "- An order reference the customer can quote and a WhatsApp button that follows them down the page",
      "- An admin view with orders, menu items and users, so the owner has one screen instead of none",
      "",
      "## Decisions",
      "No framework and no build step. The site is a single HTML document with inline CSS and JavaScript, served straight from Netlify. For a shopfront this size, a component framework would have added a toolchain and a bundle without changing what the customer sees. The menu is data rather than markup: one array drives the grid, the filters and the cart. Ordering does not require an account, because every extra field before payment is a reason to leave.",
      "",
      "## What it does not do yet",
      "- Orders are not stored. The confirmation and the reference are generated in the browser, and the admin tables show sample data. Nothing reaches a server.",
      "- The payment step presents three methods but calls no processor. No card details are collected and no money moves.",
      "- The counters and reviews on the page are placeholder content, not real business results, and should be replaced or removed before the site is shown to customers.",
    ].join("\n"),
    category: "Food and ordering",
    technologies: ["HTML5", "CSS3", "JavaScript", "Netlify"],
    thumbnailUrl: "/images/projects/goodylicious-home.webp",
    thumbnailAlt: "The Goodylicious Foods home page: a dark serif headline over a warm cream hero with an order button and a delivery card.",
    liveUrl: "https://goodylicousfoodss.netlify.app/",
    sortOrder: 1,
    images: [
      {
        imageUrl: "/images/projects/goodylicious-home.webp",
        altText: "Goodylicious Foods landing screen",
        caption: "The home page. One warm colour, one action, no carousel.",
        sortOrder: 0,
      },
      {
        imageUrl: "/images/projects/goodylicious-menu.webp",
        altText: "Menu categories and dish cards with naira prices",
        caption: "Categories filter the menu; every dish carries a price per serving.",
        sortOrder: 1,
      },
    ],
  }),
  project({
    id: "seed-project-lomas",
    title: "Lo Ma's Empires",
    slug: "lo-mas-empires",
    shortDescription:
      "A beauty studio site where services, appointment slots and a WhatsApp handoff replace phoning the salon. One HTML file, live on Netlify.",
    fullDescription: [
      "## The business",
      "A beauty studio working in hair, nails and lashes, with services and products sold side by side and appointments booked ahead.",
      "",
      "## What it needed",
      "Services presented as something you can book, not a list you have to phone about. A booking that ends where the studio already answers messages. A way to take payment without a payment gateway.",
      "",
      "## What I built",
      "- A shop collection for human hair, custom nails and lash work",
      "- A booking form with service, date and five fixed time slots",
      "- A confirmation step that carries the booking into WhatsApp, with Instagram and TikTok for customers who prefer them",
      "- A cart and a bank-transfer checkout showing the account, the amount and a choice of full or half payment",
      "- A session-level admin view for products and bookings",
      "",
      "## Decisions",
      "Browsing and booking are different jobs, so the hero gives each its own button instead of pretending a single path serves both. Payment is a bank transfer with the account and amount visible before checkout, because that needs no merchant account and no processor approval. The site's job ends at a complete booking request; the conversation closes it. That is a smaller claim than a booking engine, and it is the one the business can actually run today.",
      "",
      "## What it does not do yet",
      "- The admin view is session-only. Products added there do not survive a refresh, and no booking is stored anywhere.",
      "- Availability is not checked against a calendar, so two customers can request the same slot.",
      "- The product photography is stock imagery, not the studio's own.",
    ].join("\n"),
    category: "Beauty and booking",
    technologies: ["HTML5", "CSS3", "JavaScript", "WhatsApp", "Netlify"],
    thumbnailUrl: "/images/projects/lomas-home.webp",
    thumbnailAlt: "The Lo Ma's Empires home page: gold lettering over a black-and-white salon photograph.",
    liveUrl: "https://lomasempires.netlify.app/",
    sortOrder: 2,
    images: [
      {
        imageUrl: "/images/projects/lomas-home.webp",
        altText: "Lo Ma's Empires landing screen",
        caption: "Browsing and booking get their own entrances, because they are different jobs.",
        sortOrder: 0,
      },
      {
        imageUrl: "/images/projects/lomas-shop.webp",
        altText: "Signature service cards for human hair, custom nails and lash artistry",
        caption: "Three services, three photographs, one row that does not move when the page scrolls.",
        sortOrder: 1,
      },
    ],
  }),
  project({
    id: "seed-project-this-site",
    title: "This portfolio",
    slug: "nickson-labs-portfolio",
    shortDescription:
      "This site: Next.js and Supabase, a private CMS, row-level security on every table, and content that changes without a deploy.",
    fullDescription: [
      "## The business",
      "The site you are reading. A portfolio has to survive a recruiter skimming it and a founder checking whether the claims hold up, while the content keeps changing. Editing case studies in JSX would have been the wrong kind of maintenance.",
      "",
      "## What it needed",
      "Publish a project without a deploy. Keep drafts invisible. Hold screenshots and a CV somewhere that survives a rebuild. Validate everything on the server, because a public form is the only write path an attacker can reach.",
      "",
      "## What I built",
      "- A public site: home, project index, case studies, about, contact and a printable resume",
      "- A private CMS at /admin for projects, media, profile, skills, services, experience, education, testimonials, the CV, contact messages and site settings",
      "- Supabase Postgres with row-level security on every table, one administrator role, and storage buckets for media and documents",
      "- A contact form that writes through a database function with validation and a per-address rate limit",
      "- Structured data, a sitemap, robots rules and generated Open Graph images",
      "- A migration set that can be applied to an empty database and re-applied safely",
      "",
      "## Decisions",
      "The public site reads from Postgres, but falls back to seeded content when Supabase is not configured. A fresh clone renders without credentials, and the design can be reviewed before a backend exists. Reads use a cookie-less client so row-level security is the only access rule, and every row is mapped into a typed object at the boundary, which means a missing column degrades to a default instead of crashing a page. Drafts are enforced by the database rather than the UI: a drafted project returns nothing at its URL even if someone guesses the slug. Every admin write goes through a server action that re-checks the session and the admin row; the browser never holds a service key.",
      "",
      "## What it does not do yet",
      "- One role only. Everyone with admin access can do everything; there are no narrower editor permissions.",
      "- The database layer has an automated test suite. The interface does not, and a browser test that walks sign-in, publish and the contact form is the obvious next one to write.",
      "- English only, single locale, no translation layer.",
    ].join("\n"),
    category: "Full-stack application",
    technologies: ["Next.js", "React", "TypeScript", "PostgreSQL", "Supabase", "Tailwind CSS"],
    thumbnailUrl: null,
    thumbnailAlt: null,
    liveUrl: null,
    sortOrder: 3,
  }),
];

export const seedEducation: Education[] = [
  {
    id: "seed-education-uptake",
    institution: "Uptake",
    qualification: null,
    fieldOfStudy: null,
    courses: [],
    startDate: null,
    endDate: null,
    description: "",
    sortOrder: 0,
    isPublished: true,
  },
];

export const seedContent: SiteContent = {
  profile: seedProfile,
  settings: seedSettings,
  skills: seedSkills,
  services: seedServices,
  projects: seedProjects,
  experiences: [],
  education: seedEducation,
  testimonials: [],
  cvUrl: null,
};
