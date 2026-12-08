# 09 - LP Exit Ledger: prior-art and feasibility report

Researched 2 December 2026. Every URL below was opened in this session unless marked otherwise. Colosseum project links come from the Colosseum Copilot API, which returns them as canonical project pages. I cite them as returned and did not open them separately.

**Coverage warning, read first:** the session's shared web-search budget ran out after my **2nd** general web search. Searches 3 and 4 were refused by the tool. I continued with three Colosseum Copilot searches and about 45 direct page fetches of known products, docs and APIs. Several kinds of prior art are therefore **not covered**: GitHub repositories found through open search, Dune dashboards, X/Telegram accounts that post rug reports, and journalist tools. A rerun with a higher search budget could change the verdict.

## Idea:
LP Exit Ledger (Track 01 Analytics, Data & Media). A daily autopsy of every drained PumpSwap and Meteora DAMM v2 pool. For each pool it shows who removed the liquidity, whether that wallet is the token's developer, where the removed funds went, and how much buyers had put in.

## One-sentence restatement:
For crypto journalists and memecoin researchers who cover Solana rugs, it publishes a daily list of drained PumpSwap and Meteora DAMM v2 pools. Each entry shows the wallet that pulled the liquidity, whether that wallet is the developer, where the money went, and what buyers paid in, so they can report *how* a token died rather than only *that* it died.

The user is nameable but unproven. I found no evidence (survey, request or article) that journalists ask for this. None of the products I opened is aimed at journalists.

## Gate verdict: PARTIAL

**What already exists.** RugCheck already runs a free, live feed of rugs on the **exact two markets you name**. Its public API has these endpoints, and the data was current to 1 Dec 2026:
- `/v1/stats/rugs/ticker`
- `/v1/stats/rugs/top-liquidity` ("Biggest rugs by liquidity pulled")
- `/v1/stats/rugs/stream` (SSE "live rug events")
- `/v1/stats/analytics`

Each rug record carries these fields:
- `mint`
- `platform`
- `ruggedAt`
- `timeToRugMinutes`
- `peakMarketCapUSD`
- `liquidityPulledUSD`
- `rugMarket`: values seen include `pump_fun_amm` (PumpSwap) and `meteora_damm_v2`
- `creator`: the creator wallet
- `manyRugged`: a serial-rugger flag

Its 7-day analytics count 1,795 PumpSwap rugs ($83.0M pulled) and 4,300 Meteora DAMM v2 rugs ($20.5M pulled). That covers "that it died, who created it, how much was pulled".

**What it does not show.** RugCheck does not show:
- which wallet signed the liquidity removal,
- whether that wallet was the developer,
- where the proceeds went,
- how much buyers put in.

The token report I opened has no field for who removed liquidity or where the funds went. Solscan already exposes per-token remove-liquidity activity with the wallet (`ACTIVITY_TOKEN_REMOVE_LIQ`, `from_address`), but only as a paid API you query one token at a time. Several 2026 hackathon entries trace money behind creators, and none of them won a prize:
- memescope publishes daily insider-profit numbers for pump.fun.
- TrenchTruth looks up who funded the creator.
- RugTrace Brain reconstructs fund flows after a rug.

- **Single clearest difference:** each drained pool gets a tx-level autopsy that links the specific remove-liquidity transaction's signer to the developer wallet and follows the proceeds to where they landed. RugCheck gives one dollar number and a creator address.
- **Would a user notice in 10 seconds?** Yes, if the page leads with a "dev wallet → removed $X → sent to Y; buyers paid in $Z" flow per token, because RugCheck's feed is a bare row of numbers. No, if the page reads as a table of rugged tokens with USD pulled, because that is what RugCheck already serves.

**A second differentiation risk (my inference, not verified).** The idea lines up exactly with CoinGecko's newest endpoints:
- Liquidity Events, launched 16 Oct 2026 and restricted to **Solana PumpSwap and Meteora DAMM v2 only**.
- `developer_address` in Token Info, launched 16 Jun 2026.
- Solana wallet transfers, launched 1 Dec 2026, one day before this report.

Other Long Tail entrants who read the changelog are likely to build something similar.

