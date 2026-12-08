WEB SEARCH FAILED after 12 successful searches

# 19 recheck: Treasury Look-Through (prior-art search)

**Idea:** Treasury Look-Through (Track 04 Trading & Financial Markets). For traders of tokenized crypto-treasury stocks on Solana, such as tokenized Strategy shares, it shows how much BTC (or other crypto) each token represents. It also shows a 24/7 premium to holdings, computed from the Solana token price, including weekends when the stock market is shut and bitcoin keeps moving.

**Web search status:** The test search ("CoinGecko API Solana") worked. 12 web searches succeeded, including the test. Search 13 and search 14 both failed with "this session's web search budget is used up (limit: 200 WebSearch calls shared by every agent in this session)". I stopped there, as instructed. I opened 6 pages with WebFetch before the failure. I fetched nothing after it.

**Coverage is incomplete.** These required parts were NOT searched before search failed:
- the built-in tools: Jupiter, Birdeye, DexScreener, GeckoTerminal, CoinGecko site, Phantom, Solscan, Step, RugCheck, Squads
- CoinGecko tutorials and Builder Kit
- Superteam Earn
- entries in this same hackathon on X and GitHub

Read the verdict with that in mind.

## Gate verdict: PARTIAL (provisional, because the search was cut short)

The parts that exist already:
- **Stock-price mNAV trackers.** They show BTC per share and premium to holdings for Strategy and other treasury companies.
- **A tokenized-stock premium terminal on Solana (PreNAV).** It compares DEX price with the issuer's NAV mark, but only for pre-IPO tokens.

I opened nothing that prices the premium to crypto holdings off the Solana token's own 24/7 price.

- **The clearest difference:** the premium and BTC-per-token figure would use the Solana token price, so they keep moving on weekends and outside Nasdaq hours. Existing trackers use the exchange share price, which freezes at Friday's close.
- **Would a user notice in 10 seconds?** Only when Nasdaq is closed: evenings, weekends and holidays, if bitcoin has moved. During regular market hours your number would read almost the same as the mNAV that existing trackers already show. So a judge watching a weekday demo would not see the difference unless you point it out.
- **This verdict could become EXISTS.** I never checked the Stocklana hackathon: a Solana Foundation hackathon for tokenized stocks, September 2026, 604 submissions. I opened only one of its projects. I also never checked the built-in tools listed above or this hackathon's own entries. A matching product could be in any of these.

## Closest existing things

Only pages I opened in this session are listed.

| Name | URL | What it does | What it lacks vs this idea |
|---|---|---|---|
| BTC Treasury Dashboard (bjunjo) | https://github.com/bjunjo/btc-treasury-dashboard | Open-source (MIT) personal dashboard for 7 BTC treasury companies, including Strategy (MSTR), Metaplanet and Nakamoto. Shows live mNAV (enterprise value / BTC treasury value), BTC per share in sats, market cap, debt coverage and a risk label. Sources include strategy.com, SEC EDGAR, StrategyTracker, Yahoo Finance (stock prices), CoinGecko and exchanges. The README lists a live URL, which I did not open. Last commit date not shown (59 commits). Free. | Uses exchange stock prices (Yahoo Finance), not a Solana token price. No tokenized stocks and no Solana. The README does not say how weekends or market-closed periods are handled. It is a personal tool, not aimed at token traders. |
| Premium Watch (manuel-palacio) | https://github.com/manuel-palacio/premium-watch | Dashboard tracking mNAV (basic, diluted, EV), coins per share and coin yield for crypto-treasury companies (seeded with MSTR, Metaplanet, Upexi, DFDV; BTC/SOL/ETH treasuries). Sends email alerts when the premium crosses thresholds or falls below 1. Uses CoinGecko for crypto spot prices and EODHD/Yahoo for stock prices. The repo is public, but the app is private (owner sign-in only) and has no deployed URL. Last commit date not shown. | Not usable by anyone else (private). Snapshots run Monday to Friday at exchange close, so nothing on weekends. No tokenized stocks, no Solana token prices. |
| PreNAV (Stocklana 2026 entry) | https://github.com/sharonbasovich/prenav-stocklana | "NAV-premium terminal for tokenized pre-IPO stocks (PreStocks) on Solana". Compares each token's DEX price with the issuer's NAV mark price and shows the premium or discount. Also has 5-minute premium history, a wallet portfolio view with dollar premium exposure, and a Token-2022 safety sheet. Uses PreStocks, Jupiter, DexScreener, Solana RPC and optionally Pyth. Has a live demo, which I did not open; the README says it may use a snapshot. 3 commits, date not shown. Free, read-only. | Covers pre-IPO tokens (OpenAI, Anthropic, SpaceX and others) only. No MSTR or other treasury companies. Its premium is against the issuer's mark price, not against crypto held per share. No CoinGecko. Hackathon project, maintenance unknown. **Closest in shape (Solana token price vs a reference value, 24/7), but a different reference value and different tokens.** |
| Backpack tokenized Strategy ($MSTR) page | https://learn.backpack.exchange/blog/tokenized-strategy-mstr | Issuer explainer dated 28 July 2026. Backpack Securities' $MSTR token on Solana is redeemable 1:1 for a real MSTR share and "tradable 24/7". Gives Strategy's total holdings (843,775 BTC as of 26 July 2026). | No BTC per token, no mNAV, no premium to holdings, no weekend pricing explanation. Confirms the target token exists and trades 24/7. |
| MASTRtrade | https://mastrtrade.com/ | Multi-chain trading terminal (20+ chains): crypto, tokenized stocks, ETFs and metals. Has a market map, token scanner, liquidation map and PnL tracker. Markets and trading are free; research tools are gated by trading volume, a token holding or a Pro plan. No update date shown (footer "© 2026 MASTR Labs"). | The page mentions no mNAV, BTC per share or token, premium to holdings, or weekend premium. No Solana MSTR issuers are named. |
| Lookthrough (oscarosk) | https://github.com/oscarosk/lookthrough | Portfolio "look-through" for crypto and tokenised RWAs, built for the Build with CMC API Hackathon (RWA track). Shows what tokens represent, which issuers and chains you depend on, and exit liquidity. Built on the CoinMarketCap API. Live demo listed (not opened). Data snapshot dated 28 Sept 2026. | Not about treasury companies. No MSTR, no BTC per token, no premium. It says stocks have no reference price, so it cannot compare a token with the share price. Uses CoinMarketCap, not CoinGecko. **Name overlap only ("look-through")**, which a judge may notice. |

