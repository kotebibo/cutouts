# Squeeze Gauge: prior-art and feasibility research

Researched 2 December 2026.

**Limits on this research.** The session's web-search budget had run out before I started, so all three web searches I tried failed. Prior art therefore comes from:
- Colosseum Copilot project searches.
- GitHub repository search (gh CLI).
- Pages and public APIs I opened directly.

I could not do an open-web sweep for blog posts, Dune dashboards, X threads or research reports. See "What you could not verify".

## Idea
Squeeze Gauge (Track 04 Trading & Financial Markets): for traders holding Solana ecosystem tokens such as JUP, JTO, BONK or PYTH, it shows how large centralized-exchange perp open interest and funding are relative to each token's onchain Solana DEX liquidity, and how fast open interest is changing, so they can see when a token is set up for a liquidation cascade.

## One-sentence restatement
For traders and holders of mid-cap Solana tokens that also trade as CEX perpetuals (JUP, JTO, PYTH, BONK, WIF, W), it ranks each token by CEX perp open interest divided by its Solana DEX pool liquidity, alongside funding and the 1h/24h open-interest change, so they can see which tokens carry the most leverage compared with the onchain liquidity that would absorb a forced unwind.

The user can be named, but it is narrow: someone who holds these tokens onchain and watches CEX derivatives positioning. I found no source showing that this group asks for this ratio specifically.

## Gate verdict: PARTIAL

Three live products already cover most of the job for these exact tokens:
- **CoinGecko's own derivatives page** shows, per coin, OI, OI 1h%, OI 24h%, funding rate, OI/Market Cap and Derivative Vol/Spot Vol.
- **CoinGlass** shows the same core numbers per coin.
- **Telltale** grades the Hyperliquid perps of JUP, JTO, PYTH, kBONK, WIF and W on "depth against open interest", "cost to reach liquidation" and "open-interest surge".

I found nothing that uses **Solana DEX pool liquidity** as the denominator for CEX perp OI.

- **Single clearest difference:** the denominator. Squeeze Gauge would compare CEX perp OI with onchain Solana DEX liquidity. CoinGecko and CoinGlass compare it with market cap; Telltale compares Hyperliquid OI with Hyperliquid order-book depth.
- **Would a user notice it in 10 seconds?** Yes, if the headline number is shown. For JUP the ratio is very different from OI/market cap. CoinGlass shows OI/MC of 6.20% (OI $50.04M), while the six JUP pools listed on GeckoTerminal hold about $2.55M of liquidity. That makes OI roughly 20x the DEX liquidity. This is my own arithmetic from two pages read a few minutes apart, not an API result. Whether a trader thinks that is the right comparison is a separate question (see Strongest objection).

## Closest existing things

