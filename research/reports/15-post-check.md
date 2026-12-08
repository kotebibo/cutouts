# 15 - Post Check

**Idea:**
Post Check (Track 03 Consumer Apps): For people who see a token post on X now that X shows a "trade" button on asset posts, it adds a card beside the post showing what someone who bought when it was posted would have now, how concentrated the holders are, how much the developer holds and whether liquidity can absorb a sale, so they can judge the post before tapping trade.

**One-sentence restatement:**
For X users on desktop web who see a post shilling a Solana token (and, in the US and Canada, a "trade" button on supported asset posts), it puts a card beside the post with (1) what $100 bought at the post's timestamp is worth now, (2) the top-10 holder share, (3) the developer wallet's share of supply and (4) how much a sell of a given size would move the price, so they can judge the post before they buy.

The user can be named, but there is a catch. The trade button that motivates the idea is US/Canada only. The one source I could open says it routes orders to "a participating brokerage or exchange". Users "tap" it, which points to mobile, where a Chrome extension cannot run. So the specific user is really "desktop X users who look at Solana token posts", and that is the audience every existing X token-card extension already targets.

---

## Gate verdict: PARTIAL

I found no single live product that shows all four numbers beside an X post. Each of the four parts is already shipped beside X posts by at least one live Chrome extension, though, and most cover two or three of them:

- **Liquidity, holder concentration and risk beside X posts:** Wyx (updated 25 Nov 2026), Nosta (25 Oct 2026), LockPad for X (8 Oct 2026), Raindrop (23 Jun 2026), Safe CA, Solana Degen Radar and CryptoLens.
- **Developer signals beside X posts:** ephemeral's DEV SOLD / DEV SELLING / DEV MOVED badge (22 Nov 2026) and Nosta's "deployer history".
- **"Can liquidity absorb a sale":** LockPad for X has an "exit-liquidity meter" showing how much you could sell before the price drops 2%, 10% or 50%.
- **"Price since the tweet was posted":**
  - BlockBeat Price Peek (about 2,000 users) tracks "price fluctuations of crypto assets since the time a tweet was posted" for cashtags, but was last updated in May 2023.
  - CALIBER (updated 19 Mar 2026) scores KOL calls on X at 15m to 24h checkpoints.
  - XSCAN tracks "price performance from the moment of the call" on a web dashboard.
- **Colosseum:** at least 8 earlier hackathon projects put token data on X, and none won. The closest is Xplore3 (Breakout 2025): on X it showed price, liquidity, holder count, top-10 % and insider holdings.
- **This hackathon:** the Consumer track's own example idea is "Pre-swap token check", which returns "liquidity, pool age, mint and freeze authority, holder concentration and recent sell pressure" via "a Blink, extension or Telegram bot".

**The single clearest difference your version would have:** the headline figure is a since-post return for Solana memecoins ("bought when this was posted → worth $X now"), anchored to each post's own timestamp and shown in the same card as the concentration, developer and sell-depth numbers. None of the X extensions I opened that show holder or liquidity data says it shows a since-post return. The two that do show since-post performance (BlockBeat, CALIBER) show no holder, developer or liquidity data. All the data would also come from CoinGecko. That matters to judges, not to users.

**Would a user notice it in 10 seconds?** Partly. A large "+840% since posted / -92% since posted" figure is visible at a glance. The other three lines look like what Wyx, Nosta and LockPad already show, so a judge who has seen any X token overlay will read it as "another token card on X plus one number".

---

## Closest existing things

