# Night report: 8-9 Dec 2026

Run from 00:59 to about 04:40 Tbilisi time (PC clock). Checklist with per-task results: research/NIGHT.md. Every
decision is a row dated 2026-12-09 in BUILDLOG.md "Decisions at a glance"; the entries of the night are the
2026-12-09 entries at the end of its log.

**Live site:** https://cutouts-henna.vercel.app (static; Vercel team mercato, project cutouts)
**Repository:** https://github.com/kotebibo/cutouts (private; every commit pushed)
**Project name:** Cutouts (renamed from Token Map at the owner's request)

## What was finished

| Task | Result |
|---|---|
| 1 Chain read | 20 largest cores (not core 1) with 30 tokens each and core 1 with 120, read from the Solana chain: 775 tokens in 39 cores, 1,343 candidates skipped for over 2,000 transactions (counted per core) |
| 2 Launch findings on the site | badge per core ("launch pattern confirmed" / "not confirmed" / "not checked") with the numbers behind it and core 1 beside them: 9 confirmed (cores 3, 5, 9, 15, 16, 17, 22, 39, 56), 30 not confirmed, 97 not checked |
| 3 Families | 5 families (Louvain on the graph of core pairs; plain connected groups chained 60 cores into one); colour by family; family on each core page |
| 4 / B Live check | probe: 10 of 10 tokens answered under 10 s with an ascending-order RPC method; built: CLI, local server route, /lookup page; card with first-minute buyers, sub-cent buys, pool wallets and their pool, top-list pool wallets, name check, sellable liquidity, last $1+ day, launch timeline beside a typical core 1 launch; dataset tokens answered statically on the deployed site |
| 5 / C Landing | check box with three named examples first, then the chart (first-minute buy sizes, confirmed cores against core 1), then the map; start-here links; "Past patterns, not a prediction or a recommendation." |
| 6 Methods page | plain-words page linked from every page, with the required 84% sentence and its clarifying line, the bot check verdicts, the held-out check, the census, liquidity |
| 7 Numbers audit | `npm run verify`: every number in the site's text recomputed from data/derived and found on its report line; site data rebuilt and compared; launch rows checked; PASS at the final build |
| 8 README | setup, .env.example, one command for site data, CoinGecko endpoint table, Solana section, method, limits; clean clone test caught 2 bugs (missing psutil; a fixed D:\gecko path that made clones read the original's data), both fixed |
| 9 Quality loop | 3 rounds (round 3 found nothing above minor); lint added; map shown in 638 ms (was 2,291 ms); research/qa-round-1..3.md |
| 10 Judge review | round 1 (research/judge-round-1.md): scores 4/8/5/7/5, fixes applied; round 2 on the deployed site (research/judge-round-2.md): 5/8/6/7/7, fixes applied |
| 11 Drafts | docs/drafts/: submission text, 3-minute video script, four posts, note to CoinGecko about the stale 24h volume field; every number from the registry that passes verify |
| 12 Fee comparison | cut: no batch of tokens launched 27 Nov to 2 Dec exists |
| A Wallet pools | linking wallets of the 9 confirmed cores: 10,718 rows, 10,450 distinct wallets, 7,386 seen buying at launch; wallet_pools.csv and its data dictionary on the site |
| D Bot traces | none of the three matched (fixed tiny amounts, fresh wallets, never selling); stated on the methods page |
| E Census | probe 44 of 50 (88.0%) passed; 3,000 new pools, 2,682 with the first minute recovered, 19 with 20+ sub-cent first-minute buys, 0 of them with 5+ buyers from a known pool |
| F Framing | drafts, README and judge review written around "a check for bought crowds, with the map as its evidence" |
| X1-X4 Extras | wallet history line and wallet page; evidence links for every number on the card; replay of the first 60 seconds; share image 1200x675 with copy and download, og images |

Key results (research/launchmap.md): out of sample, on tokens never read before, those with 5 or more pool wallets in
their top lists had a median of 103.0 pool wallets among 124.0 first-minute buyers (97.0% had 5 or more), against 0.0
(0.0%) for tokens created at the same time without pool wallets in their lists. 97 of the 100 tokens in the first group
belong to the core whose pool they matched, so this shows that pool wallets in top lists go with pool wallets at
launch, not that the pools predict other groups' tokens. None of the bot traces matched. In the one-day census, none
of the 19 new launches with 20 or more sub-cent first-minute buys had 5 or more buyers from a known pool.

## What failed or changed course, and why

- **First-minute source of the live check:** the brief said CoinGecko trades first for tokens under 24 hours; the
  check reads the chain first, because CoinGecko's trades counted same-transaction buy-and-sell round trips as buys
  (38 buys by 3 buyers against 5 buys by 2 on the chain for one token). Listed under Needs Kote.
- **Creator rule bug:** the saved creator was another wallet in 250 of 777 reads (same-second transactions ordered by
  signature text). Fixed with the mint's initializing transaction; the night's numbers use the fix. The proof round's
  report (research/mapproof.md) was not rewritten.
- **Chain read restarts:** twice at 02:15: once to fetch first-minute transactions in batches of 100 (same
  transactions, about 3 times faster), once to keep each core's skip count on replay.
- **Families:** the brief's pairs chain into one 60-core group, so families are Louvain communities of the pair graph.
- **Reproducibility:** the clean-clone test failed until a missing package and a fixed path were fixed.
- **Second deploy upload stalled** and was redone as a compressed archive.
- **PC clock:** jumps forward after Windows Time syncs (Kernel-General events); the keep-awake helper now times itself
  with a stopwatch.

## Decisions made tonight

All are rows dated 2026-12-09 in BUILDLOG.md "Decisions at a glance" (choice, what it beat, what decided it, what
would reverse it). In short: "buy" allowed only for on-chain purchases; what git tracks; adaptive RPC rate and
separate ledgers; night sample order; families by Louvain; buyer overlap over the smaller pool with 3+ wallets; the
wallet-pool definition; 5+ wallets for "seen on a launch"; "seen buying at launch" over any read token; bot rules
fixed before the numbers; ever-sold from top-trader records; live check method and chain-first order; lookup in the
local server; creator rule; batched reads; repository-relative paths; project name; private GitHub repository with
push on every commit; landing, chart, family colour, link and manifest choices; compression and lint; static-host
wording; held-out check; census on the methods page; static deploy.

## Needs Kote

- **Final deploy is stuck in Vercel.** The live site (https://cutouts-henna.vercel.app) serves the 04:00 build: every
  task, the extras and the round-1 fixes, but not the round-2 fixes, and its link previews point to localhost. Every
  deploy after it (production and a preview test) was created and then never started building (status UNKNOWN, no
  builds), while vercel-status.com showed all systems operational. Please look at the project in the Vercel dashboard
  (team mercato, project cutouts); deployment cutouts-k84qlwheb is the queued final one. To redeploy by hand:
  `cd D:\gecko	mp\cutouts` then `vercel deploy --prod --yes --scope mercato2` (that folder holds the final build,
  the same as web/out, built with SITE_URL=https://cutouts-henna.vercel.app).

- **Make the repository public** for the judges (it is private):
  `gh repo edit kotebibo/cutouts --visibility public --accept-visibility-change-consequences`.
- **Live check online:** the deployed site answers the 50,000 dataset tokens and the three examples from the
  snapshot; live chain reads for other tokens run only on the local server (`npm run preview`). Putting
  SOLANA_RPC_URL and COINGECKO_API_KEY on a host is your decision.
- **First-minute source order** (see above): say if CoinGecko trades should come first for tokens under 24 hours.
- **Framing against the bot check:** the product is "a check for bought crowds", but none of the three holder- and
  buy-bot traces matched, and no known pool appeared in a day of new launches. The site states both; you may want to
  adjust the headline.
- **CoinGecko access ends 31 Dec:** the live check then falls back to the snapshot (noted in the README).

## Open weaknesses

From judge round 2 (research/judge-round-2.md), still open after its fixes, most damaging first:

1. **New launches:** the hosted site has no live read, and the one-day census found the known pools in 0 of the 19
   new launches it could test; the check says little about a token launched today. Longer fix (3-6 h): a pool-free
   signal from the token's own first minute, plus a hosted, rate-limited lookup (needs keys on a host).
2. **The out-of-sample check is not independent:** 97 of the 100 group-A tokens belong to the core whose pool they
   matched (now stated on the site). Longer fix (2-4 h): rebuild the pools from tokens created before 2 Nov and test
   newer tokens from other cores.
3. **The numbers audit skips numbers drawn in the browser** (core panels, chart labels): only page text, facts and data
   files are checked. Fix (1-2 h): render the main states in headless Chrome and check their numbers too.
4. **The default 30-day map view shows 0 tokens for cores 3, 5, 15, 16 and 17** (confirmed cores of older launches);
   kept because the owner asked for the 30-day default; links to a core switch to all ages.
5. **Headline against the evidence:** "a check for bought crowds" while none of the bot traces matched (see Needs Kote).

Minor: random-token cards are titled "Token in the dataset" although masked names exist; core 3's reserve median shows
"$0" after rounding; one long token name makes the wallet table scroll sideways; on phones the example summary sits
below the fold; research/mapproof.md (proof round) still carries creator-sell figures from the old creator rule.

## Calls used

| | tonight | ledger totals | budget |
|---|---|---|---|
| Solana RPC | 28,018 | 80,035 (rpc_calls 73,129; probe 959; bots 1,834; creator 2,928; lookup 1,185) | 500,000 in all |
| CoinGecko | 3,167 (census 3,151; lookup 16) | | 20,000 |

HTTP 429 responses: 47 in the main ledger (41 of them from the proof round), 11 in the probe ledger.

## Screenshots

research/screens/: round-0 (first builds), round-1, round-2, round-3 (quality loop), judge-1, judge-fixes, extras,
judge-2 (deployed site).
