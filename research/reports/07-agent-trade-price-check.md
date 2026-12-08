# 07 - Agent trade price check

**Idea:**
Agent trade price check (Track 02 AI Agents): an MCP tool or Solana Agent Kit plugin that compares a swap quote with CoinGecko's market price and blocks trades with a wide gap.

**One-sentence restatement:**
For developers who run autonomous Solana trading agents (Solana Agent Kit, Claude Code or Cursor using MCP), it compares the Jupiter quote the agent is about to execute against CoinGecko's USD price and refuses the swap when the gap is above a threshold, so the agent cannot fill at a bad price because of a thin pool, a bad route or a manipulated quote.
(The user can be named, but it is a developer audience. The end beneficiary is whoever owns the agent's wallet.)

---

## Gate verdict: EXISTS

A competing entry in this same hackathon (Long Tail, AI Agents track) already ships this exact tool as an MCP server.

- **Project:** SquadGuard, https://github.com/mevlanayalcin/squadguard
  - Repo created 2026-12-01T19:10Z. Last push 2026-12-01T19:41Z. 2 commits, 0 stars, MIT license.
  - Live demo: https://squadguard.213-182-213-210.sslip.io (the page loads and shows "max Jupiter deviation 150 bps").
- **What its README says:** it was "built from scratch for the CoinGecko × Superteam Long Tail Hackathon (Dec 1–15, 2026)". The guard is described as "Jupiter Swap v1 Price-Check Guard … compares Jupiter's live Swap v1 quote (`lite-api.jup.ag/swap/v1/quote`) against CoinGecko's market price in bps and enforces `SAFE_TO_PROPOSE` / `ELEVATED_SLIPPAGE` / `BLOCKED_BAD_QUOTE`."
- **What its MCP server exposes** (I read `src/mcp/server.ts` through the GitHub API): a tool named `squadguard_price_check_swap`, with this description: "Solana Agent Kit swap price-check guard: compares a live Jupiter Swap v1 sell quote against CoinGecko market price in bps before an agent signs or proposes a trade."
  - The default `maxDeviationBps` is 150.
  - Logic in `src/lib/solana/jupiter.ts`: a gap above the threshold returns BLOCKED_BAD_QUOTE. A gap above half the threshold returns ELEVATED_SLIPPAGE.

That is the same job, for the same user, in the same track. It is a day-old hackathon repo, not a maintained commercial product. If you discount it for that reason, the verdict drops to PARTIAL, because nothing else I found does Solana + CoinGecko + agent + block together.

Where SquadGuard falls short of your idea (from its source):
- It is a sub-feature of a Squads treasury app, not a standalone guard.
- It only checks sells into USDC.
- The caller must pass in `coingeckoMarketPriceUsd`. The MCP tool does not fetch the CoinGecko price itself.
- It requests its own separate Jupiter quote. It does not inspect the quote or transaction the agent actually executes.
- It returns a verdict but does not wrap or stop Solana Agent Kit's trade action.
- It is not published as a Solana Agent Kit plugin.

**The clearest difference your version could have:** it would intercept the agent's real swap call (wrapping Solana Agent Kit's `trade`) and refuse it, where SquadGuard only gives advice on a separate sell-to-USDC quote. **Would a judge notice this in 10 seconds?** No. Both demos would look like "Jupiter vs CoinGecko → BLOCKED".

---

## Closest existing things

