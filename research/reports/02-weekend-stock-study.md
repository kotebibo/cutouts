# 02 - Weekend tokenized-stock data story

Research date: 2 December 2026. All URLs below were opened in this session unless marked "search result only".

## Idea:
Weekend tokenized-stock data story (Track 01 Analytics). A shareable live study, not a trading tool, of whether weekend prices of tokenized stocks on Solana predict the stock's reopening price, after trading costs and against futures and bitcoin baselines.

## One-sentence restatement:
For crypto-native holders of Solana xStocks who watch the weekend price (and the crypto analysts or journalists who write about it), it scores every weekend's Sunday token price against Monday's actual open, net of trading costs and next to futures and bitcoin baselines, so they can tell whether the weekend price says anything about Monday that the futures market doesn't.

The user is weak. Because the idea is explicitly "not a trading tool", the person who acts on the answer is unclear. In practice the audience is researchers and journalists, and Bitquery has already given them this answer (see below).

## Gate verdict: PARTIAL (borderline EXISTS on the research question)

- The core research question has already been answered and published. Bitquery, 3 Nov 2026: "Tokenized stocks on weekends: 54% vs 55% for guessing up". It covers 121 stocks over 17 weekends and 5 chains, including Solana xStocks. Its result: Sunday token prices called the direction of 54% of Monday opens, against 55% for "always up". CryptoSlate covered it on 5 Nov 2026.
- A free live board of current weekend gaps (tokens plus Hyperliquid stock perps) also exists: Weekend Gap Board. It has no history and does no scoring.
- Neither one is a live, Solana-specific scorecard with futures and bitcoin baselines and cost adjustment. Bitquery states outright: "We did not compare token prices with stock futures", includes no bitcoin baseline, and has no cost model.
- **The clearest single difference:** a live, weekly-updated scoreboard that puts the Solana Sunday price next to the reopened-futures and bitcoin baselines, net of measured trading costs.
- **Would a user notice it in 10 seconds?** Probably not. The topic, framing and likely headline ("about a coin flip") match Bitquery's article. The added baselines read as extra columns, not a different product. A reader would notice only if the headline row were the futures-vs-token comparison. Bitquery's own timeline already suggests the outcome: tokens cover about 10% of Monday's move by 6pm Sunday and about 85% by 9am Monday, after futures reopen.

## Closest existing things

