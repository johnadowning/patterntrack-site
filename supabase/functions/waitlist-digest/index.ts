// Supabase Edge Function "waitlist-digest": one email a day to John listing the new waitlist sign-ups (item 165).
//
// Called by a pg_cron job (supabase/waitlist-digest.sql) at 03:00 and 04:00 UTC every day. Only one of those two is
// 9 PM in Denver (03:00 UTC in summer / MDT, 04:00 UTC in winter / MST), so the function only sends during the 9 PM
// Denver hour, and at most once per Denver date. Steps for John: supabase/WAITLIST-DIGEST-STEPS.md.
//
// POST, header  x-digest-key: <the DIGEST_KEY secret>       (anything else: 401, nothing read or sent)
//   body {}                    the normal daily run (what the cron job sends)
//   body {"dry_run": true}     any time: returns the email it WOULD send, sends nothing, changes nothing
//   body {"force": true}       any time: sends now if there are new sign-ups (skips the 9 PM and once-a-day checks)
//
// ->  200 {sent: true, count, total} | 200 {sent: false, reason} | 200 {dry_run: true, ...} | 401 | 405 | 500 | 502
//
// Why a shared key instead of a sign-in token: the cron job is not a signed-in user, and a long random key in a header
// is simple and works with net.http_post. Deploy with "Verify JWT" OFF; the key check below is the lock.
// Secrets: DIGEST_KEY (made up by John, also stored in Supabase Vault for the cron job) and RESEND_API_KEY (already
// set for the "waitlist" function). Supabase gives every function SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY itself.
// The service role can read the waitlist (the public cannot). Logs never contain keys or email addresses.

import { createClient } from "npm:@supabase/supabase-js@2";

const FROM = "PatternTrack <noreply@patterntrackpro.com>";
const TO = "john@patterntrackpro.com";            // John's own inbox (the owner), not shown to visitors
const ZONE = "America/Denver";
const SEND_HOUR = 21;                             // 9 PM Mountain time
const MAX_ROWS = 2000;                            // more than this in one day: the rest go in the next email

function reply(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

// Compares two strings in the same time whatever they hold, so the key cannot be guessed letter by letter.
function sameKey(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

function denverParts(d: Date): { date: string; hour: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")) };
}

function denverTime(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: ZONE, month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date(iso));
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

type Row = { id: number; email: string; created_at: string; source: string };

function buildEmail(rows: Row[], total: number, day: string) {
  const n = rows.length;
  const subject = `PatternTrack waitlist: ${n} new sign-up${n === 1 ? "" : "s"}`;
  const lines = rows.map((r) => `${r.email}  (joined ${denverTime(r.created_at)}, ${r.source} box)`);
  const text = [
    `${n} new sign-up${n === 1 ? "" : "s"} on the PatternTrack waitlist (report for ${day}, Mountain time).`,
    "",
    ...lines,
    "",
    `Total on the waitlist now: ${total}.`,
    "",
    "This email is sent once a day at 9 PM Mountain time, only when someone new has joined.",
  ].join("\n");
  const items = rows.map((r) =>
    `<li>${escapeHtml(r.email)} <span style="color:#536577">(joined ${escapeHtml(denverTime(r.created_at))}, ` +
    `${escapeHtml(r.source)} box)</span></li>`).join("");
  const html = `<div style="font-family:Segoe UI,Arial,sans-serif;font-size:16px;line-height:1.5;color:#142d4e;max-width:620px">
<p style="font-size:22px;font-weight:700;margin:0 0 12px"><span style="color:#141a3c">Pattern</span><span style="color:#9b6bff">Track</span></p>
<p><strong>${n} new sign-up${n === 1 ? "" : "s"}</strong> on the waitlist (report for ${escapeHtml(day)}, Mountain time):</p>
<ol>${items}</ol>
<p><strong>Total on the waitlist now: ${total}.</strong></p>
<p style="color:#536577;font-size:13px">Sent once a day at 9 PM Mountain time, only when someone new has joined.</p>
</div>`;
  return { subject, text, html };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return reply(405, { error: "method" });

  const expected = Deno.env.get("DIGEST_KEY") ?? "";
  const given = req.headers.get("x-digest-key") ?? "";
  if (expected.length < 20 || !sameKey(given, expected)) return reply(401, { error: "key" });

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { body = {}; }
  const dryRun = body.dry_run === true;
  const force = body.force === true;

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } });

  const now = new Date();
  const { date: today, hour } = denverParts(now);

  const { data: state, error: stateError } = await db.from("waitlist_digest_state")
    .select("last_id, last_sent_date").eq("id", 1).maybeSingle();
  if (stateError) {
    console.error("waitlist-digest: could not read the state table", stateError.code);
    return reply(500, { error: "server" });
  }
  const lastId = Number(state?.last_id ?? 0);

  if (!dryRun && !force) {
    if (hour !== SEND_HOUR) return reply(200, { sent: false, reason: "not the 9 PM hour in Denver" });
    if (state?.last_sent_date === today) return reply(200, { sent: false, reason: "already ran today" });
  }

  const { data: rows, error: rowsError } = await db.from("waitlist")
    .select("id, email, created_at, source").gt("id", lastId).order("id", { ascending: true }).limit(MAX_ROWS);
  const { count, error: countError } = await db.from("waitlist").select("id", { count: "exact", head: true });
  if (rowsError || countError) {
    console.error("waitlist-digest: could not read the waitlist", rowsError?.code ?? countError?.code);
    return reply(500, { error: "server" });
  }
  const list = (rows ?? []) as Row[];
  const total = count ?? 0;

  if (list.length === 0) {
    if (dryRun) return reply(200, { dry_run: true, would_send: false, reason: "no new sign-ups", total });
    await db.from("waitlist_digest_state").upsert({ id: 1, last_id: lastId, last_sent_date: today });
    return reply(200, { sent: false, reason: "no new sign-ups", total });
  }

  const email = buildEmail(list, total, today);
  if (dryRun) {
    return reply(200, { dry_run: true, would_send: true, to: TO, subject: email.subject, text: email.text,
      count: list.length, total });
  }

  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) {
    console.error("waitlist-digest: RESEND_API_KEY is not set, so nothing was sent");
    return reply(500, { error: "no_email_key" });
  }
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [TO], subject: email.subject, text: email.text, html: email.html }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!r.ok) {
      console.error("waitlist-digest: Resend refused the email", r.status);
      return reply(502, { error: "email" });         // state unchanged: the same people go in the next email
    }
  } catch (e) {
    console.error("waitlist-digest: could not reach Resend", String(e).slice(0, 120));
    return reply(502, { error: "email" });
  }

  const newLast = list[list.length - 1].id;
  const { error: saveError } = await db.from("waitlist_digest_state")
    .upsert({ id: 1, last_id: newLast, last_sent_at: now.toISOString(), last_sent_date: today });
  if (saveError) console.error("waitlist-digest: sent, but could not save progress", saveError.code);
  return reply(200, { sent: true, count: list.length, total });
});
