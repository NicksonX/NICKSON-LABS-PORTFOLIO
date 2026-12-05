-- =============================================================================
-- NICKSON LABS portfolio: security
-- Admin check, Row Level Security, grants, storage buckets and policies, and
-- the database functions the app calls for multi-step writes.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- is_admin(): the single source of truth for "may this request change content"
-- SECURITY DEFINER so it can read public.admins regardless of the caller's RLS.
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a where a.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Row Level Security on every table
-- -----------------------------------------------------------------------------
alter table public.admins           enable row level security;
alter table public.profiles         enable row level security;
alter table public.site_settings    enable row level security;
alter table public.media            enable row level security;
alter table public.projects         enable row level security;
alter table public.project_images   enable row level security;
alter table public.skills           enable row level security;
alter table public.services         enable row level security;
alter table public.experiences      enable row level security;
alter table public.education        enable row level security;
alter table public.testimonials     enable row level security;
alter table public.documents        enable row level security;
alter table public.contact_messages enable row level security;
alter table public.admin_activity   enable row level security;

-- admins: a signed-in user may see only their own row. Writes happen with the
-- service role (scripts/create-admin.mjs or the SQL editor), never from the app.
create policy "Users can read their own admin row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- profiles and site_settings: readable by everyone, writable by admins
create policy "Profile is public" on public.profiles
  for select to anon, authenticated using (true);
create policy "Admins can insert the profile" on public.profiles
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update the profile" on public.profiles
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Site settings are public" on public.site_settings
  for select to anon, authenticated using (true);
create policy "Admins can insert site settings" on public.site_settings
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update site settings" on public.site_settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- media: admin only (public files are served by Storage, not by this table)
create policy "Admins can read media" on public.media
  for select to authenticated using ((select public.is_admin()));
create policy "Admins can insert media" on public.media
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update media" on public.media
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete media" on public.media
  for delete to authenticated using ((select public.is_admin()));

-- projects: visitors see published projects only, drafts stay private
create policy "Published projects are public" on public.projects
  for select to anon, authenticated using (status = 'published' or (select public.is_admin()));
create policy "Admins can insert projects" on public.projects
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update projects" on public.projects
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete projects" on public.projects
  for delete to authenticated using ((select public.is_admin()));

create policy "Images of published projects are public" on public.project_images
  for select to anon, authenticated using (
    (select public.is_admin())
    or exists (
      select 1 from public.projects p
      where p.id = project_images.project_id and p.status = 'published'
    )
  );
create policy "Admins can insert project images" on public.project_images
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update project images" on public.project_images
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete project images" on public.project_images
  for delete to authenticated using ((select public.is_admin()));

-- Content collections with a visibility flag ---------------------------------
create policy "Enabled skills are public" on public.skills
  for select to anon, authenticated using (is_enabled or (select public.is_admin()));
create policy "Admins can insert skills" on public.skills
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update skills" on public.skills
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete skills" on public.skills
  for delete to authenticated using ((select public.is_admin()));

create policy "Published services are public" on public.services
  for select to anon, authenticated using (is_published or (select public.is_admin()));
create policy "Admins can insert services" on public.services
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update services" on public.services
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete services" on public.services
  for delete to authenticated using ((select public.is_admin()));

create policy "Published experience is public" on public.experiences
  for select to anon, authenticated using (is_published or (select public.is_admin()));
create policy "Admins can insert experience" on public.experiences
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update experience" on public.experiences
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete experience" on public.experiences
  for delete to authenticated using ((select public.is_admin()));

create policy "Published education is public" on public.education
  for select to anon, authenticated using (is_published or (select public.is_admin()));
create policy "Admins can insert education" on public.education
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update education" on public.education
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete education" on public.education
  for delete to authenticated using ((select public.is_admin()));

create policy "Published testimonials are public" on public.testimonials
  for select to anon, authenticated using (is_published or (select public.is_admin()));
