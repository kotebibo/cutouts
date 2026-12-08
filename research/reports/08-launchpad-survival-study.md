# 08 - Launchpad survival study: prior-art and feasibility report

Researched 2 December 2026. Every URL below was opened in this session unless marked otherwise.

## Idea:
Launchpad survival study (Track 01 Analytics): a live dashboard of how many newly launched Solana tokens keep real liquidity after 7 and 30 days, broken down by launchpad.

## One-sentence restatement:
For memecoin creators choosing a Solana launchpad (and traders choosing which launchpad feed to buy from), it shows the share of each launchpad's daily launch cohort that still has pool liquidity above a set threshold 7 and 30 days after launch, so they can avoid the launchpads whose tokens die fastest.

The named user is weak. I found no evidence that creators or traders choose a launchpad based on survival rate. The comparison pages I opened (MadeOnSol, Pine Analytics, Step's Substack) compare launchpads on fees, graduation venue and launch counts. None of them compares survival.

## Gate verdict: PARTIAL (borderline EXISTS)

**MemeFees** is free, live and updated daily. It already publishes Solana survival and liquidity decay **by launchpad**, at +1h, +24h and +7d after graduation:
- https://memefees.com/stats/survival
- https://memefees.com/stats/liquidity-decay

**Bitquery** has already published survival by launchpad at **day 1, day 7 and day 30**, but as a static report based on trades: https://bitquery.io/investigations/solana-launchpad-year

**CoinGecko's own research team** published a Pump.fun survival study in June 2026: https://www.coingecko.com/research/publications/average-lifespan-of-pumpfun-tokens

What is left over is one combination that no single product has: live + liquidity-based + every launch counted (not just graduates) + a 30-day window + by launchpad.

- **Clearest difference:** your version would show a 30-day liquidity-survival column computed over **all launches**. MemeFees stops at 7 days and only counts tokens that graduated.
- **Would a user notice in 10 seconds?** Probably not. Both pages look like "survival % by launchpad". The 30-day column is the only visible difference. The difference in what is counted (all launches vs graduates only) shows up only in the methodology text.

## Closest existing things

| Name | URL | What it does | What it lacks vs your idea |
|---|---|---|---|
| **MemeFees: Survival** | https://memefees.com/stats/survival ; https://memefees.com/research/memecoin-survival-2026 ; https://memefees.com/stats/pump-fun/survival-after-graduation | Live and free (CC BY 4.0 JSON/CSV downloads). Snapshot 2026-12-01 20:16 UTC; the engine reads feeds every 5 minutes. It reports the share of graduated tokens whose market cap is still at or above their graduation market cap at +1h, +24h and +7d, by launchpad. Current +7d figures: Meteora DBC 15%, Raydium LaunchLab 8%, pump.fun 4%, LetsBONK 3%, Bags 2%. The pump.fun page adds 7-day and 30-day pooled rates of its 24h survival metric. | No 30-day-after-launch window. Covers graduates only (about 98% of the sample is pump.fun), not all launches. Survival is based on market cap, not liquidity. LetsBONK and LaunchLab come from partial "sample feeds". Prices come from DexScreener and Jupiter, not CoinGecko (https://memefees.com/methodology). No wallet or Solana interaction. |
| **MemeFees: Liquidity decay** | https://memefees.com/stats/liquidity-decay | Per launchpad and daily cohort: median pool liquidity at +24h and at +7d, divided by liquidity at +1h, plus volume decay. Example: pump.fun +7d = 0.37x (117 tokens, 22 Nov cohort). | No 30-day window. Graduates only. Reports a median ratio, not "% of tokens above a liquidity threshold". Most launchpads other than pump.fun show "<5 tokens", so their cells are empty. |
| **MemeFees: stats hub (stall rate, graduations, launches)** | https://memefees.com/stats ; https://memefees.com/stats/curve-stall-rate ; https://memefees.com/stats/graduations ; https://memefees.com/stats/launches | Live per-launchpad launch counts, graduations and bonding-curve stall rate. The graduation series starts 2026-09-04. The site's first version launched 12 Aug 2026 (https://memefees.com/about). | No survival tracking for tokens that never graduate. No 30-day liquidity. |
| **Bitquery: "Solana launchpad year" investigation** | https://bitquery.io/investigations/solana-launchpad-year | Static long-form report, verified 10 Oct 2026, covering 1 Nov 2025 to 7 Oct 2026. It reports the share of coins with at least one trade in the week starting day 1, day 7 and day 30, by launchpad. Pump.fun 16.4/4.7/1.5%; Meteora DBC 47.7/24.7/1.9%; LaunchLab 18.9/6.3/1.3%; curve-skip pools also covered. Free to read. | Not live. Measures trades, not liquidity ("Survival counts trades, not holders or price"). Smaller launchpads excluded. |
| **CoinGecko Research: average lifespan of Pump.fun tokens** | https://www.coingecko.com/research/publications/average-lifespan-of-pumpfun-tokens (press coverage: https://cryptobriefing.com/pump-fun-token-survival-rate-study/) | Published 23 Jun 2026. Covers 18.67M Pump.fun tokens, using Dune bonding-curve trades. Lifespan buckets: same day 68.67%, 4-7 days 3.44%, 15-30 days 2.05%, 90+ days 4.55%. | Static, Pump.fun only, trades only, bonding-curve only. Graduates are undercounted. Not by launchpad. **CoinGecko judges will know this study.** |
| **Jumpbit: pump.fun statistics** | https://jumpbit.io/en/resources/research/pump-fun-statistics-launches-graduation-rate-survival | Static snapshot, updated 23 Oct 2026. Share of launches whose last trade came 7+ days after launch: Aug 8.9%, Sep 8.8%, 1-15 Oct 4.0%. | Pump.fun only, no 30-day figure, measures trades not liquidity, not live. |
| **Jupiter launchpad screener / leaderboard** | https://docs.jup.ag/user-docs/trade/terminal/launchpad-screener-and-runners | Live. Ranks launchpads by volume, traders, Runners, mints and "Bonded %" over 1d, 7d or 30d. Per-token liquidity is shown in lists. | No survival or liquidity-retention metric. Bonded % is graduation, not survival. |
| **Dune: adam_tehc memecoin-wars, now tehcscreener** | https://dune.com/adam_tehc/memecoin-wars ; https://tehcscreener.com/wars | Daily launches per launchpad. The Dune page says "this dashboard no longer updates" and points to tehcscreener, which shows launches, volume, trades and revenue across chains. | No survival, liquidity or graduation-outcome metrics. |
| **Dune: beincrypto solana-launchpads** | https://dune.com/beincrypto/solana-launchpads | Launches per launchpad, market share, daily active addresses. | No survival or liquidity metrics. Update status unknown. |
| **CoinGecko Research: "Dead coins"** | https://www.coingecko.com/research/publications/how-many-cryptocurrencies-failed | Updated 17 Apr 2026. Counts tokens on GeckoTerminal that are no longer traded, by year, through end of 2025. | No breakdown by launchpad, not live, trade-based. |
| **CoinGecko tutorial: bonding curve data from launchpads** | https://www.coingecko.com/learn/get-bonding-curve-data-from-memecoin-launchpads-using-python | Updated 24 Jul 2026. Streamlit dashboard that snapshots graduation % every 5 minutes into DuckDB, with alerts. | Tracks graduation progress, not survival. Still a **tutorial-copy risk** for any "graduation tracker" part of your build. |
| **CoinGecko tutorial: pump.fun sniper bot** | https://www.coingecko.com/learn/how-to-build-pump-fun-sniper-bot-in-python | Uses new_pools, pool details and WebSocket for paper-trading new pump.fun pools. | No survival tracking, no launchpad comparison. Shows the new-pools ingestion pattern is already a CoinGecko tutorial. |
| **Colosseum: TrenchTruth** (Crypto World's Fair 2026, no award) | https://colosseum.com/projects/explore/trenchtruth (link from Colosseum Copilot record, not opened) | Telegram bot: creator funding links, plus the longevity of past coins from the same funder (15k+ launches). | Per-creator forensics, not launchpad-level survival. No 30-day liquidity. |
| **Colosseum: SCOPE** (Crypto World's Fair 2026, no award) | https://colosseum.com/projects/explore/scope (Copilot record, not opened) | Indexes every pump.fun launch and trade and labels how each one ended. Chat, API and MCP access. | Pump.fun only, per token. No launchpad comparison dashboard. |
| **Colosseum: Survive.fun** (Frontier 2026, no award) | https://colosseum.com/projects/explore/survive.fun-the-first-on-chain-memecoin-survival-market. (Copilot record, not opened) | Prediction market on whether pump.fun tokens survive 1h, 6h or 24h. "Rug" is defined by liquidity falling more than 80%, among other triggers. | Betting product, not analytics. Short windows. |
| Pine Analytics, Step (Substack), MadeOnSol | https://pineanalytics.substack.com/p/competitive-analysis-of-token-launchpads ; https://stepdata.substack.com/p/can-pumpfun-stay-ahead-of-letsbonk ; https://madeonsol.com/compare-launchpads | Launchpad comparisons on fees, graduation thresholds and launch or graduation share (2025 to Sep 2026). | No survival or liquidity-retention figures. |

## Searches run
I ran 26 web searches and 2 Colosseum Copilot project searches, and opened about 45 pages.

**Live products / plain-language searches**
1. "launchpad token survival rate Solana dashboard pump.fun bonk letsbonk tokens still alive after 30 days"
2. "memecoin launchpad comparison dashboard "survival" by launchpad live solana tool 2026"
3. "which Solana launchpad has the best token survival rate 30 days liquidity comparison"
4. ""how many memecoins still have liquidity" solana new tokens after one month"
5. "MemeFees launchpad dashboard Solana launches Meteora DBC LaunchLab Flap Pons". This returned nothing about MemeFees. I found the site through a link in the crypto.news article.

**Dune and analytics platforms**

6. "Dune dashboard Solana launchpad comparison graduation rate pump.fun bonk.fun believe"
7. "dune.com launchpad wars solana dashboard pump.fun letsbonk believe bags survival"
8. "dune.com solana launchpads dashboard graduation rate token survival 2026" (restricted to dune.com). Found graduation queries; no survival dashboard.
9. "Flipside OR Artemis OR Blockworks Research launchpad token retention cohort analysis …". No launchpad cohort reports found.

**GitHub**

10. "github solana launchpad token survival analysis pump.fun liquidity retention cohort". No GitHub results.
11. "site:github.com pump.fun token survival rate analysis dune". No GitHub results.

**Big tools**

12. "Birdeye OR DexScreener OR Solscan launchpad analytics graduation rate dashboard per launchpad 2026". Returned only irrelevant results about school graduation rates.
13. "RugCheck OR Solscan "launchpad" statistics dashboard token survival graduated tokens liquidity removed percentage". No official RugCheck or Solscan aggregate stats found.
14. "GeckoTerminal pump.fun meteora dbc launchpad new pools filter liquidity solana"
15. I opened the Jupiter launchpad screener docs. DexScreener's /solana/meteoradbc returned 403 and could not be read.

**Studies**

16. "what percentage of pump.fun tokens survive study liquidity after 7 days"
17. "coingecko.com research pump.fun tokens stop trading launch day 2026"
18. "Jumpbit Solana launchpad report tokens still trading by age"
19. "Bitquery Pump.fun Meteora DBC Raydium LaunchLab token survival week five analysis"

**CoinGecko's own site, tutorials and Builder Kit**

20. "pump.fun token lifespan" (restricted to coingecko.com)
21. "launchpad memecoin survival graduation comparison research" (restricted to coingecko.com)
22. "coingecko.com/learn track new pump.fun tokens API python new pools megafilter tutorial"
23. "CoinGecko "Builder Kit" API templates onchain new pools dashboard". No "Builder Kit" page found.
24. "docs.coingecko.com changelog launchpad data pump.fun meteora-dbc dex id megafilter"

**Hackathons**

25. "Superteam Earn OR Colosseum hackathon project memecoin launchpad survival rug analytics dashboard"
26. "CoinGecko API hackathon "Long Tail" Superteam Earn Solana December 2026" and "earn.superteam.fun coingecko listing hackathon Solana long tail". Neither found the Long Tail listing. I opened the 2025 CoinGecko MCP hackathon winners page (https://www.coingecko.com/learn/mcp-hackathon-winners-2025); none of its 10 winners is a survival dashboard.
27. Colosseum Copilot: "memecoin launchpad token survival rate dashboard pump.fun liquidity after launch analytics" (15 results; none won an award; none is a by-launchpad survival dashboard).
28. Colosseum Copilot: "compare token launchpads by graduation rate and how many tokens keep liquidity after days, cohort analytics dashboard Solana" (diversified). Returned launchpads and curve tools, no survival dashboards.

## CoinGecko endpoints

These are the endpoints the idea needs. No API calls were made, so nothing here has been tested.

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /onchain/pools/megafilter` | Pools across networks with `reserve_in_usd`, `pool_created_at`, FDV, market cap, volume, transaction counts. Filters: `networks`, `dexes` (one network only), `pool_created_hour_min/max`, `reserve_in_usd_min/max`, `tx_count_*`, `holder_count_*`, `checks`. Sorts include `pool_created_at_desc` and `reserve_in_usd_desc`. 20 per page. | Analyst, Lite, Pro, Enterprise | None. Current snapshot only. The pool-age filter lets you select "pools that are now about 7d / 30d old", but you can only read their liquidity **now**. | Confirmed in docs (https://docs.coingecko.com/reference/pools-megafilter). **Could not confirm**: maximum page depth (not stated), whether a total count is returned, and the credit cost per call. |
| `GET /onchain/networks/{network}/new_pools` | Latest pools on a network, with reserve, volume and transactions. | Endpoint plan not stated. Paging past 10 pages needs Analyst+. | Pools created in the past 48 hours only. | Confirmed in docs (https://docs.coingecko.com/reference/latest-pools-network) |
| `GET /onchain/networks/{network}/dexes/{dex}/pools` | Top pools for one DEX ID (for example `pump-fun`), with reserve and creation time. Sort: `h24_tx_count_desc` or `h24_volume_usd_desc` only. | Paging past 10 pages needs Analyst+. | None (current). | Confirmed in docs (https://docs.coingecko.com/reference/top-pools-dex) |
| `GET /onchain/networks/{network}/pools/{address}` | `reserve_in_usd`, `pool_created_at`, and `launchpad_details` (`graduation_percentage`, `completed`, `completed_at`, `migrated_destination_pool_address`). | Not stated on page | Current only | Confirmed in docs (https://docs.coingecko.com/reference/pool-address) |
| `GET /onchain/networks/{network}/pools/multi/{addresses}` | The same pool data, for up to 50 addresses per call. | 50 addresses needs Analyst+ | Current only | Confirmed in docs (https://docs.coingecko.com/reference/pools-addresses) |
| `GET /onchain/networks/{network}/tokens/{token_address}/pools` | A token's top pools ranked by liquidity and 24h volume, with `reserve_in_usd`; `include_inactive_source` option. | Paging past 10 pages needs Analyst+ | Current only | Confirmed in docs (https://docs.coingecko.com/reference/top-pools-contract-address). **Could not confirm** that the migrated pool (e.g. PumpSwap) is returned. |
| `GET /onchain/networks/{network}/tokens/{address}/info` | Metadata, `launchpad_details`, `gt_category_ids`, holders (Beta), mint and freeze authority, `gt_score`. | Not stated on page | Current only | Confirmed in docs (https://docs.coingecko.com/reference/token-info-contract-address) |
| `GET /onchain/networks/{network}/pools/{pool_address}/ohlcv/{timeframe}` | OHLCV (price and **volume** only; **no liquidity or reserve history**). Day, hour, minute and second timeframes; up to 1000 candles per call. | Analyst+ for history older than 6 months | Sep 2021 onward, depending on when the pool was first tracked. Each call covers at most 6 months. | Confirmed in docs (https://docs.coingecko.com/reference/pool-ohlcv-contract-address). Could back-fill a **trade-activity** survival measure, not a liquidity one. |
| `GET /onchain/networks/{network}/tokens/{token_address}/holders_chart` | `[timestamp, holder_count]` series; `days` = 7, 30 or max. | Analyst, Lite, Pro, Enterprise | Depth not stated. Beta. | Confirmed in docs (https://docs.coingecko.com/reference/token-holders-chart-token-address). Solana is **not** among the 16 networks losing holder data on 1 Dec 2026 (https://docs.coingecko.com/changelog.md). |
| DEX IDs for launchpads | `pump-fun`, `meteora-dbc`, `raydium-launchlab` (labelled "Raydium Launchpad (LetsBonkFun)"), `boop-fun` on `solana`. | n/a | Launchpad data supported since 5 Aug 2025 | Confirmed in changelog (https://docs.coingecko.com/changelog.md) and on https://www.coingecko.com/en/api/launchpads. I did not open the reference page for the DEX-list endpoint. |

**Plan facts:** the Analyst plan is $129/mo, with 500k call credits per month and 500 calls per minute (https://www.coingecko.com/en/api/pricing). Volume check: MemeFees counted 41,033+ pump.fun launches on 2026-11-30. At 20 pools per page, listing one pump.fun daily cohort would take about 2,000+ calls, if megafilter allows that many pages. That depth is not documented.

**Data gaps that matter**

1. **No historical liquidity in any documented endpoint.** "Liquidity at day 30" can only be read live, for pools that are 30 days old today. You cannot back-fill earlier cohorts, so any trend chart starts on the day you start collecting.
2. **DEX IDs identify programs, not brands.** `raydium-launchlab` covers LetsBonk and other LaunchLab front-ends. MemeFees notes that Meteora DBC tokens also belong to launchpads built on top of it (Bags, Believe, Jupiter Studio). Whether `gt_category_ids` can split them by brand is unconfirmed.

## Feasibility against your five constraints

1. **Real-world time / live collection.** A one-time snapshot of the 7d and 30d cohorts is possible from day one through the pool-age filter. That holds only if `pool_created_hour_min/max` accepts values around 720 hours, which is not confirmed. Tracking a cohort forward to 30 days takes longer than the 15-day build window. Any "over time" chart will have at most about 15 daily points by demo day.
2. **Hand-verified correctness.** Needed. The bonding-curve pool empties on graduation, so the code must follow `migrated_destination_pool_address`, or every graduate will be counted as dead. The "real liquidity" threshold has to be justified. Results will be compared with the MemeFees and Bitquery figures, so any mismatch will be visible.
3. **Third-party approvals.** None beyond the API key.
4. **User funds.** None.
5. **Missing data.** Historical liquidity does not exist via CoinGecko. Brand-level launchpad attribution is unconfirmed. Whether the full cohort can be listed is unconfirmed, because megafilter's page limit is undocumented.

## Hardest part:
Building a correct per-launchpad cohort denominator and numerator from CoinGecko alone. That means:
- listing **every** pool a launchpad created in a given hour window 7 and 30 days ago (pump.fun alone produces about 40k+ a day; megafilter's page limit is undocumented);
- for each graduated token, reading liquidity from its **migrated** pool instead of the emptied bonding-curve pool;
- doing all of this with only current-state reserve data, because no documented endpoint gives historical liquidity.

## Strongest objection:
"MemeFees already shows survival and liquidity decay by launchpad, free and updated daily. Bitquery already published day-1/7/30 survival by launchpad. CoinGecko's own research team published the Pump.fun lifespan study in June. What does this dashboard tell me that I can't already get, and where is the Solana use beyond reading data?"

The only honest answer is "a 30-day liquidity window over all launches". That is a methodology footnote, not a new product.

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 2 | The user is a vague "creator or trader". I found no evidence that anyone picks a launchpad by survival rate. Every comparison I opened (MadeOnSol, Pine, Step) compares fees and launch share instead. The same data is already free on MemeFees. |
| Finishability | 3 | No funds, approvals or third parties are involved, and the 7d/30d cohorts can be read immediately via the pool-age filter. But the megafilter page limit, the pool-age range and migrated-pool handling are unconfirmed, and there is no history to back-fill. |
| CoinGecko data at work | 4 | Megafilter with `dexes=pump-fun`/`meteora-dbc`/`raydium-launchlab`, `pool_created_hour_*` and `reserve_in_usd_*`, plus `launchpad_details.migrated_destination_pool_address`, would supply the entire dataset (confirmed at https://docs.coingecko.com/reference/pools-megafilter and https://docs.coingecko.com/reference/pool-address). |
| Differentiation | 2 | https://memefees.com/stats/survival and https://memefees.com/stats/liquidity-decay are already live and per-launchpad. https://bitquery.io/investigations/solana-launchpad-year already has a day-30 column. The remaining difference is not visible in 10 seconds. |
| Solana integration | 2 | The product is read-only analytics. Its job needs no wallet, transaction or program, so any Solana hook beyond onchain data would be bolted on. |
| Demo story | 3 | A "X% of tokens on launchpad Y are dead by day 30" chart demos quickly. But it repeats headlines CoinGecko and Bitquery already published, and there is no user action to show. |
| Attention | 3 | Survival figures do get reshared: the CoinGecko study was picked up by https://cryptobriefing.com/pump-fun-token-survival-rate-study/ and the Bitquery data by https://crypto.news/pump-fun-memecoin-trader-fatigue-token-survival/. A screenshot of the same numbers from a hackathon dashboard is unlikely to beat those sources. |

## What you could not verify
- **The "Long Tail" hackathon listing.** Two searches did not find it on Superteam Earn or CoinGecko, so its rules, tracks and judging text are taken from your brief only.
- **Megafilter limits.** The maximum page depth, whether a total-count field exists, the credit cost per call, and whether `pool_created_hour_max` accepts about 720 hours are all undocumented.
- **Migrated pools.** Whether the token-pools endpoint returns the migrated PumpSwap or Meteora pool for graduated tokens.
- **Brand-level launchpads.** Whether `gt_category_ids` or any other field separates LetsBonk, Bags, Believe and Jupiter Studio within the shared `raydium-launchlab` and `meteora-dbc` DEX IDs.
- **Bonding-curve coverage.** Whether GeckoTerminal indexes every pump.fun bonding-curve pool, including ones with almost no trades. CoinGecko's "complete data coverage" claim on https://www.coingecko.com/en/api/launchpads/pump-fun is marketing text, not a documented guarantee.
- **Holders chart depth.** How far back `holders_chart` history goes for Solana tokens.
- **Pages I could not open.** The DEXTools article "Only 1% survive their first week" (404 at the URL I tried), DexScreener launchpad pages (403), GeckoTerminal UI pages, and the docs changelog sub-page for launchpad support (404; the content was confirmed via changelog.md instead).
- **Colosseum project pages.** I did not open them in a browser. Their descriptions come from Colosseum Copilot API records. None of the matched projects won an award.
- **Private dashboards.** Any private or paid Birdeye, Solscan Pro or RugCheck aggregate stats. None turned up in searches; that does not prove none exist.
