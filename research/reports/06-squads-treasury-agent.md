# Squads treasury agent: prior-art and feasibility research

Researched 2 December 2026.

## Idea
Squads treasury agent (Track 02 AI Agents): monitors a Squads multisig treasury, flags runway or concentration limit breaches, and drafts a rebalance proposal.

## One-sentence restatement
For the signers of a small Solana team or DAO that keeps its treasury in a Squads multisig (usually its own token plus SOL and stablecoins), it values the vault with CoinGecko prices, flags when months of runway or any one asset's share of the treasury crosses limits the team has set, and drafts a Squads rebalance proposal, so they can reduce risk before a price drop forces spending cuts.

The user can be named, but it is a small group and nothing I opened shows demand. The two prototypes that target this exact user (Wardex, TreasuryOS) show no users. Wardex's pitch proposes a $300 to $500 monthly retainer but gives no traction (Colosseum Copilot pitch summary).

## Gate verdict: PARTIAL

I found no live, maintained product that does this whole job for Squads users. Every part of it has already been built in 2026 hackathon prototypes or public repos, and two of them come very close:

- **A Squads-native agent that drafts rebalance proposals already exists.** `jesseinvent/ai-treasury-agent` was pushed 25 Nov 2026. It runs a Claude agent on a Squads v4 vault, measures portfolio weights against targets, and turns large rebalances into Squads proposals wrapping a Jupiter swap. It has no runway logic and no CoinGecko data.
- **A treasury agent that does runway plus concentration plus a drafted rebalance proposal already exists.** Wardex was a Colosseum Frontier 2026 entry with no award. It covers Realms (SPL Governance) treasuries only, not Squads, and uses GoldRush and DefiLlama data, not CoinGecko.

