-- =============================================================================
-- NICKSON LABS portfolio: starting content
-- Only facts supplied by Nick or carried over from the original nicksonworks
-- site. No employers, dates, qualifications or testimonials are invented.
-- Everything here can be edited from /admin. Safe to re-run.
-- =============================================================================

insert into public.profiles (
  id, name, brand_name, title, headline, intro, bio, principles,
  photo_url, photo_alt, location, availability_status, availability_note,
  primary_email, secondary_email
) values (
  1,
  'Nick',
  'NICKSON LABS',
  'Senior Full-Stack Developer | Software Engineer | Digital Product Builder',
  'Engineering web products, from the interface to the database',
  'I build scalable, high-performance digital products. I pair frontend engineering with backend development to create intuitive interfaces, reliable applications and practical answers to real problems.',
  E'I''m Nick, a full-stack developer working under the NICKSON LABS name. I build web products end to end: the interface people use, the APIs behind it and the data model underneath.\n\nI start from the problem, not the stack. Before writing code I want to know who the product is for, what they need to get done and what would make it fail. That shapes the architecture, and it keeps the interface honest.\n\nOn the frontend I work in TypeScript, React and Next.js. On the backend I use Node.js, Express and Python to build APIs and services that are easy to reason about and extend. I write code for the next developer who has to read it.',
  '[
    {"title": "Useful first", "body": "Every feature has to earn its place by solving a real problem for the people using it."},
    {"title": "Architecture that scales", "body": "Clear boundaries between interface, API and data, so a product can grow without a rewrite."},
    {"title": "Frontend and backend together", "body": "Designing both sides at once avoids the mismatches that slow a team down later."},
    {"title": "Performance is a feature", "body": "Fast first loads, small bundles and efficient queries, measured rather than assumed."},
    {"title": "Considered user experience", "body": "Interfaces that stay accessible, responsive and predictable on every device."},
    {"title": "Maintainable code", "body": "Typed, readable and documented, so the next change stays cheap."}
  ]'::jsonb,
  '/images/profile.jpg',
  'Portrait of Nick',
  'Available worldwide for remote opportunities',
  'available',
  'Open to remote opportunities',
  'web3kelep@gmail.com',
  'nixonlabs@gmail.com'
)
on conflict (id) do nothing;

insert into public.site_settings (
  id, site_title, meta_description, seo_keywords, social_links, footer_text,
  contact_form_enabled, show_testimonials
) values (
  1,
  'Nickson | Senior Full-Stack Developer | NICKSON LABS',
  'Explore Nickson''s developer portfolio, showcasing full-stack engineering, modern web applications, React, Next.js, TypeScript, Node.js and Python.',
  array['Full-stack developer', 'React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'NICKSON LABS'],
  '[
    {"label": "GitHub", "url": "https://github.com/NicksonX"},
    {"label": "X", "url": "https://x.com/WEB3_NICKS"}
  ]'::jsonb,
  'NICKSON LABS is the independent practice of Nick, a full-stack developer.',
  true,
  true
)
on conflict (id) do nothing;

-- Skills -----------------------------------------------------------------------
insert into public.skills (name, category, sort_order) values
  ('TypeScript',       'languages', 0),
  ('JavaScript',       'languages', 1),
  ('Python',           'languages', 2),
  ('React.js',         'frontend',  0),
  ('Next.js',          'frontend',  1),
  ('HTML5',            'frontend',  2),
  ('CSS3',             'frontend',  3),
  ('Node.js',          'backend',   0),
  ('Express.js',       'backend',   1),
  ('REST APIs',        'tools',     0),
  ('Web3 integrations','tools',     1),
  ('Smart contracts',  'tools',     2)
on conflict (category, name) do nothing;

-- Services ---------------------------------------------------------------------
insert into public.services (title, description, icon, sort_order)
select v.title, v.description, v.icon, v.sort_order
from (values
  ('Full-stack web development',
   'End-to-end delivery of web products: data model, API and interface designed together and shipped as one system.',
   'layers', 0),
  ('Frontend engineering',
   'Accessible, responsive interfaces in React and Next.js, built from reusable components and tuned to load quickly.',
   'monitor', 1),
  ('Backend development',
   'APIs and services in Node.js, Express and Python, with clear data models, input validation and sensible error handling.',
   'server', 2),
  ('Web application development',
   'Dashboards, portals and internal tools with sign-in, role-based access and the workflows your team depends on.',
   'app-window', 3),
  ('API development and integration',
   'Designing REST APIs and connecting products to third-party services such as payments, email and identity providers.',
   'plug', 4),
  ('Website performance optimization',
   'Auditing Core Web Vitals, bundle size, images and queries, then fixing whatever slows real visitors down.',
   'gauge', 5),
  ('Technical consulting',
   'Advice on architecture, stack choices and delivery plans before you commit time and budget.',
   'messages-square', 6),
  ('Website maintenance',
   'Dependency updates, security patches, bug fixes and small improvements that keep a site healthy after launch.',
   'wrench', 7)
) as v(title, description, icon, sort_order)
where not exists (select 1 from public.services);

-- Projects (from the original portfolio) ---------------------------------------
insert into public.projects (
  title, slug, short_description, full_description, category, technologies,
  live_url, build_status, is_featured, status, sort_order, published_at
) values
(
  'Goodylicious Foods',
  'goodylicious-foods',
  'A mobile-first online store that brought a local food business online and made ordering easier.',
  E'## The problem\nA local food business needed an online presence to reach more customers and make ordering easier.\n\n## What I built\nA modern, mobile-first e-commerce site with clear navigation and a simple ordering flow.\n\n## Outcome\nExpanded customer reach and improved how orders are managed.',
  'E-commerce',
  '{}',
  'https://goodylicousfoodss.netlify.app/',
  'completed', true, 'published', 0, now()
),
(
  'Lo Ma''s Empires',
  'lo-mas-empires',
  'A brand website for a beauty business that showcases its services and gives clients a clear path to booking.',
  E'## The problem\nA beauty brand needed a premium online presence to showcase its services, build trust and attract new clients.\n\n## What I built\nAn elegant, easy-to-use website that puts the services and the brand first, with a clear path to booking an appointment.\n\n## Outcome\nStronger brand credibility, better client engagement and more appointment inquiries.',
  'Beauty and salon',
  '{}',
  'https://lomasempires.netlify.app/',
  'completed', true, 'published', 1, now()
),
(
  'DeFi Dashboard',
  'defi-dashboard',
  'One dashboard for tracking DeFi positions across protocols and chains. In active development.',
  E'## The problem\nPeople with positions across several DeFi protocols and chains have to jump between apps to see where their funds are.\n\n## The approach\nA single dashboard with real-time portfolio tracking and smart contract integrations.\n\n## Status\nIn active development. The smart contract architecture is complete.',
  'Web3 and DeFi',
  '{}',
  null,
  'in_progress', true, 'published', 2, now()
)
on conflict (slug) do nothing;

-- Education --------------------------------------------------------------------
insert into public.education (institution, sort_order)
select 'Uptake', 0
where not exists (select 1 from public.education);
