# PatternTrack website (patterntrackpro.com): handoff

*Built 2026-12-08 late night on the home PC. Tag `pre-website` is on the PatternTrack app repo (compass-pro), at the
commit before this job; this repo is new.*

Plain HTML and CSS, no build step, no tracking, no tracking cookies (item 164: affiliate links may set one). Hosted on GitHub Pages from `main` (folder `/`).

| File | What it is |
|---|---|
| `index.html` | Home: "Prove your edge." headline, waitlist box (top and bottom), 6 features with app screenshots, brokers, footer |
| `privacy.html`, `terms.html`, `disclaimer.html` | Privacy Policy, Terms of Service, Not financial advice (**DRAFTS, see below**) |
| `404.html` | Page not found |
| `connected.html` | Where the broker sign-in comes back to (`?result=connected|denied|failed|expired`), not in search engines (item 179) |
| `styles.css` | All styling, light only since item 202. Brand: two-tone PatternTrack (Pattern ink `#141a3c`, Track `#9b6bff`) |
| `script.js` | Waitlist form, tap a screenshot to open it full size, the Trader profile dots (no light / dark button since item 202) |
| `config.js` | The waitlist function's address (not a key) |
| `images/` | `logo.png` (the P logo from the app) and the screenshots, light and dark (Pattern AI is HTML text since item 178) |
| `supabase/waitlist.sql` | The waitlist table and its rules (`waitlist-check.sql` checks them) |
| `supabase/functions/waitlist/index.ts` | The small server function the form posts to (spam checks, then adds the email) |
| `screenshots/` | Every page on phone (390 wide) and desktop (1440 wide), light and dark: 20 pictures |
| `CNAME` | `patterntrackpro.com`, so GitHub Pages serves the site there. **Never delete it** (`tools/check_site.py` checks it) |
| `tools/check_site.py` | Run before every push: CNAME right, replay clip files under 3 MB, no keys or secrets |
| `images/replay-demo-light.*` | The Trade replay demo clip (MP4 + WebM) and its poster (JPEG), made-up trade on DEMO, light only (the dark clip was removed in item 202) |
| `images/og-image.png` | The link-preview picture (1200 x 630), made by `tools/make_preview.py` from `tools/og_image.html` (item 174) |
| `favicon.ico`, `images/favicon-32.png`, `images/apple-touch-icon.png` | Browser-tab icon and iPhone home-screen icon (180 x 180), from `logo.png` (item 174) |


## How this site is published

GitHub Pages serves the `main` branch (folder `/`) at patterntrackpro.com. There is no build step:
1. `py -3.13 tools/check_site.py` (must say OK).
2. Commit, then `git push origin main`. That push IS the publishing; the site is live in about a minute.
3. Check: download a changed file from https://patterntrackpro.com and compare it with `git show HEAD:<file>`.

Since Block 248 (John, Dec 24, 2026) the pictures are retaken and published at the end of every block that changes a page, without asking (`CLAUDE.md`).

## Item 300 (2027-01-02): the optional question "What do you trade?" after joining the waitlist (John said yes to this server change only)

- After an email is in, a small box asks What do you trade? (Small caps, Large caps, Options, Futures, Other; more than one is fine). Leaving it changes nothing. Privacy page updated.
- Server, run January 2, 2027: `supabase/waitlist-trades.sql` (one new function, `waitlist_trades`) and function `waitlist` (Verify JWT off). The answer goes into that sign-up's `source`,
  only within an hour of joining and only once; no second email. Existing sign-ups untouched, and nobody can read the list from outside (checked).
- **See the answers:** Supabase, project PatternTrack, SQL Editor: `select source, count(*) from public.waitlist group by source order by 2 desc;` The daily waitlist email shows each one too.
- Tested with Resend's own test address (`delivered+patterntrack-test@resend.dev`, nobody's mailbox); that one row was removed again (6 sign-ups before and after).
- Put it back: `C:\Users\Johna\PatternTrack backups\server copies\2027-01-02 before the waitlist question` (live function, table structure): `drop function public.waitlist_trades(text, text[]);`, then
  deploy the old `waitlist` with Verify JWT off.
- **Found:** the live `waitlist` function's confirmation email has reply address john@, while this repo's file said support@ (Item 164, never deployed). John's yes was for the question only, so the
  reply address stays as it was live, and the repo's file now says the same. Changing it to support@ needs John's yes.

## Item 299 (2027-01-01): wide screens, framed phone pictures, a clearer top bar

