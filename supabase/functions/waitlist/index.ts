// Supabase Edge Function "waitlist": the website's "Join the waitlist" box posts here.
//
// POST {email, website, ms}  ->  200 {ok: true}  |  400 {error: "email"}  |  429 {error: "slow_down"}
//
// Basic spam protection, without storing anything about the visitor:
//   - "website" is a hidden box people never see: if it is filled in, a bot sent it (answered "ok", nothing saved)
//   - "ms" is how long the page was open: under 2 seconds is a bot (answered "ok", nothing saved)
//   - at most 5 sign-ups per address per hour (kept in memory only, never saved)
//   - only requests from patterntrackpro.com (and a local preview) are answered with CORS
// The email is added with the public anon role, so the table's own rules (supabase/waitlist.sql) apply:
// insert only, nobody can read the list from outside. Deploy with "Verify JWT" OFF (visitors are not signed in).
// No keys or secrets are needed: Supabase gives every function SUPABASE_URL and SUPABASE_ANON_KEY itself.

import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED = ["https://patterntrackpro.com", "https://www.patterntrackpro.com"];
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PER_HOUR = 5;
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

Deno.serve(async (req) => {
  const headers = cors(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, { error: "method" }, headers);

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return reply(400, { error: "email" }, headers); }
  const email = String(body.email ?? "").trim().toLowerCase();
  if (String(body.website ?? "") !== "" || Number(body.ms ?? 0) < 2000) return reply(200, { ok: true }, headers);
  if (email.length < 6 || email.length > 254 || !EMAIL.test(email)) return reply(400, { error: "email" }, headers);

  const who = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (tooMany(who)) return reply(429, { error: "slow_down" }, headers);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!,
    { auth: { persistSession: false } });
  const { error } = await db.from("waitlist").insert({ email });
  if (error && error.code !== "23505") {               // 23505: already on the list, which is fine
    console.error("waitlist insert failed", error.code);
    return reply(500, { error: "server" }, headers);
  }
  return reply(200, { ok: true }, headers);
});