| Name | URL | What it does | What it lacks vs your idea |
|---|---|---|---|
| SquadGuard (Long Tail hackathon entry, created 1 Dec 2026) | https://github.com/mevlanayalcin/squadguard | Squads treasury agent with an MCP tool `squadguard_price_check_swap`: Jupiter Swap v1 quote vs CoinGecko price in bps, verdict SAFE / ELEVATED / BLOCKED_BAD_QUOTE, default 150 bps. Live demo. | Sell→USDC only. Caller must supply the CoinGecko price. Checks its own quote, not the agent's actual trade. Advisory, does not block the SAK trade action. Not a SAK plugin. 2 commits, 0 stars. |
| Pirb swap (Pyth Community Hackathon, posted 13 Mar 2026) | https://dev-forum.pyth.network/t/pyth-playground/573 ; https://github.com/rafszn/pirbswap | Swap UI for humans. Compares DEX (Jupiter) quotes with Pyth price feeds and alerts when the gap is above 0.5% or a custom threshold. | Not for agents (no MCP, no plugin). Uses Pyth, not CoinGecko. Alerts rather than blocks. The repo README is empty, it has 1 star, and the live site showed only a title, so its status is unverified. |
| KyberSwap MCP server | https://docs.kyberswap.com/ai-agent-hub/mcp-server-for-hosted-agents | Agent MCP. Limit orders: blocks >50% below market and warns >10%. Swaps: warns at price impact >1%, blocks >15%. | 18 EVM chains, no Solana. No CoinGecko. The swap check uses price impact, not an external reference. |
| Jupiter Trading MCP (official) | https://developers.jup.ag/docs/ai/trading-mcp.md | Hosted MCP at mcp.jup.ag with 72 tools (swap, price, etc.). Returns unsigned transactions. | The page documents no check of quotes against a market price. |
| Jupiter official agent skill | https://tessl.io/registry/skills/github/jup-ag/agent-skills/integrating-jupiter | Tells agents to read price-impact fields, enforce slippage and max-amount guardrails, and "fail closed" when the Price API is missing a mint. | No reference-price comparison and no deviation threshold. |
| Solana Agent Kit v2 (sendaifun, default branch v2, last push 2026-05-14) | GitHub API, repo sendaifun/solana-agent-kit | `plugin-token` Jupiter trade uses dynamic slippage. `plugin-misc` has CoinGecko price actions. | I inspected `packages/plugin-token/src/jupiter/tools/trade.ts`: no reference-price check before the swap. This gap is what your plugin would fill. |
| sakit (Solana Agent Kit, Python) v19.1.0, 20 Apr 2026 | https://pypi.org/project/sakit/ | `solana_ultra_quote` previews amounts, slippage and price impact before a Jupiter Ultra swap. | Display only. No external price comparison, no block, no CoinGecko. |
| Sentinel SAK plugin v1.0.2 | https://www.pkgstats.com/pkg:@sentinelseed/solana-agent-kit | Validation plugin with THSP gates: amount limits, blocklist, purpose checks, regex for high slippage. | No market or oracle price comparison. |
| Sentinel preflight wrapper | https://huggingface.co/datasets/sentinelseed/alignment-seeds/blob/main/integrations/preflight/wrapper.py | Pre-swap simulation plus token-security checks. Gives advice when slippage is >200 bps or price impact >1%. | Advisory only. No external reference price in the wrapper code. |
| Aegis Lite | https://github.com/georgeonweb3/aegis-lite | Python pre-flight spend guard. Includes a "price deviation" check of `quoted_price_usd` vs caller-supplied `reference_price_usd`, default 10%. | No Solana, no Jupiter, no CoinGecko fetching, no MCP. |
| Routescore MCP | https://raw.githubusercontent.com/routescore/mcp/HEAD/README.md | Read-only pre-sign `check_swap` with a clear/caution/unsupported verdict, based on route quality, slippage band and MEV. | Ethereum and Robinhood Chain only. No comparison with an external market price is described. |
| Kova agent wallet | https://kova-wallet.github.io/kova/tutorials/defi-agent.html | Solana agent policies: spend caps, program allowlist (Jupiter), rate limit, approval gates, maxSlippage. | Slippage is quote vs execution only. Its price provider is used for display, not to gate trades. |
| coin-mcp `compare_prices` | https://glama.ai/mcp/servers/ymylive/coin-mcp/tools/compare_prices | Read-only MCP. Compares CoinGecko `/simple/price` vs CCXT exchanges vs DexScreener and reports spread_bps. | No Jupiter quote, no blocking, no swap execution. |
| Agentvault `preCheck` (PolicyLayer listing) | https://policylayer.com/tools/agentvault/precheck | MCP tool that checks a Pyth feed against an expected price within a tolerance before `executeTrade`. | Chain is not named (it looks like Solana). Uses Pyth, not CoinGecko. Not Jupiter-specific. Identity unverified (grade F). |
| MAXIA Oracle | https://dev.to/alexis_majorel_bd09fc2a69/how-i-aggregate-5-price-sources-into-one-confidence-scored-feed-for-ai-agents-i9i | MCP price feed: median of 5 sources (Pyth, Chainlink, etc.) with a divergence %. | Does not check swap quotes. No CoinGecko. |
| SolGuard MCP / RugCheck AI MCP / SicariusGuard | https://ainexusdaily.vercel.app/article/2026-06-11-solguard-on-chain-token-safety-for-solana-ai-trading-agents ; https://dev.to/mrwizardlyloaf/how-to-stop-your-solana-ai-trading-agent-from-getting-rugged-20ch ; https://dev.to/chronolapse411/how-i-built-a-7-layer-token-safety-oracle-for-ai-agents-on-solana-2p40 | Solana agent pre-trade token-safety checks: honeypot, mint and freeze authority, holders. | Token risk only. None compares quote price with market price. |
| CoinGecko tutorials (SAK build, SAK customize, AI trading bot) | https://www.coingecko.com/learn/build-ai-agent-using-solana-agent-kit ; https://www.coingecko.com/learn/customize-solana-agent-kit ; https://www.coingecko.com/learn/build-ai-crypto-trading-bot | Agent and bot tutorials using CoinGecko data. | None includes a quote-vs-market guard, so the risk of looking like a tutorial copy is low. CoinGecko's AI Agent Hub and Skill pages also mention no trade checks. |