- Content grows to 1,800 px (`.wrap`); from 1,500 px wide each feature's words stand beside its pictures (`.pics`) and stay in view while scrolling. Text lines stay near 70 characters.
- iPhone and iPad pictures: `.device` figures, our own plain dark frame, with a label under each. iPad pictures are 2360 x 1640 now (2x).
- Top bar: solid background, thin line, larger dark links, purple and underlined when pointed at and for the section in view (`script.js`). Join the waitlist is the only solid purple button there. Phones: logo and Join only.
- Color vision line in the Free plan (was waiting on branch item-295; branch item-296's pictures are replaced by these).
- Retaken, demo data, light: both Overview pictures (Item 196's recipe) and both iPad pictures. The live Overview shows Mistake patterns' All time side (`_mistakes` in the app's `tools/qt_screenshots.py`). The other six desktop pictures compared came out pixel for pixel the same; the Scanner's pictures are unchanged.
- `privacy.html`: what the computer sends for the iPad's Backtest and Trade replay.

## Item 297 (2027-01-01): any US stock, large or small (published Jan 1, 2027)

Words only, in `index.html`. Nothing about options, futures, forex, crypto or a large-cap scanner: PatternTrack does not have them.

| Before | After |
|---|---|
| A trading journal for Windows, with iPhone and iPad apps. | A trading journal for US stocks, large or small. For Windows, with iPhone and iPad apps. |
| Every trade from your broker in one journal, scored the same way every time. | Every US stock trade from your broker in one journal, large cap or small cap, scored the same way every time. |
| (new, above the features) | The journal, replay, Performance, your rules, Pattern AI and habit costs work with any US stock, large or small. The scanner is for small caps. |
| Live scanner | Small-cap scanner |
| The scanner sweeps every common stock and shows the stocks that are moving. | The scanner looks for small caps: it sweeps every common stock and shows the low-priced ones that are moving. |
| Bring in your trades by file today. | Bring in your US stock trades by file today. |
| Live scanner (pricing) | Live small-cap scanner |
| for day traders (page description) | for day traders of US stocks, large or small |

**The question "What do you trade?" after signing up is live since Item 300.** Before that (branch `item-297-question`): The live `waitlist` function keeps only top, bottom or pricing as the source and ignores a second
post for the same email, so it needs a small server change first: John's yes, then `supabase/waitlist-trades.sql`, then deploy `waitlist` (Verify JWT off), then publish the branch (it has the
privacy text too). No second email is sent. $0 a month.

## Item 296 (2026-12-31 to 2027-01-01): iPhone and iPad (published Jan 1, 2027)
- "iPhone & iPad" link at the top (hidden under 681 px like the others); the phone section is titled "On your iPhone and iPad" and has two iPad pictures beside the two iPhone ones, and a Join the waitlist button (no download, no App Store claim). Under the signup: "for Windows, with iPhone and iPad apps".
- The pictures come from the phone project: `npm run sample`, then `node tests/site_shots.mjs <folder>` (`brokers=site` leaves Tradier out; it is not on the website yet).
- `privacy.html`: what the app saves on the device and when it is removed.
- Waiting for the desktop part: branch `item-295` (Color vision line) and branch `item-296` (desktop pictures). Publish them after PatternTrack's items 294 to 296 are live.

## Item 294 (2026-12-31): phone pictures again, and the privacy page (John's standing rule)
- Retaken with made-up data, light mode: both phone pictures (Settings is a gear now, Performance is the fifth tab; the Scanner has a search bar and Recent alerts). The desktop pictures did not change.
- `privacy.html`, "The phone app" and "Expo": the phone's Performance results, the day's alerts kept in the account, the live messages while the Scanner is open (not kept), and recent searches (on the phone).

## Item 292 (2026-12-31): app and phone pictures again, and the privacy page (John's standing rule)
- Retaken with demo data, light mode: Overview, Scanner, Check this trade, and both phone pictures. The phone's Scanner picture is light now (`phone-scanner-light.png`; the dark one and its "Dark mode" tag are gone).
- The phone pictures come from the phone project: start its sample web version on port 8099, then `node tests/site_shots.mjs <folder>`.
- `privacy.html` says what the phone app reads and keeps, dated December 31, 2026.

## Item 279 (2026-12-29): two app pictures again (published Dec 29, John's standing rule)

- Retaken, demo data: Scanner and Check this trade (Item 196's recipe). Only the status line changed: it now ends with "Live data: Schwab". Pattern AI came out pixel for pixel the same. No alt text changed.

## Item 278 (2026-12-29): app pictures again (published Dec 29, John's standing rule)

- Retaken, demo data: every app window picture (Item 196's recipe). Changed: Overview (win rate without breakeven trades: 56.4%, "84 wins · 65 losses · 1 even"), Trader profile (Win rate 71, its dot moved),
  Scanner (new "Halt up / down" column, no "I'd take this" button) and Check this trade (the Scanner behind it). The other five came out pixel for pixel the same.
- `script.js` DOTS: the Win rate dot. Alt texts of Overview, Scanner and Trader profile. The halt prices are made up from the demo prices (`_halts` in the app's `tools/qt_screenshots.py`).

## Item 263 (2026-12-27): app pictures again (published Dec 27, John's standing rule)

- Retaken, demo data: every app window picture (Item 196's recipe) and `images/replay-dark.png` (`STILLS=1`). Changed: both Overview pictures, Scanner, Trader profile (light), Trade history, Improving / weakening and Backtest (dark): Sync, Copy list and More filters now keep the width of their longest words.
- The replay picture came out identical: it already showed the full chart. The clip at the top was not remade: it is the chart while Play runs, which looks the same.

## Item 257 (2026-12-26): app pictures again (published Dec 26, John's standing rule)

- Retaken, demo data: Scanner, Check this trade and Pattern AI (light) and Trade history (still the dark one). Pattern AI is laid out like a chat, the Scanner's status box is one line, and Trade history no longer has the Ideas tab. No other pictured page changed.

## Item 256 (2026-12-26): app pictures again (published Dec 26, John's standing rule)

- Retaken, demo data: Scanner and Check this trade (light) and Trade history (still the dark one, as the site's mix has it). Every Scanner row now ends with an "I'd take this" button, and Trade history has an Ideas tab. No other pictured page changed.

## Item 255 (2026-12-26): app pictures again (published Dec 26, John's standing rule)

- Retaken, demo data, light: Scanner, Check this trade and Pattern AI (Item 196's recipe), because Pattern AI's question box is one line high again. No other pictured page changed.

## Item 251 (2026-12-24): app pictures again (published Dec 24, John's standing rule)

- Retaken, demo data: all nine app window pictures (Item 196's recipe). Eight came out pixel for pixel the same; Trade history's columns moved a few pixels. The block changed the setup guide,
  Profit's title, the bot's watch window and Debriefs, and the site has no picture of any of them. The replay picture, the clip and the phone pictures did not change.

## Item 249 (2026-12-24): app pictures again (published Dec 24, John's standing rule)

- Retaken, demo data: all nine app window pictures (Item 196's recipe): no emoji signs (Scanner settings, Replay, the Pin heading, the News sign), and the Pro pill right after the title on Pro pages.
  The replay picture, the clip and the phone pictures did not change. The site has no Profit, Debriefs, Ticker memory or Settings picture.

## Item 248 (2026-12-24): app pictures again (published Dec 24, John's standing rule)

- Retaken, demo data: every app window picture (Item 196's recipe): the time now ends under the date and every page starts at one height, so each one changed. Performance shows the new tab
  order with the four Pro tabs in one purple outline; Overview's Weekly review has its two new lines. The replay picture, the clip and the phone pictures did not change.
- The demo book's last week has saved stop orders (at the 5% it was already judged by), and four losing stocks fall through them after the sell (`tools/site_sample.py` in the app, `DIPS`).
- The waitlist's daily email is on since Dec 24 (function deployed, secret set, timer at 9 PM Mountain): nothing left to do in `supabase/WAITLIST-DIGEST-STEPS.md`.

## Item 247 (2026-12-24): app pictures with one purple and matching badges (published Dec 24 on John's word)

- Retaken, demo data: every app window picture (Item 196's recipe), `images/replay-dark.png` (`STILLS=1`) and the clip at the top with its poster (`images/replay-demo-light.*`).
  What changed in them: one purple, the Pro badge as big as LIVE TRADING, Pro on the Charts and What-if tabs, the clock line centered, the replay's line with fixed spots.
- `script.js` DOTS: the Trader profile's dots moved up to 6 px. No text or alt text changed. The phone pictures did not change. There is no What-if picture on the site.
- Decided: the four dark pictures stay dark (John's 60 / 40 mix of item 201, with the "Dark mode" tag); the site itself is light.

## Item 246 (2026-12-23): app pictures with the Pro badge (published Dec 23 on John's word)

- Retaken, demo data: every app window picture (Item 196's recipe) and `images/replay-dark.png` (`STILLS=1`): the bright Pro badge beside Pro titles,
  8 px between buttons, the stop line across the chart, "5-min best: $6.27". `index.html`: that picture's alt text only.
- **The clip at the top** (`images/replay-demo-light.*` and its poster) remade the same night with the new words and the full stop line (published Dec 24 on John's word).
  imageio-ffmpeg 0.8.2 was downloaded with John's OK into a scratch folder (`pip install --no-deps --target <folder>`), not into Python.

## Item 241 (2026-12-23): one ask box on the Scanner (published Dec 23 on John's word)

- Retaken, demo data: `images/scanner-light.png`, `images/check-trade-light.jpg` (the box's new example words). Item 196's recipe with
  `ONLY=site-full-check,site-full-alert`. Texts and alt texts unchanged.

## Item 237 (2026-12-22): bigger text in every app picture (published on John's word)

- Retaken, demo data: every app window picture and `images/replay-dark.png` (all text in the app is one size bigger; two cards under the
  Scanner's list; thin bars, bright and dark green, `*` on Improving / weakening). `check-trade-light` is a JPG now (the PNG was over 600 KB).
  The profile dots in `script.js` were moved to match. The replay video and the phone pictures were not remade.

## Item 236 (2026-12-22): new Scanner layout, new Performance charts, "Moved stops cost you"

- Retaken, demo data: `images/scanner-light.png`, `images/check-trade-light.png` (Details and Ask Pattern AI under the
  list, Trading halts last) and `images/improving-weakening-dark.png` (the new chart style). Alt texts follow.
- "Tight stops cost you" is now "Moved stops cost you", with a Change column (Tightened / Widened), as in the app.
- The app's screenshot tool stamps the alert card with the demo's own time (10:05 AM), not the real clock.
- Published on Dec 22 at John's word.

## Item 235 (2026-12-22): Trader profile traits with no score yet are gray in the app

- `images/trader-profile-light.png` was retaken with the new app. Every trait of the demo book has a score, so no gray
  shows and the new picture is exactly the one already here (compared pixel by pixel); no gray trait was invented. The
  `.dots.json` matches DOTS too, so nothing else changed.
- To remake the full-window pictures use item 196's recipe with its `QT_QPA_PLATFORM` / `QT_QPA_FONTDIR` line: without it
  the letters are spaced differently from the site's other pictures.

## Item 234 (2026-12-22): Overview with Weekly review and Mistake patterns, Pattern Score on the Trader profile

- `images/overview-light.png` and `images/paper-overview-light.png` retaken (demo books, same totals): Last 5 trades is
  the left half of its row; Weekly review and Mistake patterns are the right half.
- `images/trader-profile-light.png` retaken: Pattern Score (71 this month) and its seven parts at the top. The chart sits
  lower, so `script.js` DOTS has the new spots (from the shot's `.dots.json`; the hover words did not change).
- `index.html`: the three pictures' descriptions.
- To remake: item 206's recipe with `ONLY=site-full-profile,site-full-overview,site-full-paper` (the profile shot now
  picks This month with the page's own date button).

## Item 210 (2026-12-17): Trader profile picture shaded by dot colour

`images/trader-profile-light.png` retaken from the app (site recipe in the app's HANDOFF, demo data, light) after the
app's Trader profile shading changed: each trait's line in its own dot's colour, blending sideways into its neighbours
(red only around Entry timing), no colour by distance from the centre. The index.html alt text says so. The dots did not
move: script.js DOTS unchanged. check_site.py OK, CNAME kept.

## Item 208 (2026-12-17): Trader profile with a clean centre, bigger R in the Overview pictures

Tag `pre-block-208` is on this repo, TradeAnalyzer-qt, SchwabMarketData and PatternTrack-mobile.

- `images/trader-profile-light.png` retaken: the deepest red is only at the exact centre point and fades at once (no
  flat red disc, no ring), and no line or patch runs out to the red Entry timing dot. Same demo book, scores, dots
  and hover words (`.dots.json` matched `script.js` DOTS exactly, so DOTS is unchanged).
- `images/overview-light.png` (live: 150 trades, $5,692.80, 56.0%) and `images/paper-overview-light.png` (paper: 150
  trades, $8,429.60, 60.7%) retaken: Avg winner / Avg loser's R is as big as the amount, at the right of the box.
  No other picture shows these boxes or the profile. Nothing from Scanner (Beta) is on the site.
- `index.html`: the profile picture's description says the clean centre.
- To remake: item 206's recipe with `ONLY=site-full-profile,site-full-overview,site-full-paper`.
- Checks: `tools/check_site.py` OK.

## Item 207 (2026-12-17): Trader profile coloured from the centre out, average R in the Overview pictures

Tag `pre-block-207` is on this repo, TradeAnalyzer-qt and PatternTrack-mobile.

- `images/trader-profile-light.png` retaken: the shape is now a target, red where the lines meet, through yellow to
  green toward the outer ring, each trait ending in its own dot's colour (Entry timing 29 is a red finger). Same demo
  book, scores, dots and hover words (the shot's `.dots.json` matched `script.js` DOTS exactly, so DOTS is unchanged).
- `images/overview-light.png` (live: 150 trades, $5,692.80, 56.0%; Avg winner +1.5R, Avg loser -1.0R) and
  `images/paper-overview-light.png` (paper: 150 trades, $8,429.60, 60.7%; +1.6R, -0.9R) retaken with the average R
  beside the Avg winner / Avg loser amounts. No other picture shows these boxes or the profile.
- `index.html`: the three pictures' descriptions say the new colouring and the average R.
- To remake: item 206's recipe with `ONLY=site-full-profile,site-full-overview,site-full-paper`.
- Checks: `tools/check_site.py` OK.

## Item 206 (2026-12-17): Trader profile hover says the dot's own band, cleaner shading

Tag `pre-block-206` is on this repo, TradeAnalyzer-qt and the scanner.

- `script.js` DOTS: the second line is the dot's own band, as in the app ("Red under 33", "Yellow at 33 to 66",
  "Green at 67 or higher"; Win rate in %; Reward to risk "Yellow at 1 to 1 up to 2 to 1"). Only Entry timing, Patience,
  Reward to risk and Consistency changed (the green ones already said Green at ...). Dot spots unchanged.
- `images/trader-profile-light.png` retaken from the app (same demo book, scores and totals; the dots at the same
  spots): the middle is now a light blend of the colours around it, no dark patch. The picture's description says so.
- To remake: as item 200's recipe with `ONLY=site-full-profile` (the 2560 x 1600 screen file must use flat
  `"x","y","width","height"` keys, or the window opens at 800 x 600 with an icons-only sidebar), then
  `py -3.13 tools/crop_app_shots.py <folder> images`, then the DOTS from the shot's `.dots.json`.
- Checks: `tools/check_site.py` OK; browser: the Patience dot's box says "Yellow at 33 to 66".

## Item 204 (2026-12-17): Trader profile in the new colours, Lifetime line close to the shape

Tag `pre-block-204` is on this repo and on TradeAnalyzer-qt.

- The app now colours every trait the same way (67 up green, 33-66 yellow, under 33 red; Win rate 50% / 40%) and
  scores Reward to risk as ratio / 3. New demo book (same totals): this month Entry timing 29 the one red trait,
  Patience 54, Reward to risk 65, Consistency 61 yellow, the rest green; the dashed Lifetime line within about 15
  points everywhere.
- Pictures retaken: Trader profile, Overview (best day $549.40), Scanner alert (JKLM $726.60), Pattern AI, Trade
  history, Check this trade, Improving / weakening (+0.1R -> +1.0R; rules kept 74% -> 82%).
- `script.js`: the dots' hover text from the app (with "Green at ..."), DOT_BAND from the app's own rule, band()
  fallback 67 / 33. `styles.css`: `--okay` is the app's yellow `#fbbf24`; the hover's "(Okay)" word uses
  `--okay-text` `#a86b00` (the app's yellow for words on white) so it can be read.
- `index.html`: Exiting early table (WXYZ Dec 2 replaces EFGH Nov 17; net $168.50) and the picture descriptions.
- Checks: `tools/check_site.py` OK; browser: hover colours, full screen + Esc, no dark toggle, 375 px no sideways scroll.

## Item 203 (2026-12-17): Trader profile shaded by dot with a full Lifetime line, rules kept goes up

Tag `pre-block-203` is on this repo and on TradeAnalyzer-qt.

- New pictures from the app's demo books (same totals): Trader profile (shaded by dot again, the dashed Lifetime line
  with a corner on all nine axes; this month 42-82, all different, Composure 42 the only red), Improving / weakening
  (average R +0.1R to +1.1R; rules kept up from 74% to 82%, Wednesday the one weekday that slips), and the other
  pictures retaken from the same book (Overview best day $534.80, Pattern AI best time 9:30-10:00 AM).
- `script.js` DOTS: the first 9 entries of the picture's dots.json (the app's picture also lists the 9 Lifetime
  corners; the site keeps the trait dots, whose tips already give the Lifetime score). Exiting early table: $167.70.
- Checks: `tests/test_item203.py` and `tests/test_item202.py` in TradeAnalyzer-qt. `tools/check_site.py` OK.

## Item 202 (2026-12-17): demo pictures without repeats, a believable Trader profile, no dark mode

Tag `pre-block-202` is on this repo and on TradeAnalyzer-qt.

- **No dark mode.** The moon button, the dark colours, the dark hero clip and the "Try dark mode" button are gone. Each
  page's head now has one line that forgets a theme a visitor picked before (`localStorage.removeItem('theme')`), so
  someone who used dark mode sees the light site. Pictures stay mixed: every dark picture keeps its "Dark mode" tag.
- **Phone pictures:** Trades is light, Scanner is dark (with a "Dark mode" tag). `phone-trades-dark.png`,
  `phone-scanner-light.png` and `replay-demo.{mp4,webm}` / `replay-demo-poster.jpg` were deleted.
- **New pictures** from the app's demo books (TradeAnalyzer-qt `tools/site_sample.py`, same totals as item 201):
  Overview, Paper, Trader profile (this month 46-82, none the same, one red dot), Improving / weakening (average R
  +0.1R to +1.1R, Wednesday the weak day; rules kept 87% to 76%), Scanner alert card (JKLM, grade A, as in the list),
  Check this trade, Trade history, Pattern AI, Backtest (Trail the 9 EMA: 6 different results, +1.56R, $936.47).
- `script.js` DOTS / DOT_BAND come from `scale1.25-light-site-full-profile.dots.json`. The Exiting early table comes
  from `site_sample.exit_early_rows` (since Nov 2 now, five trades, $253.30).
- Checks: `tests/test_item202.py` in TradeAnalyzer-qt reads this folder. `tools/check_site.py` OK.

## Item 201 (2026-12-16): longer demo books, one mode per picture, Light and dark and Cloud sync trimmed
- **Demo data** (the app's `tools/site_sample.py`, rewritten): two books of 150 closed trades each on a $10,000 account,
  made-up tickers. Live: Aug 3 - Dec 10, 2026, 84 winners (56%), +$5,692.80 to the cent. Paper: Jul 20 - Dec 10, 91
  winners (61%), +$8,429.60 (was a $25,000 account, now $10,000). Winners mostly $100-$300, losers smaller, red days and
  red weeks. No stock is in both books on one day (they share one chart per stock and day). Dec 3 holds the Tight stops
  table's three trades (CDEF, HIJK, LMNO). The live book is shaped for Performance: the 3 weeks before Nov 20 were weak,
  the last 3 strong (Improving / weakening: average R -0.1R -> +0.7R, rules kept 62% -> 100%); December keeps every
  rule, never runs a loser past the stop and lets winners run, but wins less and jumps back in after a loss (Trader
  profile This month vs Lifetime: Discipline 100/82, Loss control 92/78, Reward to risk 73/60, Consistency 68/57,
  Composure 38/90, Win rate 42/56).
- **Every app picture remade** from those books (`screenshots/item201-site/full` in the app folder, recipe below), and
  the words that quote them: alt texts, the Trader profile dots (`script.js` DOTS and DOT_BAND, from the shot's
  `.dots.json`), the "Exiting early cost you" table (`site_sample.exit_early_rows`: the five small winners since Nov 20
  that ran on most), the Pattern AI answers (`site_sample.ai_answers`, worked out from the book, in the picture).
- **One mode per picture** (no more light/dark swapping on these): light: Overview, Scanner, Check this trade, Trader
  profile, Pattern AI, Paper Overview; dark: Trade history, Trade replay still, Improving / weakening, Backtest. Each dark
  one sits in `<div class="dark-pic">` under a small `<p class="dark-tag">` (moon icon, "Dark mode"). The hero video and
  the two phone pictures still follow the site's theme. Unused files removed (`cloud-*`, the other mode of each
  picture, `replay-light.png`); `tools/crop_app_shots.py` now copies only the mode each picture uses.
- **Sections:** "Light and dark" (`#dark-mode`) removed; Cloud sync's section and picture removed, now one line in an
  "Also included" row (`.also`) at the bottom of the Paper section. Order otherwise unchanged; nav links unchanged;
  data-zoom now on 8 pictures.
- Checked at 1024 and 375 wide, light and dark: no sideways scroll, the green bar scrolls to the sign-up and focuses the
  email box, full screen opens and Esc closes it, a profile dot shows its box, the dark tags and Also included row look
  right. `tools/check_site.py` OK. The app's tests: `tests/test_item201.py` (DemoBooks, Website).
- To remake: as item 196's recipe, with `ONLY=site-full-overview,site-full-paper,site-full-profile,site-full-check,
  site-full-alert,site-full-ai,site-full-history,site-full-weeks` (and site-full-backtest without SITE_GRADES), then
  `py -3.13 tools/crop_app_shots.py <folder> images`, then update the DOTS from the profile shot's `.dots.json`.

## Item 200 (2026-12-16): green launch bar, sections in the app's sidebar order, Check this trade picture

- `index.html`: `<a class="launch-bar" href="#waitlist">` before the header (calendar icon, "Launching Feb 1st · First 100
  lock founder pricing for life", arrow); `script.js` scrolls to the top sign-up and focuses its email box. The two
  purple `.launch` lines are gone. `styles.css`: `.launch-bar` (#22c55e, ink #052e16, the same in dark; on phones the
  first part is its own line).
- Order: hero (replay video, Overview picture), promises, Features: Live scanner, Check this trade, Trade history (with
  Trade replay, `#history`), Performance (`#habits`: Trader profile dots, Improving / weakening, Exiting early, Tight
  stops), Pattern AI, Backtest; then Brokers, Paper, Cloud sync (`#cloud`, its own section now), Light and dark, On your
  phone, Pricing, the bottom sign-up. Nav links (#features, #brokers, #pricing) unchanged; data-zoom count unchanged (20).
  No Debriefs / Ticker memory / Profit / Price ranges section yet (no pictures).
- `images/check-trade-*.png` remade (app `ONLY=site-full-check`, recipe below): the middle window says "Share size cut".
- Checked at 375 and 1440 wide, light and dark: the bar shows and wraps, a click lands on the sign-up with the cursor in
  the email box, no sideways scroll, full screen and Esc work, the Trader profile hover box shows. `tools/check_site.py`
  OK. Published (John approved).

## 2026-12-16 item 198: launch line, Trader profile tip inside the picture, no built tables, phone section

- **Launch line** under both waitlist buttons (`p.launch`): "Launching February 1st · first 100 get founder pricing for
  life". No countdown.
- **Trader profile:** the hint is above the picture ("Point at a dot on the chart below (tap on a phone) to see its
  score and how it's worked out."). The hover box (`#profile-tip`) now lives inside `#profile-dots` and `placeTip()` in
  script.js puts it beside the dot, inside the window (right of it, or left near the edge; kept inside at 375 px too).
  Its band word follows the dot's colour in the app picture (`DOT_BAND`; the app's cut-offs differ by trait, so "Loss
  control 78" is Okay, yellow, not "Strong").
- **Full screen** (`data-zoom`) added to Improving / weakening ("Where you win. Where you lose.") and Backtest.
- **Scanner:** the built HTML scanner table and its notes are gone; only the whole-window picture. Remade
  (`site-full-alert`) with RSTU halted (red HALT badge, its numbers grayed); FGHI is "resumed" in the demo data but the
  app shows Resumed only in the hover, so it is not visible in a still picture.
- **Check this trade:** the three built result cards (old $30 / 100 shares numbers) are gone; only the $10,000
  composite picture, with the three outcomes named in the text.
- **Phone pictures** moved out of Cloud sync into their own section `#phone`, "On your phone", after Easy on the eyes
  and before Brokers.
- Checked in the browser at 1024 px and 375 px, light and dark: full screen on Overview, Improving / weakening,
  Scanner, Check this trade, Trade history, Pattern AI, Backtest, Cloud, Paper (click, Esc, X); 9 dots' boxes all inside
  the picture; no `Scanner (Beta)`, `$30.00`, `100 shares` or `Update and restart`; no sideways scroll at 375 px.
  `tools/check_site.py` OK.

## 2026-12-16 item 197: $10,000 demo account, hoverable Trader profile dots, fewer duplicate pictures
- Every app picture is from a $10,000 demo account (max risk 1% = $100; winners mostly $100-$300, losers about $100),
  shows "Demo · Account ...0000" in the account bar and a small "Demo data" label at the top. Made in the app folder by
  `tools/qt_screenshots.py` + `tools/site_sample.py` (see `tools/crop_app_shots.py` for the commands), test data only.
- Trader profile: not full screen any more. Its nine chart dots are buttons over the picture (`script.js` `DOTS`, x and y
  as a share of the picture from the app's `<shot>.dots.json`): hover, Tab or tap shows the score and how it is worked
  out under the picture. Demo mix: two Okay (Discipline 83, Loss control 78), one Work on this (Composure 38).
  The old live radar code was removed. **If the profile picture is retaken, copy its dots.json numbers into `DOTS`.**
- Scanner: one picture (with the alert card bottom right), full screen. `alert-card-*` and `backtest-risk-*` deleted.
- Full screen (data-zoom): Overview, Scanner, Check this trade, Trade history, Pattern AI, Cloud sync, Paper Overview.
- Pattern AI: the HTML sample chat box removed; only the whole-window picture. Backtest: only the top picture.
- Phone: the Scanner picture has no Scanner / Scanner (Beta) tabs. No "Scanner (Beta)" anywhere on the site.
- Paper section: the 10 tiles replaced by one Paper Overview picture (`paper-overview-*`), its own $25,000 virtual
  account and made-up paper trades (36 trades, +$8,429.60; no $ or R the same as the live pictures).
- Checked in the browser at 1440 and 375 wide, light and dark; `tools/check_site.py` OK. Published (John approved).

## 2026-12-15 item 196: whole-window app pictures from a nicer demo book

**John to do:** look at the page (light and dark), then commit and push (not done here). Tag `before-196` is the
state before, in this repo and the app repo. `script.js`, `styles.css` and the `<video>` tags were changed at the same
time by another job (the `data-zoom` full-screen pictures); this job only touched `images/`, `tools/crop_app_shots.py`,
the `<img>` tags in `index.html` and this file.

- **Every app picture is now the whole PatternTrack window**, 2560 x 1600 (a 2560 x 1600 screen at 125%), PNG, each
  under 600 KB: full sidebar (no Scanner (Beta)), Paper trading and Dark mode switches, Settings, Help, the ET clock
  and its market badge. No crops any more. No "Update and restart" note. The account is the made-up
  "Demo · Account …0000"; the only email is trader@example.com; the Scanner's prep and Schwab sign-in lines are
  made-up too (no real sign-in date).
- **The demo book** (app `tools/site_sample.py`): 84 trades Nov 2 - Dec 10, 2026, 51 winners (61%), 23 green days and 5
  small red ones, +$2,173, +0.25R, profit factor 2.68, a setup on every trade (Bull flag, VWAP reclaim, Micro pullback,
  ABCD, Dip buy), 1-minute bars for every trade (so Trader profile, Entry coach and After exit are filled), rules
  from before the book. Made-up tickers only.
- **Pictures and where they are** (light and dark each):
  - `overview-*`: the top picture and both pictures in "Easy on the eyes" (`darkmode-*` are gone). After hours.
  - `trader-profile-*`: "What your habits cost you", in place of the HTML radar chart (the radar's code in
    script.js finds no `#radar` and does nothing).
  - `scanner-*` (the regular Scanner, full list, Open) and `alert-card-*` (the same window with the new-hit card at
    the bottom right): the scanner section. `scanner-beta-*` and the Beta paragraph are gone.
  - `check-trade-*`: "Check your plan before you click buy", under the HTML cards: the three result windows (ABCD
    passes, QRST share size cut 100 -> 60, FGHI rules failed) side by side over the dimmed Scanner window.
  - `pattern-ai-chat-*`: under the HTML Pattern AI card (kept, so the text reads on a phone): two questions and answers.
  - `trade-history-*`, `improving-weakening-*`, `backtest-*` (Scanner stocks), `backtest-risk-*` (My trades with the
    Risk light drop-down open), `cloud-*` (Settings > Account): remade as whole windows. Phone pictures unchanged.
- **`data-zoom`** is on exactly: both Overview pictures at the top and both in "Easy on the eyes", Trader profile,
  Scanner, Check this trade and Pattern AI (light and dark). No other picture.

**To remake them** (from the app folder `TradeAnalyzer-qt`, never a visible window, test data only):

1. Put `{"screens":[{"name":"big","x":0,"y":0,"width":2560,"height":1600,"logicalDpi":96,"logicalBaseDpi":96,"dpr":1}]}`
   in `screenshots/item196-site/offscreen1600.json` (screenshots/ is git-ignored).
2. `QT_QPA_PLATFORM='offscreen:configfile=screenshots/item196-site/offscreen1600.json' QT_QPA_FONTDIR=C:/Windows/Fonts
   SITE_SAMPLE=1 SITE_GRADES=1 EXPERIENCED=1 SCALES=1.25 NO_100=1
   ONLY=site-full-overview,site-full-profile,site-full-scanner,site-full-check,site-full-alert,site-full-ai,site-full-history,site-full-weeks,site-full-risk,site-full-cloud
   py -3.13 tools/qt_screenshots.py screenshots/item196-site/full`
3. The Backtest picture without SITE_GRADES (its made-up grades would count as Scanner flags):
   the same with `SITE_SAMPLE=1 BACKTEST_SAMPLE=1 EXPERIENCED=1 SCALES=1.25 NO_100=1 ONLY=site-full-backtest`.
4. A shot sometimes crashes offscreen (the run prints `<name> exit <code>`): run the same line again with `KEEP=1`.
5. Here: `py -3.13 tools/crop_app_shots.py ../TradeAnalyzer-qt/screenshots/item196-site/full images`, then
   `py -3.13 tools/check_site.py`, and the app's site tests (`test_item176_site_tickers test_item177_site
   test_item178_site test_item179_site test_item181_site`).


### Full screen and picture-in-picture (item 196, done in the main session)
- `script.js`: only `img[data-zoom]` opens (Overview top + both "Easy on the eyes", Trader profile, Scanner, Check this
  trade, Pattern AI; light and dark = 12 tags). The picture fills the screen edge to edge (`object-fit: contain`, dark
  `#05070f` backdrop, `styles.css` item 196 block) and asks for the browser's own full screen. A click, Esc (also leaving
  the browser's full screen) or the X closes it. Other pictures no longer zoom (no zoom cursor, no button role).
- Videos: `disablepictureinpicture disableremoteplayback controlslist="nopictureinpicture ..."` in the page, and
  `noPictureInPicture()` sets `disablePictureInPicture`, `autoPictureInPicture = false` on every video and leaves
  picture-in-picture at once if a browser ever enters it, so the replay stays in its place.
- Checked in a browser (local server): only those images open; X, click and Esc close; no sideways scroll at 375 px; light
  and dark site themes; both videos report picture-in-picture off.
- **Not changed:** the replay clip, its posters and `replay-*.png` (made by the app's `tools/replay_clip.py`, not a window
  capture).
- **No "Share size cut" window exists in the app:** a cut is the green "All your rules pass." with the 100 → 60 shares
  box, so the middle window of the composite is that.

## 2026-12-15 item 195 (#84): fresh app pictures

**John to do:** look at the page, then commit and push (not done here). Tag `before-195` is the state before.

1. **Remade from the current app** (made-up live book in the app's `tools/site_sample.py`, test data folder only):
   `overview-*` (the 12 boxes in two rows, Running P/L and Daily P/L, 1600 x 644), `darkmode-*` (1280 x 720),
   `backtest-*` (now with the Risk light drop-down, 1091 x 1160), `cloud-*` (with the new Weekly recap card layout, from a
   taller shot, 940 x 466). Daily P/L now ends on Fri Dec 11 (the pictures' date) instead of the day they are remade.
2. **New pictures** (light and dark, `index.html` has their sizes and alt text saying made-up trades / stocks):
   - `improving-weakening-*` (1600 x 585): Performance > Charts > Improving / weakening, under the Trader profile in
     "What your habits cost you".
   - `alert-card-*` (570 x 362) and `scanner-beta-*` (1600 x 845): under the scanner table in "Find the stocks that are
     moving", with a line for each. Scanner (Beta) is owner only in the app; the page calls it "in testing". Its Setup now,
     Win rate and Run odds are made-up numbers (`site_sample.BETA_SETUPS`, `BETA_ODDS`, `SETUP_RECORD`).
   - `trade-history-*` (1360 x 612): above the replay still in "Watch your trade again".
   - `backtest-risk-*` (1562 x 1052): Backtest > My trades with the Risk light drop-down open and Green picked, under the
     Backtest picture in "Try your rules before you risk real money".
   - `phone-trades-*`, `phone-scanner-*` (390 x 844, 2x files): the phone app's sample mode (`npm run sample`: made-up
     trades, no sign-in), in "The same journal on every computer", called "in testing". Its Settings tab was not used
     (it shows sample@example.com).
3. **Remake them** (from the app folder; offscreen, never a window: `QT_QPA_PLATFORM='offscreen:configfile=<json with one
   2560 x 1440 screen>'` as a relative path, `QT_QPA_FONTDIR=C:/Windows/Fonts`):
   - `SITE_SAMPLE=1 EXPERIENCED=1 BACKTEST_SAMPLE=1 SCALES=1.5 ONLY=overview-full,overview-cloud-on-laptop,backtest-site,site-cloud,site-beta,site-alert,site-history,site-weeks py -3.13 tools/qt_screenshots.py <folder>`
   - `SITE_SAMPLE=1 SITE_GRADES=1 EXPERIENCED=1 SCALES=1.5 NO_100=1 ONLY=site-backtest-risk py -3.13 tools/qt_screenshots.py <folder>`
     (a separate run: SITE_GRADES gives the live trades made-up grades and lights, which would also show up as Scanner
     flags in `backtest-site`)
   - then here: `py -3.13 tools/crop_app_shots.py <folder> images`. The first Backtest shot of a run sometimes comes out
     missing: run it again with `KEEP=1`.
   - The new `site-*` shots and their extras (fixed 10:05:12 AM ET clock for the scanner pictures, Beta page shown without
     owner.json, an empty scan cache, the drop-down drawn into the picture) live only in `tools/qt_screenshots.py`'s
     `SITE_WRAP`; normal runs are unchanged.
   - Phone: `npm run sample` in `PatternTrack-mobile`, then headless Edge at 390 x 844, 2x (the script used is kept in the
     app folder's `screenshots/item195-site/phone_shots.py`); save as `images/phone-<tab>-<mode>.png`.
4. **Skipped:** the replay clip and its posters (unchanged). Pictures of the page (1440 and 375, light and dark) and every
   shot and crop: the app folder's `screenshots/item195-site` (kept out of this repo).

## 2026-12-14 item 191 (54): canonical tags

Every page (`index`, `privacy`, `terms`, `disclaimer`, `connected`, `404`) has one `<link rel="canonical">` after its title: its own
`https://patterntrackpro.com/...` address, the same as its `og:url`. Only the home page ends in a slash. `tools/check_site.py` checks it.

## 2026-12-15 item 192 (66): Paper section, Instagram back

- `#paper` on the home page: one heading "Everything works in Paper too" with one Paper badge, the line "Practice with no real
  money. Same tools as live.", the ten features as check-mark tiles (2 across on a phone, 3 on a tablet, 5 on a wide screen;
  `.paper-list` in `styles.css`) with the shorter names, and "Paper and live results stay separate. They're never added
  together." The ten repeated Paper badges are gone, and so is the small "PAPER TRADING" label over the heading (the heading
  says it now).
- Instagram is back in the four footers (above).
- Pictures (phone and desktop, light and dark, before and after): `screenshots/item192-before`, `screenshots/item192-after`.

## 2026-12-14 item 190 (47): social links in the footer

**Live** since 2026-12-14. The Instagram link was published by mistake, taken out the same day (`f14e0dc`), and **put back
in item 192 (2026-12-15) at John's request**: `https://instagram.com/patterntrack`, after X, on all four pages. Seven links now.
Send the Discord invite link when there is one.

1. Footer of `index.html`, `privacy.html`, `terms.html`, `disclaimer.html`: X, Instagram, YouTube, TikTok, Stocktwits, Reddit,
   Facebook (`nav.social`, drawn in the page as SVG, nothing loaded from those sites). One colour from the theme, each opens
   in a new tab and has a label for screen readers. `404.html` and `connected.html` have no footer, so no links.
2. The site has no contact or about area outside the legal pages, so the footer is the only place.
3. **Discord** is a comment in each of the four footers: put the invite link in `href` and take away the comment marks.
4. Stocktwits is a plain "ST" drawn here, not their logo.
5. Pictures: `screenshots/item190-before`, `screenshots/item190-after`. `index` is now longer than 14,000 px on a phone: take it
   with `HEIGHT=20000`, or the footer is cut off.

## 2026-12-12 item 183: the new scanner layout and Overview

**John to do:** nothing.

1. **Scanner table** (`index.html`, HTML): the app's new column order (Rel Vol and Float before Volume), the news icon with
   its age beside it, no Halt column; FGHI shows the red HALT badge on its name and a gray row (`.halt-badge`, `.halted`).
2. **Overview and dark mode pictures** remade (second row of cards, Daily P/L; the Today box is gone). The Overview crop is
   now 1600 x 644 (`tools/crop_app_shots.py`). Backtest and Cloud sync pictures show nothing that changed, so they stayed.
3. The site never mentioned phone alerts.

## 2026-12-12 item 182: paper trading section, sort, privacy

**John to do:** nothing here (the Pattern AI server function is deployed from the app repo).

1. **Paper trading** section (`#paper`): a checklist of features, each with a Paper badge; one line at the top; Paper and
   Live badges under the demo chart. Every line was checked in the app (`tests/test_item182_paper_parity.py` there). There
   is no "Exports" line: the app has no trade export, live or paper.
2. Scanner: "Sort the list your way" instead of "Biggest gain first". Pricing: the note under the card is gone.
3. **Privacy:** Pattern AI now reads the details of the trades a question needs. If `pattern_ai_trades.py` in the app sends
   anything new, change this page too. The GitHub Pages line is gone (John asked).

## 2026-12-12 item 181: the demo chart follows the theme, plain grades

**John to do:** nothing.

1. **Demo chart**: a light clip (`images/replay-demo-light.*`, the same made-up DEMO trade, from the app's
   `THEME=light py -3.13 tools/replay_clip.py <folder> <ffmpeg>`) in light mode, the old dark clip in dark mode. Only
   the one shown plays and downloads (`calmVideo` in `script.js`); with reduced motion, the matching still picture.
2. **"Try dark mode"** button under the chart (`.theme-try`): switches the whole page, as the round button at the top
   does; it says "Try light mode" when the page is dark.
3. **Grades**: A, B and C in the plain text colour (white in dark mode), Avoid amber (`--grade-avoid`, the app's hexes).
   The note under the table stays. The Float column was already plain.
4. **Backtest pictures** remade without the "Run backtest" button (the app no longer has it).

## 2026-12-11 item 179: grade A is blue, a grade note, and connected.html

**John to do:** nothing.

1. **Scanner demo grades** (`styles.css`): A is a calm blue (`--grade-a`: `#2563eb` light, `#7aa7ff` dark; was the
   green `--good`), B the normal text colour, C grey, Avoid red (not in the demo). Under the table, in bold: "Grades
   describe the setup, not a signal to buy." The app's scanner colours were changed in the app at the same time.
2. **`connected.html`**: the page PatternTrack's broker sign-in comes back to,
   `https://patterntrackpro.com/connected.html?result=<word>`. Four messages already written in the page (connected,
   read-only / you said no / something went wrong / the link expired, each "nothing was connected" and what to do in
   PatternTrack); a tiny inline script shows one of them only when the word is exactly connected, denied, failed or
   expired. Anything else, or no word, or no JavaScript: "Go back to PatternTrack." Nothing from the address is ever
   put on the page. No other script, no analytics, `noindex, nofollow`, no referrer sent. Logo, header and light / dark
   like the rest of the site (same saved choice; no theme button). Relative links so it also opens from the folder.
3. `tools/site_shots.py` takes `QUERIES=result=connected,result=denied,...` for one set of shots per address.
4. The app test `tests/test_item179_site.py` checks the page (four messages, whitelist, no echo, no outside script,
   noindex, logo, CNAME) and that A's colour is not green in light or dark. Screenshots (375 and 1440, light and dark,
   each result + the scanner demo) are in the app folder's `screenshots/item179-site`.

## 2026-12-11 item 178: a believable demo, one set of dates, Pattern AI as text

**John to do:** nothing.

1. **Running P/L demo.** The Overview and dark mode pictures came from the app's old test book (60 tiny trades from
   Nov 2024: a perfectly straight climb). Now they use the made-up live book in the app's `tools/site_sample.py`
   (`live_fills()`): 84 trades, three a day on every trading day from Mon Nov 2 to Thu Dec 10, 2026 (no weekends, no
   Thanksgiving), 51 winners (61%), winning and losing days with small drawdowns, ending at $1,065.00. Made-up tickers
   only (ABCD ... WXYZ, already checked in item 176). The top Overview picture now runs down to the end of the Running
   P/L chart: 1600 x 622 (was 1600 x 406; `index.html` has the new size).
2. **Dates.** The pictures' header now reads Friday, December 11, 2026, 8:05:12 AM, the same moment as the market clock
   under it (8:05:12 AM ET, Pre-market): `tools/qt_screenshots.py`'s site wrapper fixes the clock and shows New York time
   at the top. The Tight stops table's "Dec 5, 2026" (a Saturday) is now Dec 7, 2026. Backtest (Nov 30 - Dec 4, 2026) and
   the cloud card (Dec 7, 2026) were already fine.
3. **Warning-looking notes taken off the pictures:** "60 trades have no 1-minute data" (the site wrapper leaves that grey
   line off) and the red "1 open position: STUV" line with its "I no longer hold these" button (no open position in the
   site book). The app itself is unchanged. **Choice:** the open-position line went too, since it is red.
4. **Pattern AI is real text now** (`images/ai-*.png` removed): an app-style card with the ten one-click questions as
   pills that wrap (one per line on a phone), the question in a purple bubble on the right and the same sample answer
   in a chat bubble at the page's normal 16 px text, "Not financial advice." under it, and "A sample answer on made-up
   trades." Light and dark use the page's own colours (`styles.css`, item 178 block).
5. Remake the pictures: from the app folder, `SITE_SAMPLE=1 EXPERIENCED=1 SCALES=1.5 ONLY=overview-full,overview-cloud-on-laptop
   py -3.13 tools/qt_screenshots.py <folder>` (offscreen, see `tools/crop_app_shots.py`'s header), then
   `py -3.13 tools/crop_app_shots.py <folder> images` here. (Item 178 fixed the site wrapper so the test data folder is
   set before anything is imported.)
6. The app test `tests/test_item178_site.py` checks: no "no 1-minute data" or other warning notes and no 2024 in the
   pages, every demo date a weekday, Pattern AI is HTML text (no picture), the Overview pictures' sizes, and the live
   book's dates, ups and downs and tickers. Screenshots (375 and 1440, light and dark) are in the app folder's
   `screenshots/item178-site` (kept out of this repo, as item 176 asked).

## 2026-12-11 item 177: a plain scanner description, no broker-specific notes

**John to do:** nothing.

1. **Scanner section** (`index.html`, "Find the stocks that are moving"): now a plain description: the scanner sweeps
   every common stock and shows the stocks that are moving, biggest gain first; each gets a plain risk light, a grade
   with the reason written out, and its news (grades are a starting point, never a signal to trade). Gone: the timing
   (every 15 to 30 seconds), the Premarket and Open rules with their numbers, "stocks found premarket stay on the list"
   and "a stock that passes is never hidden".
2. **Scanner table:** the purple "Open rules: $1-$20, up 10%+, Rel Vol 5x+, float under 20M" line above it is gone
   (Market sweep time kept), and so is "Float under 10M in purple" (those floats are plain now). Same twelve made-up
   stocks and numbers. `styles.css` lost the two unused rules (`.rules`, `.small-float`).
3. **Broker notes taken off:** "Only Schwab trades have saved stop orders; Webull trades are not checked." (Tight
   stops); the Privacy Policy's "For Interactive Brokers, the Flex token you paste..." is now general: "If your broker
   instead gives you a token to paste into PatternTrack, it stays on your computer and is sent only to that broker."
   (Last updated: December 11, 2026). The Overview and dark mode pictures said "Connect to Schwab to see open P/L.":
   remade without it (the app's `tools/qt_screenshots.py` with `SITE_SAMPLE=1` runs the app through a small wrapper
   that leaves that note off; the app itself is unchanged). **Choice:** the Brokers section's list of broker names
   stays: it says which brokers PatternTrack reads, it is not a note about one broker.
4. Pictures remade offscreen (no window opened), test data only, made-up STUV: see `tools/crop_app_shots.py`'s header
   (offscreen with a 2560 x 1440 virtual screen and the Windows fonts). The scanner crop is gone from that file: the
   site's scanner is the HTML table, and the app's scanner shot shows the rules line.
5. The app test `tests/test_item177_site.py` scans every page here for the timings, rule numbers and broker notes.
6. Screenshots: `screenshots/item177-after` (375 and 1440, light and dark).

## 2026-12-10 item 176: made-up tickers only (tag `pre-176` in this repo)

**John to do:** nothing.

Every picture in `images/` and every page (index, privacy, terms, disclaimer, 404, `script.js`, alt text) was checked
for real tickers against Nasdaq's symbol directory (nasdaqlisted.txt and otherlisted.txt, read 2026-12-10).

1. **Overview picture** (`images/overview-light.png` / `-dark.png`, top of the home page) said "1 open position: APUS";
   APUS is a real listed stock. The app's screenshot data (`tools/qt_screenshots.py`, also `tools/page_screenshots.py`)
   now opens the position on the made-up **STUV**, and the picture was remade: now 1600 x 406 (it ends under the Today
   card; the old one was 1600 x 494 and also showed an 'Experienced mode earned' card, which this shot leaves
   out). `index.html` has the new height.
2. **Dark mode pair** (`images/darkmode-light.png` / `-dark.png`) showed the same APUS line: remade with STUV.
3. **Scanner table** (`index.html`): **KLMN** is a real listed ETF (Invesco MSCI North America Climate ETF), so that
   row is now the made-up **GHIJ** (every number the same). The app's `tools/site_sample.py` has GHIJ too.
4. Checked and fine (not listed): ABCD, BCDE, CDEF, EFGH, FGHI, HIJK, JKLM, LMNO, MNOP, NOPQ, QRST, RSTU, TUVW, WXYZ,
   DEMO (replay clip, poster and pictures). The Backtest, Pattern AI, cloud and og-image pictures show no tickers. The
   app's Backtest sample (BKTA to BKTK) skips BKTI, which is real (BK Technologies).
5. The app test `tests/test_item176_site_tickers.py` checks that the site's sample data uses only made-up tickers.
6. `tools/crop_app_shots.py` makes the Overview picture again (from the 100% `overview-full` shot): from the app
   folder `SITE_SAMPLE=1 EXPERIENCED=1 SCALES=1.5 ONLY=overview-full,overview-cloud-on-laptop py -3.13
   tools/qt_screenshots.py <folder>`, then `py -3.13 tools/crop_app_shots.py <folder> images` here.
7. **Old page shots taken off the site.** `screenshots/` is served by GitHub Pages, and the earlier items' before/after
   shots (and the first 20 page shots) showed the old pictures with APUS and KLMN (and BIAF, SMX, KZIA in the old
   Tight stops picture). All of them were moved out of this repo to
   `C:\Users\Johna\Documents\Codex\2026-11-17\ca\outputs\site-screenshots-archive\` (same folder and file names,
   215 MB); they are still in git history and under tag `pre-176`. Only `screenshots/item176-after` (375 and 1440,
   light and dark, made-up tickers only) stays. Future before/after shots: take them after the pictures are clean, or
   keep them outside this repo.
8. The app's `tools/tight_sample.py` (BIAF, KZIA, SMX) and `tools/phase5_sample.py` (SNAP, SPWR, EHGO paper trades)
   still use real tickers, but nothing on the site comes from them any more (Tight stops is an HTML table; the replay
   is DEMO from `tools/replay_clip.py`; the Overview and dark mode pictures are the live book, whose closed trades are
   T00 to T59). `tools/crop_app_shots.py` no longer has the old 'habits' crop of the Tight stops shot.

## 2026-12-10 item 174: tables as text on phones, news icons in their rows, link preview (tag `pre-174` in this repo)

**John to do:** nothing required. Link previews are cached by iMessage, Facebook, X, Slack and LinkedIn: an old preview
(the Overview screenshot) can show for a while. To refresh: Facebook's Sharing Debugger
(developers.facebook.com/tools/debug, paste the address, "Scrape Again"), LinkedIn's Post Inspector, or share a fresh
link such as `https://patterntrackpro.com/?v=2`.

1. **Every table is real text now, one size.** The Tight stops picture and the scanner picture (`images/habits-*.png`,
   `images/scanner-*.png`, removed) are now HTML `<table>`s in `index.html`, like the "Exiting early cost you" table
   that already was. All three use one style (`.data-table` in `styles.css`): 16 px cells, 14 px headings. Pricing,
   Privacy, Terms, Not financial advice and 404 have no tables (Pricing is two plan cards). The Backtest, Overview,
   Pattern AI, cloud, replay and dark-mode pictures are app screens (forms and charts), not tables, so they stay pictures.
2. **Phones and tablets (860 px wide or less):** each table row becomes a card of "label  value" lines (the
   `data-label` pattern), so nothing is cut off and nothing scrolls sideways; at tablet width the cards sit two across.
   Scanner cards: the stock is the card's title and the other items sit three to a line, label above value, so the
   twelve stocks stay shorter (the Halt line shows only when there is one: FGHI "Resumed 11:17").
3. **Tight stops table:** nine columns (Date, Stock, Shares, Bought at, Original stop, Moved stop, Stopped out, Ran to /
   Fell to, Cost you / Saved you), "Missed $85.00 on the run" kept, each stock in one table only, totals add up
   ($85.00 cost, $11.00 + $60.00 = $71.00 saved, net cost $14.00). **Choice:** the picture used BIAF, SMX and KZIA,
   which are real listed tickers, so they are now made-up CDEF, HIJK and LMNO (not used anywhere else on the site);
   every number is the same.
4. **Scanner:** the same twelve made-up stocks, columns Stock, Price, Gain %, Volume, Rel Vol, Float (under 10M in
   purple), News, Grade, Risk, Halt; the Open rules label and Market sweep time above. ABCD and JKLM are A, each with
   its news icon **inside its own row** (no more pins floated over a picture), headline on hover, tap or Tab: "ABCD
   signs supply deal", "JKLM wins FDA clearance for its test kit". **Choices:** plain rows with a coloured risk dot
   (the app's item 172 dropped the risk-tinted rows); the app's Scan now / Scanner guide / Check this trade buttons are
   left out (they would do nothing on a website).
5. **Link preview** on every page (index, privacy, terms, disclaimer, 404): og:type, og:site_name, og:title,
   og:description, og:url (the page's own address), og:image `https://patterntrackpro.com/images/og-image.png` with
   width 1200 / height 630 and alt text, twitter:card `summary_large_image`, twitter:title / description / image. The
   picture: the P logo, "PatternTrack", "Prove your edge.", "The trading journal that shows what your habits cost you."
   and the web address on the site's dark navy and purple, no tickers or numbers, 167 KB. Remake it with
   `py -3.13 tools/make_preview.py` (headless Edge draws `tools/og_image.html`; it also makes the icons).
6. **Icons:** `favicon.ico` (32 px) and `images/favicon-32.png` for browser tabs, `images/apple-touch-icon.png`
   (180 x 180, logo on a full square because iPhone rounds the corners itself). There is no SVG logo, so no SVG icon.
7. **`tools/check_site.py` now also checks link previews** the way a preview checker does: it reads each page's
   `<head>` and fails if any of the tags above is missing, og:url is not the page's own https address, og:image or
   twitter:image is not a full https address of a file in the site, the picture is not exactly 1200 x 630 or is over
   300 KB, or a favicon / 180 x 180 apple-touch icon is missing.
8. Screenshots at 375, 768, 1440 and 2560 px, light and dark, every page: `screenshots/item174-before` and `-after`
   (`HEIGHT=20000`: the phone home page is now about 17,800 px tall, longer than the tool's old 14,000 px window,
   because the table cards stack). The 404 shots are tiny in both folders: its `/styles.css` address only works on the
   real site, not from a file on disk (not a bug on the live site).

## 2026-12-10 item 169: the one scanner (tag `pre-169` in this repo and the app repo)

**John to do:** nothing for the website.

1. **Scanner section** (`index.html`, "Find the stocks that are moving"): the text now describes the one scanner: it
   sweeps every common stock on NYSE, Nasdaq and AMEX every 15 to 30 seconds and switches its rules by itself
   (Premarket rules 4:00 to 9:30 a.m. ET: up 10%+ on 300,000+ premarket shares; Open rules to the close: up 10%+ on
   5x the usual volume by that time of day), stocks found premarket stay after the open, a stock that passes is never
   hidden, a news icon shows fresh headlines and an A keeps its news.
2. **Scanner picture** (`images/scanner-light.png` / `-dark.png`, now 1610 x 850): no scan-type buttons; the "Open
   rules" label and "Market sweep" time; columns Stock, Price, Gain %, Volume, Rel Vol, Float (under 10M highlighted),
   News, Grade, Risk, Halt; FGHI shows "Resumed" after a halt. Made-up tickers and headlines only (the app's
   `tools/site_sample.py`). The app's own news icon now shows in the News column, so it is no longer blanked; the
   site's news pins sit over ABCD's and JKLM's icons (inline `left`/`top` in `index.html`). The corner clock (the
   shooting computer's own time) is blanked so it does not clash with the ET sweep time. Shot: in the app folder
   `SITE_SAMPLE=1 EXPERIENCED=1 SCALES=1.5 NO_100=1 ONLY=scanner-site py -3.13 tools/qt_screenshots.py <folder>`, then
   `py -3.13 tools/crop_app_shots.py <folder> images` here (new crop boxes).
3. Backtest section and Pricing from item 167 checked: still there.
4. Checked at 375, 768, 1440 and 2560 px, light and dark (`screenshots/item169-after`); `tools/check_site.py` OK.

## 2026-12-10 item 167 (tag `pre-167` in this repo and the app repo)

**John to do:** nothing new for the website.

1. **Backtest section (Pro)** in `index.html` (`#backtest`, after Pattern AI): the tag "Backtest" with a small purple
   Pro label (`.pro-pill` in `styles.css`), the heading "Try your rules before you risk real money", John's line "Test
   your rules on recent trades and scanner stocks before you risk real money.", a short how-it-works line, and the
   hindsight disclaimer in small print ("Hindsight test on past data. Results don't guarantee future results. Not
   financial advice.").
2. **Demo picture** (`images/backtest-light.png` / `-dark.png`, 1091 x 1156): made by the app from its made-up test
   data (`tools/backtest_sample.py`, fake tickers BKTA to BKTK, never real trades): the rules picked (grade A and B,
   every risk light, first pullback above VWAP, stop under the setup's low, 2R target, $250 risk), the results (6 trades,
   66.7% win rate, +1.00R average, $1,499.91 net) and the running P/L line. Shot: in the app folder
   `BACKTEST_SAMPLE=1 SCALES=1.5 NO_100=1 ONLY=backtest-site py -3.13 tools/qt_screenshots.py <folder>`, then
   `py -3.13 tools/crop_app_shots.py <folder> images` here (new `backtest` crop). It sits in a `shot fit` frame (its
   own width), so there is no empty strip beside it.
3. **Pricing:** the Pro list says "Backtest" (was "Backtest your rules on past data").

Checked at 375, 768, 1440 and 2560 px, light and dark (`screenshots/item167-before` and `-after`). `tools/check_site.py`:
OK (CNAME kept, clip files under 3 MB, no secrets).

## 2026-12-10 item 165 (tag `pre-165` in this repo and the app repo)

**John to do:** nothing new for the website. (Still open from item 164: the waitlist daily email steps, and a lawyer
read of `terms.html` and `privacy.html`.)

1. **Scanner picture keeps its A grades.** ABCD and JKLM are A again. Each has a made-up news item: a small purple
   newspaper icon in the News column (`button.news-pin` over the picture in `index.html`, styles `.news-pin` /
   `.news-tip` in `styles.css`). Hover (or tap / tab to it) shows the headline: "ABCD signs supply deal" and "JKLM wins
   FDA clearance for its test kit". The app's own News column in the picture is blanked by `tools/crop_app_shots.py`
   (`blank`), so the icons are the only thing there. The rule "an A needs news" is kept.
2. **Tight stops picture** (`images/habits-*.png`): the new nine columns (Date, Stock, Shares, Bought at, Original stop,
   Moved stop, Stopped out, Ran to / Fell to, Cost you / Saved you), "Missed $85.00 on the run" kept.
3. **No shaded band in the replay:** the top demo clip (MP4 0.48 MB, WebM 0.52 MB, poster) and the "Watch your trade
   again" pictures (`replay-light/dark.png`) were made again from the app without the band for the time held.
4. **Terms of Service, section 8:** refunds within 7 days of your first charge (14 days on a yearly plan); after that,
   cancel anytime and keep access to the end of the paid period, no part-month refunds; a free month or a refund if
   PatternTrack stops working or shows wrong numbers and we can't fix it; trading losses never refunded; your rights
   by law still apply. The "Draft for lawyer review." note is still in the page source.
5. **Pricing:** Pro now lists "Backtest your rules on past data" (the app's new Pro page).

Checked at 375, 768, 1440 and 2560 px, light and dark (`screenshots/item165-before` and `-after`); the news headlines
checked with forced-visible tips at 375 and 1440. `tools/check_site.py`: OK (CNAME kept, clip files under 3 MB, no
secrets).

## 2026-12-09 item 164 (tag `pre-164` in this repo and the app repo)

**John to do (click by click):**
1. **Waitlist daily email (9 PM Mountain):** follow `supabase/WAITLIST-DIGEST-STEPS.md`. In short: deploy the
   `waitlist-digest` function (Verify JWT off), add two secrets in Supabase > Project Settings > Edge Functions >
   Secrets (`DIGEST_KEY`, any long random text you make up; `RESEND_API_KEY` is already there), then Supabase > SQL
   Editor > paste `supabase/waitlist-digest.sql`, replace `PASTE-YOUR-DIGEST-KEY-HERE` with the same DIGEST_KEY, Run.
   It sends one email to john@patterntrackpro.com from noreply@patterntrackpro.com listing the new sign-ups (email and
   time) and the total, only on days with new sign-ups. The job runs at 03:00 and 04:00 UTC and the function sends
   only in the 9 PM Denver hour, once per Denver date, so it is right in both MST and MDT. The first email lists
   everyone so far (a commented line in the SQL starts from new sign-ups only).
2. **Have a lawyer review** `terms.html` and `privacy.html` (the page source starts with "Draft for lawyer review.").
3. **Make support@patterntrackpro.com real** if it is not yet (a mailbox or a forward to your own inbox): the
   footer, Privacy, Terms, Not financial advice and the waitlist welcome email's reply-to now use it.

**What changed:**
- **Tight stops picture:** columns Date, Stock, Bought at, First stop, Stopped at, Ran to / Fell to, Cost you / Saved
  you; Cost you: BIAF "Missed $85.00 on the run"; Saved you: SMX $11.00 and KZIA $60.00; each stock in one table only;
  "Net: cost you $14.00" (85 - 71).
- **Trader profile chart:** the hover box is the app's short one (name · score · Lifetime, what it means with the trade
  count, one way to improve; Reward to risk "Avg 1.9 to 1 · score 66"). It sits in its own space under the chart, so
  it never covers the chart or its names, and nothing moves when it opens. Checked at 1440 and 375 px.
- **Scanner picture:** made again from the app: no stock has news, so none is an A ("No news, so B at best."); the text
  says an A needs a news catalyst.
- **"Watch your trade again" still:** now the demo clip's DEMO trade at the end of its replay, light and dark (made by the
  app's `tools/replay_clip.py` with `STILLS=1`); the "Second-by-second data not available" note is gone.
- **Top clip** made again: "5m best $6.27 · left $110", "15m best $6.61 · left $178", orange dotted lines, a "Left on the
  table" legend item. MP4 0.48 MB, WebM 0.52 MB, poster 0.20 MB.
- **Pattern AI picture:** the ten one-click questions; the answer to "Am I cutting my winners too early?" (51 of 84
  winners, 61%), ending "Not financial advice."
- **Cloud sync:** "Sign in with your email to sync your journal across computers."; the picture no longer shows the
  Dropbox lines (cropped out).
- **support@patterntrackpro.com everywhere** (footer, Privacy, Terms, Not financial advice, the welcome email's
  reply-to). The digest itself goes to john@ (your inbox), never shown to visitors.
- **Terms section 8 Fees:** 14-day free trial, charged on day 15 unless cancelled; reminder email before it ends;
  renews monthly or yearly; cancel anytime by emailing support (stops the next renewal, paid features to the end of
  the period); refunds: email within 7 days of a forgotten charge, full refund if the paid features were barely used,
  otherwise none except where the law requires.
- **Privacy:** Stripe handles payments, PatternTrack never sees or stores the full card number; affiliate links may set
  one cookie for referral credit; "no cookies" wording fixed (light/dark is kept in local storage, not a cookie).
- `tools/crop_app_shots.py`: the replay is no longer cropped from the app; a missing shot is skipped, not an error.

**Choices (rule 7):** "Cancel in the app" was left out of the Terms (there is no cancel button yet); the refund rule
is the simplest fair one ("barely used" within 7 days). Screenshots: `screenshots/item164-before` / `-after` (index,
privacy, terms at 375 / 768 / 1440 / 2560, light and dark). `tools/check_site.py` OK.

## 2026-12-09 item 163 (tag `pre-163` in this repo and the app repo)

**The Trade replay demo clip, redone again** (John: the item 162 move looked like a slow staircase). Same spot,
caption and reduced-motion still picture; the three clip files and the video's size (1920x1032) and description in
`index.html` changed. Made by the app repo's `tools/replay_clip.py` (its HANDOFF item 163): a small first push at the open ($4.64 to $5.01), a 3-candle pullback on light volume holding well
above VWAP (low $4.81, VWAP $4.59), **buy 200 @ $4.84** on the 3rd pullback candle as it turns up (stop $4.79, just
under the low), two candles, then a **fast run**: four big green candles on volume 3 to 9 times the pullback's, through
the first push's high to $5.76; **sell 200 @ $5.72** into strength, 4 cents under the top of the run; then the stock
keeps running to $6.61. The Best price lines are short and show the dollars left for 200 shares: **"5m best $6.27 ·
+$110"** and **"15m best $6.61 · +$178"** (clip only, `best_labels`; the app's own replay keeps its wording). Each
line shows once its window has played (the 15m one at the end), so the run after the sell is seen first.
**"Replay speed: 5×"** is now a bigger pill under the chart (19 pt), readable at phone width (it was 10 pt gray and too
small to see on a phone). 15.0 s, 30 fps, 1920x1032: MP4 0.48 MB, WebM 0.51 MB, poster 0.20 MB. `check()` asserts
the whole story each run; `tests/test_replay_clip.py` now 4 tests (story, the +$ labels, tick-by-tick, labels never
overlap).

Frames looked at before finishing: the small first push, the pullback buy, the fast run, the sell near the top, the
stock running higher after, the +$ labels and the 5× label are all there. `py -3.13 tools/check_site.py` OK.
Screenshots `screenshots/item163-before` / `-after` (index at 375 / 768 / 1440 / 2560, light and dark, and
`index-1440-light-reduced-motion.png`): the clip fits at every width, the 5× label reads at 375 px.
**Choice:** the label says 5× as asked although the clip plays about 96x real time (`SPEED_LABEL` in the script).

## 2026-12-09 item 162 (tag `pre-162` in this repo and the app repo)

**The Trade replay demo clip, redone** (John: the old one bought the top of one huge green candle out of a flat line,
then sold on the dip). Same spot, same caption, same reduced-motion still picture; only the three files and the
video's size / description in `index.html` changed (1920x1000 now: a strip under the chart holds the label).
- Made by the app repo's `tools/replay_clip.py` (its HANDOFF item 162 has the details): a made-up small-cap morning
  on the made-up ticker DEMO, played through the app's own live replay, so each 1-minute candle builds tick by tick
  (price moving, wicks stretching, volume growing). Premarket news gap, a base, the 9:30 push on rising volume, the
  first pullback on lighter volume holding above VWAP, **buy 200 @ $5.01** on the pullback's first green candle
  breaking the one before it (stop $4.89 just under the $4.91 low), the continuation, **sell 200 @ $5.55** into a
  still-rising candle a few cents under the $5.64 high, then a fade and "Best price 5 and 15 min after exit: $5.64".
  VWAP and 9 EMA lines, volume bars, Dark mode, "Replay speed: 5×" under the chart.
- No real trade, dollar amount or account anywhere. 15.0 s, 30 fps, silent, looping: MP4 (H.264) 0.33 MB, WebM (VP9)
  0.39 MB, poster 0.19 MB.
- Frames looked at before finishing: the buy sits mid-candle ($4.95 - $5.08 candle), not at a big candle's top; the
  sell is into strength; the Sell label no longer covers the Best price label (an app chart bug, fixed there too).
- **Speed label (choice):** the clip really plays about 100x (20 minutes in 12 s); the label says 5× as asked. One
  line in the script (`SPEED_LABEL`) changes it.

Checked: `py -3.13 tools/check_site.py` OK (CNAME, clip sizes, no secrets). Screenshots `screenshots/item162-before`
and `-after` (index at 375 / 768 / 1440 / 2560, light and dark): the clip fits at every width, no sideways scrolling; `index-1440-light-reduced-motion.png` shows the still picture with reduce motion on.

## 2026-12-09 item 161 (tag `pre-161` in this repo and the app repo)

**Pushed.** What changed:
1. **Founder price:** under "Founder price: $19/month, locked in for the first 100 people on the waitlist." a second
   line "Locked in as long as you stay active." (same box, bold).
2. **Domain:** `CNAME` was already in the repo with exactly `patterntrackpro.com` and GitHub Pages showed the domain
   connected (certificate approved, HTTPS on). Why it dropped before: on Dec 9 two commits named "Delete CNAME" were
   made **on GitHub's website** (13:56 and 15:20); GitHub does that by itself when the custom domain box in Settings >
   Pages is cleared or changed, and re-adding the domain made "Create CNAME". There is no build step here, so nothing
   in a push removes it. To keep it: never clear the custom domain in Settings > Pages, and run
   `py -3.13 tools/check_site.py` before each push (it stops if CNAME is missing or wrong, if a clip file is over 3 MB,
   or if anything looks like a key, token or password). Pages settings were only read, not changed.
3. **Trade replay demo clip** right under the top section (where the Overview picture was), the Overview picture
   just below it, caption "Watch every trade again, candle by candle." `<video autoplay muted loop playsinline>`, no
   controls, WebM first then MP4, poster `images/replay-demo-poster.jpg`. With "reduce motion" on (Windows: Settings >
   Accessibility > Visual effects > Animation effects off) the still picture shows instead and the video is stopped
   (`styles.css` media query + `calmVideo()` in `script.js`).
   - Made by the app repo's `tools/replay_clip.py` (details in the app's HANDOFF item 161): the app's own replay
     chart drawn offscreen, frame by frame, Dark mode, 1920x940; a made-up trade on the made-up ticker DEMO (buy 200
     @ $5.22 on the breakout, sell 200 @ $5.36 on the pullback, best price 5 / 15 min after exit $5.59 / $5.86).
     No real trade, dollar amount or account. 15.2 s at 30 fps, silent: MP4 (H.264) 0.26 MB, WebM (VP9) 0.32 MB,
     poster 0.20 MB.
4. **`tools/site_shots.py` fix:** Edge sometimes returns before it has written the picture (when another Edge is
   open), so only the first width was saved; it now waits for each file.

Screenshots: `screenshots/item161-before` and `-after` (index at 375 / 768 / 1440 / 2560, light and dark;
`index-1440-dark-reduced-motion.png` shows the still picture). Checked: the clip and the Overview picture fit at every
width, no sideways scrolling, the founder line inside its box.

## 2026-12-09 item 159 (job 155; tag `pre-155` in this repo and the app repo)

**Pushed** (John said the site may be published). What changed:
1. **Brokers:** "Coming soon" tag on One-click connect; "Import a file works today for all 27 brokers." (you wrote
   21; the page lists 27 brokers plus 3 trading platforms, DAS / Sterling / Lightspeed, so the real count is used).
2. **Pricing** section, also in the top bar (on phones the top bar keeps only Join and the moon, as before): Free
   (journal, broker file imports, Overview and basic stats) and Pro ($29/month or $249/year, 14-day free trial; live
   scanner, Check this trade, Trader profile and habit costs, trade replay, Pattern AI, cloud sync), founder price
   $19/month locked in for the first 100 on the waitlist, "Pricing at launch. Not financial advice."
3. **Footer** on every page: "PatternTrack LLC · 1500 N Grant St #12832, Denver, CO 80203". The legal pages' Contact
   parts no longer say `[Northwest address]`: they point to the address at the bottom of the page (the address is
   only in the footer).
4. **Trader profile** shape shaded green / yellow / red like its dots, blending between points (`script.js`
   drawRadar: a conic-gradient layer cut to the shape, see-through so the grid shows). Pop-ups unchanged.
5. **Check this trade:** card 2 "Lowered to keep your risk at or under $30.00."; card 3's title is now
   "Rules failed." (the app's new title). Math checked: card 1 $0.25 x 100 = $25.00 = 0.25% of $10,000; card 2
   $0.50 x 60 = $30.00 = 0.30% (100 shares would risk $50.00).
6. **Waitlist:** no email app any more. Both boxes post the email (and which box: `top` / `bottom`) to the Edge
   Function and show "You're on the list. We'll email you when PatternTrack is ready." without reloading; a bad
   email, too many tries, a server problem and no internet each get their own message (tested in a browser against
   a pretend server on this computer). The privacy page now says the sign-up box is kept and one confirmation email
   is sent.

**Waitlist: John to do (about 10 minutes, once).** This computer is not signed in to Supabase, so none of it is live
yet; until it is, the boxes say "Something went wrong on our side. Please try again in a few minutes."

a) **Table and rules:** supabase.com > sign in > project **luxotbhlizmkdiqpbans** (PatternTrack) > **SQL Editor** >
   **New query** > open `supabase\waitlist.sql` from this folder in Notepad, copy all, paste > **Run**. Expect
   "Success. No rows returned".
b) **Check the rules:** New query > paste all of `supabase\waitlist-check.sql` > Run. Expect one row: "All checks
   passed: ...". It joins twice as a website visitor and tries to read the list, then undoes everything, so no test
   row is left. Any red "PROBLEM: ..." means stop and tell Claude.
c) **Resend key (the secret):** resend.com > sign in > **API Keys** > **Create API Key** > name `PatternTrack
   waitlist`, permission **Sending access**, domain **patterntrackpro.com** > Add > **copy the key** (shown once).
   Then in Supabase: **Edge Functions** (left menu) > **Secrets** > **Add new secret** > Name `RESEND_API_KEY`,
   Value: paste > **Save**. Never paste it anywhere else.
d) **The function:** Edge Functions > **Deploy a new function** > **Via Editor** > name it exactly `waitlist` >
   delete the sample code > open `supabaseunctions\waitlist\index.ts` in Notepad, copy all, paste > **Deploy
   function**. Then the function's **Details** tab > turn **Verify JWT** (Enforce JWT verification) **off** > Save
   (website visitors are not signed in).
e) **Test:** open https://patterntrackpro.com, type an email you own in the top box > Join the waitlist: "You're on
   the list..." and, within a minute, an email "You're on the PatternTrack waitlist" from noreply@patterntrackpro.com.
   Supabase > **Table Editor** > `waitlist`: one row (email, created_at, source `top`).
f) **Delete the test row:** Table Editor > waitlist > tick the row > **Delete** > confirm. (Or SQL: `delete from
   public.waitlist where email = 'your-test@address';`)

See the list in join order (the first 100 get the founder price): SQL Editor:
`select email, created_at, source from public.waitlist order by id limit 100;`

How it works: `waitlist.sql` makes `public.waitlist` (id, email, created_at, source), cleans each row (email in
small letters, time from the server's clock so the order cannot be faked), one row per email, row-level security on
with only an INSERT policy and only INSERT (email, source) granted to the public roles (no select / update / delete:
reading is dashboard-only), and `public.join_waitlist(email, source)` (security invoker, so those rules apply;
`on conflict do nothing`, returns true only for a new email). The function adds the email with Supabase's own public
key, and sends the confirmation only for a new email (so nobody can make it email the same person over and over),
keeps the earlier spam checks (hidden box, 2-second check, 5 per hour per address) and never fails a sign-up because
the email could not be sent. Not tested against the real Supabase from here (no sign-in); the page itself was.

Screenshots: `screenshots/item159-before` and `-after` (index at 375 / 768 / 1440 / 2560, light and dark; privacy
after at 375 / 1440).

## 2026-12-09 refresh (tag `pre-153` in this repo and the app repo)

**(Now pushed: see item 159.) Was, at the time:** on 2026-12-09 GitHub still showed this repo as **public** with **GitHub Pages on**
(built from `main`, custom domain patterntrackpro.com, and the domain already points at GitHub). Pushing `main`
would publish this refresh on the internet, and you asked for the site to stay private. So the refresh is
**committed on this computer only**. To keep it private: github.com > patterntrack-site > Settings > Pages >
Unpublish / set Source to None, and Settings > General > Change visibility > Private. Then `git push` is safe.

What changed (preview: double-click `index.html`):
1. **Light by default.** The page no longer follows the computer's dark setting; it goes dark only when the visitor
   clicks the moon button, and that choice is remembered in their browser (localStorage).
2. **New "Light and dark" section** ("Easy on the eyes, day or night") with the app's Overview in light and in dark,
   side by side (stacked on phones).
3. **Top bar:** logo 34 -> 64 px and the PatternTrack name 22 -> 42 px on computers (58 / 38 on tablets, 44 / 28 on
   phones, where "Join the waitlist" becomes "Join" so nothing overlaps). Checked at 375, 768, 1440 and 2560 px:
   nothing overlaps, no sideways scrolling. A jump from the menu leaves room for the sticky bar.
4. The Overview picture at the top is unchanged.
5. **New sharp pictures** from the app with test data, at 150% (`tools/crop_app_shots.py`, never scaled down):
   Trade replay (real 1-minute candles with red pullbacks, two buys, two sells, the stop), Scanner (12 stocks with
   risk lights and grades), Pattern AI (question and answer ending "Not financial advice."), Account and Cloud sync
   settings, Tight stops cost you / Saved you. Click or tap a picture: it opens full size over the page (Esc,
   the X or a click closes it; on phones it opens at full size, scroll to read).
6. **Trader profile is a live chart** (`script.js`, no picture): nine traits with believable scores, this month
   (solid) and lifetime (dashed), dots coloured Strong (70+ green), Okay (50-69 yellow), Work on this (under 50 red).
7. **Hover pop-ups** on the chart's dots, worded like the app's ("Patience · 47 this month, 52 lifetime", Based on
   36 trades, how it is worked out). Tap on a phone (tap again or elsewhere to close); keyboard Tab works too.
8. **New "Exiting early cost you"** card under "What your habits cost you", directly above the Tight stops table,
   styled like the app's card: 5 test trades sold too soon, how far each ran in the 15 minutes after the sell, in
   dollars (net cost $410.00). The intro says bad habits cost you on both sides: stops too tight and selling too soon.
9. **Check this trade: three cards** side by side (stacked on phones): All your rules pass (green), Share size cut
   (yellow, 100 -> 60 shares, risk kept under $30.00), A rule is broken (red: a chase and the daily loss limit, with
   the app's 10-second "Take a breath").

Choices made without asking:
- Your message stopped part-way through item 9, so the third card was my choice: a red "A rule is broken." card using
  the two reasons the app itself gives. (The app's own window says "Not recommended"; the site says "A rule is broken."
  to keep it to facts.) Anything after item 9 did not arrive.
- "Exiting early cost you" is new on the site only. The app already measures how far a stock ran after your sell
  (Trade history's After exit column and Trade details); it has no What-if card like this yet. The numbers are test data.
- The colour bands (70 / 50) are the site's simple version; the app blends the colour by how a trait compares.
- On phones the logo and name are about 1.5x (not 2x) bigger: 2x would push the buttons off a 375 px screen.
- Phone screenshots: headless Edge will not draw a window under ~500 px, so `tools/site_shots.py` draws phone widths
  inside a frame of the exact width.

Screenshots: `screenshots/site-refresh-before` and `screenshots/site-refresh-after` (index at 375 / 768 / 1440 /
2560, light and dark; privacy page at 375 and 1440 after). Make them again with
`py -3.13 tools/site_shots.py screenshots/<name>`.

## What's on the site

- **Home:** "Prove your edge." / "See exactly how much your bad habits cost you, in dollars." Join the waitlist box.
  Three promises (your trades, read-only, dollars not opinions). Features: Trader profile + what your habits cost
  (Tight stops cost you), Live scanner, Check this trade, Trade replay, Pattern AI, Cloud sync. Brokers: one-click
  connect (Schwab, Webull, Interactive Brokers, E*TRADE, TradeStation, Tastytrade, Tradier, Alpaca, "rolling out
  broker by broker") and import a file (31 names, the app's list). A second waitlist box at the bottom. Footer:
  Privacy, Terms, Not financial advice, support@patterntrackpro.com (item 164), "© 2026 PatternTrack LLC · [Northwest address]",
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
3. *(Item 159: no longer; the form never opens an email app.)* **Before step 3 is done** the form opened the visitor's email app with a note to john@patterntrackpro.com, so no
   sign-up is lost.
4. **One-click connect is described as "rolling out"**, because each broker still needs its approval (app HANDOFF
   item 154).
5. **The private repo:** GitHub Pages from a private repo needs a paid GitHub plan (Pro, about $4 a month). If Pages
   is not available on your plan, the simplest fix is to make this repo public (Settings > General > Danger Zone >
   Change visibility): everything in it is on the public website anyway and it holds no keys or personal data.
   **Done 2026-12-08:** the free plan refused Pages on a private repo, so at John's yes the repo was made
   **public** (checked first: no keys, secrets or personal data in any commit) and Pages was turned on.
6. Brokers' names appear with "PatternTrack is not affiliated with or endorsed by any of them." No broker logos are
   used.

## Legal pages: DRAFT, have a lawyer review

`privacy.html`, `terms.html` and `disclaimer.html` are **drafts written by Claude, not a lawyer**. Have a lawyer
review them before launch (Colorado LLC; they cover: read-only broker access, never places trades, data stored with
Supabase, Pattern AI is analysis only through Anthropic, no sale of data, Colorado law and courts, liability cap of
the greater of 12 months' fees or $50, 30-day deletion, 18+). Things to confirm with them: the liability cap, the
30-day deletion promise, state privacy-law wording, and whether you want an arbitration clause (none now).

## Placeholders to fill after Dec 15 (when PatternTrack LLC is official): DONE in item 159 (the footer address)

`[Northwest address]` appears in the footer of every page and in the Contact part of each legal page. Replace it
with the registered-agent / business address (Northwest), in: `index.html`, `privacy.html` (2 places), `terms.html`
(2), `disclaimer.html` (2). A search for `[Northwest address]` finds them all.

## John to do

### 1. GitHub Pages: DONE (2026-12-08)

The repo is public, Pages serves `main` (root) and the custom domain is set to `patterntrackpro.com`; the first
build finished. Until step 2 is done, the site cannot be seen: GitHub already sends
johnadowning.github.io/patterntrack-site to patterntrackpro.com, which does not point anywhere yet.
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

### 3. The waitlist (Supabase, once): REPLACED by item 159 steps a-f at the top (the old steps below are out of date)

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
- **Online:** `https://patterntrackpro.com` once the Namecheap records (step 2) have spread, usually within an hour.

## Checks done

- Every page at phone width (390) and desktop (1440), light and dark: `screenshots/` (20). No sideways scrolling on
  a phone; the header button stays on one line.
- In headless Edge: the light/dark button switches and its label changes; a wrong email shows "Please type a full
  email address, like you@example.com."; the footer year fills in.
- Not done: the waitlist function was not deployed or run against Supabase from here (that is step 3); its code is
  short and uses only Supabase's standard client.
- No keys, secrets or personal data in the site or git: the only email is the public support address.

## Updating screenshots

From the app folder (test data only): `SITE_SAMPLE=1 EXPERIENCED=1 TIGHT_SAMPLE=1 SCALES=1.5 NO_100=1 ONLY=scanner-site,paper-replay-partial-laptop-end,pattern-ai-laptop,settings-cloud-on-laptop,performance-tight-half,overview-cloud-on-laptop py -3.13 tools/qt_screenshots.py <folder>`,
then `py -3.13 tools/crop_app_shots.py <folder> images` here (the crop boxes are in that file). The top Overview
picture and the dark mode pair: see item 176 (add `overview-full` and leave out `NO_100=1`).

**Item 180 (2026-12-11):** `privacy.html` says the server keeps which broker a user connected and three dates
(connected, disconnected, last synced), and nothing from the account itself. It matches the app repo's table
`broker_connections` (`supabase/broker_connect.sql`): change both together.

**Item 283 (2026-12-30):** the Check this trade picture retaken: the middle window reads "Share size cut: 500 → 200 shares" (demo data). The Scanner picture did not change.
