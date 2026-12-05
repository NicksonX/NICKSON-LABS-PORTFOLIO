-- =============================================================================
-- NICKSON LABS portfolio: process steps and per-skill notes
--
-- Two additive columns. The engineering process section and the one-line
-- explanation under each skill are content, so they belong in the database
-- and in the CMS rather than in a component. Nothing existing is changed.
--
-- Run after 20261204000300_seed_content.sql. Safe to re-run.
-- =============================================================================

alter table public.profiles
  add column if not exists process_steps jsonb not null default '[]'::jsonb;

alter table public.skills
  add column if not exists note text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_process_steps_is_array') then
    alter table public.profiles
      add constraint profiles_process_steps_is_array
      check (jsonb_typeof(process_steps) = 'array');
  end if;

  if not exists (select 1 from pg_constraint where conname = 'skills_note_length') then
    alter table public.skills
      add constraint skills_note_length
      check (note is null or char_length(note) <= 240);
  end if;
end $$;

comment on column public.profiles.process_steps is
  'Ordered [{"title", "body"}] steps for the "How a project runs" section.';
comment on column public.skills.note is
  'One line explaining what the tool is used for, shown under the name on the site.';