| Name | URL | What it does | What it lacks vs your idea |
|---|---|---|---|
| Wyx - Crypto Scanner for X (v1.2.4, updated 25 Nov 2026, 33 users) | https://chromewebstore.google.com/detail/wyx-crypto-scanner-for-x/fpacjonadmoelgecagldckahclghpnlo | Hover a CA or cashtag on X: price, 24h change, market cap, liquidity, volume, chart. Chart view adds mint/freeze authority, LP locked %, **top-10 holder concentration**, honeypot/tax. Solana + EVM. | No since-post return. No developer holdings. No sell-size depth. Data providers not named (CoinGecko not mentioned). |
| Nosta: trade the feed (v1.2.0, updated 25 Oct 2026, 15 users) | https://chromewebstore.google.com/detail/nosta-trade-the-feed/ofaembgegjbgdcflhhkbnpgnbbfpoddm | Panel on X: price, chart, liquidity, holders. A–F "Honesty grade" from sellability/tax, LP lock, **holder concentration**, volume vs liquidity, contract checks and "deployer history". D/F locks the Buy button. Jupiter swaps on Solana. | No since-post return. No explicit developer holding %. Does not mention X's native trade button. |
| LockPad for X (v1.0.0, updated 8 Oct 2026, 2 users) | https://chromewebstore.google.com/detail/lockpad-for-x/geiohldmflkmkmojpeapaamooonhjcil | Hover card on X: price, mcap, liquidity, an **exit-liquidity meter** (how much you can sell before -2/-10/-50%), and mint/freeze authority. For non-LockPad coins: sell simulation and **holder concentration** checks, with a "buy anyway" gate. | No since-post return. No developer holdings. Mainly promotes LockPad-launched coins. |
| ephemeral - Tokens on X (v0.6.1, updated 22 Nov 2026, 5 users) | https://chromewebstore.google.com/detail/ephemeral-%E2%80%94-tokens-on-x/nnakofnjiolmdkjgdmfpkjkpphenjofm | Read-only card on X posts with a CA, $TICKER or launchpad link: price, mcap, 5m change, liquidity (DexScreener). **DEV SOLD / DEV SELLING / DEV MOVED** badge. "Late" hint (same-ticker count). "First caller" badge. GeckoTerminal OHLCV mini chart. | No since-post return (only 5m change). Holder/dev figures only "when a public API provides them". No top-10 breakdown stated. No sell-depth figure. |
| Raindrop - Self-custodial X Trading Overlay (v5.9.19, updated 23 Jun 2026, 18 users) | https://chromewebstore.google.com/detail/raindrop-%E2%80%94-self-custodial/gaaflmmgendmjlnbjmkfifnmfgoebmkd | Under tweets with a Solana/ETH/Base CA: price, mcap, 24h, liquidity, holders, Buy/Sell. RugCheck/GoPlus checks before trading. | No since-post return. No top-10 share. No developer holdings. |
| BlockBeat Price Peek (v1.0.11, updated 24 May 2023, about 2K users) | https://chromewebstore.google.com/detail/blockbeat-price-peek/cgkdbhlfmjiglkhcdjjmfbajmddenihi | Hover cashtags/hashtags on X: price, mcap, daily/weekly %. Tracks "price fluctuations of crypto assets since the time a tweet was posted." | Stale (2023). Cashtags only, no Solana CAs stated. No holders, developer or liquidity data. |
| CALIBER (v1.0.8, updated 19 Mar 2026, 15 users; free tier + $19.99/mo Pro) | https://chromewebstore.google.com/detail/caliber/fkelefefncjbipiaoeanffmhjpgdkjdl | Tags KOL calls on X/Telegram. Checks price at 15m/30m/1h/4h/12h/24h after each call, labels it Win/Loss/Dump/Rug, builds KOL scorecards. Solana, ETH, BNB, Base. | Checkpoint-based, not a "bought at post → now" figure. No holders, developer or liquidity data. Built around KOL reputation, not judging a post. |
| XSCAN (repo created 27 Feb 2026, last push 6 Mar 2026; site xscan.wtf) | https://github.com/LeoFaveroOnSol/xscan-app (README read via GitHub API) | Web platform that monitors X and Telegram KOLs, "tracks price performance from the moment of the call", ranks callers, makes shareable "Flex Cards". | Web dashboard, not a card beside the post. No holders, developer or liquidity data. Live status unverified (the site returned a TLS certificate error). |
| Xplore3: Web3 AlphaScout & X Assistant (Chrome v0.2.4, updated 19 Apr 2025, 75 users; Colosseum Breakout 2025, Consumer/AI tracks, no prize) | https://chromewebstore.google.com/detail/xplore3-web3-alphascout-x/dakglmnkcellndbfdemnojonfpmghglb ; https://colosseum.com/projects/explore/xplore3 | "CA Sighter" on X. The Colosseum pitch summary lists price, mcap, liquidity, 24h volume, holder count, **top 10% holdings, insider holdings**, narrative summary. | No since-post return. Not updated since Apr 2025. The Chrome listing itself does not mention the holder metrics. |
| Solana Degen Radar - Checker (v1.4, updated 6 Feb 2026, 5 users) | https://chromewebstore.google.com/detail/solana-degen-radar-checke/chdhjdkjaigjmlnchhinkaioadkdgbhi | Highlights Solana CAs on X. Hover card with RugCheck risk and DexScreener liquidity/price/FDV. "Low Liquidity" warning. | No since-post, no top-10, no developer holdings. |
| Safe CA - Token Safety Scanner (v1.0.0, updated 27 Jan 2026, 4 users) | https://chromewebstore.google.com/detail/safe-ca-token-safety-scan/ieabgfidojinodidpognbjpamoagghbm | 0–100 safety score on CAs on X. Weights include liquidity lock and holder distribution. Watchlist alerts on holder concentration changes. | No since-post return. No developer holding figure. |
| CryptoLens (v1.0.6, updated 27 Mar 2026, 7 users) | https://chromewebstore.google.com/detail/cryptolens-the-x-ray-for/igklahboknegipbcgkaffnoajihedhfc | Hover cashtag/CA on X: price, mcap, 24h, liquidity health, GoPlus checks, "imposter" clone alert. Shows a Trade button only when checks pass. | No holders, no developer holdings, no since-post return. |
| Token Truth / QJUMP / Solana Token Inspector / AlphaPeek / TweetToTrade (each 3–46 users) | https://chromewebstore.google.com/detail/token-truth/dpfaddbkkgeodmiejchgjiacdbooepch ; https://chromewebstore.google.com/detail/qjump-solana-trading-quic/oaennkdgdkjmfhjnibegfpabgdeaacno ; https://chromewebstore.google.com/detail/solana-token-inspector/knkfmagnahpokaifceplffnplgjbmmac ; https://chromewebstore.google.com/detail/alphapeek/eopncdjgjfncdlbljkhbjafodmoolpce ; https://chromewebstore.google.com/detail/tweettotrade/pbicddlgcoaakifjghpkfdnnfdjoapfi | Solana CA detection on X with price/mcap hover cards, trust scores (Token Truth), mint/freeze checks (AlphaPeek), and links to terminals. | None shows since-post return, top-10 share, developer holdings or sell depth. |
| XHunt - Your AI Co-pilot on X (v0.4.9, updated 30 Nov 2026, about 10,000 users, 4.4 stars) | https://chromewebstore.google.com/detail/xhunt-%E2%80%93-your-ai-co-pilot/gonmfafjcdkngkbhcpmcphlgfhabkeji | Largest X crypto overlay I found: KOL following analysis, project mention tracking, funding info, name-change alerts. Colosseum has two XHunt entries (Breakout, Cypherpunk; no prize) linking to github.com/AlphaHunt3/tweet-hunt-extension. | The listing describes no token card (no price-since-post, holders, developer or liquidity data). Shows the X-overlay channel has a 10k-user incumbent with a different job. That the Chrome XHunt and the Colosseum XHunt are the same team is not confirmed. |
| MemeRadar (v0.13.46, updated 17 Aug 2026, about 7,000 users) | https://chromewebstore.google.com/detail/memeradar/nhildbfbblldjpmlhopajgbcfjcepcoe | Memecoin research on Axiom/GMGN and X: KOL follower counts for a token's account, deleted-post/rename tracking, KOL call monitoring, wallet labels. | The listing does not mention since-post return, holders, developer holdings or liquidity. |
| Other Colosseum precedents (none won a prize) | https://colosseum.com/projects/explore/chainsight ; https://colosseum.com/projects/explore/shield ; https://colosseum.com/projects/explore/degen-desk ; https://colosseum.com/projects/explore/pumppill-1 ; https://colosseum.com/projects/explore/perma ; https://colosseum.com/projects/explore/koltrackingai ; https://colosseum.com/projects/explore/chainzoom ; https://colosseum.com/projects/explore/flashscreener | ChainSight (Cypherpunk): inline tweet widgets with liquidity/volume/mcap. shield (Frontier): Chrome extension risk badges with holder concentration and LP lock. Degen Desk (Frontier) and PumpPill (Crypto World's Fair): extensions with risk/liquidity. Lens (Crypto World's Fair): social-reply risk bot with holder concentration and liquidity depth, logged onchain. KOLTrackingAI (Breakout): "correlates tweet timestamps with market data" for win rates. Chainzoom (Renaissance) and FlashScreener (Cypherpunk): X overlays and CA routing. | No single one combines a since-post return with developer/concentration/depth. Judges in Solana hackathons have seen this pattern many times without awarding it. |
| Trenches.top (Colosseum Radar, 2nd place Consumer) | https://colosseum.com/projects/explore/trenches.top | Ranks memecoin callers by profitability of their Telegram calls, with entry market cap and peak return per call. | Telegram, not X. No card beside a post. Shows that "return since call" has already won a Consumer prize as a leaderboard. |
| GMGN X Tracker (in-terminal) | https://docs.gmgn.ai/index/x-tracker.md | Monitors 2,000+ KOL X accounts inside GMGN, filters posts containing CAs, adds a "⚡ xx SOL" quick-buy next to the CA. | The doc does not mention holders, developer holdings, liquidity or since-post price next to posts. Runs on GMGN, not as a card on x.com. |
| Consumer track example idea + Builder Kit | https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data ; https://faint-thicket-5vqq.here.now/shared/recipes.js | Track example "Pre-swap token check" (Blink/extension/bot): liquidity, pool age, mint/freeze, holder concentration, recent sell pressure. Builder Kit `consumer-wallet` has a "safety badge". `trading-screener` uses `top_holders`. | No recipe involves X posts, extensions, developer holdings or since-post price. Expect several entrants to build the track example, which overlaps 2 of your 4 numbers. |

