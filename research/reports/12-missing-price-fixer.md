# 12. Missing-Price Fixer: prior-art and feasibility check

Researched 2 December 2026.

**Limits on this research.** The session's web-search budget was already used up when this check began. All three WebSearch calls returned nothing, so no open-web or Reddit/X search was run. Prior art was found in four other ways:

- GitHub repository and code search (`gh`)
- Colosseum Copilot project search
- Site search on Koinly's public feedback board
- Direct fetches of known product and documentation pages

The help centres and integration pages for Koinly and CoinTracker, and most of Awaken's subpages, returned HTTP 403. Treat the verdict as a floor: more prior art may exist that these routes cannot reach.

---

## Idea

Missing-Price Fixer (Track 02, AI Agents). An agent reads a Koinly or CoinTracker export that has many "Missing market price" rows from pump.fun trades. It matches each row to the real Solana swap and prices the row from that swap's own fill, including tokens that have since died. It then returns a corrected import file with a transaction link on every row.

## One-sentence restatement

For a Solana memecoin trader whose Koinly import is full of "Missing market price" rows from pump.fun trades, it fills in each flagged row's USD value from the trader's actual swap fill and adds a transaction link, so they can re-upload the file and file their taxes without pricing hundreds of rows by hand.

The specific user is real but narrow. It is a Koinly user (CoinTracker less so, see below) who syncs a Solana wallet and traded on pump.fun.

## Gate verdict: PARTIAL

The core mechanic already exists as a free open-source script. **koinly-helper** reads Koinly's "Edit in Excel" export, fills in missing `Net Worth Amount` values from Birdeye and CoinGecko price candles, and writes a CSV to upload back into Koinly. Several live tools also attack the root cause (pump.fun swaps arriving as unmerged rows) by producing Koinly CSVs with each swap on one row. Examples are ExportMyWallet, $TAX and staketaxcsv. Full tax tools also say they support pump.fun directly: Netrunner, CoinLedger, and Awaken (the Awaken claim could not be checked).

- **Clearest difference:** your version prices each row from the user's own swap fill and attaches that swap's transaction link. koinly-helper uses a market candle near the timestamp and links nothing.
- **Would a user notice in 10 seconds?** Only if the demo shows it side by side. The visible result is the same for both tools: the warnings disappear. The difference is a "tx link" column plus a fill-price vs candle-price comparison, and a user would only see it if you show both. Most users have never heard of koinly-helper (0 stars), so to them yours would look new. To a judge who compares it with tax tools it will not.

## Closest existing things

