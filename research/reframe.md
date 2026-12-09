# Reframe round (9 Dec 2026)

Four items from the owner, before any UI work, in this order. Numbers only. Decisions are logged in BUILDLOG.md
(rows dated 2026-12-09 under "Reframe").

## 1. Framing

Copy (site: landing headline and subline, lookup label; README; drafts):
- Headline: "The first-minute crowd is the same crowd."
- Subline: "One wallet bought $0.0047 in the first minute of 67 launches. See who bought a token's first minute, and
  where they have shown up before."
- Lookup label: "Has this crowd been here before?"
- Recurring wallets are called "regulars" in user-facing copy (internal fields and the file wallet_pools.csv keep
  their names).
- Site description (metadata, default share image): "See who bought a token's first minute, and where they have shown
  up before."

Check of the subline figure (research/launchmap.md line 77; facts regular_top_launches, regular_top_median_buy): the
regular seen on the most read launches bought in the first minute of 67 launches, median first-minute buy $0.0047
(not $0.004; the subline uses $0.0047). Over all first-minute buyers including hub wallets, which are not regulars, the
most launches is 356, median $0.0010; that wallet appears on 7,223 tokens in the saved lists, so the map treats it as
a hub.

Removed: "a check for bought crowds" (README, landing, drafts), "Holder and buy counts can be bought." (methods page),
"the map is the evidence" (landing, methods, lookup page, README). Search of the site source, README files, drafts and
share-image code for "bought crowd", "hired", "fake", "can be bought": 0 occurrences. The methods page keeps the
bot-check and census sections unchanged and adds one paragraph: the groups are defined by shared wallets, so some
recurrence within a group is built in; the first-minute read came from the chain separately.

## 2. Accuracy bugs

(a) Core 1 panel against the report: 17 figures checked. Two differed and were fixed:
- median first-minute buyers showed "8"; launchmap.md line 17 says 8.0;
- core 75 shuffled average showed 18.3; mapproof.md line 557 says 18.2 (the site rounded exact halves up; a new
  report-style rounding in web/lib/format.ts matched Python on 80,060 test cases).
Core 3: 17 figures checked against launchmap.md lines 18 and 109; two fixed: the share with sellable liquidity under
$100 showed ">99.9%" (now 99.9%), and the median reported reserve appeared twice, once as "$0" (now $0.0000015, once;
web/scripts/build_data.py had rounded medians under $1 to four decimals).

(b) Share-image URL: a production build now stops when SITE_URL is not set (on Vercel it falls back to the production
domain; a localhost URL is allowed with a warning). Every page's share image points at https://cutouts-henna.vercel.app.

(c) Placeholders in docs/drafts: none left in the 4 files (verify check 7).

(d) npm run verify now also renders the main pages in headless Chrome (web/scripts/verify-pages.mjs, local requests
only) and checks every number drawn there against facts, rules, dates or data files:

| page | numbers | from facts | from rules | dates | from data files | derived | failing |
|---|---|---|---|---|---|---|---|
| landing | 308 | 28 | 40 | 6 | 236 | 3 | 0 |
| lookup example 1 | 90 | 13 | 17 | 10 | 52 | 6 | 0 |
| lookup example 2 | 27 | 8 | 10 | 9 | 6 | 2 | 0 |
| lookup example 3 | 74 | 9 | 17 | 8 | 39 | 9 | 0 |
| core 1 panel | 387 | 30 | 50 | 12 | 291 | 15 | 0 |
| core 3 panel | 342 | 30 | 47 | 13 | 261 | 3 | 0 |
| methods | 90 | 65 | 25 | 7 | 0 | 0 | 0 |
| wallet | 48 | 7 | 10 | 4 | 28 | 0 | 0 |

Launch figures tagged on the rendered pages against launchmap.md: 74 of 74. New checks: share-image URLs, draft
placeholders, the random list (712 of 712). Result: verify PASS.

## 3. Make it tryable