| Name | URL | What it does | What it lacks compared with this idea |
|---|---|---|---|
| CoinGecko derivatives page (CoinGecko itself) | https://www.coingecko.com/en/derivatives | **Live, free.** Ranked per-coin perps table, "Showing 1 to 100 of 1705 results". Columns: Price, 24h%, Open Interest, OI 1h%, OI 24h%, Funding Rate, 24h Volume, **OI/Market Cap**, **Derivative Vol/Spot Vol**. | It has no DEX or onchain liquidity comparison and no squeeze/cascade framing. JUP, JTO, BONK and PYTH were not in the visible top-100 rows. This is the sponsor's own site, so a judge will know it. |
| CoinGecko JUP coin page | https://www.coingecko.com/en/coins/jupiter-exchange-solana | **Live.** Shows "Perps 24h Open Interest $58.682M", "OI / Market Cap 7.26%", "Perps 8h Funding Rate 0.0006%", a 61-row JUP derivatives table, and CEX spot ±2% depth columns. | It shows no DEX pool liquidity and no liquidations. The ratio to onchain liquidity is missing. |
| CoinGlass per-coin pages | https://www.coinglass.com/currencies/JUP ; https://www.coinglass.com/currencies/BONK ; https://www.coinglass.com/currencies/PYTH | **Live; pages load without login.** Data timestamped 2026-12-02 05:30–05:36 (UTC+8). JUP: OI $50.04M (+7.47% 24h), funding 0.0094%, OI/market cap 6.20%, 24h liquidations, spot and futures volume, futures net flow. PYTH: OI $25.74M, OI/MC 6.59%. BONK: OI $2.28M, OI/MC 1.20%. | CEX data only; each page says nothing about DEX or onchain liquidity. The heatmap page (https://www.coinglass.com/pro/futures/LiquidationHeatMap) does not list JUP, BONK, JTO or PYTH among its other coins, and some refresh speeds are for Prime (paid) members. The BONK OI figure looks low for BONK and may be a ticker-mapping issue (1000BONK). That is unverified. |
| Telltale (Colosseum Crypto World's Fair, no prize) | https://telltale.markets ; https://colosseum.com/projects/explore/telltale | **Live.** `/api/health` returned data age 11 s and 358 markets on 1 Dec 2026 (UTC). It grades every Hyperliquid market A–E each minute. Weighted checks include "Depth against open interest" (USD resting within ±2% of mid as a share of OI), "Cost to reach liquidation", oracle gap and big moves. Detectors include "Open-interest surge" and "Depth collapse". Its board grades JUP (A), JTO, PYTH, kBONK, W, TNSR, POPCAT (B) and WIF (A). The public API served JSON to my unauthenticated requests, so it looks free. | Hyperliquid only: it compares Hyperliquid OI with Hyperliquid book depth. It does not use Binance/Bybit/OKX OI, Solana DEX pool liquidity, CEX funding or CoinGecko. Conceptually it is the closest thing found ("leverage vs. liquidity that absorbs it"). |
| Hyblock Capital | https://hyblockcapital.com/ | **Live, paid with a free tier** (Free plan: 10 days of API history). Liquidation levels and heatmaps, order-book depth, slippage, OI, funding, and a proprietary **"Squeeze Intensity"** index across "2,300+ tickers" on "30+ exchanges", including Hyperliquid. | No Solana DEX liquidity comparison is described. The page does not name which altcoins are covered. |
| CoinAnk | https://coinank.com/ | **Live.** OI with 1H/4H/24H change, funding heatmaps and history, liquidation heatmap and map, Hyperliquid liquidation map, long/short ratios. OI and market cap are shown side by side but not as a ratio. | No DEX-vs-CEX liquidity comparison is described. Pricing is not stated. |
| GitHub "squeeze detector" repos (late Nov 2026) | https://github.com/codewithmernpy/squeeze-radar ; https://github.com/hiteshmk11032026-ship-it/ai-liquidation-squeeze-detector ; https://github.com/RupeshShinde24/FLOWIQ | Pushed 27 Nov, 28 Nov and 1 Dec 2026. Each is a squeeze/liquidation scanner using funding, OI change, positioning and estimated liquidation clusters from Binance/Bybit/OKX/Hyperliquid. FLOWIQ's README says it is a submission for a "Booming Bulls Crypto & AI Project Challenge" (deadline 4 Dec 2026), which suggests "AI liquidation & short-squeeze detector" is a common assignment right now. | None uses Solana DEX liquidity or CoinGecko. None has a live URL. |
| SentinelX (Colosseum Crypto World's Fair, no prize) | https://colosseum.com/projects/explore/sentinelx-1 | Per its Copilot record: a risk layer for Solana perps venues that monitors "open-interest concentration, funding divergence, liquidity deterioration, and liquidation pressure" and publishes risk policies onchain. | It targets perp venues, not token holders, and does not compare CEX OI with DEX liquidity. The repo is private, and I did not confirm a live product. |
| SENTINEL (Colosseum Frontier, no prize) | https://colosseum.com/projects/explore/sentinel-2 | A Solana DeFi risk dashboard with Binance/Bybit funding-rate signals, Pyth oracle deviations, DefiLlama TVL crash alerts and a "cascade risk score". | Lending-protocol cascades, not token perp OI vs. DEX liquidity. Live status unverified. |
| Long Tail Trading track, sample idea 3 | https://superteam.fun/earn/listing/long-tail-trading-and-financial-markets-with-coingecko-data | The track listing suggests: "Compare perpetual funding rates and open interest with spot across the venues Coingecko covers, and alert when they diverge". | It does not mention DEX liquidity, liquidations or squeezes. However, it means other entrants are likely to build OI/funding monitors from the same CoinGecko endpoints, so judges will see this category more than once. |

Seen but not counted:
- Bykaranteli.com (Colosseum): a derivatives data recorder anchored on Solana, https://colosseum.com/projects/explore/bykaranteli.com
- FuseTrace: Binance cascade post-mortem tool, https://github.com/rogertan1977/fusetrace
- mexc-liquidity-radar: MEXC spot order-book "trigger cost", https://github.com/rairingo/mexc-liquidity-radar
- Liquidity Radar, Solana Market Forensics, Jupiter Signal Forge (Colosseum): Solana liquidity or token dashboards without perp OI.
- Squeeze (Colosseum Radar, 1st Place DeFi): a leveraged-trading protocol, not an analytics tool.

## Searches run

**Web search (failed).** The session budget was already used, so none of these ran:
1. `open interest to spot liquidity ratio dashboard altcoins liquidation cascade risk`
2. `"open interest" "market cap" ratio tool crypto OI/MC screener`
3. `perp open interest vs DEX liquidity Solana tokens JUP BONK squeeze risk`

**Colosseum Copilot project search** (all Colosseum hackathons):
4. "dashboard comparing perpetual futures open interest and funding rates to onchain DEX liquidity for Solana tokens to flag liquidation cascade or short squeeze risk" (20 results, diversified)
5. "funding rate and open interest tracker for altcoins with CEX perp data, OI change alerts, crowded positioning, short squeeze detector" (20 results, diversified)
6. Winners only: "open interest and funding rate analytics compared with spot or DEX liquidity to warn traders of liquidation cascades and squeezes" (15 results). No winner does this job.
7. "leverage risk monitor for Solana ecosystem tokens: perp open interest relative to onchain liquidity, crowded longs, short squeeze setup" (15 results, secondary categories included)

Full records read: SentinelX, SENTINEL, Bykaranteli.com, Telltale, Liquidity Radar, Jupiter Signal Forge, Solana Market Forensics.

**GitHub repository search (gh CLI).**
- Rate-limited and returned no results: "open interest liquidity ratio", "short squeeze crypto open interest", "liquidation cascade risk", "open interest funding rate screener", "squeeze detector funding", "perp open interest dex liquidity", "open interest market cap ratio", "solana perp open interest".
- Ran but returned nothing: "coingecko derivatives open interest", "squeeze gauge", "short squeeze open interest crypto", "squeeze open interest funding", "OI market cap ratio", "funding rate open interest altcoin", "perp dex liquidity solana", "open interest solana token", "liquidation risk score token", "short squeeze crypto", "open interest coingecko".
- Returned results: "liquidation cascade", "squeeze detector", "open interest dashboard", "funding rate dashboard", "oi funding liquidation". The relevant hits are in the table above.

**Direct checks of big tools and the sponsor.**
- CoinGecko derivatives page and JUP coin page.
- GeckoTerminal JUP token page (https://www.geckoterminal.com/solana/tokens/JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN): it shows pool liquidity but no OI. It lists six pools totalling about $2.55M.
- CoinGlass home, per-coin pages (JUP, BONK, PYTH) and liquidation heatmap.
- CoinAnk, Hyblock, Telltale (site, JS bundle and public API).
- Coinalyze (https://coinalyze.net/) returned 403. Velo (https://velo.xyz/) rendered only its title.

**CoinGecko tutorials and Builder Kit.**
- All 9 pages of the CoinGecko API learn index (https://www.coingecko.com/learn/category/api, 161 items). No tutorial covers derivatives, open interest, funding or liquidations. The only perps item is a Variational case study.
- API use-cases page (https://www.coingecko.com/en/api/use-cases): nothing on derivatives.
- Long Tail Builder Kit (https://faint-thicket-5vqq.here.now/) and its Start page (https://faint-thicket-5vqq.here.now/start/index.html): no mention of OI, funding, derivatives or liquidations. The recipes are not named.
- Long Tail hackathon page (https://superteam.fun/earn/hackathon/long-tail/) and the Trading track listing: the listing has sample idea 3, quoted above.

## CoinGecko endpoints

Base URL: `https://pro-api.coingecko.com/api/v3`. I made no API calls, so nothing here is shown to work. The Builder Kit says registered builders get free Analyst-plan access until 31 December.

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /derivatives/underlyings` (https://docs.coingecko.com/reference/derivatives-underlyings.md) | Per underlying coin, aggregated across derivatives venues: `current_price`, `open_interest` (USD), `open_interest_change_percentage_1h`, `open_interest_change_percentage_24h`, `funding_rate`, `total_volume`. Up to 250 `coin_ids` per request. | "only available to Analyst, Lite, Pro, and Enterprise plan" | **Current snapshot only.** The only "rate of change" is the 1h and 24h fields. I found no historical OI or funding endpoint in the docs index (https://docs.coingecko.com/llms.txt) or the Derivatives overview. The endpoint was added on 13 Nov 2026 (changelog). | Confirmed in docs. Cache/update frequency is blank on the page, so I could not confirm it. |
| `GET /derivatives` (Derivatives Tickers List, https://docs.coingecko.com/reference/derivatives-tickers.md) | Per venue ticker: `market`, `symbol`, `coin_id`, `exchange_id`, `price`, `index`, `basis`, `spread`, `funding_rate`, `open_interest` (USD), `volume_24h`, `last_traded_at`. Filters `coin_ids`, `exchange_ids`, `contract_type=perpetual` and sorting were added 20 Nov 2026. Paginated (max 250 per page) since 20 Nov 2026. Only tickers traded in the last 24h. | No plan restriction stated; a Demo version exists. | Current snapshot only; no history parameter. | Confirmed in docs |
| `GET /derivatives/exchanges/{id}?include_tickers=all` (https://docs.coingecko.com/reference/derivatives-exchanges-id.md) | An exchange's OI (BTC) plus tickers with `funding_rate` and `open_interest_usd`, including tickers not traded recently | No plan restriction stated | Snapshot only | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{address}` (Token Data by Token Address, https://docs.coingecko.com/reference/token-data-contract-address.md) | `total_reserve_in_usd`: "the total reserve of the requested token only across all its pools, not both tokens in a pair". Also price, volume, market cap and the top pool. `include=top_pools` with `include_composition=true` adds base and quote token liquidity in USD. | Pro and Demo (all plans). The multi-address variant `/onchain/networks/{network}/tokens/multi/{addresses}` takes up to 50 addresses on Analyst or above. | **Snapshot only.** I found no historical reserve/liquidity series endpoint. | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{token_address}/pools` (Top Pools by Token Address, https://docs.coingecko.com/reference/top-pools-contract-address.md) | Up to 20 pools per page with `reserve_in_usd` and volume, ranked by liquidity and volume | All plans; "Pagination beyond 10 pages requires Analyst plan or above" | Snapshot only | Confirmed in docs |
| `GET /coins/{id}/tickers?depth=true` (https://docs.coingecko.com/reference/coins-id-tickers.md) | CEX and DEX spot tickers. With `depth=true` it adds 2% order-book depth (`cost_to_move_up_usd`, `cost_to_move_down_usd`). This is a possible CEX-depth comparison. | No plan restriction stated | Snapshot only | Confirmed in docs |
| WebSocket `OnchainSimpleTokenPrice` | Streams `reserve` (most liquid pool) and `total_reserve` (all pools) in USD (fields added 30 Sep 2026) | "Basic plan & above" | Live stream only | Seen in the changelog (https://docs.coingecko.com/changelog.md); I did not open the WebSocket reference page, so I could not confirm the details. |
| `GET /onchain/networks/{network}/pools/{pool_address}/liquidity_events` (https://docs.coingecko.com/reference/pool-liquidity-events-contract-address.md) | Add/remove liquidity events | Analyst and above | "Event history is available from May 2026 onwards". On Solana it supports only PumpSwap and Meteora DAMM v2. | Confirmed in docs. It cannot rebuild a liquidity history for the main JUP/JTO/PYTH pools. |

Data notes that matter:
- **OI methodology changed on 10 Nov 2026.** The changelog says all derivatives OI moved to single-sided reporting, with "a one-time drop of roughly 50%" on venues that used to report double-sided, and "no parameter or legacy field to retrieve double-sided open interest". Any OI series you combine must start after 10 Nov 2026.
- **No history on either side of the ratio.** CoinGecko serves only current OI, funding and DEX reserve, plus 1h/24h OI change. A trend longer than 24h, a chart of the ratio over time, or a backtest ("would it have flagged the last cascade?") needs your own snapshot collector, running from the day you start. In the 1–15 Dec window that is at most about two weeks of data (constraints 1 and 5).
- **Reserve is not depth.** `reserve_in_usd` is pool TVL. For concentrated-liquidity pools, TVL does not say how much selling the pool absorbs before the price moves 2%. I found no onchain depth or price-impact field in the CoinGecko docs I opened.

## Hardest part
Making the denominator mean what the product claims. "Onchain liquidity that would absorb a cascade" needs executable depth: how many USD of sells move the Solana price by X%. CoinGecko gives only pool TVL (`reserve_in_usd`, `total_reserve_in_usd`). For Meteora, Orca and Raydium concentrated pools, which hold most JUP liquidity per GeckoTerminal, TVL can overstate or understate depth a lot.

Getting real depth means either sending sell-size quote probes to an aggregator or decoding pool tick/bin state over RPC, then checking those numbers by hand against swaps (constraint 2).

Two other problems sit on top of that:
- **Ticker mapping.** CEX perp tickers have to be mapped correctly to the coin (1000BONK, kBONK multipliers). CoinGlass showing only $2.28M BONK OI hints that this goes wrong in practice (unverified).
- **No OI or liquidity history.** "How fast OI is changing" beyond 1h/24h cannot be shown until your own collector has run for days.

## Strongest objection
"CoinGecko's own derivatives page already shows OI, OI 1h/24h change, funding and OI/Market Cap for every coin, and this track's sample idea 3 is an OI/funding monitor. Your only addition is dividing by Solana DEX TVL.

But JUP's perp liquidations happen on Binance and Bybit, where CEX order books absorb the unwind, not Meteora and Orca pools. Telltale already does the standard version (book depth vs OI, cost to reach liquidation) for JUP, JTO, PYTH and kBONK, live.

So why is DEX TVL the right denominator? Why should I trust a ratio built on TVL rather than depth? And with no OI history from CoinGecko, you cannot show it ever warned before a real cascade."

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 3 | The ratio is striking for JUP (about $50–59M CEX perp OI on CoinGlass and CoinGecko vs about $2.55M across the listed GeckoTerminal pools). However, OI/MC, OI change and funding are already free on CoinGecko and CoinGlass, and whether DEX liquidity matters to a CEX-driven cascade is unverified. |
| Finishability | 3 | Every snapshot input is documented on Analyst (`/derivatives/underlyings`, token data `total_reserve_in_usd`). But OI and liquidity history must be collected live from day 1 (constraints 1 and 5), and depth and ticker mapping need hand checks (constraint 2). |
| CoinGecko data at work | 4 | Both halves of the core ratio come from CoinGecko endpoints confirmed in the docs: `/derivatives/underlyings` (Analyst+, added 13 Nov 2026) and `/onchain/networks/solana/tokens/{address}` `total_reserve_in_usd`, plus `/derivatives` per-venue funding. |
| Differentiation | 2 | CoinGecko's derivatives page (OI, OI 1h/24h, funding, OI/MC), CoinGlass per-coin pages, Telltale's live depth-vs-OI grades for the same tokens, Hyblock's "Squeeze Intensity" index, and the track's own sample idea 3 together leave only the DEX-liquidity denominator as new. |
| Solana integration | 2 | The Solana part is reading DEX pool liquidity, and in the base design even that comes through CoinGecko rather than from the chain. The core job needs no wallet, transaction or program. |
| Demo story | 3 | "JUP has roughly 20x more CEX perp OI than Solana DEX liquidity" is a strong opener. But with no OI history in CoinGecko you cannot replay a past cascade, and two weeks of self-collected data may contain no event. |
| Attention | 3 | A ranked "most over-levered Solana tokens" table is easy to screenshot, but I found no evidence that such charts get shared (web search was unavailable). |

## What you could not verify
- **Open-web prior art.** All web searches failed (session budget exhausted). I could not check Dune dashboards, Kaiko/Glassnode/Santiment/Laevitas research, X threads, Superteam Earn past winners outside Colosseum's database, or blog posts on "OI vs. onchain liquidity". An existing public version could be in one of those places.
- **Coinalyze and Velo** feature sets: Coinalyze returned 403 and Velo rendered only a title.
- **Telltale:** whether it is free beyond the public API, and its exact methodology beyond the labels in its JS bundle. I saw the board and the JUP record, not a pricing page.
- **Other big tools:** Birdeye, DexScreener, Jupiter, Phantom, Solscan, Step Finance, RugCheck and Squads were not opened. GeckoTerminal and CoinGecko were opened and show no OI-vs-DEX-liquidity ratio.
- **The headline numbers.** The roughly 20x JUP figure is my own arithmetic from CoinGlass ($50.04M OI) and GeckoTerminal (six listed pools, about $2.55M) at slightly different times. CoinGecko's JUP page showed $58.682M OI, so the two sources disagree.
- **How `/derivatives/underlyings` handles contract multipliers** (1000BONK and similar), whether it includes perp DEXes such as Hyperliquid or Drift in its OI total, and its update frequency (blank in the docs).
- **CoinGlass BONK OI** of $2.28M: whether it is a mapping error or real.
- **Whether `reserve_in_usd` reflects active liquidity** for concentrated-liquidity pools on Meteora, Orca and Raydium.
- **The Builder Kit's four reference builds:** they are not named on the pages I opened, so I could not check whether the Trading recipe is an OI/funding monitor.
