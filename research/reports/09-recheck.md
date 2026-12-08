WEB SEARCH FAILED after 19 successful searches

# Prior-art recheck: LP Exit Ledger

**Idea:** LP Exit Ledger (Track 01 Analytics, Data & Media). This is a daily autopsy of every drained PumpSwap and Meteora DAMM v2 pool. It shows who removed the liquidity, whether that wallet is the token's developer, where the removed funds went and how much buyers had put in. It is for memecoin researchers and crypto journalists who cover Solana rugs.

**Web search status:** The test search ("CoinGecko API Solana") worked. 19 web searches succeeded in total, including the test. Search 20 failed with "this session's web search budget is used up (limit: 200 WebSearch calls shared by every agent in this session)". I stopped the run at that point, as instructed. I opened only one page (WebFetch) before the failure. Step 2 (open every match and record its details) is therefore mostly not done. Read everything below as incomplete.

**Gate verdict: NONE FOUND (provisional, from an incomplete run)**

Under the rules, a match counts only if I opened it, and I opened just one page. That page is a CoinGecko API endpoint, not a product that does this job. So no verified live product does this job for this user. This verdict comes from a search that was cut short. It is not evidence that nothing exists. Several unopened search results looked close (see "What you could not verify"). Two checks that matter most were not completed: whether CoinGecko has a tutorial for this endpoint, and whether other entries in this hackathon do the same thing.

The one verified finding raises the duplicate risk. CoinGecko's `liquidity_events` endpoint supports exactly two DEXes, PumpSwap and Meteora DAMM v2. Those are the same two DEXes this idea names. The idea matches that single new endpoint one-to-one. It is therefore an obvious "showcase the new endpoint" entry, which other Long Tail entrants or a CoinGecko tutorial may already cover. I could not check either before search failed.

---

## Closest existing things (opened in this session)

| Name | URL | What it does | What it lacks vs. this idea |
|---|---|---|---|
| CoinGecko API: Liquidity Events by Pool Address | https://docs.coingecko.com/reference/pool-liquidity-events-contract-address | `GET /onchain/networks/{network}/pools/{pool_address}/liquidity_events`. Returns add and remove events for one pool. Fields include `tx_from_address` (sender), `tx_hash`, block number and timestamp, `kind`, base and quote token amounts, USD prices at the event, and `volume_in_usd`. Can filter by `kind=remove` and minimum USD. Supports only Solana PumpSwap and Meteora DAMM v2; other DEXes return 400. "Event history is available from May 2026 onwards." Requires the Analyst plan or higher (paid). | It is raw data for a single pool and is not a product. It does not find drained pools across the market, run a daily report, check whether the remover is the developer, trace where the removed funds went, total how much buyers put in, or present a narrative for journalists. |

No other page was opened, so no other row qualifies.

## Same-hackathon entries found

None found, and the check is incomplete.

| Query | Where | Result |
|---|---|---|
| `"Long Tail" hackathon CoinGecko Superteam Earn` | general web | Nothing about a "Long Tail" hackathon. Returned the CoinGecko MCP Hackathon (2025) and unrelated Superteam Earn listings. The search did not even return the Long Tail listing itself, which suggests the index has little or nothing from December 2026. |
| `CoinGecko hackathon Solana rug liquidity github December 2026` | general web | No December 2026 CoinGecko hackathon content. Returned CoinGecko Learn rug-pull and honeypot-checker articles, academic papers, and an older Solana hackathon entry ("Candl", fraud-pattern warnings; not opened). |
| `#LongTail CoinGecko hackathon rug pull` | general web | Only generic rug-pull explainers. Nothing about #LongTail. |
| `"Long Tail" CoinGecko hackathon rug liquidity Solana` | restricted to x.com / twitter.com | Unrelated X posts, including a 2023 Solana trading guide and a Token Relations Breakpoint post. No hackathon posts. A real X search was not possible: there is no date filter, and the 1 Dec 2026 onward limit could not be applied. **X could not be searched properly.** |
| `CoinGecko hackathon Solana rug LP removal` | restricted to github.com | No repo tied to a CoinGecko or Long Tail hackathon. It did return several Solana rug-forensics repos from other hackathons (listed under "What you could not verify"). Repo dates could not be checked. |

