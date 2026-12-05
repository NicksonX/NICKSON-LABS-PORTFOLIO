-- =============================================================================
-- NICKSON LABS portfolio: core schema
-- Tables, constraints, indexes and triggers. Security (RLS, storage, grants)
-- lives in the next migration so the two can be reviewed separately.
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- Keeps updated_at honest on every UPDATE ------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Administrators
-- A user can sign in through Supabase Auth, but only rows in this table are
-- treated as administrators. Rows are added with the service role (see README).
-- -----------------------------------------------------------------------------
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Profile (single row)
-- -----------------------------------------------------------------------------
create table public.profiles (
  id                  smallint primary key default 1 check (id = 1),
  name                text not null check (char_length(name) between 1 and 80),
  brand_name          text not null check (char_length(brand_name) between 1 and 80),
  title               text not null check (char_length(title) between 1 and 160),
  headline            text not null check (char_length(headline) between 1 and 160),
  intro               text not null check (char_length(intro) between 1 and 600),
  bio                 text not null default '' check (char_length(bio) <= 6000),
  principles          jsonb not null default '[]'::jsonb check (jsonb_typeof(principles) = 'array'),
  photo_url           text,
  photo_alt           text check (char_length(photo_alt) <= 300),
  location            text check (char_length(location) <= 120),
  availability_status text not null default 'available'
                      check (availability_status in ('available', 'limited', 'unavailable')),
  availability_note   text check (char_length(availability_note) <= 120),
  primary_email       text not null check (primary_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  secondary_email     text check (secondary_email is null or secondary_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  updated_at          timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Site settings (single row)
-- -----------------------------------------------------------------------------
create table public.site_settings (
  id                   smallint primary key default 1 check (id = 1),
  site_title           text not null check (char_length(site_title) between 1 and 120),
  meta_description     text not null check (char_length(meta_description) between 1 and 320),
  seo_keywords         text[] not null default '{}',
  favicon_url          text,
  social_links         jsonb not null default '[]'::jsonb check (jsonb_typeof(social_links) = 'array'),
  footer_text          text check (char_length(footer_text) <= 280),
  contact_form_enabled boolean not null default true,
  show_testimonials    boolean not null default true,
  updated_at           timestamptz not null default now()
);

create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Media library (files live in Supabase Storage, rows describe them)
-- -----------------------------------------------------------------------------
create table public.media (
  id          uuid primary key default gen_random_uuid(),
  bucket      text not null default 'media' check (bucket in ('media')),
  path        text not null check (char_length(path) between 1 and 400),
  public_url  text not null,
  file_name   text not null check (char_length(file_name) between 1 and 200),
  mime_type   text not null,
  size_bytes  integer not null check (size_bytes > 0),
  width       integer check (width is null or width > 0),
  height      integer check (height is null or height > 0),
  alt_text    text check (char_length(alt_text) <= 300),
  folder      text not null default 'general'
              check (folder in ('general', 'projects', 'profile', 'services', 'testimonials', 'site')),
  created_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  unique (bucket, path)
);

create index media_created_at_idx on public.media (created_at desc);
create index media_folder_idx on public.media (folder, created_at desc);
create index media_public_url_idx on public.media (public_url);

-- -----------------------------------------------------------------------------
-- Projects and their gallery images
-- -----------------------------------------------------------------------------
create table public.projects (
  id                uuid primary key default gen_random_uuid(),
  title             text not null check (char_length(title) between 1 and 120),
  slug              text not null unique
                    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  short_description text not null check (char_length(short_description) between 1 and 300),
  full_description  text not null default '' check (char_length(full_description) <= 20000),
  category          text check (char_length(category) <= 60),
  technologies      text[] not null default '{}',
  thumbnail_url     text,
  thumbnail_alt     text check (char_length(thumbnail_alt) <= 300),
  live_url          text check (live_url is null or live_url ~* '^https?://'),
  github_url        text check (github_url is null or github_url ~* '^https?://'),
  completed_on      date,
  build_status      text not null default 'completed' check (build_status in ('completed', 'in_progress')),
  is_featured       boolean not null default false,
  status            text not null default 'draft' check (status in ('draft', 'published')),
  sort_order        integer not null default 0,
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index projects_public_idx on public.projects (status, sort_order, created_at desc);
create index projects_featured_idx on public.projects (is_featured, sort_order) where status = 'published';
create index projects_category_idx on public.projects (category);

create trigger projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

create table public.project_images (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  image_url  text not null,
  alt_text   text check (char_length(alt_text) <= 300),
  caption    text check (char_length(caption) <= 300),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index project_images_project_idx on public.project_images (project_id, sort_order);
create index project_images_url_idx on public.project_images (image_url);

-- -----------------------------------------------------------------------------
-- Skills
-- -----------------------------------------------------------------------------
create table public.skills (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 60),
  category   text not null check (category in ('languages', 'frontend', 'backend', 'tools')),
  sort_order integer not null default 0,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (category, name)
);

create index skills_public_idx on public.skills (category, sort_order) where is_enabled;

create trigger skills_updated_at before update on public.skills
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Services
-- -----------------------------------------------------------------------------
create table public.services (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 1 and 80),
  description  text not null check (char_length(description) between 1 and 600),
  icon         text not null default 'layers' check (char_length(icon) <= 40),
  image_url    text,
  sort_order   integer not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index services_public_idx on public.services (sort_order) where is_published;

create trigger services_updated_at before update on public.services
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Experience
-- -----------------------------------------------------------------------------
create table public.experiences (
  id              uuid primary key default gen_random_uuid(),
  role            text not null check (char_length(role) between 1 and 120),
  organization    text not null check (char_length(organization) between 1 and 120),
  employment_type text check (char_length(employment_type) <= 60),
  location        text check (char_length(location) <= 120),
  start_date      date not null,
  end_date        date,
  is_current      boolean not null default false,
  description     text not null default '' check (char_length(description) <= 4000),
  highlights      text[] not null default '{}',
  sort_order      integer not null default 0,
  is_published    boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (end_date is null or end_date >= start_date),
  check (not (is_current and end_date is not null))
);

create index experiences_public_idx on public.experiences (start_date desc) where is_published;

create trigger experiences_updated_at before update on public.experiences
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Education
-- -----------------------------------------------------------------------------
create table public.education (
  id             uuid primary key default gen_random_uuid(),
  institution    text not null check (char_length(institution) between 1 and 160),
  qualification  text check (char_length(qualification) <= 160),
  field_of_study text check (char_length(field_of_study) <= 160),
  courses        text[] not null default '{}',
  start_date     date,
  end_date       date,
  description    text not null default '' check (char_length(description) <= 4000),
  sort_order     integer not null default 0,
  is_published   boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create index education_public_idx on public.education (sort_order) where is_published;

create trigger education_updated_at before update on public.education
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Testimonials (never seeded: only real ones get added through the CMS)
-- -----------------------------------------------------------------------------
create table public.testimonials (
  id           uuid primary key default gen_random_uuid(),
  author_name  text not null check (char_length(author_name) between 1 and 120),
  author_role  text check (char_length(author_role) <= 120),
  company      text check (char_length(company) <= 120),
  quote        text not null check (char_length(quote) between 1 and 1200),
  avatar_url   text,
  sort_order   integer not null default 0,
  is_published boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index testimonials_public_idx on public.testimonials (sort_order) where is_published;

create trigger testimonials_updated_at before update on public.testimonials
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Documents (CV). Only one CV can be current at a time.
-- -----------------------------------------------------------------------------
create table public.documents (
  id         uuid primary key default gen_random_uuid(),
  kind       text not null default 'cv' check (kind in ('cv')),
  title      text not null check (char_length(title) between 1 and 160),
  path       text not null unique check (char_length(path) between 1 and 400),
  public_url text not null,
  file_name  text not null check (char_length(file_name) between 1 and 200),
  size_bytes integer not null check (size_bytes > 0),
  is_current boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create unique index documents_one_current_per_kind on public.documents (kind) where is_current;
create index documents_created_at_idx on public.documents (created_at desc);

-- -----------------------------------------------------------------------------
-- Contact messages
-- -----------------------------------------------------------------------------
create table public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 120),
  email      text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject    text not null check (char_length(subject) between 1 and 200),
  message    text not null check (char_length(message) between 10 and 5000),
  status     text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  ip_hash    text check (char_length(ip_hash) <= 128),
  user_agent text check (char_length(user_agent) <= 400),
  read_at    timestamptz,
  created_at timestamptz not null default now()
);

create index contact_messages_status_idx on public.contact_messages (status, created_at desc);
create index contact_messages_rate_idx on public.contact_messages (ip_hash, created_at desc);
create index contact_messages_email_idx on public.contact_messages (lower(email), created_at desc);

-- -----------------------------------------------------------------------------
-- Admin activity log
-- -----------------------------------------------------------------------------
create table public.admin_activity (
  id          bigint generated always as identity primary key,
  actor_id    uuid references auth.users (id) on delete set null,
  action      text not null check (action in ('create', 'update', 'delete', 'publish', 'unpublish', 'upload', 'replace', 'reorder', 'status')),
  entity_type text not null check (char_length(entity_type) <= 40),
  entity_id   text check (char_length(entity_id) <= 80),
  summary     text not null check (char_length(summary) <= 300),
  created_at  timestamptz not null default now()
);

create index admin_activity_created_at_idx on public.admin_activity (created_at desc);
