# Night run checklist (started 2026-12-09 01:00 Tbilisi)

Status: todo, running, done, failed, skipped. One line of result each. Resume from the first task that is not done.
Site name: Token Map (no other name given).

FRAMING (01:45, from the owner): the product is a check for bought crowds, with the map as its evidence. Vocabulary: wallet pool, pool wallets, sub-cent buys. Never say a crowd was bought about a specific token; say what was observed. "Holder and buy counts can be bought" allowed on landing and methods only. Task 4's card is replaced by B; Task 5's order by C.

| # | Task | Status | Result |
|---|---|---|---|
| 0 | Setup: checklist, git init, .gitignore, pre-commit key scan | done | git repo (main), .gitignore covers .env*, data/raw, venvs, research/**/raw; pre-commit hook runs analysis/keyscan.py (307 files, 0 secrets at baseline) |
| 1 | Background chain read: 20 largest cores (not core 1) x 30 tokens, plus 60 more from core 1 | running | analysis/n1_fetch.py started 01:06 (pid 4720), adaptive 5/s (3-6), log data/derived/night1_fetch.log |
| 2 | Launch findings on the site (per-core numbers, badge, core 1 comparison) | running | analysis done on proof-round data (n2_launch_cores.py; 0 mismatches vs proof1); 5 confirmed so far; UI by agent |
| 3 | Families (251 name pairs + first-minute buyer overlap 10%+), colour by family | running | n3_families.py: pairs chain into one 60-core group, so families = Louvain on the pair graph: 5 families (first pass); UI by agent |
| 4 | Live launch lookup: 30-minute probe, then build or skip | running | probe analysis/n5_probe.py running |
| 5 | Landing page (two sentences, chart, three start-here links, one line) | running | agent |
| 6 | Methods page, linked from every page | running | agent; numbers from web/lib/facts.json (analysis/n7_facts.py) |
| 7 | Numbers audit script, npm run verify | todo | |
| 8 | README and reproducibility, clean-copy test | todo | |
| 9 | Quality loop (up to 5 rounds) | todo | |
| 10 | Judge review loop (up to 3 rounds) | todo | |
| 11 | Drafts in docs/drafts/ | todo | |
| 12 | Fee comparison check | done | cut: no batch of tokens launched 27 Nov-2 Dec exists (re-test windows are 28 Oct, 3 Oct, 11 Sep; sample ends at tokens created 25 Nov); site/drafts to be checked for mentions |
| A | Framing: wallet pools of confirmed cores (linking wallets, seen buying at launch or not yet), CSV + dictionary | running | n2_launch_cores.py writes wallet_pools.csv/.parquet + dictionary; first pass 5,328 pool wallets in 5 cores, 2,672 seen at launch; recompute when task 1 ends |
| B | Framing: lookup card (first minute, pool wallets, top lists, name check, sellable liquidity, last $1 day; trades endpoint for tokens under 24 h; timeline strip vs a typical core 1 launch) | running | lookup agent redirected 01:45 |
| C | Framing: landing order lookup box (3 examples) -> chart -> map | running | UI agent redirected 01:45 (placeholder slot); main session wires LookupBox in |
| D | Framing: does the pattern match holder and buy bots? SOL buy sizes and fixed tiny values; pool wallet age at first buy; share of pool wallets that ever sold | running | first pass (5 confirmed cores, 1,000 RPC calls): none of the three traces matched (top-5 amounts 5.5% of buys; median age 40.9 days, middle half 37.6-43.9; 86.8% ever sold); rerun at the end; research/launchmap.md |
| E | Framing: one-day census (last; probe 50 pools first; 10,000 CoinGecko calls) | todo | |
| F | Framing: rewrite drafts and judge review | todo | (tasks 10 and 11 follow the new framing) |
| 13 | NIGHT-REPORT.md, then Tasks 9 and 10 once more if time remains | todo | |

## Skills plan (added at the owner's request, 01:05)
| Task | Skills | Why |
|---|---|---|
| 1 | none | existing tested fetch code |
| 2 | frontend-design-guidelines, number-formatting | panel content, badge, $ and % display |
| 3 | dataviz | categorical palette for colour by family |
| 4 | security-review (only if the route is built) | server route holding the RPC key, rate limit |
| 5 | dataviz (before the chart), frontend-design-guidelines, design-taste | chart, hierarchy, copy |
| 6 | frontend-design-guidelines | readable plain page |
| 7 | number-formatting | one format rule the audit can check |
| 9 | run, impeccable (audit), code-review (medium) | drive the app, a11y and responsive, bugs |
| 10 | roast-my-product, product-review | sceptical judge pass |
| 11 | submit-to-hackathon (structure only; nothing submitted) | submission text shape |
Not used: anything that publishes or sends (DevRelay publishing, Artifact, deploy), per the no-send rule.

## Calls at start
- Solana RPC ledger (data/derived/rpc_calls.json): 52,017. Night budget counted against 500,000 in total, including these.
- CoinGecko: night budget 20,000; no calls planned unless a task needs one.

## Deploy
- 01:15: the owner allowed a deploy if the Vercel CLI is in the mercato team. Checked: CLI 59.5.0 logged in, current team mercato (mercato2). Plan: static site only, after the quality loop; no key is copied to Vercel.
