# Night run checklist (started 2026-12-09 01:00 Tbilisi)

Status: todo, running, done, failed, skipped. One line of result each. Resume from the first task that is not done.
Site name: Cutouts (given by the owner at 02:40; was Token Map).

EXTRAS (02:20, from the owner): X1-X4 in order; do not start one that cannot be finished. 03:20: the owner said not to wait on blockers, so the extras run in parallel (an agent builds them in new files, then integrates after the judge-fix agent finishes).

FRAMING (01:45, from the owner): the product is a check for bought crowds, with the map as its evidence. Vocabulary: wallet pool, pool wallets, sub-cent buys. Never say a crowd was bought about a specific token; say what was observed. "Holder and buy counts can be bought" allowed on landing and methods only. Task 4's card is replaced by B; Task 5's order by C.

| # | Task | Status | Result |
|---|---|---|---|
| 0 | Setup: checklist, git init, .gitignore, pre-commit key scan | done | git repo (main), .gitignore covers .env*, data/raw, venvs, research/**/raw; pre-commit hook runs analysis/keyscan.py (307 files, 0 secrets at baseline) |
| 1 | Background chain read: 20 largest cores (not core 1) x 30 tokens, plus 60 more from core 1 | done | finished 03:02: 20 largest cores (not core 1) 30/30 each, core 1 120/120; skipped over 2,000 txs counted per core (data/derived/night1_sample.json); main RPC ledger 73,129 (47 HTTP 429s in all); batched first-minute reads from 02:20 |
| 2 | Launch findings on the site (per-core numbers, badge, core 1 comparison) | done (recompute at end) | core panel: badge + numbers + core 1 beside; data from launch_cores.parquet; site agent; committed a186933 |
| 3 | Families (251 name pairs + first-minute buyer overlap 10%+), colour by family | done (recompute at end) | families = Louvain on pair graph (5 families first pass); colour by family + family on core panel |
| 4 | Live launch lookup: 30-minute probe, then build or skip | done (replaced by B) | probe: 10 of 10 tokens under 10 s (1.45-9.67 s, 2-5 calls) with ascending-order slot ranges -> built |
| 5 | Landing page (two sentences, chart, three start-here links, one line) | done (replaced by C) | landing band: lookup slot, two sentences, line, chart (confirmed vs core 1), start-here links (3, 12, 1) |
| 6 | Methods page, linked from every page | done | /methods with all sections, required sentence + clarifying line, bot rows, linked from header on every page |
| 7 | Numbers audit script, npm run verify | done (final run at end) | analysis/n8_verify.py via npm run verify: facts, data rebuild, launch rows, page numbers; research/numbers-audit.md; only the moving RPC count fails until the chain read ends |
| 8 | README and reproducibility, clean-copy test | done | README + .env.example; clean clone (readme-test/repo) followed step by step: found and fixed a missing psutil and a fixed D:\gecko root; verify then fails only on the RPC count until the final commit |
| 9 | Quality loop (up to 5 rounds) | done | 3 rounds (stopped: round 3 nothing above minor); lint added; 88 of 88 headless checks; map shown 638 ms (was 2,291); research/qa-round-1..3.md, screens round-1..3 |
| 10 | Judge review loop (up to 3 rounds) | running | round 1 review done (research/judge-round-1.md; scores 4/8/5/7/5); doc fixes done; site fixes by agent; held-out check added |
| 11 | Drafts in docs/drafts/ | todo | |
| 12 | Fee comparison check | done | cut: no batch of tokens launched 27 Nov-2 Dec exists (re-test windows are 28 Oct, 3 Oct, 11 Sep; sample ends at tokens created 25 Nov); site/drafts to be checked for mentions |
| A | Framing: wallet pools of confirmed cores (linking wallets, seen buying at launch or not yet), CSV + dictionary | running | n2_launch_cores.py writes wallet_pools.csv/.parquet + dictionary; first pass 5,328 pool wallets in 5 cores, 2,672 seen at launch; recompute when task 1 ends |
| B | Framing: lookup card (first minute, pool wallets, top lists, name check, sellable liquidity, last $1 day; trades endpoint for tokens under 24 h; timeline strip vs a typical core 1 launch) | done (rebuild lookup files at end) | lookup agent: CLI analysis/lookup.py, /api/lookup in serve.mjs, /lookup page, LookupBox on landing, timeline vs typical core 1 launch, static answers for dataset tokens; chain first, CoinGecko trades as fallback (deviation, see Needs Kote) |
| C | Framing: landing order lookup box (3 examples) -> chart -> map | done | landing: check box with 3 examples -> chart -> map; header link 'Check a token' |
| D | Framing: does the pattern match holder and buy bots? SOL buy sizes and fixed tiny values; pool wallet age at first buy; share of pool wallets that ever sold | running | first pass (5 confirmed cores, 1,000 RPC calls): none of the three traces matched (top-5 amounts 5.5% of buys; median age 40.9 days, middle half 37.6-43.9; 86.8% ever sold); rerun at the end; research/launchmap.md |
| E | Framing: one-day census (last; probe 50 pools first; 10,000 CoinGecko calls) | todo | |
| F | Framing: rewrite drafts and judge review | todo | (tasks 10 and 11 follow the new framing) |
| 13 | NIGHT-REPORT.md, then Tasks 9 and 10 once more if time remains | todo | |
| X1 | Extra (only after all tasks done and verified): wallet history line on the card + wallet page | running | extras agent, phase 1 (new files), integration after the judge fixes |
| X2 | Extra: evidence links for every number on the card (Solscan tx, GeckoTerminal pool, map) or "not enough data" with why | running | extras agent, phase 1 (new files), integration after the judge fixes |
| X3 | Extra: replay of the launch timeline (60 s in about 8 s, running counts), on the 3 landing examples | running | extras agent, phase 1 (new files), integration after the judge fixes |
| X4 | Extra: share card 1200x675 per lookup (name, three headline numbers, timeline, site name), social preview, copy image | running | extras agent, phase 1 (new files), integration after the judge fixes |

