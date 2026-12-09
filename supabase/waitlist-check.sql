-- Check the waitlist rules (item 159). SQL Editor > New query > paste all of this > Run.
-- It acts as a website visitor (the public "anon" role), joins twice with a test email and tries to read the list,
-- then undoes everything (rollback): nothing is saved. A problem shows as a red error starting with PROBLEM.
begin;
set local role anon;
do $$
declare
  first_try boolean;
  second_try boolean;
begin
  first_try := public.join_waitlist('waitlist-check@example.com', 'check');
  second_try := public.join_waitlist('WAITLIST-Check@example.com ', 'check');
  if not first_try then raise exception 'PROBLEM: a new email was not added'; end if;
  if second_try then raise exception 'PROBLEM: the same email was added twice'; end if;
  begin
    perform count(*) from public.waitlist;
    raise exception 'PROBLEM: the public can read the waitlist';
  exception when insufficient_privilege then
    null;  -- good: reading is refused
  end;
end $$;
rollback;
select 'All checks passed: anyone can join, a second sign-up is ignored, nobody outside can read the list. Nothing was saved.' as result;