Not run because search failed: GitHub queries for "Long Tail hackathon" and "#LongTail" combined with liquidity or rug keywords, and any date-limited query.

## Searches run (all 19 successful, in order)

1. `CoinGecko API Solana` (test): CoinGecko Solana API page, docs changelog, and a Solana Foundation news post about backing CoinGecko (17 Nov 2026).
2. `Solana rug pull tracker who removed liquidity dev wallet PumpSwap`: no dedicated tracker. Returned arXiv papers (2504.07132 SolRPDS; 2603.24625 SolRugDetector), Solidus Labs 2025 Rug Pull Report, RugCheck write-up on mirror.xyz, and DEXTools guides. Snippets say graduated Pump.fun tokens have their LP burned on PumpSwap.
3. `Meteora DAMM v2 liquidity removed rug pull monitor`: no monitor found. Returned Meteora docs, a Meteora dev Telegram note (DAMM v2 removed the EvtRemoveLiquidity and related events), DefiLlama, and a Solana Compass liquidity-lock tool page.
4. `daily list of rugged Solana memecoins liquidity pulled report`: no daily list found. Returned Solidus Labs, The Defiant, Benzinga, Forklog coverage of the "98% of pump.fun tokens" report, and the arXiv papers.
5. `github pumpswap remove liquidity monitor rug detector`: no matching repo. Returned Smithii "how to remove liquidity" guides, the Pump.fun help center, a DEV post by dextools, a Base-chain MCP "liquidity_pulls" tool (glama.ai), and Mobula docs.
6. `Dune dashboard Solana rug pulls liquidity removal creator wallet`: no Dune dashboard surfaced. Returned the same papers, Seoul Data Labs substack, and Forklog.
7. `RugCheck LP removed alert creator pulled liquidity Solana feature`: no evidence of a RugCheck "LP removed" or post-rug feature. Returned a Solana Compass RugCheck profile (lock status, score) and CoinGecko Learn rug-pull articles.
8. `how did this token die where did the rug money go Solana tool trace dev funds` (plain-user wording): MetaSleuth / BlockSec case study (SHAR pump and dump fund trace), Bubblemaps' LIBRA investigation blog, CertiK, and news on individual rugs. These are one-off manual investigations, not a recurring product.
9. `Colosseum hackathon rug pull forensics Solana winner liquidity removal`: Helius "[REDACTED] Hackathon" winners post (1st place: "Exit Liquidity Machines"; bounty on serial Pump.fun deployers via Arkham Intel), Solana Radar winners, and a Bags hackathon winner accused of a rug.
10. `CoinGecko API tutorial detect rug pull liquidity drop Solana pools`: CoinGecko Learn "build a honeypot checker" tutorial, CoinGecko rug-pull guides (GT Score / liquidity lock), a Coinpaprika "detect liquidity drains" guide, and a DEV post on detecting Solana rugs programmatically. No CoinGecko tutorial for liquidity-removal autopsies surfaced, but this query did not name the `liquidity_events` endpoint.
11. `"Long Tail" hackathon CoinGecko Superteam Earn`: see the same-hackathon table.
12. `CoinGecko hackathon Solana rug liquidity github December 2026`: see the same-hackathon table.
13. `#LongTail CoinGecko hackathon rug pull`: see the same-hackathon table.
14. `"Long Tail" CoinGecko hackathon rug liquidity Solana` (x.com / twitter.com only): see the same-hackathon table.
15. `CoinGecko hackathon Solana rug LP removal` (github.com only): see the same-hackathon table and the list below.
16. `Helius REDACTED hackathon Exit-Liquidity-Machines rug pull`: confirms in snippets that "Exit Liquidity Machines" won 1st at the Helius [REDACTED] hackathon (April, research and forensics bounties). Also a Pine Analytics substack titled "Exit Liquidity Machines: Dissecting Pump.fun Farming". It is not established that the two are the same entry.
17. `memecoin "rug autopsy" OR "post-mortem" Solana token dashboard`: nothing named "rug autopsy" or post-mortem. Returned the "solwatch" Rust crate (pre-trade risk scanner with dashboard), arXiv 2507.01963 and 2512.11850, and Elliptic's rug detection blog.
18. `Birdeye OR DexScreener OR Solscan "remove liquidity" event history pool Solana who removed`: CoinGecko liquidity_events docs (opened, see table), a Solscan knowledge-base case study on tracking PumpSwap and Meteora liquidity events with its instruction filter, Allium liquidity-events docs, and Bitquery DEXrabbit pool pages (24h add and remove totals). Nothing from Birdeye or DexScreener.
19. `Bubblemaps rug pull dev wallet funds flow Solana liquidity pulled investigation tool 2026`: Bubblemaps' 2026 platform relaunch press (pre-trade rug screening, Bubblemaps score), news on Bubblemaps' Solana investigations (SIAS / @beaverd, Cupsey, AVA AI, Rugproof), and The Block (Feb 2026).
20. *(failed: budget used up)* `CoinGecko liquidity events endpoint PumpSwap Meteora DAMM v2 tutorial rug`