Big tools checked with no matching feature found:
- **Jupiter Wallet** extension (100,000 users, updated 30 Nov 2026) and **Phantom** extension (5,000,000 users, updated 23 Nov 2026): neither listing mentions X token cards.
- **RugCheck** (homepage) and **Bubblemaps** (homepage): neither mentions an extension or X integration.
- **Padre** (homepage): no X extension.
- **CoinGecko/GeckoTerminal**: no official Chrome extension in store searches.
- **Birdeye/DexScreener**: no official extension found in store searches. The DexScreener hits were all third-party.
- **Solscan, Step Finance, Squads**: I did not open pages for these, so I am not counting them either way.

---

## Searches run

**Important limitation:** the session's WebSearch budget was already used up when this task started. All 3 web-search attempts were refused, so I ran **no general web searches**. I compensated with site-specific searches (Chrome Web Store, GitHub, Colosseum Copilot, Superteam Earn) and by opening product and doc pages directly. Anything only findable through Google (blog posts, X threads, news on X's trade button, Medium/Mirror write-ups) was **not searched**.

**Web searches attempted (all refused, budget exhausted):**
1. X Twitter trade button cashtag posts Solana tokens 2026
2. browser extension shows token holders dev holdings on Twitter posts Solana contract address
3. extension shows price when tweet was posted crypto call performance since tweet

