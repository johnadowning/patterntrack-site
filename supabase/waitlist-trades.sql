-- Item 297 (run January 2, 2027, item 300; John said yes): the optional question "What do you trade?" after joining the waitlist.
-- Order: 1. run this in Supabase (SQL Editor), 2. deploy supabase/functions/waitlist (Verify JWT off), 3. publish this branch's pages.
-- Cost: nothing a month. Safe to run again. To undo: drop function public.waitlist_trades(text, text[]);
--
-- The public still cannot read, change or delete the list. This one function adds the answer to the source of a sign-up made in the last
-- hour that has no answer yet ('top' -> 'top, trades: small, options'). It never says whether an email is on the list.
-- Who trades what:  select source, count(*) from public.waitlist group by source order by 2 desc;
create or replace function public.waitlist_trades(p_email text, p_trades text[]) returns void
language sql security definer set search_path = '' as $$
  update public.waitlist w
     set source = split_part(w.source, ', trades: ', 1) || ', trades: ' || a.words
    from (select string_agg(t, ', ' order by array_position(array['small','large','options','futures','other'], t)) as words
            from (select distinct unnest(p_trades) as t) d
           where t in ('small','large','options','futures','other')) a
   where a.words is not null
     and w.email = lower(btrim(p_email))
     and w.created_at > now() - interval '1 hour'
     and position(', trades: ' in w.source) = 0;
$$;
revoke all on function public.waitlist_trades(text, text[]) from public;
grant execute on function public.waitlist_trades(text, text[]) to anon, authenticated;
