# Judge round 1: Token Map (Long Tail, Track 01)

A sceptical judge with 5 minutes. Read: README.md, research/launchmap.md, research/mapproof.md sections 1-3,
web/app/methods/page.tsx, docs/drafts/submission.md. Site: the built `web/out`, served read-only on port 3211
(serve.mjs) and on port 3212 (a plain static server with no `/api/lookup`, to see what a judge gets from a hosted copy).
Only the three example chips were clicked; the static-host checks used two dataset tokens and one address outside the
dataset, all answered locally. External requests from the browser: 0. Screenshots: research/screens/judge-1/.

## Verdict in one line

A careful, honest analysis with one great picture: 379 of 395 first-minute buyers from one wallet pool. A judge can't
try the check, though: there is no hosted link, the live check needs a laptop and two paid keys, and the card never says
what a pool hit means.

## Scores

| # | Criterion | Score | Evidence |
|---|---|---|---|
| 1 | Usefulness for a specific user | **4/10** | Four audiences are named ("researchers, journalists, listing reviewers, and traders"), so no single user is targeted. On a hosted copy, 260 of the 50,000 dataset tokens have first-minute data, and any token outside the dataset returns "Live lookup needs the local server". The pools were frozen on 2 Dec, so nobody has a reason to come back. |
| 2 | CoinGecko data driving the product | **8/10** | Central, not decorative: top_traders and top_holders are the wallet lists that every one of the 3,901,325 links is built from, megafilter is the sample, and pool composition gives sellable vs reported liquidity. The decisive launch evidence comes from the chain, not CoinGecko. |
| 3 | Runs from the README | **5/10** | The commands are clear and versions are pinned. But there's no hosted URL, a run needs a Python venv plus Node 22 and four npm steps, and the live check needs `.env.local` keys. Also, `research/numbers-audit.md` (the output of `npm run verify`) currently reads "Result: FAIL", and the last `readme-test/steps.log` ends with `verify` exit 1 (psutil). |
| 4 | Meaningful Solana use | **7/10** | First-minute buyers are parsed from the chain across the mint, the bonding curve and the migrated pool (61,672 calls per launchmap.md), along with funding traces and an ascending `getTransactionsForAddress` for the live check. It's read-only analytics, which fits Track 01. |
| 5 | Design and demo (first 30 s) | **5/10** | The dark UI, buy-size chart and "Start here" links are good. But the result card is squeezed into a ~400 px column and is ~2,200 px tall, the best visual sits ~1,000 px down while two-thirds of the screen is empty (screens 03, 15), and the chips are labelled "Core 3 launch" before the judge knows what a core is. |

**Track 01 test.** *Original:* mostly yes. Mapping 50,000 tokens by shared top wallets and then checking launches on the
chain goes beyond per-token holder bubbles. *Accurate:* mostly, and unusually careful, but with the mismatches listed
below. *Shareable:* the timeline (a wall of orange pool-wallet dots against 19 scattered blue dots) and core 12's
liquidity gap could be shared. The current headline, "a check for bought crowds", is undercut by the project's own bot
test: all three traces "did not match".

Supporting rubrics (from the skills): roast-my-product weighted total **51/110**; product-review overall **5.6/10**.
Details at the end.

## The 5 biggest weaknesses (most damaging first)

### 1. A judge can't try the product they were promised
- **What a judge thinks:** "It says paste any Solana token. There's no link, and the README wants a venv, a build and
  two API keys. So the demo is three canned examples."
- **Evidence:**
  - README has no deployed URL. The only URL is `http://localhost:3000`.
  - The live check needs `npm run preview` plus RPC and CoinGecko keys, and the README says analyst access ends on
    31 Dec 2026.
  - On a static host (port 3212), a core-1 dataset token says "This token's first minute was not read from the chain
    in the saved sample" (screen 11-static-core1_no_read).
  - The USDC mint returns "Live lookup needs the local server (npm run preview), and this token is not in the dataset's
    saved snapshot" (screen 11-static-outside).
  - In the static shards, 260 of 50,000 tokens carry a first-minute record.
- **Fix:**
  - (a) **Under 1 hour:** deploy `web/out` as a static site, put the URL on line 1 of the README and the submission,
    and say plainly on the card what the hosted copy can answer. Add a "random dataset token with pool wallets" button,
    so a judge's own click lands on a non-canned result. 10,835 dataset tokens have pool wallets in their top lists or
    first minute.
  - (b) **Longer (3-6 h):** host `/api/lookup` as a serverless function, rate-limited, with a cached answer per token.