**Chrome Web Store searches (24):**
- "solana twitter token", "axiom trade", "gmgn", "tweet price since posted crypto", "kol call tracker twitter", "solana x token holders dev", "x trade button token check", "crypto twitter contract address scanner", "xhunt", "photon sol", "coingecko", "twitter memecoin", "phantom x token card", "price at time of tweet", "xplore3", "bullx", "jupiter wallet", "phantom", "birdeye", "dexscreener", "geckoterminal"
- Returned no results: "tweet ROI memecoin", "memecoin twitter rug check", "shill tweet performance"

**GitHub repository searches (`gh search repos`):**
- **First batch of 24 queries:** run as exact phrases by mistake. Most returned nothing, and 9 failed on rate limits or timeouts, so treat that batch as not run. Queries: "twitter token overlay extension solana", "x.com contract address extension solana", "tweet token price extension", "twitter memecoin extension", "solana chrome extension twitter rug", "tweet call performance crypto", "price at tweet time crypto", "kol call tracker solana", "twitter shill tracker", "tweet ca scanner", "twitter rugcheck extension", "x token card extension", "cashtag extension crypto", "twitter crypto overlay chrome", "solana token safety chrome extension", "memecoin tweet pnl", "post check solana", "tweet roi token", "coingecko twitter extension", "geckoterminal chrome extension", "dexscreener twitter extension", "x trade button crypto", "solana blink token safety", "tweet since posted price change".
- **Keyword queries that returned results:**
  - twitter extension solana token
  - twitter memecoin extension (found Williamdfoe/memecoin-twitter-checker: 1 commit, Aug 2026, README one line)
  - kol call tracker solana (found XSCAN)
  - geckoterminal extension
  - x trade button token
  - coingecko long tail hackathon
  - long tail hackathon coingecko
  - tweet token check solana
