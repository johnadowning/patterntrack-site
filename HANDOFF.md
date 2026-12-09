# PatternTrack website (patterntrackpro.com): handoff

*Built 2026-12-08 late night on the home PC. Tag `pre-website` is on the PatternTrack app repo (compass-pro), at the
commit before this job; this repo is new.*

Plain HTML and CSS, no build step, no tracking, no cookies. Hosted on GitHub Pages from `main` (folder `/`).

| File | What it is |
|---|---|
| `index.html` | Home: "Prove your edge." headline, waitlist box (top and bottom), 6 features with app screenshots, brokers, footer |
| `privacy.html`, `terms.html`, `disclaimer.html` | Privacy Policy, Terms of Service, Not financial advice (**DRAFTS, see below**) |
| `404.html` | Page not found |
| `styles.css` | All styling. Brand: two-tone PatternTrack (Pattern ink `#141a3c` / white in dark, Track `#9b6bff`) |
| `script.js` | Light / dark button (kept in the visitor's browser only), waitlist form, tap a screenshot to open it full size |
| `config.js` | The waitlist address (empty until you do step 3 below; until then the form opens an email to you) |
| `images/` | `logo.png` (the P logo from the app) and the screenshots, light and dark |
| `supabase/waitlist.sql` | The waitlist table and its rules |
| `supabase/functions/waitlist/index.ts` | The small server function the form posts to (spam checks, then adds the email) |
| `screenshots/` | Every page on phone (390 wide) and desktop (1440 wide), light and dark: 20 pictures |
| `CNAME` | `patterntrackpro.com`, so GitHub Pages serves the site there |

## What's on the site

- **Home:** "Prove your edge." / "See exactly how much your bad habits cost you, in dollars." Join the waitlist box.
  Three promises (your trades, read-only, dollars not opinions). Features: Trader profile + what your habits cost
  (Tight stops cost you), Live scanner, Check this trade, Trade replay, Pattern AI, Cloud sync. Brokers: one-click
  connect (Schwab, Webull, Interactive Brokers, E*TRADE, TradeStation, Tastytrade, Tradier, Alpaca, "rolling out
  broker by broker") and import a file (31 names, the app's list). A second waitlist box at the bottom. Footer:
  Privacy, Terms, Not financial advice, john@patterntrackpro.com, "© 2026 PatternTrack LLC · [Northwest address]",
  a one-line not-advice note.
- **Screenshots are test data only:** taken with the app's own screenshot tool (`tools/qt_screenshots.py`, a
  temporary journal of made-up trades, demo email trader@example.com, demo server address). Cropped so nothing from
  this computer shows (the Scanner's sign-in line and the Settings page's computer name were cut out).

## Choices made (simplest safe option; change if you want)

1. **Waitlist through a tiny server function, not straight from the page.** You asked for no keys in the site or
   git, so the page holds only the function's address (`config.js`), never a Supabase key. The function uses
   Supabase's own built-in anon key on the server side, so the table's rules still apply.
2. **Spam protection:** a hidden box only bots fill in, a "page open at least 2 seconds" check, at most 5 sign-ups
   per internet address per hour (kept in memory only, never saved), one row per email, and an email-format rule in
   the table. Nothing about visitors is stored except the email they type.
3. **Before step 3 is done** the form opens the visitor's email app with a note to john@patterntrackpro.com, so no
   sign-up is lost.
4. **One-click connect is described as "rolling out"**, because each broker still needs its approval (app HANDOFF
   item 154).
5. **The private repo:** GitHub Pages from a private repo needs a paid GitHub plan (Pro, about $4 a month). If Pages
   is not available on your plan, the simplest fix is to make this repo public (Settings > General > Danger Zone >
   Change visibility): everything in it is on the public website anyway and it holds no keys or personal data.
   **Tried 2026-12-08:** GitHub answered "Your current plan does not support GitHub Pages for this repository", so
   the site is **not online yet**. I left the repo private as you asked; step 1 below has the two ways forward.
6. Brokers' names appear with "PatternTrack is not affiliated with or endorsed by any of them." No broker logos are
   used.

## Legal pages: DRAFT, have a lawyer review

`privacy.html`, `terms.html` and `disclaimer.html` are **drafts written by Claude, not a lawyer**. Have a lawyer
review them before launch (Colorado LLC; they cover: read-only broker access, never places trades, data stored with
Supabase, Pattern AI is analysis only through Anthropic, no sale of data, Colorado law and courts, liability cap of
the greater of 12 months' fees or $50, 30-day deletion, 18+). Things to confirm with them: the liability cap, the
30-day deletion promise, state privacy-law wording, and whether you want an arbitration clause (none now).

## Placeholders to fill after Dec 15 (when PatternTrack LLC is official)

`[Northwest address]` appears in the footer of every page and in the Contact part of each legal page. Replace it
with the registered-agent / business address (Northwest), in: `index.html`, `privacy.html` (2 places), `terms.html`
(2), `disclaimer.html` (2). A search for `[Northwest address]` finds them all.

## John to do

### 1. Turn on GitHub Pages (once)

First pick one (GitHub Pages does not serve a private repo on the free plan):
- **Make this repo public (free, simplest):** github.com > patterntrack-site > Settings > General > scroll to Danger
  Zone > Change repository visibility > Public. It holds only the website's own files (no keys, no personal data).
- **Or keep it private:** github.com > your picture > Settings > Billing and plans > upgrade to **GitHub Pro**.

Then:
github.com > patterntrack-site > Settings > Pages > Source: **Deploy from a branch**, Branch: **main**, folder
**/ (root)** > Save. Then under Custom domain type `patterntrackpro.com` > Save (the CNAME file already says it).
Optional but recommended: github.com > your picture > Settings > Pages > **Add a domain** > `patterntrackpro.com`:
GitHub shows one TXT record (`_github-pages-challenge-johnadowning`) to add at Namecheap the same way as below;
it stops anyone else from using your domain on GitHub.

### 2. Namecheap DNS (Domain List > patterntrackpro.com > Manage > Advanced DNS)

**Do not touch** anything under Mail Settings (Email Forwarding), the MX records, or any TXT/MX/CNAME record for
Resend (names like `resend._domainkey`, `send`, `_dmarc`). Leave every record you did not add here alone.

Delete only these two if they are there (Namecheap's parking page): a **CNAME Record** with Host `www` and Value
`parkingpage.namecheap.com.`, and a **URL Redirect Record** with Host `@`.

Then **Add New Record** for each line (TTL: Automatic):

| Type | Host | Value |
|---|---|---|
| A Record | `@` | `185.199.108.153` |
| A Record | `@` | `185.199.109.153` |
| A Record | `@` | `185.199.110.153` |
| A Record | `@` | `185.199.111.153` |
| AAAA Record | `@` | `2606:50c0:8000::153` |
| AAAA Record | `@` | `2606:50c0:8001::153` |
| AAAA Record | `@` | `2606:50c0:8002::153` |
| AAAA Record | `@` | `2606:50c0:8003::153` |
| CNAME Record | `www` | `johnadowning.github.io.` |

Click the green check after each one. Changes take from a few minutes to a few hours.

**HTTPS:** back in GitHub > Settings > Pages, wait until it says the DNS check succeeded, then tick **Enforce
HTTPS** (the box can stay grey for up to an hour while GitHub gets the certificate). `www.patterntrackpro.com` then
goes to `patterntrackpro.com` by itself.

### 3. The waitlist (Supabase, once)

a) **Table:** supabase.com > your PatternTrack project > SQL Editor > New query > paste all of
   `supabase/waitlist.sql` > Run ("Success. No rows returned").
b) **Function:** Edge Functions > Deploy a new function > Via Editor > name it exactly `waitlist` > paste all of
   `supabase/functions/waitlist/index.ts` > Deploy. Then Details > turn **Verify JWT off** (website visitors are
   not signed in). No secrets are needed. Or one command from this folder:
   `npx supabase functions deploy waitlist --no-verify-jwt --project-ref YOUR-PROJECT-REF`.
c) **Tell the site where it is:** in this repo open `config.js` (on github.com: click it, then the pencil) and put
   the address between the quotes: `window.PATTERNTRACK_WAITLIST_URL = 'https://YOUR-PROJECT-REF.supabase.co/functions/v1/waitlist';`
   (YOUR-PROJECT-REF is the part before `.supabase.co` in PatternTrack's Settings > Account > Server address). Commit.
   This is an address, not a key.
d) **See who signed up:** Supabase > Table Editor > `waitlist`. Nobody else can read it.

