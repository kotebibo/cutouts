# 14 - Real Stock Check

Research date: 2 December 2026.

**Important limit on this research.** The general web search tool was unavailable for this whole session because the shared search budget was already used up. All 3 web searches I attempted returned "not performed". I relied instead on:
- Colosseum Copilot project search (5 queries)
- GitHub repository search through the `gh` CLI (10 queries)
- Direct reads of product pages, public product APIs and CoinGecko docs

Superteam Earn past winners, Birdeye, DexScreener, the GeckoTerminal UI, Phantom, Solscan, Step Finance and Squads were therefore not searched. See "What you could not verify". Even so, the result below is a clear EXISTS.

## Idea:
Real Stock Check (Track 03 Consumer Apps). For a newcomer about to buy a tokenized stock such as Tesla on Solana, it says in plain language:
- whether the token is a real issuer's product or a lookalike
- which issuer stands behind it
- where it can actually be sold
- how its price compares with other issuers' versions

The goal is that they do not buy a counterfeit or an illiquid copy.

## One-sentence restatement:
For a Solana newcomer who has found a "Tesla" token and is about to buy it, it checks that exact mint and says in plain words four things:
- whether a recognized issuer minted it or it is a lookalike
- who the issuer is
- which venues can absorb a sale of it
- how its price compares with the other issuers' Tesla tokens

That way they can avoid buying a counterfeit or a version with no exit.

The user can be named, but they are thin. Newcomers who buy through Jupiter already see Jupiter's verification data on the real token. In the Jupiter token API the genuine TSLAx is tagged `verified` and lookalikes are tagged `unknown` (see below). The user who is actually unserved is someone who reaches a stock token outside Jupiter's verified list, for example through a pump.fun or Axiom link, or a token pasted into a wallet.

## Gate verdict: EXISTS