### Hosted live lookup (prepared, not deployed; no keys set)
Files: web/api/lookup.js and web/api/_lib/ (Vercel Node function, plain JavaScript), web/scripts/assemble-deploy.mjs
(deploy folder with the static site, the function and data/hosted/ tables), web/scripts/test-hosted-lookup.mjs (local
harness), docs/hosted-lookup.md (the owner's steps). Owner steps: docs/hosted-lookup.md, sections 1 to 6.
- Keys only from environment variables (SOLANA_RPC_URL, COINGECKO_API_KEY); 503 "not configured" when one is missing;
  never logged.
- 24-hour cache per token: Cache-Control s-maxage=86400 on complete answers; any other query form redirects (308) to
  the one canonical URL per token; results also kept 24 hours in Upstash Redis when configured (else in memory).
- Rate limit per visitor: 5 live lookups per 10 minutes per IP. Daily caps: DAILY_RPC_CAP (default 5,000 RPC calls per
  UTC day, each call reserved before it is sent) and DAILY_CG_CAP (default 1,000); when a cap is reached, tokens outside
  the dataset get 429 with "The live lookup has reached today's limit; tokens in the dataset are still answered from
  the snapshot." and dataset tokens still get the snapshot answer.
- Shared limits need an Upstash store (free, Vercel Marketplace); without one the limits are per instance and the
  answer header says so.
- Port check of the chain-reading rules against the Python ones on saved data: 0 mismatches over 19,940 transactions,
  the creator rule on 125 tokens, 8,013 rounded sizes. Local harness: 37 of 37 checks, 6 live lookups (27 RPC calls,
  6 CoinGecko calls). Not yet run on Vercel itself (step 6 of the doc checks it there).
- Site change needed when it goes live: one line in web/components/lookup/LookupBox.tsx (the "through the local
  server" wording).

### Site parts
- Random button: picks only from the 712 tokens with a saved first minute and first-minute buys (it already did;
  verify check 8 now guards it).
- Pool-free summary on every card, including tokens in no core and live reads: first-minute buyers and share of buys
  under $1, placed against the 120 core 1 launches read from the chain (102 of them with first-minute buys). Core 1
  launches: buyers median 8.0, middle half 2.0 to 26.5; share of buys under $1 median 7.9%, middle half 0% to 24.4%
  (web/public/data/core1_launches.json, from analysis/lookup_index.py --core1-only).
- Map: opens on all ages (30-day view as a toggle); the nine confirmed cores are outlined and labelled, with a legend
  line "launch pattern confirmed (9 cores)".

## 4. Before and after the fee

Script: analysis/n15_fee.py; output data/derived/fee.json; raw data data/raw/rpc/fee/.

How each sample was drawn (the same in both periods):
- Periods (UTC days, inclusive): before 20 to 30 Nov 2026 (11 days), after 6 to 8 Dec 2026 (3 days).
- One-minute windows drawn at random, uniformly over the period, without repeats (seeded per group); every token
  creation in a drawn minute goes into a pool; minutes are drawn until the pool holds at least 3 times the group's
  count and at least 100 minutes were drawn (at most 1,500); the group is a simple random sample from the pool. Every
  launch in a period has the same chance of selection; the drawn minutes are the clusters for the 95% ranges. A first
  run that took every creation of each drawn minute was replaced: its 300 Pump.fun launches before the fee came from
  9 minutes.
- Pump.fun creations: the transactions of Pump.fun's mint-authority account (TSLvdd1pWpHVjahSpsvCXUbgwsL3JAcvokwaKt1eokM),
  which appears only in Pump.fun creations (in a probe, every transaction of that account initialised a mint through
  the Pump.fun program).
- Other launchpad: all transactions of the launchpad program in the drawn minute, keeping those that initialise a mint
  through it. Chosen between Meteora DBC and Raydium LaunchLab by creations in 20 random minutes per period.
- First minute: read with the token check's reader (analysis/lookup.py chain_first_minute) for every token: ascending
  order on the mint, the 60 seconds after the first transaction, creator excluded, the project's buyer and size rules.
  No 2,000-transaction skip (it would drop more of the older, longer-lived launches). A launch whose first minute holds
  more than 1,000 successful transactions is counted as "too large" and left out of the shares.
- Why not CoinGecko's pool listing: it drops pools with no recent trades, and the before-period launches have had 9 to
  19 days to drop out against 1 to 3 days for the after period.

Results (data/derived/fee.json):

Other launchpad: Meteora DBC, with 101 creations in 40 random minutes against 14 for Raydium LaunchLab in 40.

| group | sampled | first minute read | too large (over 1,000 successful first-minute transactions) | minutes drawn of minutes in period | creations per drawn minute | launches with 20+ first-minute buys under $0.01 (95% range) | launches with 20+ first-minute buys under $1 (95% range) | median first-minute buys |
|---|---|---|---|---|---|---|---|---|
| Pump.fun, 20-30 Nov | 300 | 290 | 10 | 100 of 15,840 | 28.06 | 0.3% (0.0% to 1.2%) | 2.8% (1.2% to 4.9%) | 3 |
| Pump.fun, 6-8 Dec | 300 | 291 | 9 | 100 of 4,320 | 29.93 | 0.0% (0.0% to 0.0%) | 3.1% (1.1% to 5.4%) | 2 |
| Meteora DBC, 20-30 Nov | 150 | 150 | 0 | 172 of 15,840 | 2.62 | 9.3% (5.2% to 14.2%) | 14.7% (9.2% to 20.7%) | 0 |
| Meteora DBC, 6-8 Dec | 150 | 150 | 0 | 176 of 4,320 | 2.59 | 12.7% (7.4% to 17.9%) | 20.0% (13.9% to 26.0%) | 4 |

Shares are of launches whose first minute was read; too-large launches are left out of them. 95% ranges: 2,000
resamples of the drawn minutes that contributed launches (cluster bootstrap, seed 15).

RPC calls: sampling 1,728 (data/derived/rpc_calls_fee.json, including the replaced first run); first-minute reads in the token
check's ledger (data/derived/rpc_calls_lookup.json), 6,232 in that ledger after the run (it also holds earlier lookups and tests).
Budget: 120,000.

How the two periods differ in sampling:
- Length: 11 days (15,840 minutes) before, 3 days (4,320 minutes) after; the same number of minutes was drawn for
  Pump.fun (100 each), so a larger share of the after-period minutes was drawn.
- SOL/USD for buy sizes: the before-period launches used the saved hourly CoinGecko series (fetched 5 Dec, ending
  6 Dec); the after-period launches used hourly CoinGecko prices fetched during this run. Both are hourly CoinGecko
  prices.
- Age at the read: 9 to 19 days before, 1 to 3 days after. The first minute is read from the chain, which does not
  change with age; the reader has no history-size skip.
- Everything else (creation markers, minute draws, pool-then-sample rule, reader, buyer rules, measures) is the same.

## 5. Who funds the pools

Script: analysis/n16_funding.py; output data/derived/funding.json; raw data data/raw/rpc/funding/.

How it was done: for each of the nine confirmed cores, 50 of its regulars at random (seed 16); baseline, 50 random
first-minute buyers of core 1's read launches. Funder = sender of the wallet's first incoming SOL (a parsed system
transfer into the wallet, else the account with the largest lamport decrease when the wallet's lamports rose), searched
in the wallet's first 25 transactions (one ascending-order call per wallet). Known exchange or hub wallet: a hub of the
map or an address with a CoinGecko label in the saved trader and holder lists. Creators of a core: corrected creators of
its read tokens plus developer addresses in saved token info. Creator check: a funder that is a creator; a sampled
wallet, or a funder, whose first 25 transactions include SOL sent by a creator.

Results (data/derived/funding.json; RPC calls 913 in data/derived/rpc_calls_funding.json, budget 60,000; read errors 0):

| group | sampled | funder found | no SOL in first 25 txs | distinct funders | top 3 funders cover | known exchange or hub funders (wallets they funded) | without those: wallets, distinct funders, top 3 cover | creators of the group's tokens | funders that are creators | sampled wallets with SOL from a creator (first 25 txs) | funders with SOL from a creator (first 25 txs) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| core 3 | 50 | 49 | 1 | 42 | 20.4% | 1 (8) | 41, 41, 7.3% | 87 | 0 | 0 | 0 |
| core 5 | 50 | 50 | 0 | 39 | 28.0% | 3 (14) | 36, 36, 8.3% | 73 | 0 | 0 | 0 |
| core 9 | 50 | 50 | 0 | 50 | 6.0% | 1 (1) | 49, 49, 6.1% | 492 | 0 | 0 | 0 |
| core 15 | 50 | 50 | 0 | 46 | 14.0% | 0 (0) | 50, 46, 14.0% | 390 | 0 | 0 | 0 |
| core 16 | 50 | 50 | 0 | 7 | 92.0% | 1 (1) | 49, 6, 93.9% | 242 | 0 | 0 | 1 |
| core 17 | 50 | 50 | 0 | 4 | 98.0% | 0 (0) | 50, 4, 98.0% | 262 | 0 | 0 | 1 |
| core 22 | 50 | 48 | 2 | 7 | 79.2% | 0 (0) | 48, 7, 79.2% | 293 | 1 | 23 | 0 |
| core 39 | 50 | 50 | 0 | 50 | 6.0% | 0 (0) | 50, 50, 6.0% | 25 | 0 | 0 | 1 |
| core 56 | 50 | 50 | 0 | 50 | 6.0% | 0 (0) | 50, 50, 6.0% | 22 | 0 | 0 | 1 |
| core 1 baseline (first-minute buyers) | 50 | 49 | 1 | 44 | 12.2% | 4 (6) | 43, 40, 14.0% | 304 | 0 | 0 | 0 |

Shares of the top three funders are of the wallets with a funder found. The first run stopped itself after repeated
rate-limit answers while the fee study ran at the same time; the rerun resumed from the saved reads (data/raw/rpc/funding/).
The site's wording was not changed on the basis of these results.

## 6. Useful for every token

Data (analysis/n17_profiles.py; report research/profiles.md; no API or RPC calls):
- Per token (data/derived/token_flags.parquet, all 50,000): core and core size, sub-core, family, reported liquidity
  (the listing pool's reserve in USD at the pull) next to sellable liquidity (SOL, USDC or USDT side; $0 when none),
  stale 24-hour volume flag (saved 24h volume above zero, no volume in the 1 Dec daily candle), borrowed-name flag and
  the coin it matches.
- Checks: stale flag on 19,196 tokens and borrowed-name flag on 4,297, equal to research/mapfix.md. Sellable side found
  for 41,731 tokens; 8,269 count as $0 (research/mapfix.md part B gives 8,268 without such a side; one token has no
  liquidity record at all).
- Per core (data/derived/core_profiles.parquet, 136 cores): token count, creation-date range, median sellable
  liquidity, share with sellable under $100, share with stale 24h volume, borrowed-name share, family, and the launch
  figures for the 39 cores with tokens read from the chain (775 tokens).
- Downloads (data/derived/downloads/): groups_per_token.csv (50,000 rows) with notes; the regulars file
  wallet_pools.csv with its data dictionary.

Site side:
- Every check card now opens with a "Snapshot record" row (web/components/lookup/RecordStrip.tsx):
  - the group with its size and a link to the core's profile;
  - reported liquidity next to the sellable side;
  - the stale 24-hour volume flag with the saved figure;
  - the borrowed-name flag with the coin it matches.

  It reads web/public/data/lookup_static/ (core sizes in each file's meta; per token "sv" for the stale flag and "v"
  for the saved 24h volume, from token_flags.parquet and tokens.parquet via analysis/lookup_index.py). So it works for
  all 50,000 tokens, whether the answer came from the snapshot, the local server or the hosted route. Reported against
  sellable liquidity is shown for 49,975 tokens; 25 have no reported figure in either source. Tokens outside the
  dataset show "Not in the dataset", with the live liquidity and name check.
- Profile pages: /core/<id>/ for all 136 cores, and a /core/ index table. Each shows token count, creation dates,
  median sellable liquidity, share under $100 sellable, stale 24h volume share, borrowed-name share and the launch
  badge. For the 39 cores with tokens read from the chain it also shows the first-minute figures with coverage ("read
  for 30 of its 1,689 tokens"); the other 97 say no token was read and that the launch pattern is not checked.
- Downloads page /data/: groups_per_token.csv with its notes, and wallet_pools.csv with its dictionary, each with how
  it was made and its limits.
- npm run verify, new check 9:
  - every profile page and its index row against research/profiles.md (136 of 136);
  - the four served download files byte-identical to data/derived;
  - the card's record fields against token_flags.parquet: 50,000 tokens, 19,196 flagged stale, core sizes for 136
    cores, 0 mismatches.

  Result: verify PASS (facts 0, data files 0, launch rows 0, page numbers 0, rendered pages 0, share images 0, drafts 0,
  random list 0, profiles 0 failing).
