# Waitlist daily email: how to turn it on

Once a day at **9 PM Mountain time**, you get one email at john@patterntrackpro.com listing everyone who joined the
waitlist since the last email (their email and when they joined, in Mountain time), plus how many people are on the
list in total. If nobody new joined, no email is sent.

Files: `supabase/functions/waitlist-digest/index.ts` (the function) and `supabase/waitlist-digest.sql` (the table and
the timer). Everything below is done on supabase.com, in project **luxotbhlizmkdiqpbans**. About 10 minutes.

## 1. Make up a key (a long random password)

This key stops anyone else from triggering the email. Open **PowerShell** on your computer and paste this line:

```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 48 | ForEach-Object { [char]$_ })
```

It prints 48 random letters and numbers. Copy them into a safe note for the next steps. Never put this key in git,
the website or an email.

## 2. Add the key as a secret

1. supabase.com > your project > **Edge Functions** (left side) > **Secrets**.
2. **Add new secret**: Name `DIGEST_KEY`, Value: the key from step 1. **Save**.
3. Check that `RESEND_API_KEY` is already in the list (it is, from the waitlist sign-up email). Nothing to do.

## 3. Deploy the function

1. **Edge Functions** > **Deploy a new function** > **Via Editor**.
2. Name it exactly `waitlist-digest`.
3. Delete the sample code, then paste in everything from `supabase/functions/waitlist-digest/index.ts`.
4. Click **Deploy function**.
5. Open the function's **Details** (or Settings) and turn **Verify JWT** (also called "Enforce JWT verification")
   **OFF**, then save. The function checks your key itself; with this on, the timer's call would be refused.

## 4. Run the SQL

1. **SQL Editor** > **New query**.
2. Paste everything from `supabase/waitlist-digest.sql`.
3. Find `PASTE-YOUR-DIGEST-KEY-HERE` (one place) and replace it with your key from step 1. Keep the quote marks around
   it.
4. Click **Run**. It should say "Success".
5. Close the query tab **without saving it**, so the key is not kept in a saved query.

The first email lists everyone already on the waitlist. If you only want people who join from now on, also run the
one `update ...` line shown in a comment in the SQL file.

## 5. Test it (a dry run: nothing is sent)

In PowerShell, put your key in place of `YOUR-KEY` and run:

```powershell
Invoke-RestMethod -Method Post -Uri "https://luxotbhlizmkdiqpbans.supabase.co/functions/v1/waitlist-digest" -Headers @{ "x-digest-key" = "YOUR-KEY" } -ContentType "application/json" -Body '{"dry_run": true}'
```

It shows the subject and text of the email it **would** send, how many new sign-ups and the total. Nothing is sent
and nothing changes.

To send a real email right now (any time of day), use `-Body '{"force": true}'` instead. That marks those sign-ups as
reported, so tonight's email will only list people who join after that.

A wrong key answers "401 Unauthorized": that means the lock works (or the key in the command is wrong).

## 6. See the timer

- **Database** > **Cron** (in the left side, under Integrations on some screens): a job named `waitlist-digest`,
  schedule `0 3,4 * * *`.
- Or in the SQL Editor: `select * from cron.job;`
- Its recent runs: `select * from cron.job_run_details order by start_time desc limit 10;`
- The function's own log: **Edge Functions** > `waitlist-digest` > **Logs**. Two calls a day is normal: one says
  "not the 9 PM hour in Denver" and the other sends (or says "no new sign-ups").

## Why it runs twice a day (summer and winter time)

The timer runs in UTC time, which does not change for summer time. 9 PM in Denver is 03:00 UTC in summer (MDT) and
04:00 UTC in winter (MST). So the timer calls the function at both 03:00 and 04:00 UTC, and the function only sends
when it is the 9 PM hour in Denver, and only once per Denver date. You get exactly one email a day, all year.

## Turn it off

In the SQL Editor run:

```sql
select cron.unschedule('waitlist-digest');
```

To turn it back on, run `supabase/waitlist-digest.sql` again (your key is already saved in Vault, so you can leave the
placeholder as it is; it is only used the first time).

To change the key later: change `DIGEST_KEY` under Edge Functions > Secrets, and in the SQL Editor run
`select vault.update_secret((select id from vault.secrets where name = 'waitlist_digest_key'), 'NEW-KEY');`
(then close the tab without saving).