## Same-hackathon entries found

**Not searched.** Web search failed before I reached these queries, so the result is unknown, not "none found". None of these planned queries were run:
- X: "Long Tail hackathon" mNAV / tokenized MSTR, since 1 Dec 2026. Not run.
- X: "CoinGecko hackathon" treasury premium, since 1 Dec 2026. Not run.
- X: "#LongTail" MSTR OR mNAV OR "treasury", since 1 Dec 2026. Not run.
- GitHub: "Long Tail hackathon" / "CoinGecko hackathon" + mNAV / treasury / tokenized stock, repos created since 1 Dec 2026. Not run.

I did not check whether X can be searched at all in this session.

## Searches run

| # | Query | Status | What it returned |
|---|---|---|---|
| 1 | `CoinGecko API Solana` (test) | OK | CoinGecko Solana API page, docs changelog (SOL currency support), SendAI CoinGecko skill pages, Solana Foundation news (17 Nov 2026) on its CoinGecko stake. |
| 2 | `MSTRx tokenized Strategy Solana premium to bitcoin holdings mNAV weekend` | OK | Solana Compass pages for several tokenized MSTR mints, RWA.xyz pages (MSTR.d, MSTRs), Crypto Briefing coverage of the $MSTR launch on Solana via Sunrise, Backpack blog, KuCoin mNAV explainer. **No product computing a weekend or 24/7 premium to holdings.** |
| 3 | `live mNAV tracker Strategy MSTR premium to NAV bitcoin per share` | OK | The Block "Strategy MSTR premium/discount to NAV" data page, articles on Strategy's mNAV dropping below 1 (The Block 26 Jun 2026, Yahoo, DL News), Bybit/KuCoin explainers. The summary mentions Saylor Tracker. All are stock-price based. |
| 4 | `tokenized stocks weekend price premium discount dashboard xStocks vs underlying tracker` | OK | Studies and blogs on tokenized stock vs underlying prices: Bank of Finland conference deck (Cong, Rabetti et al.), Goldsky 2026 tokenization report, CoinMarketCap research, 4Pillars, DefiLlama "bStocks After Hours", Finance Magnates, OneBullEx explainers, DEXTools xStocks tutorial. **All compare token vs share price, not vs crypto holdings.** |
| 5 | `"Strategy" MSTR token Solana Sunrise 24/7 trading weekend bitcoin per token` | OK | $MSTR-on-Solana launch coverage (Crypto Briefing, Crypto Times 28 Jul 2026, Solana Compass, Backpack, coinfomania in several languages). No BTC-per-token figure or tool. |
| 6 | `"24/7 mNAV" OR "weekend mNAV" tokenized MSTR` | OK | No source uses either term. RWA.xyz pages for many tokenized MSTR variants (MSTRs, aMSTR, MSTRsw, MSTRr, wtMSTR, MSTR.d), PrimeXBT news (tokenized MSTR/STRC at $491M), BitMEX mNAV guide, Phemex. |
| 7 | `github mNAV calculator digital asset treasury company tokenized stock Solana` | OK | Delphi Digital DAT dashboard, Blockworks mNAV analytics pages (incl. Solana treasury companies), The Block Solana treasury tracker, Cornerstone Research DAT paper, explainers. No GitHub results. |
| 8 | `mNAV bitcoin treasury tracker xStocks tokenized` (github.com only) | OK | bjunjo/btc-treasury-dashboard, bobbyfarrell20/btc-treasury-dashboard, othsueh/datco-dashboard, phummy1337/crypto-treasury-dashboard, BTCTreasuryDesk site repo, chfranc/bitcoin-tickers, htom78/btc-macro-system, oscarosk/lookthrough, manuel-palacio/premium-watch, a Ricosworks1 release mentioning mnav.com. **None mention tokenized stocks on Solana**, judging from titles and snippets. I opened 3 of them. |
| 9 | `Colosseum hackathon tokenized stocks xStocks treasury company premium project` | OK | No Colosseum results. Returned xStocks Hackathon at EthCC 2026 (Kraken blog, Luma, crypto.news, Cryptohopper). The summary names winners xPrime, Stretch by Spreads and xStream; I did not open these. |
| 10 | `CoinGecko public treasury API mNAV Strategy holdings endpoint` | OK | CoinGecko docs for public-treasury endpoints (companies/public_treasury, entity, entity holding chart, transaction history), coingecko.com/en/api/treasuries. **No mNAV field mentioned.** No tutorial matching this idea surfaced. |
| 11 | `tokenized MSTR premium discount to NAV bitcoin holdings Solana tracker site` (extended mode) | OK | sharonbasovich/prenav-stocklana, CoinMarketCap MSTRx page, The Block Strategy premium/discount chart, RWA.xyz MSTRx and MSTRon pages, CoinDesk 2024, CryptoRank, mastrtrade.com. The search summary said it found no tracker comparing tokenized MSTR price with BTC holdings. |
| 12 | `Stocklana 2026 hackathon tokenized stocks Solana submissions treasury mNAV` | OK | Coverage of Stocklana: a Solana Foundation tokenized-stocks hackathon on hackathons.solana.com, about 11 to 18 Sept 2026, 604 submissions, about $121 to 126K prizes. No winners list. No treasury or mNAV projects mentioned. |
| 13 | `Jupiter OR Birdeye OR GeckoTerminal tokenized stock page premium vs underlying price xStocks feature` | **FAILED** | "web search budget is used up" |
| 14 | `how much bitcoin is one MSTR share worth right now weekend price` | **FAILED** | "web search budget is used up" |

