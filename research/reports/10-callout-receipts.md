# 10 - Callout Receipts

**Idea:**
Callout Receipts (Track 01 Analytics, Data & Media). For memecoin traders choosing which Pump.fun callers to follow, it shows each caller's record the way a follower would have lived it: the result of buying 1, 5 or 15 minutes after each call, after price impact, and whether the caller's own wallet sold into that buying. The aim is that traders pick callers on follower results instead of reward-leaderboard rank.

**One-sentence restatement:**
For memecoin traders who copy-buy Telegram/X callers' Pump.fun calls, it replays each past call as a late follower (entry at +1/+5/+15 min after price impact, with a flag if the caller's wallet sold in that window), so they can choose callers on what followers actually got instead of call-price multiples or leaderboard rank.
The specific user is clear: a retail Solana memecoin trader deciding which call channels or KOLs to follow.

**Gate verdict: PARTIAL**

Ranking memecoin callers by call performance is crowded. Live or recent examples:
- GMGN Callout, which is live and links each callout to a wallet.
- Kolscan, which is Pump-affiliated and ranks KOL wallets by PnL.
- MadeOnSol.
- Urdheim ("every memecoin call gets a receipt").
- XSCAN.
- Trenches.top, a Colosseum Radar winner (2nd place, Consumer).

The "did the caller sell" check also has prior art. Proof of Call (NEAR testnet) checks whether linked caller wallets "bought, still hold, or sold". KOLlateral (ETHGlobal Lisbon 2026, Base) flagged "said accumulate, sold four hours later".

What I did not find in any live product I opened is entry at +1/+5/+15 minutes after price impact. Every tool I could read scores from the call price, the peak after the call, or the caller's own PnL. Delayed entry after price impact is the single clearest difference.

A user notices it in 10 seconds only if the screen shows "caller's advertised multiple" next to "you, 1 minute late: -X%". Without that side-by-side, it reads as one more caller leaderboard. Judges have seen caller leaderboards before: Trenches.top won 2nd place in the Consumer track at Colosseum Radar, a $20k prize per the Copilot record.

Caveat: I could not verify any Pump.fun "caller reward leaderboard". The premise "instead of reward-leaderboard rank" is unverified (see the last section).

## Closest existing things

