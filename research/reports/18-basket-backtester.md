# 18 - Basket Backtester

**Idea:**
Basket Backtester (Track 04 Trading & Financial Markets): For Solana users choosing a Jupiter Basket or designing their own, it backtests the basket under market-cap weights and fixed weights over CoinGecko history, including constituents that later died, and charges each rebalance the price impact implied by real pool depth, so they see return, drawdown and rebalancing drag before depositing.

**One-sentence restatement:**
For a Solana user about to deposit into one of Jupiter's five Baskets (or to hold their own mix of Solana tokens), it replays the basket over CoinGecko price and market-cap history under market-cap and fixed weights, with constituents chosen as of each past date (dead tokens included) and a cost charged on every rebalance (basket fee plus price impact from pool depth), so they can see return, max drawdown and rebalancing drag before depositing.

How specific the user is: a user can be named, but the group is small. On 1-2 Dec 2026 the five Jupiter baskets showed TVL of $57.0K, $51.4K, $35.0K, $33.5K and $30.3K, about $207K combined (https://jup.ag/spot/baskets). Jupiter shows no way to build a custom basket (no create option on the page, and the docs list only the five launch baskets). A user who "designs their own" basket therefore cannot deposit it on Jupiter. They would have to swap by hand or use another protocol such as Symmetry.

---

## Gate verdict: PARTIAL

Nothing I found does the whole job: a Solana basket backtest with point-in-time constituents and a rebalance cost from pool depth. Two existing things cover most of what a user would see on screen, though.

1. **Jupiter already shows a backtest line on every basket page.** From Jupiter's docs: "Before launch, the line is a simulation from the prices of the basket's current tokens", and fees are not included before launch. From launch onward the chart shows "the value of the basket's holdings, after rebalance fees and swap costs". The period selector offers 24H, 7D, 30D, 90D, 1Y and Since Launch.
   Sources: https://docs.jup.ag/user-docs/trade/spot/baskets/explore-baskets.md, https://docs.jup.ag/user-docs/trade/spot/baskets/faq.md, https://jup.ag/spot/baskets/crypto-6
2. **CoinGecko's own tutorial already backtests market-cap-weighted and equal-weighted crypto baskets.** "Backtesting Crypto Trading Strategies with Python" builds equal-weighted, random-weighted, risk-parity, MVO and "custom market-weighted" strategies. The market-weighted one uses historical market caps. All of them rebalance monthly and report total return, Sharpe, Sortino, drawdowns and volatility. It was published 16 Sep 2024 and updated 25 Sep 2026.
   Source: https://www.coingecko.com/learn/backtesting-crypto-trading-strategies-python

**The clearest single difference your version would have:** costs on every rebalance (Jupiter's 0.25% basket fee plus price impact from Solana pool depth) and constituents chosen as of each past date. Jupiter's pre-launch line uses only today's tokens and leaves fees out. The CoinGecko tutorial models no costs and no dead coins.

**Would a user notice it in 10 seconds?** Probably not. Both screens show a performance line. The difference shows only if your line is placed next to Jupiter's and the gap is large. For Crypto 6, which is 78.11% cbBTC (https://jup.ag/spot/baskets/crypto-6), fees, price impact and dead constituents will probably move the line very little. That is my inference and I have not computed it. Solana Blue Chips (PUMP, JUP, RAY, BP, CARDS, JTO, MET, ORCA) is the basket where a gap could show.

A further weakness: the Trading track's own example idea is a "DEX strategy backtester without survivorship bias ... including tokens and pools that have since died" (https://superteam.fun/earn/listing/long-tail-trading-and-financial-markets-with-coingecko-data). So the "dead constituents" angle is the track's suggested hook, and other entrants will use it too.

---

## Closest existing things

| Name | URL | What it does | What it lacks vs your idea |
|---|---|---|---|
| Jupiter Baskets (performance chart) | https://jup.ag/spot/baskets ; https://docs.jup.ag/user-docs/trade/spot/baskets/explore-baskets.md | Five baskets launched 10 Nov 2026: Crypto 6, Solana Blue Chips and Crypto x AI use market-cap weights; MAG7 and 4USD+ use fixed equal weights. Reviewed every 90 days. The chart shows a pre-launch simulation from current tokens' prices, then actual value after rebalance fees and swap costs. Basket fee 0.25% (4USD+ 0.15%) on deposits, withdrawals and automatic trades; "Price impact comes on top." Live, free to view, Solana-native. | Pre-launch line excludes fees and price impact, and uses only current tokens (survivorship bias by construction). No custom baskets. No market-cap vs fixed comparison of the same tokens. Drawdown and rebalancing drag not mentioned in the docs. Selection rule for which tokens join or leave is not published. |
| CoinGecko Learn: "Backtesting Crypto Trading Strategies with Python" | https://www.coingecko.com/learn/backtesting-crypto-trading-strategies-python | Official CoinGecko tutorial. Equal-weight, market-cap-weight (historical market caps), risk parity and MVO portfolios with monthly rebalancing. Reports return, Sharpe, Sortino and drawdown. Published 16 Sep 2024, updated 25 Sep 2026. Free. | Says nothing about transaction costs, slippage or price impact. No dead or delisted coins. Nothing Solana-specific. No Jupiter Baskets. This is a tutorial-copy risk for the core "market-cap vs fixed weights" feature. |
| CoinGecko Learn: "How to Build a Crypto Portfolio Rebalancing Tool with TensorFlow" | https://www.coingecko.com/learn/crypto-portfolio-rebalancing-tensorflow | BTC/ETH two-asset rebalancing suggestions from LSTM price forecasts, using `/coins/{id}/market_chart`. Published 26 Dec 2024, updated 26 Sep 2025. | No historical backtest, costs, dead coins or Solana. |
| Index Factory (GitHub, FrenSurfer/INDEX_CREATOR) | https://github.com/FrenSurfer/INDEX_CREATOR | Web app to "build and backtest custom crypto index baskets" with weights, 1W to 1Y performance and a base-100 chart, using CoinGecko `market_chart`. Created 26 Feb 2026, last push 3 Mar 2026. | Buy-and-hold weighted average with no rebalancing (read in `backend/src/services/calculator.ts`). No costs, no dead coins, 1Y maximum, not Solana-specific. The listed live URL (indexcreator-production-5775.up.railway.app) returned 404, so the app does not appear to be live. |
| weavr (Colosseum Crypto World's Fair, Sep 2026, no prize) | https://colosseum.com/projects/explore/weavr (record read through the Colosseum Copilot API; page not opened) | Submission says an AI agent "suggests a mix, backtests it and deploys a portfolio that auto rebalances". Tags Ethereum and Solana. | Repo private. Live status unverified. No evidence it uses point-in-time constituents or a price-impact model. Not focused on Jupiter Baskets. |
| Portfolio Optimization via API (Colosseum Cypherpunk, 2025, no prize) | https://colosseum.com/projects/explore/portfolio-optimization-via-api (record read through the Copilot API) | API for SPL-token portfolio weights (risk parity, max Sharpe) that returns "historical backtesting data" and VaR, over a database of 4,400+ tokens. | Developer API, not a pre-deposit tool. Repo private. Live status unverified. No stated cost model or dead-token handling. |
| Symmetry | https://www.symmetry.fi/ | Solana basket infrastructure: custom weights, up to 100 assets, rebalancing via Dutch auctions with slippage settings. "V3 Mainnet is Live in Beta" (17 Apr 2026). Free "Basic analytics & explorer" tier. | No backtest or simulated history mentioned on the homepage. |
| Portfolio Visualizer (Backtest Portfolio) | https://www.portfoliovisualizer.com/backtest-portfolio | General portfolio backtester with rebalancing schedules and bands. Crypto only through index symbols ^BTC, ^ETH, ^ADA, ^DOGE, ^USDT and ^XRP. | No Solana tokens seen. Its own text says returns "do not reflect trading costs". No DEX depth. Free tier not confirmed. |
| HodlBot | https://www.hodlbot.io/ | CEX index bot. Claims backtests ("see how it performed in the past"), top-N indexes and automatic rebalancing. 7-day free trial, then paid. Blog posts dated July 2026. | Binance-centred. No Solana mention. No DEX price impact or dead-coin handling stated. |
| nardew/bci-simulator (GitHub) | https://github.com/nardew/bci-simulator | Simulates Bitpanda Crypto Index monthly market-cap rebalancing against buy-and-hold. Last push 7 Jan 2021. | Abandoned. Not Solana. Price impact not mentioned in the part of the README I read. |
| thewhitelisted/baskets (GitHub) | https://github.com/thewhitelisted/baskets | Custom baskets of stocks, ETFs, crypto and Polymarket with rebalance none/monthly/quarterly/annual, plus risk and factor analytics. Created 20 Nov 2026. | Crypto comes from Yahoo (major coins only). No Solana tokens, no DEX costs, no dead coins. |
| backtest-kit/backtest-index-fund (GitHub) | https://github.com/backtest-kit/backtest-index-fund | Quarterly equal-weight top-20 Binance USDT index backtest with a BTC trend gate. Created Oct 2026. | Binance and Yahoo data. Not Solana. Not a user-facing basket checker. |
| BIT10 SOL, Axis, SolIndex, SolutioFi, DeMutual, PotBot, Cesto (Colosseum) | e.g. https://colosseum.com/projects/explore/bit10-sol , https://colosseum.com/projects/explore/cesto-(prev-lomen) (Copilot API records) | Solana index or basket products. Cesto won a $10K Frontier award; its pitch was Figma mockups per Copilot's summary. BIT10 claims its index "historically outperform[ed] SOL and BTC over 5 years". | These are basket issuers, not independent backtesters. None found modelling dead constituents or rebalance price impact. cesto.co returned 429, so its live product was not checked. |

Checked and not a match:
- CoinGecko Portfolio (https://www.coingecko.com/en/portfolio): tracking and P&L only.
- Velvet Capital (https://velvet.capital/): no basket backtest mentioned.
- CoinGecko MCP Hackathon 2025 winners (https://www.coingecko.com/learn/mcp-hackathon-winners-2025): no basket backtester. The closest is a trading simulator with a "What If" calculator.
- Long Tail Builder Kit recipes (https://faint-thicket-5vqq.here.now/shared/recipes.js): four recipes (consumer-wallet, market-agent, trading-screener, rwa-analytics). None backtests, weights or rebalances.
- No Long Tail repo created 1-2 Dec 2026 that GitHub search returned is a basket backtester. About 15 Long Tail repos were listed, mostly radars, recaps and due-diligence agents.

---

## Searches run

The web search budget ran out after one query. These are all the searches I ran or tried:

**WebSearch**
1. "Jupiter Baskets Solana launch" (ran).
2. "crypto portfolio backtest rebalancing tool market cap weighted vs equal weight": blocked by the search budget, not run.
3. "Symmetry Finance Solana basket backtest": blocked, not run.

**Colosseum Copilot project search** (corpus synced 1 Dec 2026)
1. "backtest token basket index portfolio market-cap weighted fixed weights rebalancing historical performance" (diversified)
2. "portfolio backtesting simulator historical returns drawdown rebalancing crypto basket"
3. "index basket thematic portfolio rebalancing Solana tokens" (winners only)
4. "survivorship bias backtest including dead delisted tokens with slippage and price impact from pool liquidity"
5. "index fund backtest historical performance comparison market cap weighting vs equal weighting crypto" (winners only)
6. Detail lookups: weavr, portfolio-optimization-via-api, cesto, bit10-sol, axis-1.

**GitHub repository search (gh CLI)**
- No results: "crypto portfolio backtest rebalancing", "crypto index backtest", "coingecko portfolio backtest", "crypto basket backtest", "survivorship bias crypto backtest", "rebalancing backtest crypto", "crypto index fund rebalance simulation", "portfolio backtest crypto", "coingecko backtest", "market cap weighted crypto", "coingecko backtest created:>2026-11-20".
- Returned results: "solana basket", "token basket rebalance simulator", "crypto rebalancing", "rebalancing backtest", "crypto index", "token basket", "jupiter basket", "jupiter baskets", "basket created:>2026-11-09", "baskets created:>2026-11-09", "backtest solana created:>2026-11-01", "coingecko hackathon created:>2026-11-25", "long tail coingecko", "long tail backtest", "backtester created:>2026-11-25", "index backtest created:>2026-10-01", "coingecko basket", "coingecko portfolio created:>2026-11-25", "survivorship created:>2026-11-01", "rebalance solana created:>2026-11-01", "superteam backtest".

**CoinGecko tutorials**
- Scanned all 9 pages (161 articles) of https://www.coingecko.com/learn/category/api by title.
- Opened the three backtest and rebalancing tutorials.
- Scanned https://docs.coingecko.com/llms.txt, plus the Trading and Portfolio Tracking guides.

**Direct product and page checks**
- Jupiter: baskets page, the Crypto 6 page, and the Baskets docs (overview, explore, reviews and rebalances, fees, FAQ). Decrypt, Solana Compass and FXStreet launch coverage.
- Others: Symmetry, Portfolio Visualizer, testfol.io (only the title loaded), HodlBot, Velvet, CoinGecko Portfolio, the CoinGecko failed-coins study, the Superteam Trading track page, the Builder Kit and recipes.
- Failed to load: Shrimpy (404 on shrimpy.io and www.shrimpy.io), Step Finance (DNS did not resolve), cesto.co (429), Index Factory live URL (404).

---

## CoinGecko endpoints

All doc pages below were opened at docs.coingecko.com on 2 Dec 2026. The Analyst plan covers every row.

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /coins/{id}/market_chart/range` | price, `market_caps`, `total_volumes` time series (source of market-cap weights) | All paid plans; Basic limited to the past 2 years, Analyst+ full range | Hourly from 30 Jan 2018 (`interval=hourly`, any 100 days per call). Daily above 90 days. Start of daily history not stated. | Confirmed in docs (reference/coins-id-market-chart-range.md) |
| `GET /coins/{id}/contract/{contract_address}/market_chart/range` | Same series, looked up by Solana mint address | Same as above | Same as above | Confirmed in docs |
| `GET /coins/{id}/ohlc/range` | OHLC candles | Analyst+ | From 9 Feb 2018. Daily up to 180 days per call, hourly up to 31 days per call. | Confirmed in docs |
| `GET /coins/{id}/history?date=` | Price, market cap and volume snapshot at 00:00 UTC on a date | Basic 2 years, Analyst+ full range | Per date | Confirmed in docs |
| `GET /coins/list?status=inactive` | IDs of coins no longer listed on CoinGecko (dead constituents) | Analyst+ | List only, no history | Confirmed in docs. Whether `market_chart` still returns history for inactive IDs: **could not confirm** |
| `GET /coins/markets?category=` | Current price and market cap of coins in a category | No Analyst badge in the endpoint overview | Current snapshot only | Confirmed in docs. No historical category membership endpoint found. |
| `GET /coins/categories/list`, `GET /coins/categories` | Category IDs and current category market data | All | Current only | Confirmed in docs |
| `GET /coins/megafilter` | Current coin screen by market cap, volume, FDV, category, platform | Analyst+ | Current only | Confirmed in docs |
| `GET /coins/{id}/tickers?depth=true` | `cost_to_move_up_usd` and `cost_to_move_down_usd` (2% depth) per ticker, CEX and DEX | No Analyst badge in the overview | Current only | Confirmed in docs that the `depth` parameter exists. Whether DEX tickers carry depth: **could not confirm** |
| `GET /onchain/networks/solana/tokens/{address}/pools` | Top pools for a token with `reserve_in_usd` and volume; `include_inactive_source` | All (pages beyond 10 need Analyst) | Current snapshot | Confirmed in docs |
| `GET /onchain/networks/solana/pools/{pool_address}?include_composition=true` | `reserve_in_usd`, base and quote token balances | All | Current only | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{address}` | `total_reserve_in_usd` across all pools; `include_inactive_source` | All | Current only | Confirmed in docs |
| `GET /onchain/networks/solana/pools/{pool_address}/ohlcv/{timeframe}` | Pool OHLCV | Basic: 6 months. Analyst+: Sep 2021 to present. | From Sep 2021 or the pool's tracking start; 6 months per call | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{token_address}/ohlcv/{timeframe}` | OHLCV from the token's most liquid pool; `include_inactive_source` | Analyst+ | From Sep 2021 or the pool's tracking start | Confirmed in docs |
| `GET /onchain/networks/solana/pools/{pool_address}/trades/range` | Trades within a window of at most 30 days (could support an empirical price-impact estimate) | Analyst+ | Start of history not stated | Endpoint confirmed. History depth: **could not confirm** |
| `GET /onchain/networks/solana/pools/{pool_address}/liquidity_events` | Liquidity add and remove events | Analyst+ | **From May 2026 only. PumpSwap and Meteora DAMM v2 only.** | Confirmed in docs |
| `GET /onchain/wallets/{address}/balances` | Current wallet holdings (to import a basket) | Analyst+ | Current only | Confirmed in docs; Solana listed |

**Data gap that matters:** I found no endpoint that returns historical pool depth or reserves. Depth is a current snapshot only. The one depth-history proxy, liquidity events, starts in May 2026 and covers two DEXes. Circulating-supply history is Enterprise-only, but `market_caps` in `market_chart` covers what weighting needs.

---

## Hardest part

Building a rebalance cost for past dates that you can defend.
- CoinGecko gives only today's pool reserves and today's 2% CEX depth. Depth history (liquidity events) starts in May 2026 and covers only PumpSwap and Meteora DAMM v2.
- So the cost of a 2024 rebalance has to be estimated, either by applying today's depth or by building a volume-based proxy.
- Today's depth is zero for tokens that died, so the dead-constituent feature and the cost feature work against each other.
- Reserve-based price impact is wrong in both directions. Concentrated-liquidity pools (Orca, Raydium CLMM, Meteora DLMM) do not behave like their TVL, and Jupiter splits a trade across pools.
- Checking the model needs hand comparison against real Jupiter quotes, which is your constraint (2).
- The second-hardest part is point-in-time constituents. No historical category membership endpoint was found, and the docs do not confirm that `market_chart` serves inactive coin IDs.

## Strongest objection

"Jupiter already draws a simulated history line on every basket page, and CoinGecko's own tutorial already backtests market-cap-weighted against equal-weighted baskets with monthly rebalancing and drawdowns. What you add is a price-impact charge built on today's liquidity applied to past dates, which nobody can verify, and dead constituents that Jupiter's baskets don't contain. Jupiter has not published its token-selection rule, so any 'point-in-time' version of Solana Blue Chips is your invented rule, not Jupiter's. For the actual user, it's a slightly different line based on assumptions, for a product holding about $207K."

---

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 3 | A real gap exists: Jupiter's pre-launch line excludes fees, and "price impact comes on top" (docs explore-baskets.md, fees.md). But the five baskets hold about $207K combined and custom baskets cannot be deposited on Jupiter (jup.ag/spot/baskets). |
| Finishability | 3 | No user funds are held, and price history is deep (market chart full range on Analyst, pool OHLCV from Sep 2021). But the cost model needs hand checks against Jupiter quotes (constraint 2) and historical depth does not exist (constraint 5). |
| CoinGecko data at work | 4 | Every number comes from CoinGecko endpoints confirmed in the docs: `market_chart/range` market caps for weights, `coins/list?status=inactive`, token OHLCV with `include_inactive_source`, and pool `reserve_in_usd` and composition. |
| Differentiation | 2 | Jupiter's simulated chart (explore-baskets.md) and CoinGecko's market-weighted backtest tutorial already cover the visible core. Survivorship is the track's own example hook. |
| Solana integration | 2 | The app executes nothing, deploys no program and sends no transaction. Solana appears only as Solana token and pool data read through CoinGecko, plus optional wallet import through CoinGecko's wallet endpoint. I found no Jupiter Baskets API in the docs to read basket composition. |
| Demo story | 3 | "Jupiter's line vs. our after-cost, dead-coins-included line" is a clear 3-minute story. Whether the gap is large enough to show is unproven, and Crypto 6 is 78% cbBTC. |
| Attention | 2 | Small audience: about $207K TVL across all five baskets three weeks after launch. I found no complaints or demand signals, but the search budget prevented looking on X or Reddit. |

---

## What you could not verify

- **Social and community sources were not searched.** WebSearch was exhausted after one query, so I could not search X, Reddit, Discord or news for third-party Jupiter Baskets analytics or backtesters built after 10 Nov 2026. A tool like that would be missed by this report.
- **Big tools not checked:** Birdeye, DexScreener, GeckoTerminal, Phantom, Solscan, RugCheck and Squads were not opened. Step Finance's domain did not resolve. Shrimpy returned 404. testfol.io loaded only its title. cesto.co returned 429.
- **Live status unverified** for weavr, Portfolio Optimization via API and Cesto. The repos for the first two are private.
- **Jupiter Baskets details:** who selects basket tokens and by what rule; whether custom baskets or a Baskets API exist; whether the pre-launch simulation uses current market-cap weights or historical ones. The docs say only "from the prices of the basket's current tokens".
- **Dead-coin and category coverage in the CoinGecko docs:**
  - Whether `/coins/{id}/market_chart` returns data for inactive coin IDs.
  - Whether any historical category-membership data exists.
- **History depth in the CoinGecko docs:**
  - The start date of daily `market_chart` history.
  - The history depth of `/pools/{pool}/trades/range`.
  - Whether `/coins/{id}/tickers?depth=true` carries depth for Solana DEX tickers.
- **Constituent history length:** listing dates and history length for basket constituents such as BP, CARDS, MET and PUMP. If several are under 1-2 years old, a "1Y" backtest of Solana Blue Chips is barely longer than Jupiter's own chart.
- **Size of the gap:** whether fees, price impact and dead constituents change the result enough to show. Nothing was computed.
- **Academic sources:** I found no academic study on crypto survivorship bias. The only related source opened was CoinGecko's study saying 53.2% of GeckoTerminal-listed tokens have failed (published 11 Jan 2026, https://www.coingecko.com/research/publications/how-many-cryptocurrencies-failed). It concerns long-tail tokens, not blue-chip basket constituents.
- **Colosseum links:** project pages were cited from Copilot API records and were not opened in a browser.