### 4. After Dec 15

Fill in `[Northwest address]` (above) and have the legal pages reviewed.

## How to see it

- **Now, on this computer:** double-click `index.html` in this folder (the waitlist opens an email until step 3).
- **Online, after step 1:** `https://johnadowning.github.io/patterntrack-site/` works within a few minutes (until the
  domain is set, some links to the logo on the 404 page may not show there), then `https://patterntrackpro.com`
  after step 2.

## Checks done

- Every page at phone width (390) and desktop (1440), light and dark: `screenshots/` (20). No sideways scrolling on
  a phone; the header button stays on one line.
- In headless Edge: the light/dark button switches and its label changes; a wrong email shows "Please type a full
  email address, like you@example.com."; the footer year fills in.
- Not done: the waitlist function was not deployed or run against Supabase from here (that is step 3); its code is
  short and uses only Supabase's standard client.
- No keys, secrets or personal data in the site or git: the only email is the public support address.

## Updating screenshots

From the app folder: `ONLY=overview-full,scanner-full,paper-replay-pc-middle,scanner-window-pass-laptop,performance-profile-full,performance-tight-full,pattern-ai-full,settings-cloud-on-laptop TIGHT_SAMPLE=1 py -3.13 tools/qt_screenshots.py <folder>`,
then `py -3.13 tools/crop_app_shots.py <folder> images` (the crop boxes are in that file).