- **Keyword queries that returned nothing:** x.com extension solana token holders; tweet token price since posted; chrome extension rugcheck twitter; tweet call performance crypto; coingecko twitter extension; solana token card tweet; long tail hackathon extension; superteam coingecko twitter; coingecko solana chrome extension; coingecko x post token; pre-swap token check coingecko; coingecko holders dev solana.
- **Long Tail hackathon sweep:** pulled up to 100 results each for "long tail hackathon", "longtail coingecko" and "coingecko superteam", then filtered for twitter/tweet/X/extension/post/KOL/call/social.
  - 17 repos match "long tail hackathon", all created 1 Dec 2026.
  - **No Long Tail entry doing an X post overlay was found.** The nearest are `nickisanders/mirage` (attention vs money flow, LunarCrush + CoinGecko) and several "token due-diligence" agents.

**Colosseum Copilot project searches (4):**
1. "browser extension that shows token risk card on X Twitter posts: holder concentration, dev holdings, liquidity, price since tweet"
2. "track token price performance since a tweet or KOL call was posted ... X Twitter overlay"
3. Same theme with `winnersOnly: true`. No X-overlay winner. Related winners: Trenches.top, Banger, TypeX Keyboard.
4. "show how much a token has gained or lost since an influencer posted it, check developer wallet holdings and liquidity depth before buying from a social post"

**Superteam Earn:** site search "twitter extension" returned 0 results. I opened the Consumer track listing.

**CoinGecko tutorials:** I opened 2 pages of coingecko.com/learn/category/api (36 of 161 guides). None covers a browser extension, X/Twitter, rug checks, developer holdings or price at a post timestamp. I also tried two guessed tutorial URLs, and both returned 404. I opened the Builder Kit recipes file.

**Product pages opened:**
- **Chrome listings (23):** Wyx, Nosta, LockPad, ephemeral, Raindrop, BlockBeat, CALIBER, Xplore3, Solana Degen Radar, Safe CA, CryptoLens, Token Truth, QJUMP, Solana Token Inspector, AlphaPeek, TweetToTrade, XHunt, MemeRadar, Pyth Overlay for X, Tweet Bitcoin Price, Crypto Price Checker (CoinBrain), Jupiter Wallet, Phantom.
- **Sites and docs:** GMGN docs sitemap and X Tracker; bubblemaps.io; rugcheck.xyz; trade.padre.gg; the Genfinity Breakpoint recap.
- **Blocked or failed:** docs.axiom.trade returned 403. help.x.com (2 pages) returned 403. xscan.wtf returned a TLS certificate error. docs.gmgn.ai's extension page returned 404.

---

## CoinGecko endpoints