**A correctness issue that undercuts the premise.** Pump.fun's help centre says LP tokens of coins that graduate to PumpSwap are "locked and burned" and "Liquidity cannot be removed manually" (article dated 31 Mar 2025). For most graduated pump.fun tokens, the drain is the developer selling, not removing LP, so a liquidity-events-based ledger would show **no remover**. RugCheck's own data shows the same pattern. Token `81EqQr…` is listed in the rug ticker as rugged on `meteora_damm_v2`, yet its token report shows `lpLockedPct: 100`, `rugged: false` and no events. This suggests many "rugs" are dumps rather than LP pulls. I could not verify what share of drained PumpSwap or DAMM v2 pools actually have a remove-liquidity event.

## Closest existing things

| Name | URL | What it does | What it lacks vs your idea |
|---|---|---|---|
| **RugCheck rug stats API** (live, data to 2026-12-01; public endpoints with no key needed for these four) | https://api.rugcheck.xyz/swagger/doc.json ; https://api.rugcheck.xyz/v1/stats/rugs/ticker ; https://api.rugcheck.xyz/v1/stats/rugs/top-liquidity ; https://api.rugcheck.xyz/v1/stats/analytics | Live rug feed and SSE stream across pump.fun, PumpSwap (`pump_fun_amm`), Meteora DBC/DAMM v2, Raydium and others. Gives creator wallet, liquidity pulled in USD, time-to-rug, peak market cap, serial-rugger flag, 7-day totals by platform, and biggest rugs by liquidity pulled. | No remover wallet or tx hash. No "remover = dev?" check. No destination of funds. No buyer inflow total. No per-rug narrative page found (the rugcheck.xyz UI rendered only a title, so I could not see whether the UI shows these). Its "rug" label conflicts with its own token report in one case I checked. |
| **RugCheck token report** | https://api.rugcheck.xyz/v1/tokens/81EqQrJZHXbaRUSjnQgriDowAKw6V3JakVrMghUaeErh/report | Per-token risk report: creator, LP lock %, markets (incl. `meteora_damm_v2`), insider networks, `rugged` flag, events. | Nothing on who removed liquidity or where funds went. Per token only. |
| **Solscan Pro API: token DeFi activities** (paid "PRO endpoint"; pricing not shown) | https://pro-api.solscan.io/pro-api-docs/v2.0/reference/v2-token-defi-activities | Filters a token's activity by `ACTIVITY_TOKEN_REMOVE_LIQ` and returns `from_address`, platform, amounts and time. This is the raw "who removed liquidity" answer for one token. | Manual, one token at a time. No discovery of drained pools. No dev match. No fund following. No buyer totals. No daily publication. |
| **GeckoTerminal pool page + GT Rug Checker** (CoinGecko's own, live) | https://www.geckoterminal.com/solana/pools/D4vs4bTfSRRPaew5uLSkxbsgSTxYqkGRJiokfNMwSHKt ; https://www.geckoterminal.com/rug-checker/solana/daKZvBEvEvtnX5nhHjoNiuSTWQu5EFWBEJDPkZnm7or | Pool page shows a "Developer" wallet (truncated), "100% locked" liquidity, GT Security Score and bundled-buy %. Rug Checker shows liquidity lock, cluster holdings and early buyers ("Data Powered by RugCheck"). | No liquidity add/remove history in the UI I opened. No list of drained pools. No fund flow. Pre-rug risk, not a post-mortem. |
| **memescope** (Colosseum Crypto World's Fair, autumn 2026; no award recorded) | https://colosseum.com/projects/explore/memescope | "Open-source forensics for memecoin launches on Solana (pump.fun)… traces the money behind creators, snipers and dumpers, and publishes daily how much of the profit goes to insiders." | Focuses on insider profit at launch, not LP removal. No Meteora DAMM v2. GitHub repo listed as not public. Live site **unverified**. This is the closest match on audience and daily cadence. |
| **TrenchTruth** (Colosseum Crypto World's Fair; no award recorded) | https://colosseum.com/projects/explore/trenchtruth | Telegram bot: who funded the creator, the record of every coin that funder backed, Jito bundles, snipers. Built on 15,000+ recorded launches. | Lookup by token, not a daily ledger. Nothing on LP removal or proceeds destination. Live status **unverified**. |
| **RugTrace Brain** (Colosseum Frontier 2026; no award) | https://colosseum.com/projects/explore/rugtrace-brain ; https://github.com/axobase001/rugtrace-brain | Post-rug fund-flow reconstruction from a tx signature via Helius, matched against scam patterns, with an AI report. | Needs the user to supply the tx. No automatic discovery. No LP-removal focus. No CoinGecko. Repo has 1 commit and 0 stars. |
| **DBC Radar** (Colosseum Crypto World's Fair; no award recorded) | https://colosseum.com/projects/explore/dbc-lab | Reads Meteora DBC pool configs to see who can withdraw post-migration liquidity. Links launches to operators. | Pre-launch risk only, not a post-mortem. DBC only. Telegram bot. Live status unverified. |
| **Pepelock** (Colosseum Cypherpunk 2025; no award) | https://colosseum.com/projects/explore/pepelock | Dune-based dashboard "to monitor liquidity removal, holder distribution" for Solana memecoins. | One token plus a top-10 list. Alerts unfinished. No fund tracing. 2025 prototype. |
| **MemeFees pump.fun rug checker** (live, free, no sign-in) | https://memefees.com/tools/pump-fun-rug-checker | Per-token dev buy, bundles, and "creator exit" measured by token balance. | Not LP removal. pump.fun only. States it "cannot see who controls a wallet". No fund flow, buyer losses or rug list. |
| **Birdeye Data API: Solana Liquidity Monitoring use case** | https://data.birdeye.so/docs/use-cases/market-and-pricing/liquidity-monitoring.md | Developer recipe for detecting a liquidity collapse with liquidity candles and security data. | Does not identify who removed liquidity, the dev wallet or fund flow. A recipe, not a product. |
| **Bubblemaps** | https://bubblemaps.io/ | Holder-cluster maps, "trace where funds go", Intel Desk investigations and case studies (e.g. HAWK). Covers Solana. | No liquidity-removal view. No automated daily coverage of drained pools. |
| **Solidus Labs 2025 Rug Pull Report** | https://www.soliduslabs.com/reports/solana-rug-pulls-pump-dumps-crypto-compliance | One-off May 2025 study. Raydium LP "liquidity sweeps" (≥90% LP burned) plus pump.fun. | One-off. No PumpSwap or DAMM v2. No fund tracing or dev identification. |
| **"From Hype to Collapse" (arXiv 2603.24625, Mar/May 2026)** | https://arxiv.org/abs/2603.24625 | Measurement study. "Liquidity Withdrawal" is one of three rug patterns. Covers 100,063 tokens on Orca/Raydium/Meteora in H1 2025. | Academic, one-off. No PumpSwap. No per-rug fund destinations in the abstract. |
| **SolRPDS (arXiv 2504.07132, 2025)** | https://arxiv.org/abs/2504.07132 | Public dataset of liquidity additions and removals for 62,895 suspicious pools, 2021–2024. | Historical dataset. No dev or fund-flow attribution stated. Not live. |
| **Bitquery DEXrabbit pool pages** (**unverified**: fetch returned 403) | not opened successfully | The search snippet suggested PumpSwap pool pages show liquidity adds and removals. | Could not open it, so not counted. |
| **Jupiter Tokens API v2** | https://developers.jup.ag/docs/tokens/v2/token-information | Audit fields (mint and freeze authority, top-holder %, organic score) and `liquidityChange`. | No dev address, no removal events, no rug data. |

## Searches run

General web search (the tool's budget ran out after 2):
1. `Solana rug pull liquidity removed tracker PumpSwap who removed liquidity`. Results: Solidus report, arXiv papers, Bitquery DEXrabbit, the pump.fun help article. No tracker that names the remover.
2. `memecoin rug autopsy dashboard Solana daily report drained pools`. Results: research reports only (Solidus, arXiv, MemeTrans, Elliptic blog). No daily rug-autopsy product found.
3. `github solana liquidity removal monitor pumpswap meteora rug detector`. **Not run**, budget exhausted.
4. `"remove liquidity" Solana rug pull developer wallet funds traced study 2026`. **Not run**, budget exhausted.

Colosseum Copilot project search (past hackathon entries):

5. `rug pull forensics: track liquidity removal from Solana memecoin pools, identify developer wallet, trace where drained funds went`. Results: RugTrace Brain, Pepelock, Rug Raider, memescope, TrenchTruth, DBC Radar, PumpPill, Degen Desk, Ontrac and others. **No winners** among them.
6. Same theme with `winnersOnly: true`. No prize winner does rug or LP-removal forensics. Results were unrelated winners: CONYR (real-time analytics), Trenches.top (caller leaderboard), MetEngine and others.
7. `daily published report of rugged tokens: who pulled liquidity from Meteora or PumpSwap pools, creator wallet, cash-out destination, buyer losses, for journalists and researchers` (diversified). This added RugBuster, Pump Guard, ClusterPulse, SolSentry, Launch Guard and Rugburn, all non-winners in the adjacent rug-risk space.

Direct fetches of big-tool features and products:

8. RugCheck: homepage, Swagger spec, rugs ticker, top-liquidity, analytics, and one token report.
9. GeckoTerminal: Solana pools, PumpSwap pools, one pool page, GT Rug Checker.
10. Birdeye docs: getting-started, llms.txt, liquidity-monitoring use case.
11. Solscan Pro API token DeFi activities.
12. Jupiter Tokens v2 docs.
13. GMGN docs index: trading tools only; nothing on LP removal.
14. Bubblemaps.
15. MemeFees homepage and rug checker.
16. Bitquery PumpSwap API docs: no remove-liquidity query documented.
17. Meteora DAMM v2 docs: LP positions are NFTs and can be permanently locked or vested.
18. pump.fun help: LP burned on graduation.
19. Solsniffer: 403, not checked.
20. DEXrabbit: 403, not checked.

CoinGecko's own tutorials and Builder Kit:

21. docs.coingecko.com/llms.txt: full page index. No page titled "builder kit".
22. How-To page: 3 guides, none on rugs or liquidity events.
23. DeFi & Onchain Analytics guide.
24. Compliance & Reporting guide.
25. CoinGecko Learn API category: 18 recent articles, none on rugs or LP removal. The closest is "How to Track Crypto Wallet Transactions, Balances, Profits & Loss".
26. github.com/orgs/coingecko/repositories: no builder kit, template or rug example among 30 of 39 repos.
27. github.com/coingecko/skills README: no rug or liquidity recipe.
28. CoinGecko changelog.
29. Hackathon page (superteam.fun/earn/hackathon/long-tail): it has an FAQ item "Is there starter code?", but the answer did not render, so I could not check it.

Not covered because search was unavailable: Dexscreener, Phantom, Step Finance and Squads features; Dune dashboards; X or Telegram rug-report accounts; general GitHub search; Superteam Earn past winners outside Colosseum.

## CoinGecko endpoints

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /onchain/networks/solana/pools/{pool_address}/liquidity_events` (`kind=add\|remove`, `volume_in_usd_greater_than`, cursor, `per_page` ≤50) | Add/remove events: `kind`, `block_timestamp`, `tx_hash`, **`tx_from_address`** (tx sender; no separate LP-owner field), base/quote token amounts and USD prices, `volume_in_usd`. **Solana PumpSwap and Meteora DAMM v2 only**; other pools return 400. Per pool only, with no network-wide feed. | Analyst, Lite, Pro, Enterprise | "Event history is available from May 2026 onwards" | Confirmed in docs (https://docs.coingecko.com/reference/pool-liquidity-events-contract-address ; changelog 16 Oct 2026) |
| `GET /onchain/networks/{network}/tokens/{address}/info` | **`developer_address`**, `developer_holding_percentage`, mint and freeze authority, `gt_score` and details, holders count and distribution (beta), `is_honeypot`, `launchpad_details` (completed, migrated pool) | Plan tier not named on the page (Pro host and key shown) | Current snapshot only. Dev fields added 16 Jun 2026. Nullable. | Fields confirmed in docs. Plan could not confirm. |
| `GET /onchain/networks/{network}/wallets/{address}/transfers` (`token`, `from`/`to`, `direction`, cursor, `per_page` ≤300) | Token transfers: `from_address`, `to_address`, token, amount, tx hash, timestamp. **No USD value. Native SOL transfers "not supported yet".** | Analyst, Lite, Pro, Enterprise | Max 30-day window per call. Default is the last 7 days. Total lookback not stated. **Solana added 1 Dec 2026.** | Confirmed in docs (https://docs.coingecko.com/reference/wallet-token-transfers ; changelog) |
| `GET /onchain/networks/{network}/wallets/{address}/trades` | A wallet's swaps with pool, dex, kind, amounts and `volume_in_usd`. Shows whether a remover sold the proceeds. | Analyst+ | 30-day window per call. Default 7 days. Total lookback not stated. | Confirmed in docs. Solana coverage confirmed only via the 1 Dec 2026 changelog entry. |
| `GET /onchain/networks/{network}/pools/{pool_address}/trades/range` (`from`/`to` required, cursor, `per_page` ≤300) | Each trade's `tx_from_address`, `kind` (buy/sell), `volume_in_usd`. Used to sum what buyers put in. | Analyst+ | 30-day window per call. How far back is not stated. | Confirmed in docs. Solana not named on that page. |
| `GET /onchain/networks/{network}/tokens/{token_address}/trades/range` | Same as above, across all of a token's pools, with `pool_address` | Analyst+ | 30-day window. Depth not stated. | Confirmed in docs. Solana not named on page. |
| `GET /onchain/networks/{network}/pools/{pool_address}/trades` (`trading_period` 1d/7d/30d, cursor) | Recent trades (same fields). Without Analyst params: "last 300 trades from the past 24 hours" | Basic call is open. `trading_period`, `cursor` and `per_page` need Analyst+. | Up to 30 days back | Confirmed in docs |
| `GET /onchain/networks/{network_id}/tokens/{token_address}/top_traders` | Up to 50 traders with `total_buy_usd`, `total_sell_usd` and realized PnL. Shows buyer losses per wallet. | Analyst+ | "Only tokens created after 1 September 2023". Beta. wSOL not supported. | Confirmed in docs |
| `GET /onchain/pools/megafilter` (`networks`, `dexes`, `reserve_in_usd_min/max`, `price_change_percentage_*`, `pool_created_hour_*`, sort `reserve_in_usd_asc` …) | Current pool snapshots for finding candidate drained pools. **No reserve-change or historical-liquidity filter.** | Analyst+ | Current values only | Confirmed in docs |
| `GET /onchain/networks/{network}/dexes/{dex}/pools` | Top pools for one DEX, 20 per page | More than 10 pages needs Analyst+ | Snapshot | Confirmed in docs. Exact DEX IDs for PumpSwap and DAMM v2 not confirmed. The GeckoTerminal web paths are `/solana/pumpswap/` and `/solana/meteora-damm-v2/`. |
| `GET /onchain/networks/{network}/pools/{address}` | `reserve_in_usd`, `locked_liquidity_percentage` ("updated daily"), `pool_created_at`, buys/sells/buyers per timeframe, composition | Plan not stated on page | Snapshot | Fields confirmed. Plan could not confirm. |
| `GET /onchain/networks/{network}/pools/{pool_address}/ohlcv/{timeframe}` | Price and volume candles for the "how it died" chart. Not a liquidity history. | Analyst: "September 2021 to present (depending on pool tracking start)" | As stated. Max 6-month range per call. | Confirmed in docs |
| `GET /onchain/networks/{network}/tokens/{token_address}/holders_chart` (`days` 7/30/max) | Holder-count time series | Analyst+ | Not stated. Beta. | Confirmed in docs |

Plan facts: Analyst is $129/mo with 500k call credits/mo and a 500/min rate limit (https://www.coingecko.com/en/api/pricing). The hackathon gives registered builders free Analyst access (https://superteam.fun/earn/hackathon/long-tail).

Data gaps against the five constraints:

1. **No network-wide liquidity-events feed.** Discovering "every drained pool" needs either megafilter snapshot polling or Solana RPC log/program monitoring.
2. **History is short.** Liquidity events start in May 2026, so there are about 7 months to backfill. That is enough for a demo, not for long-run statistics.
3. **"Where the funds went" is partly outside CoinGecko.** Native SOL is the usual proceeds of a SOL-pair LP removal, and the wallet transfers endpoint cannot see it. That leg needs Solana RPC.
4. **The wallet transfers endpoint for Solana is one day old.**

## Hardest part:
Getting attribution right per rug, in a way you can hand-verify. Four things have to be right:
- **Defining "drained".** Many RugCheck "rugs" on these markets have LP locked or burned, so the drain was a sell, not a removal.
- **Deciding whether the remove tx signer is the developer.** `tx_from_address` is only the transaction sender. `developer_address` is nullable and is one wallet, while ruggers routinely use fresh, separately funded wallets.
- **Following the proceeds across multiple hops**, mostly as native SOL, which CoinGecko's transfers endpoint does not cover.
- **Labelling the destination** (CEX deposit, bridge, mixer) without false accusations.

Each autopsy names a wallet as the culprit, so a sample must be checked by hand against Solscan before the demo. This is constraint (2).

## Strongest objection:
"RugCheck already publishes a free, live feed of rugs on exactly PumpSwap and Meteora DAMM v2, with the creator wallet and USD pulled. Meanwhile pump.fun burns LP on graduation, so for most drained PumpSwap tokens nobody 'removed liquidity': the dev sold. Your ledger is either empty for the biggest cases or re-labels sells as LP pulls. And CoinGecko launched this endpoint for exactly these two DEXes six weeks ago, so I will see several of these in the same judging batch."

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 3 | The user is nameable, but I found no evidence journalists ask for this. RugCheck already answers "which tokens rugged and for how much" (https://api.rugcheck.xyz/v1/stats/rugs/top-liquidity). |
| Finishability | 3 | The core data exists and the plan is free (liquidity events since May 2026, Analyst+). But attribution must be hand-verified, native SOL tracing needs RPC, and Solana wallet transfers launched only on 1 Dec 2026 (https://docs.coingecko.com/changelog). |
| CoinGecko data at work | 5 | CoinGecko built an endpoint restricted to exactly these two DEXes (https://docs.coingecko.com/reference/pool-liquidity-events-contract-address). With Token Info `developer_address` and wallet transfers and trades, CoinGecko supplies the remover, dev identity, buyer inflow and first-hop destination. |
| Differentiation | 2 | RugCheck covers the same markets live and free with creator and USD pulled (https://api.rugcheck.xyz/v1/stats/analytics). Solscan exposes remove-liquidity by wallet. At least 3 2026 hackathon entries (memescope, TrenchTruth, RugTrace Brain) trace creator money. The idea mirrors CoinGecko's newest endpoints, which invites duplicates. |
| Solana integration | 3 | Read-only onchain data, with RPC used for native SOL hops. No transaction, wallet connect or program, so it meets the bar without standing out. |
| Demo story | 4 | Recent large cases exist to autopsy: RugCheck's 7-day analytics show $20.5M pulled from Meteora DAMM v2 and $83.0M from PumpSwap (https://api.rugcheck.xyz/v1/stats/analytics). The largest PumpSwap cases may be sells rather than LP removals, so the chosen demo case must actually have a remove event. |
| Attention | 3 | "Dev pulled $X and sent it to Y" cards are shareable in principle, but I found no proof. RugCheck's existing rug ticker reduces the novelty. |

## What you could not verify:
- **Gaps in the prior-art search.** The general web-search budget ran out after 2 queries. GitHub repos, Dune dashboards, X or Telegram rug-report accounts, journalist tools, and Superteam Earn winners outside Colosseum were not searched. A dedicated rug-autopsy site may exist that I did not find.
- **Pages that did not render or would not load:**
  - The rugcheck.xyz UI rendered only a title, so I don't know whether the RugCheck website shows per-rug detail beyond the API fields.
  - Bitquery DEXrabbit pool pages (403), which a search snippet suggested show PumpSwap liquidity removals.
  - Solsniffer (403).
- **Live status of memescope, TrenchTruth and DBC Radar.** Their repos are listed as not public and I could not open their live sites. Their Colosseum records show no award, but I did not confirm whether Crypto World's Fair results are final.
- **What a "drained" PumpSwap pool means mechanically in Dec 2026.** The pump.fun help article saying LP is burned is dated 31 Mar 2025. I did not confirm how many PumpSwap pools (e.g. user-created, non-graduation pools) have removable LP. I also did not confirm how DBC-migrated DAMM v2 pools split locked and claimable LP.
- **Endpoint behaviour.** I could not run API calls. I could not confirm:
  - CoinGecko DEX IDs for PumpSwap and Meteora DAMM v2,
  - credit cost per call,
  - how far back pool and token trades/range data goes,
  - whether trades/range supports Solana (not named on those pages),
  - the plan tier for Token Info and Pool by address,
  - whether `tx_from_address` equals the LP owner for DAMM v2 position-NFT withdrawals.
- **Hackathon starter code.** The answer to "Is there starter code?" on the Long Tail page did not render, so a CoinGecko starter kit covering this use case is unverified.
- **Demand from journalists.** I found no evidence for or against.