### 2. The card shows numbers but never says what a pool hit means, and the "bought crowds" frame is ahead of the evidence
- **What a judge thinks:** "379 of 395 are pool wallets. So what? The methods page says the bot test did not match on
  all three traces. And the big 'Bought under $0.01' tile says 12 of 395, which doesn't look unusual."
- **Evidence:**
  - Example card: "Bought under $0.01: 12 of 395", and in the table "Sub-cent buys 3.5%" against core 1's "2.7%". The
    sub-cent tile doesn't separate the two; "Buys under $1: 98.4% vs 11.7%" does, but it sits in a table below.
  - launchmap.md lines 83/87/91: fixed amounts, fresh wallets and never selling all "did not match".
  - The strongest descriptive evidence isn't on the card:
    - the same pool's other launches: core 3 has "median life under 1 d", "0% with a $1+ day in the 7 days before the
      pull" and median quote liquidity $0.26;
    - wallet ages are tightly clustered: "40.9 days ... 37.6 to 43.9 days" (launchmap.md lines 87-88);
    - five core-5 buyers were each funded 0.049995 SOL within 50 seconds on 2026-07-28 (mapproof.md lines 287-291);
    - five core-15 buyers were each funded 0.020000 SOL within 13 s (mapproof.md lines 313-317).
- **Fix (under 1 hour):**
  - Swap the sub-cent tile for "Buys under $1: 98.4% (core 1: 11.7%)".
  - Add one plain-numbers line at the top of the card, for example: "379 of 395 first-minute buyers belong to one wallet
    pool seen on 30 launches; that pool's other tokens: median life under 1 day, median SOL-side liquidity $0.26."
  - Add the age-cluster and same-amount funding facts to the methods bot section and the confirmed-core panel.
  - Reword "a check for bought crowds" (see accuracy flag F).

### 3. The validation doesn't test the product's claim
- **What a judge thinks:** "All three examples are in-sample. The card even admits it ('its own saved trader and holder
  lists are part of that pool's evidence'). The out-of-time test is about any group, and that mostly means core 1."
- **Evidence:**
  - mapproof.md line 781: 13,716 of the 18,627 matched test tokens have core 1 as their best core.
  - There's no held-out test for the 5 confirmed pools and no rate of pool hits on tokens outside confirmed cores.
  - Positive signs exist but aren't used: 680 test tokens (created after 2 Nov) matched core 5 (mapproof.md line 788),
    so pools persist.
  - Of 50,000 dataset tokens, 8,613 have pool wallets among top traders (count from the static lookup shards).
- **Fix (1-3 h, longer than an hour):**
  - From `data/derived/oot/test_tokens.parquet` and the pool CSV, count test-period tokens with 5+ pool wallets in their
    top lists. Compare their $1+ days and quote liquidity with tokens of the same wallet-count band.
  - Replace one example chip with a held-out token, created after 2 Nov, whose wallets were not used to build the pool.

### 4. Number-formatting bugs in the core panel undermine every number on the site
- **What a judge thinks:** "'share with a $1+ day in the 30 days before the pull: $0.97'? A share in dollars? If this is
  wrong, what else is?"
- **Evidence:** Core 1 panel (start-here link 3, screen 08):
  - "share with a $1+ day in the 30 days before the pull $0.97"
  - "share with no $1+ day $0.01"
  - "median active days 1usd $7.00"
  - "share quote liquidity lt 100usd $0.39"
  - "share recent trades under 1usd $0.38"

  Core 3 has the same problem: "share with a $1+ day in the 30 days before the pull <$0.01", "median active days 1usd
  $1.00".

  Raw field names are shown: "main v1 core", "dev lookup full no", "top20 wallet inside share", "token info coverage".
  A top-token name renders as "Trump Media &amp; Technology Group Corp."

  The static card prints "41 of 50 top traders and no holders list are pool wallets."

  The site's RPC count (61,696) appears in no report (see accuracy flag C).
- **Fix (under 1 hour):**
  - Format by key: `share_*` as %, `*days*` as plain numbers.
  - Put un-labelled raw fields behind an "All fields" fold.
  - Decode HTML entities.
  - Fix the empty-holders sentence.
  - Rerun `npm run verify` until numbers-audit.md says ok.

