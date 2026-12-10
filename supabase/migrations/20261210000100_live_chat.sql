-- =============================================================================
-- NICKSON LABS portfolio: live chat ("Let's talk")
-- A visitor gives a name, gets a private thread, and chats with the admin.
-- Visitors never touch the tables directly: they go through the SECURITY
-- DEFINER functions below, which check a per-thread secret (stored hashed) and
-- rate-limit. The admin reads and replies through RLS like everything else.
-- =============================================================================

-- Phone number for the Call and WhatsApp buttons (digits, spaces, + ( ) -)
alter table public.profiles
  add column if not exists phone text check (phone is null or phone ~ '^\+?[0-9 ()-]{7,24}$');

create table if not exists public.chat_threads (
  id              uuid primary key default gen_random_uuid(),
  name            text not null check (char_length(name) between 1 and 80),
  token_hash      text not null unique check (char_length(token_hash) = 64),
  status          text not null default 'open' check (status in ('open', 'archived')),
  unread_admin    integer not null default 0,
  last_message_at timestamptz,
  last_preview    text check (char_length(last_preview) <= 140),
  ip_hash         text check (char_length(ip_hash) <= 128),
  created_at      timestamptz not null default now()
);

create index if not exists chat_threads_recent_idx on public.chat_threads (status, last_message_at desc nulls last, created_at desc);
create index if not exists chat_threads_ip_idx on public.chat_threads (ip_hash, created_at desc);

create table if not exists public.chat_messages (
  id         bigint generated always as identity primary key,
  thread_id  uuid not null references public.chat_threads (id) on delete cascade,
  sender     text not null check (sender in ('visitor', 'admin')),
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_thread_idx on public.chat_messages (thread_id, id);

-- Keep the thread summary current on every new message
create or replace function public.chat_after_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.chat_threads t
     set last_message_at = new.created_at,
         last_preview    = left(new.body, 140),
         unread_admin    = case when new.sender = 'visitor' then t.unread_admin + 1 else t.unread_admin end,
         status          = 'open'
   where t.id = new.thread_id;
  return new;
end;
$$;

drop trigger if exists chat_after_message on public.chat_messages;
create trigger chat_after_message after insert on public.chat_messages
  for each row execute function public.chat_after_message();

-- -----------------------------------------------------------------------------
-- RLS: admins only. Visitors use the functions below.
-- -----------------------------------------------------------------------------
alter table public.chat_threads  enable row level security;
alter table public.chat_messages enable row level security;

create policy "Admins can read chats" on public.chat_threads
  for select to authenticated using ((select public.is_admin()));
create policy "Admins can update chats" on public.chat_threads
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins can delete chats" on public.chat_threads
  for delete to authenticated using ((select public.is_admin()));

create policy "Admins can read chat messages" on public.chat_messages
  for select to authenticated using ((select public.is_admin()));
create policy "Admins can reply" on public.chat_messages
  for insert to authenticated with check ((select public.is_admin()) and sender = 'admin');
create policy "Admins can delete chat messages" on public.chat_messages
  for delete to authenticated using ((select public.is_admin()));

revoke all on public.chat_threads, public.chat_messages from anon;
grant select, update, delete on public.chat_threads to authenticated;
grant select, insert, delete on public.chat_messages to authenticated;
grant usage on sequence public.chat_messages_id_seq to authenticated;

-- -----------------------------------------------------------------------------
-- Visitor entry points
-- -----------------------------------------------------------------------------

-- Start a thread. Max 5 new threads per visitor (by hashed IP) per hour.
create or replace function public.chat_start(p_name text, p_token_hash text, p_ip_hash text default null)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  p_name := btrim(coalesce(p_name, ''));
  if char_length(p_name) not between 1 and 80 then
    raise exception 'invalid_name' using errcode = '22023';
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

  insert into public.chat_threads (name, token_hash, ip_hash)
  values (p_name, p_token_hash, p_ip_hash)
  returning id into v_id;
  return v_id;
end;
$$;

-- Send a message. Max 40 visitor messages per thread per 10 minutes.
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
  if not exists (select 1 from public.chat_threads where id = p_thread and token_hash = p_token_hash) then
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
  return v_id;
end;
$$;

-- Read a thread's messages after a given id
create or replace function public.chat_history(p_thread uuid, p_token_hash text, p_after bigint default 0)
returns table (id bigint, sender text, body text, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.chat_threads t where t.id = p_thread and t.token_hash = p_token_hash) then
    raise exception 'no_session' using errcode = 'P0002';
  end if;
  return query
    select m.id, m.sender, m.body, m.created_at
      from public.chat_messages m
     where m.thread_id = p_thread and m.id > coalesce(p_after, 0)
     order by m.id
     limit 200;
end;
$$;

revoke all on function public.chat_start(text, text, text) from public;
revoke all on function public.chat_send(uuid, text, text) from public;
revoke all on function public.chat_history(uuid, text, bigint) from public;
revoke all on function public.chat_after_message() from public;
grant execute on function public.chat_start(text, text, text) to anon, authenticated;
grant execute on function public.chat_send(uuid, text, text) to anon, authenticated;
grant execute on function public.chat_history(uuid, text, bigint) to anon, authenticated;
