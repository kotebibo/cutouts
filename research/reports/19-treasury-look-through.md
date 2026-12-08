# 19 - Treasury Look-Through

Research date: 2 December 2026. Every URL below was opened in this session (WebFetch, curl, the GitHub API or the Colosseum Copilot API). **Important limit:** the shared web-search budget was already used up when this research started, so no general web search ran. All 3 web searches returned "budget used up" with no results. Prior-art coverage comes from GitHub repo search, the Colosseum Copilot project and archive search, and direct checks of the sites most likely to have this feature. That is weaker than a web sweep (see "What you could not verify").

## Idea:
Treasury Look-Through (Track 04 Trading & Financial Markets). For traders of tokenized crypto-treasury stocks on Solana, such as tokenized Strategy shares, it shows how much BTC (or other crypto) each token represents. It also shows a 24/7 premium to holdings, computed from the Solana token price. This keeps working on weekends, when the stock market is shut and bitcoin keeps moving, so traders can see when the token is cheap or rich against what the company holds.

## One-sentence restatement:
For crypto-native traders who hold or trade MSTRx (and the much thinner DFDVx, FWDIx, BMNRx, SBETx) on Solana outside US market hours, it recomputes the company's mNAV and crypto-per-token from the live Solana token price instead of the last stock print, so they can tell on a weekend whether the token has moved more or less than the bitcoin behind it.