---

## Searches run

**Web searches** (26):
1. Solana Agent Kit plugin swap price check CoinGecko oracle deviation block trade
2. MCP server swap quote sanity check compare oracle price before trade AI agent
3. AI agent trading guardrail price impact check Jupiter quote vs market price Solana
4. github "price deviation" guard swap agent MCP Jupiter CoinGecko
5. "agent-guards" three-ws npm circuit breaker priceImpact simulate
6. Jupiter docs "price feed like Coingecko" quote check
7. CoinGecko learn tutorial AI agent swap Solana Jupiter price check bot
8. "before swapping" agent "compare" quote "CoinGecko" price "slippage" MCP tool refuse trade
9. Jupiter swap warning "worse than market" rate price difference Ultra
10. Phantom swap "price impact" warning high slippage blocks swap market price comparison 2026
11. Colosseum hackathon AI agent trading safety guard Solana swap price oracle check project
12. 0xAxiom agentguard Solana Agent Kit transaction firewall
13. Jupiter "price warning" CoinGecko reference price deviation modal confirm trade
14. "oracle" "deviation" pre-trade check Solana agent npm plugin "Pyth" compare Jupiter quote reject swap
15. Superteam Earn bounty AI agent trading safety swap guard Solana winner 2026
16. "is this swap a good price" Solana check quote fair price tool (plain-user wording)
17. Solana Agent Kit v2 plugin "price impact" OR "max slippage" safety policy trade sendaifun github 2026
18. "fair price" check AI agent swap Solana x402 API pre-trade "market price" deviation verdict
19. elizaOS plugin-solana swap price check CoinGecko Birdeye compare quote
20. "Pyth" price check before Jupiter swap AI agent tutorial "deviation" abort
21. CoinGecko Superteam "Long Tail" hackathon AI agents track
22. superteam earn "Long Tail" CoinGecko hackathon Solana December 2026
23. stop my trading bot from buying at a bad price Solana check Jupiter quote against CoinGecko (plain-user wording)
24. GeckoTerminal OR Birdeye OR DexScreener swap widget price deviation warning oracle compare quote 2026
25. Squads multisig AI agent policy swap oracle price check spending limit 2026
26. CoinGecko "Builder Kit" API templates

**GitHub repository searches** (`gh search repos`, about 33 queries). These found SquadGuard and other Long Tail entries:
- Returned nothing: "jupiter quote coingecko deviation", "swap price deviation guard agent solana", "mcp swap guard solana", "solana agent kit plugin guard", "jupiter oracle price check swap", "trade guard mcp coingecko", "pre-trade check solana agent", "swap sanity check oracle", "swap guard solana", "trade guard agent", "price guard jupiter", "quote validator solana", "mcp jupiter swap", "price check mcp", "oracle guard swap", "quote check solana", "swap safety mcp", "agent trade safety", "solana swap mcp", "coingecko superteam hackathon", "coingecko jupiter agent", "coingecko solana agent kit", "coingecko mcp solana", "jupiter quote guard", "price guard solana".
- Returned results: "solana agent guard", "agent firewall solana", "swap firewall", "pretrade check", "price sanity", "solana-agent-kit plugin", "jupiter coingecko", "swap guard", "trade guard", "slippage guard", "price deviation", "rugguard", "pre-swap", "Long Tail Hackathon coingecko", "quote guard", "swap price check".