| name | URL | what it does | what it lacks (vs this idea) |
|---|---|---|---|
| koinly-helper (meta-light) | https://github.com/meta-light/koinly-helper | TypeScript CLI. You download Koinly transactions with "Edit in Excel" → "Download the selected transactions". It finds rows with an empty `Net Worth Amount` / `Fee Worth Amount` and fills them as amount × historical price. Prices come from Birdeye candles and CoinGecko `/coins/{id}/market_chart/range` (public API), with 2-hour, 24-hour and 10-day fallback windows. It writes `transactions-updated.csv` for "Upload the modified file". Supports Solana and 9 other chains. Free, open source. Two commits, both on 22 Jan 2026; 0 stars; not maintained. | Prices from candles, not the user's own fill. Does not match rows to swaps and gives no transaction links. Does not pair split SOL/token rows. Unlisted memecoins need hand-added token mappings. Koinly only. CLI only, no UI, no agent. |
| ExportMyWallet | https://www.exportmywallet.com/ and https://www.exportmywallet.com/import-solana-csv-koinly/ | Turns a Solana address into a Koinly-format CSV with a swap's two sides on one row and a TxHash column. Net Worth is "Left empty on purpose, so Koinly prices each row from its own market data." Free preview; downloads cost $4.99 / $12.99 / $29.99. Separate UK/US tax reports use daily prices. The Koinly guide page shows "Last updated 1 December 2026". Live. | Replaces Koinly's wallet sync instead of fixing the user's existing rows. Its own page warns the CSV will duplicate an address Koinly already syncs. No fill price, no per-row warning handling. |
| $TAX | https://taxsol.vercel.app (repo https://github.com/leontineidewall-oss/tax) | Paste up to 5 Solana wallets. It reads swaps from balance changes and values each buy "in SOL (or USDC), then converted to USD at that day's SOL/USD close". It exports gains.csv (Form 8949 layout), trades.csv and a "universal.csv" that "imports into most tax apps". Exports need $50+ of the $TAX token. Repo created and last pushed 15 Oct 2026. | Uses the daily SOL close, not the fill price. Does not read or fix a Koinly export. Exports are token-gated. |
| staketaxcsv / stake.tax | https://github.com/hodgerpodger/staketaxcsv, https://stake.tax | Open-source CSV generator. The repo has a Solana module (last Solana commit 6 Nov 2025) and a Koinly exporter that writes `""` for Net Worth Amount. The stake.tax homepage now lists Cosmos-type chains only, not Solana. Free. | Adds no prices. Does not repair an existing Koinly file. Solana support on the hosted site is not visible. |
| Netrunner | https://www.netrunner.tax/ | Solana-only tax software. Lists PumpFun among its integrations. Free plan up to 30k transactions, but reports need Pro at $189/yr. © 2026, live. | A full tool you switch to, not a Koinly repair. How it prices tokens with no market price is not stated. |
| CoinLedger pump.fun integration | https://coinledger.io/integrations/pump-fun | Imports a Solana wallet and "automatically import[s] and classif[ies]" pump.fun activity. Homepage says it "flags missing cost basis, and helps you fix it". Page last modified 31 Jan 2025. Paid reports. | A full tool you switch to. Pricing method for dead or unlisted tokens not stated. No fill-level links. |
| Awaken Tax | https://awaken.tax, https://awaken.tax/pricing | Crypto tax software with Solana and AI transaction grouping. Free up to 100 tx with no report exports; $99+/yr for exports. | Its own reachable pages never mention pump.fun or memecoin pricing. "Pump.fun trades… auto-classified" appears only in an affiliate list (https://github.com/buddies2705/awesome-crypto-tax), so it is **unverified**. A tool you switch to, not a Koinly repair. |
| skarazan/solana-multi-wallet-tax-engine | https://github.com/skarazan/solana-multi-wallet-tax-engine | Python. FIFO across wallets; "FMV derivation — prices derived from swap legs (conservation of value)"; tax CSV. Last push 30 Mar 2026. Free. | Builds its own report. Does not read or fix Koinly/CoinTracker files. CLI only. |
| nnamdert/CryptoTaxCalculator | https://github.com/nnamdert/CryptoTaxCalculator | Single HTML file. Prices with CryptoCompare "with swap-pair derivation for memecoins/unknown tokens". Supports pump.fun via Helius. Has an "Unpriced Transactions" panel and exports Form 8949 and TurboTax CSV. Last push 7 May 2026. Free. | Own calculator, not a Koinly repair. No CoinGecko. |
| agiprolabs crypto-tax-export skill | https://github.com/agiprolabs/claude-trading-skills | Agent skill (611-star repo, last push 3 Sep 2026). Formats Solana trades as Koinly, CoinTracker, CoinLedger, TokenTax and Form 8949 CSVs, and "match[es] on-chain history against internal trade journal". | A coding-agent skill, not a product. Does not repair a Koinly export. |
| Colosseum tax projects (none won; `award: null`) | https://colosseum.com/projects/explore/soltax, https://colosseum.com/projects/explore/taxmaxi-1, https://colosseum.com/projects/explore/anlage-sol, https://colosseum.com/projects/explore/orbix-declare, https://colosseum.com/projects/explore/quitus, https://colosseum.com/projects/explore/ai-accountant | **SolTax** (Frontier, Apr 2026): AUD tax, Claude classifies ambiguous transactions. **TaxMaxi** (Crypto World's Fair, Sep 2026): German tax, AI suggests labels, figures traceable to transactions. **Anlage-SOL** (Crypto World's Fair): German forms, "transaction-linked figures". **Orbix Declare** (Crypto World's Fair): Brazil, "identifies missing transaction data", traces calculations to source transactions. **Quitus** and **AI Accountant** (the latter "relying on static stubs for valuation"). | All are full tax reporters. None repairs a Koinly/CoinTracker export or prices from fills. The pattern "AI labels plus every figure linked to a transaction" has been done at least 3 times. |

