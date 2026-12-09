# Judge round 2: Cutouts (Long Tail, Track 01)

Sceptical judge, 5 minutes, second round. I read judge-round-1.md, README.md, research/launchmap.md, the parts of
mapproof.md the claims point to, docs/drafts/*.md, and research/numbers-audit.md, which now reads PASS. I walked the
live site https://cutouts-henna.vercel.app in one headless Chrome at a time, with lean flags. The driver is in the
scratchpad at qa/j2.mjs.

What I looked at:
- the landing at 1, 3, 8 and 30 s;
- the three example chips, with replay and share image;
- /share/<Goku>/;
- /wallet/ for a listed pool buyer;
- four random-token clicks;
- core 3 and core 1, opened from the landing's "Start here" links;
- /methods (held-out check, bot check, census) and /lookup;
- the card at 375 px.

Requests to CoinGecko, GeckoTerminal, Solana RPC and Solscan hosts were blocked in the browser. None were attempted:
0 external requests in 12 runs. There were also 0 console errors and 0 HTTP errors. Evidence links were checked by
their href and against the shipped files, not opened. Screenshots are in research/screens/judge-2/.

## Verdict in one line

The site is now live, fast and checkable: every first-minute buy links to its transaction, and the Goku card (379 of
395 first-minute buyers from core 3's pool) is a strong demo. But the project's own census found the known pools in
**0** of the 19 sub-cent-heavy launches it read, and the hosted check shows a first minute for only **45 of 1,000**
random picks. So "a check for bought crowds" still promises more than the evidence gives. What the evidence supports
is "an atlas of 9 wallet pools seen on September to November launches".

## Scores

| # | Criterion | Round 1 | Round 2 | Evidence |
|---|---|---|---|---|
| 1 | Usefulness for a specific user | 4 | **5/10** | The new wallet page makes it a research tool: wallet 7NNz…a6KL bought at about $0.0040 in the first minute of 67 read launches. But the submission still names four audiences, the hosted copy has no live read, and the census found the known pools in 0 of the 19 sub-cent-heavy new launches. A trader checking a token launched today gets "no pool wallet" almost by construction. |
| 2 | CoinGecko data driving the product | 8 | **8/10** | The top-trader and top-holder lists build the pools. Megafilter is the sample and the census. Pool composition drives the sharpest number on the site: the Irys card shows "$2.94 on the USDC side, against $21.4M reported". The coins list drives the name check. |
| 3 | Runs from the README | 5 | **6/10** | Live URL on README line 3, every page 200, map drawn by 3 s, numbers audit PASS. The GitHub repo is private, so a judge can't clone it. readme-test/steps.log was last run at 02:15: it ends with `verify` exit 1 (psutil, fixed since), and its route list has no /wallet or /share. The full-repo run was not repeated after the final commit. |
| 4 | Meaningful Solana use | 7 | **7/10** | 73,129 RPC calls read 775 launches. Every first-minute buy and each creator's first transaction links to Solscan. I recomputed Goku's 395 buyers, 434 buys and 379 pool wallets from the shipped token_static/94.json and wallet_pools.csv. The deployed site does no chain reads of its own, and the live reader needs a local server. |
| 5 | Design and demo (first 30 s) | 5 | **7/10** | The card is now 1,003 px wide with the summary first, the chips are named (Goku / Irys / Candle City), replay works (21 s shown after 2.5 s), the share image is 1200 x 675, and 375 px has no horizontal scroll. Against that: og:image points to http://localhost:3000, nothing plays until a click, the default 30-day map shows 0 tokens of 5 of the 9 confirmed cores, and the Irys example's timeline and share image are empty (0 / 0 of 0 / --). |

**Track 01 test.**
- *Original:* yes. No per-token holder tool shows that 379 of 395 first-minute buyers sit in one wallet pool seen on
  30 launches, links each of those buys to its transaction, and lets you follow one wallet across 67 launches.
- *Accurate:* mostly. Site numbers match launchmap.md, with three exceptions:
  - the core 1 panel's sellable liquidity (flag N5);
  - one chart count that appears in no report (N7);
  - the census overreach (N6).

  The drafts have unfilled placeholders and two wrong claims.
- *Would people share it:* the Goku image and core 12's "$114,299,012 reported vs $10.40 sellable" would travel. But a
  pasted link unfurls without an image (localhost og:image), and only the 3 examples have share pages.

Supporting rubrics:
- roast-my-product: weighted total **55/110** (round 1: 51).
- product-review: **6.5/10** (round 1: 5.6).

Details are at the end.

## Round 1 items: status

### Weaknesses

| # | Round 1 weakness | Status | What changed / what is left |
|---|---|---|---|
| 1 | A judge can't try the product | **Partly fixed** | **Fixed:** live static URL; a static notice on the box ("no live read for other tokens"); a random button. **Left:** only 775 of 50,000 tokens carry a first minute in the shipped files. 45 of the 1,000 random picks have one, and all 4 of my random clicks showed "Its first minute was not read from the chain in the saved sample". The 197 held-out reads aren't shipped. There's no hosted live read, and that longer fix wasn't done. |
| 2 | Card never says what a pool hit means; frame ahead of evidence | **Partly fixed** | **Fixed:** the summary line now leads ("379 of its 395 … 98.4% … under $1 (core 1 launches: 10.9%)"), with a "Buys under $1" tile. **Left:** the sub-cent tile is still there as the 4th tile. "A check for bought crowds" is still on README line 10 and posts.md line 22. The pool's other tokens (median life under 1 d, $0.26 sellable) aren't on the card. The same-amount funding facts aren't on methods. The wallet-age cluster from round 1 is gone after the recompute: the middle half is now 23.2 to 53.6 days. |
| 3 | Validation doesn't test the claim | **Partly fixed** | **Added:** a held-out check (97.0% vs 0.0%) and a one-day census. **Left:** 97 of the 100 group-A tokens sit in the same core as the pool they were matched to, so their own top lists helped define that pool. Their median $1+ life is 0 days, so top traders are close to the launch buyers. The one test on new launches, the census, found 0. All three example chips are still in-sample. |
| 4 | Formatting bugs | **Fixed** | Core panels show shares as % ("share with a $1+ day in the 30 days before the pull 0.2%") and days as days ("median days with $1+ of trading 1 day"). The numbers audit PASSES. Small leftover: core 3's panel shows two medians for one quantity ("median reported reserve $0.0₅15" and, under "computed from the points", "$0"). |
| 5 | First 30 s bury the shareable things | **Mostly fixed** | The card spans the width with summary, then replay, then timeline. The chips are named. The core 12 start-here line now reads "Median reported reserve $114,299,012 against a median $10.40". **Left:** no result is shown before a click, and the default map view hides most confirmed cores. |

### Accuracy flags

| Flag | Status | Where it stands |
|---|---|---|
| A (wrong badge rule) | **Partly fixed** | Fixed in README lines 17-19. Still in video-script.md line 8: "return launch after launch with sub-cent buys, so it carries the badge". |
| B (sub-cent as lead measure) | **Partly fixed** | Fixed on the card. Still the lead measure in README line 11, submission.md line 11, posts.md line 16 and video-script.md line 6. |
| C (three RPC numbers) | **Fixed** | 73,129 in launchmap.md line 5, on the methods page and in submission.md line 31. |
| D (5,328 wallets) | **Fixed** | Now "10,450 distinct wallets"; methods gives 10,718 rows and 10,450 distinct. |
| E (restricted sentence in drafts) | **Fixed** | "Holder and buy counts can be bought." now appears only on /methods. |
| F ("a check for bought crowds") | **Open** | Kept as framing in README line 10 and posts.md line 22. The bot test is 0 of 3 matched and the census is 0. |
| G (one-sided out-of-time quote) | **Partly fixed** | Methods and submission now give both halves. video-script.md line 10 still says only "did not end worse". |
| H ("no such limit") | **Fixed** | README Limits names the 1,000-transaction cap. |
| I (README vs submission on trades) | **Fixed** | The two documents now agree. |
| J ("many launches") | **Partly fixed** | Removed from the site lede. Still in video-script.md line 6: "wallets seen across many launches". |
| K (shares shown in dollars) | **Fixed** | |

## The 5 biggest remaining weaknesses (most damaging first)

### 1. The check can't say anything about a new token, and the hosted copy rarely shows a first minute
- **What a judge thinks:** "It's sold as a check. I click random and get no first minute, no replay and no image. The
  methods page says the known pools didn't show up in new launches. So what do I learn about a token launched today?"
- **Evidence:**
  - Census: "19 (0.7%) had 20 or more first-minute buys under one cent, and 0 of those had 5 or more first-minute
    buyers from one known wallet pool" (methods; launchmap.md line 123).
  - The pools were frozen at the 2 Dec pull.
  - Shipped lookup_static: 775 of 50,000 tokens have a first minute (key `f`).
  - lookup_random.json: 45 of 1,000 picks have one. 4 of my 4 clicks had none (screens random-01 to random-04), and
    the random cards show no token name ("Token in the dataset").
- **Fix:**
  - (a) **Under 1 hour:**
    - Point the random button at the 775 read tokens, plus the 197 held-out reads once they're shipped.
    - Put one line under the result: "0 pool wallets means none of the 9 known pools (Sep-Nov 2026). New pools are
      not detected."
    - Re-frame the landing and README to what the census supports, e.g. "where 9 known wallet pools bought,
      Sep-Nov 2026".
  - (b) **Longer (3-6 h):**
    - Add a pool-free signal from a token's own first minute, e.g. the share of its buyers seen in other read
      launches, so that a new pool can show up.
    - Host /api/lookup as a rate-limited serverless function with a cached answer per token.

### 2. The validation is weaker than its labels
- **What a judge thinks:** "'Held-out' 97% vs 0%. But were those tokens held out of the pool itself?"
- **Evidence:**
  - Joining data/derived/holdout.json A_rows to tokens.parquet: 97 of the 100 A tokens are members of the core whose
    pool they matched (core 5: 30, core 3: 24, core 15: 10…). The card itself says such tokens' lists "are part of
    that pool's evidence".
  - The A tokens' median $1+ life is 0 days, so their top traders are close to their first-minute buyers.
  - BUILDLOG 04:15 calls this "tokens they did not define".
  - The bot test matched 0 of 3 traces.
  - The only test on fresh launches, the census, found 0.
- **Fix:**
  - (a) **Under 1 hour:**
    - Rename "Held-out check" to "Check on launches not read before".
    - Add one sentence: "97 of the 100 group-A tokens belong to the pool's own core."
    - Report the 3 out-of-core tokens separately.
  - (b) **Longer (2-4 h):**
    - Rebuild the pools from tokens created before 2 Nov (the out-of-time split already exists).
    - Read the first minute of after-2 Nov tokens outside those cores whose top lists hold the pools' wallets
      (mapproof.md line 788: 680 test tokens matched core 5).

### 3. Sharing is broken where it counts
- **What a judge thinks:** "I paste the link on X: no preview image. I want to share the token I just checked: there's
  no link to it."
- **Evidence:**
  - og:image and twitter:image on `/` and on /share/<Goku>/ point to `http://localhost:3000/og/...png`. The images
    themselves are live at `/og/...` (200, 176,940 bytes).
  - BUILDLOG 03:50 already notes "Without SITE_URL, Next.js writes http://localhost:3000 into og:image".
  - /share/<token>/ exists only for the 3 examples: a dataset token from the wallet page returns 404.
  - Clicking an example leaves the URL as the map hash (`/#x=-0.80&y=-9.92&z=-0.95`), not a link to the result.
  - The Irys share image reads "0 / 0 of 0 / --" and leaves out its real story ($2.94 vs $21.4M).
- **Fix:**
  - (a) **Under 1 hour:**
    - Rebuild with `SITE_URL=https://cutouts-henna.vercel.app` and redeploy.
    - Add "Copy link" (`/lookup/?token=…`) to the card.
    - For tokens with no first-minute buys, draw the liquidity and name lines on the share image instead.
  - (b) **Longer:** generate a share page for every read token.

### 4. Drafts and one site panel disagree with the reports
- **What a judge thinks:** "The submission has `{holdout_A_pool_buyers}` in it. Was this proofread?"
- **Evidence:**
  - Unfilled placeholders in submission.md lines 38-40 and posts.md lines 18-19.
  - posts.md: "mostly in sub-cent buys" is wrong.
  - The video script repeats round 1 flags A, G and J and says "for any Solana token".
  - The core 1 panel shows sellable liquidity of $50.58 / 39.0% against launchmap.md's $0.69 / 70.3%.
  - The landing's "2,517 buys" appears in no report.
  - The audit checks only server-rendered numbers, so client-rendered panel and card numbers escaped it.
  - Details: flags N2 to N8 below.
- **Fix:**
  - (a) **Under 1 hour:**
    - Fill the placeholders (103.0 / 124.0 / 0.0).
    - Rewrite the listed lines.
    - Compute the core 1 panel with the stated $0-for-no-side rule, or relabel it.
    - Add the 2,517 count to launchmap.md, with its definition.
  - (b) **Longer (1-2 h):** extend n8_verify.py to cores.json and launch.json values.

### 5. The map, "the evidence", hides the evidence on first view
- **What a judge thinks:** "Where are the confirmed cores? I see a blue blob."
- **Evidence:**
  - Default view is 30 days or less. The core list shows "0 in view" for cores 3, 5, 15, 16 and 17, and "3 in view"
    for core 9.
  - Only the start-here links switch to All ages.
  - In the first 30 s a judge sees a form, a histogram and the core 1 blob (screens 01-landing-3s / 30s). Nothing from
    the Goku card shows without a click.
  - The Irys example opens on an empty timeline with a working Play button that plays nothing (ex1-01-card-top).
- **Fix (under 1 hour):**
  - Default to All ages, or switch to it whenever a confirmed core is selected or coloured.
  - On first visit, show the Goku card's summary and timeline, or its share image, above the fold.
  - For zero-buyer tokens, hide the replay and lead with the liquidity tiles.

## Accuracy flags (round 2)

**Wording rules.** No breach found.
- Every rendered text I captured was scanned: landing, /lookup, /methods, /wallet, /share, the three cards, four random
  cards and both core panels.
- So was the downloaded HTML of four pages, plus the README, docs/drafts/*.md and web/app, components and lib.
- None contains "operator", "scam", "wash trading", "safe", "unsafe", "avoid", buy advice, or "was/were/is bought".
- "Holder and buy counts can be bought." appears only on /methods (web/app/methods/page.tsx:135).
- "A check for bought crowds" (README line 10, posts.md line 22) is general, not about a specific token, so it isn't a
  breach. It is flag F.

| # | Where | Quote | What the reports say | Problem |
|---|---|---|---|---|
| N1 | Live site `<head>` on `/` and `/share/<token>/` | `og:image=http://localhost:3000/og/default.png` | Images are deployed at `/og/` | Built without SITE_URL. Link previews have no image. |
| N2 | submission.md lines 38-40; posts.md lines 17-19 | "a median of {holdout_A_pool_buyers} pool wallets among {holdout_A_buyers} … had {holdout_B_pool_buyers}" | launchmap.md lines 132-133: 124.0 buyers, 103.0 pool wallets (A); 0.0 (B) | Unfilled template placeholders. |
| N3 | posts.md lines 15-16 | "the same wallets buy in the first minute launch after launch, mostly in sub-cent buys: median first-minute buy $0.064" | launchmap.md table: sub-cent shares of the 9 confirmed cores are 5.6, 4.9, 2.3, 2.3, 55.6, 51.1, 19.3, 7.2, 3.1%. The median $0.064 is not sub-cent. | **Wrong.** It should read "mostly under $1". |
| N4 | posts.md line 5 | "Some of them launch the same way every time." | Badge: "at least 25% of a core's first-minute buyers appear on 2 or more of its read tokens" (launchmap.md line 11) | Overstates. Say "launch after launch with the same wallets". |
| N5 | Core 1 panel (site) | "median sellable liquidity (SOL, USDC or USDT side) $50.58"; "share with sellable liquidity under $100 39.0%" | launchmap.md line 115: core 1 $0.69, 70.3%. The methods page itself says "a token without such a side counts as $0". | The site contradicts its report and its own rule. cores.json drops no-side tokens for core 1; the other 10 cores in that table match. |
| N6 | /methods, census section | "The pools found in older launches did not show up in these new ones." | launchmap.md line 123 measures pool buyers only among the 19 launches with 20+ sub-cent buys | Generalises from 19 to all 2,682 launches. Say "in those 19". |
| N7 | Landing chart legend | "Core 1, the largest core · 2,517 buys" | Not in launchmap.md or mapproof.md. launchmap.md line 85 gives 2,412 core 1 buys with a SOL amount. | A number in no report; it likely includes non-SOL buys. Add it to the report with its definition. |
| N8 | video-script.md line 5; submission.md lines 31-32 | "Cutouts checks who they were, for any Solana token." / "The live check reads any token's first minute in a few calls" | Hosted copy: no live read. Live check: 1,000-transaction cap (README Limits). | Overclaim for what a judge can use. |
| N9 | /methods heading "Held-out check"; BUILDLOG 04:15 "tokens they did not define" | "This check uses tokens whose first minute had never been read." | holdout.json + tokens.parquet: 97 of 100 A tokens are in the matched pool's own core | The methods sentence is true. The label and the BUILDLOG phrase imply independence from pool construction that isn't there. |
| N10 | video-script.md lines 6, 8, 10 | "wallets seen across many launches"; "return launch after launch with sub-cent buys, so it carries the badge"; "84% … did not end worse" | launches seen 3 and 7 (cores 39, 56); badge rule is median under $1; mapproof.md: −$31,851 first-24h, −$82,690 lifetime | Round 1 flags J, A and G, still in the voice-over. |
| N11 | README line 11; submission.md line 11 | "how many of its first-minute buyers bought under one cent" as the lead measure | Goku 3.5% vs core 1 2.0%; under $1: 98.4% vs 10.9% | Round 1 flag B. The card has moved on; the docs haven't. |
| N12 | /wallet/?address=7NNz… | "seen buying in the first minute of 67 read launches", repeated on each of 6 pool lines | wallet_pools.csv `launches_seen_any`; its table includes launches in not-confirmed cores 6, 8, 11, 18 and 23 | Reads as a per-pool count. Say "67 read launches in all". |

**Checked and fine:**
- 31,477 pooled buys; $0.064 and $0.055 medians; 2,043 / 1,327 / 30 for core 3.
- 8.7% (156 of 1,789) and $30.60 for core 1; 10.9% and 2.0%.
- 120 launches read; 9 / 30 / 97 badges; 10,718 / 10,450 / 7,386 pool wallets.
- 73,129 RPC calls; 775 read and 1,343 skipped.
- Every bot-check figure.
- Held-out table: 100 / 97, 124.0 / 7.0, 103.0 / 0.0, 97.0% / 0.0%, 84.7% / 0.0%.
- Census: 44 of 50, 2,682, 19, 0.7%.
- Core 12: $114,299,012, $10.40, 92.9%, 417.
- 27,586 / 19,196; 251 pairs vs 20.2; out-of-time +1.39 / −$31,851 / −$82,690.

## Strengths (for balance)

1. **Verifiable evidence on every number.**
   - Each first-minute buy links to its Solscan transaction, and each wallet to its account and its saved history.
   - Each pool links to its core.
   - Goku's 379 of 395 recomputes exactly from the shipped files.
2. **Honest method.**
   - The rules were fixed before the numbers.
   - A null bot test (0 of 3) and a null census (0) are published on the site.
   - The out-of-time result is given in both directions.
   - "Describes what was observed, not who controls a wallet" appears on every card.
3. **Solid build.**
   - 0 console errors and 0 failed requests in 12 runs.
   - Points requested at about 1.05 s after start, map drawn by 3 s.
   - Cards render in 27-56 ms.
   - Reduced-motion step control.
   - 375 px works.

## Supporting rubrics

**roast-my-product: 55/110**

| Dimension | Score | Reason |
|---|---|---|
| Value proposition (×2) | 6 | Clearer lede and summary line, but the census undercuts "check" for new tokens. |
| Crypto necessity | 8 | Built from public chain data, with tx-level links. |
| Target user clarity | 3 | Still four audiences in submission.md lines 6-8. |
| First-time experience | 6 | Examples are instant and the card is wide; nothing shows before a click. |
| Core loop | 2 | Data frozen on 2 Dec; nothing brings a visitor back. |
| Moat | 4 | Pipeline effort is real; the endpoints are public. |
| Technical execution | 8 | Clean runs, audit PASS, numbers reproduce; minus the og bug and the core 1 panel. |
| Naming and messaging | 5 | "Cutouts" is memorable but opaque; the frame runs ahead of the evidence. |
| Monetization | 2 | None. |
| Timing | 5 | The census suggests the pattern was 0.7% of one day of launches in December. |

**product-review: 6.5/10**

| Dimension | Score |
|---|---|
| Onboarding | 6 |
| Core experience | 6 |
| Error handling | 7 |
| Information architecture | 6 |
| Visual design | 7 |
| Performance | 8 |
| Accessibility | 7 |
| Feature completeness | 5 |

**Sins detected:**
- A frame larger than the finding.
- A bridge to nowhere for new tokens: no live read on the host, pools frozen.
- No retention loop.

**UX red flags avoided:**
- The static-copy limit is stated on the box.
- Every number has a source line and a date.
- Deep links (`/#c=3&age=all`, `/lookup/?token=`).
- Table alternatives for charts.

## Proposed BUILDLOG entry (not written: this round was read-only)

```
### 2026-12-09 04:40  Judge round 2 (sceptical 5-minute review, live site)
What was done: walked https://cutouts-henna.vercel.app in headless Chrome (landing 1-30 s, three examples with replay
and share image, /share, /wallet, 4 random picks, core 3 and core 1, methods, /lookup, 375 px); external hosts blocked;
checked README, drafts and the site against launchmap.md and mapproof.md.
Result (with numbers): scores 5/8/6/7/7 (round 1: 4/8/5/7/5); round 1 weaknesses: 1 fixed, 1 mostly, 3 partly;
first minute shipped for 775 of 50,000 tokens and 45 of 1,000 random picks; 97 of 100 held-out A tokens sit in the
matched pool's own core; og:image points to http://localhost:3000; core 1 panel sellable $50.58 / 39.0% vs report
$0.69 / 70.3%; placeholders left in submission.md and posts.md.
Decision and why: see research/judge-round-2.md.
Worth keeping for the write-up: wallet 7NNz…a6KL bought about $0.0040 in the first minute of 67 read launches.
```

Decisions at a glance row:

| Date | Chosen | Chosen over | What decided it | What would have reversed it |
|---|---|---|---|---|
| 2026-12-09 | Evidence links checked by href and against the shipped files, with CoinGecko, GeckoTerminal, RPC and Solscan hosts blocked in the browser | Opening each link | The round forbade calling Solana RPC or CoinGecko, and opening GeckoTerminal pages calls CoinGecko's API | A rule allowing explorer pages to be opened |
