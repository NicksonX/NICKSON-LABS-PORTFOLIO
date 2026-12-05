\set ON_ERROR_STOP on
\set QUIET on

-- Fixtures: one admin, one ordinary signed-in user ---------------------------
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin@example.test'),
  ('00000000-0000-0000-0000-0000000000b2', 'someone@example.test');
insert into public.admins (user_id) values ('00000000-0000-0000-0000-0000000000a1');

create or replace function pg_temp.assert(cond boolean, msg text) returns void language plpgsql as $$
begin
  if cond is distinct from true then raise exception 'ASSERTION FAILED: %', msg; end if;
  raise notice 'ok  %', msg;
end $$;
grant execute on function pg_temp.assert(boolean, text) to anon, authenticated;

-- ============================================================================
-- Seed content
-- ============================================================================
select pg_temp.assert((select count(*) from public.projects) = 5, 'seed: 5 project rows (4 published, 1 kept as a draft)');
select pg_temp.assert((select count(*) from public.projects where status = 'published') = 4, 'seed: 4 published projects');
select pg_temp.assert((select count(*) from public.skills) = 12, 'seed: 12 skills');
select pg_temp.assert((select count(*) from public.services) = 8, 'seed: 8 services');
select pg_temp.assert((select count(*) from public.education) = 1, 'seed: 1 education row (Uptake)');
select pg_temp.assert((select count(*) from public.experiences) = 0, 'seed: no invented experience');
select pg_temp.assert((select count(*) from public.testimonials) = 0, 'seed: no invented testimonials');
select pg_temp.assert((select primary_email from public.profiles) = 'web3kelep@gmail.com', 'seed: primary email');
select pg_temp.assert(jsonb_array_length((select principles from public.profiles)) = 6, 'seed: 6 principles');
select pg_temp.assert((select name from public.profiles) = 'Caleb' and (select brand_name from public.profiles) = 'NICKSON LABS', 'seed: name Caleb, brand NICKSON LABS');
select pg_temp.assert((select photo_alt from public.profiles) like 'Illustrated portrait of Caleb%', 'seed: portrait alt text describes the portrait');
select pg_temp.assert(position('nameplate' in (select full_description from public.projects where slug = 'nickson-labs-portfolio')) = 0, 'seed: case study no longer mentions a nameplate');

-- ============================================================================
-- Anonymous visitor
-- ============================================================================
set role anon;
select set_config('request.jwt.claim.sub', '', false);

select pg_temp.assert(public.is_admin() = false, 'anon: is_admin() is false');
select pg_temp.assert((select count(*) from public.projects) = 4, 'anon: sees the 4 published projects');
select pg_temp.assert((select count(*) from public.profiles) = 1, 'anon: can read profile');

do $$ begin
  insert into public.projects (title, slug, short_description) values ('x', 'x', 'x');
  raise exception 'anon insert into projects should fail';
exception when insufficient_privilege then raise notice 'ok  anon: cannot insert projects';
end $$;

do $$ declare n int; begin
  update public.profiles set name = 'Hacked';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'anon update profile changed % rows', n; end if;
  raise notice 'ok  anon: profile update touches 0 rows';
exception when insufficient_privilege then raise notice 'ok  anon: cannot update profile';
end $$;

do $$ begin
  perform * from public.contact_messages;
  raise exception 'anon read of contact_messages should fail';
exception when insufficient_privilege then raise notice 'ok  anon: cannot read contact messages';
end $$;

do $$ begin
  insert into public.contact_messages (name, email, subject, message) values ('a', 'a@b.co', 's', 'hello there friend');
  raise exception 'anon direct insert into contact_messages should fail';
exception when insufficient_privilege then raise notice 'ok  anon: cannot insert contact messages directly';
end $$;

do $$ begin
  perform * from public.media;
  raise exception 'anon read of media should fail';
exception when insufficient_privilege then raise notice 'ok  anon: cannot read media table';
end $$;

do $$ begin
  perform public.save_project(null, '{"title":"x","slug":"x","short_description":"x"}', '[]');
  raise exception 'anon save_project should fail';
exception when insufficient_privilege then raise notice 'ok  anon: cannot call save_project';
end $$;

-- Contact form through the function
select pg_temp.assert(
  public.submit_contact_message('Ada', 'ada@example.com', 'Project', 'I would like to talk about a project.', 'iphash-1', 'test') is not null,
  'anon: submit_contact_message stores a message');

do $$ begin
  perform public.submit_contact_message('Ada', 'not-an-email', 'Project', 'I would like to talk about a project.', 'iphash-1', 'test');
  raise exception 'invalid email accepted';
exception when sqlstate '22023' then raise notice 'ok  anon: invalid email rejected';
end $$;

do $$ begin
  perform public.submit_contact_message('Ada', 'ada@example.com', 'Project', 'short', 'iphash-1', 'test');
  raise exception 'too-short message accepted';
exception when sqlstate '22023' then raise notice 'ok  anon: too-short message rejected';
end $$;

