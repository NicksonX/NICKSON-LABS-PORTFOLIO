-- =============================================================================
-- Live chat, part 2: visitor email, multiple access keys, last-seen
--  - The visitor gives an email, so replies can be emailed to them.
--  - chat_keys holds hashed access keys. The browser that started the chat has
--    one; each reply email carries a fresh one, so the link in the email opens
--    the same chat on any device.
--  - visitor_seen_at lets the app skip the email while they are on the site.
-- =============================================================================

alter table public.chat_threads
  add column if not exists email text check (email is null or (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  add column if not exists visitor_seen_at timestamptz,
  add column if not exists emailed_at timestamptz;

create table if not exists public.chat_keys (
  id         bigint generated always as identity primary key,
  thread_id  uuid not null references public.chat_threads (id) on delete cascade,
  key_hash   text not null unique check (char_length(key_hash) = 64),
  created_at timestamptz not null default now()
);
create index if not exists chat_keys_thread_idx on public.chat_keys (thread_id);

-- Existing threads keep working: their original secret becomes a key
insert into public.chat_keys (thread_id, key_hash)
select id, token_hash from public.chat_threads
on conflict (key_hash) do nothing;

alter table public.chat_keys enable row level security;
create policy "Admins can read chat keys" on public.chat_keys
  for select to authenticated using ((select public.is_admin()));
create policy "Admins can add chat keys" on public.chat_keys
  for insert to authenticated with check ((select public.is_admin()));
create policy "Admins can delete chat keys" on public.chat_keys
  for delete to authenticated using ((select public.is_admin()));
revoke all on public.chat_keys from anon;
grant select, insert, delete on public.chat_keys to authenticated;
grant usage on sequence public.chat_keys_id_seq to authenticated;

create or replace function public.chat_key_ok(p_thread uuid, p_key_hash text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.chat_keys k where k.thread_id = p_thread and k.key_hash = p_key_hash);
$$;
revoke all on function public.chat_key_ok(uuid, text) from public;

-- chat_start now takes an email
drop function if exists public.chat_start(text, text, text);
create or replace function public.chat_start(p_name text, p_email text, p_token_hash text, p_ip_hash text default null)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  p_name  := btrim(coalesce(p_name, ''));
  p_email := lower(btrim(coalesce(p_email, '')));
  if char_length(p_name) not between 1 and 80 then
    raise exception 'invalid_name' using errcode = '22023';
  end if;
  if char_length(p_email) > 254 or p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'invalid_email' using errcode = '22023';
  end if;
  if p_token_hash is null or char_length(p_token_hash) <> 64 then
    raise exception 'invalid_token' using errcode = '22023';
  end if;
  if p_ip_hash is not null and (
    select count(*) from public.chat_threads
     where ip_hash = p_ip_hash and created_at > now() - interval '1 hour'
  ) >= 5 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  insert into public.chat_threads (name, email, token_hash, ip_hash, visitor_seen_at)
  values (p_name, p_email, p_token_hash, p_ip_hash, now())
  returning id into v_id;
  insert into public.chat_keys (thread_id, key_hash) values (v_id, p_token_hash);
  return v_id;
end;
$$;

create or replace function public.chat_send(p_thread uuid, p_token_hash text, p_body text)
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id bigint;
begin
  p_body := btrim(coalesce(p_body, ''));
  if char_length(p_body) not between 1 and 2000 then
    raise exception 'invalid_body' using errcode = '22023';
  end if;
  if not public.chat_key_ok(p_thread, p_token_hash) then
    raise exception 'no_session' using errcode = 'P0002';
  end if;
  if (
    select count(*) from public.chat_messages
     where thread_id = p_thread and sender = 'visitor' and created_at > now() - interval '10 minutes'
  ) >= 40 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  insert into public.chat_messages (thread_id, sender, body)
  values (p_thread, 'visitor', p_body)
  returning id into v_id;
  update public.chat_threads set visitor_seen_at = now() where id = p_thread;
  return v_id;
end;
$$;

-- Reading also records that the visitor is on the site (volatile now)
drop function if exists public.chat_history(uuid, text, bigint);
create or replace function public.chat_history(p_thread uuid, p_token_hash text, p_after bigint default 0)
returns table (id bigint, sender text, body text, created_at timestamptz)
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not public.chat_key_ok(p_thread, p_token_hash) then
    raise exception 'no_session' using errcode = 'P0002';
  end if;
  update public.chat_threads t set visitor_seen_at = now() where t.id = p_thread;
  return query
    select m.id, m.sender, m.body, m.created_at
      from public.chat_messages m
     where m.thread_id = p_thread and m.id > coalesce(p_after, 0)
     order by m.id
     limit 200;
end;
$$;

-- Who am I (for a browser returning to its chat, or arriving from an email)
create or replace function public.chat_me(p_thread uuid, p_token_hash text)
returns table (name text, email text, last_admin_id bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.chat_key_ok(p_thread, p_token_hash) then
    raise exception 'no_session' using errcode = 'P0002';
  end if;
  return query
    select t.name, t.email,
           (select max(m.id) from public.chat_messages m where m.thread_id = t.id and m.sender = 'admin')
      from public.chat_threads t
     where t.id = p_thread;
end;
$$;

revoke all on function public.chat_start(text, text, text, text) from public;
revoke all on function public.chat_send(uuid, text, text) from public;
revoke all on function public.chat_history(uuid, text, bigint) from public;
revoke all on function public.chat_me(uuid, text) from public;
grant execute on function public.chat_start(text, text, text, text) to anon, authenticated;
grant execute on function public.chat_send(uuid, text, text) to anon, authenticated;
grant execute on function public.chat_history(uuid, text, bigint) to anon, authenticated;
grant execute on function public.chat_me(uuid, text) to anon, authenticated;