Pages opened with WebFetch (6):
- mastrtrade.com
- github.com/sharonbasovich/prenav-stocklana
- github.com/oscarosk/lookthrough
- learn.backpack.exchange/blog/tokenized-strategy-mstr
- github.com/bjunjo/btc-treasury-dashboard
- github.com/manuel-palacio/premium-watch

Required parts covered vs missed:

| Required part | Status |
|---|---|
| Live products | Partly covered (searches 3, 11) |
| GitHub | Covered (search 8) |
| Past hackathons | Partly covered (Colosseum returned nothing; Stocklana and the xStocks hackathon surfaced; Superteam Earn not searched) |
| Built-in tools (Jupiter, Birdeye, DexScreener, GeckoTerminal, CoinGecko site, Phantom, Solscan, Step, RugCheck, Squads) | **Not covered** |
| Studies and blogs | Covered (search 4) |
| CoinGecko tutorials and Builder Kit | **Not covered** (search 10 only hit API reference docs) |
| Same-hackathon entries | **Not covered** |

## What you could not verify

- **Strategy's own site (strategy.com).** It appears as a data source in bjunjo's README. Not opened, so I don't know whether it shows live mNAV or BTC per share, or how it behaves on weekends. Unverified.
- **The Block's "Strategy (MSTR) Premium/Discount to NAV" data page.** It appeared in searches 3 and 11. The search summary said it showed 0.683 as of 29 Nov 2026 with data from CoinGecko. Not opened. It is stock-price based according to the summary only. Unverified.
- **Saylor Tracker, StrategyTracker, mnav.com, Blockworks mNAV pages, Delphi DAT dashboard.** These are named in search results or summaries as mNAV trackers. None opened. Whether any of them use a tokenized-stock or weekend price: unverified.
- **Stocklana 2026 winners and its 604 submissions.** This is the most likely place for a matching project (tokenized stocks on Solana, September 2026). I found only PreNAV, and no winners list. Unverified.
- **xStocks Hackathon (EthCC 2026) winners.** xPrime, Stretch and xStream are named in a search summary only. Not opened. Unverified.
- **Built-in features** in Jupiter, Birdeye, DexScreener, GeckoTerminal, the CoinGecko site, Phantom, Solscan, Step Finance, RugCheck and Squads: whether any shows BTC per token or premium to holdings for MSTRx or $MSTR. Search failed. Unverified.
- **CoinGecko tutorials and Builder Kit:** whether a tutorial already builds an mNAV or treasury premium tracker on the public-treasury endpoints. Not searched. Unverified.
- **Entries in this hackathon on X and GitHub since 1 Dec 2026:** not searched. Unknown.
- **Whether MSTRx (xStocks) actually trades on weekends.** One search summary said only 10 of 141 xStocks tickers are enabled for weekend trading, and it did not say whether MSTRx is one of them. Source not opened. Unverified. The Backpack $MSTR token is described as "tradable 24/7" on its opened issuer page.
- **Last-update dates** for all the GitHub repos above: the pages I fetched did not show commit dates.
