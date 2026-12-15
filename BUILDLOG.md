# Build log: token map (Long Tail hackathon)

Purpose: a running record for the blog article and X post about how and why this was built.
Rule: add an entry whenever something is decided, tested, found, or abandoned. Record the number, the date, and the reason.
Times are Tbilisi time.

## How to add an entry

```
### YYYY-MM-DD HH:MM  Short title
What was done:
Result (with numbers):
Decision and why:
Worth keeping for the write-up: (a screenshot, a quote, a surprise, a mistake)
```

## Decisions at a glance

| Date | Chosen | Chosen over | What decided it | What would have reversed it |
|---|---|---|---|---|
| 2026-12-04 | Attribution "Data provided by CoinGecko", linked to coingecko.com | "Data by CoinGecko" | CoinGecko's attribution guide lists "Data provided by CoinGecko", not "Data by CoinGecko" | The guide accepting "Data by CoinGecko", or CoinGecko asking for another form |
| 2026-12-04 | Next.js 16.4.6 and deck.gl 9.4.1 | The newest releases | The newest releases were only days old | A bug fix or feature needed from the newer releases |
| 2026-12-04 | Two-part hub rule: on more than 500 tokens unless 50%+ of its tokens sit in one community holding under 5% of all tokens; or on 20 to 500 tokens with under 50% in its top community and 10+ communities touched (361 hubs) | Spread rule for every wallet on 20+ tokens (269 hubs); 4+ or 5+ shared wallets; a 1,000-token cap | The spread-only rule was estimated at 33,751,625 links, above the 25 million limit; the two-part rule was estimated at 3,886,830, under the 8 million stop line | An estimate above 8 million links, or cores that do not hold up across cutoffs (ARI 500 vs 250: 0.8848; 500 vs 1000: 0.8734) |
| 2026-12-04 | Core 1 split at Louvain resolution 8.0 (212 sub-cores) | Resolutions 2.0 and 4.0 | Highest mean pairwise ARI over 10 seeds: 0.6899, against 0.6818 and 0.6422 | Another resolution with a higher mean ARI |
| 2026-12-04 | Developer lookups for whole cores of 20-599 tokens, smallest first | Sampling inside cores | The 6,000-call budget covered 56 of 76 such cores fully (5,835 calls used) | A larger lookup budget |
| 2026-12-04 | Name masking with the obscenity package plus the LDNOOBW English list, applied in build-data | LDNOOBW list alone; masking in the browser | The list alone missed run-together names; masking at build time keeps the original names out of the shipped files | A maintained list that catches run-together and spaced-out names on its own |
| 2026-12-04 | Core 2 as a sub-core of core 1 | Core 2 as its own core | At cutoff 250, 98.8% of core 2 sits in core 1; at 1,000, 99.7% | Core 2 staying a separate core at the other cutoffs |
| 2026-12-04 | Stable sub-cores (same sub-core in 8+ of 10 runs) | Sub-cores from the single best run | The best run's sub-cores had a mean ARI of 0.6899 across seeds; stable sub-cores keep only what repeats | Sub-cores that agree across seeds without the 8-of-10 filter |
| 2026-12-04 | Pool-level daily OHLCV (listing pool + migrated pool, summed per day) | Token-level daily OHLCV | In the 3-token test the token-level endpoint returned one pool only and missed bonding-curve history | A token-level endpoint that covers a token across graduation |
| 2026-12-04 | Second pool = launchpad's migrated destination pool (6,807 calls) | Also fetching a different saved top pool (332 tokens) | The 60,000-call budget | A larger call budget |
| 2026-12-04 | Quote-side liquidity from /pools/multi?include_composition=true | The "reported liquidity not verified" flag for every token | The endpoint returns both sides per pool: 41,731 tokens got a SOL/USDC/USDT-side value | The endpoint not returning composition |
| 2026-12-05 | $1 basis for labels, token colours and the core list's 7-day share; any-volume columns kept in the details | Any volume | On any volume 49,514 of 50,000 tokens fall in within_7d; 2026-11-25 is the last trading day of 22,499 tokens, with median volume that day of $0.03 | Any-volume shares that differ between cores |
| 2026-12-05 | median_life_days (first to last $1+ day) | median_life_minutes | Daily candles resolve days only; minute timing comes from the part D sample (median_launch_span_minutes) | Minute candles for every token |
| 2026-12-05 | Token history on chain = signatures of the mint, the listing pool and the migrated pool | The listing pool only | pump.fun launches trade on a bonding curve that is not among the saved pools; the mint appears in every such trade | Saved pools that include the bonding curve |
| 2026-12-05 | First-minute buy size from the pool side of the transaction; the signer's total spend shown next to it | The signer's SOL outflow | The signer's outflow includes tips: in a 31-buy check, 8 differed by more than 20% | Signer outflows that match the pool side |
| 2026-12-05 | Solana RPC at 4 calls per second with 4 workers | 6 calls per second | 6 per second drew 41 HTTP 429 responses in about 530 calls | 429 responses at 4 per second as well (none came) |
| 2026-12-09 | A signer that received the token counts as a buyer when the pool side only gave tokens | Only signers whose own SOL change shows the buy | 3,730 first-60-second buys of about 0.00002 SOL (old 3,269, mid 441, core1 20) were left without a side by the account-rent adjustment | Those transactions turning out not to be buys |
| 2026-12-09 | Funding: up to 40 tries per core | Up to 15 tries | In cores 3, 8 and 11, 14 of the first 15 buyers tried had over 10,000 signatures | A way to trace wallets with over 10,000 signatures within the call budget |
| 2026-12-05 | Related cores = pairs above their own 99th percentile of 200 shuffles of token-to-core labels (core sizes kept) | Pairs sharing 5+ names | 835 pairs share 5+ names, against a shuffled average of 1,513.9; 251 pairs are above their 99th percentile, against 20.2 by chance | Shuffled counts far below the real ones, which would make a fixed cut safe |
| 2026-12-05 | Out-of-time hub cutoffs scaled to the training set (278.34 and 1,391.7 tokens) | The full run's 500 and 2,500 | 500 and 2,500 are 1% and 5% of 50,000 tokens | Hub cutoffs set in absolute tokens rather than shares |
| 2026-12-05 | Matched and unmatched test tokens also compared within wallet-count bands | The age-binned comparison only | Matched tokens have a median of 50 kept non-hub wallets, unmatched 4 | Similar wallet counts in both groups |
| 2026-12-05 | 30-day age filter built in the browser from creation_time; colours and legend order stay based on all ages | A new build column; re-ranking colours for the 30-day view | creation_time already reaches the browser in points.bin; colours do not change on toggle | A filter that needs data the browser does not have |
| 2026-12-09 | "buy" allowed when it describes an on-chain purchase ("first-minute buy"); banned as advice | Avoiding the word everywhere | The night brief bans "buy" but also asks for "first-minute buy" and "wallets that repeatedly buy at launch" | The owner saying the word must go entirely |
| 2026-12-09 | Git: data/derived committed; data/raw, research/**/raw, virtual environments and .env* ignored; pre-commit hook runs the key scan | Ignoring data/derived | The README test needs data/derived to rebuild the site; the largest derived file is 42 MB | Files over 100 MB in data/derived |
| 2026-12-09 | Night chain read at an adaptive rate (start 5/s, 3 to 6/s) with a separate ledger per job | A fixed 4/s or the allowed 8/s | 6/s drew 429s in the proof round; two jobs share the provider tonight | 429s at 3/s |
| 2026-12-09 | Night sample per core: tokens tried in the proof round first, then a new seeded random order (random.Random(7000 + core)) | Redrawing the whole sample | Reuses 126 tokens already read at no cost; the continuation is still a random draw | A need for one seed across both rounds |
| 2026-12-09 | Families = Louvain communities of the core-pair graph (seeds 0-9, best modularity) | Connected groups of the pairs | Connected groups chain 60 cores and 34,585 tokens into one group | Pairs that do not chain |
| 2026-12-09 | First-minute buyer overlap = shared wallets / smaller pool, at least 3 shared wallets | Overlap over the larger pool or the union; no floor | Small pools would join on 1 or 2 shared wallets | Pools large enough that the floor never binds (it removed 0 pairs in the first pass) |
| 2026-12-09 | Live lookup: ascending-order provider method, light first call then parallel slot ranges | Paging the history from the newest end | Paging needed up to 304 calls (151 s) and could not read tokens over 30,000 signatures; slot ranges answered 10 of 10 tokens in 1.45 to 9.67 s with 2 to 5 calls | The provider dropping the method from the free plan |
| 2026-12-09 | Live lookup runs in the local preview server, calling the tested Python parser | A Next.js server build, or a JavaScript port of the parser | Keeps the static export and reuses code that matched the proof round exactly | A deploy that needs the lookup online (needs the key on the host: owner's decision) |
| 2026-12-09 | Fee comparison cut | Pulling a batch now | No batch of tokens launched 27 Nov to 2 Dec was pulled; the brief says not to attempt it | A saved batch turning up |
| 2026-12-09 | "Wallet pool" = a confirmed core's linking wallets (kept non-hub wallets on 2+ of its tokens); the per-core field formerly called wallet_pool (all kept non-hub wallets on the core's tokens) is replaced by linking_wallets | Keeping the broader count | The owner's framing change defines the pool as the wallets tying a confirmed core together; changed at 01:50, before the site used it | A pool definition that includes one-token wallets |
| 2026-12-09 | A pool is "seen on" a launch when 5 or more of its wallets are among that token's first-minute buyers | 1 or more wallets | Large pools (core 3: 2,043 wallets) would count almost any launch with 1 shared wallet; 5 matches the census rule in the brief | A pool small enough that 5 is rarely reached |
| 2026-12-09 | "Seen buying at launch" = among first-minute buyers of any token read from the chain (not only the core's own) | Only the core's own tokens | Pools share wallets across cores; both counts are kept in wallet_pools.csv | |
| 2026-12-09 | Bot-pattern rules fixed before the numbers: top 5 exact SOL amounts hold 50%+ of buys; median wallet age at first buy under 1 day; under 25% of pool wallets ever sold | Judging after seeing the numbers | Avoids fitting the rule to the result | |
| 2026-12-09 | Ever sold from CoinGecko's saved top-trader records (total_sell_count) | Reading each wallet's history on chain | No calls; covers the wallets that have a record on the core's tokens | Too few pool wallets with records |
| 2026-12-09 | Landing intro as a collapsible band above the map; on short windows the page scrolls and the map keeps at least 520 px | A panel over the map | At 1024x768 an overlay left the map 230 px | A shorter intro |
| 2026-12-09 | Launch chart: grouped columns of shares per half-decade USD bin on a log axis, confirmed cores pooled against core 1 | Overlaid lines; two small charts | The data comes in bins and side-by-side shares compare directly | Distributions that overlap heavily |
| 2026-12-09 | Families take colour slots 1-5 in a fixed order, with map labels and click-to-highlight | Folding families 4-5 into "other" | No 4- or 5-colour set passed the colour check for scatter maps (worst pair: orange vs yellow at 10.6, against a floor of 15) | Three or fewer families, or a palette that passes |
| 2026-12-09 | Start-here and comparison cores picked from the data at build time | Typed core ids | The data is recomputed after the night chain read | |
| 2026-12-09 | trailingSlash and plain links between pages | Next's Link component | The static server returned 404 for /methods and for Next's page-data files | A host with rewrites |
| 2026-12-09 | manifest.version is a hash of the output files, not the build time | The build time | The numbers audit rebuilds the data and compares it with the shipped files | |
| 2026-12-09 | Live check reads the first minute from the chain first, CoinGecko trades as the fallback | CoinGecko trades first for tokens under 24 hours (the owner's brief) | On a new token CoinGecko's trades showed 38 buys by 3 buyers where the chain showed 5 buys by 2: same-transaction buy-and-sell round trips appear as trades | The owner preferring the brief's order (listed under Needs Kote) |
| 2026-12-09 | Creator = fee payer of the transaction that initializes the mint | Fee payer of the earliest successful transaction | Same-second transactions were ordered by signature text, so the saved creator was another wallet in 110 of 317 reads | |
| 2026-12-09 | Night read from 02:20: first-minute transactions in batches of 100 (ascending-order method, same transactions), creator's first sell moved to the creator fix | One getTransaction per transaction and the old creator search | About 150 calls per token for the first minute and 50 for a creator search that used the wrong creator a third of the time; 39 of 39 batched transactions parsed identically | Batched transactions parsing differently |
| 2026-12-09 | Repository-relative paths (analysis/common.py, data/scripts/pull.py) and psutil in requirements.txt | A fixed D:\gecko root | The clean-clone README test failed on a missing psutil, and the fixed root made a clone read the original folder's data | |
| 2026-12-09 | Project name "Cutouts" | "Token Map" | Named by the owner at 02:40 | |
| 2026-12-09 | GitHub repository kotebibo/cutouts, private, every commit pushed by a post-commit hook | Public; pushing by hand | The owner asked for a remote and pushes from now on; public visibility publishes everything at once and is left to the owner | The owner making it public |
| 2026-12-09 | Brotli/gzip, ETag and long caching in the local server; map points drawn one frame before labels | Changing the data files | Map shown in 638 ms instead of 2,291 ms (median of 5, cold cache); bytes before the map 2,356,380 instead of 7,178,503; no data rebuild, no number risk | A host that cannot compress |
| 2026-12-09 | ESLint 9.39.5 with eslint-config-next 16.4.6; no-html-link-for-pages off | ESLint 10 | eslint-plugin-react supports ESLint up to 9; plain links between pages are deliberate (static server) | Plugin support for 10 |
| 2026-12-09 | Static host answers dataset tokens from the 2 Dec snapshot and says there is no live read for other tokens | Telling visitors to run npm | Visitors cannot run npm; the README keeps the developer steps | Hosting the lookup route |
| 2026-12-09 | Judge review read-only, fixes by a separate agent after the quality loop | Fixing during the review | Two agents editing web/ at once would collide | |
| 2026-12-09 | Held-out check of the pools on tokens never read before (A: 5+ pool wallets in top lists; B: none, nearest in creation time) | Only in-sample examples | The judge noted the badge and pools were only shown on the tokens that defined them | |
| 2026-12-09 | Lookup: the first minute from the chain first; CoinGecko trades only when the chain read fails (token under 24 hours) | CoinGecko trades first for tokens under 24 hours (the owner's spec) | On one new token CoinGecko's list gave 3 buyers and 38 buys against the chain's 2 and 5. It lists one side of transactions that buy and sell at once: one wallet shows 33 buys and 26 sells in 59 transactions, none of which changed its token balance | A CoinGecko field that marks such transactions, or the RPC budget running out |
| 2026-12-09 | Lookup gap fix: a second light call (status succeeded, slot >= last listed, blockTime <= t0 + 60) when the 1,000-signature list ends inside the first minute | A final full call after the last listed blockTime | The gap token's first minute holds 1,507 transactions (132 successful) and the list ended at t0 + 10 s; the second call listed all 132 | The provider ignoring the filters (tested: 132 returned, all successful, all inside the minute) |
| 2026-12-09 | "Too large" = more than 1,000 successful first-minute transactions | Counting failed transactions too | Counting the gap token's 1,507 transactions (132 successful) would turn it away | Failed transactions mattering for the buyer count |
| 2026-12-09 | Lookup creator = fee payer of the earliest successful transaction in chain order | Same-second transactions ordered by signature (the saved reads) | In 80 of 247 saved reads the saved creator is not the wallet that initialized the mint | |
| 2026-12-09 | Lookup static fallback: 64 files keyed by an address hash (FNV-1a mod 64), numbers only, no token names | One file per first character; shipping names | Base58 letter case collides on case-insensitive file systems; the site masks names at build time | |
| 2026-12-09 | Lookup route bound to 127.0.0.1, refusing cross-site requests, with 60 live lookups per hour in all | Listening on all interfaces | The route spends the RPC and CoinGecko budgets; the reviewer found that other pages could trigger it through the browser | Hosting the route for other visitors (then a proxy-aware limit) |
| 2026-12-09 | Wallet page ships wallets on 2+ dataset tokens plus every pool wallet and read-token buyer (225,787 of 787,564); wallets with only k stored as sorted 32-byte keys + uint16 k | Every wallet; base58 JSON for all | Every wallet in JSON would be about 39 MB; JSON-only for the 2+ set made the extras 26,992,897 bytes, binary keys 23,594,992 (target under 25 MB) | A larger size budget |
| 2026-12-09 | Buyer rows (k, pools, first-buy signature) stored per token in token_static/ | Looking each buyer up in the wallet files from the card | The core 3 example has 395 first-minute buyers, which would fetch nearly all 256 wallet files | Cards with only a few buyers |
| 2026-12-09 | First-minute signatures recovered from data/raw/rpc into launch_buy_sigs.parquet, checked row by row against launch_buys.parquet | Reading the chain again | 775 of 775 tokens and 65,817 of 65,817 buys matched; 273 of 273 creator first sells found; no calls | A token whose rows do not match (it then gets no signatures) |
| 2026-12-09 | A count of buyers links to the card's buyer list, where each row links its transaction | Linking a count to a single transaction | A count is backed by many transactions; the list shows every one | |
| 2026-12-09 | Share image drawn on a canvas in the browser; og images made by drawing the same canvas in headless Chrome (npm run og) | An HTML-to-image library; server rendering | No new dependency; the copied image and the og image are the same drawing; the site stays static | A host with server rendering (per-token previews) |
| 2026-12-09 | og:image URLs built from SITE_URL at build time | A hard-coded host | No production host is fixed; without SITE_URL Next.js writes http://localhost:3000 | A fixed production URL |
| 2026-12-09 | lookup.py SCHEMA 3: raw first minutes cached before it are read again | Reusing them | They have no signatures | |
| 2026-12-09 | Judge round 1 site fixes: summary line and timeline first on the card, under-$1 tile beside the sub-cent tile, random dataset token, named example chips, typed core-panel stats, core 12 liquidity line | Keeping the round-1 card | The judge: the card never said what a pool hit means, and sub-cent buys do not separate a pool launch from a typical one (the under-$1 share does) | |
| 2026-12-09 | Census probe passed (first minute recovered for 44 of 50 pools, 88.0%), so the census ran on 3,000 pools | Stopping at the probe | The brief: stop only if under half are recovered | |
| 2026-12-09 | Census section added to the methods page with rule constants for its thresholds | Leaving the census in the report only | Part E's result says the pools did not show up in new launches; leaving it off the site would hide a result | |
| 2026-12-09 | Deploy: the built static site (web/out) as a static Vercel project "cutouts" in team mercato; production https://cutouts-henna.vercel.app; SITE_URL set for absolute og:image URLs | A Next.js build on Vercel; hosting the lookup route | No keys leave the machine; the lookup route would need the RPC and CoinGecko keys on the host (owner's decision) | The owner putting keys on a host |
| 2026-12-09 | "Out-of-sample check (tokens not read before, same cores)" with the same-core count stated (97 of 100) | "Held-out check" | Judge round 2: 97 of the 100 group-A tokens belong to the core whose pool they matched, so the check is not independent of the pool definition | Pools rebuilt from older tokens and tested on other cores' tokens |
| 2026-12-09 | Sellable liquidity on core panels with $0 for tokens without a SOL, USDC or USDT side (core 1: $0.69, 70.3% under $100) | The fix-round median over tokens with such a side ($50.58, 39.0%) | Same label, two definitions; the report and the methods page state the $0 rule | |
| 2026-12-09 | Random button over the read tokens with at least one first-minute buyer | Tokens with 5+ pool wallets in their top lists | Judge round 2: on the static site only 45 of 1,000 picks showed a first minute | Live reads on the hosted site |
| 2026-12-09 | 30-day default view kept | All ages by default (judge round 2) | The owner asked for the 30-day default in the proof round; links to a core switch to all ages | The owner changing the default |
| 2026-12-09 | Draft placeholders filled with keys of any letter case | The lower-case-only pattern | Keys like holdout_A_buyers were left unfilled and not reported as missing | |
| 2026-12-09 | Reframe: one-line description "See which wallets bought in a token's first minute, and where else they have shown up." in one constant (SITE_DESCRIPTION) used by metadata, landing, share image and README | "A check for bought crowds, with the map as its evidence" | The owner's reframe; the bot check found none of the three traces and the census no known pool in new launches | |
| 2026-12-09 | "Holder and buy counts can be bought." removed from the methods page too | Keeping it there (it was allowed on landing and methods) | It belongs to the removed framing ("and similar"); the bot-check and census sections stay as they are | The owner wanting it back |
| 2026-12-09 | Fee study sampled on the chain: random one-minute windows, every creation in a drawn minute, cluster bootstrap for 95% ranges | CoinGecko's pool listing by creation hour | The listing drops pools with no recent trades, and the before-period launches had 9 to 19 days to drop out against 1 to 3 days | |
| 2026-12-09 | Pump.fun creations found through its mint-authority account; the other launchpad's by scanning its program's transactions | One method for both | The mint-authority account appears only in Pump.fun creations; Meteora DBC has no creation-only account, so its creations are found among all its transactions | |
| 2026-12-09 | Fee study reads every first minute with the token check's reader, with no 2,000-transaction skip | The night read's union history with the skip | The skip would drop more of the older launches, which have had longer to collect transactions | |
| 2026-12-09 | Subline figure $0.0047 over 67 launches (the regular seen on the most read launches, its median first-minute buy) | The brief's $0.004 | The data gives $0.0047 for that wallet (research/launchmap.md); the brief said to use the real figure | |
| 2026-12-09 | The subline's wallet is a regular (67 launches), not the wallet seen on the most launches overall (356, median $0.0010) | The overall maximum | The overall maximum is a hub wallet on 7,223 tokens in the saved lists, which the map leaves out; the copy introduces regulars | The owner preferring the overall figure (both are in the report) |
| 2026-12-09 | "Regulars" in user-facing copy for the pool wallets; internal fields and wallet_pools.csv keep their names | Renaming files and fields | Copy change only; the audit and scripts keep working | |
| 2026-12-09 | Auto-push hook disabled; commits stay local | Pushing every commit | The owner will push and deploy after reading the report | |
| 2026-12-09 | Funding: first incoming SOL within the first 25 transactions of each wallet, read with one ascending call; known exchange or hub = map hub or CoinGecko-labelled address; creator links checked in the first 25 transactions of each wallet and funder | Full wallet histories | One call per wallet keeps 1,000 wallets well inside the 60,000-call budget; the limit is stated in the report | |
| 2026-12-09 | Fee sample: pool all creations of random minutes (at least 3x the count and 100 minutes), then a simple random sample | Every creation of each drawn minute until the count | Pump.fun creates about 34 tokens a minute, so the first run's 300 launches came from 9 minutes; the 95% ranges would rest on 9 clusters | |
| 2026-12-09 | The two chain studies run one after the other at 3 calls/s | Running both at 4/s at once | Together they drew 60 rate-limit answers and the funding study stopped itself | |
| 2026-12-09 | Hosted lookup as a plain-JavaScript Vercel function reading static data over HTTP | TypeScript in the Next build; bundling the data | Keeps the static build unchanged and the function bundle at 0.2 MB | A server build of the site |
| 2026-12-09 | Shared rate limits and caps in Upstash Redis when configured, per-instance memory otherwise (stated in a response header) | Requiring a store | No new account was to be created; the owner can add the free store (steps in docs/hosted-lookup.md) | |
| 2026-12-09 | Each RPC call reserved against the daily cap before it is sent | Counting after the lookup | The cap cannot be overshot (tested at exactly 1 call) | |
| 2026-12-09 | Report-style rounding on the site (half to even on the stored value, like Python) | JavaScript toFixed | 18.25 showed as 18.3 where the report says 18.2 | |
| 2026-12-09 | Production build fails without SITE_URL (Vercel production domain as fallback) | A warning only | A missed warning ships share images pointing at localhost | A CI that cannot set environment variables |
| 2026-12-09 | Rendered-page check: Node captures pages in headless Chrome, Python checks the numbers | An all-Node check | Reuses the facts and rules code already in Python | |
| 2026-12-09 | Pool-free summary placed against core 1's per-launch spread (120 launches read) | The pooled 10.9% share | A position needs a per-launch distribution | |
| 2026-12-09 | Map default all ages, confirmed cores outlined with a light disc under each dot | 30-day default; rings over dots | The brief; a disc under the dot hides no other dot | |
| 2026-12-09 | Redesign world: the observatory record (paper ground, carbon ink, recording-red pen for regulars and confirmed cores, channel-blue pen for core 1) | The dark analyst-tool look; the alternates in research/design-direction.md (punched card, photo-finish) | Impeccable seed roll (10b3e7f5, index 5) with the owner away; it maps the product truth (the same wallets in every first minute) onto a form that draws it | The owner choosing an alternate or the category standard in the morning |
| 2026-12-09 | Type: Barlow (text), Barlow Semi Condensed (record headings), Martian Mono (figures), self-hosted by next/font | System UI fonts | Instrument-panel grotesk and typed bulletin figures fit the world; tabular mono keeps columns still | A licensing or load-time problem |
| 2026-12-09 | Map colours re-validated on paper: 8 slots 3:1+ on the atlas sheet, CIE76 dE 26+ normal, 11+ deuteranopia; red kept out of the slots | Reusing the dark-theme slots | The dark slots fail on a light ground; red is reserved for the confirmed cores' outline | A dark atlas |
| 2026-12-09 | Landing as a long page: headline and check beside the helicorder sheet, the answer full width under it, then three records, the chart and the map | The collapsible intro band over a full-height map | The first viewport has to carry the finding; the map is the evidence, not the opening | Owner feedback that the map must open first |
| 2026-12-09 | Hero sheet drawn from data (67 launches of the most-seen regular, analysis/n18_hero.py); the default share image draws the same rows | An illustrative pattern | Every mark on the site is data | |
| 2026-12-09 | Detector findings fixed: side-stripe card borders replaced by a needle-stroke mark and a key square; the map's decorative grid removed | Keeping the left bars and the graticule | Both read as generated-UI tells and the grid had no coordinate meaning | |
| 2026-12-09 | Verify compares text figures case-blind | Exact match | CSS capitals on the confirmed stamp change the rendered text, not the value | |
| 2026-12-09 | The one wallet shown as a ringed mark per row joined by a red thread; stroke heights kept on the USD scale | A full-swing stroke for the wallet (the reviewer's suggestion) | Height encodes buy size; a full swing would misstate its $0.0047 buys | |
| 2026-12-09 | One needle-stroke scale (components/observatory/needle.ts) for the sheet, the card's traces and the share image | Dots sized by USD on the card and share image | Finish review: one mark for a buy across surfaces | |
| 2026-12-09 | Full-page review captures stitched from frames at a fixed window | Resizing the window to the page height | The resize stretched every vh unit (map band 3,324 px instead of 523 on a phone) | |
| 2026-12-09 | DESIGN.md written after the build, from the shipped code (impeccable documenter on degraded instructions) | Writing the rulebook before building | A rulebook written after the build describes what shipped | |
| 2026-12-09 | Fix the documenter's 4 defects (selection side stripes, seismology word in an accessible label, CSS-drawn flag, rounded bars), then re-document | Recording them as known defects | Owner rules: no side stripes, seismology never in on-screen words | The owner allowing a side stripe to mark a selection |
| 2026-12-09 | The map on its own page (/map/); the landing ends with a band that opens it; old /#c= links redirect to /map/#c= | The map as the landing's last section | Owner request; the landing also stops loading the map's code and data | |
| 2026-12-09 | Share-image chain of 40 figures: amber = regulars / first-minute buyers x 40, rounded, at least 1 amber when there is any regular and at least 1 outlined when any buyer is not a regular | One figure per wallet; plain rounding | One figure per wallet does not fit (395 first-minute buyers on the Goku example); plain rounding turns 1 of 12,345 into 0 amber figures | A chain long enough for one figure per wallet, or the owner preferring plain rounding |
| 2026-12-09 | No-buyer share image: the chain all outline in the quiet grey (#9AA3AF) | Light-blue outlines | Light blue means new faces, and a first minute without buyers besides the creator has none | The owner wanting hollow figures in one colour everywhere |
| 2026-12-09 | Map colour slots on the dark ground: #406bce, #b3329d, #8c9510, #137c5d, #a970fc, #c87993, #cc2631, #17a4ca, found by a search over all pairs with amber as a ninth member, then ordered so groups lying close on the map get the most distinct pairs | Re-stepping the light-paper slots; picking by eye | The dataviz validator (dark mode, surface #0e1116) passes on adjacent and all pairs: worst normal-vision dE 15.9, worst protan/deutan dE 8.5, contrast 3.48:1 or more; every slot at least dE 17.8 normal / 9.8 CVD from amber | A slot under 3:1 or under the 15 / 8 floors after a ground change, or the owner wanting orange or yellow hues back in the slots |
| 2026-12-09 | Confirmed groups on the map: an amber ring under each point and amber label chips (near-black text) | The red ring and red-framed labels | Amber always means "regular" in the brief, and these are the groups whose first-minute buyers recur | The owner reserving amber for wallets only |
| 2026-12-09 | Map card buttons ("Open group page", "Check this token") quiet: panel fill, 1px control edge | Amber buttons as on the home page | On the map amber marks the confirmed groups; an amber button beside them would read as "regular" | The owner wanting the amber primary on every page |
| 2026-12-09 | Activity colours: blue for recent (#5cc8ff within 7 days, #2f7ff0 8 to 30 days), grey #5d6573 older, coral #e2584f none | A green ramp for recent activity | Green for 8 to 30 days against the older grey fell to dE 12.3 normal and 6.4 CVD; the blue set's worst pair is 15.8 normal and 9.0 CVD | A status meaning (good / bad) attached to activity |
| 2026-12-09 | Group card sentence: "N% of the first-minute buyers read on its tokens are regulars." (share_buyers_recurring), or "No token of this group has been read from the chain yet." | The analysis label (a comma list of numbers) | One sentence that says what the group's launches show, in the brief's words | The owner preferring the regulars count (pool wallets) for confirmed groups |
| 2026-12-09 | components/CoreList.tsx deleted | Keeping it unused | Nothing imported it once the map dropped it; the groups list lives at /groups/ | Another page needing the old list |
| 2026-12-09 | Group page big numbers by state: confirmed = tokens, regulars, median first-minute buy; read, not confirmed = tokens, recurring first-minute buyers (share), median first-minute buy; read with no first-minute buyers = tokens, first-minute buyers, linking wallets; not checked = tokens, linking wallets | The same three numbers on every group page | pool_wallets is null outside the 9 confirmed groups, and groups 12 and 83 (tokens read, 0 first-minute buyers) would show n/a twice | The owner wanting one fixed set of numbers on every group page |
| 2026-12-09 | Group page sellable figures from core_profiles.json (pUsd, pPct), marked median_sellable and share_sellable_under_100 | cores.json's _calc columns through shareStat, as the map panel did | Group 85: 82.4% in the profile against 82.3% from cores.json's 0.8235 (rounded twice); the profile values match research/profiles.md and, for the 11 cores in research/launchmap.md's liquidity table, that table too | The audit requiring the cores.json values |
| 2026-12-09 | "Linking wallets" (fold and big number) for groups without the confirmed pattern; "Regulars" only for confirmed groups | Calling every group's linking wallets its regulars | lib/launch.ts: the linking wallets are a core's regulars only when it has the badge (pool_wallets) | The owner calling every group's recurring wallets regulars |
| 2026-12-09 | Groups list sorted by real header buttons (aria-sort); tag order Pattern confirmed, Not confirmed, Not checked, ties by tokens | Links or a select for sorting | The brief asks for real buttons in the header with aria-sort | |
| 2026-12-09 | Owner's Cutouts brand and page split (dark ground, amber = regulars, Space Grotesk/Inter/JetBrains Mono; Home, /token/<address>, /map, /groups, /methods) | The observatory-record design | Owner brief: one question per screen, the answer before the explanation | |
| 2026-12-09 | /token/<address>/ served by one prebuilt shell (/token/_/) plus the three examples, via a host rewrite (public/vercel.json) and the same rule in scripts/serve.mjs | Prebuilding 50,000 token pages; a query-string URL | Static export cannot build every address; tested: the URL stays, the router reads it, links navigate | A server build of the site |
| 2026-12-09 | Verdict from a fixed set: regulars >= 50% of first-minute buyers 'This crowd has been here before.', above 0 'Mostly new faces, some regulars.', 0 'Mostly new faces.', plus no buyers / no first minute | A score or a sliding wording | Owner asked for a short fixed set chosen by the data, neutral wording; 50% is a display rule (lib/rules.ts VERDICT_REGULARS_MIN_PCT) | Owner choosing other cut-offs |
| 2026-12-09 | Comparison bars on the result page in neutral inks (this token light grey, group 1 median grey outline) | Amber for this token | Amber always means regulars in the brief | |
| 2026-12-09 | Primary buttons (Check, Check another token, Open on the map) amber with #141413 text | Neutral primary buttons | The brief names amber as the accent and gives the text-on-amber colour | Owner reserving amber for regulars only |
| 2026-12-09 | Home headline kept as written ('Who bought in the first minute?') | Rewording to avoid 'bought' | The owner gave the headline verbatim; the 'never bought' rule is applied everywhere else | Owner rewording the headline |
| 2026-12-09 | Verify opens every folded row before reading a page, and derives the histogram table's and snapshot tokens' figures | Leaving folded detail unaudited | Detail moved into folds must stay checked | |
| 2026-12-09 | Dots on the 67-launch chart (How it works) instead of needle strokes | Needle strokes | The brief's rule needs solid vs hollow, which a stroke cannot show | Dots unreadable at phone width |
| 2026-12-09 | DESIGN.md replaced for the Cutouts brand (written from the built code) | Merging with the observatory DESIGN.md | The owner's brief replaced the whole look; a merge fits only if old visual decisions survived | |
| 2026-12-09 | Fix the documenter's defects before handing over: 44px targets (Copy, group chip, buyer-list buttons, table toggle, map legend rows, Fit), no amber on fold/card hover or invalid input, card detail headings in sentence case, figures in Space Grotesk, no blue square on the group 1 block, map panel text 15px | Recording them as known defects | They break the brief's quality list (44px, amber means regulars, body 15 to 19px) | |
| 2026-12-09 | Exchange or service funder = a hub or CoinGecko label, or 10,000+ transactions, 100+ distinct recipients in a sample of its history and under 25% of them in the dataset (fixed before the run) | Labels only; transaction count only | Solscan's pages and API answered 403 to a script, so labels alone would judge almost nothing; a busy wallet is not a service unless it serves wallets outside the dataset | Readable public labels, or a funder that pays out through a program (its direct-transfer count would miss it) |
| 2026-12-09 | Funder sample counts direct (top-level) transfers only | Every transfer in the transaction, inner ones included | A swap sends SOL to a different bonding curve or pool per token, which would count as many recipients and make a trading wallet look like a service | A distributor that pays through a batching program |
| 2026-12-09 | Wider trace: 400 regulars at random per group (seed 19), apart from the first study's 50 | Every regular | The brief's cap; the groups have 827 to 1,955 regulars; 3,181 RPC calls of the 40,000 allowed | A budget for all 4,554 regulars |
| 2026-12-09 | Group pages: groups 16, 17 and 22 show the 400-regular trace, the other six the first study's 50; a group reads "funded by many wallets" when its top three funders funded under 50% | One sample size everywhere; a sentence for every group | Only three groups were traced wider; the six spread groups sit at 6.0% to 28.0% and the three at 74.8% to 93.5%, so any cut between 28% and 74% splits them the same way | A tenth group between 28% and 74% |
| 2026-12-09 | Map fit: fix the map page's box (desktop: main may shrink to the window) | Recomputing the fit after layout | `.page > main` (flex 1 0 auto) let the map box grow to the key panel's height, so the fit was right for the wrong box | A layout where the panel overlays the map |
| 2026-12-09 | A click on a group label selects the group and flies to it, every time | Toggling like the legend (a second press clears) | A label on the map is a place to go; clearing on a second click would undo a deliberate move | Owner preferring the legend's toggle |
| 2026-12-09 | Proposed home example: Port (group 17), not applied | MarsCoin (group 22) | Port's figures read in one line (369 buyers, 296 regulars, 292 first-funded by one wallet); MarsCoin's point is the creator link, which needs a sentence of method | Owner wanting the creator link on the home page |
| 2026-12-10 | Result page with no folded rows: identity, verdict, one ruled strip of figures, the first minute, the typical-launch range, buyers, record and notes all open | Keeping the three folds | Owner: the folds read like an FAQ and the page was not intuitive as a stats page | A page too long to scan on phones |
| 2026-12-10 | Replay replaced by a minute you can read at any second (slider, click, hover; Play steps through it) with running counts of buys by regulars and new faces and cumulative curves | A better-looking redraw animation | Owner: Replay "just redraws the chart"; a position with counts says something the static chart cannot (who arrived first) | Owner wanting the old animation back |
| 2026-12-10 | "Against a typical launch" as range rows (group 1's middle half, median, this token) | Two pairs of bars against the median | A bar against a median hides that most launches sit far below or above it; the band shows the spread | A reader who finds the band harder than bars |
| 2026-12-10 | A saved answer first for a dataset token with a saved first minute, the live route only for the rest | Live route first whenever it exists | On the local preview "Surprise me" went to the live route (5 lookups per 10 minutes, slow Python start), so it looked broken | A live read that adds something the saved one lacks |
| 2026-12-10 | Names for every dataset token in web/public/data/token_names/ (64 shards, masked like the map) | The map's 3.6 MB string file on the token page; "Token in the dataset" as the title | A token page fetches one shard of about 56 KB | A host where 64 more files cost too much |
| 2026-12-10 | verify: a number inside an element marked data-fact must be that fact; untagged numbers no longer pass by appearing in some fact's text; rule constants are the exported values of rules.ts only; group and sub-group numbers count as names when the group exists | Substring matching against every fact | Owner asked for the stricter check; "31" and "61" on the funding section had passed by matching unrelated facts | A tag scheme that costs more than it catches |
| 2026-12-10 | Funding figure on the result page only where every first-minute buyer was traced, and only when one wallet funded 2 or more of them | Partial traces; any single funder | A partial trace would undercount; one buyer funded by one wallet says nothing | Traces for every read token |
| 2026-12-10 | 100 tokens traced: group 17 all 30 (it has only 30 with a saved first minute), group 16 all 30, group 22 all 30, 10 from spread groups incl. Goku | 40 / 30 / 20 / 10 as briefed | Group 17 cannot supply 40; group 22 takes the 10 it could not | More group 17 tokens read from the chain |
| 2026-12-10 | Bubble layout computed at build time in Python (links pull buyers to their funder, no overlaps, weak pull to the middle; seed 21) and saved; positions may spread up to 3x, bubbles grow at most 1.1x | A force layout in the browser | The page only draws; the same picture every time; no layout code shipped | Interactive dragging |
| 2026-12-10 | Funders of a single buyer are not drawn; the creator drawn once (as the creator) even when it is also a funder | Every funder; the creator twice | The brief; one bubble per wallet keeps lines honest | — |
| 2026-12-11 | Redesign branch redesign-soul: the sticker album (cyan pages, navy cover, yellow "got" stickers for regulars, dashed blue slots for new faces, magenta foil for confirmed groups, a kid's marker for notes) | The dark cut-paper dashboard on main; the seed's six challengers (jacquard loom, Lowicz papercut, depot destination blind, oscilloscope, fan character sheet, woodblock) | Owner: "bolder, more human, give it a soul"; the design skill's seed assigned candidate 5 of 7 (seed 277a4905), and the album carries the mechanism literally (a token's first minute as a packet, regulars as stickers you have already got) | The owner preferring main's look, or the album reading as a toy to traders |
| 2026-12-11 | Big Shoulders, Atkinson Hyperlegible Next, Gochi Hand (notes only), JetBrains Mono (addresses) | Space Grotesk and Inter (on the skill's list of training-data defaults) | Faces chosen as objects from the album's world: sports-sticker lettering, a legible human text face, a kid's marker | A face that reads poorly in the owner's own review |
| 2026-12-11 | Reading ground a pale cyan tint; saturated cyan only for big bands | Cyan everywhere | Only full ink reaches 4.5:1 on the saturated cyan (6.4:1); secondary greys fail there (3.6:1) | A darker field that carries secondary text |
| 2026-12-11 | Map canvas the navy cover (night pitch) | The pale tint | The eight group colours were validated on a dark ground; one slot is cyan | A palette validated on the tint |
| 2026-12-11 | Confirmed groups magenta foil on the map too (chips, rings); group colours unchanged | Print-ink group colours (reviewer's suggestion); yellow chips | One meaning per colour across the site; print inks would collide with yellow (regulars) and magenta (confirmed) | A re-validated palette without a magenta slot |
| 2026-12-11 | The checked token's own album page on the result page, following "Play the minute" | The album only on Home | Finish review fix 1: the thesis ("which stickers you have already got") was only shown for the example | — |
| 2026-12-11 | Exponential ease-out for the sticker press | An overshooting "snap" easing | The design detector flags bounce easing; the press still reads | — |
| 2026-12-11 | Full-width cyan bands painted by a clipped box-shadow spread (adds no scroll width) | Negative margins of 50% - 50vw | 100vw counts the Windows scrollbar: the band stuck out 8px and the result and group pages scrolled sideways at 800 and 1440 (793 > 785, 1433 > 1425) | A browser whose vw excludes the scrollbar |
| 2026-12-11 | Stat cards: 4 as four across or two by two; 5 as five, three plus two, or two plus two plus one; 3 as three, or one plus two | Three columns below 1080px for every count | Owner: four numbers are never three plus one | — |
| 2026-12-11 | Long explanations on the result page inside a "How to read this" details element beside each chart | A hover tooltip; deleting the sentences | Works without script and by keyboard; npm run verify opens details elements, so every number inside stays checked | Owner wanting the sentences gone outright |
| 2026-12-11 | Reports print token names as the site shows them (masked, analysis/site_names.py) | Raw names from data/derived/tokens.parquet | Two reports (bubbles.md, token-funding.md) printed a slur the site masks; one source of names for both | — |
| 2026-12-11 | Map: one outline per patch of a confirmed group (patches under 3% of the group dropped) | One outline per group | Group 22 sits in four patches; one outline around it would cover half the map | Confirmed groups each sitting in one patch |
| 2026-12-11 | Map's intro sentence moved into More, under "About this map" (still the canvas's screen-reader description) | Keeping it on screen | Owner: map fills the window, one floating card | Owner wanting it back on screen |
| 2026-12-14 | Map frame: the box between the 3% and 97% quantiles of the linked tokens' x and y (88.0% of them inside; drawn 1.47x larger at 1440x900) | The full box of the linked tokens; leaving out tokens outside groups or in small groups | The outer ring is not unlinked: 99% of the tokens between the 90% and 95% radius quantiles are in a group (median group size 215), so group membership cannot separate it; a quantile trim can | The owner wanting every linked token in the first view |
| 2026-12-14 | Fly-to zooms until two tokens at the group's median nearest-neighbour distance are drawn with a 3px gap, centred on the group's densest stretch | Fitting the group's whole box (the old fly) | The nine confirmed groups' median spacing is 0.06 to 0.1 layout units, under a pixel at the box fit, so the group read as one blob (owner) | The owner preferring the whole group in view over separate dots |
| 2026-12-14 | Play: a chip or outline appears once the whole days played reach its first token's day; outlines and chips per outlined part | Per animation frame; per group only | Never ahead of its first dot, chip layers change at most once a day of the scale; a part with no token yet would otherwise be outlined empty | — |
| 2026-12-15 | README's build step sets SITE_URL=https://cutouts-henna.vercel.app | No SITE_URL (the old README); SITE_URL=http://localhost:3000 | The clean-clone run: the build stops without SITE_URL, and npm run verify fails a localhost build on share images (588) | A verify that accepts local share-image URLs |
| 2026-12-15 | Demo page recorded at 1920x900 with captions in a solid 1920x180 strip under it | Captions laid over a 1920x1080 page | Over the page, a two-line caption hid the map's play control and the bottom of the funding view | — |
| 2026-12-15 | Recorder in its own folder (docs/video/recorder, Playwright 1.65.1) driving installed Edge | Playwright in web/ with its own Chromium download | Keeps the site's dependencies unchanged; headless Chrome does not start on this PC since 11 Dec | Chrome working again (DEMO_CHANNEL=chrome) |
| 2026-12-15 | Cursor moves follow the clock (position from elapsed time) | Fixed steps with a fixed pause | With fixed steps the minute-chart drag ran at about half speed (each move redraws the chart) and the scene ended at 26 s of the minute | — |
| 2026-12-15 | Home's example buttons and Port's album page read at build time (lib/homeData.ts) and rendered in the static HTML | Fetching lookup_examples.json, token_funding.json and the token's shard in the browser | Owner: visible on first paint; under Slow 3G the old page showed a skeleton and one button at first paint and its squares only 8 to 20 s later | HTML growth that slowed first paint (it grew by 8,787 bytes compressed) |
| 2026-12-15 | Map labels thinned on screen in JS (thinOnScreen, same footprints: 1.15x foil, 2x the rest) | deck.gl's CollisionFilterExtension; useDevicePixels=1 | The extension drew no label at device pixel ratios 1.25, 1.5 and 2 (Retina, Windows at 125% or 150%); rendering at ratio 1 would blur the map on those screens | A deck.gl release whose collision filter works at any ratio |
| 2026-12-15 | Demo recorded with the browser at a device scale factor of 1.5 (launch flag) and a 1280x720 viewport | Playwright's scale emulation alone; upscaling a 1280x720 recording | Emulation alone gave 1280x720 frames padded into the 1920x1080 video (the screencast delivers CSS-size frames) | — |
| 2026-12-15 | Map scene at 1280x600 with the caption strip under the page; every other scene 1280x720 with the strip over its bottom 120 px | 1280x720 for the map too | At 720 the strip covered the map's play control, key and CoinGecko attribution | — |
| 2026-12-15 | Launch video rebuilt in the Screen Studio style with Remotion: recordings with a cursor-following camera, motion-graphic screens, Kokoro voice, synthesized sound effects, 1:25 | Keeping the 2:54 captioned walkthrough | Owner: more direction, close-ups that follow the cursor, screens made for the video, as little text as possible, sound effects and a TTS voice | — |
| 2026-12-15 | Raw takes captured from Chromium's screencast at a device scale factor of 2 (2560x1440 JPEG frames, quality 92) with the cursor logged, not drawn | Playwright's own video | Its encoder caps the bitrate at about 1 Mbit/s, which blurs text in close-ups; at scale 2 the screencast still gave 37 frames a second while scrolling (25 at 2.5) | — |
| 2026-12-15 | Voice: Kokoro v1.0 full precision, voice af_heart, from the copy in HyperFrames' cache | Other Kokoro voices; the int8 model | The owner's installed TTS; af_heart is the voice its authors grade highest; full precision is the highest-quality build | The owner preferring another voice (KOKORO_VOICE) |
| 2026-12-15 | Remotion draws frames and mixes audio; the system ffmpeg encodes | Remotion's one-step render | Remotion's bundled encoder quit after about a minute in two runs (frames 475 and 533); frames and audio rendered separately finished | — |
| 2026-12-15 | Video ends map, outro: the "3 of 9 groups" scene and the 19,196 stale-volume scene cut (1:25 to 1:05) | Keeping both | Owner: a pitch shows the strongest points; the Goku contrast already shows that not every token looks like Port; the stale-volume finding needs context a five-second beat cannot give (it is about CoinGecko's saved 24-hour volume disagreeing with the daily candles, not about dead tokens) and stays in the README and the note to CoinGecko | — |
| 2026-12-15 | SOL voiced as "soul" (the script writes soul; captions and subtitles write SOL) | SOL (spelled out letter by letter); Sol (read "sahl") | Kokoro's phonemes: SOL = S-O-L, Sol = sahl, soul = sole; "sent soul by" was heard as "sold by", so that line has a comma before "by" | — |
| 2026-12-15 | Wording C: headline "Same wallets. Different tokens.", sentence "50,000 Solana tokens, placed by the wallets they share." | A: "Which tokens share a crowd?"; B: "How 50,000 Solana tokens are tied together" | Owner's choice; the shortest of the three, and the sentence says what the map shows | — |
| 2026-12-15 | Map first on Home and in the video; the token check comes after it, as the zoom-in | Leading with the first-minute buyers | Owner: the map is the most impressive thing; the track asks whether the insight is original and whether people would share it | — |
| 2026-12-15 | "50,000 Solana tokens" in the wording | "Every token" (any token can be checked live) | The map holds 50,000 tokens; the live check reads any token but does not place it on the map | Placing checked tokens on the map |
| 2026-12-15 | Launch video at 2:28 in 17 scenes, told along the judging criteria | The 1:05 cut | Owner: a minute is short; the criteria ask for a clear 3-minute story; same pace (each scene lasts its voice line) | — |
| 2026-12-15 | The video's opening draws all 50,000 tokens (the 6,353 unlinked in the band under the map, labelled as the site labels it), then pushes in to the 43,647 linked ones | Only the linked tokens under a 50,000 counter | "Every dot is one token" under a 50,000 counter would not match 43,647 dots | — |
| 2026-12-15 | Voice says "about 179,000 calls in all" after "top traders and holders of each one" | "the top traders and holders of 50,000 tokens: about 179,000 calls" | The README's about 178,900 counts every CoinGecko call (the pull's about 102,600 included), not traders and holders alone | — |
| 2026-12-15 | The hosted-lookup assembler merges the site's vercel.json | Writing its own vercel.json | Its own config dropped the /token/:address/ rewrite (tokens outside the dataset would 404) and the redirects | — |
| 2026-12-15 | Hosted live lookup switched on without the Upstash store (limits counted per function instance) | Setting up Upstash first | The owner said "deploy"; the store is optional and needs dashboard steps; the route, the caps and the visitor limit work without it | Traffic or abuse spending the daily budgets: then step 1 of docs/hosted-lookup.md, and `SET lk:off 1` becomes the off switch |
| 2026-12-15 | The site keeps calling /api/lookup?token=…, which the host redirects once (308) to /api/lookup/?token=… | Changing the site's route to /api/lookup/ | The browser follows the redirect; an uncached live read through the page took 2.6 s; changing it means another build and deploy on deadline day and a check of the local server's route | The extra hop showing up as noticeably slow |
| 2026-12-15 | Every group not read overnight read to the night standard: up to 30 launches each with n1_fetch's own reading rules and walk (proof-round tokens first, then a seeded random order, tokens over 2,000 transactions skipped), the 97 unread groups first, then the 18 read in the proof round only | The token check's reader (one ascending call per token); topping up only the 97 unread groups | One method for all 136 groups keeps the badges comparable; 16 of the 18 proof-round groups had been judged on 2 or 3 launches, and two of the nine confirmed (39, 56) on 3 each | A call budget too small for 115 groups (it took 26,265 calls of the 60,000 cap) |
| 2026-12-15 | Badge rule unchanged after the read (43 confirmed, 6 of them on 3 to 9 read launches: groups 81, 88, 91, 104, 115, 134) | Adding a minimum number of read launches | The rule was fixed before the numbers; a minimum chosen after seeing them would be fitted to them. The page shows how many launches each badge rests on | A minimum set in advance for a later read |
| 2026-12-15 | Creator fix's call cap 6,000 -> 40,000 | Keeping 6,000 | 1,636 new launches each need the mint's creator and its first sell; the run used 9,512 calls (ledger 12,440) | A first-sell search that needs no calls |
| 2026-12-15 | Funding study re-run with its own rule (seed 16, 50 regulars per confirmed group in group order, then the group 1 baseline) over the 43 confirmed groups | Tracing only the 33 new groups with a separate seed; leaving funding to the nine | The rule as written; groups 3 to 22 keep the same samples (they come first), group 39 and the baseline are re-drawn (baseline 45 funders for 50, was 44 for 49) | A rule that seeds each group on its own, so that adding groups changes no sample |
| 2026-12-15 | Funding reads as concentrated only when the top three funders cover 50% or more of the traced regulars and the most common funder funded 2 or more | The top-three share alone | Group 115 has 4 regulars with 4 funders: its top three cover 75.0%, yet no wallet funded two of them | A group with few regulars where one funder does fund most |
| 2026-12-15 | The bubble trace of 100 tokens kept as it is; only its site files rebuilt | Re-running n21_bubbles_trace.py | Its spread sample is drawn from the read tokens of groups 3, 5, 9, 15, 39, 56, which grew; re-running would re-draw 9 traced tokens for no new finding | A need for bubble files of the newly confirmed groups |
| 2026-12-15 | Drafts and the video lines edited by hand | Running n11_drafts.py | The drafts in docs/drafts are hand-written since 14 Dec; the generator would overwrite them | Drafts that are generated again |
| 2026-12-15 | The random-token list limit raised to 150,000 bytes | Truncating the list | Verify checks the list holds every eligible read token (2,356 read now; 103,845 bytes) | A list over 150,000 bytes |
| 2026-12-15 | The regular seen most chart: rows narrower past 90 (at least 4 px), the row-to-row line and overlapping month names left out on packed charts | 10 px rows for all 277 launches (a chart about 2,800 px tall) | The page would be dominated by one chart; at 4 px rows the line crossed the chart between neighbours | A regular seen on fewer launches |
| 2026-12-15 | Video opening: only the confirmed groups' labels that stay inside the picture, clear of the count and of each other (31 of 43 in the video, 30 in the square clip) | Zooming out to fit all 43 (the map about 20% smaller); pinning labels to the edge | Keeps v3's push-in framing; a label pinned to the edge would sit away from its group; the voice line names no count | The opening needing every confirmed group named |
| 2026-12-15 | Burned-in subtitles with kinetic type: phrases of at most 38 characters (26 in the square clips), words still to come shown faintly, each word popping up as it is said, the word being said in the accent colour, numbers in the display face | Words revealed one by one onto an empty plate; whole lines, as in the old .srt | Owner's feedback (the video lacked subtitles; kinetic typography); the plate filling word by word stood mostly empty; faint words let a viewer read ahead | Viewers finding the faint words distracting |
| 2026-12-15 | Subtitle colours per scene from the measured background: white on the navy scenes, navy on a white card on the light scenes, a navy plate on the screen recordings; "built" crosses over on "That" | One style throughout; colours per frame from a render without subtitles | Owner: colours that follow the background; the subtitle band's mean brightness was 0.09 to 0.10 on the navy scenes and 0.85 to 0.93 on the light ones, while the recordings mixed the cyan page, white cards and the navy map (0.47 to 0.86) and changed within a scene; colours per frame would need a render without subtitles first | A scene whose background changes under a phrase |
| 2026-12-15 | Screen recordings in a 1584x891 window 26 px from the top, the subtitles in the page colour below | Subtitles over the 1728x972 window | Over the window they would cover the site's play bar as the voice says "Press play" | — |
| 2026-12-15 | X post A: "Same wallets. Different tokens.", what Cutouts does, then @coingecko × @superteam and thanks to @SuperteamGEO, the link last, map clip attached (268 of 280) | B (the paste-a-token line first, 263) and C (the thanks first, 266) | The owner asked for the tags, the thanks and a few sentences on what was built; A opens with the line the video and site open with | The owner preferring to lead with the thanks |

## Log

### 2026-12-02 00:02  Starting point: the weekend idea
What was done: asked for validation of a Track 04 idea. Do weekend prices of tokenized stocks predict Monday's stock open?
Result: Bitquery had already run nearly the same test over 17 weekends. Tokens called 54% of Monday opens; always guessing "up" called 55%.
Decision and why: a study alone would not win. Reframed as a live board with the study as its track record.
Worth keeping: the first plan claimed nobody had done it. That was wrong.

### 2026-12-02 00:20  Built a framework to compare ideas
What was done: gates (rules fit, data proven by a real API call, finishable, demo-able) plus seven weighted criteria. Added "already exists" as a hard gate at Kote's request.
Decision and why: the biggest fear was building something that already exists.

### 2026-12-02 01:51  Idea search with Claude Code agents
What was done: one finder agent, then one validator agent per idea, run in parallel with no shared context.
Result: 20 ideas in, 16 validated. 3 already existed, 13 partly existed, none clean. Scores 51 to 67 out of 100. 11 validators ran out of web search (200-search session limit).
Decision and why: scores could not separate the ideas. Switched to data tests.
Worth keeping: the manager agent cut the baseline idea to save effort, so the plan everything was compared against went unscored. The prompt also told agents to shrink ideas for a solo developer, which had to be corrected: with AI, code volume is not the constraint. Time passing, verifying correctness, third-party access and missing data are.

### 2026-12-02 02:37  Two kill tests
Result: Callout Receipts (top scorer, 67/100) failed. Pump.fun callout data could not be fetched: 3 requests, 0 callouts. Weekend desk passed: 14 of 22 weekends had 15 or more tokens trading before the Sunday cutoff.
Decision and why: chose the weekend desk as the only idea with proven data. Wrote spec.md to lock the test design before computing results.
Worth keeping: two hours of agent research produced no new idea. It did prove what data was obtainable.

### 2026-12-02 02:50  The pivot
What was done: Kote said the goal was an idea that shows he built something hard, not a careful study.
Decision and why: proposed a map of the whole Solana token universe, tokens placed by shared wallets. Reads as hard because of scale, a real algorithm, and a result visible in ten seconds. Geospatial background is relevant to rendering it.

### 2026-12-02 03:57  First test: 2,000 tokens
Result: 1,995 of 2,000 tokens returned trader data. 79,542 addresses. With hub wallets removed: 4,133 links between tokens, against 53.5 expected by chance. But 59.1% of tokens merged into one group at a 3-shared-wallet threshold. About 4,000 API calls.
Decision and why: not dead, not confirmed. One wallet was a top trader on 560 of 2,000 tokens.

### 2026-12-02 04:11  Second analysis on the same data
Result: weighted links and Louvain. Timing ruled out as the cause: 86 to 97% of token pairs in the big groups were created more than 24 hours apart. With hubs removed: 72 communities, modularity 0.88.
Decision and why: go ahead with the full pull.
Worth keeping: 191 wallets (0.25% of all wallets seen) accounted for 96% of links between tokens: 111,443 links with them, 4,133 without.

### 2026-12-02 04:20  Checked whether the finding was already known
Result: "bots dominate new Solana tokens" is well documented (Dune dashboard: 93 of the top 100 Pump.fun wallets are bots; Bitquery: sniper bots in block 0 of 28% of new coins; Pine Analytics; an arXiv paper on 1,012 wallet groups, later withdrawn). No map of the whole token universe was found in five searches.
Decision and why: lead with the tool and the islands, not with "bots are everywhere".
Worth keeping: the headline was oversold an hour earlier and had to be walked back.

### 2026-12-02 01:02 UTC to 2026-12-03 19:13 UTC  The 50,000-token pull
Result: all 50,000 tokens have trader and holder responses. 559 calls failed at some point; 557 recovered. 4 trader lookups returned not found. 3,198 tokens returned an empty holder list. About 102,600 calls used; 391,623 left.
Worth keeping: estimated 11 hours, took about 42.

### 2026-12-04 00:15  Full analysis and Gate 1
Result: 740,993 wallets. 180 hubs (on more than 500 tokens each). 91.29% of tokens have at least one hub. 3,806,588 links without hubs; about 128 million with them. Modularity 0.944. 132 stable cores of 5 or more tokens. 86.4% of tokens in a group of 5 or more. Largest core 20,280 tokens (40.6%). Peak memory 0.9 GB, 14 minutes runtime.
Decision and why: Gate 1 passed. The weekend desk and its logger are dropped.
Worth keeping:
- Island 4: 1,508 tokens, all launched 3 to 15 September on pumpswap, only 1 with zero 24h volume. In the central group, 67% had zero 24h volume.
- Island 10: 519 tokens on raydium-clmm with no creator address on any token checked. It was 26 tokens in the 2,000 sample.
- Islands 21 and 29: one creator address behind 26 of 51 and 38 of 52 tokens checked.
- One wallet is on 231 tokens inside its island and 0 outside.
- First rendered images: research/map_by_core.png and research/map_by_crowd.png.

### 2026-12-04 00:20  Refinements and first front end started
What was done: two Claude Code sessions. (1) Hubs redefined by spread across groups instead of a count, the largest core split, full creator lookups. (2) First explorer in Next.js and deck.gl.
Why: the 500-token hub rule nearly discarded the wallets that hold island 2 together (they are on 470 to 496 tokens). A 20,000-token group tells a user nothing. Creator data was a 50-token sample.

### 2026-12-04 01:29  First front end built
What was done: a Claude Code agent built the first explorer in D:\gecko\web: Next.js 16.4.6 and deck.gl 9.4.1, static files only, no API calls from the browser. A data script (`npm run build-data`) reads data/derived/*.parquet and writes compact binary files to web/public/data/; it picks up new columns (sub-cores, core labels and stats) without code changes.
Result (with numbers): points.bin 1,550,000 bytes, strings.bin 3,635,873, pools.bin 2,397,314, cores.json 54,505, manifest.json 5,433. pool_address and symbol joined from tokens_base.parquet for all 50,000 tokens. `npm run build` succeeds; in headless Edge the page loaded every data file with no console errors, and hover, search, the core list, highlighting and URL sharing worked. Key scan of web/: 0 hits, no .env files.
Decision and why: attribution reads "Data provided by CoinGecko" (linked to coingecko.com) instead of the requested "Data by CoinGecko", because CoinGecko's attribution guide lists the first and not the second. Next.js and deck.gl pinned one release back because the newest were days old.
Worth keeping for the write-up: clicking a token on the map was not confirmed with a real mouse; in headless Edge the press took about 800 ms against deck.gl's 250 ms click limit. Core 1 (20,280 tokens) fills the centre as one blue area, the problem the refinement is meant to fix.

### 2026-12-04 01:58  Refinements: hub rule by spread, core 1 split, core outcomes, sensitivity check
What was done: a Claude Code agent ran the three refinements and a sensitivity check (research/maprefine.md). The spread-only hub rule as first written was estimated before building and stopped; Kote then set a two-part rule. Core 1 was split at three Louvain resolutions. Every core with 20+ tokens got outcome numbers, creator counts and a numbers-only label. The hub rule, links, communities and stable cores were repeated at cutoffs 250 and 1,000. Site data rebuilt with `npm run build-data`.
Result (with numbers): spread-only rule: 269 hubs, estimated 33,751,625 links (95% CI 32,300,136 to 35,203,114), not built. Rule used: 361 hubs (old rule: 180), 171 from part 1 and 190 from part 2; the part 1 exception kept 9 wallets as non-hubs. Links 3,901,325 (estimated beforehand 3,886,830, 95% CI 3,763,884 to 4,009,776), before 3,806,588. Stable cores (5+) 137, before 132; tokens in cores 43,149 (86.3%). Agreement with the old cores: adjusted Rand index 0.9794. Largest core 20,063 tokens. Core 1 split at resolution 8.0: 212 sub-cores (211 with 5+ tokens, 201 with 20+), mean ARI over 10 seeds 0.6899. Token info: 5,835 HTTP calls (cap 6,000); 56 of 76 cores with 20-599 tokens fully covered. Sensitivity: cutoff 250 gives 521 hubs, 3,490,796 links, 141 cores, 42,793 tokens in cores (85.6%); cutoff 1000 gives 318 hubs, 4,431,195 links, 137 cores, 43,353 (86.7%). ARI 500 vs 250: 0.8848; 500 vs 1000: 0.8734; 250 vs 1000: 0.9603. Core 1 at 500 keeps 97.9% of its tokens together at 250 and 99.5% at 1,000.
Decision and why: kept cutoff 500 as the main result; the layout was recomputed from the new links, so the site's x and y changed.
Worth keeping for the write-up: the first spread rule would have made about 34 million links because the biggest wallets stop counting as hubs once their tokens sit in one community; one wallet on 9,304 tokens alone adds about 43 million pairs. Core 2 at cutoff 500 (1,707 tokens) joins core 1 at both other cutoffs (98.8% at 250, 99.7% at 1,000). New image: research/map_by_subcore.png.

### 2026-12-04 03:05  Site: confidence, then fix round part G
What was done: a Claude Code agent added core confidence to the core list (badge, sort, filter) and side panel, then did part G of the fix round: removed "still trading" and the Traded 24h colour mode (replaced by an activity status mode from part A), quote-side liquidity or the "reported liquidity not verified" flag, borrowed-name flags and counts, related cores in the core panel, name masking, centring the selection beside the side panel, restoring every URL shape on load, and creation dates for same-name search results.
Result (with numbers): 1,555 tokens masked (1,408 names, 655 symbols), done in build-data so original names never ship. URL shapes tested on the real build: core only, token only, position only, position + token, c=2 (opens core 1), sub-core only; no console errors. `npm run build-data` and `npm run build` succeed. Parts that need the new analysis columns were tested on mock data.
Decision and why: masking uses the obscenity package (English preset) plus the LDNOOBW English list on whole words, because a plain word list missed run-together names. Masking happens at build time, not in the browser.
Worth keeping for the write-up: list-based masking still misses spaced-out letters and hides a few borderline meme names; the exceptions are listed in web/scripts. Click-to-pan from under the side panel is not confirmed with a real mouse.

### 2026-12-04 03:32  Refinements part 2: full creator lookups, stable sub-cores, confidence
What was done: a Claude Code agent finished developer lookups for cores 9-28, built stable sub-cores inside core 1 (same sub-core in 8+ of 10 runs at resolution 8.0), added a confidence level per core from the sensitivity check, and merged core 2 into core 1 as a sub-core (research/maprefine2.md). Site data rebuilt; confidence now shows in the core list and side panel.
Result (with numbers): 6,498 token-info calls (cap 8,000); every token of the 20 cores looked up, none skipped. Stable sub-cores: 172 with 20+ tokens, 353 with 5+. Core 1 tokens in a stable sub-core of 20+: 16,377 (81.6%); of 5+: 18,049 (90.0%); in none: 2,014. After the merge core 1 has 21,770 tokens and 354 sub-cores (the former core 2 is sub-core 2, 1,707 tokens). Confidence, all 136 cores: high 124, medium 4, low 8; cores with 20+ tokens: high 76, medium 3, low 4. Core 1: high (98.0% / 99.5%). Core 7 (723 tokens): low (87.0% / 69.8%). Core 19 (371 tokens): medium (98.4% / 84.9%).
Decision and why: core 2 is shown as a sub-core of core 1, because at cutoffs 250 and 1,000 almost all of it sits in core 1. Sub-cores now mean stable sub-cores; tokens outside one have no sub-core id.
Worth keeping for the write-up: cores 9 and 10 went from 54 and 59 distinct creator addresses on the sampled tokens to 492 and 356 on all tokens.

### 2026-12-05 02:10  Fix round: real activity, liquidity, borrowed names, launch pattern, sample check, related cores
What was done: a Claude Code agent ran parts A-F of the fix round (research/mapfix.md). A: daily OHLCV for every token's listing pool, plus the migrated pool where a launch completed. B: quote-side liquidity. C: names and symbols matched against the top 1,000 coins. D: launch-day minute candles and the last 24 hours of trades for a 300/150/150 sample. E: a re-test of the pull's listing call. F: related cores. Labels were rebuilt from A-D. Part A paused overnight when the PC went into standby, and the agent stalled. Next session I finished the last steps (activity table, sample check, merge and labels, report), switched the site to the $1 basis, and rebuilt the site data and the site.
Result (with numbers): API calls 59,273 of 60,000. A: listing-pool statuses {'200': 50000}; tokens with second-pool candles 6,807. Any volume: within_7d 49,514, within_30d 470, older 13, no_trades 3. $1+ days only: within_7d 28,056, within_30d 6,433, older 14,536, no_trades 975. 2026-11-25 is the last trading day of 22,499 tokens; their volume that day had a median of $0.03 and was under $1 for 18,926. Saved vol24 > 0 and no volume on 2026-12-01: 19,196. B: 41,731 tokens with a value, median $0.28, under $100 for 33,403; no SOL/USDC/USDT side for 8,268. C: 4,297 tokens flagged (symbol 2,899, both 1,219, name 179). D: launch-day span median 9.5 min (old), 453.0 min (mid), 236.0 min (core 1). Trades and wallets in the first 60 seconds, and the share of first-minute buys under $1, are not measurable. E: 3 windows re-tested; returned sample pools with no volume in the 30 days before the re-test: 0, 0, 0. F: 83 cores with 20+ tokens, 3,403 pairs; 2,124 share at least one name or developer; 835 share 5+ names; 1 shares 5+ developers. Key scan: 0 hits in analysis/, data/derived/, research/ and web/. `npm run build-data` and `npm run build` succeed.
Decision and why: labels and the site use the $1 basis (a day counts only with at least $1 of volume). On any volume, 49,514 of 50,000 tokens fall in within_7d, so the 7-day share does not separate cores. The any-volume columns stay in the data and the details panel. median_life_days replaces median_life_minutes, because daily candles resolve days only.
Worth keeping for the write-up: one day, 2026-11-25, is the last trading day of 22,499 tokens, with a median of $0.03 traded that day. For 14,260 of them, the last $1+ day is over 30 days before the pull. The saved 24h volume said 27,586 tokens traded, but 19,196 of those had no volume in the 2026-12-01 candle. Mistake: I did not keep the PC awake, so part A paused for about 8 hours in standby. A keep-awake helper now runs with every long job.

### 2026-12-09 00:45  Proof round: launch buyers on chain, shared-name baseline, out-of-time test, site wording
What was done: the four proof-round tasks (research/mapproof.md). Task 1: the chain history (mint, listing pool and migrated pool) of 240 sampled tokens, read through the Solana RPC: first-60-second buyers, the creator's first sell, 2026-11-25 traders, and the first incoming SOL of up to 5 first-minute buyers per core. Task 2: 200 shuffles of token-to-core labels as a baseline for shared names; the related-cores list now holds only pairs above their 99th percentile. Task 3 (a Claude Code agent): a map rebuilt from tokens created before 2026-11-02 only, with later tokens matched to its cores and compared within 5-day age bins and wallet-count bands. Task 4 (an agent): the dataset wording, a 30-day age filter as the default view with an all-ages toggle, the "older" shares removed, and related cores as a table. The chain read was paused at the user's request on 5 Dec and resumed on 8 Dec. After the read, two rules changed: funding tries went from 15 to 40 per core, and buys of about 0.00002 SOL now count.
Result (with numbers): calls: CoinGecko 2 of 1,000; Solana RPC 52,017 of the 150,000 stop line; HTTP 429 responses 41. Task 1: 240 tokens read, 393 skipped for over 2,000 transactions. Linking wallets that are first-60-second buyers: old 22.6%, mid 36.5%, core 1 0.6%. 11,642 distinct first-60-second buyers; 149 of them bought on sampled tokens of 2 or more cores. Median first-60-second buyers per token: old 108.0, mid 83.5, core 1 14.0. Median buy: old $0.068 (63.6% under $1), mid $3.00 (36.6%), core 1 $30.82 (11.7%). Creator's first sell found: old 21 of 120 tokens (median 208 s), mid 15 of 60 (37 s), core 1 36 of 60 (78 s). 2026-11-25: 86 distinct wallets, 390 trades; wallets that are first-60-second buyers of the same core: old 1, mid 5, core 1 1; creators: 0 in every group. Funding: 757 wallets tried, 600 replaced for over 10,000 signatures, 157 traced, 154 with a funder found; 132 distinct funders; 8 shared by 2 or more cores. Task 2: 835 pairs share 5+ names, against a shuffled average of 1,513.9 (95% range 1,449 to 1,578); 251 pairs are above their 99th percentile, against 20.2 by chance; 61 cores have a listed pair. Task 3: 18,627 of 22,166 test tokens matched (84.0%). Age-adjusted differences, matched minus unmatched: days with $1+ of trading +1.49 (+1.33 to +1.62); a $1+ day more than 3 days after creation +3.1 pp (+1.5 pp to +4.8 pp); first-24h volume +$14,854 (+$14,117 to +$15,676); lifetime volume +$17,411 (+$16,654 to +$18,394); quote-side liquidity above $100 +13.7 pp (+12.7 pp to +14.7 pp). Within wallet-count bands: days +1.39 (+0.76 to +1.9); more than 3 days +15.3 pp (+11.2 pp to +19.3 pp); first-24h volume -$31,851 (-$56,678 to -$13,064); lifetime volume -$82,690 (-$146,194 to -$16,432); liquidity +4.0 pp (+0.2 pp to +7.9 pp). Matched tokens with a new developer address: 2,980. Task 4: the default view holds 22,166 tokens; 40 of 136 cores have no tokens in it (7,392 tokens). Key scan: 0 hits in 52,285 files (analysis/, data/derived/, research/, web/, and the new raw folders). The site was not rebuilt: its data has not changed since the 5 Dec build.
Decision and why: the related-cores list now keeps only pairs that beat their own shuffle baseline, because real cores share fewer names than shuffled ones (835 against 1,513.9), so a fixed count of shared names does not show a link. Buy sizes come from the pool side, because the signer's spend includes tips. Out-of-time results are reported both age-adjusted and within wallet-count bands, because matched tokens have far more listed wallets (median 50 against 4).
Worth keeping for the write-up: launch-minute buys differ by group: median $0.068 in the old cores and $30.82 in core 1. In core 1, 0.6% of linking wallets are first-minute buyers on the sample, against 22.6% in the old cores. In core 5, five traced buyers each received 0.049995 SOL from a different funder. Each funder has a complete history of 404 transactions, and the five were funded within 50 seconds of each other. Holding wallet count fixed flips the sign of the volume differences in the out-of-time test. Mistakes: the keep-awake helper timed its 8-hour cap by the wall clock, and a 321,875 s clock jump on 8 Dec stopped it; it now uses a stopwatch. The small-buy parsing gap was found only after the read ended.

### 2026-12-09 01:40  Night run: setup (task 0) and fee comparison check (task 12)
What was done: started the night run from a pasted brief (research/NIGHT.md holds the checklist). Task 0: git init with a .gitignore for secrets, data/raw, raw folders under research/ and virtual environments; a pre-commit hook runs analysis/keyscan.py on staged files (counts only). Task 12: looked for a batch of tokens launched 27 Nov to 2 Dec pulled on or near 5 Dec.
Result (with numbers): baseline commit of 307 files, 0 with a secret. No such batch exists: the only later pull is the fix-round re-test of 3 windows, holding pools created on 28 Oct, 3 Oct and 11 Sep; the sample ends with tokens created on 25 Nov.
Decision and why: the fee comparison is cut, as the brief says (do not attempt it). The owner allowed a deploy if the Vercel CLI is in the mercato team; it is (team mercato), so a static deploy is planned after the quality loop, with no key copied to Vercel.
Worth keeping for the write-up: the PLAN's 5 Dec "before" batch was never pulled; the fix and proof rounds took that day.

### 2026-12-09 02:30  Night tasks 2, 3, 5, 6 and framing parts A, C, D: launch findings, families, wallet pools, landing, methods, bot check
What was done: per-core launch findings from the chain sample (analysis/n2_launch_cores.py; it reproduces the proof round's 35 groups with 0 mismatches), the badge ("launch pattern confirmed" / "not confirmed" / "not checked") with core 1's numbers beside it, families of cores (n3_families.py), wallet pools of confirmed cores with a CSV and data dictionary, a findings report (research/launchmap.md), a number registry for the site (web/lib/facts.json from analysis/n7_facts.py, every fact located in its report line), and the bot-pattern check (n10_bots.py). A Claude Code agent built the site side: badge and numbers on the core panel, colour by family, the landing band in the new order (lookup slot, chart, map), the methods page. At 01:45 the owner changed the framing to "a check for bought crowds, with the map as its evidence"; both running agents were redirected.
Result (with numbers): first pass on the tokens read so far: 5 confirmed cores (3, 5, 15, 39, 56), 30 not confirmed, 101 not checked; 5,328 pool wallets (5,139 distinct), 2,672 seen buying at launch. Families: the pairs chain 60 cores and 34,585 tokens into one connected group, so families are Louvain communities: 5 families, modularity 0.4346. Bot check: none of the three traces matched: the 5 most common exact SOL amounts hold 5.5% of the confirmed cores' first-minute buys (72.5% are under 0.001 SOL); median pool-wallet age at first observed launch buy 40.9 days, middle half 37.6 to 43.9 days, 0.8% under 1 day; 86.8% of pool wallets with a top-trader record ever sold (core 1: 97.7%). Site: 43 of 43 headless checks passed; 71 numbers in the built pages, 0 not from the registry. These numbers are recomputed when the night chain read ends.
Decision and why: see the 2026-12-09 rows in the table (families by Louvain, overlap over the smaller pool with 3+ wallets, pool definition, 5+ wallets for "seen on", bot rules fixed in advance, site layout choices).
Worth keeping for the write-up: the pool wallets are not fresh: they were created within a few days of each other, about six weeks before their first observed launch buy. Their buys are tiny but not fixed amounts.

### 2026-12-09 02:10  Night task 4 build: token lookup (CLI, local route, /lookup page)
What was done: built the token lookup that the probe showed was possible, then rebuilt it at the owner's 01:45 change of spec into five lines. The lines are: the first minute with pool wallets, the top lists, the name, sellable liquidity and the last $1 day. Around them: a launch timeline beside a typical core 1 launch, three precomputed examples, and a static fallback for dataset tokens. Files: analysis/lookup.py (CLI), analysis/lookup_index.py (snapshot table and 64 static files), analysis/lookup_examples.py, GET /api/lookup in web/scripts/serve.mjs, web/app/lookup and web/components/lookup. A forked Claude Code agent built the card and the timeline. A separate reviewer agent read the route and the key handling, and its fixes went in.
Result (with numbers): gap token 4qyGu: its first minute holds 1,507 transactions, 132 of them successful. The 1,000-signature list ended at t0 + 10 s with 85 successful. A second light call (status succeeded, blockTime <= t0 + 60) listed all 132: 45 buyers in 8.17 s with 6 calls, 44 of them shared with the full read. Other live reads against the full read: HL4CAG8o 24 buyers (1.28 s, 3 calls), 7MRnL3fG 118 (4.28 s, 5 calls), 3kpn3i8i 188 (6.31 s, 7 calls), all with recall 1.0; EBQw5B6h 13 buyers and 62 transactions (the probe saw 55), recall 0.9231. The one-buyer gaps come from the saved reads' creator: in 80 of the 247 saved reads that include the mint-initialization transaction, the saved creator is not the wallet that initialized the mint, because same-second transactions were ordered by signature text. Route: fresh live lookups 2.5 to 9.7 s; cached answers in 0.01 s. It returns 429 after 5 lookups per IP in 10 minutes and when 2 are running, and 403 for cross-site requests. Static files: 64, 7,540,426 bytes in all, the largest 128,165. Test calls: RPC 72 of the 600 allowed, CoinGecko 16 of 100. Key scan: 0 files with a secret (342 files in the required paths, 210 in the build output, public data and screenshots).
Decision and why: the first minute comes from the chain; CoinGecko's trade list is used only when the chain read fails, for a token under 24 hours old. On one new token CoinGecko's list gave 3 buyers and 38 buys against the chain's 2 and 5. Other choices are in the table.
Worth keeping for the write-up: one new pump.fun token had 1,000 successful transactions within 36 seconds of its first one. In the core 3 example, 379 of 395 first-minute buyers are pool wallets of core 3. A core 15 token that was never read before showed 102 of its 183 first-minute buyers in core 15's pool (live read, 9.5 s). Screenshots: research/screens/round-0/lookup.png, lookup-static.png and lookup-375-example-core3.png.

### 2026-12-09 02:45  Night tasks 4/B, 7, 8: live token check wired in, numbers audit, README test; creator fix
What was done: the lookup agent's token check went onto the landing page (check box with three examples above the chart and the map) and into the header ("Check a token"). Task 7: `npm run verify` runs analysis/n8_verify.py: every fact recomputed and found on its report line, the site data rebuilt from data/derived and compared file by file, each core's launch numbers checked against research/launchmap.md, every number in the built pages traced to a fact or rule constant; it writes research/numbers-audit.md. Task 8: README and .env.example; the repository was cloned into readme-test/ and the README followed step by step. Creator fix (analysis/n13_creator_fix.py) after the lookup agent found the creator ordering problem. The night chain read was restarted twice: once for batched first-minute reads, once to fix the walk order so replays keep each core's skip count.
Result (with numbers): clean clone: venv, pip, npm ci, build-data and build passed; verify first failed on a missing psutil and on a fixed D:\gecko root, both fixed; it now fails only on the RPC call count (the committed ledger predates the night read), which is settled in the final commit. Creator fix: 110 of 317 reads had another creator; their first sells: 22 within the first minute, 36 later, 52 not found (10 of them with over 1,000 creator transactions after launch); 386 RPC calls. Probe for the check: 10 of 10 tokens under 10 s.
Decision and why: see the 2026-12-09 rows (chain-first check, creator rule, batching, relative paths).
Worth keeping for the write-up: the clean-clone test caught a bug that would have made every clone quietly read the original folder's data. A third of the saved "creators" were another wallet that traded in the same second.

### 2026-12-09 03:15  Night tasks 9 and 10 (round 1): quality loop, judge review, chain read finished
What was done: a Claude Code agent ran the quality loop (type check, new lint setup, build, headless Chrome flows on landing, check, map, colour modes, age toggle, methods, shared URL, phone width); it stopped after round 3 found nothing above minor. A read-only agent then reviewed the project as a sceptical judge (research/judge-round-1.md); README and draft wording were fixed at once, and a third agent took the site fixes. The night chain read finished at 03:02. Two more analyses were added after the review: a held-out check of the pools and a reported-versus-sellable liquidity table.
Result (with numbers): quality loop: 3 rounds, 88 of 88 headless checks after the fixes; map shown in 638 ms (was 2,291 ms), bytes before the map 2,356,380 (was 7,178,503), Fast 3G-like 15,234 ms (was 43,148 ms). Judge scores: usefulness 4, CoinGecko data 8, runs from the README 5, Solana use 7, design and demo 5. Chain read: 20 cores with 30 tokens each and core 1 with 120; main RPC ledger 73,129. Core 12: median reported reserve $114,299,012 against $10.40 on the SOL, USDC or USDT side.
Decision and why: see the rows above (compression, lint, static-host wording, separate fix agent, held-out check).
Worth keeping for the write-up: the judge's harshest point: "a judge can't try it" (no deployed URL, live check needs a local server). The held-out check answers its other point: whether pools show up in launches they did not define.

### 2026-12-09 03:50  Token check extras: wallet history, evidence links, replay, share image
What was done: four extras for the token card, built in new files while another agent edited the card, then wired in with small edits. X1: the card lists the token's first-minute buyers with how many other dataset tokens list each one, its wallet pool, its first buy linked to Solscan and the wallet on Solscan; a new /wallet/?address= page shows the same for any address. X2: every number on the card links to what backs it (a transaction on Solscan, the pool on GeckoTerminal, the core on the map, or the buyer list) or says "not enough data" and why. X3: a play button runs the first 60 seconds in about 8 seconds with running counts; under reduced motion the chart stays final with a step control. X4: a 1200 x 675 share image with Copy image (download fallback), a default og image and one per landing example (npm run og). New script analysis/wallet_index.py; analysis/lookup.py moves to SCHEMA 3 (signatures and, for live reads, a buyer list).
Result (with numbers): signatures recovered for 775 of 775 read tokens and 65,817 of 65,817 first-minute buys; 273 of 273 creator first sells found. New static files: token_static 13,981,098 bytes (256 files, largest 171,509), wallet_static 9,613,894 bytes (513 files), og images 530,944 bytes; 24,125,936 bytes in all. Wallets shipped: 225,787 of 787,564 (217,165 on 2 or more dataset tokens, plus pool wallets and read-token buyers). One live chain read through the local route (a dataset token outside the saved sample): 125 buyers with signatures, 5 RPC calls, 2.12 s. Headless Chrome: 54 of 54 checks on the three landing examples, the wallet page (pool wallet, random address, wallet in the binary files) and phone width, plus 12 of 12 on the live read.
Decision and why: see the 2026-12-09 rows on wallet files, buyer rows, signatures, count links, the share image and og URLs in the table.
Worth keeping for the write-up: the first byte count (29,583,991) was over the 25 MB target; binary keys for wallets that carry only a count, and no names in the token files, brought it to 23,594,992. Headless Chrome may not write images to the clipboard, so the Copy image test passed on the download fallback. Without SITE_URL, Next.js writes http://localhost:3000 into og:image. Screenshots: research/screens/extras/.

### 2026-12-09 04:15  Final night numbers, census (part E), deploy
What was done: final recompute after the night chain read: creator fix for all 777 reads, launch findings and wallet pools, families, bot check, held-out check, findings report (research/launchmap.md), lookup files, number registry (85 facts), drafts; the one-day census (analysis/n12_census.py); the census on the methods page; `npm run verify`; deploy of the static site to Vercel (team mercato).
Result (with numbers): 775 tokens read from the chain in 39 cores (1,343 candidates skipped for over 2,000 transactions); 9 confirmed cores (3, 5, 9, 15, 16, 17, 22, 39, 56), 30 not confirmed, 97 not checked; pool wallets 10,718 rows, 10,450 distinct, 7,386 seen buying at launch; creator corrected in 250 of 777 reads. Bot check: none of the three traces matched (5 most common exact amounts 5.5% of 31,477 buys; median wallet age at first observed launch buy 37.9 days; 49.1% of pool wallets with a top-trader record ever sold, core 1 first-minute buyers 97.8%). Held-out check: tokens never read before with 5+ pool wallets in their top lists had a median of 103.0 pool wallets among 124.0 first-minute buyers, and 97.0% had 5+; time-matched tokens without pool wallets had 0.0 (0.0%). Census: probe 44 of 50 recovered (88.0%); 3,000 pools read, first minute recovered for 2,682; 19 launches (0.7%) had 20 or more first-minute buys under one cent, and 0 of them had 5 or more buyers from a known pool; 3,151 CoinGecko calls. `npm run verify`: PASS (facts 0, data files 0, launch rows 0, page numbers 0 failing). Deploy: https://cutouts-henna.vercel.app, all pages 200, key scan of the deployed folder 0 of 918 files.
Decision and why: see the rows above (census, methods section, deploy).
Worth keeping for the write-up: the pools hold up on tokens they did not define (97.0% against 0.0%), yet none showed up in a day of new launches: the pattern belongs to the September to November launches in the sample. The bot traces did not match; the pool wallets are weeks old and many sold.

### 2026-12-09 04:45  Judge round 2 and its fixes; final deploy
What was done: a read-only agent reviewed the deployed site as a sceptical judge (research/judge-round-2.md). Docs and analysis fixes by the main session: drafts placeholders filled (a key-pattern bug had left them unfilled and unreported), overstated draft lines rewritten, the out-of-sample check renamed and its same-core count stated, a first-minute buys column in the launch table, the README lead reordered. Site fixes by an agent: random button over read tokens, no-buyer cards, copy link, wallet page counts, sellable liquidity by the report's rule, methods renames and census wording, the first example's summary above the fold. Final build with SITE_URL so link previews point at the live site; final deploy.
Result (with numbers): judge round 2 scores: usefulness 5, CoinGecko data 8, runs from the README 6, Solana use 7, design and demo 7 (round 1: 4, 8, 5, 7, 5); no wording-rule breaches. Group A tokens in the core whose pool they matched: 97 of 100. `npm run verify`: PASS (facts 0, data files 0, launch rows 0, page numbers 0 failing).
Decision and why: see the rows above.
Worth keeping for the write-up: the judge's sharpest round-2 point: the product promises "a check for bought crowds", but the census found the known pools in 0 of the 19 new launches it could test, and none of the bot traces matched. The site says so; the headline is left to the owner.

### 2026-12-09 04:55  Final deploy did not go live
What was done: after the round-2 fixes the final build (SITE_URL set) was committed, pushed and deployed to Vercel (team mercato, project cutouts).
Result (with numbers): the deployment was created and uploaded but never started building (status UNKNOWN, no builds); so did a preview test. Only the 04:00 deployment is live; vercel-status.com showed all systems operational. The stuck preview and two earlier stalled attempts were removed; the queued production deployment was left in place.
Decision and why: left for the owner (research/NIGHT-REPORT.md, Needs Kote) with the exact redeploy command; the live site works, but without the round-2 fixes and with link previews pointing at localhost.
Worth keeping for the write-up: the first deploy took 5 seconds; every later one stalled with no error and no build log.

### 2026-12-09 04:55  Final deploy live
What was done: the owner found the cause of the stalled deploys in the Vercel dashboard: blocked because the commit email could not be matched to a GitHub account. The CLI attached the latest commit of the repository that holds the deploy folder; the first deploy, which created the project, was not blocked. Redeployed with GIT_CEILING_DIRECTORIES set so git does not see the repository above the deploy folder (no commit metadata sent).
Result (with numbers): deployment cutouts-o184p2lj2 built in about 15 seconds and is live at https://cutouts-henna.vercel.app; pages, data and og images return 200; link previews point at the live site.
Decision and why: deploy without git metadata rather than changing the owner's git identity; the email choice is left to the owner.
Worth keeping for the write-up: a silent block: no build log and status UNKNOWN in the CLI; the reason was only visible in the dashboard.

## Still to capture for the write-up

- Screenshot of the first rough map next to the finished one
- The moment an island is opened on a block explorer for the first time (Gate 2, 8 Dec)
- Before and after the Pump.fun first-block fee (batches on 5 and 12 Dec)
- Total API calls, total hours, number of Claude Code sessions
- What was cut and why

## Angles for the article and the X post

- "I asked an AI to find me a hackathon idea. 20 ideas later it had found none. Here is what worked instead."
- How the idea was chosen by killing ideas with real data calls, not by scoring them.
- A map of 50,000 Solana tokens: what the islands are.
- 1,508 tokens that launched in the same 12 days and never stopped trading.
- What working with a chat assistant plus coding agents looked like: who did what, where it went wrong.

## Check before publishing

- Every number above against the report file it came from (research/maptest.md, maptest2.md, mappull.md, mapfull.md, maprefine.md).
- No wallet group described as one person, an operator, or a scam. No "wash trading".
- Prior-art claims re-searched on the day of publishing.
- CoinGecko attribution wherever its data is shown.

## 2026-12-09 — Reframe round (items 1 to 5; item 6 data and pages)

- Item 1: headline, subline (67 launches, $0.0047 median, checked against the data), lookup label and "regulars" on the site,
  README and drafts; methods paragraph on groups defined by shared wallets added; share images regenerated.
- Item 2: core 1 panel 2 figures fixed (8.0; 18.2), core 3 panel 2 fixed; SITE_URL guard; npm run verify extended with
  rendered pages (headless Chrome), share-image URLs, draft placeholders and the random list: PASS.
- Item 3: random list 712 of 712; pool-free core 1 summary (120 launches, 102 with buys); map default all ages with the nine
  confirmed cores outlined; hosted live lookup prepared, not deployed (docs/hosted-lookup.md; local harness 37 of 37).
- Item 4: fee study, 1,728 sampling calls; results in research/reframe.md section 4.
- Item 5: funding study, 913 RPC calls; results in research/reframe.md section 5. Site wording unchanged.
- Item 6: data/derived/token_flags.parquet and core_profiles.parquet (136 cores), research/profiles.md, /core/ pages and
  /data/ downloads page. Lookup card fields pending.
- Nothing pushed or deployed.

## 2026-12-09 — Redesign: the observatory record (and item 6 on the site)

- World, type, colour and motion as in the decisions table; direction and alternates in research/design-direction.md,
  direction contract at the top of web/app/layout.tsx.
- Built: masthead and colophon; landing (hero with the helicorder sheet, the check, the answer band, three records, the
  chart, the map); check card as a station report with the item 6 snapshot record; map sidebar and panel on paper with
  the map colours re-validated; methods as a numbered report with a contents rail; /core/ profiles and index; /data/
  downloads; /lookup/, /wallet/ and share pages; share images and favicon redrawn.
- Item 6 on the site: record strip on every card (50,000 tokens), 136 profile pages, downloads page; npm run verify
  check 9 (profiles, downloads, record fields): PASS.
- Impeccable detector: 6 findings, all fixed. Finish review: run as a fresh general-purpose agent following the skill's
  degraded reviewer instructions (the shipped reviewer agent is not installed here).
- Nothing pushed or deployed.

## 2026-12-09 — Redesign finish review

- Review captures: the first phone capture was invalid (window resized to the page, vh units stretched); recaptured with a
  fixed-window stitcher.
- Round 1 (disposition fix), 8 material fixes: one wallet findable on the sheet (ringed marks and a thread), sheet usable
  by keyboard and touch, needle-stroke traces on the card and share image, eyebrows removed, authored icon set instead of
  Unicode glyphs, level labels and no side rules, two pens only on the operate surfaces, phone nav, placeholder, example
  row and answer-band alignment.
- Round 2 (disposition fix): thread dash fixed (pathLength), default share image redrawn in the new grammar.
- Final verdict: ship. Reviewer ran as a fresh general-purpose agent on the skill's degraded instructions (the shipped
  reviewer agent is not installed). Contrast comments corrected to measured values (red 4.9:1 on paper, labels 5.2:1).
- npm run verify PASS; tsc and eslint clean. Morning notes: research/redesign.md. Nothing pushed or deployed.

## 2026-12-09 — DESIGN.md recorded from the built site

- web/DESIGN.md (430 lines) and web/.impeccable/design.json written from the shipped source: 25 colour tokens, 15 type
  roles, 11 components, 13 named rules, 10 sidecar snippets; contrast stated per ground (record red 4.9:1 on the page
  paper, 5.3:1 on a sheet; graphite 3.3:1 on the strip ground, marks only).
- The documenter found 4 defects; all fixed in source, then the document updated over the changed surface.
- Final: npm run verify PASS, tsc and eslint clean, share images regenerated. Nothing pushed or deployed.

## 2026-12-09 — Deployed: reframe round and redesign

- Owner asked to deploy. Pushed 20 commits to GitHub (kotebibo/cutouts, main 1165c33..e31f613) after a key scan of the
  183 changed text files (0 with a secret).
- Rebuilt with SITE_URL=https://cutouts-henna.vercel.app, regenerated share images, npm run verify PASS, copied web/out
  to tmp/cutouts and deployed with GIT_CEILING_DIRECTORIES (Vercel team mercato2): deployment cutouts-rh4mxd2dd,
  READY, production. Live checks: landing, /core/, /core/3/, /data/, /methods/, /lookup/, hero data, default share
  image and the groups CSV all answer 200; the live landing renders the new design.
- The hosted live lookup is not part of this deploy (static site; no keys set).

## 2026-12-09 — The map as a separate page

- New page /map/ (web/app/map/page.tsx): masthead, then the map filling the window; the key column opens with "The map",
  what it shows and the dataset line, and carries the disclaimer in its foot. Phones: map 62vh, key below, page scrolls.
- Landing: the map section is replaced by a band with "Open the map". Every map link (nav, colophon, start-here records,
  card core links, evidence links, wallet pages, core profiles, methods, 404) points at /map/#c=<core>; old links with a
  map view in the landing's hash (/#c=3&age=all) redirect to /map/ with the same hash (components/LegacyMapRedirect.tsx).
- Data paths made absolute (lib/data.ts "/data/", the manifest link, the landing's launch.json) so the map loads under
  /map/. npm run verify now opens core 1's and core 3's panels at /map/#c=…: PASS. DESIGN.md and the direction contract
  updated for the new page order.
- Committed locally; not pushed or deployed.

### 2026-12-09 14:44  Share images redrawn for the Cutouts brand
What was done: web/components/lookup/shareImage.ts redrawn on the dark ground (#0E1116). Per-token image: the mark and wordmark, the token's name and short address (JetBrains Mono), "N of M" in Space Grotesk 700 with the regulars' count in amber, the label "first-minute buyers were regulars", a 40-figure paper chain in the Logo's shape (solid amber for the regulars' share, light-blue outlines for new faces), a key ("Regulars", "New faces", "Figures show shares, not wallets"), and a footer with "Data provided by CoinGecko" and the first transaction's day. No first-minute buyers besides the creator: "No first-minute buyers / besides the creator", the chain all outline, the main pool's reported and sellable liquidity with its saved day, and the borrowed-name line. Default image: mark and wordmark, the landing's headline and sentence (lib/copy.ts), an amber chain running off both edges, the attribution; it no longer draws the helicorder sheet. setFaces() reads --font-grotesk, --font-inter and --font-jetbrains. The share page (app/share/[token]) and the card's share block restyled for the dark brand.
Result (with numbers): Goku 379 of 395 gives 38 amber and 2 outlined figures; Candle City 0 of 20 gives 40 outlined; Irys (0 first-minute buyers) shows $21.4M reported, $2.94 on the USDC side, <0.1%. Checked by drawing in headless Chrome from a scratch harness (no build, no dev server); eslint clean on the changed files; tsc clean for them (one unrelated error in app/data/page.tsx). web/public/og/*.png not regenerated yet (npm run og).
Decision and why: see the two share-image rows in "Decisions at a glance".
Worth keeping for the write-up: a hollow run is one cut piece: fill the run's shape in the outline colour, then fill it again in the ground colour pulled in by 1.5 px, so heads, bodies and strip share one outline with no seams.

### 2026-12-09 14:56  Map page restyled for the Cutouts brand
What was done: /map/ rebuilt as the full-window map with a slim key panel (300px sheet, 16px radius; phones: map first at 62svh, panel below). The panel holds "Map", the one-sentence lede (MAP_LEDE), the token search (labelled combobox), the legend (the 8 largest groups by colour with token counts, the rest and "No group", and a "Pattern confirmed · 9 groups" line), one "More" disclosure (colour by Group / Family / Sub-group / Hub group / Activity, token age, unlinked strip), and the disclaimer and dataset note quietly at its foot. The core list is gone from the map (components/CoreList.tsx deleted). Clicking opens a slim card: a group shows its name, token count, the amber "Pattern confirmed" pill where it applies, one sentence and "Open group page" (/groups/<id>/); a token shows its name, short address, its group and "Check this token" (/token/<address>/). Statistics, launch tests and family blocks left the map (LaunchSection and FamilySection kept, wording moved to "group", "bought" removed). lib/colors.ts and lib/activity.ts recoloured for the dark ground; map labels read "Group N" on panel chips, confirmed groups get amber chips and an amber ring; hover card slimmed to name, address, group and, outside the default colouring, the value coloured by. map.css rewritten on the brand tokens (no light-theme colours, no shadows). Hash links unchanged: /map/#c=3&age=all opens group 3 highlighted.
Result (with numbers): slots validated with the dataviz skill's validator, dark mode, surface #0e1116, adjacent and --pairs all: ALL CHECKS PASS; contrast 3.79, 3.48, 5.78, 3.66, 5.77, 5.95, 3.50, 6.48; worst all-pairs dE 15.9 normal (slots 1 and 8), 8.5 protan/deutan (slots 1 and 5); against amber at least 17.8 normal and 9.8 CVD (olive). Muted tones for the other groups 4.27 to 4.56:1; "No group" grey 3.22:1. Activity set worst pair 15.8 normal, 9.0 CVD. tsc and eslint clean on the changed files. A static mock of the panel and card (globals.css + map.css, headless Chrome, no build or dev server) showed no sideways scroll at 390px (scrollWidth 387 = clientWidth 387).
Decision and why: see the six map rows of 9 Dec in "Decisions at a glance".
Worth keeping for the write-up: with the hues around amber (OKLCH 33 to 113) taken out, a search over an OKLCH grid inside sRGB still found 8 colours that pass the all-pairs floors, which the skill says its own default 8 cannot; the price is one olive slot sitting 9.8 CVD from amber.

### 2026-12-09 15:25  Groups list and group pages (/groups/, /groups/<id>/)
What was done: New /groups/ (app/groups/page.tsx, GroupTable.tsx): headline "Groups", one sentence, one row per group from core_profiles.json with the name (link), token count and launch-pattern tag (amber "Pattern confirmed" pill, quiet "Not confirmed" pill, quiet "Not checked" text), sortable by name, tokens and tag with buttons in the header and aria-sort; tokens, most first, to start. New /groups/<id>/ for every group (generateStaticParams, dynamicParams false): "Group N" with the amber pill where confirmed, one sentence with the creation dates (pDay), up to three big numbers, "Open on the map" (mapCoreHref), then five folds: First minute (the two badge tests with group 1's figures beside them, median first-minute buyers, buys under $1 and $0.01, tokens read and skipped), Regulars or Linking wallets (with the CSV links), Its tokens (stale 24-hour volume, borrowed name), Liquidity (reported reserve, sellable, sellable under $100) and Family and related groups. Launch and liquidity figures carry data-fig/data-core as LaunchSection and DetailsPanel did. /core/ and /core/<id>/ are now redirect pages (client location.replace plus a plain link, noindex, canonical to the new page; all 136 ids kept). lib/profiles.ts gained build-time readers for cores.json and launch.json. app/core/core.module.css deleted (nothing imports it).
Result (with numbers): 136 group pages and 136 old /core/<id>/ pages; list tags 9 Pattern confirmed, 30 Not confirmed, 97 Not checked. Rendered in a scratch harness (no build, no dev server): group 1's page holds 17 data-fig elements and group 3's 22; every figure the audit lists for core 1 and core 3 is present and equals research/launchmap.md, except launch_badge on confirmed pages ("Pattern confirmed" against the report's "confirmed"; the audit's same_figure only maps "launch pattern confirmed"). Every number in the 139 pages' text is a fact, rule constant, date or a value of core_profiles.json, cores.json or launch.json; with core_profiles.json alone 126 pages would fail section 4. The list fits a 390px column without sideways scroll (headless Chrome, 390px frame). tsc and eslint clean.
Decision and why: see the four groups rows of 9 Dec in "Decisions at a glance".
Worth keeping for the write-up: the audit reads data-fig only from rendered (visible) elements, so figures moved into closed folds disappear from it unless the capture opens the folds first.

### 2026-12-09 16:10  How it works rebuilt for the Cutouts brand
What was done: /methods/ rebuilt with 21 sections and a contents rail; the 67-launch chart (now dots: regulars solid amber,
new faces hollow light blue, the one wallet's thread on a cut strip), the buy-size histogram (confirmed groups amber, group 1
light-blue outline, square bars), three groups to start from and the downloads moved in; /data/ forwards to
/methods/#downloads; "core" -> "group" and "bought" removed in visible text (the bot-check and census results kept as they
are, so "pool wallets" stays there).
Result (with numbers): tsc and eslint clean; npm run verify PASS with the page's 161 numbers (71 facts, 30 rule constants).

### 2026-12-09 16:30  Cutouts redesign: Home, result page, routing, verify (owner brief)
What was done: Home (/) reduced to the headline, one sentence, the large address box with Check, "Or try one:" (Goku, Irys,
Candle City, Surprise me from lookup_random.json), the Goku panel (dot chart from the saved example: 395 buyers in 60
seconds, 379 regulars; legend Regulars / New faces) and three link cards. Result page /token/<address>/ (components/token):
name, group link and Pattern confirmed pill; the verdict; three big numbers; the dot chart with Replay; "Against a typical
launch" (this token against the group 1 median launch: 8.0 buyers, 7.9% under $1); three folds holding every detail line
and evidence link; a clean card for tokens without a first minute or without buyers (group size, reported vs sellable,
stale and borrowed flags). Brand foundation: tokens, fonts (Space Grotesk, Inter, JetBrains Mono), the paper-doll logo,
header with "Check another token" on the result page, footer, shared primitives (BigNumber, pill, Fold, DotChart).
Old URLs: /lookup/?token= -> /token/<address>/, /lookup/ -> /, /core/ -> /groups/, /core/<id>/ -> /groups/<id>/, /data/ ->
/methods/#downloads (308 in scripts/serve.mjs and public/vercel.json; client redirects as a fallback); /#c=<id> -> /map/.
Wording: "group" for core, "sub-group" for sub-core, "bought" removed from the interface except the owner's Home headline.
Agents built the map page, the groups pages, How it works and the share images in parallel, each in its own files.
Result (with numbers): npm run verify PASS (facts 0, data files 0, launch rows 0, page numbers 0, rendered pages 0, share
images 0, drafts 0, random list 0, profiles 0 failing) over 11 rendered pages incl. a token answered through the shell;
no page scrolls sideways at 390 px; 290 static pages built. No number, analysis or data file changed. Not pushed or deployed.
Screenshots: research/screens/redesign-cutouts/ (desktop and phone per page).

### 2026-12-09 17:05  DESIGN.md for the Cutouts brand; last fixes; screenshots
What was done: web/DESIGN.md and web/.impeccable/design.json rewritten from the built code (documenter on the skill's
degraded instructions): 53 base tokens and 19 component entries, 16 named rules. Its defects that break the brief were
fixed (touch targets, amber misuse, old detail styling, map panel text size); remaining notes kept in DESIGN.md.
Result (with numbers): npm run verify PASS; screenshots retaken for all 8 pages at 1440 and 390 px
(research/screens/redesign-cutouts/, 16 files). One live read happened during capture on the local preview server
(3 RPC calls, ledger data/derived/rpc_calls_lookup.json); its cache file was removed so no data file changed.
Not pushed or deployed.

### 2026-12-09 18:10  Deployed the Cutouts redesign and the map page
What was done: on the owner's "deploy", committed the two data logs (the 3 RPC calls made by the local preview during
screenshot capture), pushed main to GitHub (80e1b99..1f8f8ab: the /map/ page, the Cutouts redesign, DESIGN.md and the
logs) and deployed the existing web/out build (built 15:58, newer than every source file) to Vercel production.
Result (with numbers): deployment cutouts-qju0ift2o, 2,352 files, live at https://cutouts-henna.vercel.app. Live checks:
/, /map/, /groups/, /groups/1/, /methods/, /wallet/, /token/_/, an example token page and a non-example token page all
200. Old URLs 308: /lookup/ -> /, /lookup/?token=<address> -> /token/<address>/ (the query is carried along, harmless),
/core/ -> /groups/, /core/3/ -> /groups/3/, /data/ -> /methods/#downloads. A non-address ?token value goes to Home, by design.
Worth keeping for the write-up: the submission drafts (docs/drafts) still describe the old site ("core", the old click
path) and need rewriting before the video is recorded.

### 2026-12-09 18:40  Project report
What was done: at the owner's request, a report on everything done from 2 to 9 Dec (research/project-report.md): the
idea search, the map, the fix, proof and night rounds, the reframe round, the two redesigns, the findings, the live
pages, the checks, mistakes, open decisions and what is left before 15 Dec. Numbers copied from this log and the
research reports; no new analysis.
Result (with numbers): 67 commits at the time of writing, all pushed; repository still private.
Worth keeping for the write-up: the report's "Mistakes" section collects the lessons in one place.

### 2026-12-09 21:30  Funding follow-up (groups 16, 17, 22) and site round
What was done: analysis/n19_funding2.py checked the 18 funders of the first funding study's samples of groups 16, 17
and 22 plus 2 new top-three funders (transactions, first and latest transaction, a sample of up to 700 transactions,
labels), traced 400 regulars at random per group, and checked which creators of each group's tokens sent SOL to traced
regulars, reading those creators' tokens' first minutes and tracing their buyers. analysis/n19b_examples.py traced the
buyers of three home example candidates. analysis/n19c_report.py wrote research/funding2.md and
web/public/data/funding.json. Site: a "Who funded the regulars" fold on each confirmed group's page; How it works gained
"Before and after Pump.fun's first-block fee" and "Who funded the regulars"; the sentence on the map's starting view now
says it opens on every age; the result page's bar reads "Typical launch"; the map opens fitted to the window and a group
label flies to its group. 50 new facts (fee and funding; 91 before, 141 now) in web/lib/facts.json, each located in its report line.
Result (with numbers): Solana RPC calls 3,181 of 40,000 (0 HTTP 429). 1 of 20 funders judged an exchange or service wallet
(DEFR...cjA7, a map hub), which funded 1 traced regular in the first study and 0 in the wider trace. Wider trace: group 16
32 funders, top three 90.8%; group 17 28, 93.5%; group 22 31, 74.8% (the same with the judged funder left out). Creator
link, 400 traced: group 22 194 received SOL from a creator of the group's tokens, 98 their first SOL; group 16 4 and 3;
group 17 0. The creator that first-funded group 22's regulars made one group token: 61 of its 72 first-minute buyers got
their first SOL from it. Proposed home example (not applied): Port, group 17, 369 first-minute buyers, 296 regulars, 292
first-funded by one wallet. npm run verify PASS (facts 0, data files 0, launch rows 0, page numbers 0, rendered pages 0,
share images 0, drafts 0, random list 0, profiles 0 failing). No page scrolls sideways at 390 px. Not pushed or deployed.
Decision and why: see the seven funding and map rows of 9 Dec in "Decisions at a glance".
Worth keeping for the write-up: four of group 22's funders made their first transaction on the same day, 15 Sep 2025,
and each sent 0.005 SOL in 55.0% to 97.8% of its SOL transfers. Group 16's 15 one-regular creator links all come from a
single regular. Solscan could not be read by a script. verify's page-number check accepts a number found inside any
fact's text, so "31" and "61" on the new sections passed by matching other facts; both are also funding facts, but the
check is looser than it looks.

### 2026-12-10 00:10  Deployed the funding follow-up round
What was done: on the owner's "deploy", pushed main to GitHub (c1d8b82..ea6c760: the project report and the funding
follow-up round) and deployed the verified web/out build (built 21:33 on 9 Dec, newer than every source file) to Vercel
production.
Result (with numbers): deployment cutouts-5ekvl4be5, 2,353 files, live at https://cutouts-henna.vercel.app. Live checks:
/, /map/, /groups/, /groups/16/, /groups/22/, /methods/, an example token page and /data/funding.json all 200; the
"Who funded the regulars" fold on /groups/22/, the fee section and the corrected map sentence on /methods/ are live;
/core/22/ still 308s to /groups/22/.

### 2026-12-11 03:30  Result page as a stats page; "Who funded them"; stricter verify; Port on Home; Surprise me
What was done: (owner, 10 Dec: the token page "unintuitive", folds "look like an FAQ", "Replay has no value"; "Surprise me
didn't work"; two pasted briefs; plan in research/plan-2026-12-10.md.) Result page rebuilt (components/token/): identity
(name and symbol, group, pill, address with Copy and Solscan), verdict, one ruled strip of figures, the first minute as a
chart readable at any second (slider, click, hover, Play steps through it; running counts of buys by regulars and new
faces; cumulative curves on the same axis; later buys dimmed), "Against a typical launch" as range rows, the buyers table,
a 3x3 token record and "How these figures were read", with no folded rows. Funding figure in the strip where every
first-minute buyer was traced (analysis/n20_token_funding.py): buyers whose first SOL came from the most common funder and,
where it applies, buyers sent SOL by the token's creator, both linked to the wallet on Solscan. "Who funded them" tab
(components/token/FundingView.tsx) for 100 traced tokens (analysis/n21_bubbles_trace.py, n21b_bubbles_site.py; report
research/bubbles.md): buyer bubbles (area by buy, floor), funders of 2+ buyers with lines, the creator marked with lines,
a layout computed at build time, funder details on click or keyboard, a table alternative, one caption line. Home: Port
first ("Port: 369 buyers in 60 seconds. 296 were regulars." and "292 of them got their first SOL from the same wallet."),
buttons Port, MarsCoin, Goku, Surprise me; Port and MarsCoin added to the saved examples (analysis/lookup_examples.py);
share images regenerated. Surprise me: the cause was the local preview sending every dataset token to the live route
(5 lookups per 10 minutes, slow Python start) and static answers having no name; saved answers now come first and names
ship as web/public/data/token_names/ (64 shards, masked like the map). verify: elements marked data-fact must show that
fact; untagged numbers no longer pass by appearing in some fact's text; rule constants are rules.ts's exported values;
the static check reads subscript prices whole; group numbers after "group" count as names when the group exists; hidden
tab panels and table alternatives are opened before capture; the minute chart's counts are recomputed. How it works:
the fee study and the funding study's scale (three of the nine confirmed groups) and that funding does not say who
controls the funder; facts tagged across How it works, the map, the wallet page and the buyer list. rpc.py: ledger saves
serialised (threads raced on one temp file and stopped the first trace run).
Result (with numbers): strict check before tagging: 112 static-page numbers and 43 rendered numbers failed (almost all
untagged facts; real ones: "$0.0" from split subscript prices on 6 group pages, "50,000" untagged on token and wallet
pages, "31" and "61" that had matched unrelated facts). After the round: npm run verify PASS (facts 0, data files 0,
launch rows 0, page numbers 0, rendered pages 0, share images 0, drafts 0, random list 0, profiles 0 failing), 144 facts,
141 tagged on How it works. Trace: 100 tokens, 11,378 first-minute buyers, all traced (100.0%); 4,405 RPC calls of
30,000; 0 HTTP 429. Funding figure on 103 tokens (100 plus 3 whose buyers were already all traced). Surprise me on the
local preview: three clicks, three named result pages, 0 live lookups. Screenshots: research/screens/round-2026-12-10/
(11). Not pushed or deployed.
Decision and why: see the ten rows of 10 Dec in "Decisions at a glance".
Worth keeping for the write-up: in group 22, 29 of the 30 traced tokens had a creator that sent SOL to at least one of
its first-minute buyers (research/bubbles.md). Spread-funded tokens read as a cloud with no hub: Goku's 395 buyers had
392 different funders.

### 2026-12-11 06:00  Redesign branch "redesign-soul": the sticker album (not merged, not pushed or deployed)
What was done: on the owner's request ("a new branch ... bolder ... more human ... a soul"), a new visual world for the
whole site on branch redesign-soul, built with the impeccable design skill's process: the product's mechanism, scene and
rut named; seven grounded candidates; the skill's seed (277a4905) assigned candidate 5, the sticker album; its six
challengers weighed and their disciplines folded in (overlap as the only depth, counters that step, every sticker
traceable to its wallet, counts against a ruled grid, one hand-lettered voice). The owner delegated the choice and asked
not to be interrupted, so no direction page was shown. Built: tokens and base components in app/globals.css (navy cover,
cyan field, tint, white sticker paper, ink outlines, yellow "got", dashed blue "need", magenta foil), new faces in
app/layout.tsx with the direction contract emitted as an HTML comment, Home as an album spread (components/home/
AlbumPage.tsx: Port's page of 369 slots, regulars' stickers pressing into place in buy order), the result page on a cyan
team band with sticker figures and the token's own album page following "Play the minute" (components/token/
TokenAlbum.tsx), the groups pages and How it works on cyan bands with banner lettering, the map on the navy night pitch
with magenta foil for confirmed groups, stacked buyer rows on phones, share images on the navy cover. Finish review by a
fresh agent on the skill's fallback instructions: recapture (five single-screen captures), then fix (8 material fixes:
the token's own album page, map colour meaning and pinned disclaimer, groups on bands with sticker figures, eyebrows,
colour drift, phone table, funder labels, the How it works rail), then fix (one partial and three regressions), then the
last precise item (the map ring colour) fixed and checked by pixel sampling. Declined with reasons: print-ink group
colours on the map; sticker cards instead of the groups table. DESIGN.md and .impeccable/design.json rewritten by a fresh
documenter agent from the built code.
Result (with numbers): npm run verify PASS on the branch (facts 0, data files 0, launch rows 0, page numbers 0, rendered
pages 0, share images 0, drafts 0, random list 0, profiles 0 failing). Contrast on the grounds: ink 15.6:1 on the tint,
17.5:1 on white, 6.4:1 on cyan; secondary 8.9:1 and 5.7:1 on the tint; yellow with ink 12.2:1; white on foil 5.1:1.
Screenshots: research/screens/redesign-soul/ (10). No number, analysis or data file changed by the redesign.
Decision and why: see the seven rows of 11 Dec in "Decisions at a glance".
Worth keeping for the write-up: the review's sharpest catch was that the thesis ("the page shows which ones you have
already got") was only true for the example on Home until the checked token got its own album page.
After the documenter: the gaps it listed were fixed in code and the record updated (focus rings ink, yellow on the cover;
the map tooltip's "Pattern confirmed" in foil; the funding graph's creator in ink, not foil; 44px wallet links; the
dfn and skeleton gradients removed; round 1px chips and badges made die-cut, confirmed badges foil; Big Shoulders 700
loaded; Home's address box focus in ink; the funder card's yellow wash replaced). DESIGN.md: 53 tokens, 15 named rules;
known gaps kept in it: the stale PRODUCT.md (it describes the dark redesign), the groups table, the map's eight slots
(weakest 3.22:1 on the navy canvas), tilts kept under reduced motion on Home's album.

### 2026-12-11 19:30  Fix round on the redesign branch (owner's eight items), before deploy
What was done: the owner's fix list on branch redesign-soul, one fix per item; no number or analysis changed.
1. Sideways scroll. The cyan bands on the result page and the group pages reached full width with margins of
   50% - 50vw. On Windows 100vw counts the scrollbar, so the band stuck out by the scrollbar's width and the page scrolled
   sideways (at 800: scroll width 793 against a window of 785; at 1440: 1433 against 1425). The band is now painted
   full width by a flat box-shadow spread clipped to its height (token.module.css, groups.module.css), which adds no
   scroll width. Found with a scanner that loads each page with real scrollbars and lists the deepest elements past the
   window's edge; the earlier scans hid scrollbars, which is why they missed it.
2. Stat cards. 4 cards: four across above 1080px, two by two below (never three plus one). 5 cards: five across, three
   plus two from 761 to 1080px, two plus two plus one on phones. 3 cards: three across, one plus two on phones. A phone
   rule lost to the more specific tablet span rules (MarsCoin's five cards stacked one per row at 390) until its
   specificity was raised.
3. Legend. The handwritten "got" and "need" beside Regular and New face removed from Home's album and the token's album.
4. "Pattern confirmed" on the map. Now a row of the map's new legend (item 7); measured whole, not cut, at 360, 390, 768,
   800, 1024 and 1440.
5. Buyer table filters. Checked against data/derived/launch_buys.parquet (sub-cent: a buy under $0.01) and
   wallet_pools.parquet (regulars): both filters count what their labels say; no fix needed. Port: all 369, regulars
   296, sub-cent buyers 296, both 231, regulars without a sub-cent buy 65, sub-cent buyers who are not regulars 65 (the
   two counts match by coincidence; the regulars who bought over $100 are among the 65). MarsCoin: 80, 66, 10 (both 2).
   Goku: 395, 379, 12 (both 2).
6. Offensive names. The site already masked every name on the block list (build_data.py, scripts/mask-names.mjs): result
   pages, the map, group pages, the buyer and funding views, share images and downloads showed none. Two research
   reports did: research/bubbles.md and research/token-funding.md printed the raw name of one traced token in group 22
   (BoK5...W5r8), shown on the site as "NIO (name hidden)". Masked by this pass: that one name. The report scripts
   (n19c_report.py, n20_token_funding.py, n21b_bubbles_site.py) now read names through analysis/site_names.py, the
   masked names the site ships, and were rerun (figures unchanged). npm run verify gained section 10: every string in
   the shipped data files and downloads, the built pages' text and everything visible on the rendered pages (chart text,
   tooltips and labels included) goes through the same matcher; any hit fails. A self-test makes sure the check bites
   (7 of 7 block-list words written as token names flagged; the 7 entries the masker skips on purpose are left out).
   Addresses and signatures (base58 runs of 32 or more characters, alone or inside a label) are identifiers and are left
   out: the first full run flagged one wallet address inside a "<wallet> on Solscan" link label, read through the
   matcher's leetspeak rules.
7. Map, full screen (built by a subagent, files listed in its report): no side list; the map fills the window under the
   masthead. Group 1 dim (#404a73, 2.04:1 on the navy). The 9 confirmed groups outlined in foil, one outline per patch
   (link distance 6 layout units; patches under 3% of a group dropped), with clickable foil chips that fly to the group.
   One floating card (name, badge, three figures from cores.json, "Open group"; a bottom sheet on phones). "Find a token"
   floats at the top. Legend bottom left: Pattern confirmed, Largest group, Other groups. Play control by creation date
   with month ticks: full at rest, Play runs from empty in about 8 s (12 steps of 700 ms under reduced motion). Other
   colour modes, toggles and "About this map" under one "More". verify's map ready condition: the legend and the canvas.
8. Less text on the result page. Explanations longer than about ten words moved behind a "How to read this" control
   beside their chart (components/ui/HowToRead.tsx, a details element): the minute chart, "Against a typical launch",
   the funding graph, the buyer table and "How these figures were read". Headings, numbers and short labels stay.
Result (with numbers): no page scrolls sideways at 360, 390, 768, 800, 1024 or 1440: on the build, home, Port, MarsCoin,
Goku, the groups index, group 22, How it works and the map (48 checks); group 17 on the dev server (6 checks). Wide
tables scroll inside their own boxes.
npm run verify PASS (facts 0, data files 0, launch rows 0, page numbers 0, rendered pages 0, share images 0, drafts 0,
random list 0, profiles 0, names 0 failing). Names check: 52,394 strings, 14 rendered pages, 0 shown; self-test 7 of 7.
Screenshots: research/screens/fix-round-2026-12-11/ (home, Port, MarsCoin, Goku, the map and group 22, at 390 and 1440).
Headless Chrome stopped starting on this PC today (it exits at once); every check and capture ran in headless Edge
(CHROME set to msedge.exe for npm run og and npm run verify).
Decision and why: see the six rows of 11 Dec on stat cards, bands, explanations, report names and the map in
"Decisions at a glance".
Worth keeping for the write-up: the sideways scroll only showed with real scrollbars; every earlier capture hid them.
The offensive name was masked on the site from day one but leaked into two reports written straight from the raw data.

### 2026-12-11 19:45  Merged the redesign into main and deployed it
What was done: on the owner's "yes merge it and deploy": the fix round committed on redesign-soul (fbaedd5), main
fast-forwarded to it (main now holds the stats-page and funding round 7c5efd1, the sticker-album redesign 7805b0b and
the fix round), main and redesign-soul pushed to GitHub, and the verified web/out build (built 18:49, newer than every
site source file; share images regenerated after it) mirrored into tmp/cutouts and deployed to Vercel production
(team mercato2) without git metadata.
Result (with numbers): deployment cutouts-pyg291t83, READY, aliased to https://cutouts-henna.vercel.app. Live checks:
9 URLs (home, map, groups, group 22, How it works, Port, MarsCoin, Port's share image, token_funding.json) all 200;
home, map and group 22 HTML byte-identical to the build; Port rendered live in headless Edge with 5 "How to read this"
controls and no error; the map with its legend and canvas.
Decision and why: merged by fast-forward (main had no commits the branch lacked). The full offensive name stays in the
git history of research/bubbles.md and research/token-funding.md (commit 7c5efd1, now pushed); the current files mask it.
Worth keeping for the write-up: the site went from the dark stats page to the sticker album in one deploy.

### 2026-12-14 Map: frame, fly-to and play fixes (owner's three items)
What was done:
1. Initial fit. The opening view and the Fit button frame the bulk of the linked tokens instead of all of them
   (components/map/view.ts structureBox): the box between the 3% and 97% quantiles of x and of y. With the unlinked strip
   shown, Fit still frames everything. The ring around the structure is linked tokens, mostly real small groups (99% of
   those between the 90% and 95% radius quantiles are in a group, median group size 215; of the outermost 1%, 437 tokens,
   34% are), each drawn as a tight cluster that reads as one dot.
2. Fly-to. Flying to a group (a chip, an outline, the card, the legend, a link such as /map/#c=3) zooms in until two of
   its tokens at the group's median nearest-neighbour distance are drawn as two dots with a 3px gap, and centres on the
   group's densest stretch (view.ts groupView, medianSpacing, separateZoom, densestCentre). A group already spread wide
   enough keeps the box fit. Median spacing of the confirmed groups' linked tokens: group 3 0.084 layout units, 5 0.075,
   9 0.075, 15 0.063, 16 0.089, 17 0.086, 22 0.099, 39 0.078, 56 0.094; group 1 0.517.
3. Play. A group's chip and its outline appear only once its first token has appeared: the first day is kept per group,
   per sub-group and per outlined part (hulls.ts parts now keep their tokens), and compared with the whole days played,
   so a chip never comes before its first dot.
Result (with numbers): frame box x -348.2 to 310.8, y -326.9 to 307.6 (659.0 x 634.6 layout units, against the full
954.3 x 931.2); 88.0% of the linked tokens inside it; fit zoom at 1440x900 from -0.53 to 0.02 (drawn 1.47x larger).
Checked in headless Edge on the build: group 3 (a blob before) and group 22 (its largest patch) open as separate dots;
the slider at the first day shows one chip (group 55), at 24 Sep neither group 39 nor group 22, at 22 Oct group 39 but
not group 22 (its tokens were created 24 Oct to 21 Nov). Typecheck and lint clean. npm run verify PASS (facts 0, data
files 0, launch rows 0, page numbers 0, rendered pages 0, share images 0, drafts 0, random list 0, profiles 0, names 0
failing). Screenshots: research/screens/map-fixes-2026-12-14/ (8). Not deployed.
Decision and why: see the three rows of 14 Dec in "Decisions at a glance".
Worth keeping for the write-up: what looked like stray tokens around the map were hundreds of small groups, each drawn
so tightly that it reads as a single dot.

### 2026-12-15 README and drafts rewritten for the current site; demo video recorded
What was done:
A. README.md and docs/drafts rewritten for the current site (groups, regulars, the current pages and click path; no
   "core", no old check page, no old design). The README leads with the funding finding and its scale (Port 292 of 369;
   MarsCoin 64 of 80 sent SOL by the creator; every first-minute buyer of 30 tokens in each of groups 16, 17 and 22
   traced: 2,301 of 3,638 (63.2%), 2,796 of 4,383 (63.8%), 1,617 of 2,058 (78.6%) got their first SOL from their
   token's most common funder; three of nine confirmed groups; in the other six the three most common funders funded
   6.0% to 28.0% of the regulars traced). Sections: the five judging criteria (CoinGecko endpoints and calls: about
   178,900 in all, from the ledgers; Solana: 95,312 RPC calls), "What we found about the data", "What did not hold",
   run steps, limits. It says plainly that the hosted site does no live reads. Drafts: submission.md (299 words),
   x-post.md (post 253 characters, replies 267 and 276), note-to-coingecko.md (three data findings),
   superteam-message.md; posts.md became x-post.md; video-script.md removed (the narration is docs/video/narration.md).
   The run steps were run from a clean clone (D:/cutouts-clean-test, commit 26553c8): venv 12 s, pip 50 s, npm ci 59 s,
   build-data 7 s (only manifest.json's generation times differ from the commit), build, verify PASS, preview served
   the home page, the map and a result page. The clean run found that the build needs SITE_URL and that verify fails a
   localhost build (share images 588); the README now says so.
B. Demo video from the local production build: docs/video/recorder/record.mjs (Playwright 1.65.1 video in Edge, then
   ffmpeg 9.0.1). Ten recordings (scene 5 in two), each cut from the moment its page was drawn; captions in the site's
   body face (700) in a solid strip under the page; every caption number read from the site's data, all equal to the
   brief's. Installed for it: the playwright npm package (docs/video/recorder) and Playwright's ffmpeg v1013 (user
   cache); ffmpeg was already on the PATH.
Result (with numbers): docs/video/cutouts-demo.mp4: 174.00 s, 1920x1080, 30 fps, H.264 and a silent AAC track, 22.3 MB.
docs/video/fan-clip.mp4: 12.00 s, 1080x1080, 4.6 MB. docs/video/narration.md: 375 words. Watched: a frame at the start
of every scene (no blank or loading frame), a key frame inside each, and the minute drag at two frames a second (0 to
58 s, then the whole minute: 321 and 73); every caption number matches the page behind it (292 of 369, 64 of 80, 392
for 395, 19,196, three of the nine). npm run verify PASS (facts 0, data files 0, launch rows 0, page numbers 0, rendered pages 0, share images 0,
drafts 0 (4 files, no placeholder), random list 0, profiles 0, names 0 failing). Not committed, pushed or deployed.
Decision and why: see the four rows of 15 Dec in "Decisions at a glance".
Worth keeping for the write-up: the clean clone caught what the working copy hid: the build had always been run with
SITE_URL already set.

### 2026-12-15 Home on first paint; map labels at any pixel ratio; demo re-recorded at 1.5x
What was done:
1. Home: the three example buttons (Port, MarsCoin, Goku), "Surprise me" and Port's album page (team header, title,
   the "292 of them" line, one square per first-minute buyer) are rendered at build time from the files the browser
   used to fetch (web/lib/homeData.ts; components/home/AlbumPage.tsx and CheckForm.tsx take them as props). "Surprise
   me" is enabled from first paint and fetches its list when pressed. verify: the home page is a build-time page of
   lookup_examples.json and token_funding.json (BUILD_TIME_DATA "index.html", also for the rendered landing page).
2. Checked under Slow 3G (2,000 ms latency, 50,000 bytes a second each way; local static host, no compression): at
   first paint (8,488 ms) the page held the four buttons, the album with 369 squares, its title and the 292 line, with
   0 scripts loaded; with JavaScript off, the same. The live site (the old home) at first paint (6,520 ms): one button
   ("Surprise me", disabled) and a skeleton; 8 s later the buttons and title but 0 squares; the squares between 8 and 20 s
   after first paint. index.html: 105,894 bytes (14,051 compressed) against 24,036 (5,264 as served).
3. Map labels: found while recording at 1.5x. deck.gl 9.4.1's CollisionFilterExtension drew no group label at device
   pixel ratios 1.25, 1.5 and 2 (all labels at 1; no console error); switched off, the labels drew. The label layers
   now thin overlaps on screen in components/MapView.tsx (thinOnScreen, with the extension's footprints: 1.15x for the
   foil chips, 2x for the others) and the extension is gone; the same labels draw at ratios 1, 1.25, 1.5 and 2. The live
   site keeps the bug until the next deploy.
4. Demo and fan clip re-recorded: page 1280x720 at a device scale factor of 1.5 (the browser launched at that scale:
   with emulation alone the frames were 1280x720, padded into the 1920x1080 video), caption strip over the bottom
   120 px; the map scene at 1280x600 with the strip under it. The home scene scrolls to a headline line break so the
   address box and the examples sit above the strip. Same scenes, captions and timings.
Result (with numbers): docs/video/cutouts-demo.mp4 174.00 s, 1920x1080, 30 fps, 29.2 MB; docs/video/fan-clip.mp4 12.00 s,
1080x1080, 5.1 MB. Frames checked: the first frame and a key frame of every scene (pages fill the frame, no blank or
loading frame, the map's labels drawn, Group 17 opened, every caption number matching the page). npm run verify PASS (facts 0, data files 0, launch rows 0,
page numbers 0, rendered pages 0, share images 0, drafts 0, random list 0, profiles 0, names 0 failing). Not committed,
pushed or deployed.
Screenshots: research/screens/home-slow3g-2026-12-15/ (4).
Decision and why: see the four rows of 15 Dec on the home page, map labels and the recording in "Decisions at a glance".
Worth keeping for the write-up: recording the demo at a laptop's 150% scaling found that the map had shown no group
labels on any Retina or scaled screen.

### 2026-12-15 Launch video rebuilt: close-ups that follow the cursor, screens made for the video, voice and sound
What was done: on the owner's brief (Screen Studio style, simple, as little text as possible, sound effects, a TTS
voice). New project docs/video/launch (Remotion 4.0.547, React 18.3.1, Playwright 1.65.1; one command: npm run make):
1. Four raw takes of the local build (home, Port's result page, "Who funded them", the map), captured from Chromium's
   screencast at 2560x1440 with every mouse position, click and key press logged (scripts/record-raw.mjs). The map
   take finds Group 17's label in a screenshot (the chip's top block of solid rows, as the thin outline ring under a
   chip joins its shape) and checks its card opened.
2. Voice: Kokoro v1.0 (fp32), af_heart; 11 lines, 198 words, 70.4 s (scripts/tts.py). faster-whisper (small.en, local)
   read every line back exactly, numbers included, and gave word timings (scripts/words.py). The owner's Kokoro files
   were in HyperFrames' cache (~/.cache/hyperframes/tts); a second copy downloaded before that was found was deleted.
3. Sound effects synthesized with numpy: whoosh, click, four key ticks, pop, chime, riser (scripts/sfx.py).
4. Video (src/): recordings in a rounded window on the cyan page with a camera that eases into close-ups (up to 1.95x)
   and follows the cursor, a drawn cursor with a ring on each click, click and key sounds at their logged moments;
   custom screens: Port's funding fan building from the site's own layout (369, then 292 as the voice says it), the
   title, MarsCoin's creator fan against Goku's 392 funders, 19,196 over a daily chart that stops, "3 of 9" with groups
   16, 17 and 22 lit, the outro with the address, "Data provided by CoinGecko" and the disclaimer. Every on-screen
   number is read from public/data/figures.json (copied from web/lib/facts.json and token_funding.json).
Result (with numbers): docs/video/cutouts-demo.mp4 85.23 s, 1920x1080, 30 fps, H.264 and AAC 48 kHz, -15.6 LUFS,
peak -1.3 dBFS, 26.9 MB; docs/video/fan-clip.mp4 10.80 s, 1080x1080, 1.2 MB; docs/video/cutouts-demo.srt 11 lines.
The full soundtrack transcribed back in order with every line intact. Frames checked at the key moment of every scene.
Not committed, pushed or deployed.
Decision and why: see the four rows of 15 Dec on the launch video in "Decisions at a glance".
Worth keeping for the write-up: the video's numbers are not typed into it; they are read from the same files as the
site, and each one lands on the word that says it.

### 2026-12-15 Launch video revised on the owner's notes: SOL said as a word, two scenes cut
What was done: SOL was read letter by letter. Kokoro's phonemes for the spellings: SOL "S-O-L", Sol "sahl", soul "sole";
the voice script now writes "soul" (captions and subtitles keep SOL; scripts/tts.py CAPTIONS). In "were sent soul by"
the transcript heard "sold by"; with a comma before "by" it heard "soul". The "3 of 9 groups" scene and the 19,196
stale-volume scene were cut (owner: the video is a pitch; the scale caveat stays in the README and the submission,
the stale-volume finding in the README and the note to CoinGecko). Subtitles are now the lines as written.
Result (with numbers): docs/video/cutouts-demo.mp4 65.17 s (was 85.23), 9 lines, 137 words, 52.7 s of speech, -16.0 LUFS,
peak -1.4 dBFS, 25.6 MB; docs/video/fan-clip.mp4 10.50 s; docs/video/cutouts-demo.srt 9 lines. The full soundtrack
transcribed back with every line intact and "soul" three times. Frames checked across all nine scenes.
Decision and why: see the two rows of 15 Dec on the cut scenes and SOL in "Decisions at a glance".
Worth keeping for the write-up: the owner's read on the stale-volume beat was right for the wrong reason, and the fix
was the same either way: a finding that needs a paragraph of context does not belong in a 65-second pitch.

### 2026-12-15 Map first: wording C on the site and in the drafts; the hosted live lookup made ready (not deployed)
What was done: the owner chose to sell the token map first, with wording C.
1. web/lib/copy.ts: headline "Same wallets. Different tokens.", sentence "50,000 Solana tokens, placed by the wallets
   they share." (the 50,000 is the dataset_tokens fact); SITE_DESCRIPTION in web/lib/dataset.ts to match. Home leads
   with the map: the headline, the sentence, "Open the map" and "Check a token", and a picture of the map
   (web/public/map-preview.webp, 1200x900, 80 KB, taken from the site's map by docs/video/launch/scripts/map-preview.mjs).
   The token check follows in #check, with the example buttons and Port's album page in the static HTML.
2. README's top, docs/drafts/submission.md (235 words), x-post.md (post 186 characters, replies 192 and 251) and
   superteam-message.md rewritten map first. The submission's "every token in the pool listing's long tail" was false
   and became "50,000 long-tail Solana tokens".
3. Hosted live lookup: web/scripts/assemble-deploy.mjs wrote its own vercel.json over the site's, which would have
   dropped the /token/:address/ rewrite and the redirects; it now merges them (trailingSlash, 5 redirects, the status
   and token rewrites, maxDuration 60). scripts/test-hosted-lookup.mjs: dry run 26 of 36 (the other 10 are live checks
   that need the network); live run 36 of 37, the one difference an outside-dataset token's USD total about 0.1% apart
   (SOL price timing), buys and seconds identical; 6 live lookups; an outside token took 3 RPC and 6 CoinGecko calls in
   2.36 s.
Result (with numbers): build, npm run og (the default share image now carries the new headline) and verify. The first
verify failed with page numbers 1 and rendered pages 1: the 50,000 in the new sentence was untagged; the sentence now
goes through Tagged with dataset_tokens. Second run: all ten checks 0 failing, PASS. Not committed, pushed or
deployed; the hosted lookup waits for the owner's "deploy" (the two keys go to Vercel as environment variables, piped
from .env.local). Until then the README's "the hosted site does no live reads" stays true, and the drafts' "paste any
Solana token" is true only locally.
Decision and why: see the rows of 15 Dec on wording C, map first, "50,000" and the assembler in "Decisions at a glance".
Worth keeping for the write-up: "every token" was tempting because any token can be checked live, but the map holds
50,000; the claim has to fit what the picture shows.

### 2026-12-15 Launch video v3: map first, 2:28, told along the judging criteria
What was done: on the owner's note ("make it longer, a minute is short, but keep the pace and quality the same") and
the judging criteria. 17 scenes: the map forming, the tagline, the problem, how the map is built, the site's map,
Group 17's page, the regulars on chain, the token check (home, album, scrub), Port's funding fan, the funder's card,
MarsCoin against Goku, a live check (typed, then the result), verify, the outro.
1. New screens (docs/video/launch/src/Scenes2.tsx): all 50,000 tokens flying into the site's layout (scripts/map-data.py
   from data/derived/tokens.parquet: 43,647 linked in the site's colours, 6,353 unlinked in the band, labelled "Not
   linked: 6,353 tokens"), the camera pushing in to the linked tokens on "tokens that share wallets" and the nine
   confirmed groups' labels on "side by side"; the tagline; Port's real first minute on a 60-second axis with "New
   interest?" and "The same crowd?"; CoinGecko API, /top_traders, /top_holders and the call count (178,900, read from
   the README's table), two tokens' wallet lists, three shared wallets lit, "Tied", then 50,000 tokens, 3.9M ties and
   136 groups over the map; 775 launches read from Solana, nine of the 67 launches of the regular seen most with its buy
   marked, median buy $0.0047; a terminal with verify's real summary line; the outro with the tagline.
2. Two new takes: Group 17's page with "Who funded the regulars" opened, and a live check of HOLY AURA
   (3NtGQ6yQw87CYBZxGJicbUX416qMGtHqMFzrBiAsJafx) on the local server. The token was created at 01:05:53 UTC and read at
   01:17:50 UTC, 12 minutes later; the server logged "lookup 3NtG…Jafx -> 200 in 5.3 s". A stopwatch over the result
   shows the take's own 9.1 s from the click to the result on screen. The first try hit the local server's visitor
   limit (5 lookups in 10 minutes, kept in memory); restarting the local server cleared it.
3. scripts/assets.mjs copies every figure and data file the screens show (figures.json from web/lib/facts.json, the
   site's data files and the README); scripts/stills.mjs renders frames to check by eye ("built+9" for a moment in a
   scene); scripts/render.mjs also makes the square map clip.
4. Voice: 17 lines, 340 words, 122.8 s of speech; Whisper read every line back as written. Two lines were corrected
   against the sources before rendering: "about 179,000 calls" now says "in all" (the README's total covers every
   endpoint), and "launched minutes ago" became "was twelve minutes old".
Result (with numbers): docs/video/cutouts-demo.mp4 148.20 s, 1920x1080, 30 fps, H.264 and AAC, -16.0 LUFS, peak
-1.0 dBFS, 45,739,290 bytes; docs/video/map-clip.mp4 10.63 s, 1080x1080, 14,675,276 bytes; docs/video/fan-clip.mp4
10.50 s, 1,163,207 bytes; docs/video/cutouts-demo.srt 17 lines. The full soundtrack transcribed back with all 17 lines
in order; SOL was heard as "sold" in the MarsCoin line, and with a prompt naming the word as "sol" in both the mix and
the line alone (the chime before it ends 0.36 s earlier). Frames checked at every scene of the encoded file; after the
first render the live result's camera was moved from the cursor to the yellow card ("1 of 21, most in Group 3"), which
the line is about. Not committed, pushed or deployed.
Decision and why: see the rows of 15 Dec on the 2:28 video, the 50,000-dot opening and "179,000 calls in all".
Worth keeping for the write-up: the live scene is only honest if it is checkable; the token's creation time, the read
time and the server's log line are all kept, so "twelve minutes old" and "in seconds" can be shown, not just said.

### 2026-12-15 Hosted live lookup switched on and the site deployed (owner: "deploy")
What was done: SOLANA_RPC_URL and COINGECKO_API_KEY added to the cutouts project's production environment with
`vercel env add`, each value piped from .env.local (quotes and line endings stripped; only its length and scheme were
checked, never shown); Vercel stored both as sensitive. web/out (the build verify passed on) assembled with
scripts/assemble-deploy.mjs into tmp/cutouts-hosted: 2,847 files (101.0 MB), the function 48 files (0.2 MB),
data/hosted 260 files (23.8 MB; 787,564 wallets, 0 key collisions, 49,999 tokens with lists, 2,847,893 token-wallet
pairs, 1,000 coins, 2,447 SOL price points); vercel.json with trailingSlash, 5 redirects, the status and token rewrites
and maxDuration 60. Deployed with GIT_CEILING_DIRECTORIES as production cutouts-qcqc8pii0-mercato2.vercel.app
(dpl_BUPmtYC5aBme8eXNxJXKANgHhTqj), aliased to cutouts-henna.vercel.app. No Upstash store.
Result (with numbers): /api/lookup/status.json answers {"ok":true,"live":true,"schema":3,"limits":"approximate"}.
Goku (a landing example) answers from the snapshot. A token outside the dataset (G3WC…pump, FERAL SPECTER) read live in
4.51 s with 3 RPC and 6 CoinGecko calls; asked again, X-Vercel-Cache HIT. In a browser on the live site (Home, type the
address, Check): FERAL SPECTER's result in 1.6 s (cached), HOLY AURA's in 2.6 s (an uncached live read), both on
/token/<address>/. The site's request to /api/lookup?token=… gets one 308 to /api/lookup/?token=… (trailingSlash) and
the browser follows it. README: the live-site paragraph now says the hosted site reads any token live, with its limits;
docs/hosted-lookup.md says it is switched on. Not committed or pushed (the deploy is of the working tree).
Decision and why: see the two rows of 15 Dec on Upstash and the redirect in "Decisions at a glance".
Worth keeping for the write-up: the claim in the video and the drafts ("paste any Solana token") became true only with
this deploy; until then it was true on the local server alone.

### 2026-12-15 Upstash store connected; limits shared
What was done: the owner created the Upstash for Redis store cutouts-lookup (Free, Washington, D.C., iad1, next to the
function) and connected it to the project's production environment; KV_REST_API_URL and KV_REST_API_TOKEN appeared
there (with KV_REST_API_READ_ONLY_TOKEN, KV_URL and REDIS_URL). The same assembled folder was redeployed so the function
reads them: production cutouts-rimub61ml-mercato2.vercel.app, aliased to cutouts-henna.vercel.app. No code change (the
function already reads that pair). Vercel's quickstart steps (vercel link, env pull, installing @upstash/redis) were
not needed.
Result (with numbers): /api/lookup/status.json answers {"ok":true,"live":true,"schema":3,"limits":"shared"}. A live read
of G3WC…pump logged "lookup G3WC…pump -> 200 ok rpc=3 cg=6 2.5 s, limits shared", with header x-lookup-limits
"shared (Upstash Redis)" and no "lookup store:" error line (a failed Upstash call logs one and falls back to memory).
Two repeats with changed query strings were answered by Vercel's CDN without calling the function (no lookup line, the
first read's timestamp 03:11:22Z in the body). README and docs/hosted-lookup.md now say the limits are shared.
Decision and why: Washington, not Frankfurt: the store is called several times per lookup by the function, which runs
in iad1; across the Atlantic each call would add about 80-90 ms.
Worth keeping for the write-up: the off switch is now one command in Upstash's console (SET lk:off 1), no redeploy.

### 2026-12-15 11:40  Every group read at launch; badges, regulars, funding and the site recomputed (owner: "go with a")
What was done: analysis/n22_launch_rest.py read the 115 groups not read in night task 1 to its standard: up to 30
launches each with n1_fetch.process_token (mint + listing pool + migrated pool, first 60 seconds, tokens over 2,000
transactions skipped and counted), proof-round tokens first, then the group's other tokens in a seeded order
(random.Random(7000 + group)); the 97 unread groups first (most tokens first), then the 18 read in the proof round only.
Own ledger data/derived/rpc_calls_rest.json (cap 60,000), 5 calls a second (3 to 6 adaptive), 6 workers; state in
data/derived/rest1_sample.json, log in rest1_fetch.log. n2_launch_cores.py reads that sample next to night1_sample.json.
Then the creator fix (cap raised to 40,000), the badges, families, bot check, held-out check, census (saved responses,
run tag 2026120823), funding study and its follow-up and report, profiles, hero, findings report, token funding, bubble
site files, lookup index and examples, wallet index and facts; then build-data, build, og and verify. Not run:
n11_drafts.py (the drafts are hand-written) and n21_bubbles_trace.py. Code: the funding report and facts treat a group
as concentrated only when its most common funder funded 2 or more traced regulars; the methods page lists the
concentrated groups beyond 16, 17 and 22 from public/data/funding.json; the launch report and the rpc_calls fact count
both launch-read ledgers; the random-token list limit is 150,000 bytes; a group with no readable token says so on its
page ("each of the N tried has more than 2,000 transactions") instead of "not read yet"; the regular-seen-most chart
narrows its rows past 90. Favicon: web/app/icon.svg is now the header's three amber cut-out figures on the masthead navy
(the old icon did not match the redesign).
Result (with numbers): the read took 98.3 minutes and 26,265 calls (26,259 answered 200, 6 rate-limited, no errors):
1,636 launches picked, 3,137 candidates skipped for over 2,000 transactions, 4,773 tried; 41 groups reached 30; in 20
groups (79, 85, 89, 94, 102, 103, 106, 107, 108, 113, 116, 117, 118, 120, 122, 125, 126, 127, 129, 131) every token has
over 2,000 transactions. Creator fix: 2,358 token records, creator changed for 599, 9,512 new calls (ledger 12,440).
Badges: 116 groups read, 2,356 launches read, 4,394 skipped; 43 confirmed, 73 not confirmed, 20 not checked (was 9, 30,
97). Of the old nine, group 56 is no longer confirmed (median first-minute buy $1.71 over 30 launches, was confirmed on
3); 23, 27 and 48 moved from not confirmed to confirmed; 32 groups never read before are confirmed (24, 25, 26, 28,
29, 30, 31, 32, 33, 34, 36, 38, 41, 44, 45, 46, 52, 53, 55, 59, 60, 62, 64, 66, 68, 78, 81, 88, 91, 104, 115, 134).
Regulars: 28,369 pool rows, 27,495 distinct wallets (was 10,450), 18,392 seen buying at launch; confirmed groups'
pooled median first-minute buy $0.048 (was $0.064). Families: 4 of 99 groups and 40,189 tokens (was 5, 64, 35,022).
Bot traces, none matched: 4.4% of buys at the 5 most common amounts (was 5.5%), median wallet age 38.5 days (37.9),
49.4% ever sold (49.1%); 740 new calls (ledger 2,574). Held-out check: 96.0% of the 100 A tokens had 5 or more pool
wallets among their first-minute buyers, 1.0% of the B tokens; median pool share of buyers 62.6% (was 84.7%); ledger
6,819. Census: 4 of the 19 sub-cent-swarmed new launches had 5 or more first-minute buyers from one group's regulars
(3 group 68, 1 group 31; was 0); no CoinGecko call. Funding study: 43 groups traced, 3,282 new calls (ledger 4,195):
beyond 16, 17 and 22, groups 28 (one wallet funded 39 of 50 traced regulars, top three 82.0%), 64 (18 of 50, 72.0%)
and 134 (9 of its 16, 75.0%) are concentrated; the other 37 are spread, top three 6.0% to 30.0% where 50 were traced
(group 115: 4 regulars, 4 funders); in group 62 all 50 traced regulars received SOL from a creator of the group's
tokens in their first 25 transactions. Port (369 buyers, 292 from one funder), MarsCoin (64 of 80 sent SOL by the
creator) and Goku (395 buyers, 392 funders) unchanged. Regular seen most: 277 launches, median buy $0.46, 29,078 buys,
24.9% by regulars, median second 2 (was 67 launches, $0.0047). Solana calls in all: 135,695 (launch reads 99,394;
check reader 6,819; funding 11,781; creators, bots, fee sampling and probes 17,701). Facts: 42 of 146 changed, 2 new
(funding_spread_groups 37, funding_conc_first_groups 3). Verify PASS (facts 0, data files 0, launch rows 0, page numbers
0, rendered pages 0, share images 0, drafts 0, random list 0, profiles 0, names 0 failing). README, docs/drafts
(submission, x-post) and the video narration updated by hand. Not committed, pushed or deployed.
Decision and why: see the nine rows of 15 Dec on the launch read, the badge rule, the creator cap, the funding study,
the concentrated rule, the bubble trace, the drafts, the random list and the chart in "Decisions at a glance".
Worth keeping for the write-up: reading every group changed the headline from nine groups to 43. The rule did not
change; the nine were what the overnight sample could see. Of the 21 groups read overnight (group 1 and the 20 largest
after it), 7 are confirmed; of the 95 groups with a readable token read today, 36 are.

### 2026-12-15 16:28  Launch video re-rendered with every group read; the opening's labels kept inside the picture
What was done: the first render (started 11:45) drew all 4,494 frames of the main video, then the soundtrack's render
failed to start when the PC ran out of memory (exit status 3221225794, 0xC0000142); Claude Code also stopped the local
servers. On the owner's "go ahead" (7.2 GB of 15.7 GB free): the soundtrack and the encode were run on the frames on
disk with render.mjs's own commands (a scratch script), then `node scripts/render.mjs FanClip MapClip srt`. Frames of
the encoded file checked at every scene: 2,356 launches, 277 launches with median buy $0.46; Group 17's page (400
traced, 28 wallets, 93.5%, 357 of the 400) and Port (292 of 369), MarsCoin (64 of 80) and Goku (392 funders for 395
buyers) unchanged; verify's line; the outro. Found in the opening: with 43 confirmed groups, the labels of groups
outside the box the camera pushes in to were cut by the picture's edge (top and bottom in the video; left, right and
bottom in the square clip), one sat on the "50,000" count and two pairs overlapped in the square clip. Fixed in
docs/video/launch/src/Scenes2.tsx (MapForm): a label is shown only when its box (estimated from the font size) stays
8 px inside the picture, clear of the count and of the labels already shown, both when the labels pop and at the end of
the drift; the framing is unchanged. Then `node scripts/render.mjs Launch MapClip`. docs/video/narration.md (the hook
row) and docs/video/README.md (2:30) updated.
Result (with numbers): docs/video/cutouts-demo.mp4 149.80 s, 1920x1080, 30 fps, H.264 and AAC, -15.9 LUFS, true peak
-0.9 dBFS, 46,767,162 bytes; docs/video/map-clip.mp4 10.63 s, 1080x1080, 14,851,212 bytes; docs/video/fan-clip.mp4
10.50 s, 1080x1080, 1,166,563 bytes; docs/video/cutouts-demo.srt 17 lines. Labels in the opening: 31 of 43 in the video,
30 in the square clip (chips counted by colour in the stills). Not committed or pushed.
Decision and why: see the row of 15 Dec on the video opening's labels in "Decisions at a glance".
Worth keeping for the write-up: a picture made for nine labels does not hold 43; the data change reached the video's
first seconds, not only its numbers.

### 2026-12-15 16:33  Site deployed with every group read (owner: "deploy")
What was done: web/out from the 11:35 build (SITE_URL set; verify PASS at 11:36; since then only web/PRODUCT.md
changed, which is not part of the site) assembled with web/scripts/assemble-deploy.mjs into tmp/cutouts-hosted: 2,847
files (133.1 MB), the function 48 files (0.2 MB), data/hosted 260 files (23.8 MB; 787,564 wallets, 0 key collisions,
49,999 tokens with lists, 2,847,893 token-wallet pairs, 1,000 coins, 2,447 SOL price points). Deployed with
GIT_CEILING_DIRECTORIES as production cutouts-8y5zso1jp-mercato2.vercel.app (dpl_JCeQiUiJcyiJzrNfpRthWVx2G6uA),
aliased to cutouts-henna.vercel.app.
Result (with numbers): /, /methods/, /groups/79/ and /icon.svg answer 200; /methods/ shows 2,356; /groups/79/ says
"each of the 29 tried has more than 2,000 transactions, the most a launch read takes"; /groups/28/ says "39 of the 50
got their first SOL from the same wallet"; /icon.svg is byte for byte the build's (the new favicon);
/api/lookup/?status=1 answers {"ok":true,"live":true,"schema":3,"limits":"shared"}. Not committed or pushed (the
deploy is of the working tree).
Decision and why: none; the deploy procedure as before.
Worth keeping for the write-up: the live site now says 43 confirmed groups, read the same way for every group.

### 2026-12-15 17:41  Burned-in subtitles with kinetic type; colours follow the background (owner's feedback)
What was done: on the owner's note (viewers liked the video; it lacked subtitles; their colours should change with the
background; kinetic typography if possible). docs/video/launch/src/phrases.js: each line as written (vo.json caption)
is timed word by word from the transcript (vo-words.json; a written word the transcript split, such as "2,356" heard
as "2" ",356", takes the first part's start and the last part's end; a word heard differently, such as "SOL" as "soul",
is taken one for one; no transcript word left over on any of the 18 lines), then cut into clauses at sentence ends,
colons and commas, and each long clause into the fewest, most even phrases of at most 38 characters (26 in the square
clips), not ending on a short function word or a number. src/Captions.tsx draws them: the plate rises in, the words
still to come show at 30% opacity, each word pops up as it is said (numbers in Big Shoulders, larger, with more
bounce), and the word being said takes the accent colour. Styles from the subtitle band (y 890 to 1040) of the
rendered video, mean brightness per scene: hook 0.10, title 0.09, problem 0.93, built 0.72 (0.94 to 40.5 s, 0.09 from
41.5 s), map 0.47, group 0.75, chain 0.10, home 0.81, album 0.72, scrub 0.86, fan 0.93, funding 0.85, compare 0.92,
live 0.85, liveResult 0.57, verify 0.09, outro 0.09. src/Screen.tsx: the recording window is 1584x891, 26 px from the
top (was 1728x972, centred). src/Scenes2.tsx: the opening's labels also keep clear of the subtitles' place.
scripts/render.mjs writes the .srt from the same phrases and timing (src/phrases.js TIMING). Both square clips have
subtitles too (X plays clips muted). Fixed on the way, from stills: the gap between words was 0.27 em of a 16 px
default (set on the subtitle's own size); the plate's height squeezed the text (content-box); captions.js and
Captions.tsx are one name to Windows (renamed phrases.js); an infinite fade range stopped the stills. Docs: the video
README (files table, "Subtitles" step), narration.md (the hook row) and the root README's demo line.
Result (with numbers): docs/video/cutouts-demo.mp4 149.80 s, 1920x1080, 30 fps, -15.9 LUFS, true peak -0.9 dBFS,
47,224,718 bytes, 77 phrases; docs/video/map-clip.mp4 10.63 s, 14,565,493 bytes, 5 phrases; docs/video/fan-clip.mp4
10.50 s, 1,330,502 bytes, 5 phrases; docs/video/cutouts-demo.srt 77 cues (was 17 whole lines), none overlapping, the
longest 39 characters. Labels in the opening: 26 of 43 in the video, 25 in the square clip (counted by colour).
Frames of the encoded files checked at ten scenes and in both clips. Not committed or pushed.
Decision and why: see the three rows of 15 Dec on the subtitles, their colours and the recording window.
Worth keeping for the write-up: subtitles changed the layout, not only the text: the recordings moved up into a
smaller window so the words never sit on the site.

### 2026-12-15 17:55  Submission check against the form; form answers drafted
What was done: the owner pasted the Long Tail Track submission form (link, tweet link, public GitHub repository, demo
video up to 3 minutes on YouTube, Loom or X, pitch, CoinGecko's role, Solana's use, X handles, feedback, anything
else). Checked: the GitHub repository is private; nothing since 6299407 is committed (951 changed or new paths); the
live site is current; the video is 2:30. Before any change of visibility, the full history (all refs, by pickaxe) and
the working tree (tracked and untracked, data/raw left out) were searched for the CoinGecko key and the RPC endpoint's
key, read from .env.local and never shown: 0 commits and 0 files hold either; .env.local is ignored. Answers drafted in
docs/drafts/submission-form.md, every number checked against web/lib/facts.json (3,901,325 ties, 136 groups, 2,356
launches, 43 groups, 135,695 RPC calls, about 178,900 CoinGecko calls; 27,586 and 19,196; $114,299,012 and $10.40;
14,610).
Result (with numbers): left for the owner: commit and push, the repository made public, the video uploaded (YouTube or
Loom), the X post, the X handle. Nothing committed, pushed or made public.
Decision and why: none.
Worth keeping for the write-up: the form asks for a public repository; the repository had been private since the start.

### 2026-12-15 21:24  GitHub repository made public
What was done: on the owner's word ("can u make the repo public"), before the change, all 77 commits were searched
once more for common secret shapes (GitHub and AWS tokens, private keys, sk- and Slack tokens, api-key= and api_key=
values), printing file names only: none found (the 17:55 search had already found neither of the project's own keys).
Then gh repo edit kotebibo/cutouts --visibility public. The form draft's repository line no longer says "once public".
Result (with numbers): https://github.com/kotebibo/cutouts is PUBLIC (gh repo view), opens without a login (HTTP 200).
The public main is 6299407; today's work (launch read, recompute, favicon, deploy, subtitled video) is still not
committed or pushed. The commit email is now visible in the public history, as told to the owner beforehand.
Decision and why: none (the owner's call).
Worth keeping for the write-up: the repository stayed private for the whole build and went public on the last day.

### 2026-12-15 21:40  X post with tags and thanks
What was done: the owner asked for an X post tagging CoinGecko and Superteam, thanking Superteam Georgia for the
feedback during the hackathon, with a few sentences on what was built. Handles checked: @SuperteamGEO is linked from
ge.superteam.fun; @superteam and @coingecko are linked in the hackathon's coverage on Solana Compass. Three options
written into docs/drafts/x-post.md; the earlier post and its two replies kept below them.
Result (with numbers): A 268, B 263, C 266 characters of 280, counted as X counts them (a link is 23). A recommended,
with docs/video/map-clip.mp4 attached and the two earlier replies under it (Reply 2 carries "Data provided by
CoinGecko"). Nothing posted.
Decision and why: see the row of 15 Dec on the X post.
Worth keeping for the write-up: three tags and a link leave about 220 characters for the product.

### 2026-12-15 21:50  Form answers made paste-ready; one-line pitch tightened
What was done: on the owner's ask for the remaining form entries, name and pitch first. docs/drafts/submission-form.md
now holds one line per answer (no hard wraps, so nothing breaks when pasted). The pitch now says "which of those
wallets come back launch after launch" in place of "which of them are regulars" (the term is explained in the Solana
answer, not in a one-liner). The tweet line points to option A of docs/drafts/x-post.md.
Result (with numbers): numbers unchanged from the 17:55 check (3,901,325 ties, 136 groups, 2,356 launches, 43 groups,
135,695 RPC calls, about 178,900 CoinGecko calls; 27,586 and 19,196; $114,299,012 and $10.40; 14,610). Nothing
submitted.
Decision and why: none.
Worth keeping for the write-up: a one-line pitch cannot lean on a term the reader meets later.

### 2026-12-15 22:00  Everything committed and pushed (owner: "commit and push")
What was done: git add -A and one commit of all work since 6299407 (the launch read of every group, the recompute,
the site changes and favicon, the re-rendered and subtitled video, the submission drafts, the build log); the
pre-commit keyscan ran on the staged files; pushed to origin main. .env.local, data/raw and the .new.mp4 render stay
ignored.
Result (with numbers): commit eea03e8, 952 files, keyscan "952 files scanned, 0 with a secret"; pushed 6299407..eea03e8;
largest file docs/video/cutouts-demo.mp4 at 47,224,718 bytes (under GitHub's 50 MB warning). The public repository
now matches the deployed site. This entry follows in its own commit.
Decision and why: none.
Worth keeping for the write-up: a day of work went public in one commit, scanned for keys before it left the machine.