### 5. The first 30 seconds bury the two most shareable things
- **What a judge thinks:** "Core, sub-core, hub group, family, linking wallets, pool wallets, launch badge... I'm
  scrolling a 400 px column. Where's the punchline?"
- **Evidence:**
  - The card's slot is 2,201 px tall in the left column (screens 03 and 15).
  - The timeline that makes the case is ~1,000 px down.
  - Example tokens show no name, because `token_info.name` is null for all three.
  - The Core 5 chip's hover text leaks a build note: "no read token in core 12; another confirmed core instead".
  - Core 12 is pitched only as "borrowed names". Its data (web/out/data/cores.json) shows median reported reserve
    $114,299,012 against median SOL/USDC/USDT-side liquidity $10.40, median lifetime volume $6,147,145, and 92.9% of its
    493 tokens under $100 of sellable liquidity. That is the sellable-vs-reported liquidity story the check is built to
    tell, and it's the most shareable number on the site.
- **Fix (under 1 hour):**
  - When a result is shown, let the card span the intro width, or move the chart below it.
  - Put the summary line and the timeline first.
  - Label chips by what they show, for example "379 of 395 first buyers from one pool", "a typical launch".
  - Rewrite the core 12 start-here line around reported vs sellable liquidity.
  - Show the token's name, or say "no name on record".

## Accuracy check

Wording on the built site is clean. A text search of `out/index.html`, `out/lookup/index.html` and
`out/methods/index.html` found no "operator", "scam", "wash trading", "safe", "unsafe", "avoid" or "was/were bought".
"Holder and buy counts can be bought." appears only on methods. The flags below are in the docs, plus one site display
bug.

| # | Where | Quote | What the reports say | Problem |
|---|---|---|---|---|
| A | README.md lines 14-15 | "Where a core's first-minute buyers keep returning across its launches with sub-cent buys, the core gets the badge" | launchmap.md line 11: badge = "at least 25% ... appear on 2 or more of its read tokens and the median first-minute buy is under $1". Confirmed cores' sub-cent shares: 5.9%, 5.5%, 2.0%, 7.2%, 3.1%. Not-confirmed cores 16 and 18 have 53.4% and 56.8%. | **Wrong rule.** It should say "with buys under $1 (median $0.063 pooled)". |
| B | README lines 7-10; landing and card emphasis | "how many of its first-minute buyers bought under one cent" as a lead measure | Card: example 3.5% vs core 1 2.7%. launchmap.md: 72.5% of confirmed-core buys are under 0.001 SOL, but the median buy is $0.063, not sub-cent. | Misleading emphasis. The measure that separates them is "buys under $1". |
| C | submission.md line 31; methods page | "(60,947 RPC calls)"; site: "using 61,696 calls" | launchmap.md line 5: "61,672 calls". numbers-audit.md line 71: rpc_calls 61,696, source "NOT FOUND", FAIL. | Three numbers for one quantity, and the site's number isn't in any report. |
| D | submission.md line 19 | "Download the wallet pools (5,328 wallets)" | launchmap.md line 73: "5,328 [rows, one per wallet and core]; distinct wallets: 5,139" | Overstates. It should say 5,139 wallets (5,328 rows). |
| E | submission.md lines 7-8; video-script.md line 5 | "Holder and buy counts can be bought; ..." / voice-over "Holder and buy counts can be bought." | Rule: that sentence only on landing and methods | **Rule breach** in the submission draft and the video voice-over. |
| F | README.md line 7; posts.md line 20 | "a check for bought crowds" | launchmap.md lines 83, 87, 91: all three bot traces "did not match" | Not about a specific token, so not a strict breach. But the headline asserts what the project's own pre-set test didn't find. Suggest "a check for crowds drawn from known wallet pools". |
| G | submission.md lines 39-41 | "matched tokens did not end worse" | mapproof.md lines 1051-1055: +1.39 days and +15.3 pp late trading, but −$31,851 first-24h and −$82,690 lifetime volume. Line 781: 13,716 of 18,627 matched to core 1. | Only the favourable half is quoted (methods gives both), and it's about any group, not confirmed pools. |
| H | README.md lines 125-126 | "(the live lookup has no such limit)" | analysis/lookup.py `MAX_TXS = 1000`; lookup page: "A first minute with more than 1,000 successful transactions is not read." | Reads as "no limit". It should name the 1,000 first-minute cap. |
| I | README.md line 76 vs submission.md lines 25-26 | README: trades "covers only the last 24 hours, so launch wallets come from the chain instead"; submission: trades "serves the first minute of tokens under 24 hours old in the live check" | lookup.py line 736 uses `/pools/{pool}/trades` in the live check | The README understates CoinGecko use, and the two documents disagree. |
| J | Landing lede (Intro.tsx) | "wallet pools: wallets seen together across many token launches" | launchmap.md table: launches seen 30, 10, 10, 3, 6 | "many" is generous for core 39 (3) and core 56 (6). |
| K | Core panels (site) | "share with a $1+ day in the 30 days before the pull $0.97" | cores.json: share 0.97 | A display bug that misstates the unit (weakness 4). |

