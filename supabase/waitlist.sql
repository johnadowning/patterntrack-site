-- PatternTrack website waitlist (patterntrackpro.com).
-- Run once in Supabase: SQL Editor > New query > paste all of this > Run. Safe to run again.
--
-- Anyone can ADD an email. Nobody can READ, change or delete the list through the website or the API:
-- there is no select / update / delete policy, so only the Supabase dashboard (Table Editor > waitlist) shows it.

create table if not exists public.waitlist (
  id           bigint generated always as identity primary key,
  email        text not null,
  signed_up_at timestamptz not null default now(),
  constraint waitlist_email_looks_real check (
    char_length(email) between 6 and 254
    and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  )
);

-- One row per address, whatever its capitals (a second sign-up is simply ignored).
create unique index if not exists waitlist_email_once on public.waitlist (lower(email));

alter table public.waitlist enable row level security;

-- Only adding an email (and nothing else) is allowed from outside.
revoke all on public.waitlist from anon, authenticated;
grant insert (email) on public.waitlist to anon, authenticated;

drop policy if exists "Anyone can join the waitlist" on public.waitlist;
create policy "Anyone can join the waitlist"
  on public.waitlist for insert
  to anon, authenticated
  with check (true);

-- No select, update or delete policy on purpose: reading the list is dashboard-only.