**Stonkpile** (https://stonkpile.xyz) is live, free, Solana-only and maintained. The page showed "Updated 2026-12-01 20:46 UTC", and the GitHub repo was last pushed 1 Dec 2026. It does the same job:
- **Real or fake check.** The home page heading is "Check a ticker or a contract address", followed by "Real or fake, has a market or not, and what is priced against it."
- **Issuer check.** It verifies the issuer from the host that serves the token's metadata, across 7 issuers: xStocks, Ondo, Backpack, PreStocks, Tessera, Securitize and Superstate.
- **Where to sell.** It lists the venues that can take a sale. For TSLAx: Raydium $2.39M, Orca $90k, PancakeSwap $19k, Meteora $11k, plus Phoenix and Hyperliquid perps.
- **Issuer price comparison.** A "Compare the issuers" section shows the percentage gap between issuers' prices for the same company. For example, TSLAx $422.68 against Backpack TSLA $423.84, "0.3% apart".
- **Plain-English verdicts by mint.** I called its `/api/verify/{mint}` endpoint:
  - The real TSLAx returned "a tokenized stock issued by xStocks… The issuer is verified from the host serving the token's metadata, not from what the token calls itself."
  - A mint outside its index returned "If it presents itself as tokenized equity, it is not."

The README states the same problem the idea targets: "A buyer searching for a ticker finds a token, a price and a chart, and no way to know whether there is anything on the other side of the trade."

Several more things cover parts of the job:
- **QED** (live): issuer-contract matching on Solana plus a wallet scan.
- **Claim** (live, stale): issuer and claim type plus exit liquidity, with wallet connect.
- **RugCheck**: flags a fake TSLAx as "Copycat token".
- **Jupiter**: its token API tags the real TSLAx `verified`/`xstocks` and the lookalikes `unknown`.
- **CoinGecko**: its own Tesla page lists 11 issuers' Tesla tokens with chain, price, "Price Diff %" and markets with spread and depth.

**Differences that remain:**
- Stonkpile does not use CoinGecko. It uses Jupiter, DexScreener and Pyth.
- It is framed as a market rating ("Moody's for tokenized stocks"), not as a newcomer walkthrough.

A user would not notice either difference within 10 seconds.

## Closest existing things

| Name | URL | What it does | What it lacks (vs. this idea) |
|---|---|---|---|
| **Stonkpile** (live; updated 1 Dec 2026; MIT; free, keyless API and MCP) | https://stonkpile.xyz ; https://stonkpile.xyz/s/TSLAx ; https://github.com/DimiMili/stonkpile | Covers every tokenized stock on Solana: 2,127 issuer mints in the index, 142 with a market, 784 "stonk" coins (from `/api/index`, 1 Dec 2026). Paste a ticker or CA to get: real or fake, issuer, pools per venue with liquidity, perps, a rating out of 100, redemption terms and a cross-issuer price gap. The README says a coin "taking the exact symbol of a real tokenized stock is flagged as a lookalike". | **No CoinGecko data.** Not framed for beginners (credit-style A–D rating). The per-stock page does not show the cross-issuer price table; only the home page does. Ondo's TSLAon is marked "no market" (`/api/verify` returned `hasMarket:false`), so its "where to sell" answer for Ondo tokens may be incomplete (unverified). I read the page text, not an interactive check, so whether the lookalike warning shows in the UI is unverified. One page inconsistency: the pool total ($2.23M) does not match the sum of the four listed pools (about $2.51M). |
| **QED** (live; "Prices updated 1 Dec 2026", v1.4.0) | https://qed.web3-energy.com ; https://github.com/boev/qed | Checks whether a pool or token address on Solana, Robinhood Chain, Base, Ethereum or BNB uses the contract its issuer published. It keeps a registry of xStocks (4,560 contracts), Ondo (1,452) and Robinhood (205). Verdicts are Verified, Mismatch, No match or Unknown. It also offers a wallet scan, signed certificates, a JSON API and MCP. A leaderboard shows price and liquidity from DexScreener/GeckoTerminal. | No side-by-side comparison of issuers' prices. No "where to sell" answer for newcomers. Only 48 Solana pools checked. Issuers are limited to xStocks, Ondo and Robinhood. Developer and agent framing. |
| **Claim** (live, but index last rebuilt 16 Sep 2026) | https://claim-puce-kappa.vercel.app | Search by company, with wallet connect. It shows each Solana token's issuer and legal claim type, which its repo describes as an A–F grade of the legal claim. Example: SpaceX tokens from Backpack, xStocks, Tessera and PreStocks. It estimates exit liquidity from Jupiter quotes ("~$1,000 of SPACEX can be sold"). | No price comparison. Not described as a lookalike detector. Stale (77 days old per the page). |
| **RugCheck** (feature inside a big tool) | https://api.rugcheck.xyz/v1/tokens/8bBqGgz3pNPg7KhWfMRYM14EA8vdDcx4P6racZnAja1o/report/summary | For an exact-name fake "Tesla xStock" (TSLAx), it returns the risk "Copycat token: This token is using a verified tokens symbol" and points to the real TSLAx mint. | No issuer, venue or cross-issuer price. It scores the **genuine** TSLAx as riskier (normalised score 81, with "danger" flags for mint authority, permanent control and freeze authority) than the fake (29). A newcomer reading RugCheck alone would be misled. |
| **Jupiter token data and Stock Screener** | https://lite-api.jup.ag/tokens/v2/search?query=TSLAx ; https://developers.jup.ag/docs/tokens/v2 ; https://jup.ag/stocks | Search for "TSLAx" and the real mint is tagged `verified`, `xstocks`, `stocks`, `rwa`. At least 3 lookalikes named "Tesla xStock" or "xStocks Tesla" with symbol TSLAx are tagged `unknown`. The docs list a `stocks` tag ("returns tokenized equities (e.g. Ondo, Remora)"). jup.ag/stocks is a stock screener. | No plain-language issuer explanation and no cross-issuer price comparison in what I saw. Whether the swap UI warns on the lookalikes is unverified: I read the API, not the UI. |
| **CoinGecko Tesla page** (CoinGecko itself) | https://www.coingecko.com/en/stocks/tesla | Says "There are currently 11 issuers". Its token table shows issuer, chain (Solana for TSLAX, TSLAON and Backpack TSLA), price, Price Diff %, market cap, volume and perps. The markets table (148) has CEX/DEX, spread and ±2% depth. | No lookalike check, and no paste-a-mint verdict. PreStocks, Remora and Securitize did not appear. Not Solana-specific. |
| CoinGecko tutorial, "Track tokenized stocks RWA data" (24 Jul 2026, updated 14 Oct 2026) | https://www.coingecko.com/learn/track-tokenized-stocks-rwa-data | Official tutorial. Discovers tokens per issuer, calls `/rwas/{id}`, compares Tesla and Nvidia across issuers, and pulls pools, liquidity, holders and trades. | No fake/lookalike detection (confirmed). The issuer-comparison and "where it trades" half of the idea would look tutorial-derived. |
| Catfooding (Colosseum Crypto World's Fair) | https://app.catfooding.com ; https://github.com/catfoodingcom/catfooding ; https://colosseum.com/projects/explore/catfooding (Copilot link, not opened) | A cat interface that gives one verdict per token (refuse/wait/watch/hunt) from checks on "if that token is the issuers own, the depth of the pool, and if the price is within 1% of the real share". Covers Solana and X Layer. Site is live. | Six stocks from one issuer only. A game framing. No cross-issuer comparison. |
| Benten (GitHub; "Development preview") | https://benten-mu.vercel.app ; https://benten-mu.vercel.app/company/tesla | Company-first app for individual investors on Solana, with wallet connect and in-app buys for 25 xStocks. | The Tesla page lists only TSLAx. No lookalike warning, no other issuers, no venues. |
| Trador (Colosseum Crypto World's Fair; claims 103 users and $20K volume) | https://www.trador.one (title only: "Stock app for trenchers") | Per Copilot description: a feed of tokenized stocks and "stonks" that verifies "the real stock behind every coin" and trades via Jupiter. | The page is JS-rendered and I could see no content, so features are unverified. Trading-first, not a buyer check. |
| Bitquery investigation (29 Jul 2026), evidence of the problem | https://www.bitquery.io/investigations/solana-tokenized-stocks-xstocks | Found 60 Solana lookalikes of xStocks with more than $10k volume each, worth $315M together. One fake TSLAx reported $102.95M of volume that was really $23,057. It points readers to DEXrabbit's token list to check mints. | Static research, not a tool. DEXrabbit returned 403 for me. |
| Stocklana winners (Solana Foundation, Sep 2026, 604 submissions) | https://hackathons.solana.com/hackathons/stocklana | None of the 16 winners is a real-vs-fake or issuer check. The closest is Tearsheet, a single page per pre-IPO company comparing issuers' marks and rights. | n/a |
| Colosseum Crypto World's Fair projects (2,973 projects; Copilot shows no winners recorded yet) | Copilot links (not opened): https://colosseum.com/projects/explore/stonkpile , https://colosseum.com/projects/explore/qed , https://colosseum.com/projects/explore/tnega , https://colosseum.com/projects/explore/claim , https://colosseum.com/projects/explore/trador , https://colosseum.com/projects/explore/x-primeflow-stock-token-verifier-powered-by-robinhood-chain | At least 6 submissions in one Colosseum hackathon cover this exact space. Tnega ("measures what each version costs to buy, shows them side by side") is one. X PrimeFlow ("92 counterfeit contracts out of 286", Robinhood Chain) is another. | Tnega's site (https://www.tnega.app/finance) now shows only "An AI reviewer for structural drawings", so its status is unknown. |

## Searches run

**Web search (general), 3 attempts, all failed because the session search budget was exhausted:**
1. "tokenized stocks Solana compare issuers xStocks Ondo TSLA price comparison tool"
2. "fake tokenized stock tokens Solana counterfeit TSLAx lookalike warning"
3. "tokenized stocks aggregator dashboard all issuers 2026 xStocks Ondo Global Markets Robinhood Dinari Remora"

**Colosseum Copilot project search** (covers Colosseum hackathons, including Crypto World's Fair, Frontier, Cypherpunk, Breakout, Radar and Renaissance):

4. "verify whether a tokenized stock token is genuine issuer product or counterfeit lookalike; compare xStocks Ondo prices across issuers"
5. "tokenized stock scanner: is this TSLA token real, which issuer, where to sell, liquidity, fake ticker tokens on Solana" (plain-user wording, diversified)
6. "tokenized stocks issuer verification counterfeit detection liquidity and price comparison across issuers" (winners only). No relevant winner.
7. All Crypto World's Fair winners (empty query, winners only). Returned 0, so no winners are recorded yet.
8. "beginner guide app for buying tokenized stocks: official mint list, issuer, liquidity, best venue to sell, compare xStocks vs Ondo vs Securitize vs Remora versions"

**GitHub repository search (`gh search repos`):**

9. "tokenized stocks solana verify" (0 results)
10. "xstocks fake" (0)
11. "tokenized stock lookalike" (0)
12. "xstocks ondo compare" (0)
13. "xstocks" (30 results; found Benten)
14. "tokenized stocks", sorted by updated (30 results; found Owed, Ryntra, Pegproof and Long Tail entries, none doing this job)
15. "counterfeit token solana" (0)
16. "stock token verifier" (4 results, all Robinhood Chain or BNB verifiers)
17. "real or fake tokenized" (0)
18. "long tail hackathon coingecko" (2 unrelated Long Tail entries)

**Lookups inside big tools:**

19. Jupiter Tokens API search for "TSLAx"
20. RugCheck report summaries for a fake TSLAx and the real TSLAx
21. Stonkpile `/api/verify` on 4 mints (real TSLAx, Ondo TSLAon, USDC, a stonk coin)
22. jup.ag/stocks
23. phantom.com/stocks (404)
24. coingecko.com/en/stocks/tesla

**CoinGecko tutorials and Builder Kit:**

25. docs.coingecko.com/llms.txt, scanned for builder kit, recipes, RWA and safety guides. None found beyond the RWA reference and "Common Use Cases", which has no RWA or safety guide.
26. The CoinGecko GitHub org (coingecko/skills has only SKILL.md, no RWA recipe). Opened the tutorial track-tokenized-stocks-rwa-data.

**Not searched (no web search available):** Superteam Earn past winners, plus Birdeye, DexScreener, GeckoTerminal UI, Phantom, Solscan, Step Finance and Squads features. I also found no blog posts beyond the Bitquery article.

## CoinGecko endpoints

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /search?query=tesla` | `coins` plus an `rwas` section (`id`, `name`, `symbol`, `asset_type`), up to 25 RWAs. No issuer field. | Not stated on page | Current | Confirmed in docs (https://docs.coingecko.com/reference/search-data.md). The `rwas` section was added 18 Nov 2026 (https://docs.coingecko.com/changelog.md). |
| `GET /rwas/list?asset_type=stock` | All RWA IDs, including non-tokenized ones. | Changelog, 27 Aug 2026: "All other RWA endpoints are available on every plan, including [Demo]" | Current | Confirmed in docs (https://docs.coingecko.com/reference/rwas-list.md and changelog) |
| `GET /rwas/{id}?tokens=true&tokenized_market_data=true` | Per token: `id` (also a coin ID), `symbol`, `name`, `platforms` (chain to contract), `issuer_details` {`id`, `name`}, perps data. Plus the aggregated tokenized price across issuers. This is the core "which issuer, which mint" source. | Every plan (changelog) | Current, plus a 7-day sparkline | Confirmed in docs (https://docs.coingecko.com/reference/rwas-id.md). Whether `platforms` includes Solana mints could not be confirmed: the doc example shows Ethereum only. The web page lists Solana for TSLAX, TSLAON and Backpack TSLA. |
| `GET /rwas/issuers/list` and `GET /rwas/issuers/{id}` | Issuer name, aggregated market cap and volume, and `tokens[]` with `platforms`. No website field. | Every plan (changelog) | Current snapshot | Confirmed in docs (https://docs.coingecko.com/reference/rwas-issuers-id.md) |
| `GET /rwas/{id}/tickers?depth=true&issuer_ids=...` | Per-venue tickers (CEX and DEX) with `last`, volume, `bid_ask_spread_percentage`, ±2% depth cost (`cost_to_move_up/down_usd`), `is_anomaly`, `is_stale` and `trade_url`. Filterable by issuer. There is no per-ticker issuer field, only `coin_id`. This is the "where can it be sold" source. | "Basic, Analyst, Lite, Pro, and Enterprise" | Current only | Confirmed in docs (https://docs.coingecko.com/reference/rwas-id-tickers.md). Solana DEX coverage could not be confirmed (the examples are Crypto.com and Uniswap V3). |
| `GET /rwas/{id}/market_chart` | Aggregated tokenized price, market cap and volume across all issuers. Not per issuer, and not the underlying stock. | Basic and above. Basic is limited to 2 years; Analyst has the full range. | Stocks from 1 July 2025. Hourly data only for the past 100 days. | Confirmed in docs (https://docs.coingecko.com/reference/rwas-id-market-chart.md) |
| `GET /onchain/networks/solana/tokens/{address}/info` | `gt_verified`, `gt_score`, `mint_authority`, `freeze_authority`, websites, `coingecko_coin_id`, holders (beta). The docs say metadata "is unvetted unless the token is" GT Verified. | No plan text on page | Current | Confirmed in docs (https://docs.coingecko.com/reference/token-info-contract-address.md) |
| `GET /onchain/search/pools?query=TSLAx&network=solana` | Up to 20 pools per page matching a symbol, name or address. This is how lookalikes would be found. | No plan text for the endpoint. Pages beyond 10 need Analyst. | Current | Confirmed in docs (https://docs.coingecko.com/reference/search-pools.md) |
| `GET /onchain/networks/solana/tokens/{address}/pools` | Top pools for a token, with DEX, `reserve_in_usd`, volume, and optional `include_gt_community_data` (suspicious-report counts). | Pages beyond 10 need Analyst | Current | Confirmed in docs (https://docs.coingecko.com/reference/top-pools-contract-address.md) |
| `GET /onchain/networks/solana/tokens/{address}/trades?include_anomalous=true` | Trades with an `is_anomalous` flag, for 1d, 7d or 30d. Shows how much of a lookalike's volume is anomalous. | "Analyst, Lite, Pro, and Enterprise" | Up to a 30d lookback | Confirmed in docs (https://docs.coingecko.com/reference/token-trades-contract-address.md) |
| `GET /onchain/pools/megafilter?quote_token_preset=rwa_stock` | Pools quoted in "Tokenized stocks tracked by GeckoTerminal", e.g. MEME/TSLAx. | "Analyst, Lite, Pro, and Enterprise" | Current | Confirmed in docs (https://docs.coingecko.com/reference/pools-megafilter.md) |
| `GET /onchain/wallets/{address}/balances?networks=solana` | Wallet holdings with `coingecko_coin_id`, price and `total_reserve_in_usd`. Used for a "scan my wallet" check. | "Analyst, Lite, Pro, and Enterprise" | Current | Confirmed in docs (https://docs.coingecko.com/reference/wallet-token-balances.md) |
| Per-token price for each issuer's version (`/coins/{id}`, `/coins/markets`, `/simple/price` with the token's coin ID) | Price for each issuer token | Not checked | n/a | Could not confirm. I did not open these doc pages. The tutorial uses `/coins/{id}` and `/simple/price`. |

All needed data is current-state, so history depth barely matters for this idea.

## Hardest part
Building a trustworthy "genuine" allowlist of Solana stock mints from CoinGecko's RWA data, and handling the tokens it misses.

The verdict "lookalike" is an accusation. Any genuine issuer token absent from CoinGecko's `/rwas` token lists would be wrongly called a fake. CoinGecko's Tesla page names 11 issuers, but PreStocks, Remora and Securitize did not appear. Stonkpile verifies 7 Solana issuers, including Securitize, Superstate, Tessera and PreStocks. The docs do not confirm that `platforms` carries Solana mints.

So the allowlist would need cross-checking by hand against each issuer's published contracts. That is constraint (2).

"Where it can actually be sold" also needs hand-verified knowledge per issuer:
- Stonkpile says Ondo TSLAon has "no market" on Solana, yet CoinGecko shows TSLAON volume across chains.
- xStocks redemption carries KYC and a $5,000 minimum (from the Stonkpile TSLAx page).

Whether the Ondo tokens have a Solana exit route outside AMM pools is unverified.

## Strongest objection
"Stonkpile.xyz already does this for free on Solana, and it was updated yesterday:
- Paste a ticker or mint and it tells you real or fake, the issuer, every pool you can sell into, and the cross-issuer price gap.
- It has a plain-English verify API.
- Jupiter already tags the real TSLAx `verified` and the lookalikes `unknown`.
- RugCheck flags copycats.
- CoinGecko's own Tesla page lists every issuer's version with price difference, spread and depth.
- At least six Crypto World's Fair entries built variants of this two months ago.

Apart from swapping Jupiter and DexScreener for CoinGecko as the data source, what does yours add?"

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 3 | The problem is real: Bitquery found 60 lookalikes worth $315M, and Jupiter search returns exact-name "Tesla xStock" fakes. But the newcomer who buys through Jupiter already gets `verified` vs `unknown` tags, and Stonkpile serves the rest. |
| Finishability | 4 | All needed data is current-state and documented: `/rwas/{id}`, `/rwas/issuers/{id}`, `/rwas/{id}/tickers` and onchain token info/pools are confirmed in the docs, with no waiting, funds or approvals. Hand-checking the issuer allowlist is the main risk. |
| CoinGecko data at work | 4 | `/rwas/{id}?tokens=true` supplies `issuer_details` and `platforms` per token, and `/rwas/{id}/tickers` supplies per-venue spread and ±2% depth (confirmed in docs). Solana mint coverage in the API could not be confirmed. |
| Differentiation | 1 | Stonkpile (https://stonkpile.xyz) does the same job for the same user, live and free on Solana. QED, Claim, RugCheck's copycat flag, Jupiter tags and CoinGecko's own Tesla page cover the remaining parts. |
| Solana integration | 2 | Read-only: mint lookups and an optional wallet scan (Analyst `wallets/{address}/balances`). No transaction or program is required, and Stonkpile and QED already do the same reads. |
| Demo story | 3 | "Paste the fake TSLAx, get a red verdict; paste the real one, get green plus the issuer and where to sell" is clear in 3 minutes. A judge who knows Stonkpile would see it as a repeat. |
| Attention | 3 | One screenshot-worthy finding: RugCheck scores the genuine TSLAx riskier (81) than a copycat (29). But Stonkpile and QED already publish real-vs-fake verdicts, and I have no evidence of sharing. |

## What you could not verify
- **General web search was unavailable for the whole session.** I could not look up Superteam Earn past winners or features inside Birdeye, DexScreener, the GeckoTerminal UI, Phantom (phantom.com/stocks returned 404), Solscan, Step Finance or Squads. Other live consumer products, wallet features or blog posts doing this job may exist and were not found.
- **Jupiter UI:** whether the swap screen warns a user who picks a lookalike TSLAx. I saw only the token API tags (`verified` vs `unknown`).
- **Stonkpile:**
  - whether its UI flags exact-symbol lookalikes as the README claims (I tested only `/api/verify` on 4 mints)
  - why its TSLAx pool total ($2.23M) differs from the sum of the listed pools (about $2.51M)
  - whether its "no market" verdict for Ondo tokens is correct
- **CoinGecko RWA coverage:**
  - whether `/rwas/{id}?tokens=true` and `/rwas/issuers/{id}` return Solana mints (the doc examples show Ethereum only)
  - whether PreStocks, Remora, Securitize, Tessera and Superstate tokens on Solana are covered
- **`/rwas/{id}/tickers`:** whether it includes Solana DEX pools.
- **Unconfirmed plan tiers:** `/search`, `/onchain/search/pools` and `onchain/tokens/{address}/info` have no plan text on their doc pages. The `/coins/{id}` and `/simple/price` doc pages were not opened.
- **Crypto World's Fair:** results are unknown (Copilot records no winners). Colosseum project pages were cited from Copilot data and not opened.
- **Other related projects:**
  - Tnega Finance: its URL now shows an unrelated product, so its status is unknown.
  - Trador: the page is JS-rendered, so its features are unverified.
  - DEXrabbit token list: returned 403.
- **CoinGecko Builder Kit "rwa-analytics" recipe:** referenced in my idea notes, but not found in the CoinGecko docs index or the coingecko/skills repo.