do $$ declare i int; begin
  for i in 1..4 loop
    perform public.submit_contact_message('Ada', 'ada@example.com', 'Project ' || i, 'I would like to talk about a project.', 'iphash-1', 'test');
  end loop;
  begin
    perform public.submit_contact_message('Ada', 'ada@example.com', 'Project 6', 'I would like to talk about a project.', 'iphash-1', 'test');
    raise exception 'rate limit did not trigger';
  exception when sqlstate 'P0001' then raise notice 'ok  anon: 6th message in an hour is rate limited';
  end;
end $$;

-- Storage: anon cannot upload
do $$ begin
  insert into storage.objects (bucket_id, name) values ('media', 'x.png');
  raise exception 'anon upload should fail';
exception when insufficient_privilege then raise notice 'ok  anon: cannot upload to storage';
end $$;

-- ============================================================================
-- Signed in, but not an admin
-- ============================================================================
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b2', false);

select pg_temp.assert(public.is_admin() = false, 'user: is_admin() is false');

do $$ declare n int; begin
  update public.profiles set name = 'Hacked';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'non-admin update profile changed % rows', n; end if;
  raise notice 'ok  user: profile update touches 0 rows';
end $$;

do $$ begin
  insert into public.skills (name, category) values ('Hack', 'tools');
  raise exception 'non-admin insert into skills should fail';
exception when insufficient_privilege then raise notice 'ok  user: cannot insert skills';
end $$;

do $$ begin
  perform public.save_project(null, '{"title":"x","slug":"x","short_description":"x"}', '[]');
  raise exception 'non-admin save_project should fail';
exception when insufficient_privilege then raise notice 'ok  user: save_project refused';
end $$;

select pg_temp.assert((select count(*) from public.contact_messages) = 0, 'user: sees no contact messages');

do $$ begin
  insert into storage.objects (bucket_id, name) values ('media', 'x.png');
  raise exception 'non-admin upload should fail';
exception when insufficient_privilege then raise notice 'ok  user: cannot upload to storage';
end $$;

do $$ begin
  insert into public.admins (user_id) values ('00000000-0000-0000-0000-0000000000b2');
  raise exception 'self-promotion to admin should fail';
exception when insufficient_privilege then raise notice 'ok  user: cannot make themselves admin';
end $$;

-- ============================================================================
-- Admin
-- ============================================================================
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);

select pg_temp.assert(public.is_admin() = true, 'admin: is_admin() is true');

-- Create a draft with two gallery images
select set_config('test.draft_id', public.save_project(
  null,
  '{"title":"Draft thing","slug":"draft-thing","short_description":"Not ready yet","technologies":["Next.js","Supabase"],"status":"draft","is_featured":false}',
  '[{"image_url":"https://x.supabase.co/a.webp","alt_text":"A"},{"image_url":"https://x.supabase.co/b.webp","alt_text":"B"}]'
)::text, false);

select pg_temp.assert((select count(*) from public.project_images where project_id = current_setting('test.draft_id')::uuid) = 2, 'admin: draft saved with 2 gallery images');
select pg_temp.assert((select technologies from public.projects where id = current_setting('test.draft_id')::uuid) = array['Next.js','Supabase'], 'admin: technologies stored as array');
select pg_temp.assert((select published_at from public.projects where id = current_setting('test.draft_id')::uuid) is null, 'admin: draft has no published_at');

-- Anonymous visitors must not see the draft or its images
reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
select pg_temp.assert((select count(*) from public.projects where slug = 'draft-thing') = 0, 'anon: draft is invisible');
select pg_temp.assert((select count(*) from public.project_images where project_id = current_setting('test.draft_id')::uuid) = 0, 'anon: draft images are invisible');

-- Publish it, replacing the gallery with one image
reset role; set role authenticated; select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
select public.save_project(
  current_setting('test.draft_id')::uuid,
  '{"title":"Draft thing","slug":"draft-thing","short_description":"Ready","technologies":[],"status":"published","is_featured":true}',
  '[{"image_url":"https://x.supabase.co/c.webp","alt_text":"C"}]'
);
select pg_temp.assert((select count(*) from public.project_images where project_id = current_setting('test.draft_id')::uuid) = 1, 'admin: gallery replaced atomically');
select pg_temp.assert((select published_at from public.projects where id = current_setting('test.draft_id')::uuid) is not null, 'admin: publishing sets published_at');

reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
select pg_temp.assert((select count(*) from public.projects where slug = 'draft-thing') = 1, 'anon: published project becomes visible');
select pg_temp.assert((select count(*) from public.project_images where image_url = 'https://x.supabase.co/c.webp') = 1, 'anon: its image becomes visible');

reset role; set role authenticated; select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);

-- Duplicate slug
do $$ begin
  perform public.save_project(null, '{"title":"Dup","slug":"goodylicious-foods","short_description":"x"}', '[]');
  raise exception 'duplicate slug accepted';
exception when unique_violation then raise notice 'ok  admin: duplicate slug rejected (23505)';
end $$;