## What you could not verify

These came only from search results. I did not open them, so per the rules they are **unverified and not counted** in the verdict. Names and repo slugs are as returned by the search engine.

- **solami-rugwatch** (GitHub `cllaiagent/solami-rugwatch`). The search snippet calls it "Sub-Second Solana DEX Liquidity Drain & Rugpull Detection Sentinel on Solana Mainnet". It reportedly targets Raydium and Meteora and is described as a Solana Global Hackathon / Crypto World's Fair (Superteam Earn) entry. **This is the closest-sounding candidate for drain detection.** Unknown: whether it covers PumpSwap or DAMM v2, attributes the remover, traces funds, or is live.
- **RugHawk** (GitHub `bobvasic/rughawk`). Snippet: "Solana forensic intelligence: reads the launch block, names the operator and times the dev dump to the second. Colosseum Crypto World's Fair entry." This is close on the "is it the developer / how did it die" angle. Unknown: whether it handles LP removal or fund destinations, or publishes a daily feed.
- **RUGTRAAK registry** (GitHub `Aaronwwwv/rugtraak-registry`). Snippet: tracks developer and bundle wallets and logs tokens that died soon after. Unknown: scope, liveness, and LP-removal coverage.
- **rug-farm-registry** (GitHub `yourmememachine/rug-farm-registry`). Snippet: an "Open rug-farm / serial-rugger registry + API for Solana meme coins" that notes LP removal is often inferred, not proven, because DexScreener lacks dev-wallet and LP-removal evidence.
- **Helius [REDACTED] Hackathon, 1st place "Exit Liquidity Machines"**, and the Pine Analytics substack of the same name. This is research on serial Pump.fun deployers. Not opened, so whether it is an ongoing product or a one-off report is unverified.
- **Solscan instruction-filter case study** (kb.solscan.io). A how-to for manually finding PumpSwap and Meteora liquidity events. It may show that journalists can already do this by hand. Not opened.
- **CoinGecko tutorial or Builder Kit coverage of `liquidity_events`.** Not checked; the targeted search was the one that failed. **This is the biggest open risk**, because the endpoint covers exactly this idea's two DEXes.
- **Same-hackathon entries on X and GitHub from 1 Dec 2026 onward.** Not checked properly. X date-limited search was not possible, and the GitHub queries for "Long Tail hackathon" / "#LongTail" were not run.
- **Bubblemaps, MetaSleuth, Birdeye, DexScreener, GeckoTerminal, Jupiter, Phantom, Step Finance, Squads.** No page opened. Search snippets showed nothing that does a recurring per-pool drain autopsy, but no page was opened to confirm it.
- **Academic datasets (SolRPDS, arXiv 2504.07132; SolRugDetector, arXiv 2603.24625).** These are research datasets and a detection tool, not a daily published feed, according to snippets only. Not opened.
