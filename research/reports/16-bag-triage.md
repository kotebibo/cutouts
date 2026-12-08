# 16 — Bag Triage: prior-art and feasibility report

**Idea:**
Bag Triage (Track 03 Consumer Apps). A Solana user holding dozens of memecoins after the November sell-off gets every token in the wallet sorted into dead, stuck or sellable. The app shows what each token could actually be sold for after price impact, and lets the user close dead token accounts to get back the SOL locked as rent, so the wallet can be cleaned up in one sitting.

**One-sentence restatement:**
For a Solana memecoin trader with dozens of leftover tokens, it labels each token dead, stuck or sellable, shows its sale value after price impact, and batches the sell, burn and close transactions, so they can turn the wallet's junk into SOL (sale proceeds plus rent refunds) in one session.

A specific user can be named: the retail memecoin trader with a cluttered wallet. That user is already served by several live, fee-charging products (see below).

---

## Gate verdict: EXISTS

**Solana Compass "Rent Reclaim"** (https://solanacompass.com/tools/solana-token-account-rent-reclaim) is a live product that already does the same job for the same user.

- **Sorting.** It sorts wallet items into **Close / Sell / Review** paths, plus Burn.
- **Selling.** It sells small balances "only ... when a live quote clears liquidity, price impact, and minimum-output checks."
- **Burning.** It burns "dead memecoins with no market to sell into". Burning is offered only for tokens "priced under a cent or with no market price."
- **Safety limit.** It holds back anything above a $25 "keep limit". Such balances go to Review instead.
- **Closing.** It closes the emptied accounts for rent.
- **Preview.** It says "You see exactly what comes back to your wallet before you approve."
- **Stated audience.** People "after a season of memecoin trading, a wave of spam airdrops, or a few failed launches."

The idea's three-bucket triage, the sell-after-price-impact step and the rent reclaim are all present there.

The remaining differences are cosmetic or commercial:
- **Labels.** "dead/stuck/sellable" versus "Close/Sell/Review/Burn".
- **Per-token sale value.** A per-token after-impact sale-value column. Compass's page does not say it shows per-token price-impact figures, but I could not see its live UI, because it needs a connected wallet.
- **Data source.** CoinGecko versus Compass and Jupiter pricing.
- **Fee.** No fee, versus Compass's 10% fee on reclaimed SOL.

A user would not notice any of these within 10 seconds as a different job.

At least five more live tools do the close-and-burn half of the job, and two of them also swap dust: Sol Incinerator and SOLClaimer "Swap & Close". More than 20 Colosseum hackathon entries and dozens of GitHub repos do the same.

---

## Closest existing things

| Name | URL | What it does | What it lacks vs. Bag Triage |
|---|---|---|---|
| **Solana Compass – Rent Reclaim** (live; no update date shown; page cites the "Step 2 of 5" rent cut and accounts opened "before September 2026", so it is current) | https://solanacompass.com/tools/solana-token-account-rent-reclaim | Scans the wallet and classifies items into Close / Sell / Review / Burn. Sells dust for SOL after a live-quote liquidity, price-impact and minimum-output check. Burns tokens priced under 1 cent or with no price. Closes empty and wSOL accounts. Also withdraws stake, closes OpenBook accounts and claims surplus rent. Shows what comes back before you sign. Free scan, 10% fee on reclaimed SOL. | The page does not say it displays a per-token "you'd get X after Y% impact" figure. It does not use the words dead/stuck/sellable. Pricing comes from Compass + Jupiter, not CoinGecko. It charges a 10% fee. |
| **Sol Incinerator** (live; "live since December 2021"; rent figures reference Sept 2026) | https://sol-incinerator.com/ | Fun Mode closes empty SPL and Token-2022 accounts and claims pump.fun rewards. Pro Mode burns tokens, NFTs, domains and LP. Has a value slider. Lists Jupiter swaps as an optional tool. Groups items into Tokens/NFTs/cNFTs/Domains/LP/Unknown. Fee is about 0.00004 SOL per account. | No dead/stuck/sellable labels. No price-impact display mentioned. Its own page says prices "may be missing or inaccurate". |
| **Unclaimed SOL** (live; page says "updated November 30, 2026", v5.0.0) | https://www.unclaimedsol.com/ | Closes empty SPL and Token-2022 accounts and burns remaining tokens before closing. Also covers stake, Pump/PumpSwap, Raydium/Meteora/Kamino rewards, spam NFT burns and airdrop checks. Fee is 2%+ depending on the action. CoinGecko published a sponsored article for it (May 2026). | No selling or swapping of dust is mentioned. No token value, price-impact or sellability classification. |
| **SOLClaimer – Swap & Close** (live site; © 2026) | https://solclaimer.app/ and https://dev.to/blockexperts/announcing-swap-close-on-solclaimerapp-powered-by-jupiter-c60 | Swaps leftover tokens to SOL via Jupiter, then closes the account. Also has Burn, Close Mint and Claim SOL tools. | The pages show no USD value, swap-output estimate, price impact or token classification. |
| **Jumpbit Wallets Cleaner** (live; references "2026 rent cut") | https://jumpbit.io/en/solana/manage-wallets/wallets-cleaner | Closes empty accounts in single- and multi-wallet modes. "Smart Filtering" flags dust, spam and empty accounts, and auto-burns spam after a confirmation. 5% fee. | No selling, no prices, no price impact. Its table columns are Action/Token/Balance/Recovery/Program/Lock. |
| **PumpCleanup** (launched 2025) | https://www.producthunt.com/products/pumpcleanup | Closes zero-balance SPL and Token-2022 accounts. Open source. 10% fee. | Does not burn, sell, value or classify tokens. |
| **Jupiter Portfolio** (live) | https://jup.ag/portfolio | Shows balances, USD values, PnL, claimables and "next-step insights". | No dust selling, no account closing or rent reclaim, no liquidity or sellability view. |
| **Phantom** (live) | https://help.phantom.com/sections/manage-tokens-and-collectibles-19998228548499 | Auto-hides suspected spam tokens. | The help section has no article on burning, closing accounts or rent. A third-party article claims Phantom can burn single tokens. That is unverified and not counted. |
| **CoinGecko tutorial: Track Wallet Transactions, Balances, PnL** (published 2 Oct 2026, updated 1 Dec 2026) | https://www.coingecko.com/learn/track-crypto-wallet-transactions-balances-pnl | Python client for CoinGecko's wallet balances, trades, transfers and PnL endpoints. Suggests `value_usd_min` / `reserve_in_usd_min` "to filter out dust and low-liquidity spam tokens". | No selling, closing or classification. A Bag Triage built on `/onchain/wallets/{address}/balances` would start from the same endpoint this tutorial teaches. |
| **reloadsol** (Colosseum Breakout, Apr 2025; not a winner) | https://colosseum.com/projects/explore/reloadsol (record retrieved via Colosseum Copilot API; page not opened) | Tagline: "Reclaim your Solana from worthless memecoins (plus the value) in just 3 clicks". It proposed sorting tokens into tradeable-value vs zero-balance, then Jupiter swaps and closing accounts. | Copilot's summary says the demo was "limited to architectural diagrams and whiteboard explanations". The repo is private. |
| **dust2sol** (Colosseum Renaissance; not a winner) | https://colosseum.com/projects/explore/dust2sol (Copilot API record) | Consolidates dust such as memecoins and deprecated tokens into SOL. | No classification or rent reclaim mentioned in the record. |
| **Claimsol.fun** (Colosseum Cypherpunk; not a winner) | https://colosseum.com/projects/explore/claimsol.fun (Copilot API record) | Batch-closes empty accounts and burns worthless tokens. Takes a fee. | No selling or price-impact display. |
| **Other Colosseum entries doing the close/burn job** (none won) | SOL-BBQ, SOLBACK, PlinkoIncinerator, Burn & Claim Mobile, Clyra, Recycle Minds, Flint's Dock, SolCrunch, DumpFun, Sentinela, SolBeat (Copilot API records) | Rent reclaim, burning and dust consolidation, in many variants. | None of the one-line summaries mention price-impact-aware sell valuation. |
| **GitHub: realdoomsman/sol-incinerator** (1 commit, updated 2026-10-28 per gh) | https://github.com/realdoomsman/sol-incinerator | Client-side tool that closes empty accounts, sells dust via the Jupiter v6 quote/swap API (skipping unsellable tokens) and burns the rest. | No valuation, classification or price-impact display. Runs locally only. |
| **GitHub: VexInclinator** (updated 2026-11-15 per gh) | https://github.com/robinnnn0101-ship-it/VexInclinator | Zero-fee wallet cleaner with close and burn-dust functions, multi-wallet support and a claim leaderboard. | No selling, valuation or classification. |

The GitHub search listing (names only; I did not open these repos) also returned: laitsky/sol-squeeze ("sell your tokens in batch and burn them automatically after"), four "solana-dust-sweeper" repos, Bitcoinwins/Microswap, userx2025/Solana-Wallet-Cleaner, kurtdeleon/solana-wallet-cleaner, unclaimed-sol/unclaimed-sol-mcp, hizzypm/solana-dust-cleaner (updated 2026-11-24), opsnode-infra/opsnode-utility, ghostdev-bot/ghost-burner, and jonacarbi/sol_rent_sweeper. Most have 0 to 7 stars.

**Colosseum winners check:** a winners-only Copilot search for this job returned no wallet-cleanup or rent-reclaim winner. The category has many entries but none has won a Colosseum prize.

---

## Searches run

Note: the session's shared WebSearch budget ran out after my first query. Only one general web search ran. To compensate I used site-specific tools (Colosseum Copilot API, `gh search repos`) and opened known product and doc pages directly.

1. WebSearch: "close Solana token accounts reclaim rent SOL tool" → returned Solana Compass, Unclaimed SOL, SolReclaim, PumpCleanup, SOLClaimer Swap & Close, Kora, Jumpbit and the CoinGecko Learn article.
2. WebSearch: "Solana wallet cleaner sell dust memecoins burn close accounts" → **not executed** (budget exhausted).
3. WebSearch: "Jupiter sell dust tokens feature Solana wallet" → **not executed** (budget exhausted).
4. Colosseum Copilot (all projects): "close empty token accounts reclaim rent SOL, sell dust memecoins, burn worthless tokens, wallet cleanup" → 25 results, more than 20 relevant (listed above).
5. Colosseum Copilot (winners only): "wallet cleanup: classify tokens dead or sellable, sell dust to SOL, close token accounts to reclaim rent" → no relevant winner.
6. Colosseum Copilot (diversified): "portfolio of illiquid memecoins: estimate real exit value after price impact and liquidity, identify dead tokens, batch sell to SOL" → dust2sol, Sol Bulk Swap, Memefolio, Liquidity Radar (exit-cost estimation, not wallet cleanup), SolBeat.
7. GitHub (`gh search repos`): "solana close token accounts reclaim rent" (0), "solana dust sweeper" (4), "solana wallet cleaner" (10), "solana burn close token accounts" (0), "memecoin cleanup solana" (0), "solana rent reclaim jupiter swap" (0), "reclaim sol" (10), "rent reclaim solana" (0), "sol incinerator" (10), "dust to sol" (3), "solana token account closer" (2), "solana dead tokens" (0), "solana reclaim rent" by stars (0).
8. Big-tool feature checks, done by opening pages directly:
   - Jupiter Portfolio: no cleanup.
   - Phantom help center and Manage Tokens section: spam hiding only.
   - Solflare Tokens & NFTs help collection: only an NFT-burn article title; no token close or rent article.
   - RugCheck homepage: token risk scanner only; no wallet cleanup visible.
   - GeckoTerminal /portfolio: 404.
   - Step Finance docs: DNS failure.
   - Birdeye, DexScreener, Solscan and Squads: **not checked**.
9. CoinGecko's own material:
   - docs.coingecko.com/llms.txt: no Builder Kit page found.
   - Common Use Cases and Portfolio Tracking guides: no dust, cleanup or sellability content.
   - CoinGecko Learn API category, page 1 of 161: one wallet-balances tutorial, opened and listed above.
   - CoinGecko Learn "What are Solana token accounts": sponsored by Unclaimed SOL; walks users through that tool.
10. Opened from search results: Kora Rent-Reclaim article (CLI close only), Jumpbit 2026 how-to article, SOLClaimer Swap & Close articles. DappRadar SolReclaim returned 403 and is not counted.

---

## CoinGecko endpoints

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /onchain/wallets/{address}/balances?networks=solana` | Per token: mint `address`, `balance`, `price_usd`, `value_usd` (null if unpriced), `h24_price_change_percentage`, `total_reserve_in_usd`, `coingecko_coin_id`. Filters: `value_usd_min`, `reserve_in_usd_min`. 100 per page. | "only available to Analyst, Lite, Pro, and Enterprise plan" | Current snapshot only. Cache frequency not stated. | Confirmed in docs (Solana listed). The docs do not say it returns token-account addresses or zero-balance accounts, so closable empty accounts must come from Solana RPC. |
| `GET /onchain/networks/solana/tokens/multi/{addresses}` | Up to 50 tokens. Returns `price_usd`, `total_reserve_in_usd`, `volume_usd.h24`, `last_trade_timestamp`, `launchpad_details` (bonding-curve `graduation_percentage`, `completed`), top pool. `include=top_pools`, `include_composition`, `include_inactive_source`. | 50-address limit stated for "Analyst plan or above" | Current only | Confirmed in docs |
| `GET /onchain/simple/networks/solana/token_price/{addresses}` | Up to 100 prices, plus optional `total_reserve_in_usd`, `h24_volume_usd`, `last_trade_timestamp`. `include_inactive_source` can use pools active within the past year. | 100-address limit stated for "Analyst plan or above" | Current only. Inactive-source lookback is about 1 year. | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{token_address}/pools` | Per pool: `reserve_in_usd`, volume (m5 to h24), transactions with buys/sells/buyers/sellers, DEX id. 20 per page. | Endpoint plan not stated. "Pagination beyond 10 pages requires Analyst plan or above." | Current only | Confirmed in docs (plan for base access could not be confirmed) |
| `GET /onchain/networks/solana/tokens/{address}/info` | `gt_score`, `freeze_authority`, `mint_authority`, `is_honeypot`, holders count and distribution (Beta), `launchpad_details` | No plan note on page | Current only | Confirmed in docs (plan could not be confirmed) |
| `GET /onchain/networks/solana/tokens/{token_address}/trades` | Trades across all pools, with buy/sell kind and USD volume | "only available to Analyst, Lite, Pro, and Enterprise plan" | Relative lookback `1d` / `7d` / `30d` | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{token_address}/ohlcv/{timeframe}` | OHLCV from the token's most liquid pool. Up to 1000 candles. | "only available to Analyst, Lite, Pro, and Enterprise plan" | From Sept 2021 (depends on pool tracking start). At most 6 months per call; page back with `before_timestamp`. | Confirmed in docs |
| `GET /onchain/wallets/{address}/pnl` (optional: cost basis vs. exit value) | Realized and unrealized PnL per token, average buy price | "only available to Analyst, Lite, Pro, and Enterprise plan" | "All-time"; no window stated | Endpoint confirmed. **Solana support could not be confirmed**: the page does not list networks. |

**Not provided by CoinGecko:**
- **Size-specific sale quote and price impact.** No CoinGecko endpoint returns the output and price impact for selling a given amount. The "sellable for X after price impact" number has two possible sources:
  - Jupiter's quote API, which is not CoinGecko data;
  - an estimate from `reserve_in_usd` / `include_composition`, which assumes a constant-product pool. That assumption does not hold for concentrated-liquidity (CLMM) or DLMM pools.
- **Token accounts and rent.** CoinGecko does not return token-account addresses, rent lamports, frozen state or Token-2022 extensions. Those come from Solana RPC.

---

## Hardest part

The hardest part is producing a trustworthy per-token "sellable for X after price impact" figure and a dead/stuck/sellable label for dozens of tokens at once, then executing the result safely. That requires:
- **Quotes.** A per-token Jupiter quote at the exact balance, with rate limits and pump.fun bonding-curve tokens that Jupiter may or may not route.
- **Untradeable accounts.** Detecting frozen and Token-2022 accounts that cannot be sold or burned.
- **Batching.** Packing swap + burn + close instructions into multiple transactions under size limits, with partial-failure handling.
- **Irreversible burns.** A misclassified "dead" token is burned permanently.

This lands on feasibility constraint (2): the classification thresholds and burn decisions have to be verified by hand against real wallets.

The other four constraints are not binding:
- (1) No data has to be collected over time.
- (3) No third-party approval is needed. Whether a Jupiter API key is required is unverified.
- (4) No custom program holds user funds; it uses SPL Token close and burn plus Jupiter swaps.
- (5) The data exists now.

---

## Strongest objection

"This is Sol Incinerator, Unclaimed SOL or Solana Compass with a CoinGecko logo."
- **Already shipped.** Solana Compass already does Close/Sell/Review/Burn with price-impact-checked sells and an after-sale preview.
- **Crowded category.** More than 20 Colosseum entries in the category won nothing.
- **Headline number is not CoinGecko's.** The figure the product is built around (sale value after price impact) has to come from Jupiter quotes, not CoinGecko. The rent-reclaim half uses no CoinGecko data at all.
- **Shrinking payoff.** Rent per account is being cut. Per Sol Incinerator and Jumpbit, accounts opened since about September 2026 return roughly 0.00145 to 0.00149 SOL instead of about 0.002 SOL. With Solana Compass's snapshot SOL price of $73.22, 50 dead accounts come to only about $5 to $7.

---

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 4 | The need is real and monetized: Unclaimed SOL (updated 30 Nov 2026, https://www.unclaimedsol.com/), Solana Compass (10% fee) and Jumpbit (5% fee) all charge for this job. The per-user payoff is small and shrinking with the 2026 rent cut. |
| Finishability | 4 | No custom program, and every data source exists. More than 10 hackathon or hobby builds of the close/burn/swap flow exist, e.g. https://github.com/realdoomsman/sol-incinerator, a one-commit version with Jupiter dust sells. Hand-verifying classification and burn safety is the real time cost. |
| CoinGecko data at work | 3 | `/onchain/wallets/{address}/balances` plus `last_trade_timestamp` and `total_reserve_in_usd` can drive the dead/stuck/sellable labels. The after-impact sale value needs Jupiter, and rent reclaim needs no CoinGecko data. |
| Differentiation | 1 | Solana Compass already sorts into Close/Sell/Review/Burn with price-impact-checked sells (https://solanacompass.com/tools/solana-token-account-rent-reclaim). More than 20 Colosseum entries and dozens of GitHub repos do the same. |
| Solana integration | 4 | Account rent and closing token accounts are specific to Solana's account model (https://www.coingecko.com/learn/what-are-solana-token-accounts). The app signs real mainnet swap, burn and close transactions, though with standard instructions rather than a program. |
| Demo story | 3 | "Connect, 40 tokens sorted, one click, SOL back" is clear in 3 minutes. The visible payoff is a few dollars, and a judge has seen the same flow in existing tools. |
| Attention | 2 | "I recovered 0.07 SOL" screenshots are already produced by incumbents with live claim feeds and leaderboards (Unclaimed SOL's recent-claims feed, VexInclinator's claim leaderboard). Nothing here is new enough to share. |

---

## What you could not verify

- **The "November sell-off" premise.** I could not verify that a November 2026 memecoin sell-off happened or how large it was; web search was unavailable.
- **Solana Compass's live UI.** I could not see whether it shows a per-token expected-SOL and price-impact figure. Its page only says the quote checks price impact and that you "see exactly what comes back" before approving. The app needs a connected wallet.
- **Phantom burn.** A Jumpbit article claims Phantom lets users burn single tokens to reclaim rent. Phantom's help section shows no such article. Unverified.
- **Big tools not checked:** Birdeye, DexScreener, Solscan, Squads, Step Finance (docs domain failed DNS), GeckoTerminal portfolio (404), Solflare token-burn behaviour (only the help-collection titles were visible).
- **Superteam Earn.** Past Superteam Earn bounties and hackathon winners could not be searched (no web search). Only Colosseum was checked, via Copilot.
- **CoinGecko Builder Kit.** I could not locate it. docs.coingecko.com/llms.txt lists no Builder Kit page. Only page 1 of 161 CoinGecko Learn API articles was reviewed.
- **PnL endpoint.** Whether `/onchain/wallets/{address}/pnl` supports Solana.
- **Wallet balances endpoint.** Whether `/onchain/wallets/{address}/balances` includes tokens CoinGecko cannot price, beyond the docs saying `price_usd` may be null.
- **Plan access.** The plan required for the base `/tokens/{address}/pools` and `/tokens/{address}/info` endpoints (no plan note on either page).
- **Cache frequency.** It is not stated for any of the endpoints above.
- **Other sources not opened:**
  - GitHub repos listed by name only, from `gh search` output.
  - Colosseum project pages: the project records came from the Copilot API, not opened pages.
  - DappRadar SolReclaim (403).
- **Jupiter API key.** Whether Jupiter's quote/swap API now requires an API key.