The user can be named, but the group is small:
- **MSTRx:** the main Solana pool (MSTRx/SOL on Raydium) had $534.6K of liquidity and $374K of 24h volume ([GeckoTerminal](https://www.geckoterminal.com/solana/tokens/XsP7xzNPvEHS1m6qfanPUGjNmdnmsLKEoNAnHjdxxyZ)).
- **DFDVx,** the most Solana-native treasury stock, had $28.4K of liquidity and $4.9K of 24h volume ([GeckoTerminal](https://www.geckoterminal.com/solana/tokens/Xs2yquAgsHByNzx68WJC55WHjHBvG9JsMB7CWjTLyPy)).
- The product shows anything new only when the stock market is closed. During market hours the token trades within about 0.1 to 0.3% of the stock (see below), so the number equals the normal mNAV.

## Gate verdict: PARTIAL

Each half of this idea is widely done. The join, an mNAV driven by the 24/7 token price, was not found anywhere I could check.
- **mNAV and BTC per share** are standard. CoinGecko's own treasury pages show both, StrategyTracker shows basic, diluted and EV mNAV, and there are dozens of GitHub trackers. All of them price the equity from the stock. StrategyTracker's code shows a "Market closed" label when the market is shut.
- **Weekend tokenized-stock moves** are also tracked. Weekend Gap Board already shows MSTR and BMNR weekend token gaps and Hyperliquid perp gaps against Friday, using GeckoTerminal data, but has no NAV.
- **Premium trackers for tokenized stocks** are crowded: at least 4 in Colosseum's Crypto World's Fair (Sep 2026). They measure the premium against the stock, not against the holdings.
- **Both halves are the hackathon's own example ideas.** The Trading track lists a "Tokenized-asset premium tracker" and the Analytics track lists a "Treasury company risk tracker", which covers "how the company's valuation compares with what it holds".

**The clearest single difference:** an mNAV and premium to holdings that keep updating from the Solana token price on weekends. Everyone else freezes the equity side at the last stock print.

**Would a user notice it in 10 seconds?** Only on a weekend or overnight, and only if the page shows "Friday-close mNAV vs. live token-implied mNAV" side by side.
- On a weekday during market hours the number matches CoinGecko's mNAV to within about 0.2%. CoinGecko's Strategy token table shows MSTRX at a 0.2% price difference to the stock.
- Only two weekends fall inside the build window: 5-6 Dec and 12-13 Dec.

## Closest existing things

| Name | URL | What it does | What it lacks vs. this idea |
|---|---|---|---|
| Superteam "Long Tail" Trading track example: **Tokenized-asset premium tracker** | https://superteam.fun/earn/listing/long-tail-trading-and-financial-markets-with-coingecko-data | Official example idea: "Track premiums or discounts of tokenized stocks and other real-world assets on Solana against a reference price, with alerts." | Reference is the stock price, not the company's crypto holdings. Judges will see this idea as a variant of their own prompt. Many entrants will likely build the generic version. |
| Superteam "Long Tail" Analytics track example: **Treasury company risk tracker** | https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data | Official example idea: which companies hold SOL/BTC, cost basis vs. market value, and "how the company's valuation compares with what it holds". Data: public treasury endpoints "plus company market caps from another source". | Company view, priced from the stock market. No tokenized shares and no weekend pricing. Together with the row above, it covers both halves of this idea. |
| CoinGecko treasury pages (Bitcoin, Solana, Strategy) | https://www.coingecko.com/en/treasuries/companies/strategy ; https://www.coingecko.com/en/treasuries/bitcoin ; https://www.coingecko.com/en/treasuries/solana | Free and live. For Strategy it shows mNAV 0.87x, stock price $85.39, market cap $36.69B and "BTC per Share 0.002". mNAV is defined as EV (market cap + debt - cash) / crypto holdings. The SOL page lists FWDI 0.45x, DFDV 0.71x, UPXI 1.51x. | Stock-price based. No as-of time, no link to tokenized shares (MSTRx etc.), no weekend or 24/7 value. |
| CoinGecko Strategy (MSTR) stock page | https://www.coingecko.com/en/stocks/microstrategy | Stock price, after-hours price, and a "Strategy Tokens" table of 10 issuers with "Price Diff %" vs. the stock (MSTRX 0.2%). Shows tokenized and perps stats (perps 24h volume $1.591B) and lists Hyperliquid XYZ:MSTR. | No BTC holdings table, mNAV or BTC per share (only a news headline about 852,500 BTC). The premium is vs. the stock, not vs. holdings. |
| CoinGecko MicroStrategy xStock coin page | https://www.coingecko.com/en/coins/microstrategy-xstock | MSTRX price, Solana mint, markets (Raydium, Orca, Byreal, Meteora on Solana; Kraken), a "Track MSTR" link. | No NAV, mNAV or BTC per share. "0.001415 BTC" is just the token priced in BTC. |
| StrategyTracker / SaylorTracker (@LizardWizardBTC) | https://strategytracker.com/ ; https://saylortracker.com/ (mstr-tracker.com redirects here) | Live treasury analytics: mNAV, diluted mNAV, EV mNAV, BTC per share, "months to cover mNAV", and more. Has Starter, Professional and Enterprise tiers. Its JS bundle has a marketOpen flag that renders "Market closed" vs. "Real-time data". | My grep of its main JS bundle found no xStock, tokenized, Hyperliquid, weekend or overnight logic. Equity side is stale when the market is closed. No Solana. |
| Weekend Gap Board | https://weekend-gap-board.pages.dev/ (JSON: https://weekend-gap-board.pages.dev/v1/latest.json) | Free, with a JSON API and MCP. Shows the weekend gap of tokenized stocks across issuers plus the Hyperliquid HIP-3 perp gap vs. a Friday 16:00 ET reference. Its JSON includes MSTR (token consensus gap +277.7 bps, HIP-3 +268.8 bps) and BMNR. It credits "DEX token prices powered by GeckoTerminal (CoinGecko)". | No NAV, holdings or BTC per share. The JSON I fetched today is stamped "Sun 01 Nov", so it may be stale. Its MSTR xStocks series is from KuCoin, not Solana. |
| Jupiter MSTR stock page and MSTRx token page | https://jup.ag/stocks/mstr ; https://jup.ag/tokens/XsP7xzNPvEHS1m6qfanPUGjNmdnmsLKEoNAnHjdxxyZ | Underlying price, after-hours price, "Trades 24/7", 3 Solana issuers (Backpack, Ondo, xStocks), fundamentals (market cap, P/E, beta). Calls Strategy a bitcoin treasury company. | No BTC holdings, NAV, mNAV or BTC per share. |
| Phantom MSTRx token page | https://phantom.com/tokens/solana/XsP7xzNPvEHS1m6qfanPUGjNmdnmsLKEoNAnHjdxxyZ | Prose explainer: weekend trades "reflect expectations for the next open". Says MSTR's market value was about 12-13% below its bitcoin (about 846,000 BTC) at the time of writing. | Static text with inconsistent, undated figures ($161.61 vs. $85.15). No live mNAV or premium-to-holdings number. |
| rawqubit/dat-mnav-tracker (GitHub) | https://github.com/rawqubit/dat-mnav-tracker | Static mNAV dashboard for 8 DATs (MSTR, BMNR, FWDI, PURR…). Shows basic, EV, fully diluted and preferred-inclusive mNAV. Spot prices from CoinGecko simple/price, stocks from Yahoo, holdings from a hand-edited JSON. Last push 2 Sep 2026, 0 stars. | Stock prices only (it falls back to a stale close). No tokenized prices, no Solana. Its README notes trackers disagree: "a 0.74x common print with a 1.07x preferred-inclusive print". |
| bjunjo/btc-treasury-dashboard (GitHub) | https://github.com/bjunjo/btc-treasury-dashboard (site: https://treasury.bjunjo.com, JS only) | Live mNAV and BTC per share for 7 BTC treasury companies. Strategy mNAV comes from the strategy.com API. Last push 18 Nov 2026. | No tokenized prices, no weekend handling, no Solana. |
| CAPEAG/bmnr-nav-tracker (GitHub) | https://github.com/CAPEAG/bmnr-nav-tracker | Live BMNR NAV, NAV per share and mNAV, using CNBC quotes including pre-market and after-hours, plus CoinGecko ETH. Pushed 1 Dec 2026. | Covers extended hours but not weekends. No tokenized or Solana price. |
| emgarVIII/sbet-mnav-signals (GitHub) | https://github.com/emgarVIII/sbet-mnav-signals | Research app for SBET basic and diluted mNAV, with explicit regular, pre-market, after-hours, overnight and closed sessions, plus a backtest. | Stock venues only. "Weekends do not count as equity trading days". No tokenized price. |
| Other mNAV repos (all 0 stars) | e.g. https://github.com/mfish324/crypto-mnav-tracker , https://github.com/brianshih95/mnav-tracker , https://github.com/lastagile/strc-live-radar | mNAV from stock quotes (yfinance, Yahoo, etc.) and CoinGecko crypto prices. Around 20 more repos appeared in search, many from an April 2026 class assignment ("DAT.co mNAV dashboard"). | None found using tokenized or 24/7 equity prices. |
| Colosseum Crypto World's Fair (Sep 2026; 2,973 projects, 0 winners recorded yet): **Shard**, **Closing Bell**, **Parity**, **Tandem** | https://colosseum.com/projects/explore/shard-1 ; https://colosseum.com/projects/explore/closing-bell ; https://colosseum.com/projects/explore/parity-2 ; https://colosseum.com/projects/explore/tandem | Shard prices every xStock vs. Pyth's regular and 24/7 equity feeds (premium in bps, dividend multiplier, Telegram alerts, 85-weekend study). Closing Bell measures the xStock premium live and enforces a band. Parity quotes every issuer vs. the share. Tandem fills only near the "real price". | All use the stock as the reference. None mention mNAV, BTC holdings or Strategy (I fetched full records). They show the tokenized-premium space on Solana is crowded. |
| Stocklana hackathon (Solana Foundation, Sep 2026, 604 submissions) | https://hackathons.solana.com/hackathons/stocklana | Winners: options, spending tokenized shares, agents, Tearsheet (pre-IPO marks vs. traded price), and others. | No winner or listed project on treasury companies, mNAV or crypto per share. |
| xStocks product list | https://xstocks.com/us/products | Confirms Solana mints for MSTRx, DFDVx, FWDIx, BMNRx, SBETx, GLXYx and COINx. | Issuer site. No NAV or premium-to-holdings data. |

Not found: anything that computes mNAV or premium to holdings from a tokenized-share price, on any chain. The search coverage is in the next section.

## Searches run

**Web search (WebSearch tool): 3 attempted, 0 executed** (session budget exhausted):
1. tokenized MSTR premium to NAV Solana xStocks weekend BTC
2. mNAV tracker Strategy MSTR live bitcoin per share
3. MSTRx xStocks premium weekend price vs bitcoin holdings

**GitHub repository search (`gh search repos`), 27 queries:**
- mnav; "mNAV bitcoin treasury" (0 results); "mstr premium nav"; MSTRx
- "xstocks premium" (0); "tokenized stock premium" (0); "bitcoin treasury tracker"
- "mstr mnav"; "strategy mnav"; "digital asset treasury mnav" (0); "crypto treasury premium" (0)
- "weekend mnav" (0); "24/7 mnav" (0); "xstock mnav" (0); "tokenized mnav" (0); "mnav solana" (0); "treasury solana xstocks" (0)
- "sol per share" (0); "dat mnav"; "bmnr mnav"; dfdv (noise only); "mstr xstock" (0)
- "bitcoin per share"; "mnav tracker"; "mnav dashboard"; "xstocks dashboard"; "treasury premium tokenized" (0)

**Colosseum Copilot project search, 9 queries across all hackathons, including Crypto World's Fair:**
1. tokenized stock premium discount tracker xStocks vs underlying stock price
2. MicroStrategy MSTR mNAV premium to bitcoin holdings tracker
3. digital asset treasury company dashboard mNAV crypto per share
4. tokenized equities weekend price trading when stock market closed
5. mNAV multiple of net asset value bitcoin treasury company stock
6. how much bitcoin each share of Strategy represents, look-through crypto exposure of tokenized equities (plain-user wording)
7. crypto treasury stocks DFDV Upexi SOL per share premium tracker
8. premium to NAV closed-end fund style discount for tokenized shares of crypto holding companies
9. Winners only: tokenized stocks price vs underlying premium analytics

**Colosseum archive search:** "mNAV digital asset treasury companies premium to net asset value" (returned 2025 Galaxy, Pantera and Helius research on DAT mNAV, none about tokenized or weekend mNAV); "tokenized MicroStrategy shares weekend trading bitcoin" (general tokenized-stock articles only).

**Direct checks of big tools and likely competitors:**
- CoinGecko: treasury pages (landing, Bitcoin, Solana, Strategy), Strategy stock page, MSTRx coin page, Stonks page, Learn homepage, tokenized-stocks tutorial.
- GeckoTerminal: MSTRx and DFDVx token pages.
- Jupiter: token page and stock page. Phantom: token page.
- StrategyTracker/SaylorTracker: grep of the 3.4 MB JS bundle.
- Weekend Gap Board: page and JSON.
- xStocks products page; Strategic ETH Reserve; Strategic SOL Reserve (title only).
- Stocklana results page.
- Superteam Trading and Analytics track pages; Builder Kit recipes.
- Blocked with HTTP 403: strategy.com, bitcointreasuries.net, DexScreener, Birdeye, Solscan.
- Not checked (no page that plausibly has this feature): Step Finance, RugCheck, Squads.

**CoinGecko tutorials and Builder Kit:**
- The 4 Builder Kit recipes do not mention treasury, mNAV, xStocks or premium.
- The "Track tokenized stocks RWA data" tutorial (published 24 Jul 2026, updated 14 Oct 2026; https://www.coingecko.com/learn/track-tokenized-stocks-rwa-data) covers xStocks on Solana but no treasury endpoints, mNAV or premium.
- The docs' use-case guides (trading, market research, compliance, portfolio) have no treasury content.
- No tutorial copy risk found.

## CoinGecko endpoints

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /public_treasury/{entity_id}` | `m_nav`, `total_asset_value_per_share_usd`, `total_treasury_value_usd`. Per holding: `amount`, `amount_per_share`, `current_value_usd`, entry cost, holding changes (7d to ytd). Example for `strategy`: 843,738 BTC, `amount_per_share` 0.00235549, `m_nav` 1.03. **No** market cap, share count, debt, cash or stock price fields. The mNAV method and update frequency are not documented in the API docs; the website tooltip says EV-based. | All paid plans including Basic (endpoint overview). Also listed in the Demo docs. | Current snapshot only | Confirmed in docs (https://docs.coingecko.com/reference/public-treasury-entity.md, https://docs.coingecko.com/reference/endpoint-overview.md) |
| `GET /entities/list` | Entity `id`, `symbol` (e.g. MSTR.US), `name`, `country`, `figi`. Used to map a ticker to an entity. | All paid plans including Basic | n/a | Confirmed in docs (https://docs.coingecko.com/reference/entities-list.md) |
| `GET /public_treasury/{entity_id}/{coin_id}/holding_chart` | `[timestamp, amount]` and `[timestamp, value_usd]` series of holdings | Demo 1y, Basic 2y, **Analyst full (`days=max`)** | From August 2020. Granularity not stated. **Per-share history is not provided**, so historical BTC per share needs a share count from outside CoinGecko. | Confirmed in docs (https://docs.coingecko.com/reference/public-treasury-entity-chart.md) |
| `GET /public_treasury/{entity_id}/transaction_history` | Buy/sell rows: `holding_net_change`, `transaction_value_usd`, `average_entry_value_usd`, `holding_balance`, `source_url` (filing) | Pro API. Pages after the first need Analyst+. | From August 2020 | Confirmed in docs (https://docs.coingecko.com/reference/public-treasury-transaction-history.md) |
| `GET /onchain/simple/networks/solana/token_price/{addresses}` | USD price per Solana mint (MSTRx `XsP7xzNPvEHS1m6qfanPUGjNmdnmsLKEoNAnHjdxxyZ`, etc.). Optional market cap, 24h volume, `total_reserve_in_usd`, `last_trade_timestamp` (needed to detect stale weekend prints). Pool chosen by "liquidity and activity". | All paid plans including Basic. Up to 100 addresses per call on Analyst+. | Current only | Confirmed in docs (https://docs.coingecko.com/reference/onchain-simple-price.md) |
| `GET /onchain/networks/solana/pools/{pool_address}/ohlcv/{timeframe}` | Pool OHLCV: day, hour (1/4/12), minute (1/5/15), second (1/15/30). Max 1,000 candles per call; 6-month max range per call. Empty intervals skipped unless `include_empty_intervals=true`. | Basic: 6 months. **Analyst: Sep 2021 to present**, depending on pool tracking start. | Bounded by pool age. GeckoTerminal shows the main MSTRx/SOL pool was created "about 7 months ago". | Confirmed in docs (https://docs.coingecko.com/reference/pool-ohlcv-contract-address.md) |
| `GET /onchain/networks/solana/tokens/{address}/ohlcv/{timeframe}` | Token-level OHLCV | **Analyst+ only** (endpoint overview) | Not read on its own page | Plan confirmed in endpoint overview only (https://docs.coingecko.com/reference/endpoint-overview.md). Endpoint page not opened. |
| `GET /coins/{id}/market_chart/range` (`bitcoin`, `solana`, `ethereum`) | Price, market cap and volume. Hourly: any 100 days per call. 5m and 1m are Enterprise only. | Basic 2 years; Analyst full range | Hourly from 30 Jan 2018. Values can be revised for up to 2 days. | Confirmed in docs (https://docs.coingecko.com/reference/coins-id-market-chart-range.md) |
| `GET /simple/price?ids=bitcoin,solana,ethereum` | Live crypto prices for the NAV side | All paid plans including Basic | Current | Listed in the endpoint overview only. The simple-price page was not opened, so I could not confirm details. |
| `GET /rwas/{id}?tokens=true` | Issuer tokens with a `platforms` chain-to-contract map (to find Solana mints per issuer) and tokenized market data. The docs say values are "the aggregated onchain tokenized market, not the underlying asset's spot market". | All paid plans including Basic | Current | Endpoint confirmed in docs (https://docs.coingecko.com/reference/rwas-id.md). The doc example is gold only. **Could not confirm** that a Strategy RWA id exists or that its Solana mints appear in the API. The website Strategy page shows MSTRX, MSTRON and Backpack MSTR on Solana. |
| `GET /rwas/markets` | Tokenized market price and market cap per RWA | All paid plans including Basic | Current | Confirmed in docs (https://docs.coingecko.com/reference/rwas-markets.md). The docs state it has **no underlying stock price, close price or company market cap**. |
| WebSocket `OnchainSimpleTokenPrice` (G1) and `CGSimplePrice` (C1) | Real-time Solana token price and coin price streams | Basic and above. Analyst: 10 connections, 100 subscriptions per channel per socket. 0.1 credit per response. | Live only | Confirmed in docs (https://docs.coingecko.com/websocket/index.md). Update interval not stated. |

**Data gap:** I found no endpoint in the CoinGecko docs index that returns the underlying stock price, share count, debt or cash (https://docs.coingecko.com/llms.txt; RWA docs). So an EV-based mNAV from the token price cannot be computed directly. You would have to back out net debt as `m_nav × NAV − shares × price`, using the token's market-hours price as a proxy for the stock price, or accept a simpler "token price ÷ crypto per share" ratio that will not match CoinGecko's own 0.87x.

## Hardest part
The hardest part is making the number right and defensible. Six things stand in the way:

1. **Undocumented inputs.** CoinGecko's API gives `m_nav` and `amount_per_share` but not how they are computed. The website says mNAV = (market cap + debt − cash) / holdings. The API does not say whether shares are basic or diluted, whether Strategy's preferred stock is included, or how often `m_nav` refreshes.
2. **No equity-side inputs in the API.** There is no stock price, share count, debt or cash, so a token-driven EV mNAV has to be reverse-engineered from `m_nav` at a market-hours anchor.
3. **Competing definitions.** Every tracker defines mNAV differently, so each number needs reconciling by hand against strategy.com and StrategyTracker (constraint 2). rawqubit's README notes trackers print 0.74x on one basis and 1.07x on another.
4. **Stale weekend prices.** Solana prints can be old (`last_trade_timestamp` matters). DFDVx trades about $5K a day, so a "premium" for most treasury tokens other than MSTRx would come from a handful of swaps.
5. **No backfill from CoinGecko.** Historical per-share data is not in the API, so a back-history chart needs share counts from filings.
6. **Little live time.** Only two weekends (5-6 and 12-13 Dec) fall inside the build window to observe and record live behaviour (constraint 1).

## Strongest objection
"On a weekday your number is CoinGecko's own mNAV, since MSTRX trades 0.2% from the stock.
- On weekends your premium comes from a Solana pool with about $0.5M of liquidity and $374K a day of volume, while Hyperliquid's MSTR perp (listed on CoinGecko's own Strategy page with $1.6B of perps volume) is where weekend price discovery happens.
- Weekend Gap Board already shows the MSTR weekend token and perp gap from GeckoTerminal data. Your 'premium to holdings' is just that gap minus the BTC move.
- And this is a mash-up of two of our own example ideas: the tokenized-asset premium tracker and the treasury company risk tracker. What does a Solana trader do differently because of it?"

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 3 | The user can be named (weekend MSTRx traders), but new information appears only when the market is closed, and the Solana market is small: MSTRx about $374K/24h, DFDVx about $4.9K/24h (GeckoTerminal pages above). There is no proof of demand. |
| Finishability | 4 | Every input is confirmed in the docs on Analyst or lower: treasury per-share values, Solana token price with `last_trade_timestamp`, BTC price, WebSocket. No funds are held and no approvals are needed. Two drags: the mNAV definitions need hand reconciliation, and only two weekends fall in the build window. |
| CoinGecko data at work | 4 | The core number is a join of CoinGecko's `/public_treasury/{entity}` (`m_nav`, `amount_per_share`) with `/onchain/simple/.../token_price` and BTC prices, all confirmed in the docs. The `/public_treasury` endpoints are a family that none of the 4 Builder Kit recipes use. |
| Differentiation | 2 | mNAV and BTC per share are already shown by CoinGecko, StrategyTracker and about 20+ GitHub trackers. MSTR weekend token gaps are on Weekend Gap Board. Tokenized-premium trackers are crowded (Shard, Closing Bell, Parity) and are an official track example. The only new piece is the join, and it is visible only on weekends. |
| Solana integration | 2 | Solana use is reading Solana DEX prices through CoinGecko, plus an optional read-only wallet look-through. There is no transaction or program. The best liquidity for weekend MSTR price is on Hyperliquid and Kraken, not Solana. |
| Demo story | 3 | "Saturday: BTC −4%, MSTRx −1%, token-implied mNAV 0.87x → 0.92x, rich vs. holdings" is clear in 3 minutes. But it depends on recording a real divergence on one of two available weekends. |
| Attention | 3 | mNAV is heavily watched: CoinGecko's treasury tooltip, StrategyTracker, Galaxy and Pantera research in the Colosseum archive. A "weekend mNAV" chart could be shared, but I found no proof of demand for it. |

## What you could not verify
- **No general web search ran** (budget exhausted). Not checked:
  - X/Twitter accounts or bots that already post "weekend mNAV".
  - Artemis, Blockworks or The Block DAT dashboards.
  - BitcoinTreasuries.NET Pro.
  - Any 2026 product that uses Hyperliquid xyz:MSTR or tokenized prices for 24/7 mNAV.
  This is the biggest hole. A web search for "weekend mNAV" or "24/7 mNAV" should run before committing.
- **Sites that returned HTTP 403:** strategy.com (Strategy's official mNAV page, which could already show a weekend mNAV using live BTC), bitcointreasuries.net, DexScreener, Birdeye, Solscan.
- **JS-only sites where only the title was readable:** treasury.bjunjo.com, strategicsolanareserve.org.
- **Superteam Earn:** past listings and submissions were not searched for treasury or mNAV projects.
- **Crypto World's Fair:** results are not recorded yet (0 winners in Copilot). Project descriptions are team claims. I did not check their live sites.
- **CoinGecko API details:**
  - How `m_nav` is computed, its update frequency (including weekends), and whether `amount_per_share` uses basic or diluted shares.
  - Whether `/rwas/list` has a Strategy id and whether `/rwas/{id}?tokens=true` returns Solana mints for MSTRX, MSTRON and Backpack MSTR.
  - The simple-price and token-OHLCV endpoint pages were not opened.
- **Weekend liquidity of MSTRx on Solana:** only one weekday 24h snapshot (GeckoTerminal, captured about 21:32 UTC). Weekend volume and the staleness of the last trade were not measured.
- **Weekend Gap Board freshness:** its `latest.json` fetched today is stamped "Sun 01 Nov". It is unclear whether the board is still updating.
- **Other Solana treasury tokens:** Ondo MSTRon and Backpack MSTR on Solana, and Upexi (not found on the xStocks list): mints and liquidity not checked.