| Name | URL | What it does | What it lacks vs. this idea |
|---|---|---|---|
| Bitquery, "Tokenized stocks on weekends: 54% vs 55% for guessing up" (3 Nov 2026) | https://bitquery.io/investigations/tokenized-stocks-weekend-prices-monday-open | Static study. Covers 121 stocks, 17 weekends, 791 Monday opens. Sunday price is read just before 6pm ET. Baselines are coin toss, always-up and no-change. Chains: BNB, Base, Robinhood Chain, Solana, Ethereum. Issuers include xStocks. Free to read. | No futures baseline (stated explicitly). No bitcoin baseline. No trading costs. Not live. Not Solana-specific. Does not use CoinGecko (prices from Yahoo and Nasdaq). |
| Bitquery, "Tokenized stocks trade all weekend. Most of Monday's move still arrives overnight" (5 Oct 2026, updated 3 Nov) | https://bitquery.io/investigations/tokenized-stocks-weekend-trading | Static study. Covers 13 weekends and 132 stocks, with checkpoints at 6pm Sunday, 8pm Sunday, 3am Monday and 9am Monday. By 6pm Sunday the token has covered about 10% of the move; by 9am Monday about 85%. xStocks covered about 7% by Sunday. | Futures are used only for timing, not scored. No bitcoin baseline, no costs, not live. xStocks covers only the last 4 weekends. |
| CryptoSlate coverage (5 Nov 2026) | https://cryptoslate.com/weekend-stock-tokens-predict-monday-open-but-guessing-up-scores-55/ | News write-up of the Bitquery study. Shows the topic already got mainstream crypto-media pickup. | Reporting only. Notes "no cost-adjusted strategy" and no futures benchmark. |
| Weekend Gap Board | https://weekend-gap-board.pages.dev/ (MCP listing: https://glama.ai/mcp/connectors/dev.pages.weekend-gap-board/weekend-gap-board) | Free, live board. Shows the weekend gap of tokenized US stocks (xStocks, Ondo, bStocks, Remora, Robinhood) against a Friday 16:00 ET reference, the Hyperliquid HIP-3 perp gap beside it, and cross-venue funding. Has a JSON API and MCP. Last tested 1 Dec 2026. | No history and no backtest. Does not score gaps against the Monday open. No futures or bitcoin baseline, no costs. "History" is only on a paid-tier waitlist. Does not name Solana or CoinGecko. |
| Apify actor "Tokenized Stock Weekend Moves vs the Stock" (US Tech Automations) | https://apify.com/usta/tokenized-stock-weekend-moves | Weekly dataset. For each token (xStocks, Ondo, bStocks) it gives the Friday close, weekend high and low, and Monday open against the stock's Friday close and Monday open. Token prices come from the CoinGecko public API, stock prices from the Yahoo chart API. Last sealed week was 13 Oct 2026. | Paid ($0.10 per row). No prediction scoring, baselines or costs. Not a shareable story. Only 2 users. Uses CoinGecko, so it already shows the "CoinGecko plus Yahoo weekend rows" pipeline. |
| xa-v1/xstocks-tracking (GitHub, R) | https://github.com/xa-v1/xstocks-tracking | Academic-style repo on xStocks tracking error on Kraken (Aug 2025 to 9 Oct 2026). Includes a weekend analysis with checkpoint prices, weekend regressions, a "forecast benchmark", and bitcoin checkpoint prices. | Kraken, not Solana. Static code, 0 stars. No live output. Futures not mentioned. |
| Jefersolitario/tokenized-stocks-arbitrage (GitHub) | https://github.com/Jefersolitario/tokenized-stocks-arbitrage | Tests whether Hyperliquid and Binance stock tokens converge to the Monday open, with explicit fees (Hyperliquid taker bps). Backtest over 29 weekends, plus a paper trade on 22 Nov 2026. | A trading strategy, not a public study. Not Solana. No futures or bitcoin baseline. 0 stars. No public dashboard URL. |
| RedStone "Tokenized Stocks 2026" report (6 Oct 2026) | https://www.redstone.finance/research/tokenized-stocks-2026/ | Covers 449 trade.xyz market-weekends: the Sunday-evening perp price called Monday's open direction 65% of the time. Also cites a 199-weekend study where the last perp price beat Friday's close 78.4% of the time. | Hyperliquid perps, not Solana spot tokens. Baseline is chance only. No costs. Static. |
| Four Pillars, "Can Hyperliquid's weekend trading predict Monday opens for Korean stocks" (9 Jun 2026) | https://research.4pillars.io/en/research/can-hyperliquids-weekend-trading-predict-monday-opens-for-korean-stocks | Covers 62 weekend observations. 73.8% correct overall. Compares against always-up and always-down baselines. | Korean stocks and Hyperliquid perps. No costs. Static. |
| Blockworks "The Breakdown" (8 Mar 2026) | https://mail.blockworks.com/p/everybody-s-trading-on-the-weekend | Reports that Hyperliquid weekend prices predicted Monday gap direction about 90% of the time across 9 weekends and 35 assets. | Hyperliquid only. No costs, futures or bitcoin baseline. Newsletter. |
| CoinGecko Learn (Tiger Research), "2026 Tokenized Stock Market: The Rise of Perpetual Futures" (11 Jun 2026) | https://www.coingecko.com/learn/tokenized-stock-perpetuals-price-discovery | Hosted by CoinGecko. Friday-close to Monday-open perp direction matched 93% for Samsung and 87% for SK Hynix. | Korean perps. No Solana. Static. It does show CoinGecko already publishes the weekend-prediction theme. |
| CoinGecko tutorial, "How to Track Gold, Silver & Tokenized Commodities 24/7 Including Weekends" (updated 14 Sep 2026) | https://www.coingecko.com/learn/track-weekend-gold-price-tokenized-commodities | Official CoinGecko tutorial with code (cg-growth/content). Builds a "weekend gap overlay chart" for PAXG using `/rwas`, `/coins/{id}/market_chart` and `/ohlc/range`. | Commodities only. No reopen-prediction test. No Solana. A weekend gap chart alone would look tutorial-derived. |
| CoinGecko tutorial, "Track tokenized stocks RWA data" (24 Jul 2026, updated 14 Oct) | https://www.coingecko.com/learn/track-tokenized-stocks-rwa-data | Official tutorial. Discovers xStocks, pulls Solana pools, OHLCV, holders and trades, and streams over WebSocket. Uses Tesla and Nvidia xStock on Solana as examples. | No weekend or Monday-open analysis. Overlaps heavily with this idea's data plumbing. |
| CoinPaprika, "Do Tokenized Stocks Track the Real Share Price?" (6 Oct 2026) | https://coinpaprika.com/education/tokenized-stocks-price-tracking/ | One weekend, 4 tickers (xStocks and Ondo). Weekend drift called direction on all 4 and captured 44 to 95% of Monday's move. Lists Kraken fees. Says no continuously updated cross-issuer tracker exists. | One-off and static. No baselines. Chain not named. |
| Finance Magnates / Binance Research bStocks data (11 Sep 2026) | https://www.financemagnates.com/thought-leadership/the-convergence-trade-nobody-planned-on-chain-fridays-to-nyse-mondays/ | bStocks captured a median 92% of the Monday gap over 7 weekends. Direction hit rate rises with gap size. | BNB/Binance, not Solana. No costs or baselines. Static. |
| Treasures Finance blog (27 May 2026) | https://treasures.io/blog/tokenized-stocks-weekend-trading | Explainer citing Cong et al. (weekend token moves anticipate Monday returns). Uses CoinGecko snapshots of NVDAon over one weekend. | No systematic test. Static. |
| Everstrike blog (15 Nov 2026) | https://blog.everstrike.io/tokenized-stock-arbitrage-trading-the-weekend-gap-before-mondays-open/ | Argues weekend tokens drift with bitcoin and converge at the Monday open. Discusses the ES futures reopen hedge and funding costs. | Illustrative numbers only. No data study. Not Solana. |
| Kaitao Lin (WFE), 61 xStock pairs (Substack summary, 8 Oct 2026) | https://mlquants.substack.com/p/one-instrument-two-technologies-price | Daily cointegration study. The underlying stock leads price discovery. | Daily data. Does not address weekend-to-Monday (paywalled beyond the preview). |
| Osiyomeoh/weekend-markets (Stocklana 2026) | https://github.com/Osiyomeoh/weekend-markets | Solana devnet "gap cover" prediction market on the Monday open, settled by Pyth. Includes a 46-opening close-to-open stat. | A financial product, not a study. Does not test prediction. No CoinGecko. |
| Stocklana hackathon results (Solana Foundation, Sep 2026) | https://hackathons.solana.com/hackathons/stocklana | 604 submissions on tokenized stocks. Winners: options, spending, agents, Tearsheet (pre-IPO price page). | No winner on weekend or Monday-open analytics was found. That is a gap, but the space was heavily mined. |
| CMC Research Dune dashboard (xStocks and Ondo GM) | https://dune.com/cmc_research/tokenized-equities-dashboard-stocks-only-xstocks-ondo-gm | TVL, volume and holders for xStocks and Ondo. | No weekend-versus-Monday analysis seen (page partially read). |