## Strengths (for balance)

1. **Method discipline that's rare at a hackathon:**
   - bot rules fixed before the numbers;
   - a shuffle baseline (251 pairs vs 20.2 by chance);
   - cutoff stability (ARI 0.8848 / 0.8734);
   - an out-of-time test that reports a null result;
   - a numbers audit script.
2. **The launch timeline:** "434 first-minute buys by 395 wallets" (orange) against "19 buys by 15 wallets" is
   readable in two seconds.
3. **Honest copy and solid basics:**
   - sample skew stated in the meta description and sidebar;
   - "describes what was observed, not who controls a wallet";
   - clear error states ("This is not a Solana address: base58, 32 to 44 characters.");
   - deep links (`#c=3`, `/lookup?token=`);
   - "Show as a table" for the chart;
   - no horizontal scroll at 375 px (screens 18-20);
   - map ready in about 1.1 s locally.

## Supporting rubrics

**roast-my-product (10 dimensions, value proposition counts double): 51/110**

| Dimension | Score | Reason |
|---|---|---|
| Value proposition (×2) | 5 | Clear sentence, but "pool wallets" needs a definition and a "so what". |
| Crypto necessity | 8 | The product is public-chain data. |
| Target user clarity | 3 | Four personas, no named user. |
| First-time experience | 5 | Examples work instantly, but the jargon is heavy and the card is cramped. |
| Core loop | 2 | One-off lookups on frozen data. |
| Moat | 4 | The pipeline effort is real, but the endpoints are public. |
| Technical execution | 7 | Careful pipeline and audits, minus the formatting bugs. |
| Naming and messaging | 4 | "Token Map" is generic, and the headline contradicts the bot test. |
| Monetization | 2 | None, and the key expires 31 Dec. |
| Timing | 6 | Launch farming on Solana is current. |

**product-review (8 dimensions): 5.6/10**

| Dimension | Score |
|---|---|
| Onboarding | 5 |
| Core experience | 5 |
| Error handling | 7 |
| Information architecture | 5 |
| Visual design | 6 |
| Performance | 7 |
| Accessibility | 6 |
| Feature completeness | 4 |

**Sins detected:**
- Complexity worship: seven group terms before the first result.
- Bridge to nowhere: no hosted path, no distribution.
- No retention loop.

**UX red flags avoided:**
- Addresses are validated.
- Loading states explain themselves ("Reading the first minute from the Solana chain… N s").
- Deep links work.
- Snapshot dates are printed on every card section.

**Test note:** headless Chrome (swiftshader) lost its renderer three times when the map page was reloaded in the same
tab. That's likely the software WebGL, not the site, but it's worth one manual reload test on a real laptop.

## Proposed BUILDLOG entry (not written: this round was read-only)

```
### 2026-12-09 02:40  Judge round 1 (sceptical 5-minute review)
What was done: read README, launchmap, mapproof 1-3, methods, submission draft; walked web/out in headless Chrome
(examples, core 3, core 1, lookup, methods, 375 px); static-host path checked on a server with no /api/lookup.
Result (with numbers): scores 4/8/5/7/5; 11 accuracy flags (A-K); first-minute data for 260 of 50,000 tokens on a
static host; core panels format shares as dollars.
Decision and why: see research/judge-round-1.md.
Worth keeping for the write-up: core 12, median reported reserve $114,299,012 vs median SOL/USDC/USDT-side
liquidity $10.40.
```

Decisions at a glance row:

| Date | Chosen | Chosen over | What decided it | What would have reversed it |
|---|---|---|---|---|
| 2026-12-09 | Static-host lookups tested on a plain static server with no /api/lookup | Testing them on serve.mjs | On serve.mjs, a non-example token would have triggered live RPC and CoinGecko calls, which this round forbids | A serve.mjs flag that turns the live route off |
