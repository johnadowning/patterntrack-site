-- PatternTrack waitlist daily digest (item 165, 2026-12-09). Steps: supabase/WAITLIST-DIGEST-STEPS.md.
-- Run in Supabase: SQL Editor > New query > paste all of this > Run. Safe to run again.
--
-- BEFORE YOU RUN IT: replace  PASTE-YOUR-DIGEST-KEY-HERE  below (one place) with the same long random key you saved
-- as the DIGEST_KEY secret for the waitlist-digest function. Never commit the real key to git.
--
-- What it does:
--   1. a one-row table that remembers the last sign-up already emailed and the Denver date of the last run
--   2. turns on pg_cron (runs jobs on a timer) and pg_net (lets the database call a web address)
--   3. keeps the function's address and the key in Supabase Vault (encrypted), not in the job's text
--   4. a job that calls the function at 03:00 and 04:00 UTC every day. Only one of those is 9 PM in Denver
--      (03:00 UTC while Denver is on summer time / MDT, 04:00 UTC on winter time / MST); the function sends only in
--      the 9 PM Denver hour and at most once per Denver date, so John gets one email a day at 9 PM all year.
--
-- To turn it off:   select cron.unschedule('waitlist-digest');
-- To see it:        select * from cron.job;      Last runs: select * from cron.job_run_details order by start_time desc limit 10;
-- To change the key later:
--   select vault.update_secret((select id from vault.secrets where name = 'waitlist_digest_key'), 'NEW-KEY-HERE');

-- 1. Progress table: one row (id = 1). Row level security on, no policies: only the service role (the function) and
--    you in the dashboard can read or change it.
create table if not exists public.waitlist_digest_state (
  id             int primary key default 1 check (id = 1),
  last_id        bigint not null default 0,
  last_sent_at   timestamptz,
  last_sent_date date
);
alter table public.waitlist_digest_state enable row level security;
revoke all on public.waitlist_digest_state from public, anon, authenticated;
grant select, insert, update on public.waitlist_digest_state to service_role;
grant select on public.waitlist to service_role;
insert into public.waitlist_digest_state (id, last_id) values (1, 0) on conflict (id) do nothing;
-- To start the digest from people who join after today (skipping everyone already on the list), run once:
--   update public.waitlist_digest_state set last_id = (select coalesce(max(id), 0) from public.waitlist) where id = 1;

-- 2. Extensions (Supabase puts them in the "extensions" schema; pg_cron makes its own "cron" schema).
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- 3. The function's address and the key, in Vault. Added only if not there yet (use vault.update_secret to change).
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'waitlist_digest_url') then
    perform vault.create_secret(
      'https://luxotbhlizmkdiqpbans.supabase.co/functions/v1/waitlist-digest',
      'waitlist_digest_url', 'Address of the waitlist-digest Edge Function');
  end if;
  if not exists (select 1 from vault.secrets where name = 'waitlist_digest_key') then
    perform vault.create_secret(
      'PASTE-YOUR-DIGEST-KEY-HERE',                    -- <<< REPLACE with your DIGEST_KEY (keep the quotes)
      'waitlist_digest_key', 'Same value as the DIGEST_KEY secret of the waitlist-digest function');
  end if;
end $$;

-- 4. The daily job (running this again just updates the job with the same name).
select cron.schedule(
  'waitlist-digest',
  '0 3,4 * * *',
  $$
  select net.http_post(
    url     := (select decrypted_secret from vault.decrypted_secrets where name = 'waitlist_digest_url'),
    headers := jsonb_build_object(
                 'Content-Type', 'application/json',
                 'x-digest-key', (select decrypted_secret from vault.decrypted_secrets where name = 'waitlist_digest_key')),
    body    := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);
