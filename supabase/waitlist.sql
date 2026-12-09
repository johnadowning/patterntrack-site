-- PatternTrack website waitlist (patterntrackpro.com). Item 159, 2026-12-09.
-- Run once in Supabase: SQL Editor > New query > paste all of this > Run. Safe to run again.
--
-- The table keeps: email, created_at (when they joined, set by the server, so the order is real: the first 100 get
-- the founder price) and source (which box on the page: 'top' or 'bottom').
-- Anyone can ADD an email, only through public.join_waitlist (a second sign-up with the same email is quietly
-- ignored). Nobody can READ, change or delete the list from outside: no select / update / delete rights or policies,
-- so only you, signed in to the Supabase dashboard (Table Editor > waitlist), can see it.
-- First 100, in the order they joined:  select email, created_at from public.waitlist order by id limit 100;

create table if not exists public.waitlist (
  id         bigint generated always as identity primary key,
  email      text not null,
  created_at timestamptz not null default now(),
  source     text not null default 'website'
);

-- An earlier draft (item 157, never used) named the time column signed_up_at.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'waitlist' and column_name = 'signed_up_at') then
    alter table public.waitlist rename column signed_up_at to created_at;
  end if;
end $$;
alter table public.waitlist add column if not exists created_at timestamptz not null default now();
alter table public.waitlist add column if not exists source text not null default 'website';

-- Clean every new row: the email in small letters without spaces (so Me@X.com and me@x.com are one person), the
-- time from the server's clock (never from the visitor), and a short source.
create or replace function public.waitlist_clean() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.email := lower(btrim(new.email));
  new.created_at := now();
  new.source := left(coalesce(nullif(btrim(new.source), ''), 'website'), 40);
  return new;
end $$;
drop trigger if exists waitlist_clean on public.waitlist;
create trigger waitlist_clean before insert on public.waitlist for each row execute function public.waitlist_clean();

-- Rules on every row: an email that looks real, one row per email.
alter table public.waitlist drop constraint if exists waitlist_email_looks_real;
alter table public.waitlist add constraint waitlist_email_looks_real check (
  char_length(email) between 6 and 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$');
drop index if exists public.waitlist_email_once;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'waitlist_email_unique') then
    alter table public.waitlist add constraint waitlist_email_unique unique (email);
  end if;
end $$;

-- Row level security: the public may only insert (email and source); nothing else.
alter table public.waitlist enable row level security;
revoke all on public.waitlist from public, anon, authenticated;
grant insert (email, source) on public.waitlist to anon, authenticated;

drop policy if exists "Anyone can join the waitlist" on public.waitlist;
create policy "Anyone can join the waitlist"
  on public.waitlist for insert
  to anon, authenticated
  with check (true);
-- No select, update or delete policy on purpose: reading the list is dashboard-only.

-- join_waitlist(email, source): adds the email unless it is already there (on conflict do nothing: no error).
-- Returns true when it was new, so the website's function sends the confirmation email only once per person.
-- It runs with the caller's own rights (security invoker), so the insert-only rules above still apply.
create or replace function public.join_waitlist(p_email text, p_source text default 'website') returns boolean
language plpgsql security invoker set search_path = '' as $$
declare
  added integer;
begin
  insert into public.waitlist (email, source) values (p_email, p_source) on conflict do nothing;
  get diagnostics added = row_count;
  return added > 0;
end $$;
revoke all on function public.join_waitlist(text, text) from public;
grant execute on function public.join_waitlist(text, text) to anon, authenticated;