create policy "Admins can insert testimonials" on public.testimonials
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update testimonials" on public.testimonials
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete testimonials" on public.testimonials
  for delete to authenticated using ((select public.is_admin()));

create policy "The current CV is public" on public.documents
  for select to anon, authenticated using (is_current or (select public.is_admin()));
create policy "Admins can insert documents" on public.documents
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can update documents" on public.documents
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete documents" on public.documents
  for delete to authenticated using ((select public.is_admin()));

-- contact_messages: no INSERT policy on purpose. Visitors can only write through
-- submit_contact_message(), which validates and rate-limits.
create policy "Admins can read messages" on public.contact_messages
  for select to authenticated using ((select public.is_admin()));
create policy "Admins can update messages" on public.contact_messages
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete messages" on public.contact_messages
  for delete to authenticated using ((select public.is_admin()));

create policy "Admins can read activity" on public.admin_activity
  for select to authenticated using ((select public.is_admin()));
create policy "Admins can write activity" on public.admin_activity
  for insert to authenticated with check ((select public.is_admin()) and actor_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Grants. RLS above decides which rows; grants decide which statements.
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on
  public.profiles, public.site_settings, public.projects, public.project_images,
  public.skills, public.services, public.experiences, public.education,
  public.testimonials, public.documents
to anon, authenticated;

grant insert, update, delete on
  public.profiles, public.site_settings, public.projects, public.project_images,
  public.skills, public.services, public.experiences, public.education,
  public.testimonials, public.documents, public.media
to authenticated;

grant select on public.media, public.admins, public.admin_activity to authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant insert on public.admin_activity to authenticated;
grant usage on sequence public.admin_activity_id_seq to authenticated;

revoke all on public.contact_messages, public.admin_activity, public.admins, public.media from anon;
revoke insert on public.contact_messages from authenticated;

-- -----------------------------------------------------------------------------
-- Contact form entry point (the only way to create a contact message)
-- -----------------------------------------------------------------------------
create or replace function public.submit_contact_message(
  p_name       text,
  p_email      text,
  p_subject    text,
  p_message    text,
  p_ip_hash    text default null,
  p_user_agent text default null
)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id     uuid;
  v_recent integer;
begin
  p_name    := btrim(coalesce(p_name, ''));
  p_email   := lower(btrim(coalesce(p_email, '')));
  p_subject := btrim(coalesce(p_subject, ''));
  p_message := btrim(coalesce(p_message, ''));

  if char_length(p_name) not between 1 and 120 then
    raise exception 'invalid_name' using errcode = '22023';
  end if;
  if char_length(p_email) > 254 or p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'invalid_email' using errcode = '22023';
  end if;
  if char_length(p_subject) not between 1 and 200 then
    raise exception 'invalid_subject' using errcode = '22023';
  end if;
  if char_length(p_message) not between 10 and 5000 then
    raise exception 'invalid_message' using errcode = '22023';
  end if;

  -- Per sender: at most 5 messages an hour from one address or one network
  select count(*) into v_recent
  from public.contact_messages m
  where m.created_at > now() - interval '1 hour'
    and (lower(m.email) = p_email or (p_ip_hash is not null and m.ip_hash = p_ip_hash));
  if v_recent >= 5 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  -- Global brake against floods
  select count(*) into v_recent
  from public.contact_messages m
  where m.created_at > now() - interval '10 minutes';
  if v_recent >= 50 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  insert into public.contact_messages (name, email, subject, message, ip_hash, user_agent)
  values (p_name, p_email, p_subject, p_message, left(p_ip_hash, 128), left(p_user_agent, 400))
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.submit_contact_message(text, text, text, text, text, text) from public;
grant execute on function public.submit_contact_message(text, text, text, text, text, text) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Admin write helpers. SECURITY INVOKER, so RLS still applies; the explicit
-- is_admin() check gives a clear error instead of a silent no-op.
-- -----------------------------------------------------------------------------

-- Create or update a project and replace its gallery in one transaction
create or replace function public.save_project(p_id uuid, p_project jsonb, p_images jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id     uuid := p_id;
  v_status text := coalesce(p_project ->> 'status', 'draft');
  v_tech   text[];
begin
  if not public.is_admin() then
    raise exception 'not_authorized' using errcode = '42501';
  end if;
  if p_images is null or jsonb_typeof(p_images) <> 'array' then
    raise exception 'invalid_images' using errcode = '22023';
  end if;

  select coalesce(array_agg(t.value), '{}')
  into v_tech
  from jsonb_array_elements_text(coalesce(p_project -> 'technologies', '[]'::jsonb)) as t(value);

  if v_id is null then
    insert into public.projects (
      title, slug, short_description, full_description, category, technologies,
      thumbnail_url, thumbnail_alt, live_url, github_url, completed_on, build_status,
      is_featured, status, sort_order, published_at
    ) values (
      p_project ->> 'title',
      p_project ->> 'slug',
      p_project ->> 'short_description',
      coalesce(p_project ->> 'full_description', ''),
      nullif(p_project ->> 'category', ''),
      v_tech,
      nullif(p_project ->> 'thumbnail_url', ''),
      nullif(p_project ->> 'thumbnail_alt', ''),
      nullif(p_project ->> 'live_url', ''),
      nullif(p_project ->> 'github_url', ''),
      nullif(p_project ->> 'completed_on', '')::date,
      coalesce(p_project ->> 'build_status', 'completed'),
      coalesce((p_project ->> 'is_featured')::boolean, false),
      v_status,
      coalesce((p_project ->> 'sort_order')::integer, 0),
      case when v_status = 'published' then now() end
    )
    returning id into v_id;
  else
    update public.projects set
      title             = p_project ->> 'title',
      slug              = p_project ->> 'slug',
      short_description = p_project ->> 'short_description',
      full_description  = coalesce(p_project ->> 'full_description', ''),
      category          = nullif(p_project ->> 'category', ''),
      technologies      = v_tech,
      thumbnail_url     = nullif(p_project ->> 'thumbnail_url', ''),
      thumbnail_alt     = nullif(p_project ->> 'thumbnail_alt', ''),
      live_url          = nullif(p_project ->> 'live_url', ''),
      github_url        = nullif(p_project ->> 'github_url', ''),
      completed_on      = nullif(p_project ->> 'completed_on', '')::date,
      build_status      = coalesce(p_project ->> 'build_status', 'completed'),
      is_featured       = coalesce((p_project ->> 'is_featured')::boolean, false),
      status            = v_status,
      published_at      = case when v_status = 'published' then coalesce(published_at, now()) else published_at end
    where id = v_id;

    if not found then
      raise exception 'not_found' using errcode = 'P0002';
    end if;

    delete from public.project_images where project_id = v_id;
  end if;

  insert into public.project_images (project_id, image_url, alt_text, caption, sort_order)
  select v_id,
         img ->> 'image_url',
         nullif(img ->> 'alt_text', ''),
         nullif(img ->> 'caption', ''),
         (ord - 1)::integer
  from jsonb_array_elements(p_images) with ordinality as g(img, ord)
  where coalesce(img ->> 'image_url', '') <> '';

  return v_id;
end;
$$;

-- Rewrite sort_order for a list of ids in the order given
create or replace function public.reorder_items(p_table text, p_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not_authorized' using errcode = '42501';
  end if;
  if p_table not in ('projects', 'skills', 'services', 'experiences', 'education', 'testimonials') then
    raise exception 'invalid_table' using errcode = '22023';
  end if;

  execute format(
    'update public.%I as t set sort_order = o.ord - 1
       from unnest($1) with ordinality as o(id, ord)
      where t.id = o.id',
    p_table
  ) using p_ids;
end;
$$;

-- Make one CV the published one
create or replace function public.set_current_document(p_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_kind text;
begin
  if not public.is_admin() then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  select kind into v_kind from public.documents where id = p_id;
  if v_kind is null then
    raise exception 'not_found' using errcode = 'P0002';
  end if;

  update public.documents set is_current = false where kind = v_kind and is_current and id <> p_id;
  update public.documents set is_current = true where id = p_id;
end;
$$;

-- Where is a media file used?
create or replace function public.media_usage(p_url text)
returns table (source text, label text, entity_id text)
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  return query
    select 'project'::text, p.title, p.id::text from public.projects p where p.thumbnail_url = p_url
    union all
    select 'project_gallery'::text, p.title, p.id::text
      from public.project_images i join public.projects p on p.id = i.project_id
      where i.image_url = p_url
    union all
    select 'profile'::text, 'Profile photo'::text, null::text from public.profiles where photo_url = p_url
    union all
    select 'service'::text, s.title, s.id::text from public.services s where s.image_url = p_url
    union all
    select 'testimonial'::text, t.author_name, t.id::text from public.testimonials t where t.avatar_url = p_url
    union all
    select 'settings'::text, 'Favicon'::text, null::text from public.site_settings where favicon_url = p_url;
end;
$$;

-- Point every reference at a replacement file in one transaction
create or replace function public.replace_media_url(p_old text, p_new text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  update public.projects       set thumbnail_url = p_new where thumbnail_url = p_old;
  update public.project_images set image_url     = p_new where image_url     = p_old;
  update public.profiles       set photo_url     = p_new where photo_url     = p_old;
  update public.services       set image_url     = p_new where image_url     = p_old;
  update public.testimonials   set avatar_url    = p_new where avatar_url    = p_old;
  update public.site_settings  set favicon_url   = p_new where favicon_url   = p_old;
end;
$$;

-- Dashboard figures in one round trip
create or replace function public.admin_dashboard_stats()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'projects_total',     (select count(*) from public.projects),
    'projects_published', (select count(*) from public.projects where status = 'published'),
    'projects_draft',     (select count(*) from public.projects where status = 'draft'),
    'services_total',     (select count(*) from public.services),
    'skills_total',       (select count(*) from public.skills),
    'messages_total',     (select count(*) from public.contact_messages where status <> 'archived'),
    'messages_unread',    (select count(*) from public.contact_messages where status = 'unread'),
    'media_total',        (select count(*) from public.media)
  );
end;
$$;

revoke all on function public.save_project(uuid, jsonb, jsonb)   from public, anon;
revoke all on function public.reorder_items(text, uuid[])        from public, anon;
revoke all on function public.set_current_document(uuid)         from public, anon;
revoke all on function public.media_usage(text)                  from public, anon;
revoke all on function public.replace_media_url(text, text)      from public, anon;
revoke all on function public.admin_dashboard_stats()            from public, anon;

grant execute on function public.save_project(uuid, jsonb, jsonb)  to authenticated;
grant execute on function public.reorder_items(text, uuid[])       to authenticated;
grant execute on function public.set_current_document(uuid)        to authenticated;
grant execute on function public.media_usage(text)                 to authenticated;
grant execute on function public.replace_media_url(text, text)     to authenticated;
grant execute on function public.admin_dashboard_stats()           to authenticated;

-- -----------------------------------------------------------------------------
-- Storage: two public buckets, written only by admins
-- SVG is deliberately not allowed (it can carry scripts).
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 8388608,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon']),
  ('documents', 'documents', true, 10485760,
    array['application/pdf'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins can list portfolio files" on storage.objects
  for select to authenticated
  using (bucket_id in ('media', 'documents') and (select public.is_admin()));

create policy "Admins can upload portfolio files" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('media', 'documents') and (select public.is_admin()));

create policy "Admins can update portfolio files" on storage.objects
  for update to authenticated
  using (bucket_id in ('media', 'documents') and (select public.is_admin()))
  with check (bucket_id in ('media', 'documents') and (select public.is_admin()));

create policy "Admins can delete portfolio files" on storage.objects
  for delete to authenticated
  using (bucket_id in ('media', 'documents') and (select public.is_admin()));