**Single clearest difference:** your version would combine all three on a Squads vault: a runway figure in months (from the vault's own outflows), per-asset concentration limits priced by CoinGecko, and a real Squads proposal when a limit is breached.

**Would a user notice it in 10 seconds?** Only partly. A "Runway: 7 months" figure and a red "SOL 68% > 50% cap" banner on a pasted Squads address are visible at a glance. But "Squads instead of Realms" and "runway added to a rebalancer" are not visible differences. A judge who has seen Wardex, TreasuryOS or the many 2026 "AI treasury agent" entries will see the same AI-drafts-a-proposal flow.

## Closest existing things

| Name | URL | What it does | What it lacks compared with this idea |
|---|---|---|---|
| AI Treasury Agent (public GitHub repo) | https://github.com/jesseinvent/ai-treasury-agent | Created and pushed 25 Nov 2026 (GitHub API), 0 stars, no live URL. Funds sit in a **Squads v4 vault**. A Claude agent (Vercel cron every 30 minutes) reads the portfolio, computes weights, and rebalances toward a target such as `USDC:50,SOL:50` when drift exceeds a threshold. Small trades go through a Squads spending limit. Larger ones become **Squads proposals wrapping a Jupiter swap** that a human approves in a Next.js and Wallet Adapter dashboard. | No runway or burn rate, and no limit-breach alerting: it is a rebalancing and trading agent, not a monitor. Prices come from Pyth with a Jupiter fallback, not CoinGecko. It is self-hosted code, not a product. It is mainnet only. |
| Wardex (Colosseum Frontier 2026, no award) | https://github.com/jalaalrd/wardex ; https://usewardex.xyz ; https://colosseum.com/projects/explore/wardex | The site loads and describes a demo plus a devnet simulation. It is an "AI DAO treasury intelligence agent" for Solana. It reads Realms treasuries (Jito, Marinade, Jupiter, Raydium), scores risk from **native-token concentration**, runs three bear scenarios, shows **Estimated Runway**, and has **Claude Haiku draft Realms-ready proposals**. Its example policy: rebalance 20% into stablecoins if native concentration exceeds 70%. MIT license. | Not Squads: the README lists Squads delegation as a "Phase 2" plan, though the site's comparison table claims "Live Realms + Squads integration" with no detail. Data comes from GoldRush and DefiLlama, not CoinGecko. "Execution" is a devnet Memo transaction, not a real proposal. No alerting was confirmed. |
| TreasuryOS (Colosseum Frontier 2026, no award) | https://treasury-os-black.vercel.app ; https://github.com/Nogcrypto/treasury_os ; https://colosseum.com/projects/explore/treasury-os | The landing page is live (Portuguese). It shows a runway calculator, "Multi-sig treasury (N-de-M)" and a Claude "CFO Autônomo". Per Copilot repo and demo summaries, it has a dashboard with **runway**, **protocol concentration caps**, a 0–100 compliance score, an AI copilot with `propose_allocation` and `simulate_scenario` tools, and an "intents" pipeline that needs multisig signing through Phantom. | Devnet only. Squads is not named anywhere I saw. It is built around allocating stablecoins to yield (Kamino, mock RWA), not monitoring an existing vault's token mix. The price source is not stated; it does not appear to use CoinGecko. |
| Squad Treasury (Colosseum Frontier 2026, no award) | https://github.com/zerosky1221/zerion-ai ; https://colosseum.com/projects/explore/squad-treasury | A Telegram bot bound to a **Squads vault address**. It runs signal triggers on price drops and **portfolio drawdown**, plus DCA cron jobs that **generate proposals**. Members vote in chat, then it executes swaps through the Zerion CLI. | No runway and no concentration limits. Data comes from Zerion, not CoinGecko. Copilot's pitch summary says it is unclear how signing authority is held. |
| Policy-Bounded Autonomous Treasury Guardian (Frontier 2026, no award) | https://colosseum.com/projects/explore/policy-bounded-autonomous-treasury-guardian (Copilot record) | **Concentration limits** in a JSON policy trigger rebalancing swaps, with a kill switch and audit log (Copilot pitch summary). | Demonstrated on an EVM (Polygon) wallet through Zerion. No Squads and no runway. |
| Squads app and Altitude (first party) | https://docs.squads.so/main/navigating-your-squad/dashboard ; https://docs.squads.so/main/navigating-your-squad/treasury ; https://squads.xyz/blog/intelligence-in-motion-agentic-finance-at-altitude | The dashboard shows cumulative balances and "Treasury Performance: Track historical data on your Squad's asset performance". It also has spending limits and Jupiter swaps. The Altitude post (listed as 12 Dec 2025 on the blog index) describes agentic bill pay and "automated swaps and FX transfers" to rebalance sub-accounts "based on thresholds and upcoming obligations", **in future tense ("will enable")**. | The docs do not mention runway, concentration limits, alerts or AI-drafted proposals. The risk: Squads has publicly signalled threshold-based agentic rebalancing for its business product. |
| Range (Squads monitoring) | https://docs.range.org/alerting/catalogue/multisig-governance ; https://range.org/blog/monitor-your-safe-squads-and-realms-multisig-treasuries-in-range | Live. It has Squads V3/V4 alert rules: large vault transfer above a USD threshold, member changes, risky member proposals and a timelock monitor. It also imports Squads accounts into an accounting ledger. The Connect plan is free (post dated 25 Aug 2026). | Security and compliance only. There are no rules for balance, concentration, runway or price, and no proposals. |
| ClawHub "multi-sig-treasury" skill | https://clawhub.ai/samledger67-dotcom/multi-sig-treasury | v1.0.1, 11 May 2026, MIT-0. Treasury health dashboard with **runway tiers** (healthy above 18 months, critical below 6), a stablecoin ratio, an "ETH > 25%" concentration flag and proposal templates. | Gnosis Safe on EVM only, no Solana or Squads. No rebalance proposal template. |
| CoinGecko tutorial: wallet tracker | https://www.coingecko.com/learn/track-crypto-wallet-transactions-balances-pnl | Published 2 Oct 2026, updated 1 Dec 2026. Builds a wallet tracker with the wallet balances, trades, transfers and PnL endpoints (Analyst+). Solana is implied (`network="solana"`). | No treasury limits, runway, alerts or proposals. **Tutorial-copy risk:** a "Squads vault holdings dashboard" built on these endpoints would look like this tutorial plus a Squads address. |
| CoinGecko tutorial: portfolio rebalancing with TensorFlow | https://www.coingecko.com/learn/crypto-portfolio-rebalancing-tensorflow | Published 26 Dec 2024, updated 26 Sep 2025. Flask app that suggests dollar adjustments toward target BTC/ETH percentages using `/coins/{id}/market_chart`. | No Solana, multisig, runway or proposals. The "suggest a rebalance toward targets" part is already a CoinGecko tutorial pattern. |

Seen but not counted as the same job:
- **Colosseum Squads security monitors** (Copilot data, Frontier 2026, no awards): Sentinel, Sage, Custos Nox and TxScope. They check pending Squads proposals for threats, not treasury composition.
- **Other treasury-agent entries** (Copilot data, no awards): Billz (Crypto World's Fair, "AI financial OS for DAOs", no evidence summaries), Liquidity Clock, Runway Ladder, Scrooge (mockups), Ventura (pitch only, "Squads-native approvals", no build shown), 01Resolved (treasury NAV and runway reporting, no demo), AgentOS, Trezo AI and ESQAIQ. In my five Copilot searches, none of the close treasury-monitoring matches had a winner award or honorable mention. The winners-only search returned no treasury monitor; the nearest winner was Blonk (Radar, Squads in Telegram).
- **Integral** (https://docs.squads.so/main/navigating-your-squad/reporting-and-accounting/integral, seen in search only): accounting and bookkeeping integration for Squads.
- **Step Finance:** shut down. Solana Compass marks it "discontinued February 2026" (https://solanacompass.com/projects/step-finance).
- **kpk (formerly karpatkey) agent vaults:** EVM/Morpho only, per search results. No Solana product found.
- **Hypernative:** its 10 Jul 2026 blog post does not confirm Solana or Squads support.
- **Clawbook** (Colosseum Agent Hackathon honorable mention): lists "Squads v4 multisig treasury management" with no details (https://metasal-xyz.pages.dev/blog/clawbook-colosseum-honourable-mention).
- **Seen in search results only, not opened:** Squads MCP (`dorkydhruv/squads-mcp`, an LLM tool server for creating and approving Squads proposals), Moot (Devpost returned 403), the ATG repo (appears to be EVM), and `YerayRB/dao-treasury-balancer` (its description says "monitors asset concentration… suggests rebalancing… runway", but the README returned 404 and no chain is stated).

## Searches run

**Web searches (26):**
1. Squads multisig treasury AI agent rebalance proposal
2. DAO treasury runway monitoring tool Solana
3. github squads multisig agent treasury monitoring alerts
4. Squads multisig AI agent 2026
5. "Agentic Finance at Altitude" Squads
6. Colosseum hackathon treasury management AI agent Squads multisig project
7. Wardex DAO treasury intelligence agent Solana
8. Solana treasury dashboard multisig runway concentration risk alert app
9. Wardex Colosseum Frontier hackathon treasury
10. Integral crypto accounting Squads dashboard treasury balances
11. colosseum.com agent-hackathon projects treasury multisig Squads runway
12. Superteam Earn treasury agent Squads multisig bounty submission
13. "Squads" "treasury" agent "CoinGecko" github
14. coingecko.com learn tutorial portfolio rebalancing bot API
15. CoinGecko Builder Kit templates AI agent (found no product called "Builder Kit"; found the AI Agent Hub, skills and MCP)
16. CoinGecko Long Tail hackathon Solana Superteam Earn
17. "Long Tail" CoinGecko hackathon AI Agents track
18. AI CFO agent crypto treasury runway alerts multisig startup 2026
19. how do I know how many months of runway my DAO treasury has crypto prices tool (plain user wording)
20. Squads MCP server Solana multisig create proposal AI
21. github "squads" solana treasury rebalance proposal LLM agent repository
22. Solana DAO treasury health score concentration stablecoin ratio dashboard Realms Squads
23. kpk karpatkey agent treasury management Solana 2026
24. Step Finance portfolio dashboard Squads multisig vault view treasury
25. site:coingecko.com/learn treasury dashboard OR wallet portfolio tracker API tutorial Solana
26. superteam.fun earn listing coingecko hackathon 2026

**Colosseum Copilot project searches (6):**
- "AI agent monitors Squads multisig treasury, flags runway and concentration limit breaches, drafts rebalance proposal", run twice: once on all projects and once winners only
- "DAO treasury management dashboard runway risk monitoring Solana multisig" (diversified)
- "treasury runway burn rate forecast alert for crypto startup multisig vault with token price volatility"
- "portfolio allocation drift concentration limit alert Squads vault rebalance proposal"

I also read the full records for 13 projects.

**GitHub repository searches (`gh search repos`):**
- No results: "squads treasury agent", "squads multisig runway", "dao treasury runway solana", "squads rebalance", "treasury agent solana multisig", "squads vault monitor", "treasury monitor solana", "dao treasury agent", "multisig treasury solana", "treasury concentration risk", "squads v4 agent", "treasury copilot solana", "coingecko treasury".
- Returned results: "squads", "treasury runway", "dao treasury balancer", "squads-sdk", "treasury solana", "squads multisig", "dao treasury", "treasury agent" (this one found `jesseinvent/ai-treasury-agent`).
- "runway alert": the output failed to parse, so I have no result for it.

**Big tools checked directly:**
- Squads: docs for treasury management overview, dashboard, treasury and treasury assets; the blog index; the Altitude agentic post.
- Range: Squads alert catalogue and Squads monitoring blog post.
- Step Finance: status page on Solana Compass.
- CoinGecko: MCP hackathon page and its 2025 winners (none on treasury, multisig or Solana), the wallet API page, and three tutorials.
- Not checked individually for this job: Jupiter, Birdeye, DexScreener, GeckoTerminal, Phantom, Solscan and RugCheck. None of them came up in any search for treasury runway, concentration or multisig.

## CoinGecko endpoints

All of these were read on docs.coingecko.com (Pro API reference pages). None was called.

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /onchain/wallets/{address}/balances?networks=solana` | Holdings for a wallet: `balance`, `price_usd`, `value_usd`, `h24_price_change_percentage`, `total_reserve_in_usd` (token liquidity), `coingecko_coin_id`, and the wallet's `total_value_usd`. | Analyst, Lite, Pro, Enterprise | Current snapshot only | **Confirmed in docs**, which list Solana (`solana`) as supported. But the product page https://www.coingecko.com/en/api/wallet lists EVM chains only. **Could not confirm** that it resolves token accounts owned by a Squads vault PDA. |
| `GET /onchain/networks/solana/wallets/{address}/transfers` | Token transfers in or out of a wallet: amount, token, counterparty, timestamp, tx hash. Can filter by `direction` and `token`. Pages with a cursor. | Analyst+ | `from` and `to` window of at most 30 days per call; the default is the last 7 days. How far back data starts is not stated. **Native SOL transfers are "not supported yet".** | Confirmed in docs (including the SOL limitation). Total history depth: could not confirm. |
| `GET /onchain/simple/networks/solana/token_price/{addresses}` | USD price per SPL token address (GeckoTerminal best pool), with optional market cap, 24h volume and `total_reserve_in_usd`. Up to 100 addresses on Analyst. | Demo and paid (cache notes for both) | Current only | Confirmed in docs |
| `GET /simple/token_price/solana?contract_addresses=…` | Aggregated CoinGecko price by contract address, up to 515 per request. | Demo and paid | Current only | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/multi/{addresses}` | Token data for up to 50 addresses (Analyst): price, FDV or market cap, volume, `total_reserve_in_usd` across all the token's pools, optional top pools and composition. | Paid and Demo (cache notes for both; 50-address limit stated for Analyst) | Current only | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{token_address}/pools` | Top pools for a token, ranked by `reserve_in_usd` and 24h volume: liquidity available to sell a concentrated position. | Demo and paid; going past page 10 needs Analyst | Current only | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{token_address}/ohlcv/{timeframe}` | OHLCV from the token's most liquid pool, for volatility and drawdown scenarios on long-tail tokens. | Analyst+ | From **September 2021**, depending on when the pool started being tracked; at most 6 months per call (page back with `before_timestamp`) | Confirmed in docs |
| `GET /coins/{id}/contract/{contract_address}/market_chart/range` (id = `solana`) | Historical price, market cap and volume by token address, for CoinGecko-listed tokens. | All plans; the Basic plan is limited to the last 2 years, Analyst+ gets the full range | Hourly from 30 Jan 2018; daily when the range exceeds 90 days. The daily start date is not stated beyond "full range". | Confirmed in docs |
| Webhook `cg.coin.price.moved` | Fires when a **top-100** coin moves 5–8% in 24h, with a 2-hour cooldown. | Plan not stated on the page I read | n/a | Confirmed in docs for behaviour. The plan could not be confirmed. It does not fire for long-tail treasury tokens. |

## Hardest part
Producing a runway number that is actually correct for a real Squads treasury.

Burn has to be the vault's real operating outflows (payroll, vendors). It has to exclude:
- moves between Squads sub-accounts, which are separate vault PDAs
- swaps, which appear as one outflow and one inflow
- staking deposits and spending-limit sweeps
- SOL payments, which CoinGecko's transfers endpoint does not cover ("native token transfers … not supported yet"), so they would need separate RPC parsing

Each call is also capped at a 30-day window.

This is correctness that has to be checked by hand against a real team's books. Without it the headline number is wrong (constraint 2).

A smaller second risk: a Squads proposal that wraps a Jupiter swap has to fit in one vault transaction. The `jesseinvent` README notes that large routes may not fit and limits quotes to `maxAccounts=24`.

## Strongest objection
"This is already built: Wardex did runway, concentration risk and AI-drafted rebalance proposals for Solana treasuries at Frontier 2026, and a public repo already runs a Claude agent on a Squads vault that drafts rebalance proposals. And CoinGecko here is just a price lookup you could swap for Pyth or Jupiter in an afternoon, which is exactly what those projects did. So neither the idea nor the CoinGecko use is new."

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 3 | The user can be named (Squads treasury signers) and the Squads docs show no runway or concentration features. But no source shows these teams asking for an agent. The closest prototypes (Wardex, TreasuryOS) show no users, and runway is a monthly question, not something that needs constant monitoring. |
| Finishability | 4 | Every price and liquidity endpoint needed is in the docs for Analyst. The Squads proposal-wrapping-a-Jupiter-swap flow is shown working in https://github.com/jesseinvent/ai-treasury-agent with `@sqds/multisig`. No custom program holds funds. The risk is the hand-checked burn classification above. |
| CoinGecko data at work | 3 | Prices, token liquidity (`total_reserve_in_usd`, top pools) and OHLCV for stress scenarios are real uses. But they are swappable price feeds (the closest projects used Pyth, Jupiter, GoldRush and DefiLlama). The one stronger option, CoinGecko wallet balances and transfers as the whole data layer, is unconfirmed for Solana Squads vaults. |
| Differentiation | 2 | Wardex (runway, concentration, AI proposals), `jesseinvent/ai-treasury-agent` (Squads vault, AI rebalance proposals), TreasuryOS (runway, concentration caps, multisig intents) and Squad Treasury (Squads vault, drawdown-triggered proposals) together cover nearly every feature. |
| Solana integration | 4 | It would read a Squads v4 vault and create a real vault transaction and proposal on mainnet for members to sign with a wallet adapter. The same pattern is documented in the `jesseinvent` README. This is more than a token-balance read. |
| Demo story | 3 | "Paste a vault, see runway in months, see SOL 68% over a 50% cap, the agent drafts a proposal, sign it, it appears in Squads" is a clean three-minute arc. But it needs a vault with real burn history (likely a public team's vault, read-only) plus your own small mainnet vault for the proposal step. It has not been shown to work. |
| Attention | 2 | This is back-office tooling for a few signers per team. The closest public repo has 0 stars, and none of the similar Colosseum entries received an award or honorable mention in Copilot's records. Nothing suggests people share screenshots of it. |

## What you could not verify
- **Solana support for CoinGecko's wallet balances and transfers endpoints.** The docs list `solana`, but the wallet API product page lists EVM chains only. I also could not confirm whether these endpoints resolve SPL token accounts owned by a Squads vault PDA, or how far back transfer history goes.
- **The "Long Tail" hackathon listing.** I could not find it on Superteam Earn or CoinGecko, so I could not check the track brief or see whether other entrants are building treasury agents. I also could not tell whether `jesseinvent/ai-treasury-agent` (created 25 Nov 2026) is an entry.
- **Solana Microscope's Squads monitoring.** The page returned 429. Search snippets say it generates Grafana alerts for one program and optionally one Squads multisig.
- **What the logged-in Squads app shows.** I relied on the docs. The app may show USD values or allocation the docs do not mention. The two Squads blog pages also returned inconsistent dates (an artifact showing "Nov 6, 2026"); I used the blog index dates.
- **Projects I could not open or read fully:** Moot (Devpost 403), Squads MCP (search results only), Billz (no Copilot evidence summaries), Clawbook's Squads features (no details), the ATG repo (not opened) and `YerayRB/dao-treasury-balancer` (README 404).
- **Integral's analytics.** Whether Integral offers runway or concentration reporting for Squads users is unverified; I saw it in search results only.
- **The Wardex Loom pitch and TreasuryOS app internals.** I did not watch these; their details come from Colosseum Copilot summaries and the live landing pages.
