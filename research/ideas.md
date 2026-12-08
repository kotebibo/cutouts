# Long Tail hackathon: 12 idea candidates

Written 2 December 2026 for a solo builder (TypeScript, NestJS, Next.js, LLM tool-calling over live data).
Hackathon: "Long Tail", CoinGecko API x Superteam, build window 1-15 Dec 2026, results 22 Dec 2026.
The ideas are not ranked and prior art has not been checked. Another agent does both.

Hackathon API access is the Analyst plan (500k calls, 500 RPM, free until 31 Dec 2026). Webhooks are not included
([AI Agents track page](https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data)).
Every endpoint below is on the Analyst tier or lower. Enterprise-only endpoints (multi-network token lookups,
1-minute market chart, supply charts) are not used.

---

## Research notes

### Track example ideas and Builder Kit recipes (ideas must not just copy these)

Sources:
[Analytics](https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data),
[AI Agents](https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data),
[Consumer](https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data),
[Trading](https://superteam.fun/earn/listing/long-tail-trading-and-financial-markets-with-coingecko-data),
[Builder Kit recipes](https://faint-thicket-5vqq.here.now/shared/recipes.js)

| Track | Example ideas on the track page |
|---|---|
| Analytics, Data & Media | Launchpad survival study (7/30-day liquidity by launchpad); narrative rotation tracker; live chart embeds for writers; treasury company risk tracker; daily market recap video or X thread |
| AI Agents | Token due-diligence memo; "why did it move?" agent; Squads treasury agent; new-pool scout; price check for agent trades |
| Consumer Apps | Pre-swap token check; pay with any token (Solana Pay, local fiat); weekly wallet digest; crypto tax tool; tokenized stocks and RWA app |
| Trading & Financial Markets | DEX backtester without survivorship bias; LP position planner; funding and basis monitor; execution-quality report; tokenized-asset premium tracker |

Builder Kit recipes (the rules say "Templates or Builder Kit recipes with only a new skin" are not eligible):
`consumer-wallet` (holdings, PnL, safety badge, tokenized-stock flags), `market-agent` (news + insights + movers
explained against a wallet), `trading-screener` (megafilter + security + smart money, Buy/Watch/Avoid log),
`rwa-analytics` (tokenized gold and equities, issuers of the same stock side by side, where each trades on Solana).

Judging criteria on every track: usefulness for a specific user, CoinGecko data central, runs end to end from the README,
meaningful Solana integration, design and a 3-minute demo. Track lenses: insight (Analytics), grounded and reliable
(Agents), usable by a newcomer (Consumer), numbers right and risk handled (Trading).

### Step 1: CoinGecko endpoints and data added in 2026

Sources: [changelog](https://docs.coingecko.com/changelog), [endpoint overview](https://docs.coingecko.com/reference/endpoint-overview)

| Date (2026) | Addition | Plan |
|---|---|---|
| 1 Dec | Solana support on Wallet Balances, Wallet Transfers, Wallet PnL and Wallet Trades | Analyst+ |
| 1 Dec | `/coins/megafilter` (market cap, volume, FDV, mcap/FDV, price change, category, exchange, platform) | Analyst+ |
| 20 Nov | `/derivatives` filters `coin_ids`, `rwa_ids`, `exchange_ids`, `contract_type`; tickers gain `coin_id`, `rwa_id` | Basic+ |
| 18 Nov | RWAs returned in `/search`; non-tokenized RWAs in `/rwas/list`; `rwa_id` on derivatives exchange tickers | Basic+ |
| 18 Nov | Onchain trades gain `tx_from_address` and `block_number` | - |
| 13 Nov | WebSocket channel G5 OnchainPoolStats (rolling buys/sells, unique buyers/sellers, 5m to 24h) | Basic+ |
| 13 Nov | `/derivatives/underlyings/list` and `/derivatives/underlyings` (open interest, funding, volume per underlying) | list: all; data: Analyst+ |
| 12 Nov | `figi` on `/entities/list` and treasury holdings by entity | Basic+ |
| 10 Nov (effective) | Open interest restated as single-sided (about 50% one-time drop for exchanges that reported double-sided) | - |
| 28 Oct | `fear_and_greed_index` in `/global`; `/global/fear_and_greed_chart` (daily from 14 Aug 2024) | chart: Analyst+ |
| 26 Oct | x402 pay-per-call at $0.005 USDC; payment on Base, Solana, Polygon | no key |
| 20 Oct | 21 new fiat currencies; `is_nsfw` on token info; anomalous trades excluded by default (`include_anomalous`, `is_anomalous` on 5 trade endpoints) | - |
| 19 Oct | Pools megafilter `quote_token_addresses` and `quote_token_preset=rwa_stock` | Analyst+ |
| 16 Oct | `/onchain/networks/{network}/pools/{pool_address}/liquidity_events` | Analyst+ |
| 6 Oct | `/insights` opened to Analyst | Analyst+ |
| 23 Sep | `/onchain/wallets/{address}/pnl`, `/onchain/networks/{network}/wallets/{address}/trades` | Analyst+ |
| 9 Sep | `/onchain/wallets/{address}/balances`, `/onchain/networks/{network}/wallets/{address}/transfers` | Analyst+ |
| 7-8 Sep | Pool and token trades within a time range (30-day max span); trade lookback and cursor pagination | Analyst+ |
| 27 Aug | RWA endpoints: `/rwas/list`, `/rwas/markets`, `/rwas/{id}`, `/rwas/{id}/tickers`, `/rwas/{id}/market_chart`, `/rwas/issuers/list`, `/rwas/issuers/{id}` | Basic+ |
| 16 Jun | `developer_address`, `developer_holding_percentage` on token info | - |
| 10 Jun | `/coins/{id}/supply_breakdown`; `/insights` (Enterprise at launch) | paid |
| 27 Mar | `/news` | Analyst+ |
| 24 Mar | `interval=hourly` on market charts for all plans (100-day windows) | all |
| 23 Mar | `gt_verified` on token info | - |
| 25 Feb | Top holders `include_pnl_details` (average buy price, buy/sell counts, realized and unrealized PnL) | Analyst+ |
| 12 Feb | Treasury holdings by entity gain valuation metrics and holding-change params | Basic+ |
| 20 Jan | Onchain OHLCV `15m`, `12h`, `1d` | - |

Late 2025, still relevant: `include_inactive_source` with `last_trade_timestamp` for tokens with no active pools (16 Dec 2025);
Top Token Traders (4 Dec 2025).

Endpoint details confirmed on the reference pages:
- [Liquidity events](https://docs.coingecko.com/reference/pool-liquidity-events-contract-address): Solana only (PumpSwap and
  Meteora DAMM v2), history from May 2026, fields `tx_from_address`, `kind` (add/remove), token amounts, `volume_in_usd`, `tx_hash`.
  The docs do not confirm that `tx_from_address` is the LP wallet.
- [Derivatives underlyings](https://docs.coingecko.com/reference/derivatives-underlyings): current snapshot per underlying
  (open interest, OI change 1h/24h, funding rate, volume), for coins and RWAs. No per-exchange breakdown, no history.
- [Wallet trades](https://docs.coingecko.com/reference/wallet-trades): per-trade USD prices, pool, DEX, `tx_hash`,
  `is_anomalous`; 30-day window per request, 7 days by default; no fee field.
- [Wallet PnL](https://docs.coingecko.com/reference/wallet-pnl): per-token realized/unrealized PnL, average buy/sell price.
- [RWA by ID](https://docs.coingecko.com/reference/rwas-id): `tokens[]` with `platforms` (chain to contract) and `issuer_details`;
  `tokenized_market_data` is the onchain tokenized market, not the underlying stock price.
- [Token info](https://docs.coingecko.com/reference/token-info-contract-address): `gt_verified`, `is_nsfw`, `is_honeypot`,
  mint/freeze authority, `developer_address`, `developer_holding_percentage`, holder distribution (Solana buckets),
  `launchpad_details`.
- [Top holders](https://docs.coingecko.com/reference/top-token-holders-token-address): up to 40 holders on Solana, Beta,
  optional PnL per holder.
- [Treasury by entity](https://docs.coingecko.com/reference/public-treasury-entity): `m_nav`,
  `total_asset_value_per_share_usd`, `holdings[].amount_per_share`, entry cost per holding.
- [x402](https://docs.coingecko.com/ai-integration/x402): five endpoints (Simple Price, Simple Token Price, Search Pools,
  Trending Pools by Network, Token Data by Address), $0.005 USDC per call, no API key, marked experimental.
- [Data delivery](https://docs.coingecko.com/docs/data-delivery-methods): WebSocket channels C1, G1, G2, G3, G5 on Basic+.

Data that competitors do not offer:
- [Birdeye](https://data.birdeye.so/docs/guides/data-accessibility-by-packages) (about 114 endpoints): no RWA or
  tokenized-stock data, no public-company treasury data, no CEX derivatives funding or open interest (perps cover
  Hyperliquid only), no news, no AI insights, no fear and greed, no CEX tickers, no category data, no supply breakdown;
  liquidity history exists but not add/remove events. Birdeye does have holder charts and wallet PnL.
- [DexScreener](https://docs.dexscreener.com/api/reference): token profiles, boosts, ads, community takeovers, trending
  metas and pair snapshots; no documented OHLCV history, trade history, holders, wallets, RWA, derivatives, treasury or news.
- So on Solana, only CoinGecko gives: liquidity add/remove events with sender, an RWA registry with issuer and per-chain
  contracts, derivatives OI and funding for coins and RWAs, treasury mNAV per share, news and insights, fear and greed,
  CEX tickers, an anomalous-trade flag, and x402 payment on Solana.

### Step 2: changes in the last 60 days (3 Oct to 2 Dec 2026)

- Solana Foundation says it holds a majority interest in CoinGecko (17 Nov). Solana-powered trading is planned for
  CoinGecko, GeckoTerminal and the app; API coverage to extend across onchain assets, RWAs and derivatives.
  [Blockhead](https://www.blockhead.co/2026/11/18/solana-foundation-backs-coingecko-and-its-product-chief-says-it-now-holds-a-majority/)
- Breakpoint London (15-17 Nov): Solana 1.0 label; ZelleUSD; MoneyGram and Solflare USDC cash-out in 170+ countries;
  Bitso MXNB peso stablecoin; Stripe USDC payouts on Solana; Samsung Wallet USDC; an X "trade" button on supported asset
  posts (US and Canada); Akash Compute Forwards; Superstate Exposure; x402 agent plug-ins (MoonPay PayBox); Anza: data
  storage about 7x cheaper. [Genfinity recap](https://genfinity.io/2026/11/18/solana-breakpoint-2026-recap-zelle-ice-coingecko-backpack-solana-1-0/)
- Jupiter "Aggregate Everything" (10-17 Nov): Pulse (tokens ranked by organic volume), Baskets (one deposit, market-cap or
  fixed weights, automatic rebalancing), Vaults (curators, private beta), Portfolio V3.
  [FXStreet release](https://www.fxstreet.com/press-releases/jupiter-launches-the-aggregate-everything-release-with-4-new-products-202611170919)
- Securitize Stocks on Solana: 12 US equities on 8 Oct, 25 by 2 Nov (incl. Strategy, Circle, SpaceX); some tickers already
  trade on Solana from other issuers.
  [Solana Compass](https://solanacompass.com/news/securitize-stocks-doubles-to-25-tokenized-us-equities-on-solana-adding-exxonmobil-disney-and-salesforce)
- xStocks weekend DEX volume: median weekend-day volume $2.4M in July to $55.2M in September; Raydium handles about 75%
  (published 12 Oct). [Crypto Briefing](https://cryptobriefing.com/xstocks-weekend-dex-volume-surges/)
- Pump.fun: callout rewards paid on follower profit from 10 Oct; 0.45% app fee paid out as referral rewards from 17 Oct;
  perps routed to Hyperliquid from 28 Oct; Predict tab (Polymarket) on 16 Nov.
  [Solana Compass](https://solanacompass.com/projects/pumpfun), [Crypto Briefing](https://cryptobriefing.com/pumpfun-zero-fee-solana-app-referral/)
- Sell-off on 15-16 Nov: BTC near $62,000, SOL down 19.7% on the week, $2.02B liquidated in 24 hours ($1.68B longs).
  [investingLive](https://investinglive.com/cryptocurrency/weekend-bitcoin-fell-to-four-month-low-near-62-000-as-crypto-liquidations-top-2-billion/)

### Step 3: complaints and gaps

- Koinly public bug report (21 May 2026): pump.fun memecoin trades synced from a Solana wallet are not merged and show
  "Missing market price"; manual merging is "not feasible" for someone who traded many memecoins.
  [Koinly feedback](https://feedback.koinly.io/bug-reports-public/p/solana-api-some-trades-with-fee-refunds-other-fees-are-not-merged-memecoins)
- Bitquery xStocks investigation: duplicate trade rows inflate volume on public dashboards; counterfeit tokens use xStock
  names (one fake TSLAx shows $102.9M volume against about $23,000 real); SpaceX has no public price, so no premium can be
  computed; weekend prices predicted Monday direction 87% of the time overall but 47% once market drift is removed.
  [Bitquery](https://www.bitquery.io/investigations/solana-tokenized-stocks-xstocks)
- Pump.fun callout rewards: the method for measuring follower profit is not published and can change without notice.
  [Crypto Briefing](https://cryptobriefing.com/pump-fun-callout-rewards-follower-profits/). Dethective analysis: top 50
  earners got almost $700,000, 80% of them called tokens averaging under $100,000 market cap; follower outcomes not reported.
  [Protos](https://protos.com/pump-fun-paid-700k-to-callers-shilling-mostly-tiny-tokens/)
- Memecoin outcomes (26 Oct 2026, citing Bitquery and LaunchWatch): 74% of about 2.9M sampled buyers held less SOL after
  two weeks; about 79% of Pump.fun launches had no trades after day one; about 89% of about 1.02M Meteora DAMM v2 pools fell
  below 1% of their starting SOL, and "an emptied pool alone doesn't prove fraud"; median 20 minutes from a manipulation
  flag to collapse. [Analytics Insight](https://www.analyticsinsight.net/meme-coin/how-to-spot-memecoin-scams-and-risky-token-launches)

### Step 4: past winners (formats already rewarded)

- Colosseum Cypherpunk (announced Dec 2025): hardware wallet (grand champion); prediction-market aggregator; group-chat
  trading; SocialFi; transaction debugger; x402 merchant dashboard; data aggregation and analytics layers; RWA oracle;
  MCP + x402 payments; remittances. [Colosseum](https://blog.colosseum.com/announcing-the-winners-of-the-solana-cypherpunk-hackathon/)
- Colosseum Frontier (June 2026): robotics DePIN (grand champion); prediction markets; yield rankings; thematic baskets
  (Cesto); AI-driven investing; social mobile trading.
  [Solana Compass](https://solanacompass.com/news/colosseum-announces-26-winners-of-the-solana-frontier-hackathon-the-largest-crypto-hackathon-ever)
- Helius [REDACTED] (April 2025, via Superteam Earn): fund-flow forensics tools, memecoin investigation dashboards,
  top-trader visualizations, Telegram analytics bots, security dashboards, data articles.
  [Helius](https://www.helius.dev/blog/redacted-hackathon-winners)
- CoinGecko MCP Hackathon 2025: voice assistant, trading simulator, chat analyst, weather-style market widgets,
  Telegram and X answer bots, capital-flow map. [CoinGecko](https://www.coingecko.com/learn/mcp-hackathon-winners-2025)
- Formats avoided below: generic chat analyst, trading simulator, weather-style widget, generic forensic dashboard,
  prediction-market aggregator, another basket product.

---

## Ideas

### 1. LP Exit Ledger
**Track:** Analytics, Data & Media

**One sentence:** For memecoin researchers and crypto journalists who cover Solana rugs, it publishes a daily autopsy of
every drained PumpSwap and Meteora DAMM v2 pool, showing who removed the liquidity, whether that wallet is the token's
developer, where the removed funds went and how much buyers had put in, so they can report how a token died rather than
only that it died.

**Finding it comes from:**
- Step 3: about 89% of about 1.02M DAMM v2 pools fell below 1% of starting SOL, and "an emptied pool alone doesn't prove
  fraud". https://www.analyticsinsight.net/meme-coin/how-to-spot-memecoin-scams-and-risky-token-launches
- Step 1: liquidity events endpoint (16 Oct 2026), Solana only, PumpSwap and DAMM v2, history from May 2026;
  `tx_from_address` on trades (18 Nov 2026); Solana wallet transfers (1 Dec 2026).
  https://docs.coingecko.com/changelog and https://docs.coingecko.com/reference/pool-liquidity-events-contract-address
- Step 1 competitor gap: Birdeye lists liquidity history but no add/remove events.
  https://data.birdeye.so/docs/guides/data-accessibility-by-packages

**CoinGecko endpoints:**
- `GET /onchain/networks/solana/new_pools` and `GET /onchain/pools/megafilter` (find PumpSwap and DAMM v2 pools)
- `GET /onchain/networks/solana/pools/{pool_address}/liquidity_events?kind=remove` (and `kind=add`)
- `GET /onchain/networks/solana/pools/{pool_address}/trades/range` (`tx_from_address`, `block_number`)
- `GET /onchain/networks/solana/tokens/{address}/info` (`developer_address`, `developer_holding_percentage`,
  `launchpad_details.migrated_destination_pool_address`, mint/freeze authority)
- `GET /onchain/networks/solana/tokens/{address}/top_holders?include_pnl_details=true`
- `GET /onchain/networks/solana/tokens/{token_address}/holders_chart`
- `GET /onchain/networks/solana/pools/{pool_address}/ohlcv/minute`
- `GET /onchain/networks/solana/wallets/{address}/transfers` (follow the remover's funds)

**How it uses Solana:** All subject data is Solana onchain (PumpSwap and Meteora DAMM v2 pools). Each autopsy links the
remove-liquidity transaction and the remover's onward transfers on a Solana explorer; each report can be shared as a Blink.

**Why most entrants will not build it:** The track example (launchpad survival study) counts which tokens survive; this
classifies why each pool died, which needs a join across three endpoints that are 2 to 8 weeks old and Analyst-only.
Entrants coming from DexScreener-style data will not know the liquidity events endpoint exists.

**Data facts:** Events start May 2026 and cover only PumpSwap and DAMM v2. The docs do not confirm that
`tx_from_address` is the LP wallet.

---

### 2. Callout Receipts
**Track:** Analytics, Data & Media

**One sentence:** For memecoin traders deciding which Pump.fun callers to follow, it shows each caller's record as a
follower would have lived it (the result of buying 1, 5 or 15 minutes after each call, after price impact, and whether
the caller's own wallet sold into that buying), so they can choose callers on follower results instead of
reward-leaderboard rank.

**Finding it comes from:**
- Step 2: Pump.fun pays callout rewards on follower profit from 10 Oct 2026. https://solanacompass.com/projects/pumpfun
- Step 3: the method is not published and can change without notice.
  https://cryptobriefing.com/pump-fun-callout-rewards-follower-profits/ ; Dethective: about $700,000 to the top 50 earners,
  mostly tokens under $100,000 market cap, follower outcomes not measured.
  https://protos.com/pump-fun-paid-700k-to-callers-shilling-mostly-tiny-tokens/
- Step 1: Solana support for Trades by Wallet Address (1 Dec 2026). https://docs.coingecko.com/changelog

**CoinGecko endpoints:**
- `GET /onchain/networks/solana/pools/{pool_address}/trades/range` (actual fills after the call time)
- `GET /onchain/networks/solana/tokens/{token_address}/trades/range`
- `GET /onchain/networks/solana/pools/{pool_address}/ohlcv/minute`
- `GET /onchain/networks/solana/tokens/{address}` (market cap and FDV at call time)
- `GET /onchain/networks/solana/tokens/{token_address}/pools` (reserves, for price impact at a follower's size)
- `GET /onchain/networks/solana/wallets/{caller_wallet}/trades` (did the caller sell after calling)
- `GET /onchain/wallets/{caller_wallet}/pnl?networks=solana`
- `GET /onchain/networks/solana/tokens/{address}/info` (`launchpad_details`, `developer_address`)

**How it uses Solana:** Callers' wallets and every fill are Solana onchain data. A caller can claim a profile by signing a
message with their Solana wallet; scorecards are shareable as Blinks.

**Why most entrants will not build it:** It needs timestamp-precise replays over trade-level data (30-day windows, cursor
pagination) and a defined follower-entry rule. No CoinGecko endpoint lists calls, so the entrant must build call
ingestion. KOL leaderboards measure the caller's own PnL, not what followers got.

**Data/access facts:** This research found no public Pump.fun callouts API. Calls would come from user-submitted links or
X posts, or unofficial endpoints. Wallet-trade lookback depth is not documented.

---

### 3. Weekend Tape
**Track:** Analytics, Data & Media

**One sentence:** For newsletter writers and traders who follow tokenized stocks on Solana, it publishes a Monday report
per ticker comparing the weekend Solana DEX move and the 24/7 stock-perp move with the actual Monday open, plus a running
record of when weekend trading called Monday right, so readers know how much weight to give weekend prices.

**Finding it comes from:**
- Step 2: median weekend-day xStocks DEX volume rose from $2.4M (July) to $55.2M (September).
  https://cryptobriefing.com/xstocks-weekend-dex-volume-surges/ ; Securitize added a second issuer for tickers already on
  Solana. https://solanacompass.com/news/securitize-stocks-doubles-to-25-tokenized-us-equities-on-solana-adding-exxonmobil-disney-and-salesforce
- Step 3: Bitquery found weekend prices called Monday direction 87% of the time overall but 47% stock-specific, in a
  one-month study nobody updates. https://www.bitquery.io/investigations/solana-tokenized-stocks-xstocks
- Step 1: `rwa_ids` filter and `rwa_id` on derivatives tickers (18 and 20 Nov 2026) put Solana tokenized stocks and
  stock perps in one API. https://docs.coingecko.com/changelog , https://docs.coingecko.com/reference/rwas-id

**CoinGecko endpoints:**
- `GET /rwas/list`; `GET /rwas/{id}?tokens=true&tokenized_market_data=true&perps_market_data=true`
- `GET /rwas/{id}/market_chart`; `GET /rwas/{id}/tickers`
- `GET /derivatives?rwa_ids={id}`; `GET /derivatives/underlyings?underlying_type=rwa&rwa_ids={id}`
- `GET /onchain/networks/solana/tokens/{token_address}/pools`
- `GET /onchain/networks/solana/pools/{pool_address}/ohlcv/hour`
- `GET /onchain/networks/solana/pools/{pool_address}/trades/range` (weekend trades, anomalous trades excluded)

**How it uses Solana:** The weekend price is the Solana onchain price of each tokenized stock, read from its Solana
contract (from `tokens[].platforms`) and Solana DEX pools. Each report can carry a Blink.

**Why most entrants will not build it:** It needs an official Monday open from an equity source plus timezone and holiday
alignment. Most tokenized-stock entrants will build the premium tracker example or reskin the `rwa-analytics` recipe; both
show a live gap, not a weekly forecast record.

**Data facts:** `/rwas/{id}` does not return the underlying stock price, so Friday close and Monday open need an external
equity feed. Past weekends can be backfilled from pool OHLCV.

---

### 4. x402 Receipts Agent
**Track:** AI Agents

**One sentence:** For Telegram trading-group admins who want a bot that answers "what is this Solana token or pool?"
without sharing an API key, it runs an agent that buys every CoinGecko data point it uses through x402 with USDC on Solana
and attaches the payment transaction to each number, so members can verify the bot fetched each figure instead of
inventing it.

**Finding it comes from:**
- Step 1: x402 price cut to $0.005 with Solana as a payment network (26 Oct 2026); five x402 endpoints, no API key.
  https://docs.coingecko.com/changelog , https://docs.coingecko.com/ai-integration/x402
- Track page: the agent lens is grounded answers with every number traceable; hackathon keys stop on 31 Dec 2026.
  https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data
- Step 2: Breakpoint added x402 plug-ins for agents on Solana.
  https://genfinity.io/2026/11/18/solana-breakpoint-2026-recap-zelle-ice-coingecko-backpack-solana-1-0/

**CoinGecko endpoints (x402, path prefix `/api/v3/x402/`):**
- Simple Price (`/x402/simple/price`)
- Simple Token Price
- Search Pools (`/x402/onchain/search/pools?network=solana`)
- Trending Pools by Network (`/x402/onchain/networks/solana/trending_pools`)
- Token Data by Address (`/x402/onchain/networks/solana/tokens/{address}`)
- Optional, labelled as unreceipted: keyed calls for `/onchain/networks/solana/tokens/{address}/info` and `top_holders`

**How it uses Solana:** The agent owns a Solana wallet with a few USDC and signs an x402 USDC authorization for each data
call. Every answer lists the Solana transaction signatures that paid for its numbers. Optionally the agent charges users
per question over x402 on Solana.

**Why most entrants will not build it:** Every entrant has a free Analyst key until 31 Dec, so nobody needs to pay per
call. x402 is marked experimental, needs an x402 client and a funded wallet, and covers only five endpoints, so the agent
has to be designed around that set.

**Data facts:** The doc says to read the price from the 402 response, since it may change.

---

### 5. Missing-Price Fixer
**Track:** AI Agents

**One sentence:** For Solana memecoin traders whose Koinly or CoinTracker import is full of "Missing market price" rows
from pump.fun trades, it runs an agent that reads the tax tool's export, matches each row to the actual Solana swap,
prices it from that swap's own fill (including tokens that have since died) and returns a corrected import file with a
transaction link per row, so they can file without hand-pricing hundreds of trades before the year closes.

**Finding it comes from:**
- Step 3: Koinly public bug report (21 May 2026) on unmerged pump.fun trades and "Missing market price".
  https://feedback.koinly.io/bug-reports-public/p/solana-api-some-trades-with-fee-refunds-other-fees-are-not-merged-memecoins
- Step 1: Solana support for Trades by Wallet Address (1 Dec 2026); `include_inactive_source` with `last_trade_timestamp`
  for tokens with no active pools (16 Dec 2025). https://docs.coingecko.com/changelog ,
  https://docs.coingecko.com/reference/wallet-trades

**CoinGecko endpoints:**
- `GET /onchain/networks/solana/wallets/{address}/trades` (`from`/`to` up to 30 days, cursor; `price_from_in_usd`,
  `price_to_in_usd`, `tx_hash`)
- `GET /onchain/networks/solana/wallets/{address}/transfers`
- `GET /onchain/networks/solana/pools/{pool_address}/trades/range` (fallback when a fill is missing from the wallet feed)
- `GET /onchain/networks/solana/tokens/{address}?include_inactive_source=true`
- `GET /onchain/networks/solana/tokens/{address}/info`
- `GET /onchain/networks/solana/pools/{pool_address}/ohlcv/minute` (fallback price at a timestamp)
- `GET /coins/solana/market_chart/range` (SOL leg of each swap)

**How it uses Solana:** The user connects a wallet or pastes an address. Solana transaction signatures are the matching
keys between tax-tool rows and onchain swaps.

**Why most entrants will not build it:** Tax plumbing is unglamorous. The consumer example is a full tax tool that
competes with Koinly; this is a repair layer that needs each tax tool's CSV format and LLM matching of ambiguous rows
(fee refunds, split fills).

**Data facts:** Wallet trades have no fee field. Lookback depth is not documented. Corrected prices need a
hand-checked sample.

---

### 6. Holder-Exit Sentinel
**Track:** AI Agents

**One sentence:** For holders of small-cap Solana tokens, it runs an agent that watches each token in their wallet for
the developer wallet or the most profitable top holders starting to sell or move tokens, and sends a sourced alert
saying who sold, what share of their position and how much profit they still hold, so the holder can decide within
minutes instead of finding out from the chart.

**Finding it comes from:**
- Step 3: median 20 minutes from a manipulation flag to collapse (LaunchWatch, October 2026).
  https://www.analyticsinsight.net/meme-coin/how-to-spot-memecoin-scams-and-risky-token-launches
- Step 1: `developer_address` (16 Jun 2026), holder PnL (25 Feb 2026), `tx_from_address` on trades (18 Nov 2026), Solana
  wallet endpoints (1 Dec 2026), OnchainPoolStats WebSocket (13 Nov 2026). https://docs.coingecko.com/changelog ,
  https://docs.coingecko.com/reference/token-info-contract-address ,
  https://docs.coingecko.com/reference/top-token-holders-token-address

**CoinGecko endpoints:**
- `GET /onchain/wallets/{address}/balances` (the user's holdings)
- `GET /onchain/networks/solana/tokens/{address}/info` (`developer_address`, `developer_holding_percentage`)
- `GET /onchain/networks/solana/tokens/{address}/top_holders?holders=40&include_pnl_details=true`
- `GET /onchain/networks/solana/tokens/{token_address}/trades` (`tx_from_address`)
- `GET /onchain/networks/solana/wallets/{developer_address}/trades` and `.../transfers`
- `GET /onchain/networks/solana/pools/{pool_address}/liquidity_events?kind=remove`
- WebSocket G2 (onchain trades) and G5 (OnchainPoolStats)
- `GET /news` and `GET /insights` (context for tokens with a CoinGecko coin ID)

**How it uses Solana:** The user connects a Solana wallet. All watched wallets and trades are Solana onchain; every alert
links the selling transaction on a Solana explorer.

**Why most entrants will not build it:** The new-pool scout example screens before buying. Watching insiders after
buying, for any wallet, has only been possible on Solana since the wallet endpoints added Solana on 1 Dec, and it needs
holder PnL, trade senders and the developer wallet joined together.

**Data facts:** Top holders are capped at 40 on Solana and are in Beta. Alerts need live data; a demo can replay a past
30-day window.

---

### 7. Real Stock Check
**Track:** Consumer Apps

**One sentence:** For a newcomer about to buy a tokenized stock such as Tesla on Solana, it says in plain language
whether the token is a real issuer's product or a lookalike, which issuer stands behind it, where it can actually be sold
and how its price compares with other issuers' versions, so they do not buy a counterfeit or an illiquid copy.

**Finding it comes from:**
- Step 3: counterfeit tokens use xStock names; one fake TSLAx shows $102.9M volume against about $23,000 real.
  https://www.bitquery.io/investigations/solana-tokenized-stocks-xstocks
- Step 2: Securitize launched separate tokens for tickers that already trade on Solana from other issuers (8 Oct, 2 Nov).
  https://solanacompass.com/news/securitize-stocks-doubles-to-25-tokenized-us-equities-on-solana-adding-exxonmobil-disney-and-salesforce
- Step 1: `/rwas/{id}` returns per-chain contracts and issuer; RWAs in `/search` (18 Nov 2026); anomalous-trade flag
  (20 Oct 2026). https://docs.coingecko.com/reference/rwas-id , https://docs.coingecko.com/changelog

**CoinGecko endpoints:**
- `GET /search?query=tesla` (`rwas` section)
- `GET /rwas/list`; `GET /rwas/{id}?tokens=true&tokenized_market_data=true`
- `GET /rwas/issuers/{id}`; `GET /rwas/{id}/tickers`
- `GET /onchain/search/pools?query={symbol}&network=solana` (find lookalikes)
- `GET /onchain/pools/megafilter?quote_token_preset=rwa_stock`
- `GET /onchain/networks/solana/tokens/{address}/info` (`gt_verified`, mint/freeze authority)
- `GET /onchain/networks/solana/tokens/{token_address}/trades?include_anomalous=true` (share of anomalous volume)
- `GET /onchain/wallets/{address}/balances` (scan a whole wallet)

**How it uses Solana:** The user pastes a Solana mint or connects a wallet to scan every stock token they hold. The check
is also delivered as a Blink that can be opened before swapping.

**Why most entrants will not build it:** The `rwa-analytics` recipe compares real issuers for analysts, and the pre-swap
check example is built around memecoin risk. Matching lookalikes against the RWA registry needs the RWA endpoints, which
most Solana entrants will not open.

**Data facts:** The `/rwas/{id}` doc shows only an Ethereum example under `platforms`; Solana contract coverage needs
checking.

---

### 8. Post Check
**Track:** Consumer Apps

**One sentence:** For people who see a token post on X now that X shows a "trade" button on asset posts, it adds a card
beside the post showing what someone who bought when it was posted would have now, how concentrated the holders are, how
much the developer holds and whether liquidity can absorb a sale, so they can judge the post before tapping trade.

**Finding it comes from:**
- Step 2: Breakpoint 2026, X "trade" button on supported asset posts for US and Canada users.
  https://genfinity.io/2026/11/18/solana-breakpoint-2026-recap-zelle-ice-coingecko-backpack-solana-1-0/
- Step 3: median 20 minutes from manipulation flag to collapse.
  https://www.analyticsinsight.net/meme-coin/how-to-spot-memecoin-scams-and-risky-token-launches
- Step 1: token info fields `developer_holding_percentage` (Jun 2026), `gt_verified` (Mar 2026), `is_nsfw` (Oct 2026).
  https://docs.coingecko.com/changelog , https://docs.coingecko.com/reference/token-info-contract-address

**CoinGecko endpoints:**
- `GET /onchain/search/pools?query={cashtag}&network=solana` (resolve the ticker)
- `GET /onchain/networks/solana/tokens/{address}`
- `GET /onchain/networks/solana/tokens/{address}/info`
- `GET /onchain/networks/solana/tokens/{token_address}/ohlcv/minute?before_timestamp=...` (price at post time)
- `GET /onchain/networks/solana/tokens/{address}/top_holders`
- `GET /onchain/networks/solana/tokens/{token_address}/pools`
- `GET /coins/{id}/market_chart/range` (for tokens with a CoinGecko coin ID)

**How it uses Solana:** It resolves posts to Solana mints and reads their Solana pools and holders. The card can be shown
as a Blink unfurl or a browser-extension overlay; a wallet flow opens only if the user chooses.

**Why most entrants will not build it:** It needs a browser extension, X page parsing and a replay anchored to the post's
timestamp. Most consumer entrants build standalone web apps, and the trade button is about two weeks old.

**Data/access facts:** The trade button covers US and Canada. No X API is needed for an extension reading the visible
post, but X page changes can break parsing.

---

### 9. Bag Triage
**Track:** Consumer Apps

**One sentence:** For a Solana user left holding dozens of memecoins after the November sell-off, it sorts every token in
the wallet into dead, stuck or sellable, shows what each could actually be sold for after price impact, and lets them
close dead token accounts to get back the SOL locked as rent, so they can clean up the wallet in one sitting.

**Finding it comes from:**
- Step 3: about 79% of Pump.fun launches had no trades after day one; 74% of sampled buyers held less SOL after two weeks.
  https://www.analyticsinsight.net/meme-coin/how-to-spot-memecoin-scams-and-risky-token-launches
- Step 2: 15-16 Nov sell-off, SOL down 19.7% on the week, $2.02B liquidated.
  https://investinglive.com/cryptocurrency/weekend-bitcoin-fell-to-four-month-low-near-62-000-as-crypto-liquidations-top-2-billion/
- Step 1: Solana wallet balances (1 Dec 2026); `include_inactive_source` and `last_trade_timestamp` (16 Dec 2025).
  https://docs.coingecko.com/changelog

**CoinGecko endpoints:**
- `GET /onchain/wallets/{address}/balances`
- `GET /onchain/wallets/{address}/pnl?networks=solana`
- `GET /onchain/networks/solana/tokens/multi/{addresses}?include_inactive_source=true` (`last_trade_timestamp`)
- `GET /onchain/networks/solana/tokens/{token_address}/pools` (reserves)
- `GET /onchain/networks/solana/pools/{pool_address}`
- `GET /onchain/networks/solana/tokens/{address}/info` (`is_honeypot`, `freeze_authority`)
- `GET /onchain/simple/networks/solana/token_price/{addresses}`

**How it uses Solana:** Wallet connect; the app builds burn and close-account transactions that the user signs, so rent
returns to their own wallet (no custody). Sellable tokens link out to a swap the user does elsewhere.

**Why most entrants will not build it:** A wallet cleaner sounds unglamorous, and the weekly digest example is about what
moved, not what is dead. Separating dead from sellable needs inactive-source data and pool-depth math that
DexScreener-style data does not give.

**Data facts:** The app does not execute swaps.

---

### 10. Squeeze Gauge
**Track:** Trading & Financial Markets

**One sentence:** For traders holding Solana ecosystem tokens such as JUP, JTO, BONK or PYTH, it shows how large
centralized-exchange perp open interest and funding are relative to each token's onchain Solana DEX liquidity, and how
fast open interest is changing, so they can see when a token is set up for a liquidation cascade.

**Finding it comes from:**
- Step 2: $2.02B liquidated on 15-16 Nov, longs about five times shorts, SOL down 19.7% on the week.
  https://investinglive.com/cryptocurrency/weekend-bitcoin-fell-to-four-month-low-near-62-000-as-crypto-liquidations-top-2-billion/
- Step 1: `/derivatives/underlyings` with OI, OI change and funding (13 Nov 2026); `coin_ids` filter on `/derivatives`
  (20 Nov 2026); open interest restated to single-sided from 10 Nov (about 50% drop for some exchanges).
  https://docs.coingecko.com/changelog , https://docs.coingecko.com/reference/derivatives-underlyings
- Step 1 competitor gap: Birdeye perps cover Hyperliquid only; DexScreener has no derivatives.
  https://data.birdeye.so/docs/guides/data-accessibility-by-packages

**CoinGecko endpoints:**
- `GET /derivatives/underlyings/list`; `GET /derivatives/underlyings?coin_ids=...`
- `GET /derivatives?coin_ids=...` (with `contract_type` filter)
- `GET /derivatives/exchanges`; `GET /derivatives/exchanges/{id}`
- `GET /coins/{id}/tickers` (CEX spot venues)
- `GET /onchain/networks/solana/tokens/{token_address}/pools` (reserves)
- `GET /onchain/networks/solana/pools/{pool_address}/ohlcv/hour`
- `GET /coins/{id}/market_chart/range?interval=hourly`
- `GET /global` (`fear_and_greed_index`); `GET /global/fear_and_greed_chart`

**How it uses Solana:** The denominator of the gauge is Solana onchain DEX liquidity for each token. The user connects a
wallet to see the gauge for what they hold; alerts can be shared as Blinks.

**Why most entrants will not build it:** The funding and basis monitor example compares funding with spot price; this
compares leverage with onchain depth, which needs CEX derivatives data, Solana pools and a correction for the 10 Nov open
interest restatement. Most Solana-native entrants never open the derivatives endpoints.

**Data facts:** The underlyings endpoint returns a current snapshot and no OI history endpoint was found, so OI history
must be collected from the first day of the build (about two weeks by the deadline).

---

### 11. Basket Backtester
**Track:** Trading & Financial Markets

**One sentence:** For Solana users choosing a Jupiter Basket or designing their own, it backtests the basket under
market-cap weights and fixed weights over CoinGecko history, including constituents that later died, and charges each
rebalance the price impact implied by real pool depth, so they see return, drawdown and rebalancing drag before depositing.

**Finding it comes from:**
- Step 2: Jupiter Baskets (mid-Nov 2026), one deposit, market-cap or fixed weights, automatic rebalancing.
  https://www.fxstreet.com/press-releases/jupiter-launches-the-aggregate-everything-release-with-4-new-products-202611170919
- Step 1: hourly market chart on all plans (24 Mar 2026), `/coins/megafilter` (1 Dec 2026), `include_inactive_source`
  for dead tokens. https://docs.coingecko.com/changelog
- Step 4: a thematic-baskets product (Cesto) already won Frontier; this is a tool for basket buyers, not another basket.
  https://solanacompass.com/news/colosseum-announces-26-winners-of-the-solana-frontier-hackathon-the-largest-crypto-hackathon-ever

**CoinGecko endpoints:**
- `GET /coins/categories/list`; `GET /coins/categories`; `GET /coins/markets?category=...`
- `GET /coins/megafilter`
- `GET /coins/{id}/market_chart/range?interval=hourly`; `GET /coins/{id}/ohlc/range`
- `GET /onchain/networks/solana/tokens/{token_address}/pools`
- `GET /onchain/networks/solana/pools/{pool_address}/ohlcv/day`
- `GET /onchain/networks/solana/tokens/{address}?include_inactive_source=true`
- `GET /onchain/wallets/{address}/balances` (import current holdings as a basket)

**How it uses Solana:** Constituents are Solana tokens, rebalance costs come from Solana pool depth, and the user can
import a basket from their wallet. The output is a basket spec the user can recreate on Jupiter; the app executes nothing.

**Why most entrants will not build it:** Baskets are about three weeks old. The backtester example tests single-token
rules on pool history; modelling weights, rebalance costs and dead constituents is portfolio work most entrants skip.

**Data facts:** Hourly data comes in windows of up to 100 days per call. The rebalance-cost model needs hand checks
against real Jupiter quotes.

---

### 12. Treasury Look-Through
**Track:** Trading & Financial Markets

**One sentence:** For traders of tokenized crypto-treasury stocks on Solana, such as tokenized Strategy shares, it shows
how much BTC (or other crypto) each token represents and a 24/7 premium to holdings computed from the Solana token price,
including weekends when the stock market is shut and bitcoin keeps moving, so they can see when the token is cheap or
rich against what the company holds.

**Finding it comes from:**
- Step 1: treasury by entity returns `m_nav`, `total_asset_value_per_share_usd` and `holdings[].amount_per_share`
  (valuation metrics, 12 Feb 2026); FIGI on entities (12 Nov 2026).
  https://docs.coingecko.com/reference/public-treasury-entity , https://docs.coingecko.com/changelog
- Step 2: Securitize Stocks on Solana include Strategy.
  https://solanacompass.com/news/securitize-stocks-doubles-to-25-tokenized-us-equities-on-solana-adding-exxonmobil-disney-and-salesforce ;
  weekend DEX trading of tokenized stocks is growing. https://cryptobriefing.com/xstocks-weekend-dex-volume-surges/

**CoinGecko endpoints:**
- `GET /entities/list` (`symbol`, `figi`)
- `GET /public_treasury/{entity_id}`
- `GET /public_treasury/{entity_id}/{coin_id}/holding_chart`
- `GET /public_treasury/{entity_id}/transaction_history`
- `GET /rwas/list`; `GET /rwas/{id}?tokens=true` (Solana contract of the tokenized share)
- `GET /onchain/simple/networks/solana/token_price/{addresses}`
- `GET /onchain/networks/solana/pools/{pool_address}/ohlcv/hour`
- `GET /simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd`
- `GET /coins/{id}/market_chart/range`

**How it uses Solana:** The share price comes from the Solana DEX token. A connected wallet shows the look-through BTC,
ETH or SOL exposure of the user's tokenized stock holdings.

**Why most entrants will not build it:** The treasury risk tracker example looks at companies, not their tokenized shares.
Linking treasury entities to RWA tokens by ticker or FIGI and recomputing premium per share from a Solana price is a join
across two endpoint families that most entrants will not touch.

**Data facts:** Entities carry FIGI but the `/rwas` docs do not mention FIGI, so the mapping is by ticker symbol. Check
that tokenized Strategy shares appear in `/rwas/list`. The treasury endpoint does not return shares outstanding; it gives
per-share values directly.