Related context (not competitors):

- **Koinly's own workaround is manual merging.** The 21 May 2026 bug report (1 vote, no staff reply) says the manual workaround "is not feasible": https://feedback.koinly.io/bug-reports-public/p/solana-api-some-trades-with-fee-refunds-other-fees-are-not-merged-memecoins
- **The pump.fun integration request** from June 2024 (6 voters, no staff reply, no status) says pump.fun "register[s] it as 2 txns, one for sol and one for token": https://feedback.koinly.io/integrations/p/pumpfun
- **The Consumer track already suggests a tax tool.** The Long Tail Consumer track lists "Crypto tax tool for Solana and beyond" as an example idea and asks builders to "Price every swap and LP move at its exact timestamp": https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data
- **The AI Agents track examples do not include tax.** https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data
- **No tutorial-copy risk was found.**
  - Builder Kit has no tax, PnL-export or missing-price recipe: https://faint-thicket-5vqq.here.now/shared/recipes.js
  - CoinGecko's tax guide covers only CEX-style `/coins/{id}/history` and `/market_chart/range` prices, not DEX fills: https://docs.coingecko.com/docs/compliance-reporting.md
  - The wallet tutorial (updated 1 Dec 2026) builds a tracker, not a tax export: https://www.coingecko.com/learn/track-crypto-wallet-transactions-balances-pnl

## Searches run

**Web search:** 3 queries, all refused because the session budget was spent; 0 results.

1. `Koinly "missing market price" pump.fun solana memecoin fix`
2. `CoinTracker missing price solana token pump.fun how to fix`
3. `solana memecoin tax tool price from swap transaction dead tokens`

**GitHub repository search** (about 20 queries):

- No useful results: `cointracker solana`, `pump.fun tax`, `koinly csv solana`, `missing price koinly`, `solana tax report`, `koinly universal csv`, `pump.fun koinly`, `solana cointracker csv`, `helius koinly`, `pumpfun tax report`, `cointracker solana csv`, `missing price crypto tax`, `cointracker missing`
- Found the listed repos: `solana tax`, `koinly`, `koinly csv`, `cointracker`, `memecoin tax`, `solana pnl csv export`, `solana koinly`, `solana tax csv export`, `koinly fix`, `solana swap price tax`
- Found koinly-helper: `koinly missing`

**GitHub code search:** `"Missing market price"`, `koinly pump`, `"Net Worth Amount" solana` (this one found the agiprolabs skill), `"Missing market price" koinly`.

**Colosseum Copilot:** 3 project searches.

1. Solana tax reporting / Koinly CSV / memecoin swap pricing
2. Fix missing prices in Koinly/CoinTracker import / reconcile with onchain swaps (diversified)
3. Tax/accounting, winners only. The only reporting-type winner was MAINDOCS (Renaissance 2024, 4th in DAOs), which is a different job.

**Koinly feedback board site search:** `missing market price`, `solana`, `pump`, `memecoin`.

**Superteam Earn site search:** `tax`. It showed 0 results, but the page may not have rendered.

**Direct page reads:**

- Tax tools: awaken.tax (home, pricing, integrations), summ.com Solana guide, netrunner.tax, stake.tax, coinledger.io (home, pump.fun page), solana.tax, exportmywallet.com (home, Koinly guide), taxsol.vercel.app, Phantom help centre (no tax articles listed)
- Blocked (403): koinly.io, support.koinly.io, cointracker.io, support.cointracker.com, Awaken subpages
- Failed: step.finance (DNS failure)

**Not checked because there was no search budget:** wallet-export or tax features inside Jupiter, Birdeye, DexScreener, GeckoTerminal, Solscan, Step Finance, RugCheck and Squads. Reddit/X complaint threads were also not checked.

## CoinGecko endpoints