Searches for features inside Jupiter, Birdeye, DexScreener, GeckoTerminal, Phantom, Solscan, Step Finance, RugCheck and Squads found nothing that scores weekend prices against the Monday open. Phantom's help page only warns that token prices may differ from the stock price (search result only). Not finding it is not proof it doesn't exist.

## Searches run
1. tokenized stocks weekend price predict Monday open study
2. xStocks weekend trading price discovery Monday gap analysis
3. "weekend" tokenized equities price discovery research Kaiko OR Galaxy OR "Glassnode" 2026
4. 0xArchive Hyperliquid weekend perp price Monday open study 78.4%
5. weekend gap tracker tokenized stocks live dashboard xStocks vs Monday open
6. dune dashboard xStocks Solana weekend premium discount
7. github tokenized stocks weekend Monday open backtest xStocks futures
8. Colosseum hackathon xStocks tokenized stocks analytics project weekend
9. Superteam Earn tokenized stocks xStocks bounty winners dashboard (no relevant result)
10. CoinGecko research tokenized stocks weekend price vs underlying premium 2026
11. Jupiter xStocks weekend market closed reference price premium indicator (nothing Jupiter-specific)
12. CoinGecko API tutorial tokenized stocks xStocks
13. does the weekend price of TSLAx tell you where Tesla opens Monday (plain-user wording; nothing relevant)
14. arena.colosseum.org tokenized stocks weekend gap price discovery project (no Colosseum Arena result)
15. Birdeye OR DexScreener OR GeckoTerminal tokenized stock premium to underlying weekend xStocks feature (no feature found)
16. tokenized stocks weekend price vs CME futures vs bitcoin baseline Monday open after fees (no cost-adjusted futures/BTC comparison found)
17. Superteam Earn CoinGecko "Long Tail" hackathon Solana (listing not found)
18. CoinGecko API hackathon winners Solana tokenized stocks analytics 2026
19. coingecko.com RWA page tokenized Nvidia price issuers xStocks Ondo comparison stock price
20. Phantom wallet stocks weekend trading price differs underlying "market closed" xStocks Solana 2026
21. Solscan OR "Step Finance" OR RugCheck OR Squads tokenized stocks xStocks weekend price underlying tracking feature (nothing found)