**GitHub code searches:**
- "coingecko outAmount deviation" and "coingecko priceImpactPct deviation" returned nothing.
- After that I hit the code-search rate limit, so code search was not exhaustive.

**Pages opened and checked:**
- Jupiter: user docs (risks, spot, FAQ), developer blog, Trading MCP, agent skill.
- Phantom: help pages returned 404.
- CoinGecko: AI Agent Hub, Skills, MCP hackathon 2025 winners, three tutorials.
- Colosseum/RPC Fast Frontier sidetrack winners: Bento is an approval layer, not a price check.
- Not found: any Superteam Earn or Colosseum winner doing quote-vs-market blocking.

---

## CoinGecko endpoints

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /simple/token_price/{id}` (id = asset platform, e.g. `solana`) | CoinGecko aggregated USD price ("global average across all active exchanges") by contract address. Optional market cap, 24h vol, 24h change, `last_updated_at`. Up to 515 addresses per call. | All paid plans incl. Basic (Analyst OK) per the endpoint overview | Current snapshot only | Confirmed in docs. The platform id `solana` is not shown on that page; I saw `"asset_platform_id": "solana"` only on coingecko.com/en/api/solana, so the exact id is partly confirmed. |
| `GET /onchain/simple/networks/{network}/token_price/{addresses}` | GeckoTerminal DEX-derived USD price by token address. Optional reserve, 24h vol, 24h change, market cap, `last_trade_timestamp`. Price comes from the "best pool … based on liquidity and activity". | Paid plans. Up to 100 addresses per call needs Analyst+. | Current only | Confirmed in docs. The network id `solana` appears in the docs only in the sample for the Enterprise-only `/onchain/simple/token_price/multi`. |
| `GET /onchain/networks/{network}/tokens/{address}` | `price_usd`, `total_reserve_in_usd`, volume, FDV and market cap, `last_trade_timestamp`. Top pools with `include=top_pools`. | Paid plans incl. Basic | Current only | Confirmed in docs |
| `GET /onchain/networks/{network}/pools/{pool_address}/trades` | Recent trades with token prices, `volume_in_usd`, `is_anomalous`, tx hash | Paid plans. `trading_period` (1d/7d/30d), `cursor` and `per_page` need Analyst+. | Default: last 300 trades in 24h. Analyst: up to 30 days. | Confirmed in docs |
| `GET /onchain/networks/{network}/pools/{pool_address}/ohlcv/{timeframe}` | Pool OHLCV (second, minute, hour, day aggregates), max 1000 rows, max 6-month range per call | Paid plans. Basic: past 6 months. Analyst+: full range. | Analyst: "September 2021 to present (depending on pool tracking start)" | Confirmed in docs |
| `GET /onchain/networks/{network}/tokens/{token_address}/ohlcv/{timeframe}` | Token-level OHLCV | Analyst+ | Not checked | Plan confirmed in the endpoint overview. History could not be confirmed (I did not open that page). |
| `GET /coins/{id}/contract/{contract_address}/market_chart/range` | Historical price, market cap and volume for a token by contract | Paid plans. Basic is limited to 2 years. Analyst+ gets the full range. Fixed intervals are Enterprise only (auto-granularity otherwise). | 5m data from 9 Feb 2018, hourly from 30 Jan 2018. Auto-granularity: 1 day = 5-minute, 2–90 days = hourly, >90 days = daily. | Confirmed in docs (read on the `/market_chart` page) |
| `GET /onchain/simple/token_price/multi` | Multi-network token prices | Enterprise only, so not available on Analyst | Current only | Confirmed in docs (not usable on your plan) |
| WebSocket | Streams real-time prices, trades, OHLCV | "Requires Basic plan & above" | Live only | Plan confirmed in the endpoint overview. Channel details could not be confirmed. |

**Freshness:** every endpoint page I opened has an empty "Cache / Update Frequency" section, so I could not confirm in the docs how fresh the reference price is. The marketing page https://www.coingecko.com/en/api/solana says DEX pairs are "Refreshed every 2-3 seconds", but that is not docs.

---

## Hardest part

Making the number you compare honest:
- The guard has to check the same quote the agent will execute. SAK v2's `trade` builds its own Jupiter request with dynamic slippage, so the plugin must replace or wrap it.
- The implied price must be computed correctly from `outAmount`, accounting for decimals, swap direction, and fees such as Jupiter Ultra or platform fees, which Jupiter says are included in displayed price impact.
- You need to choose between the aggregated `/simple/token_price` price and the GeckoTerminal onchain price, and reject stale values using `last_updated_at` or `last_trade_timestamp`.
- You need a threshold that does not trigger falsely on volatile long-tail tokens.

Each of these needs hand-checked test cases. The arithmetic is easy to get wrong in the opposite direction (buy vs sell), and SquadGuard's code only handles sells.

## Strongest objection

"This is already in the hackathon. SquadGuard ships `squadguard_price_check_swap` (Jupiter quote vs CoinGecko → BLOCKED_BAD_QUOTE) in this track. And the check is mostly redundant:
- Jupiter's quote already returns price impact, and slippage limits already bound execution.
- For long-tail Solana tokens, CoinGecko's onchain price comes from GeckoTerminal's 'best pool', which is the same Solana liquidity Jupiter routes through. So the 'independent' reference is not independent where it matters, and the guard reduces to a price-impact threshold with extra latency."

---

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 2 | The user exists, and SAK v2's `trade` has no reference-price check (source inspected). But Jupiter quotes already carry price-impact fields, guards built on `priceImpactPct` already exist (KyberSwap 1%/15%, Sentinel 1%), and I found no opened source documenting an agent loss that only a CoinGecko comparison would have stopped. |
| Finishability | 4 | None of the five constraints bite: no waiting time, no approvals, no custody, the data exists (the endpoints above are confirmed in docs), and a working equivalent appeared in SquadGuard's single initial commit (`src/lib/solana/jupiter.ts`, 125 lines). Hand-verifying buy/sell price math is the only real cost. |
| CoinGecko data at work | 3 | CoinGecko supplies the reference price behind every allow/block decision, but it is one number per check (`/simple/token_price` or onchain token price). Without extra endpoints it would read as thin to judges. |
| Differentiation | 1 | SquadGuard (https://github.com/mevlanayalcin/squadguard), in the same hackathon and track, already has an MCP tool doing Jupiter-vs-CoinGecko blocking. Pirb swap did the Pyth version for humans in March 2026. |
| Solana integration | 2 | The core reads a Jupiter HTTP quote, which is off-chain. Solana use is limited to optionally signing the swap through SAK. There is no program, and the check itself does not touch onchain state. |
| Demo story | 3 | "Agent tries to swap into a thin pool → guard refuses with a bps gap" is easy to show in 3 minutes using quote-only calls (no funds needed). But it is the same story SquadGuard's Loom demo can tell. |
| Attention | 2 | A "BLOCKED" screenshot is mildly shareable. I found no evidence of demand, such as viral incident posts I could open (two incident articles I tried both returned 404). |

---

## What I could not verify

- **Jupiter's older CoinGecko "Price Warning":** search snippets say an older Jupiter guide compared quotes to a CoinGecko reference price and showed a confirmation modal. Every page I tried returned 404 (docs.jup.ag/guides/jupiter-swap/price-impact-slippage-price-warning and its mirror, plus station/betastation pages). The same goes for a current Jupiter UI "price difference vs market rate" line. Unverified and not counted. If it is real, Jupiter itself once did this check for humans using CoinGecko.
- **Pages that would not load:** @three-ws/agent-guards (403 on socket.dev; a search snippet says it rejects trades above 10% price impact), @getplexa/mcp (403), @agent-shield/plugin-solana-agent-kit (500), github.com/0xAxiom/agentguard (404 on fetch, though search lists it as a SAK transaction firewall), Phantom price-impact help article (404). None counted.
- **SquadGuard's runtime behaviour:** I read its README and source. I did not run it, and I cannot confirm its MCP server works or that it will be submitted.
- **Pirb swap's current status:** the repo README is empty and the live site returned only a title.
- **CoinGecko docs gaps:**
  - Update and cache frequency for the price endpoints (the sections are empty in the docs).
  - The exact `solana` platform id on the `/simple/token_price` page.
  - How many long-tail Solana mints have an aggregated `/simple/token_price` value, as opposed to only a GeckoTerminal onchain price.
- **Other Long Tail entries:** I could not find the hackathon's listing or submissions page, so other entries with the same idea may exist beyond SquadGuard.
- **Big-tool features:** I could not confirm whether Birdeye, DexScreener, GeckoTerminal, Solscan, Step Finance or Squads have a quote-vs-market check. Searches returned nothing specific for them.
