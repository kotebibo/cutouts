# 11. x402 Receipts Agent: prior art and feasibility

Research date: 2 December 2026

Search limits: the shared web-search budget ran out after the first web search, so two planned web searches never ran. To make up for this, I searched Colosseum Copilot's project database (11 queries), queried The Grid product database (6 keywords), and opened about 35 primary pages directly. I did not run a GitHub code search, and I did not search the Superteam Earn winners archive directly.

Colosseum links: I read the Colosseum project records through the Copilot API in this session. The `colosseum.com/projects/explore/...` links below are the public page URLs that API returned. I did not open those web pages separately.

---

**Idea:** x402 Receipts Agent (Track 02, AI Agents). A Telegram bot answers "what is this Solana token or pool?" It buys every CoinGecko figure it uses through x402, paying USDC on Solana, and attaches the payment transaction to each number.

**One-sentence restatement:** For admins of Telegram trading groups, it runs a group bot that answers token and pool questions using CoinGecko data bought per call with x402 USDC on Solana, with a Solana payment signature next to each figure, so that members can check that each number was fetched rather than invented.

The user is specific: Telegram group admins. The stated pain point, "without sharing an API key", is weak for two reasons:
- A Telegram bot keeps its key on the server anyway.
- CoinGecko already runs a keyless MCP server ("No API key needed. Shared rate limits", see [CoinGecko MCP docs](https://docs.coingecko.com/ai-integration/mcp-server.md)).

The pain that remains is that members cannot trust the bot's numbers. That is real, but the receipt only partly addresses it (see Strongest objection).

**Gate verdict: PARTIAL**

I found no product or hackathon project that combines all three parts: a Telegram group bot, CoinGecko data bought through x402 on Solana, and a payment signature per number. Every part exists separately:
1. **CoinGecko's own tutorial** shows an agent buying exactly these CoinGecko endpoints through x402, including a Solana option and a Claude Desktop agent path.
2. **Telegram and Discord bots** that answer token questions with cited or grounded data already exist. CoinCub won the CoinGecko MCP Hackathon 2025, and Pip bot was submitted to Colosseum Crypto World's Fair.
3. **Receipts for paid agent calls** were a crowded theme at Colosseum Crypto World's Fair (Sept 2026). Examples include Receptum, Agent Evidence Check, SafeGate, Chit402, x402 Agent Gateway and FractalAI.

**Clearest difference:** each figure in the Telegram reply links to a Solscan transaction showing the bot paying CoinGecko 0.005 USDC.

**Would a user notice it in 10 seconds?** They would see the links, yes. They would not grasp what the links prove in 10 seconds. Opening one shows a 0.005 USDC transfer from the bot's wallet to an address. It does not show the number, and nothing tells the member that the address belongs to CoinGecko.

---

## Closest existing things

| Name | URL | What it does | What it lacks vs this idea |
|---|---|---|---|
| CoinGecko tutorial "x402 pay-per-use crypto API" (published 10 Feb 2026, updated 6 Nov 2026; free) | https://www.coingecko.com/learn/x402-pay-per-use-crypto-api | Python scripts that pay per call for all 5 CoinGecko x402 endpoints. Base by default; Solana via `x402[svm]` and `SOLANA_PRIVATE_KEY`. Also shows Claude Desktop calling CoinGecko through the Coinbase x402 MCP server. | No Telegram bot and no group use. The article never shows a transaction hash, a settlement response or an explorer link ("transaction", "receipt" and "hash" do not appear in the MCP section). **Copying this tutorial would be rejected.** |
| cg-growth/content x402 repo (CoinGecko growth team; "© 2026", last commit date not visible) | https://github.com/cg-growth/content/tree/main/x402-pay-per-use-crypto-api | Test runner for the 5 x402 endpoints. Reports pass/fail counts and total USDC spent. README lists Solana as a supported network. | No chat interface. The page does not say whether the payment hash is printed. The Solana code is not visible. |
| Coinbase x402 MCP server (CDP docs) | https://docs.cdp.coinbase.com/x402/mcp-server | MCP server that lets agents discover and pay for x402 endpoints. Settlement info comes back in `_meta["x402/payment-response"]`. | The page's examples are EVM only and include no CoinGecko or Telegram example. It does not show settlement data to end users. |
| Heurist Mesh CoinGeckoTokenInfoAgent | https://github.com/heurist-network/heurist-agent-framework/blob/main/mesh/README.md | A CoinGecko-wrapping agent (11 tools: token info, trending pools, top holders and others) sold per use through x402. The framework has a Telegram interface. | Paid in "USDC on Base" to an Ethereum `author_address`, with no Solana. Receipts are not mentioned. It sells data; it does not prove purchases to group members. |
| Pip bot (Colosseum Crypto World's Fair, 2026; no award) | https://colosseum.com/projects/explore/pip-bot | AI market analyst inside Discord and Telegram. Members @mention it and get "grounded, cited reasoning" from live data. | No x402 and no onchain receipts. CoinGecko is not named. Repo not public. |
| CoinCub (CoinGecko MCP Hackathon 2025 winner) | https://www.coingecko.com/learn/mcp-hackathon-winners-2025 | Telegram bot that gives CoinGecko-MCP market summaries in private and group chats. | No x402, no Solana payments, no per-number proof. |
| DataCore Labs (Crypto World's Fair) | https://colosseum.com/projects/explore/datacore-labs | Name any Solana token and multi-agent research is delivered to Telegram, Discord and an API. | No x402 and no receipts. Gives trade signals rather than verifiable figures. |
| Receptum (Crypto World's Fair) | https://colosseum.com/projects/explore/receptum | Open receipt format. It binds a payment to SHA-256 hashes of the exact inputs and output, the seller signs it, and the hash goes onchain. Uses x402 on Solana testnet, among other networks. | Infrastructure, not a Telegram bot, and not CoinGecko. It needs the seller to sign, and CoinGecko does not. Its binding of payment to output is stronger than this idea's receipt. |
| Agent Evidence Check / SafeGate / Chit402 / x402 Agent Gateway / FractalAI (all Crypto World's Fair) | https://colosseum.com/projects/explore/agent-evidence-check , https://colosseum.com/projects/explore/safegate | Receipts and evidence for agent payments. SafeGate "binds payment to the exact request" and produces a "CommerceProof". | All infrastructure: no Telegram user and no CoinGecko data. They show that judges have recently seen many agent-receipt projects. |
| MCPay (Colosseum Cypherpunk, Stablecoins 1st place, Dec 2025) | https://blog.colosseum.com/announcing-the-winners-of-the-solana-cypherpunk-hackathon/ | x402 payments for MCP tool calls. | No Telegram bot and no figure-level receipts shown to end users. |
| BlockRun MCP (392 stars; dated content to Sept 2026) | https://github.com/BlockRunAI/blockrun-mcp | Pay-per-call x402 data tools for agents. Solana is the default wallet chain. Shows a per-call cost footer. | Data comes from DexScreener, Pyth and others, not CoinGecko. No transaction per figure. No Telegram group bot. |
| CloddsBot | https://github.com/alsk1992/CloddsBot | Self-hosted AI trading terminal across 21 chat channels, including Telegram. Supports x402 on Base and Solana. | Uses x402 to sell its own services, not to buy data. No CoinGecko and no receipts. |
| Syra (Colosseum Frontier, 2026; pitch video only) | https://colosseum.com/projects/explore/syra ; live site title only at https://syraa.fun | "x402-native" market intelligence agent on Solana, priced per call. | Seller side only. The record notes "no working user interface… demonstrated". Telegram features unverified. |
| Gecko (Crypto World's Fair) | https://colosseum.com/projects/explore/gecko-2 | Checks agent answers against the last good value, switches sources and records which sources held. | No x402, no Telegram, no onchain receipt per figure. |
| Bubblemaps Telegram bot (Helius [REDACTED], 1st place, April 2025) | https://www.helius.dev/blog/redacted-hackathon-winners | Bounty: paste a contract address and get token info plus a Bubblemaps screenshot. | No x402 and no receipts. |
| Hackathon Telegram token bots: Tessel, Concierge Solana Bot, Ticker-o-Bot, SolAnalysis | https://colosseum.com/projects/explore/tessel , https://colosseum.com/projects/explore/concierge-solana-bot | Telegram bots for Solana token risk, prices and pool monitoring. | No x402 and no receipts. |

Large incumbents I could not verify:
- Rick and Phanes group bots: phanes.ai is a parked domain.
- RugCheck's Telegram bot: rugcheck.xyz rendered only its title.
- Birdeye and DexScreener bots: not opened.

I did not count these as matches.

---

## Searches run

**Web search (WebSearch):**
1. `CoinGecko x402 API pay per request USDC Solana`: returned CoinGecko docs, the learn article, Coinbase, Crypto Briefing and CoinMarketCap x402 pages.
2. `x402 Telegram bot crypto token data payment receipt`: **not performed** (budget exhausted).
3. `github x402 coingecko agent solana`: **not performed** (budget exhausted).

**Colosseum Copilot project search** (all hackathons unless noted):

4. "Telegram bot AI agent that pays for crypto market data per request via x402 USDC on Solana" (diversified)
5. "AI agent answers cite onchain payment transaction receipt for every data point so users can verify the agent did not hallucinate numbers"
6. "CoinGecko API x402 pay-per-call token data agent Solana"
7. "zkTLS or TLSNotary proof that a price or API response really came from a data provider like CoinGecko"
8. "Telegram group bot that answers token questions when members paste a Solana contract address, AI agent with sourced data"
9. "verifiable receipts for paid AI agent API calls x402" (winners only)
10. "crypto chat bot that proves it did not make up prices, shows where each number came from with a link" (plain user wording)
11. "agent receipts proof of payment data provenance" (Crypto World's Fair, winners only): **returned zero results**
12. "pay per question Telegram bot USDC micropayments crypto research"

**The Grid product database** (keyword match in name and description):

13. `x402`
14. `telegram bot`
15. `Rick`
16. `Phanes`: **no results**
17. `token scanner bot`: **no results**
18. `CoinGecko`

**Directory and listing pages browsed:**

19. GitHub topic `x402`, first 20 of 5,167 repos: none mention CoinGecko.
20. CoinGecko `llms.txt` docs index: no Telegram, "verifiable" or attribution pages.
21. CoinGecko x402 landing page: no showcase apps listed.
22. Colosseum Cypherpunk winners post.
23. CoinGecko MCP Hackathon 2025 winners post.
24. Helius [REDACTED] winners post.
25. Superteam Earn track listing.

**Direct page opens with no usable content:**
- 403: Coinbase CoinGecko-x402 launch page
- 429: solana.com/x402
- 404: x402.org/ecosystem
- Title only: x402scan.com, syraa.fun, docs.syraa.fun, rugcheck.xyz
- Parked domain: phanes.ai
- DNS failure: dexcheck.ai
- 404: Syra GitHub repo

---

## CoinGecko endpoints

x402 endpoints sit under `https://pro-api.coingecko.com/api/v3/x402/...`:
- Each call costs $0.005 USDC and can be paid on Base, Solana or Polygon.
- No API key. Do not send the key header.
- "All Pro API parameters are supported."
- The endpoints are marked experimental, and the price may change.

Source: [x402 docs](https://docs.coingecko.com/ai-integration/x402). The changelog entry of 26 Oct 2026 cut the price to $0.005 and added Polygon ([changelog](https://docs.coingecko.com/changelog)).

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `/x402/onchain/networks/{network}/tokens/{address}` (same as `/onchain/networks/{network}/tokens/{address}`) | `price_usd`, `fdv_usd`, `market_cap_usd` (null if unverified), `total_reserve_in_usd`, `volume_usd.h24`, supply, `last_trade_timestamp`, `launchpad_details`. With `include=top_pools`: pool prices, liquidity, m5–h24 price change, transactions and volume, `pool_created_at`, DEX. | x402: no key or plan. Keyed: all paid plans incl. Basic ([endpoint overview](https://docs.coingecko.com/reference/endpoint-overview)) | Current snapshot only; the page has no history parameter | Confirmed in docs ([reference](https://docs.coingecko.com/reference/token-data-contract-address); x402 path on the x402 page) |
| `/x402/onchain/simple/networks/{network}/token_price/{addresses}` | Per address: `token_prices` (USD), optional `market_cap_usd`, `h24_volume_usd`, `h24_price_change_percentage`, `total_reserve_in_usd`, `last_trade_timestamp`. Up to 100 addresses requires Analyst+. | x402: none. Keyed: all paid plans | Current only (24h change only) | Confirmed in docs ([reference](https://docs.coingecko.com/reference/onchain-simple-price)) |
| `/x402/onchain/search/pools` | Pools matching a query (address, name, symbol, token CA) with `network=solana`: prices, FDV, market cap, price change, transactions, volume, reserve, base and quote token, DEX. 20 per page; more than 10 pages requires Analyst+. | x402: none. Keyed: all paid plans | Current only | Confirmed in docs ([reference](https://docs.coingecko.com/reference/search-pools)) |
| `/x402/onchain/networks/{network}/trending_pools` | Trending pools for 5m, 1h, 6h or 24h windows, ranked by GeckoTerminal engagement, activity and pool security. Optional `include_gt_community_data` (sentiment votes, suspicious reports). | x402: none. Keyed: all paid plans | Current only | Confirmed in docs ([reference](https://docs.coingecko.com/reference/trending-pools-network)) |
| `/x402/simple/price` | Price by `ids`, `names` or `symbols`. Optional market cap, 24h volume, 24h change, `last_updated_at`. | x402: none. Keyed: all paid plans | Current only | Confirmed in docs ([reference](https://docs.coingecko.com/reference/simple-price)) |
| `/onchain/networks/{network}/tokens/{address}/info` (keyed only, **not available over x402**) | Token metadata (socials, websites, description). The x402 list does not include it. | All paid plans incl. Basic | Current only | Plan confirmed in endpoint overview. Not available over x402, per the x402 page's list of 5. |
| `/onchain/networks/{network}/tokens/{token_address}/top_holders` (keyed only, **not available over x402**) | Top holders | Analyst+ | Current only | Plan confirmed in endpoint overview. Not available over x402. |

**Payment transaction hash:** the x402 v2 spec's `SettlementResponse` has a required `transaction` field ("Blockchain transaction hash"), returned base64-encoded in the `PAYMENT-RESPONSE` header ([spec](https://github.com/coinbase/x402/blob/main/specs/x402-specification-v2.md), [x402 repo](https://github.com/coinbase/x402)). CoinGecko's x402 page mentions only `PAYMENT-SIGNATURE`. It says nothing about a `PAYMENT-RESPONSE` header or a transaction hash. **Could not confirm** that CoinGecko returns the Solana signature to the client.

---

## Hardest part

The hard part is attaching each number in an LLM-written reply to the exact paid call it came from:
1. Capture the Solana signature for each call, from `PAYMENT-RESPONSE` if CoinGecko returns it. Otherwise, find it by watching the bot wallet's USDC transfers and matching on amount and time.
2. Keep the raw response per signature.
3. Check every figure in the reply against a field of one of those stored responses. Strip or flag any figure that does not match, including computed figures such as "up 3x since launch".

The receipt shows that something was paid for. The number-to-response matching is what makes the claim "not invented" true. It also has to handle the 5-endpoint limit: holders, token info and history are not available over x402.

## Strongest objection

"A Solscan link proves the bot paid 0.005 USDC to some address at some time. It does not prove the number shown is what CoinGecko returned."
- The payment is not tied to the response content, and CoinGecko does not sign responses.
- A dishonest or hallucinating bot can show a made-up figure next to a real receipt.
- Members cannot check the figure by re-fetching it later, because prices move.

Projects that bind output to payment already exist:
- Receptum hashes the exact output and has the seller sign it.
- zkTLS / TLSNotary approaches (for example, Fermata at Crypto World's Fair) prove the response itself.

A judge who knows these will see the receipt as a payment log rather than proof of the data.

Secondary objections:
- Every entrant gets a free Analyst key until 31 Dec ([track page](https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data)).
- The track page never mentions x402.
- CoinGecko's own suggested idea #1 is already a "source-linked memo".

---

## Feasibility against the five constraints

1. **Real-world time or live collection:** none needed. All data is current snapshots.
2. **Hand-verified correctness:** low. Matching figures to responses is mechanical.
3. **Third-party access:** none. x402 needs no key, and a Telegram bot token is self-serve. You need a Solana wallet holding mainnet USDC. Whether a devnet option exists is not stated.
4. **Programs holding user funds:** none. Only the developer's agent wallet holds a few dollars of USDC.
5. **Data existence:** all needed data exists. The 5 x402 endpoints are thin (no holders, no token info, no history), and they are marked experimental, which carries a risk of change during the build window.

---

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 2 | Telegram token-info bots already exist (CoinCub, Pip bot, Tessel and others), and the "no API key" pain point is already solved by CoinGecko's keyless MCP. The receipt proves a payment, not the figure. |
| Finishability | 4 | CoinGecko publishes a working x402 client tutorial and repo with Solana (`x402[svm]`) support ([learn](https://www.coingecko.com/learn/x402-pay-per-use-crypto-api), [repo](https://github.com/cg-growth/content/tree/main/x402-pay-per-use-crypto-api)). The x402 v2 spec defines a `transaction` field. No program is needed. The risks are experimental endpoints and the unconfirmed `PAYMENT-RESPONSE` behaviour. |
| CoinGecko data at work | 3 | Only 5 snapshot endpoints are available over x402 ([x402 docs](https://docs.coingecko.com/ai-integration/x402)). The novelty is the payment rail, not insight drawn from CoinGecko data. |
| Differentiation | 3 | No exact match found, but every part has prior art: the CoinGecko tutorial, Telegram bots, and a large agent-receipts cluster at Crypto World's Fair (Receptum, Agent Evidence Check, SafeGate and others). |
| Solana integration | 3 | Real mainnet USDC transfers per call, but done by a library. CoinGecko accepts Base and Polygon equally, so Solana is swappable. Solana's x402 share ("over 70%") is an attributed claim ([Genfinity](https://genfinity.io/2026/11/18/solana-breakpoint-2026-recap-zelle-ice-coingecko-backpack-solana-1-0/)), not a product reason. |
| Demo story | 3 | "Click a number and land on Solscan" is quick to show. The point it makes (payment happened, not that the data is correct) is easy for a judge to puncture. |
| Attention | 2 | A Telegram reply with transaction links does not stand out visually, and agent receipts were a common theme at Colosseum's most recent hackathon. |

---

## What I could not verify

- **Transaction hash from CoinGecko:** whether CoinGecko's x402 server returns `PAYMENT-RESPONSE` with the Solana transaction signature. CoinGecko's docs are silent; only the generic x402 v2 spec requires it.
- **Payment details:** whether CoinGecko publishes its Solana pay-to address (members need it to know the payee is CoinGecko). Also whether the Solana x402 payment carries any memo or nonce tying it to a specific request, whether x402 works on Solana devnet, and the x402 rate limits.
- **Incumbent group bots:** what Rick, Phanes, RugCheck's Telegram bot, Birdeye's bot and DexScreener-based bots do today. Their pages were not readable or not opened.
- **Syra:** its live product (site rendered title only; repo 404). Also whether DataCore Labs or Pip bot are live today. I read only their Colosseum records; their repos are marked not public.
- **Crypto World's Fair results:** no winners appeared in Copilot data for that hackathon, so I cannot say whether any agent-receipt project placed.
- **Sources not covered:** x402scan contents, the solana.com/x402 ecosystem list, the x402.org ecosystem page (404), and the Coinbase CoinGecko-x402 launch page (403).
- **Search gaps:** GitHub code search, Superteam Earn's winners archive, and general web results for Telegram x402 bots were not searched, because the web-search budget ran out after one query.
- **Cache intervals:** the CoinGecko reference pages did not show cache or update intervals for any of the endpoints above.