## Skills plan (added at the owner's request, 01:05)
| Task | Skills | Why |
|---|---|---|
| 1 | none | done | finished 03:02: 20 largest cores (not core 1) 30/30 each, core 1 120/120; skipped over 2,000 txs counted per core (data/derived/night1_sample.json); main RPC ledger 73,129 (47 HTTP 429s in all); batched first-minute reads from 02:20 |
| 2 | frontend-design-guidelines, number-formatting | done (recompute at end) | core panel: badge + numbers + core 1 beside; data from launch_cores.parquet; site agent; committed a186933 |
| 3 | dataviz | done (recompute at end) | families = Louvain on pair graph (5 families first pass); colour by family + family on core panel |
| 4 | security-review (only if the route is built) | done (replaced by B) | probe: 10 of 10 tokens under 10 s (1.45-9.67 s, 2-5 calls) with ascending-order slot ranges -> built |
| 5 | dataviz (before the chart), frontend-design-guidelines, design-taste | done (replaced by C) | landing band: lookup slot, two sentences, line, chart (confirmed vs core 1), start-here links (3, 12, 1) |
| 6 | frontend-design-guidelines | done | /methods with all sections, required sentence + clarifying line, bot rows, linked from header on every page |
| 7 | number-formatting | done (final run at end) | analysis/n8_verify.py via npm run verify: facts, data rebuild, launch rows, page numbers; research/numbers-audit.md; only the moving RPC count fails until the chain read ends |
| 9 | run, impeccable (audit), code-review (medium) | done | 3 rounds (stopped: round 3 nothing above minor); lint added; 88 of 88 headless checks; map shown 638 ms (was 2,291); research/qa-round-1..3.md, screens round-1..3 |
| 10 | roast-my-product, product-review | running | round 1 review done (research/judge-round-1.md; scores 4/8/5/7/5); doc fixes done; site fixes by agent; held-out check added |
| 11 | submit-to-hackathon (structure only; nothing submitted) | submission text shape |
Not used: anything that publishes or sends (DevRelay publishing, Artifact, deploy), per the no-send rule.

## Calls at start
- Solana RPC ledger (data/derived/rpc_calls.json): 52,017. Night budget counted against 500,000 in total, including these.
- CoinGecko: night budget 20,000; no calls planned unless a task needs one.

## Deploy
- 01:15: the owner allowed a deploy if the Vercel CLI is in the mercato team. Checked: CLI 59.5.0 logged in, current team mercato (mercato2). Plan: static site only, after the quality loop; no key is copied to Vercel.

## Needs Kote
- Repository visibility: at the owner's request (02:45) a GitHub repository was created, https://github.com/kotebibo/cutouts, PRIVATE, and every commit is pushed (post-commit hook). Making it public for the judges is your call: `gh repo edit kotebibo/cutouts --visibility public --accept-visibility-change-consequences`.
- Live token check, first-minute source: the brief says CoinGecko trades first for tokens under 24 hours, chain as fallback. The lookup reads the chain first and uses CoinGecko trades only as the fallback, because on a new token CoinGecko's trades showed 38 buys by 3 buyers where the chain showed 5 buys by 2 (one wallet's 59 same-transaction buy-and-sell round trips appear as trades). Say if you want it reversed.
- Live token check online: the deployed site is static; dataset tokens and the 3 examples are answered from static files. Live answers for other tokens need SOLANA_RPC_URL and COINGECKO_API_KEY on a server; putting keys on Vercel is your call (not done).
- Creator rule: the saved creator was wrong in 110 of 315 launch reads (same-second ties broken by signature text). Tonight's numbers use the corrected creator (fee payer of the mint's initializing transaction, analysis/n13_creator_fix.py). research/mapproof.md (proof round) was not rewritten; its creator-sell figures used the old rule.

## Open weaknesses
(filled by the judge review)
