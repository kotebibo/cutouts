# 13 - Holder-Exit Sentinel

**Research note:** The shared web-search budget for this session was already used up when this research started. All 4 WebSearch calls I tried returned "not performed". So this report rests on (a) Colosseum Copilot project search (3 queries over Colosseum's hackathon corpus) and (b) about 60 direct page opens of products, docs and tutorials I could reach by URL. I could not run open-web or GitHub searches. Telegram-only bots and GitHub repos are therefore under-covered (see "What you could not verify"). Treat "not found" below as "not found by direct checks", not as "does not exist".

---

**Idea:**
Holder-Exit Sentinel (Track 02 AI Agents): for holders of small-cap Solana tokens, an agent watches each token in their wallet for the developer wallet or the most profitable top holders starting to sell or move tokens. It then sends a sourced alert: who sold, what share of their position, and how much profit they still hold, so the holder can decide within minutes instead of finding out from the chart.

**One-sentence restatement:**
For retail holders of small-cap Solana memecoins who do not watch a trading terminal all day, it watches the dev wallet and the top 40 holders of every token in their connected wallet, and alerts them (with the transaction link) when one of those wallets sells or moves tokens, so they can decide whether to exit before the price collapses.
(The user can be named. But the most active part of that group, full-time "trench" traders, already use GMGN, Cielo or Jupiter, which cover parts of this job. See below.)

---

## Gate verdict: PARTIAL

No single product I opened does the whole job: dev wallet plus top holders plus the seller's remaining profit, set up automatically from your connected wallet. But every piece of the job is live in a tool this user already uses:

- **Top-holder sell/send alerts on Solana** are live in Cielo's "Dynamic Holders Tracking" agent. It is on the Whale plan, $199/month billed yearly.
- **A dev-sell trigger on tokens you hold** is live in GMGN's "Auto Trading: Dev Sell". It auto-sells your position instead of alerting you.
- **Creator-sell alerts** are sold by RugBuster: a webhook on its Growth plan, plus a phone app. It says all plans are free during its beta.
- **Jupiter's token page** already shows dev buy/sell markers on the chart and a Holders tab with each holder's realized and unrealized PnL. Its Watchlist lets you follow any wallet and get in-app alerts when it buys or sells.

**The single clearest difference:** each alert would state how much unrealized profit the seller still holds (their remaining "overhang"), using CoinGecko's top-holder PnL. None of the alert products I opened shows PnL in its alerts:
- Cielo's Dynamic Holders Tracking page does not mention PnL.
- Solana Tracker's dev_holding and top10 streams carry no PnL.
- GMGN's wallet alerts mention no PnL.

**Would a user notice it in 10 seconds?** Only partly. The alert itself looks like any other "X sold" Telegram ping that GMGN or Cielo users already get. The PnL line is visible only if the reader compares the two alerts. The zero-setup "connect wallet, every token is watched" scope is easier to see than the PnL line, but it is a convenience, not a new capability.

---

## Closest existing things

| Name | URL | What it does | What it lacks vs. your idea |
|---|---|---|---|
| Cielo: Dynamic Holders Tracking agent | https://docs.cielo.finance/wallet-tracking/research-agents/dynamic-holders-tracking.md (agent list: https://docs.cielo.finance/wallet-tracking/research-agents.md, plans: https://cielo.finance) | "Watch any token's top holders in real time. The agent pings on their buys, sells, sends, and receives." Covers the top 10 to 100 wallets (default 20). Sold events have a USD floor (default $50). Send/receive events trigger at a % of the holder's balance. It auto-adds wallets that receive tokens from a tracked holder ("follows the supply"). Chains: Solana, Ethereum, Base, Robinhood. Delivery: Telegram or Discord. Whale plan ($199/mo yearly). Live product; no date on the page. | You paste each token address by hand; it does not read your wallet. No PnL is mentioned, so no "profit still held". No specific dev-wallet watch: the dev is covered only if it ranks in the top N. Costs $199/mo. |
| Cielo: Top Holders Supply Change agent | https://docs.cielo.finance/wallet-tracking/research-agents/top-holders-supply-change.md | Alerts when the top 20 holders' combined share of supply moves by X% in a rolling window. Example alert: "11.0% → 8.5% (-2.5%) in 1h". Solana included. Pro or Whale plan. | Aggregate only: no holder identity, no PnL, no dev. Tokens come from market-cap and age filters, not your wallet. |
| GMGN: Auto Trading "Dev Sell" | https://docs.gmgn.ai/index/auto-trading-dev-sell.md | When the token creator ("Dev") sells at least the ratio you set in one transaction, it automatically sells your position at your chosen ratio. You must hold a position and create a task per token. Buying with Dev Sell selected creates the task automatically. GMGN's Telegram bot link is `GMGN_sol_bot`, but the page never names Solana. | Dev only, no top holders. It acts (sells) rather than explaining: no "who / what share / profit left" alert. No PnL. |
| GMGN: wallet tracking alerts | https://docs.gmgn.ai/index/wallet-alert-on-telegram.md, https://docs.gmgn.ai/index/alert-sniper-new-following-limit-orders.md, https://docs.gmgn.ai/index/token-page-chart-multicharts-activity-trading-system.md | Follow wallets (up to 100 on web, 10 via the Telegram /add command) and get buy/sell alerts by Telegram bot, web notification or app push ("receive push alerts whenever these tracked wallets make new trades"). The token chart can show "Dev trading" icons. Order types include "Sell on Dev Sell". | Manual: you choose which wallets to follow. Docs show no automatic dev/top-holder set per held token. No PnL in alerts. |
| RugBuster | https://rugbuster.io/ (Colosseum record: https://colosseum.com/projects/explore/rugbuster) | "Scanners check the code. RugBuster watches the creator." Its Growth plan ($149/mo, free during beta) includes "a webhook the moment a tracked creator sells". It says the creator-sell alert also comes "on their phone, through the RugBuster app on the Solana dApp Store". There is a scanner API (also $0.01 per scan via x402) and a Chrome extension. Footer shows v1.08; the page cites checks read on 28 Sep 2026 and "113,000+ tokens scanned since May 2026". Submitted to Colosseum Crypto World's Fair (Sep 2026); no prize. | Creator only, no top holders. No profit-held figure. It does not say it watches the tokens in your wallet: you track creators. I did not verify that the alerts work. |
| Jupiter token page and Watchlist | https://docs.jup.ag/user-docs/trade/spot/token-page.md, https://docs.jup.ag/user-docs/manage/portfolio/watchlist.md | Token page: "Dev markers show when the developer wallet bought or sold" on the chart. The Holders tab shows each holder's PnL, unrealized PnL, bought amount and average entry. Dev Info shows the dev wallet. Watchlist: a bell on any followed wallet gives "an in-app notification when that wallet buys or sells a token." | Passive: no alerts for dev or top-holder activity on tokens you hold, unless you follow each wallet by hand. Alerts are in-app only. No combined "who sold, share sold, profit left" message. |
| Solana Tracker: Datastream Safety Streams | https://docs.solanatracker.io/guides/datastream-safety.md | WebSocket rooms per token: `dev_holding:{token}` (creator holding % with previous %), `top10:{token}`, `insider:{token}`, `sniper:{token}`, `bundlers:{token}`. Premium, Business and Enterprise plans. | A developer data feed, not a consumer product. No PnL. It is evidence that the "dev sold" signal is already a commodity data feed. |
| Daiko (Colosseum Breakout 2025, 4th Place AI, $10k) | https://colosseum.com/projects/explore/daiko, live site https://daiko.ai | 2025 submission: personalized sell signals for your portfolio. The pitch summary lists triggers such as "top wallet holdings shifts". Today the site describes "A Telegram client for trading groups" with "holder analysis". It is invite-only. | Did not specifically name the dev wallet or show the seller's PnL. The product has since pivoted. It still shows that "AI sell signals from holder shifts on your portfolio" won a Colosseum prize. |
| Other Colosseum submissions, none placed (from Copilot search) | https://colosseum.com/projects/explore/who-rugged, https://colosseum.com/projects/explore/big-fish-alert, https://colosseum.com/projects/explore/pump-guard, https://colosseum.com/projects/explore/memescope | Who Rugged: betting on whether specific holders will sell. Big Fish Alert: top-10 concentration verdicts. Pump Guard: top-50 holder risk score. Memescope: insider profit forensics. | None does post-buy alerts on dev or top-holder exits with PnL for your wallet's tokens. |
| CoinGecko tutorial: wallet tracking | https://www.coingecko.com/learn/track-crypto-wallet-transactions-balances-pnl | Published 2 Oct 2026, updated 1 Dec 2026. A Python walkthrough of the wallet balances, trades, transfers and PnL endpoints for one wallet (Analyst+); uses `network="solana"`. | No alerts, no top holders, no dev wallet. Copy risk is low but not zero: the "per-wallet trades + PnL" layer of your app would match this tutorial. |
| CoinGecko Long Tail AI Agents listing and Builder Kit | https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data, https://faint-thicket-5vqq.here.now/recipes/market-agent/ | Example ideas: token due-diligence agent (includes "top holder concentration"), "why did it move", Squads treasury agent, new-pool scout, swap price check. The reference agent recipe answers "Which of my holdings are in today's news". | None of the examples or the recipe is a post-buy holder-exit watcher, so this is not a tutorial copy. |

Checked with no match:
- **GeckoTerminal homepage** (https://www.geckoterminal.com/): no holder or dev alerts described.
- **Phantom help center** (https://help.phantom.com/hc/en-us): inconclusive.
- **DexScreener docs** (https://docs.dexscreener.com/, https://docs.dexscreener.com/llms.txt): no holder or alert pages.
- **RugCheck API spec** (https://api.rugcheck.xyz/swagger/doc.json): insider graph and insider networks endpoints only, no alerts.
- **Bubblemaps** (https://bubblemaps.io): real-time distribution tracking, no sell alerts described.
- **Nansen docs** (https://docs.nansen.ai/): did not describe holder alerts.
- **Birdeye data docs** (https://data.birdeye.so/docs/llms.txt): data API with top holders, top traders and wallet/large-trade WebSockets, no consumer alerts.
- **CoinGecko MCP hackathon 2025 winners** (https://www.coingecko.com/learn/mcp-hackathon-winners-2025): none on this topic.

---

## Searches run

**Open-web searches (all failed: session search budget exhausted, no results returned):**
1. "Solana token dev wallet sell alert telegram bot holders"
2. "alert when developer wallet sells my memecoin Solana"
3. "top holders selling alert Solana token tracker "top holders" sell notification"
4. "github solana dev wallet monitor sell alert bot"

**Colosseum Copilot project search (Colosseum hackathon corpus, all hackathons 2024-2026):**
5. "alert token holders when the developer wallet or top holders of a Solana memecoin sell; insider exit, dev sell, whale dump alert for holders". 25 results. Closest: RugBuster, Who Rugged, Big Fish Alert, Pump Guard, memescope, wallet trackers.
6. Same idea in plain-user wording ("watch tokens in my connected wallet and notify me when dev wallet or insiders or top holders start selling so I can exit before the dump"), winners only. Closest winner: Daiko (Breakout 2025, 4th AI).
7. "AI agent monitors my portfolio tokens and alerts me when the token creator wallet or top holders with big profits dump, showing who sold and how much", diversified. No new close match beyond RugBuster.

**Direct checks of big tools and products (opened by URL):**
8. GMGN docs: index, llms.txt, alert channel/bot, auto-sell, Dev Sell, alerts page, wallet alert on Telegram, smart-money tracking, token page, insiders page.
9. Cielo: homepage, docs index, llms.txt, research-agents overview, Dynamic Holders Tracking, Top Holders Supply Change.
10. Jupiter docs: launchpad page, llms.txt, token page, watchlist.
11. RugBuster: Colosseum record, GitHub org, website repo `index.html`, rugbuster.io. rugbuster.ai does not resolve; rugbuster.xyz is a parked domain.
12. Solana Tracker: docs index, Datastream overview, token-safety guide, Safety Streams guide, homepage.
13. Others: Birdeye data docs and llms.txt, RugCheck homepage and API spec, GeckoTerminal homepage, DexScreener docs and llms.txt, Phantom help center, Nansen docs, Bubblemaps, Daiko site.
14. Blocked: Axiom (docs.axiom.trade and axiom.trade both returned 403) and Solscan (403). Their features are unverified.

**CoinGecko's own material:**
15. Long Tail AI Agents listing, Long Tail hackathon page, Builder Kit index, market-agent recipe.
16. coingecko.com/learn/category/api (18 of 161 guides visible), the wallet-tracking tutorial, the "Best Crypto Webhook APIs" article, and the MCP hackathon 2025 winners page.

**GitHub:**
17. github.com/topics/solana-wallet-tracker and github.com/topics/pumpfun: both 404. No GitHub search was possible.

**Published studies:**
18. Analytics Insight on the LaunchWatch study (https://www.analyticsinsight.net/meme-coin/how-to-spot-memecoin-scams-and-risky-token-launches, 26 Oct 2026). It reports a "median interval of 20 minutes after detection" to collapse for flagged Pump.fun tokens. Methodology is not described.

**Not checked:** Step Finance, Squads (not relevant to this job), Photon, BullX, Trojan, Padre, Telegram-only "dev sold" bots, Superteam Earn past hackathon winners.

---

## CoinGecko endpoints

Base URL: `https://pro-api.coingecko.com/api/v3`. Analyst plan per the pricing page (https://www.coingecko.com/en/api/pricing): $129/month, "500k call credits/mo", "500 rate limit/min", 10 sockets. "Confirmed" below means the page I opened states it. I made no API calls.

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /onchain/wallets/{address}/balances?networks=solana` ([docs](https://docs.coingecko.com/reference/wallet-token-balances)) | The user's holdings: token address, balance, price_usd, value_usd, h24 change, total_reserve_in_usd (liquidity), coingecko_coin_id | Analyst, Lite, Pro, Enterprise | Current only; no date parameter | Confirmed in docs. Solana (`solana`) is listed; it must be queried separately from EVM chains. |
| `GET /onchain/networks/solana/tokens/{address}/info` ([docs](https://docs.coingecko.com/reference/token-info-contract-address)) | `developer_address`, `developer_holding_percentage` (nullable), holder count and distribution (Solana buckets top_10 / 11_20 / 21_40 / rest), mint/freeze authority, is_honeypot, launchpad_details | Reference page does not state a plan. Endpoint overview lists it for all paid plans incl. Basic. | Current snapshot. Dev fields added 16 Jun 2026 ([changelog](https://docs.coingecko.com/changelog)) | Endpoint and fields confirmed in docs. Whether `developer_address` is populated for Solana tokens could not be confirmed: the changelog gives no network list. |
| `GET /onchain/networks/solana/tokens/{address}/top_holders?holders=40&include_pnl_details=true` ([docs](https://docs.coingecko.com/reference/top-token-holders-token-address)) | Per holder: rank, address, label, amount, % of supply, USD value, average_buy_price_usd, total_buy_count, total_sell_count, realized and unrealized PnL (USD and %). All PnL fields are nullable. | Analyst, Lite, Pro, Enterprise | Snapshot only (`last_updated_at`); no history. Beta. Max 40 holders on Solana. Update frequency left blank. | Confirmed in docs. PnL option added 25 Feb 2026 (changelog). Solana is named in the 40-holder limit. |
| `GET /onchain/networks/solana/tokens/{token_address}/top_traders` ([docs](https://docs.coingecko.com/reference/top-token-traders-token-address)) | Up to 50 traders (the docs conflict on the max): realized/unrealized PnL, token_balance, average buy/sell price, buy/sell counts and amounts; `sort=token_balance_desc` available | Analyst, Lite, Pro, Enterprise | Beta. "Only tokens created after 1 September 2023". No stablecoins or wSOL. | Confirmed in docs (Solana appears in the examples). |
| `GET /onchain/networks/solana/tokens/{token_address}/trades` ([docs](https://docs.coingecko.com/reference/token-trades-contract-address)) | Trades across all pools with `tx_from_address` ("transaction sender"), `kind` (buy/sell), tx_hash, block_timestamp, amounts, volume_in_usd, is_anomalous. Up to 300 per page, with a cursor. | Analyst, Lite, Pro, Enterprise | `trading_period` 1d, 7d or 30d. Total lookback not stated. | Confirmed in docs. Whether the Solana "sender" is always the wallet that owned the tokens could not be confirmed. |
| `GET /onchain/networks/solana/tokens/{token_address}/trades/range` (listed in the [endpoint overview](https://docs.coingecko.com/reference/endpoint-overview)) | Token trades inside a from/to window | Analyst+ | At most 30 days per request (changelog, 7 Sep 2026). Total depth not stated. | Listed in the overview and changelog. I did not open its reference page. |
| `GET /onchain/networks/solana/wallets/{address}/trades` ([docs](https://docs.coingecko.com/reference/wallet-trades)) | One wallet's DEX trades (e.g. the dev's): kind, token amounts, USD prices, tx_hash, tx_from_address, `token` filter | Analyst, Lite, Pro, Enterprise | Default 7 days, max 30 days per request. Total lookback not stated. | Confirmed in docs. The reference page lists no networks. Solana support is stated only in the changelog entry of 1 Dec 2026. |
| `GET /onchain/networks/solana/wallets/{address}/transfers` ([docs](https://docs.coingecko.com/reference/wallet-token-transfers)) | One wallet's token transfers: from/to address, token, amount, tx_hash, `direction` in/out, `token` filter. No USD value. | Analyst, Lite, Pro, Enterprise | Default 7 days, max 30 days per request. Total lookback not stated. | Confirmed in docs. Solana is listed, but "Native token transfers (… SOL on Solana) are not supported yet." |
| `GET /onchain/wallets/{address}/pnl?networks=solana` ([docs](https://docs.coingecko.com/reference/wallet-pnl)) | Per-token realized/unrealized PnL, average buy/sell price, buy/sell counts and amounts for a wallet. No token filter. | Analyst, Lite, Pro, Enterprise | "All-time", as of now. No as-of-date option. | Confirmed in docs. Solana support stated in the changelog of 1 Dec 2026, not on the reference page. |
| `GET /onchain/networks/solana/tokens/{token_address}/pools` ([docs](https://docs.coingecko.com/reference/top-pools-contract-address)) | Top pools for a token, up to 20 per page. Needed to pick pools for the WebSocket. | Base plan not stated; "Pagination beyond 10 pages requires Analyst" | Current | Endpoint confirmed. The page does not mention Solana. |
| `GET /onchain/networks/solana/tokens/{token_address}/holders_chart` ([docs](https://docs.coingecko.com/reference/token-holders-chart-token-address.md)) (optional context) | `[timestamp, holder_count]` pairs | Analyst, Lite, Pro, Enterprise | `days` = 7 (all points), 30 (daily) or max (weekly). Depth not stated. Beta. | Confirmed in docs. Solana is listed. |
| WebSocket `OnchainTrade` at `wss://stream.coingecko.com/v1` ([docs](https://docs.coingecko.com/websocket/onchaintrade.md), [overview](https://docs.coingecko.com/websocket.md)) | Per-pool trade stream: `txf` (tx_from_address), `ty` (b/s), `to`/`toq` amounts, `vo` USD volume, `tx` hash, `bn` block. "As fast as ~0.1 seconds for actively traded pools." | Basic and above. Analyst: 10 connections, 100 subscriptions per channel per socket, 0.1 credit per response. In beta, excluded from the SLA. | Live only | Fields and limits confirmed in docs. Solana pool support could not be confirmed: no Solana example or network list on the page. |

**Credit budget (my arithmetic, not from the docs):**
- **Polling cost.** Suppose you poll top_holders + token trades + dev wallet trades + dev wallet transfers once a minute for 10 tokens. That is about 40 calls/min, or roughly 1.7M calls a month. That is more than three times the Analyst allowance of 500k credits.
- **WebSocket cost.** The WebSocket is cheaper per event, but it charges 0.1 credit per message. A busy memecoin pool could use a large share of 500k credits a month on its own. I could not find message volumes to check this.

---

## Hardest part

Correctly attributing a sell to "the dev" or "a top holder", and stating "share of position sold" and "profit still held", fast enough to matter. The data makes this harder than it looks:

- **`top_holders` is a Beta snapshot.** It has no history, a 40-holder cap on Solana, nullable PnL fields and a blank update frequency. You cannot ask "who was a top holder yesterday" or "what was their PnL at the moment they sold".
- **`tx_from_address` is the transaction sender, not necessarily the token owner.** The usual insider pattern is to move tokens to a fresh wallet and sell from there. Catching that means chaining wallet transfers (30-day windows, no USD values) to follow the supply. That is exactly what Cielo's agent already does ("Wallets that receive tokens from a tracked holder are also added automatically").
- **Speed versus cost.** Real-time detection needs the per-pool WebSocket. You have to map each held token to its pools and fit within 100 subscriptions per socket and the per-message credit cost. Polling REST at a useful interval exceeds the Analyst credit allowance.
- **Live data and the demo.** A demo replay of a past dump can rebuild who sold from trades. It cannot rebuild their rank or PnL as of that moment, because wallet PnL is "all-time" as of now. A live demo depends on a dev or whale selling during recording.
- **Hand checking.** Every share-sold and profit-left figure has to be checked by hand against Solscan for the demo cases.

## Strongest objection

"The traders this is for already have it, and faster. GMGN auto-sells my bag the moment the dev sells (I don't even need to read an alert). Cielo pings my Telegram when a token's top holders sell or send, and follows the tokens to fresh wallets. Jupiter marks dev sells on the chart and shows every holder's PnL. Your agent polls Beta endpoints with undocumented refresh rates through a third-party API. Why would I trust it to beat those tools inside the 20-minute window that is your whole pitch? What does the PnL line change about my decision that a 'dev sold 40%' ping doesn't?"

---

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 3 | The need is real. A reported median of 20 minutes from a manipulation flag to collapse (Analytics Insight on LaunchWatch, 26 Oct 2026; method not described) supports alerts within minutes. But GMGN Dev Sell, Cielo Dynamic Holders Tracking and Jupiter's dev markers already serve this user, so the added usefulness is the PnL line and the zero-setup scope. |
| Finishability | 3 | Every needed endpoint is documented on Analyst, nothing holds funds, and no third-party approval is needed. But alerts need live data, a replay cannot reconstruct as-of-sale holder rank or PnL, sell attribution must be checked by hand, and Solana support for the WebSocket and `developer_address` is unconfirmed. |
| CoinGecko data at work | 4 | The core signals are CoinGecko-only joins confirmed in the docs: `developer_address` (token info, 16 Jun 2026), `top_holders` with `include_pnl_details` (25 Feb 2026), `tx_from_address` on token trades and the OnchainTrade WebSocket (18 Nov 2026), and Solana wallet trades/transfers/PnL (changelog, 1 Dec 2026). |
| Differentiation | 2 | Cielo (https://docs.cielo.finance/wallet-tracking/research-agents/dynamic-holders-tracking.md), GMGN Dev Sell (https://docs.gmgn.ai/index/auto-trading-dev-sell.md), RugBuster creator-sell alerts (https://rugbuster.io/) and Solana Tracker's `dev_holding` stream already cover the dev or top-holder sell signal. Only the PnL-in-alert and auto-from-wallet scope are new. |
| Solana integration | 3 | All watched data is Solana onchain activity, with a wallet connect (read-only) and explorer links. There is no transaction or program, so it is the lighter form of "meaningful Solana use". |
| Demo story | 3 | "Dev sold 40% at minute 0, still holds $X profit, chart broke at minute 20" is easy to follow. But it needs a real event during recording, or a replay whose PnL figures are as of today rather than as of the sale. |
| Attention | 3 | A "dev just sold, still sitting on $X profit" card is screenshot-friendly. But similar sell pings already circulate from GMGN and Cielo, and I have no evidence of demand for the PnL variant. |

---

## What you could not verify

**Gaps from the search outage:**
- **Open-web and GitHub search were unavailable.** Telegram-only "dev sold" bots, GitHub repos, and other Long Tail entrants could already do this and would not show up here. Another research report in this folder found a same-hackathon competitor through GitHub. I could not run that check for this idea.
- **Axiom** (both domains return 403), **Photon, BullX, Trojan and Padre** (not opened): whether they offer dev or top-holder sell alerts is unverified. Axiom and GMGN-style terminals are the likeliest places for an exact match.
- **Superteam Earn past hackathon winners:** no search was possible. Only the Long Tail pages and CoinGecko's 2025 MCP hackathon winners were checked.

**Competitor claims I could not check:**
- **RugBuster:** creator-sell alerts are claimed on its site but not tested. I did not open the dApp Store listing or find a Telegram bot handle. Its Colosseum description mentions a Telegram bot; its site lists only a personal Telegram link.
- **Cielo:** the latency of Dynamic Holders Tracking, and whether it treats the dev wallet specially. Its pages carry no dates.
- **GMGN:** the Dev Sell page never names Solana explicitly; the Telegram bot handle `GMGN_sol_bot` suggests it.
- **Phantom, Solscan, Step Finance and Squads:** features not confirmed. The Phantom help center was inconclusive and Solscan returned 403.

**CoinGecko data I could not confirm:**
- Update frequency for top_holders, top_traders, token info and trades (all left blank in the docs).
- Whether `developer_address` is filled for Solana and pump.fun-style tokens.
- Whether `tx_from_address` on Solana equals the token owner.
- Whether OnchainTrade streams Solana pools.
- Total history depth of the trades and wallet endpoints.
- Whether Analyst includes each endpoint per the pricing matrix (the checkmarks did not render). The reference pages do state Analyst.

**Studies:**
- The LaunchWatch study's method, its definition of "collapse", and whether its flags involve dev or top-holder sells.