| Endpoint | Returns | Plan | History | Confirmed? |
|---|---|---|---|---|
| `GET /onchain/search/pools?query={ticker or address}&network=solana` | Pools matching pool address, token name, symbol or contract address. 20 per page. | All paid plans incl. Basic. Pages beyond 10 need Analyst+. | Current only | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{address}` | `price_usd`, `total_reserve_in_usd` ("the total reserve of the requested token only"), `fdv_usd`, `market_cap_usd` (null if unverified), volume, `launchpad_details`. `include=top_pools` and `include_composition=true` add pool base/quote balances. | All paid plans incl. Basic | Current snapshot plus 5m–24h windows | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{address}/info` | `holders.count`. `holders.distribution_percentage` with Solana keys `top_10`, `11_20`, `21_40`, `rest` (Beta, includes CEX/treasury wallets). `developer_address` and `developer_holding_percentage` (added 16 Jun 2026). `mint_authority`, `freeze_authority`, `is_honeypot`, `gt_score`, `gt_verified`. | All paid plans incl. Basic | Current snapshot only (`last_updated`) | Fields confirmed in docs. **Could not confirm** how many Solana tokens have `developer_address` / `developer_holding_percentage` populated; the changelog names no networks. Solana is not among the 16 networks losing holder data on 1 Dec 2026 (confirmed). |
| `GET /onchain/networks/solana/tokens/{address}/top_holders` | Up to **40** holders on Solana: rank, address, label, amount, percentage, USD value, explorer link. Optional `include_pnl_details=true` (avg buy price, realized/unrealized PnL). Beta. | Analyst+ | Current snapshot (`last_updated_at`), no history | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{token_address}/ohlcv/{timeframe}` | OHLCV from the token's **most liquid pool**. Second (1/15/30), minute (1/5/15), hour, day. `before_timestamp`, up to 1000 rows, max 6-month range per call. | Analyst+ | "September 2021 to present (depending on pool tracking start)" | Confirmed in docs |
| `GET /onchain/networks/solana/pools/{pool_address}/ohlcv/{timeframe}` | Same at pool level. `token` param picks base/quote/address. | All paid plans. Basic: past 6 months. Analyst+: full range. | Analyst: Sept 2021 to present, depending on pool tracking start | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{token_address}/pools` | Up to 20 pools per page with `reserve_in_usd` and `volume_usd` (m5–h24). Ranked by liquidity + 24h volume. | All paid plans incl. Basic per the endpoint overview. Pages beyond 10 need Analyst+. | Current only | Confirmed in docs |
| `GET /onchain/networks/solana/tokens/{token_address}/trades/range?from=&to=` | Trades inside an absolute window (≤30 days per call), cursor-paginated. Gives the actual first trade price after the post. | Analyst+ | How far back the window can go is not stated | Plan and 30-day span confirmed in the changelog and endpoint overview. **Could not confirm** history depth (endpoint page not opened). |
| `GET /onchain/networks/solana/tokens/{token_address}/holders_chart?days=7\|30\|max` | `[timestamp, holder_count]` only, no concentration history. Beta. | Analyst+ | Not documented | Confirmed in docs. **Could not confirm** depth. |
| `GET /coins/{id}/market_chart/range` (only for tokens with a CoinGecko coin ID) | Price, mcap and volume between `from` and `to` | Basic: 2 years. Analyst+: full range. `5m` interval param is Enterprise only. | Hourly from 30 Jan 2018. Auto 5-minute only for a 1-day range ending now, otherwise hourly for ≤90 days. | Confirmed in docs |

Data gaps that matter for this idea:
- **No historical concentration or developer data.** Top holders, the `distribution_percentage` and `developer_holding_percentage` are current snapshots. The card can say what these are *now*, not *at post time*.
- **No price-impact or sell-depth endpoint.** "Can liquidity absorb a sale" has to be derived from `reserve_in_usd` / `include_composition`, or from a non-CoinGecko source such as a Jupiter quote. Reserves do not describe depth near the current price in concentrated-liquidity pools. This is my inference and is not stated in the docs.
- **Freshness is undocumented.** The "Cache / Update Frequency" fields were blank on every page I opened.

---

## Hardest part

**Making the "bought when posted → worth now" number honest for Solana memecoins.**
- **Find the right mint.** A cashtag is ambiguous: ephemeral's own listing warns about same-ticker tokens, and `search/pools` returns many pools per ticker. Only an explicit CA or a launchpad link is unambiguous.
- **Price the post's timestamp correctly.**
  - Token OHLCV uses the token's *current* most liquid pool. For a pump.fun-style token posted before graduation, that pool's history starts at migration. You would have to go back through `launchpad_details` to the bonding-curve pool, or to `trades/range`.
  - I could not confirm that the bonding-curve phase is tracked as a pool with OHLCV.
  - CoinGecko's own changelog records an Oct 2025 bug where token OHLCV "returned data for the base token of the top pool instead of the requested token". That is the kind of error you would have to catch by hand.
- **Check it against reality.** Each figure needs hand-checked samples against a chart, because a wrong "+3,000% since posted" is worse than none.

The sell-depth line is a close second (see the data gaps above).

## Strongest objection

**"This is another token card on X, and the trade-button hook doesn't hold."**
- Wyx, Nosta, LockPad, ephemeral and Raindrop already show liquidity, holder concentration, developer status and even a sell-depth meter beside X posts.
- BlockBeat (2023) and CALIBER (2026) already show performance since a post.
- At least 8 Colosseum entries built X overlays without winning.
- This track's own example idea is a pre-swap token check.
- Most of these extensions have single- or double-digit user counts, which is weak evidence that users want this format.
- **The trade-button problem:**
  - The only source I could open says X's trade button sends orders to "a participating brokerage or exchange" for "supported" assets in the US and Canada. If those are mostly majors or stocks, developer holdings and holder concentration are meaningless for them. This is my inference; the supported assets are unverified.
  - People "tap" it in X's mobile app, where a Chrome extension cannot run. A judge outside the US/Canada may not see the button at all.