| name | URL | what it does | what it lacks |
|---|---|---|---|
| GMGN Callout (GMGN OpenAPI) | https://docs.gmgn.ai/index/gmgn-callout-openapi.md | Live. Wallet-linked "call-outs" on sol and other chains, with a KOL filter, paid "declarations", and 7d/30d per-caller `total_calls`, `avg_multiplier`, `best_multiplier`, `hit_2x_count`. It shows the calling wallet's `current_holding_usd` and `current_pnl_usd`, and can filter by holding at call time. No date on page. gmgn.ai returned 403. | The docs show no multiplier basis, no entry-delay or price-impact simulation, and no "sold during follower buying" view. Holding covers the calling wallet only and does not merge other wallets. Its access terms are on the page and I did not review them. |
| Kolscan | https://kolscan.io, https://kolscan.io/leaderboard | Live, free. Realtime KOL wallet trade feed, plus a KOL leaderboard by SOL profit with Daily/Weekly/Monthly tabs. It links to the Pump app, and its images are hosted on pump.fun, so it appears Pump-affiliated (not stated outright). Data timestamped 1 Dec 2026. | Ranks the KOL's own PnL, not what followers got. No call/tweet linkage, no follower returns, and no flag for selling into followers. |
| MadeOnSol KOL Tracker | https://madeonsol.com/kol-tracker, https://madeonsol.com/blog/how-to-find-pumpfun-tokens-before-kols-tweet | Live (blog updated 15 Sep 2026). Covers 2,000+ labeled KOL wallets with a PnL leaderboard (7d/30d/all), median hold, early-entry percentile, coordination signals, and first-touch API. Free tier is delayed 5 min; Pro from €43/mo. | Focuses on KOL on-chain entries before posts. No follower-after-call returns and no "sold into call" metric described. Profiles are client-rendered, and I could not see one populated. |
| Urdheim | https://github.com/aor-rex/urdheim, https://urdheim.zone.id | Solana and Robinhood Chain. Tag it on X and a call becomes a "receipt": entry at tag time, peak multiple, a seal (VINDICATED/RUGGED/CONDEMNED), and a leaderboard by median peak. Repo pushed 23 Oct 2026. | Entry is the snapshot at call time and scoring uses the peak. No delay, price impact, or caller-wallet sells. The live feed showed "reading the record..." with no entries visible, so activity is unverified. |
| Proof of Call | https://github.com/jusst01/proof-of-call, https://jusst01.github.io/proof-of-call/ | NEAR testnet registry, built Nov 2026. Calls are scored at fixed 15m/1h/6h/24h horizons using DexScreener prices. It shows caller profiles, a leaderboard, and history imported from Telegram channels (avg return -22.2% across 24 calls). Linked wallets are checked for "bought, still hold, or sold". | Not Solana-native: NEAR testnet, though the forms list Solana. Entry is the quoted price at registration, with no follower delay or price impact. Testnet prototype. |
| XSCAN | https://github.com/LeoFaveroOnSol/xscan-app | Tracks KOL calls from X and Telegram. Shows win rate, average multiplier, leaderboards, deleted-tweet detection, and shareable "Flex Cards". Covers Solana, Base and EVM. Repo last pushed 6 Mar 2026. | xscan.wtf failed with a TLS certificate mismatch (cert is for another domain), so it is probably not live. Scores from call price. No delay, price impact or caller sells. |
| Trenches.top (Colosseum Radar, 2nd place Consumer) | https://colosseum.com/projects/explore/trenches.top, https://trenches.top | Ranked Solana Telegram alpha callers by call profitability: entry MC, peak MC, multipliers. Tokenized callers and ran tournaments. Oct 2024 deck: 167 callers, 2,828 calls. | Dead: trenches.top is now a domain-sale page ($34,999). Scored on entry-to-peak, with no follower delay or caller-sell check. |
| KOLlateral (ETHGlobal Lisbon 2026) | https://github.com/RomarioKavin1/kollateral | Backtests KOL X calls against DEX history. Flags "said-vs-did" wallet contradictions ("said accumulate, sold four hours later"). Leaderboard, with follow/fade execution on Base. | EVM/Base (Uniswap subgraphs), not Solana or Pump.fun. kollateral.vercel.app returns 404. No delayed-entry or price-impact modelling. |
| Bitquery "signals channel manufactured 10x" investigation | https://bitquery.io/investigations/signals-channel-manufactured-10x | One-off study (data verified 24 Jun 2026). Covers 25 Pump.fun calls from one Telegram channel: 5 ran, 20 did not. Real peaks were about 9-15x from post time versus headline numbers measured from launch floors. | Research, not a product. Uses best exit after the post, not realized follower returns. Does not trace caller wallets. |
| CredCall, KOLTrackingAI, KRED, Kolcompass (Colosseum Breakout/Frontier; none recorded as winners) | https://colosseum.com/projects/explore/credcall (opened). Others came from Colosseum Copilot records and were not opened in a browser. | CredCall: callers stake SOL, slashed if the token dumps, devnet. KOLTrackingAI: tweet-to-price tracking with win rates. KRED: KOL "Cred Score" pitch with no demo. Kolcompass: social-to-wallet "temporal correlation" with mock data. | All prototypes. None models follower entry delay or price impact. KRED and Kolcompass claim wallet-behaviour scoring but showed no working version. |
| ZKaller | https://github.com/ZkallerApp/ZKaller | Solana caller reputation: oracle-attested trades, hit rate, leaderboard. Repo created Apr 2026. | zkaller.com TLS error, so it is probably not live. Self-proved trades only. No follower view. |

