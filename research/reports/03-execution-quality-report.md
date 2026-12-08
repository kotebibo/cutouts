# Execution-quality report: prior-art and feasibility research

Researched 2 December 2026.

## Idea
Execution-quality report (Track 04 Trading): connect a Solana wallet and see how much each past swap lost compared with the market price at that moment.

## One-sentence restatement
For active Solana retail swappers who trade through several front ends and bots (Jupiter, Phantom swap, Telegram bots, pump.fun), it shows each past swap's cost against a reference market price at that timestamp, broken into a USD loss per swap and a total, so they can see which venues, settings or tokens are costing them money.

This user is real but loosely defined. No source I opened shows that this group asks for an all-swaps execution-cost number. The demand I could verify is for sandwich and MEV loss checks.

## Gate verdict: PARTIAL

Live and maintained tools already scan a Solana wallet and give a USD loss per swap, but only for swaps that were sandwiched (MEV). I found nothing live that measures every swap's fill against an independent market price.

- **Single clearest difference:** this version would price every swap, not only the sandwiched ones, against a reference price at that time, and report total execution cost (price impact, fees, slippage and MEV together).
- **Would a user notice it in 10 seconds?** Probably not. GetToasted already shows a headline of "USD lost on this wallet" with a per-swap list. The difference ("all swaps vs. market price" instead of "sandwiched swaps") shows up only if the UI labels it clearly, and only to someone who already knows the sandwich scanners. For most wallets the extra cost would be small (see the Jupiter figure below), which weakens the contrast further.

## Closest existing things

| Name | URL | What it does | What it lacks compared with this idea |
|---|---|---|---|
| GetToasted (Colosseum Frontier entry, no prize) | https://gettoasted.fun ; https://github.com/user-64bit/GetToasted ; https://colosseum.com/projects/explore/gettoasted | **Live.** The site footer reads "Read-only · mainnet-beta · 2026". The repo was last pushed 3 Nov 2026 (GitHub API). No pricing is shown. You paste a Solana wallet and it finds sandwiched swaps with a 4-layer detector (Jito bundle, same-pool adjacency, known bots, statistical). It estimates USD loss per swap with constant-product counterfactual replay and covers Raydium, Orca, Meteora, PumpSwap, Phoenix and Lifinity. It also has a pre-trade risk check through a Jupiter quote. | Sandwiched swaps only. It does not price non-sandwiched swaps against the market and does not measure price impact or quote slippage. Its README says USD values use "the price returned at lookup time" and are "not a historical price oracle". It does not use CoinGecko. |
| sandwiched.me (Ghost validator team) | https://sandwiched.me ; https://sandwiched.me/wide_sandwiches | **Live.** The wide-sandwich table has entries dated up to 2026-11-29. It shows Solana sandwich and atomic-arb analytics, a victims/attackers count, validator sandwich rates and a "propAMM fills" benchmark. A Ghost thread from 15 Oct 2025 (https://threadreaderapp.com/scrolly/1978555200802885699) says you can "search for any transaction or wallet to see whether it has been wide-sandwiched". No pricing is shown. | Built around sandwich detection, not a per-wallet execution-cost report. It has no wallet-connect flow and no all-swaps benchmark against market price. I could not open the /search page (404 on the guessed URL). |
| Lumen Layer (Colosseum Frontier, no prize) | https://colosseum.com/projects/explore/lumen-layer ; https://lumenlayer.tech | Per Colosseum Copilot's demo summary: a "wallet damage scanner" that scans a wallet over a rolling 30-day window and reports a lower-bound estimate of SOL extracted, the number of swaps in MEV-active bundles, and confirmed sandwiches and suspected frontruns. Each trade gets an "Execution Quality Score" (EQS) receipt anchored with a Solana memo. | Its live status is unverified: lumenlayer.tech returned only the title "Lumen Layer". The lumen-protocol repo was last pushed 30 Apr 2026 (GitHub API). It covers MEV/bundle extraction only, not price impact or slippage against market for every swap. |
| Vigil (Colosseum Frontier, no prize) | https://github.com/EarthIsMine/Vigil ; https://colosseum.com/projects/explore/vigil-1 | A wallet "MEV receipt" page that lists sandwiched trades with total SOL lost and AMM replay confidence intervals, plus a validator risk leaderboard. | **Not live.** The listed site vigil.pelicanlab.dev did not resolve (DNS failure). The repo was last pushed 9 May 2026. Sandwiches only. |
| SLIP / Payslip (Colosseum Frontier, no prize) | https://slip-official-v2.vercel.app ; https://github.com/vellan-3/SLIP ; https://colosseum.com/projects/explore/slip | The landing page loads, with "Connect Wallet" and claims of 24.1K wallets analysed (unverified claim). It reconstructs wallet swaps with Helius and prices entries and exits with Birdeye historical price/OHLCV. It grades behaviour ("bought the top", "paper hands"), computes a "Pattern Tax" and makes share cards for X. | It judges trading decisions (timing, PnL), not execution quality. The README and landing page do not mention slippage, fill price or per-swap cost against market. Repo last pushed 10 May 2026. It uses Birdeye, not CoinGecko. It already has wallet connect and shareable cards, the same presentation this idea would use. |
| Titan "Trading Edge" dashboard | https://titan-exchange.gitbook.io/titan/getting-started/analytics | Shows each Titan user their **total** "outperformance" against other venues' quotes and their total fee savings. | Totals only. It covers swaps made on Titan only, compares against other aggregators' quotes rather than a market price, and gives no per-swap view. |
| Jupiter (aggregate execution stats) | https://developers.jup.ag/blog/why-you-dont-get-what-you-were-quoted | Blog post of 25 May 2026. It explains quote-vs-execution drift and says Jupiter swaps average +0.63 bps of **positive** slippage. Routing is chosen by estimated executed price. | No per-wallet execution report was found in the post or in search results. Search results show a Portfolio Activity tab, but I did not confirm whether it shows quoted vs. executed amounts per swap. |
| CoinGecko tutorial: "How to Track Crypto Wallet Transactions, Balances, Profits & Loss" | https://www.coingecko.com/learn/track-crypto-wallet-transactions-balances-pnl | Published 2 Oct 2026, updated 1 Dec 2026. A Python workflow using the wallet balances, trades, transfers and PnL endpoints; Solana is supported with `network="solana"`. Analyst plan or above. | It does not compare trades with market price and does not mention slippage or execution quality. It is the template judges would compare against: a "wallet trades + PnL" app would look like a copy of this tutorial. |