-- Bad slug and bad URL are rejected by constraints
do $$ begin
  perform public.save_project(null, '{"title":"Bad","slug":"Bad Slug","short_description":"x"}', '[]');
  raise exception 'bad slug accepted';
exception when check_violation then raise notice 'ok  admin: malformed slug rejected';
end $$;
do $$ begin
  perform public.save_project(null, '{"title":"Bad","slug":"bad-url","short_description":"x","live_url":"javascript:alert(1)"}', '[]');
  raise exception 'javascript: URL accepted';
exception when check_violation then raise notice 'ok  admin: javascript: URL rejected';
end $$;

-- Reorder
select public.reorder_items('skills', array(select id from public.skills where category = 'languages' order by sort_order desc));
select pg_temp.assert((select name from public.skills where category = 'languages' order by sort_order limit 1) = 'Python', 'admin: reorder_items rewrites sort_order');
do $$ begin
  perform public.reorder_items('admins', array[]::uuid[]);
  raise exception 'reorder on non-whitelisted table accepted';
exception when sqlstate '22023' then raise notice 'ok  admin: reorder_items refuses other tables';
end $$;

-- Documents: only one current CV
insert into public.documents (title, path, public_url, file_name, size_bytes) values
  ('CV 2026', 'cv/a.pdf', 'https://x.supabase.co/a.pdf', 'a.pdf', 1000),
  ('CV 2027', 'cv/b.pdf', 'https://x.supabase.co/b.pdf', 'b.pdf', 1000);
select public.set_current_document((select id from public.documents where path = 'cv/a.pdf'));
select public.set_current_document((select id from public.documents where path = 'cv/b.pdf'));
select pg_temp.assert((select count(*) from public.documents where is_current) = 1, 'admin: exactly one current CV');
select pg_temp.assert((select path from public.documents where is_current) = 'cv/b.pdf', 'admin: latest choice is current');

reset role; set role anon; select set_config('request.jwt.claim.sub', '', false);
select pg_temp.assert((select count(*) from public.documents) = 1, 'anon: sees only the current CV');
reset role; set role authenticated; select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);

-- Media usage and replacement
insert into public.media (path, public_url, file_name, mime_type, size_bytes, folder, created_by)
values ('projects/c.webp', 'https://x.supabase.co/c.webp', 'c.webp', 'image/webp', 2048, 'projects', '00000000-0000-0000-0000-0000000000a1');
update public.profiles set photo_url = 'https://x.supabase.co/c.webp';
select pg_temp.assert((select count(*) from public.media_usage('https://x.supabase.co/c.webp')) = 2, 'admin: media_usage finds gallery + profile');
select public.replace_media_url('https://x.supabase.co/c.webp', 'https://x.supabase.co/d.webp');
select pg_temp.assert((select photo_url from public.profiles) = 'https://x.supabase.co/d.webp', 'admin: replace_media_url updates profile');
select pg_temp.assert((select count(*) from public.project_images where image_url = 'https://x.supabase.co/d.webp') = 1, 'admin: replace_media_url updates gallery');

-- Messages
select pg_temp.assert((select count(*) from public.contact_messages) = 5, 'admin: reads the 5 stored messages');
update public.contact_messages set status = 'read', read_at = now() where subject = 'Project';
select pg_temp.assert((select count(*) from public.contact_messages where status = 'unread') = 4, 'admin: can mark a message read');

-- Stats
select pg_temp.assert((public.admin_dashboard_stats() ->> 'projects_total')::int = 6, 'admin: stats count projects');
select pg_temp.assert((public.admin_dashboard_stats() ->> 'messages_unread')::int = 4, 'admin: stats count unread');

-- Activity log: can only write as yourself
insert into public.admin_activity (actor_id, action, entity_type, summary)
values ('00000000-0000-0000-0000-0000000000a1', 'update', 'profile', 'Updated profile');
do $$ begin
  insert into public.admin_activity (actor_id, action, entity_type, summary)
  values ('00000000-0000-0000-0000-0000000000b2', 'update', 'profile', 'Spoofed');
  raise exception 'spoofed activity accepted';
exception when insufficient_privilege then raise notice 'ok  admin: cannot log activity as someone else';
end $$;

-- Storage upload as admin
insert into storage.objects (bucket_id, name) values ('media', 'projects/e.webp');
select pg_temp.assert(true, 'admin: can upload to the media bucket');
do $$ begin
  insert into storage.objects (bucket_id, name) values ('avatars', 'x.png');
  raise exception 'upload to unknown bucket accepted';
exception when insufficient_privilege or foreign_key_violation then raise notice 'ok  admin: other buckets refused';
end $$;

-- Delete cascades gallery
delete from public.projects where id = current_setting('test.draft_id')::uuid;
select pg_temp.assert((select count(*) from public.project_images where project_id = current_setting('test.draft_id')::uuid) = 0, 'admin: deleting a project removes its gallery rows');

reset role;
\echo 'ALL DATABASE TESTS PASSED'
