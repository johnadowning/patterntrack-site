// Supabase Edge Function "waitlist": the website's two "Join the waitlist" boxes post here (item 159).
//
// POST {email, source, website, ms}  ->  200 {ok: true}  |  400 {error: "email"}  |  429 {error: "slow_down"}
//                                        500 {error: "server"}
//
// 1. Basic spam protection, without storing anything about the visitor:
//    - "website" is a hidden box people never see: if it is filled in, a bot sent it (answered "ok", nothing saved)
//    - "ms" is how long the page was open: under 2 seconds is a bot (answered "ok", nothing saved)
//    - at most 5 sign-ups per internet address per hour (kept in memory only, never saved)
//    - only patterntrackpro.com (and a local preview) get CORS answers, so other sites' pages cannot post here
// 2. The email is added with public.join_waitlist (supabase/waitlist.sql) as the public anon role, so the table's own
//    rules apply: insert only, a second sign-up with the same email is ignored, nobody can read the list from outside.
// 3. Only when the email is new: one short confirmation email from noreply@patterntrackpro.com through Resend. The
//    Resend key is the Supabase secret RESEND_API_KEY (never in the website, the app or git). Without it, or if Resend
//    fails, the sign-up still counts; the email is just not sent (logged without the address).
//
// Deploy with "Verify JWT" OFF (visitors are not signed in). Supabase gives every function SUPABASE_URL and
// SUPABASE_ANON_KEY itself; the only secret to add is RESEND_API_KEY.

import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED = ["https://patterntrackpro.com", "https://www.patterntrackpro.com"];
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SOURCES = ["top", "bottom", "pricing"];
const TRADES = ["small", "large", "options", "futures", "other"];   // item 297: "What do you trade?" (optional)
const PER_HOUR = 5;
const FROM = "PatternTrack <noreply@patterntrackpro.com>";
const recent = new Map<string, number[]>();

function cors(origin: string | null): Record<string, string> {
  const ok = origin && (ALLOWED.includes(origin) || LOCAL.test(origin));
  return {
    "Access-Control-Allow-Origin": ok ? origin! : ALLOWED[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    "Vary": "Origin",
  };
}

function reply(status: number, body: Record<string, unknown>, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json" } });
}

function tooMany(who: string): boolean {
  const now = Date.now();
  const times = (recent.get(who) ?? []).filter((t) => now - t < 3600_000);
  times.push(now);
  recent.set(who, times);
  if (recent.size > 10_000) recent.clear();          // memory only; a restart forgets everything
  return times.length > PER_HOUR;
}

const TEXT = [
  "Thanks for joining the PatternTrack waitlist.",
  "",
  "You're on the list. We'll email you when PatternTrack is ready to download.",
  "",
  "PatternTrack is a trading journal for Windows that shows what your habits cost you, in dollars.",
  "",
  "Didn't sign up? Ignore this email, or reply and we'll remove your address.",
  "",
  "PatternTrack LLC · patterntrackpro.com",
].join("\n");

const HTML = `<div style="font-family:Segoe UI,Arial,sans-serif;font-size:16px;line-height:1.5;color:#142d4e;max-width:520px">
<p style="font-size:22px;font-weight:700;margin:0 0 12px"><span style="color:#141a3c">Pattern</span><span style="color:#9b6bff">Track</span></p>
<p>Thanks for joining the PatternTrack waitlist.</p>
<p><strong>You're on the list.</strong> We'll email you when PatternTrack is ready to download.</p>
<p>PatternTrack is a trading journal for Windows that shows what your habits cost you, in dollars.</p>
<p style="color:#536577;font-size:14px">Didn't sign up? Ignore this email, or reply and we'll remove your address.</p>
<p style="color:#536577;font-size:13px">PatternTrack LLC · <a href="https://patterntrackpro.com" style="color:#9b6bff">patterntrackpro.com</a></p>
</div>`;

async function confirm(email: string): Promise<void> {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) {
    console.warn("waitlist: RESEND_API_KEY is not set, so no confirmation email was sent");
    return;
  }
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [email],
        reply_to: "support@patterntrackpro.com",
        subject: "You're on the PatternTrack waitlist",
        text: TEXT,
        html: HTML,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) console.error("waitlist: Resend refused the email", r.status);
  } catch (e) {
    console.error("waitlist: could not reach Resend", String(e).slice(0, 120));
  }
}

Deno.serve(async (req) => {
  const headers = cors(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, { error: "method" }, headers);

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return reply(400, { error: "email" }, headers); }
  const email = String(body.email ?? "").trim().toLowerCase();
  const source = SOURCES.includes(String(body.source)) ? String(body.source) : "website";
  if (String(body.website ?? "") !== "" || Number(body.ms ?? 0) < 2000) return reply(200, { ok: true }, headers);
  if (email.length < 6 || email.length > 254 || !EMAIL.test(email)) return reply(400, { error: "email" }, headers);

  const who = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (tooMany(who)) return reply(429, { error: "slow_down" }, headers);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!,
    { auth: { persistSession: false } });
  // item 297: the optional answer after joining: added to that sign-up's source; no email is ever sent for it, and the answer to the
  // page is the same whether the email is on the list or not.
  if (Array.isArray(body.trades)) {
    const trades = TRADES.filter((t) => (body.trades as unknown[]).includes(t));
    if (trades.length) {
      const { error } = await db.rpc("waitlist_trades", { p_email: email, p_trades: trades });
      if (error) { console.error("waitlist: answer failed", error.code); return reply(500, { error: "server" }, headers); }
    }
    return reply(200, { ok: true }, headers);
  }
  const { data: added, error } = await db.rpc("join_waitlist", { p_email: email, p_source: source });
  if (error) {
    if (error.code === "23514") return reply(400, { error: "email" }, headers);   // the table's email rule
    console.error("waitlist: join failed", error.code);
    return reply(500, { error: "server" }, headers);
  }
  if (added === true) await confirm(email);           // a new sign-up only: one email per person, ever
  return reply(200, { ok: true }, headers);
});
