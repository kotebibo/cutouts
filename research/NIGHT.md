# Night run checklist (started 2026-12-09 01:00 Tbilisi)

Status: todo, running, done, failed, skipped. One line of result each. Resume from the first task that is not done.
Site name: Token Map (no other name given).

| # | Task | Status | Result |
|---|---|---|---|
| 0 | Setup: checklist, git init, .gitignore, pre-commit key scan | running | |
| 1 | Background chain read: 20 largest cores (not core 1) x 30 tokens, plus 60 more from core 1 | todo | |
| 2 | Launch findings on the site (per-core numbers, badge, core 1 comparison) | todo | |
| 3 | Families (251 name pairs + first-minute buyer overlap 10%+), colour by family | todo | |
| 4 | Live launch lookup: 30-minute probe, then build or skip | todo | |
| 5 | Landing page (two sentences, chart, three start-here links, one line) | todo | |
| 6 | Methods page, linked from every page | todo | |
| 7 | Numbers audit script, npm run verify | todo | |
| 8 | README and reproducibility, clean-copy test | todo | |
| 9 | Quality loop (up to 5 rounds) | todo | |
| 10 | Judge review loop (up to 3 rounds) | todo | |
| 11 | Drafts in docs/drafts/ | todo | |
| 12 | Fee comparison check | todo | |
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