---

## Suggested scores

| Criterion | Score | Evidence |
|---|---|---|
| Usefulness | 2 | The user is nameable and memecoin shills are real. But the same signals are already free beside X posts in live extensions (Wyx, Nosta, LockPad, ephemeral), and most of those have 2–33 users. The trade-button audience is US/Canada and likely mobile, where an extension cannot run (Genfinity recap; supported assets unverified). |
| Finishability | 4 | None of the five constraints blocks it. No waiting time: post timestamps are in the past and OHLCV goes back to Sept 2021 per docs. No approvals: an unpacked extension reading the visible DOM needs no X API. No funds held. Data exists in confirmed endpoints. The two caveats: hand-verifying since-post prices for migrated launchpad tokens, and needing US/Canada access to show X's trade button in the demo. |
| CoinGecko data at work | 4 | Every number on the card maps to a documented CoinGecko field: token OHLCV with `before_timestamp`, `distribution_percentage` Solana buckets, `developer_holding_percentage` (added 16 Jun 2026), `top_holders` (40 on Solana), pools `reserve_in_usd`. The data drives the verdict rather than decorating it. |
| Differentiation | 2 | Only the since-post headline combined with the risk numbers is new. Each part ships in a live X extension (LockPad exit-liquidity meter, Wyx top-10, ephemeral DEV SOLD, BlockBeat since-tweet price). Xplore3 already showed top-10 and insider holdings on X in a 2025 Colosseum Consumer track entry. |
| Solana integration | 2 | Solana is the subject of the data, but the product reads CoinGecko over HTTP. There is no wallet, transaction, program or Blink in the core flow (the wallet flow is optional), and the Consumer track asks for "meaningful use of onchain data, wallets, payments, programs, Actions, or Blinks". |
| Demo story | 3 | "Scroll X, a shill post shows -92% since posted, developer holds 18%, a $500 sell moves price 35%" fits in 3 minutes. But it will look like other X overlays, and the trade-button framing depends on access I could not verify. |
| Attention | 3 | A "bought when this was posted → worth $8 now" card on a viral shill is the kind of thing people screenshot, and XSCAN ships shareable "Flex Cards" for the same reason. I found no opened evidence of such screenshots spreading, so no higher than 3. |

---

## What you could not verify

- **X's trade button:**
  - Which assets it supports (stocks, majors, arbitrary Solana tokens?).
  - Whether it appears on desktop web or only in the mobile apps.
  - Which partners execute the orders.
  - The only source opened is the Genfinity Breakpoint recap, which names no assets, chain or partner. help.x.com returned 403, and no web search was possible. **This is the premise of the idea and it is unverified.**
- **No general web search was run** (budget exhausted before this task). Blog posts, X threads, Product Hunt or Medium write-ups about "price since tweet" or "token card on X" tools were not searched. A larger product than the ones listed could exist and I would not have found it through site search alone.
- **Official extensions from Axiom, GMGN, Photon, BullX, Birdeye, DexScreener:** store searches showed only unofficial ones. docs.axiom.trade returned 403. GMGN docs show only an in-terminal X Tracker. Whether any of these terminals mark tweet times on charts or show developer holdings next to posts on x.com is unverified.
- **Solscan, Step Finance, Squads:** not checked.
- **CoinGecko developer-holding coverage on Solana:** how often `developer_holding_percentage` is populated, and whether bonding-curve (pre-graduation) phases have OHLCV under the token or a separate pool.
- **History depth** of `trades/range` and `holders_chart`.
- **Data freshness:** update and cache frequency for token info and top holders (blank in docs).
- **Live status of XSCAN** (xscan.wtf TLS error) and whether the Colosseum "XHunt" entries are the same team as the 10k-user XHunt extension.
- **Claims in Chrome listings** are the developers' own. I did not install or run any extension.
- **Other Long Tail entries:** submissions are not public. GitHub search found 17 "long tail hackathon" repos created on 1 Dec 2026 and none is an X overlay, but entrants who have not pushed code yet, or who use different words, would not show up.