| endpoint | returns | plan | history | confirmed? |
|---|---|---|---|---|
| `GET /onchain/networks/solana/wallets/{address}/trades` | Per trade: `tx_hash`, `tx_from_address`, `block_timestamp`, `block_number`, `kind`, from/to token address and amount, `price_from_in_usd`, `price_to_in_usd`, `volume_in_usd`, `pool_address`, `pool_dex`, `is_anomalous`. Filters: `token`, `include_anomalous`. Cursor paging, up to 300 per page. **No fee field.** | Analyst+ ("only available to Analyst, Lite, Pro, and Enterprise") | `from`/`to` window of up to 30 days; 7 days by default. **How far back it goes is not stated.** Solana covered (changelog 1 Dec 2026: "PnL and Trades by Wallet Address already supporting Solana"). | Confirmed in docs (https://docs.coingecko.com/reference/wallet-trades.md, https://docs.coingecko.com/changelog.md). Lookback depth: could not confirm. |
| `GET /onchain/networks/solana/wallets/{address}/transfers` | Token transfers: `tx_hash`, `block_timestamp`, token, `amount`/`amount_raw`, `direction`, from/to. **No USD value; native SOL transfers not supported.** | Analyst+ | 30-day window, 7-day default; depth not stated | Confirmed in docs (https://docs.coingecko.com/reference/wallet-token-transfers.md) |
| `GET /onchain/networks/solana/tokens/{token_address}/trades/range` | Trades across all pools for a token, same fields as above, including `tx_hash`. **No wallet filter.** | Analyst+ | 30-day window; depth not stated; dead-token behaviour not stated | Confirmed in docs (https://docs.coingecko.com/reference/token-trades-contract-address-range.md) |
| `GET /onchain/networks/solana/pools/{pool_address}/trades/range` | Same per pool. No `tx_from_address` filter parameter. | Analyst+ | 30-day window; depth not stated | Confirmed in docs (https://docs.coingecko.com/reference/pool-trades-contract-address-range.md) |
| `GET /onchain/networks/solana/tokens/{token_address}/ohlcv/{timeframe}` | Candles from the token's most liquid pool (fallback price near a timestamp). Has `include_inactive_source`. | Analyst+ | "September 2021 to present (depending on pool tracking start)"; 6-month range per call | Confirmed in docs (https://docs.coingecko.com/reference/token-ohlcv-token-address.md) |
| `GET /onchain/networks/solana/pools/{pool_address}/ohlcv/{timeframe}` | Pool candles, down to 1-second / 1-minute | Plan for the endpoint not stated; history for Analyst+ is stated | Analyst+: Sept 2021 to present; Basic: 6 months | History confirmed (https://docs.coingecko.com/reference/pool-ohlcv-contract-address.md); plan: could not confirm |
| `GET /onchain/networks/solana/tokens/{address}?include_inactive_source=true` | **Current** `price_usd`, `last_trade_timestamp`; "token data from inactive pools using the most recent swap" | Paid key; plan not named | Current snapshot only | Confirmed in docs (https://docs.coingecko.com/reference/token-data-contract-address.md) |
| `GET /onchain/networks/solana/tokens/{address}/info` | Name, symbol, image, `launchpad_details` (`completed`, `migrated_destination_pool_address`) | Not stated | Current only | Confirmed in docs (https://docs.coingecko.com/reference/token-info-contract-address.md) |
| `GET /coins/solana/market_chart/range` | SOL/USD series for the SOL leg | Analyst: full range (Basic limited to 2 years) | Hourly from 30 Jan 2018 (up to 100 days per request); daily for spans over 90 days | Confirmed in docs (https://docs.coingecko.com/reference/coins-id-market-chart-range.md) |

**Pump.fun coverage.** CoinGecko's launchpad page claims "Complete data coverage for pre-graduated tokens on Pump.fun" and OHLCV "since token creation": https://www.coingecko.com/en/api/launchpads/pump-fun

**Could not confirm:** whether the wallet-trades endpoint returns trades made on the bonding curve before graduation, and whether it reaches back to January 2026.

## Hardest part

The hardest part is reliably matching rows in Koinly's export to onchain swaps, and writing back something Koinly accepts that gives a correct tax result.

**Matching is uncertain.** Koinly's "Edit in Excel" export format could not be read in Koinly's own docs (403). I don't know whether flagged rows carry a TxHash, or how unknown pump.fun tokens are named in the file. The only description of the workflow is koinly-helper's README.

**Split rows complicate the write-back.** Unmerged pump.fun trades arrive as two rows: a SOL withdrawal and a token deposit. The agent has to:

- pair both rows to one signature;
- decide which leg gets the fill price;
- write a value that survives re-upload.

**The result has to be checked by hand.** Each sample row's gain needs to be compared against Solscan and the fill.

**Data gaps are also unverified.** Two things need a live API call before you commit:

- the wallet-trades lookback (undocumented);
- bonding-curve coverage for dead tokens.

## Strongest objection

"Pricing the flagged rows treats the symptom." Koinly's own bug report says the "Missing market price" rows come from pump.fun trades that were **not merged** into trades. If you put a USD value on an unmerged token deposit, the warning goes away, but the SOL leg is still a separate withdrawal, so the realized gain can still be wrong.

The judge's follow-up questions write themselves:

- koinly-helper already fills that column for free.
- ExportMyWallet, Netrunner and CoinLedger already import pump.fun swaps as single trades.
- For CoinTracker, the CSV format has no price column at all. Two third-party sources list its columns as Date, Received Quantity, Received Currency, Sent Quantity, Sent Currency, Fee Amount, Fee Currency, Tag: staketaxcsv's `ExporterTypes.py` and the agiprolabs skill. So a "corrected CoinTracker import file" cannot carry a fill price.

## Suggested scores

| criterion | score | evidence |
|---|---|---|
| Usefulness | 3 | The pain is documented: the 21 May 2026 Koinly bug report and the June 2024 pump.fun request (6 voters). But vote counts are tiny, there are no staff replies, and users can switch to tools that list pump.fun support (Netrunner, CoinLedger). |
| Finishability | 3 | Wallet-trades lookback depth is undocumented. Bonding-curve coverage in wallet trades is unconfirmed. Koinly re-upload behaviour on unmerged rows needs a real Koinly account and hand checks. The CoinTracker half of the pitch fails on format (no price column). |
| CoinGecko data at work | 4 | Wallet trades return `price_from_in_usd`, `price_to_in_usd` and `tx_hash` per trade (confirmed in docs), so CoinGecko data is literally the value written into each fixed row. |
| Differentiation | 2 | koinly-helper (Jan 2026) already does read export → fill missing Net Worth → re-upload. ExportMyWallet, $TAX and staketaxcsv already produce Solana-to-Koinly CSVs. The Consumer track lists a tax tool as an example. At least 6 Colosseum tax projects exist, three with transaction-linked figures. |
| Solana integration | 2 | Solana data arrives only through CoinGecko's API. Signatures serve as join keys and links. No wallet signing, transaction or program is needed, and "connect wallet" would be cosmetic. |
| Demo story | 3 | "300 warnings → upload → 0 warnings, each row linked to its swap" is a clear 3-minute story. It depends on a real Koinly account with real pump.fun history, which is unproven. |
| Attention | 2 | Tax repair is unglamorous. Related Koinly posts have 0-6 votes. No evidence that anyone shares this kind of result. |

## What you could not verify

**Koinly behaviour** (help centre blocked):

- how Koinly prices trades;
- whether it uses an uploaded `Net Worth Amount` over its own price;
- whether "Edit in Excel" upload can change the type of a row or merge two rows into one trade;
- whether the export includes TxHash for flagged rows;
- what value Koinly assigns when a price is missing ($0 is reported only second-hand, in a repo I did not cite).

The only description of the "Edit in Excel" download and upload flow is koinly-helper's README.

**CoinTracker's official CSV format** (docs blocked). The no-price-column finding rests on two third-party sources.

**Awaken's pump.fun handling and pricing method.** Its own subpages are blocked; the claim appears only in an affiliate list.

**CoinGecko data coverage:**

- how far back wallet trades go;
- whether pump.fun bonding-curve trades appear in wallet trades;
- how wallet trades behave for tokens whose pools are now dead.

The docs do not state any of these. Each needs a live call.

**Prior art the search did not reach:**

- Whether Superteam Earn has past tax-tool winners. The site search returned 0 results, but the page may not have rendered.
- Features inside Jupiter, Birdeye, DexScreener, GeckoTerminal, Solscan, Step Finance, RugCheck and Squads.
- Reddit/X demand threads.
- Any commercial "Koinly missing price fixer" that only an open-web search would find.