Checked with no caller feature found:
- GeckoTerminal (https://www.geckoterminal.com/solana/pools): no KOL or caller feature visible. It lists Pump.fun as a DEX.
- RugCheck (https://rugcheck.xyz): token risk scanner only.
- CoinGecko docs use-case index (https://docs.coingecko.com/docs/common-use-cases.md): no caller or KOL tutorial.
- CoinGecko wallet tutorial (https://www.coingecko.com/learn/track-crypto-wallet-transactions-balances-pnl, updated 1 Dec 2026): a generic wallet PnL tracker with no KOL or caller angle.

Tools that blocked fetching (403) and were not assessed: Birdeye, DexScreener, Axiom docs, gmgn.ai.

## Searches run

The session-wide web-search budget ran out after 1 query. That leaves this sweep weaker than intended on general web and big-tool features (see "What you could not verify").

**Web search**
1. "memecoin caller tracker follower returns entry 1 minute after call Solana". Ran. It led to MadeOnSol, SOLBangers backtests, Gemmer, Pine Analytics, Bitquery, and a CabalScanner Colosseum page that returned 404.
2. These were attempted and NOT run (budget exhausted):
   - "Pump.fun callers leaderboard 2026"
   - "crypto telegram caller performance tracker win rate ROI calls solana memecoin"
   - "KOL wallet sold after shilling tracker solana memecoin kolscan"

**GitHub repository search (gh search repos)**

Queries that returned results: "kol tracker", "caller tracker", "calls tracker", "caller performance", "callers leaderboard", "kol calls", "shill tracker", "kol solana", "alpha callers", "kol dump", "kol accountability", "kol wallet tracker".

Queries that returned nothing: "call tracker solana", "pumpfun kol", "memecoin callers", "call channel tracker", "telegram calls solana", "caller ranking crypto", "callers solana", "kol exit liquidity", "kol dumping".

A first batch of 8 multi-word queries also returned nothing: "caller tracker solana", "telegram calls tracker memecoin", "kol tracker solana", "call tracker crypto telegram performance", "pumpfun caller", "memecoin calls backtest", "kol shill sell tracker", "caller leaderboard crypto".

These were rate-limited and not run: "telegram calls", "follower pnl", "call tracker bot", "caller reputation", "kol wallet tracker solana".

**Colosseum Copilot (semantic search over Colosseum hackathon projects)**
- "track crypto influencer KOL calls performance and whether the caller sold"
- "memecoin caller leaderboard telegram calls win rate"
- "detect influencer wallets dumping tokens on followers after promoting them"
- "simulate copy trading returns with delay and slippage after a signal"

**Direct page checks**
- Products: kolscan.io (home, leaderboard, trades), madeonsol.com (KOL tracker, profile, blog), docs.gmgn.ai (llms.txt, Callout OpenAPI, X Tracker), pump.fun and pump.fun/callers (welcome screen only, or 403), join.pump.fun, xscan.wtf, kollateral.vercel.app, trenches.top, zkaller.com, urdheim.zone.id (home, feed), jusst01.github.io/proof-of-call, shill-tracker.vercel.app (PulseChain only, not relevant), geckoterminal.com, rugcheck.xyz, birdeye.so (403), dexscreener.com (403), docs.axiom.trade (403), dexcheck.ai (DNS fail), callanalyser.com (DNS fail).
- Pump.fun's public docs repo (github.com/pump-fun/pump-public-docs): grepped README, FAQ, holder-rewards, cashback and fee-recipient docs for "caller", "leaderboard" and "referr". No match.
- Research and blogs: Bitquery blog and investigation, Pine Analytics "Exit Liquidity Machines" (deployer-funded snipers, Apr 2025, no caller analysis), SOLBangers backtests (bot-found tokens, no callers).
- CoinGecko: docs llms.txt, changelog, use-case index, learn/category/api, wallet tutorial, and the Superteam Earn Long Tail page (no example ideas listed).

## CoinGecko endpoints

| endpoint | returns | plan | history | confirmed? |
|---|---|---|---|---|
| `GET /onchain/networks/{network}/pools/{pool_address}/ohlcv/{timeframe}` | OHLCV rows `[ts,o,h,l,c,v]`. minute aggregate 1/5/15, second 1/15/30, limit 1000, `before_timestamp` paging. | Analyst+ for full history; second-level is Analyst+ (changelog 5 Aug 2025). | Analyst: Sep 2021 to present, depending on when the pool was first tracked. Max 6 months per call. | Confirmed in docs |
| `GET /onchain/networks/{network}/tokens/{token_address}/ohlcv/{timeframe}` | Same, but uses only the token's most liquid pool, so the bonding-curve pool's pre-graduation candles may need the pool endpoint instead. | Analyst, Lite, Pro, Enterprise | Sep 2021 to present. 6 months per call. | Confirmed in docs |
| `GET /onchain/networks/{network}/tokens/{token_address}/trades/range` (also `/pools/{pool_address}/trades/range`) | Each trade: `tx_hash`, `tx_from_address`, `kind` (buy/sell), token amounts, USD prices, `volume_in_usd`, `block_timestamp`, `pool_address`. 300 per page, cursor. | Analyst, Lite, Pro, Enterprise (launched 7 Sep 2026) | Window up to 30 days per call. How far back data exists is not stated. | Confirmed in docs; history depth could not confirm |
| `GET /onchain/networks/{network}/tokens/{token_address}/trades` (and the pool variant) | Same trade fields. `trading_period` 1d/7d/30d, cursor. | Analyst+ | Relative lookback only, max 30 days from now. | Confirmed in docs |
| `GET /onchain/networks/{network}/wallets/{address}/trades` | A wallet's trades, filterable by `token`, with the same trade fields. Default is the last 7 days; window up to 30 days. | Analyst, Lite, Pro, Enterprise (launched 23 Sep 2026) | Not stated. The changelog 1 Dec 2026 says Solana is covered by all four wallet endpoints. | Path and plan confirmed in docs; Solana confirmed in changelog only; history could not confirm |
| `GET /onchain/wallets/{address}/pnl` | Per-token realized/unrealized PnL, buy/sell counts and amounts, average buy/sell price (all-time). | Analyst, Lite, Pro, Enterprise | Described as all-time. Start date not stated. | Confirmed in docs (Solana via changelog) |
| `GET /onchain/networks/{network}/wallets/{address}/transfers` | Raw token transfers with in/out direction. Could show a caller moving tokens to another wallet before selling. Native SOL is not supported. | Analyst, Lite, Pro, Enterprise | Window up to 30 days per call. Depth not stated. | Confirmed in docs (Solana listed on page) |
| `GET /onchain/networks/{network_id}/tokens/{token_address}/top_traders` | Up to 50 traders per token, with realized/unrealized PnL, buy/sell counts, labels and balance. **Beta.** Only tokens created after 1 Sep 2023. | Analyst, Lite, Pro, Enterprise | Not stated | Confirmed in docs |
| `GET /onchain/networks/{network}/tokens/{address}` | Token data including `launchpad_details` (`graduation_percentage`, `completed`, `completed_at`, `migrated_destination_pool_address`). Needed to know whether a call happened on the bonding curve or after migration. | Plan not stated on page | Current snapshot only. Pump.fun (`pump-fun`) supported since 5 Aug 2025; bonding-curve data on token endpoints since 4 Oct 2025 (changelog). | Confirmed in docs; plan could not confirm |
| `GET /onchain/networks/{network}/tokens/{token_address}/pools` | Pools for a token, with `include_inactive_source`. Used to find the bonding-curve pool versus the PumpSwap pool. | Pages beyond 10 need Analyst+ | Current snapshot | Confirmed in docs |

No CoinGecko endpoint provides historical pool reserves; `reserve_in_usd` is current only. For a bonding-curve token, the price at time t determines the reserves, so price impact can be derived. For a graduated PumpSwap pool, price impact at past times cannot be read directly from CoinGecko. I did not confirm whether a Solana RPC route can fill this gap.

## Hardest part

The hardest part is attaching each call to the wallet(s) the caller actually trades from, accurately enough to publish "this caller sold into your buy".

Calls come from Telegram or X text with timestamps. Wallets are not in that text. Kolscan and MadeOnSol cover only KOLs who disclose or apply. Callers can sell from alternate wallets (false "clean" results), and a misattributed wallet produces a false public accusation. Each mapping needs checking by hand (constraint 2).

The delayed-entry number has its own difficulty. Pump.fun tokens move within seconds, so +1 minute needs second-level candles or raw trades, plus price-impact maths per pool type. Both are only as good as data whose depth is unconfirmed: trade history depth is not stated in the docs (constraint 5).

## Strongest objection

"Caller leaderboards already exist and are free: GMGN Callout, Kolscan, MadeOnSol, Urdheim, XSCAN, and the Trenches.top hackathon winner. Your only new number is a simulated late-entry return that can't be checked against any real follower's fill. Your headline 'caller sold' flag depends on wallet attribution you can't prove, and Proof of Call and KOLlateral already did it. So this is either another leaderboard or an unverifiable accusation about named people."

## Suggested scores

| criterion | score | evidence |
|---|---|---|
| Usefulness | 4 | The gap between advertised and follower results is documented. Bitquery's June 2026 investigation found 20 of 25 calls never ran, and headline multiples were measured from launch floors. Proof of Call's imported Telegram record shows -22.2% average return. |
| Finishability | 3 | CoinGecko price data is confirmed deep (OHLCV from Sep 2021, second-level candles, Solana wallet trades as of 1 Dec 2026). But the call dataset needs X API (paid third party) or Telegram scraping (terms unverified), caller-wallet links need hand checks, and trade history depth is undocumented. |
| CoinGecko data at work | 4 | Every number in the product comes from CoinGecko onchain endpoints confirmed in the docs: pool OHLCV at T+N, token trades/range with `tx_from_address` and `kind`, wallet trades/PnL on Solana, and `launchpad_details`. Call ingestion and historical reserves are not CoinGecko data, so I did not give 5. |
| Differentiation | 3 | No live product I opened models follower entry delay or price impact. But caller ranking is crowded (GMGN Callout, Kolscan, MadeOnSol, Urdheim), a caller ranker already placed at Colosseum (Trenches.top), and "caller sold" exists in Proof of Call and KOLlateral. |
| Solana integration | 2 | Read-only analytics of Pump.fun activity, mostly through CoinGecko. The idea as stated has no inherent wallet connect, transaction, or program, which judges may see as thin Solana use. |
| Demo story | 4 | The Bitquery case is a ready template for the 3-minute arc: one channel, 25 calls, an advertised 15x versus what a buyer got after the post. "1 minute late = -X%, and the caller's wallet sold here" is a clear before/after. |
| Attention | 3 | Naming callers who sold into followers is the kind of screenshot people share. XSCAN built shareable "Flex Cards" and Urdheim posts receipts on X, but I found no evidence that these caller-receipt formats actually spread. |

## What you could not verify

- **The Pump.fun caller rewards premise.** I could not verify that Pump.fun has a caller reward leaderboard. pump.fun returned 403 or a welcome screen, and a grep of its public docs repo found no "caller", "leaderboard" or "referr". Kolscan (apparently Pump-affiliated) ranks KOL wallet PnL, and GMGN has paid "declarations"; either may be what "reward-leaderboard" refers to, but that is unverified.
- **Web search coverage.** Only one web search ran (budget exhausted). I could not search for:
  - Telegram call-tracking bots (e.g. caller-leaderboard bots in call groups)
  - Superteam Earn past hackathon winners
  - academic studies on influencer call returns
  - caller or KOL features inside Jupiter, Birdeye, DexScreener, Phantom, Solscan, Step Finance or Squads (Birdeye and DexScreener also returned 403)

  A live product doing exactly this could exist outside what I opened.
- **GMGN Callout details.** The docs do not state the multiplier basis (call price versus peak), whether caller sells after a call are shown, or the access terms. gmgn.ai returned 403. Its in-app callout leaderboard, if any, is unverified.
- **Data history.** I could not confirm:
  - how far back CoinGecko trade data (`/trades/range`, wallet trades) goes beyond the 30-day-per-call window. If it is effectively about 30 days, the caller-sold check only covers recent calls.
  - whether OHLCV is kept for dead Pump.fun bonding-curve pools.
  - bonding-curve coverage before 5 Aug 2025.
  - the plan required for Token Data by Token Address.
- **Solana support for wallet endpoints** is confirmed only by the 1 Dec 2026 changelog entry. The Wallet Trades and PnL reference pages do not name Solana.
- **Live status of several products.** XSCAN (TLS mismatch), ZKaller (TLS error), KOLlateral (404), and Urdheim (feed showed no entries when fetched) are unconfirmed. Trenches.top is confirmed dead.
- **Colosseum records not opened.** KOLTrackingAI, KRED and Kolcompass details come from Colosseum Copilot records, not pages opened in a browser.
- **Call data sources.** Telegram API terms for backfilling public channels, and X API cost or access, were not checked in this session.