Plus direct reads of CoinGecko docs (llms.txt, RWA, market_chart/range, ohlc/range, onchain OHLCV, trades/range, derivatives, changelog) and CoinGecko Learn tutorials.

## CoinGecko endpoints

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /onchain/networks/{network}/pools/{pool_address}/ohlcv/{timeframe}` | OHLCV for one pool (e.g. a Raydium xStock/USDC pool on `solana`). Timeframes: day, hour, minute (1/5/15), second. Max 1000 candles per call. Intervals with no swaps are skipped unless `include_empty_intervals=true`. | Basic: past 6 months. Analyst+: full. | Analyst: "September 2021 to present, depending on pool tracking start". Max 6-month range per call; page with `before_timestamp`. | Confirmed in docs (https://docs.coingecko.com/reference/pool-ohlcv-contract-address.md) |
| `GET /onchain/networks/{network}/tokens/{token_address}/ohlcv/{timeframe}` | OHLCV from the token's most liquid pool. Same timeframes. `include_inactive_source` option. | Analyst, Lite, Pro, Enterprise only | September 2021 onward, depending on pool tracking start. 6-month max per call. | Confirmed in docs (https://docs.coingecko.com/reference/token-ohlcv-token-address.md) |
| `GET /onchain/networks/{network}/pools/{pool_address}/trades/range` | Individual trades with timestamp, tx hash, buy/sell side, USD price, volume and anomaly flag. Can be used to estimate realized spread and trading costs around the Sunday cutoff. | Analyst, Lite, Pro, Enterprise | Max 30 days per request. Overall history depth is not stated. | Endpoint and plan confirmed in docs (https://docs.coingecko.com/reference/pool-trades-contract-address-range.md). History depth could not be confirmed. |
| `GET /onchain/networks/{network}/tokens/{token_address}/trades/range` | Token-level version of the same. | Analyst+ (changelog, 7 Sep 2026: "up to 30 days per request") | Not stated | Confirmed via changelog only (https://docs.coingecko.com/changelog.md). Endpoint page not opened. |
| `GET /coins/{id}/market_chart/range` | Aggregated (CEX plus DEX) price, market cap and volume for an xStock coin ID, and for `bitcoin` as a baseline. `interval=hourly` gives any 100 days per request. 5m and 1m are Enterprise only. | Basic: 2 years. Analyst+: full range. | Hourly from 30 Jan 2018 (bounded in practice by the token's listing date) | Confirmed in docs (https://docs.coingecko.com/reference/coins-id-market-chart-range.md) |
| `GET /coins/{id}/ohlc/range` | OHLC candles, daily or hourly (31 days and 744 candles per request for hourly). Usable for bitcoin and xStock coin IDs. | Analyst, Lite, Pro, Enterprise | From 9 Feb 2018 | Confirmed in docs (https://docs.coingecko.com/reference/coins-id-ohlc-range.md) |
| `GET /rwas/{id}/market_chart` | Aggregated onchain tokenized-market price, market cap and volume across all issuers for one stock (e.g. `nvidia`). The docs say values "reflect the aggregated onchain tokenized market, not the underlying asset's spot market". | Basic (2 years), Analyst+ full | Stocks from 1 July 2025. **Hourly only for the past 100 days**; older data is daily (00:00 UTC), which cannot give a Sunday-evening snapshot. | Confirmed in docs (https://docs.coingecko.com/reference/rwas-id-market-chart.md) |
| `GET /rwas/{id}` (with `tokens=true`) | Metadata plus the list of issuer tokens with `platforms` contract addresses (mapping a stock to its Solana mint) and tokenized market data. | Not stated on page (Pro API) | Current only | Endpoint confirmed in docs (https://docs.coingecko.com/reference/rwas-id.md). Plan and whether Solana mints appear could not be confirmed. |
| `GET /rwas/list?asset_type=stock` | All RWA IDs, including non-tokenized ones (since 18 Nov 2026). | Not stated on page | n/a | Endpoint confirmed in docs (https://docs.coingecko.com/reference/rwas-list.md). Plan could not be confirmed. |
| `GET /rwas/{id}/tickers?depth=true` | Per-venue tickers (CEX and DEX) with `bid_ask_spread_percentage` and 2% depth (`cost_to_move_up_usd`/`down`). Gives current trading-cost inputs. | Basic, Analyst, Lite, Pro, Enterprise | **Current snapshot only.** No historical spreads. | Confirmed in docs (https://docs.coingecko.com/reference/rwas-id-tickers.md). Solana DEX coverage not confirmed (example shows Uniswap V3). |
| `GET /derivatives?rwa_ids=...` and `GET /derivatives/underlyings` | Current stock-perp tickers and underlying aggregates: price, funding, open interest. | `/derivatives/underlyings`: Analyst+. `/derivatives`: not stated. | **Current only.** No history. Cannot serve as a historical futures baseline. | Confirmed in docs (https://docs.coingecko.com/reference/derivatives-tickers.md, https://docs.coingecko.com/reference/derivatives-underlyings.md) |
| `GET /coins/markets?category=...`, `GET /coins/{id}`, `GET /onchain/networks/{network}/tokens/{address}/pools` | Discovering xStocks, their Solana contract addresses (`detail_platforms`), and their pools. | Demo or higher per tutorial | n/a | Seen in the CoinGecko tutorial (https://www.coingecko.com/learn/track-tokenized-stocks-rwa-data). Docs pages not opened, so could not confirm in docs. The category ID `xstocks-ecosystem` came from a search snippet only (unverified). |

**Data gaps that CoinGecko does not fill (from the docs and the tutorial):**
- **Monday official open of the underlying stock.** The RWA docs say the data is not the underlying spot market, and the RWA tutorial says a third-party provider such as Finnhub is needed.
- **CME index futures at Sunday 6pm ET and Monday 9:30 ET.** Not in CoinGecko. CoinGecko's derivatives endpoints are current-only and cover crypto-venue stock perps, not CME.
- **Historical bid/ask spreads.** These would have to be inferred from trade-level data.

## Hardest part
Building a defensible weekend panel where the reference side comes from outside CoinGecko. Two inputs are needed:
- The Monday official opening print for each stock.
- Index futures prices at the same Sunday and Monday checkpoints.

I found no confirmed free source for historical intraday CME futures. That is constraint (3): third-party access.

The panel must then be joined to gappy Solana pool candles (no-swap intervals are skipped) at a fixed Sunday cutoff, and every weekend needs hand-checked corrections for xStocks multipliers and dividends, splits, ex-dates, Monday holidays and DST shifts. That is constraint (2): correctness verified by hand. Bitquery had to drop split and ex-dividend Mondays, plus MSTR and COIN, for the same reasons.

There is also a history limit, constraint (5). Solana xStocks weekend liquidity was thin until recently: median weekend-day volume was $2.4M in July 2026 and $55.2M in September 2026 (https://cryptobriefing.com/xstocks-weekend-dex-volume-surges/). Bitquery's xStocks sample covered only the last 4 weekends of its window. A cost-adjusted, Solana-only test may therefore have roughly 10 to 15 usable weekends. Only 2 new weekends (6-7 Dec, 13-14 Dec) fall inside the build window, so "live" adds very little evidence during judging.

## Strongest objection
"Bitquery published this study a month ago. It covers 121 stocks and Solana xStocks, and the answer was 54% against 55% for 'always up'. CryptoSlate covered it. Your version adds futures and bitcoin columns. Bitquery's own timeline already shows futures doing the price discovery: about 10% of the move is priced by 6pm Sunday and about 85% by 9am Monday. So the futures result is predictable. And the numbers that decide the verdict, the stock open and the futures, don't come from CoinGecko. What is new here, and how is CoinGecko driving it?"

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 2 | It is explicitly not a trading tool, so no user acts on it. The research audience already has Bitquery's answer (https://bitquery.io/investigations/tokenized-stocks-weekend-prices-monday-open). |
| Finishability | 3 | The token-side history exists (RWA stocks from 1 Jul 2025; Solana pool OHLCV on Analyst). But futures intraday history and official opens need third-party sources I could not verify, weekend corporate actions need hand checks, and liquid Solana weekend history is short. |
| CoinGecko data at work | 3 | CoinGecko can supply Solana pool and token OHLCV, trades/range, bitcoin hourly history and current spreads (confirmed in docs). The reference side, stock opens and futures, is not in CoinGecko per its own RWA docs and tutorial. |
| Differentiation | 2 | Bitquery's study, Weekend Gap Board (live gaps), an Apify actor (CoinGecko plus Yahoo weekend rows), and two GitHub repos (bitcoin checkpoints; cost-aware backtest) each cover large parts of this. |
| Solana integration | 2 | Solana use would be reading Solana DEX pool data through CoinGecko's onchain API. There is no wallet, transaction or program, and the "onchain" part is indirect. |
| Demo story | 3 | "Sunday token vs futures vs BTC vs always-up, after costs" is easy to show in 3 minutes, but the punchline is already public and probably favors futures. |
| Attention | 3 | The topic drew CryptoSlate coverage for Bitquery (https://cryptoslate.com/weekend-stock-tokens-predict-monday-open-but-guessing-up-scores-55/), but a replication with the same headline is less likely to be screenshotted. No proof for a higher score. |

## What you could not verify
- **SSRN paper by Cong, Landsman, Rabetti, Zhang and Zhao** (https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5937314): returned 403, so its weekend methodology and baselines are unread. The Bank of Finland slide PDF (rabetti_sra2026) downloaded but could not be parsed.
- **Other studies that would not load:**
  - Allium "When Wall Street Sleeps" (403)
  - DefiLlama "bStocks After Hours" (403)
  - Messari/Blockworks Hyperliquid weekend report (redirect, then 429)
  - Blockworks Research unlocked report (DNS failure)
  These may contain closer prior art, possibly with futures baselines.
- **Weekend Gap Board:** author, data sources (CoinGecko or not), and whether the paid "history" tier exists yet.
- **Colosseum Arena / Copilot:** project database not queried. Web search returned no Arena results, so earlier Colosseum projects on this exact topic are not ruled out.
- **Superteam Earn "Long Tail" CoinGecko hackathon listing:** not found by search. Rules and judging were not checked against the source.
- **GitHub topic page** https://github.com/topics/xstocks: the fetch failed, so other repos under that topic are unchecked.
- **Weekend data quality:** whether CoinGecko's aggregated coin price for xStocks on weekends reflects only Solana DEX trades or stale CEX prices. Kraken's weekend closure hours were seen only in search snippets.
- **xStocks on Solana in RWA data:** whether `/rwas/{id}?tokens=true` lists Solana mints, and whether `/rwas/{id}/tickers` includes Raydium/Solana DEX pairs. The doc examples show Ethereum only.
- **Trades/range history depth:** not stated in the docs.
- **Futures data:** any free, licensable source of historical intraday CME ES/NQ prices at Sunday 6pm ET.
- **xStocks dividend multiplier mechanics on Solana** and how they affect token-to-share price ratios. The Apify actor flags ratios outside 0.9 to 1.1, which suggests the ratio is not always 1:1.