Seen but not counted as the same job:
- Colosseum projects (Copilot data) on related problems: Haircut (round-trip spread on tokenized stocks), SKIMMED (behavioural PnL on memecoins), dEdge (wallet KPIs and fees, Radar), Tiltless and TradeReplay (Hyperliquid, not Solana), MEV.live, ZendIQ and Mainstay (pre-trade MEV protection). None scores past Solana swaps against market price.
- "Have I Been Sandwiched?" repo (https://github.com/bubblegumwrapper456-ctrl/mev-shield): has a wallet sandwich-check route but runs on mock data without an Astralane key and lists no live URL.
- PrimeCalcPro MEV loss calculator: you type in the numbers yourself; it does not read a wallet (seen in search results only, not opened).
- Solscan "Sandwiches" leaderboard with a victim-address filter: the page returned 403, so this is unverified.

## Searches run

Web searches (all in this session):
1. `Solana wallet swap execution quality analysis slippage vs market price past trades tool`
2. `how much did I lose to slippage on my Solana swaps` (plain-user wording)
3. `github solana swap execution quality "price impact" wallet history analyzer`
4. `Solana sandwich attack checker enter wallet address see how much lost`
5. `transaction cost analysis TCA DEX swaps wallet report crypto execution quality vs mid price` (research angle: found arXiv 2309.13648 and 2503.00738, both EVM)
6. `sandwiched.me solana`
7. `"execution quality" Solana aggregator dashboard Jupiter DFlow Titan price improvement 2026`
8. `wallet "MEV loss" OR "slippage loss" calculator check my wallet swaps report`
9. `Superteam Earn OR Colosseum hackathon project swap slippage analyzer wallet execution report Solana`
10. `Titan exchange "Trading Edge" dashboard savings vs Jupiter swap performance`
11. `Birdeye OR GMGN OR Cielo wallet analyzer Solana trade history price at time of trade PnL per swap 2026`
12. `CoinGecko API tutorial Solana wallet swap history historical price at time of trade`
13. `CoinGecko Builder Kit Long Tail hackathon Superteam Earn tracks` (nothing found)
14. `"slippage" tracker app Solana "your swaps" history report card price impact paid fees analysis` (extended mode)
15. `earn.superteam.fun CoinGecko hackathon "Long Tail" Solana December 2026` (nothing found)
16. `Jupiter portfolio activity history shows executed vs quoted price slippage per swap Ultra`
17. `GeckoTerminal wallet trade history feature "my trades" OR "wallet" GeckoTerminal 2026`
18. `"have I been sandwiched" Solana`
19. `"CoinGecko" "Builder Kit" API templates` (no "Builder Kit" found)
20. `did I get a bad price on my Solana swap check past trades against market price tool` (plain-user wording)

Colosseum Copilot project search (Colosseum's hackathon project database, all hackathons):
- "connect wallet see how much each past swap lost to slippage, MEV, sandwich versus market price; trade execution quality report" (20 results)
- "compare each historical swap fill price to market or oracle price at that time to measure slippage and price impact cost for a wallet" (20 results, diversified)
- Full records read: Lumen Layer, SLIP, Vigil, GetToasted. None of the matches has a prize or honorable mention, except OPSONCHAIN (honorable mention, Cypherpunk), which is a trade-slicing execution layer and not the same job.

GitHub repository searches (gh CLI): "solana swap slippage analyzer", "solana execution quality", "solana sandwich wallet scanner", "solana swap price impact history", "solana trade execution report", "slippage report wallet", "sandwich solana", "slippage solana", "mev solana wallet", "execution quality dex", "swap autopsy", "trade autopsy solana". The only relevant hit was the mev-shield repo.

CoinGecko-specific checks: the learn/API tutorial index pages 1 to 3, the API use-cases page, and docs.coingecko.com/llms.txt plus the endpoint reference pages. No tutorial or use case covers slippage or execution quality. The closest is the wallet trades/PnL tutorial above.

## CoinGecko endpoints

Base URL: `https://pro-api.coingecko.com/api/v3`. I made no API calls, so nothing below has been seen working.

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /onchain/networks/{network}/wallets/{address}/trades` (https://docs.coingecko.com/reference/wallet-trades.md) | A wallet's DEX trades: pool_address, pool_dex, block_number, block_timestamp, tx_hash, tx_from_address, kind, from/to token address and amount, price_from_in_usd, price_to_in_usd, volume_in_usd, is_anomalous. Cursor-paginated, up to 300 per page. | "only available to Analyst, Lite, Pro, and Enterprise plan" | `from`/`to` window at most 30 days per request; defaults to the last 7 days. **Total lookback is not stated.** | Endpoint and plan confirmed in docs. Solana support confirmed in the changelog entry of 1 Dec 2026 ("PnL and Trades by Wallet Address already supporting Solana"). History depth could not be confirmed. |
| `GET /onchain/networks/{network}/tokens/{token_address}/ohlcv/{timeframe}` (https://docs.coingecko.com/reference/token-ohlcv-token-address.md) | OHLCV candles from the token's **most liquid pool**. Timeframes: day; hour (1/4/12); minute (1/5/15); second (1/15/30). Up to 1000 candles per call; `before_timestamp` for paging. | Analyst, Lite, Pro, Enterprise | "September 2021 to present (depending on pool tracking start)"; 6-month maximum range per call | Confirmed in docs. History depth for **second-level** candles is not stated separately (could not confirm). |
| `GET /onchain/networks/{network}/pools/{pool_address}/ohlcv/{timeframe}` (https://docs.coingecko.com/reference/pool-ohlcv-contract-address.md) | Same as above, for one pool | Analyst and above for full history (Basic: past 6 months) | September 2021 to present, depending on pool tracking start | Confirmed in docs |
| `GET /onchain/networks/{network}/pools/{pool_address}/trades/range` (https://docs.coingecko.com/reference/pool-trades-contract-address-range.md) | All trades in a pool between `from` and `to` (neighbouring trades around the user's swap) | Analyst, Lite, Pro, Enterprise | 30-day maximum window per request. **Total lookback is not stated.** | Endpoint and plan confirmed. History depth could not be confirmed. |
| `GET /onchain/networks/{network}/tokens/{token_address}/trades/range` (listed at https://docs.coingecko.com/llms.txt) | Token trades across pools within a time range | Analyst and above (per the changelog of 7 Sep 2026) | 30-day maximum window per request; total lookback not stated | I did not open the reference page, only the index and changelog: could not confirm the details |
| `GET /coins/{id}/market_chart/range` (https://docs.coingecko.com/reference/coins-id-market-chart-range.md) | Aggregated (CEX and DEX) price, market cap and volume for listed coins such as SOL and USDC | Analyst gets full history. **The `5m` and `1m` intervals are Enterprise only**, so Analyst gets **hourly** data for past dates (and 5-minutely only for the last 1 day). | Hourly from 30 Jan 2018 | Confirmed in docs. On the Analyst plan this cannot give "the price at that moment" at minute resolution. |
| `GET /onchain/wallets/{address}/pnl` (https://docs.coingecko.com/reference/wallet-pnl.md) | All-time realized and unrealized PnL per token for a wallet | Analyst, Lite, Pro, Enterprise | "All-time" per the field description; no limit stated | Confirmed in docs. Solana support confirmed in the changelog of 1 Dec 2026. Optional for this idea. |

Data notes that matter:
- **Price fields:** the docs describe `price_from_in_usd` and `price_to_in_usd` in wallet trades only as "USD prices of each token". I could not confirm whether these are the trade's own execution price or a separate reference price. If they come from the trade itself, they cannot serve as the benchmark.
- **Benchmark on the Analyst plan:** the only "price at that moment" with sub-hour resolution comes from the onchain token or pool OHLCV, which is the most liquid pool's DEX price. That is often the same pool the user traded in, so the user's own trade can sit inside the candle.
- **Routed swaps:** I could not confirm whether a multi-hop Jupiter route comes back from wallet trades as one row or one row per pool.

## Hardest part
Building a per-swap benchmark that a judge will accept and that you can show is correct.

For each transaction you have to:
1. Collapse multi-hop or split routes into one net in/out.
2. Pick a reference price from the moment just before the swap, using 1-second candles or the previous trade in the most liquid pool, without counting the user's own fill.
3. Separate LP and aggregator fees, priority fees and Jito tips.
4. Handle memecoins whose price moves more within a minute than the cost you are trying to measure.

Each of these choices changes the headline number. The only way to show it is right is to check a sample of swaps by hand against Solscan, which is constraint (2). The undocumented lookback of the wallet trades endpoint is a constraint (5) risk on top.

## Strongest objection
"The part users care about, being sandwiched, is already covered by live tools: GetToasted gives a USD loss per swap for any wallet, and sandwiched.me lets you search a wallet. The rest is noise. Jupiter says its average slippage is +0.63 bps in the user's favour, so for most wallets your 'loss vs market' is close to zero or is an artefact of which candle you picked. I can't tell whether your number is right, and I can't tell why it is better than GetToasted's."

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 3 | Sandwich losses on Solana are real and widely reported, but Jupiter's +0.63 bps average positive slippage (https://developers.jup.ag/blog/why-you-dont-get-what-you-were-quoted) suggests the non-MEV part of the number will be small for many users. |
| Finishability | 3 | Solana wallet trades and second/minute OHLCV are documented for Analyst, but the wallet-trade lookback, how routed swaps are represented, and the benchmark's correctness are all unverified and need hand checking. |
| CoinGecko data at work | 4 | The whole report would run on CoinGecko onchain endpoints: wallet trades (Solana per the changelog of 1 Dec 2026), token/pool OHLCV from Sep 2021, and pool trades/range. Docs links are in the table above. |
| Differentiation | 2 | GetToasted (live, repo pushed Nov 2026), sandwiched.me (live, data to 29 Nov 2026), Lumen Layer, Vigil and SLIP already offer wallet-level loss or trade autopsies on Solana. The difference ("all swaps vs. market") is hard to see in 10 seconds. |
| Solana integration | 2 | Read-only wallet connect plus reading history is the thinnest qualifying use. Competitors work from a pasted address with no connect at all, and there is no transaction or program. |
| Demo story | 3 | "Connect, see $X lost, click the worst swap" fits in 3 minutes. Whether a demo wallet produces a convincing, explainable number is unverified. |
| Attention | 3 | "You lost $X" share cards are an established format (SLIP already ships PNG/X share cards), but I found no evidence that execution-cost screenshots specifically get shared. |

## What I could not verify
- Whether gettoasted.fun's scanner actually returns results today. The page loads and says it is mainnet, but I did not run a scan.
- Whether lumenlayer.tech is a working product. The fetch returned only the page title.
- The Solscan Sandwiches leaderboard and its victim-address filter: the page returned 403, so I know it only from search snippets.
- The URL and behaviour of the sandwiched.me wallet/transaction search. The Ghost thread says it exists; /search returned 404.
- Whether Jupiter's Portfolio Activity tab, Phantom, Birdeye, DexScreener, GeckoTerminal UI, Step Finance, RugCheck or Squads show per-swap executed vs. market price. Searches found no such feature, but I did not open those products' UIs.
- How far back CoinGecko's wallet trades and trades/range endpoints go. The docs state only a 30-day window per request.
- Whether `price_from_in_usd` and `price_to_in_usd` are execution prices or reference prices, and whether a routed Solana swap comes back as one row or several.
- How far back second-level OHLCV history goes.
- The hackathon itself: no Superteam Earn "Long Tail" listing and no CoinGecko "Builder Kit" turned up in searches, so I could not check whether this exact idea appears in its sample ideas or tutorials.
- Pirb.swap (pre-trade Pyth price check, mentioned in a Pyth forum snippet) and the PrimeCalcPro calculator: seen in search results only, not opened, not counted.
- Colosseum Copilot coverage stops at the projects it has indexed (latest hackathon seen: Crypto World's Fair). Superteam Earn-only submissions may not be in it.
