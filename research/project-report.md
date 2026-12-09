# Cutouts: what we have done (2 to 9 Dec 2026)

Written 9 Dec 2026, 18:40 Tbilisi time. Sources: BUILDLOG.md, the reports in research/, and the git history (67
commits, all pushed). Every number below is copied from the report or log entry where it was first recorded.

- **Live site:** https://cutouts-henna.vercel.app (the Cutouts redesign, deployed 9 Dec 18:10)
- **Code:** github.com/kotebibo/cutouts (private), branch main
- **Entry:** CoinGecko hackathon, Track 01 "Long Tail". Deadline 15 Dec 2026, six days from now.

## The short version

Cutouts answers one question about a Solana token: who were its buyers in the first minute, and have those wallets
appeared together at other launches before? Paste an address and the site shows:

- the first-minute buyers as dots: regulars solid amber, new faces hollow blue;
- a verdict and three numbers;
- a comparison with a typical launch;
- the evidence behind each number.

Behind the check is a map of 50,000 Solana tokens, placed by the wallets they share and split into 136 groups. Nine of
those groups show a confirmed launch pattern. The worked example on the home page is Goku: 395 buyers in its first
60 seconds, 379 of them regulars.

## How we got here

### 1. Finding the idea (2 Dec)

- **The first idea was dropped.** It asked whether weekend prices of tokenised stocks predict Monday's open. Bitquery
  had already tested this over 17 weekends: the tokens called 54% of Monday opens, and always guessing "up" called 55%.
- **Twenty more ideas went through agent research.** We built a scoring framework with an "already exists" gate and
  validated 16 of the 20 ideas. 3 already existed, 13 partly existed and none was clean; scores ran from 51 to 67
  out of 100. The scores could not separate the ideas, so we switched to kill tests with real data calls.
- **The kill tests settled it.** The top-scoring idea failed: 3 requests returned 0 callouts. The weekend desk
  passed, with 14 of 22 weekends usable.
- **The goal changed.** You set it as "show I built something hard". That became a map of the whole Solana token
  universe, with tokens placed by the wallets they share.

### 2. Proving the map (2 to 4 Dec)

- **The 2,000-token test** found 4,133 links between tokens against 53.5 by chance, once hub wallets were removed.
  191 wallets (0.25% of all wallets) made 96% of the links. Timing was ruled out as the cause: 86 to 97% of linked
  pairs were created more than 24 hours apart.
- **The full pull** fetched top traders and holders for all 50,000 tokens, using about 102,600 CoinGecko calls. It
  was estimated at 11 hours and took about 42.
- **Gate 1 passed:** 740,993 wallets, modularity 0.944.
- **Refinements:**
  - Hub wallets are now defined by how widely they spread across groups (361 hubs), which gives 3,901,325 links.
  - Groups are kept only if they hold together in 8 of 10 runs, and they survive other cutoffs (agreement 0.8848
    and 0.8734).
  - The big centre group was split into stable sub-groups, and group 2 was merged into it.
  - Result: 136 groups holding 43,149 tokens (86.3%). Group 1 has 21,770 tokens and 354 sub-groups.

### 3. The first site (4 Dec)

- Next.js 16.4.6 and deck.gl 9.4.1, static files only, with no API calls from the browser.
- 1,555 token names are masked at build time, so the original names never ship.

### 4. Fix round (5 Dec)

- Added daily candles for every token, sellable liquidity (the SOL, USDC or USDT side), a name check against the top
  1,000 coins, and a launch-day sample. 59,273 of 60,000 calls used.
- **Findings:**
  - 25 Nov 2026 was the last trading day of 22,499 tokens, with a median of $0.03 traded that day.
  - Of 27,586 tokens with a positive saved 24-hour volume, 19,196 had no trading in the 1 Dec daily candle.
  - 4,297 tokens borrow a listed coin's name or symbol.
- **Change:** activity now counts only days with at least $1 traded. On any volume, 49,514 of 50,000 tokens counted
  as active within 7 days, which separated nothing.

### 5. Proof round (5 to 9 Dec)

- **First reads from the chain:** 240 tokens through Solana RPC, using 52,017 calls. The median first-minute buy was
  $0.068 in the old groups against $30.82 in group 1.
- **Shared-name baseline:** names were shuffled across groups 200 times. The related-groups list now keeps only the
  251 pairs above their 99th percentile.
- **Out-of-time test:** 84.0% of newer tokens matched an older group. Membership does not predict how a token ends:
  with wallet count held fixed, the first-24-hour volume difference flips to -$31,851.

### 6. Night run (9 Dec, 01:40 to 04:55)

- **Setup:** git, with a pre-commit key scan.
- **Analysis:**
  - launch findings per group;
  - the "pattern confirmed" badge;
  - families of groups;
  - the regulars list (10,450 wallets, downloadable);
  - the findings report;
  - a registry of 85 facts.
- **Token check:** a command-line tool, a live route on the local server, a static answer for all 50,000 tokens, and
  three examples. Live reads take 2.5 to 9.7 s.
- **Extras:** wallet history, evidence links to Solscan and GeckoTerminal, a replay of the first minute, and share
  images.
- **`npm run verify`:** traces every number on the site back to a fact, rule or data file.
- **README tested from a clean clone.** This caught a bug that made every clone read the original folder's data.
- **Quality loop:** 88 of 88 checks pass. The map now appears in 638 ms (it was 2,291 ms).
- **Two sceptical-judge reviews,** plus a census of one day of new launches.
- **First deploy.** Later deploys were silently blocked because of the commit email. Fixed by deploying from outside
  the repository.

### 7. Reframe round (9 Dec)

- **Wording:** a new headline, and "regulars" used throughout. Accuracy bugs fixed.
- **`verify` extended** to rendered pages, share images, the drafts and the random-token list.
- **Random button:** picks from 712 tokens with a saved first minute. Every card is also compared with group 1's 120
  read launches.
- **Hosted live lookup:** built and tested locally (37 of 37 checks). Not deployed.
- **Fee study and funding study:** results under "What the data shows".
- **Records:** flags for every token and profiles for all 136 groups, with downloads.

### 8. Design (9 Dec)

- **Observatory redesign:** a paper "record" look with a seismograph-style sheet. Built, reviewed, deployed
  (cutouts-rh4mxd2dd).
- **The map moved to its own page,** /map/.
- **Cutouts redesign, from your brief:**
  - a dark cut-paper brand with the paper-doll logo;
  - one question per screen, with the answer before the explanation;
  - "group" instead of "core";
  - old URLs redirected.
  - No number, analysis or data file changed. Deployed 18:10 (cutouts-qju0ift2o).

## What the data shows

| What | Result |
|---|---|
| The map | 50,000 tokens, 740,993 wallets, 361 hubs removed, 3,901,325 links, 136 groups, 86.3% of tokens in a group |
| Launches read from the chain | 775 tokens in 39 groups (1,343 skipped for over 2,000 transactions) |
| Launch pattern | 9 groups confirmed (3, 5, 9, 15, 16, 17, 22, 39, 56), 30 not confirmed, 97 not checked |
| Regulars | 10,450 distinct wallets, 7,386 seen buying at launch |
| The headline wallet | a first-minute buyer at 67 launches, median buy $0.0047 |
| The example | Goku (group 3): 379 of 395 first-minute buyers were regulars |
| Held-out check | tokens never read before, with 5+ regulars in their top lists: median 103.0 regulars among 124.0 first-minute buyers; time-matched tokens without them: 0.0. Caveat: 97 of 100 were in the same group, so this does not show the pattern predicts other groups' tokens |
| One-day census | 3,000 new pools, first minute read for 2,682; 19 (0.7%) had 20+ buys under one cent, and 0 of those had 5+ buyers from a known group's regulars |
| Bot-pattern check | none of the three traces matched; regulars are weeks old (median 37.9 days) and many have sold |
| Out-of-time test | group membership does not predict how a token ends |
| Fee study (20+ first-minute buys under $0.01) | Pump.fun 0.3% before vs 0.0% after; Meteora DBC 9.3% vs 12.7%; the 95% ranges overlap in both |
| Funding study | groups 16, 17 and 22: the top 3 funders cover 92.0%, 98.0% and 79.2% of sampled regulars; the other six groups 6.0% to 28.0%; group 1's buyers 12.2% |
| CoinGecko's own fields | 19,196 of 27,586 tokens with a positive 24-hour volume had no trading in the 1 Dec candle; group 12's median reported reserve is $114,299,012 against $10.40 on the sellable side |

## What is on the live site

| Page | What it does |
|---|---|
| Home `/` | headline, address box, three examples plus "Surprise me", the Goku chart, three links |
| Result `/token/<address>/` | verdict, three numbers, the dot chart with Replay, a typical-launch comparison, three folds of detail and evidence |
| Map `/map/` | the 50,000 tokens, coloured by group, with the nine confirmed groups highlighted |
| Groups `/groups/` and 136 group pages | every group's size, badge and figures |
| How it works `/methods/` | method, caveats, the bot check, the census and the downloads |
| Wallet `/wallet/` | any wallet's history in the dataset |

Old addresses (/lookup/, /core/, /data/) redirect to the new pages. The hosted site answers dataset tokens from
the saved snapshot. Live chain reads for any other token run only on your local server.

## What guards it

- **`npm run verify` passes:** every number on 11 rendered pages, the share images and the drafts traces to a fact,
  rule or data file.
- **Key scan on every commit:** 0 secrets found.
- **Judge scores rose from round 1 to round 2:**
  - usefulness 4 to 5;
  - runs from the README 5 to 6;
  - design and demo 5 to 7;
  - CoinGecko data 8 and Solana use 7 in both rounds.

  Both rounds came before the two redesigns.
- **Phone and accessibility:** no page scrolls sideways at 390 px; touch targets are 44 px; text meets 4.5:1 contrast.

## Mistakes worth keeping for the write-up

- **The PC went into standby during a long pull** and paused it for about 8 hours. A keep-awake helper now runs with
  every long job. A later clock jump stopped the helper, so it now times itself with a stopwatch.
- **A third of the saved "creators" were the wrong wallet:** 250 of 777 reads named another wallet from the same
  second. Fixed using the mint's first transaction.
- **The clean-clone test caught a path bug** that made clones read the original folder's data.
- **Vercel deploys stalled with no error.** The cause showed only in the dashboard: an unmatched commit email.
- **An early headline was overstated** and had to be walked back. "Bots dominate new tokens" was already well
  documented.
- **An agent prompt told agents to shrink ideas for a solo developer,** which narrowed the search before it was
  corrected.
- **The local preview made a live chain read during screenshots** (3 RPC calls). It is logged, and its cache file was
  removed.

## Open decisions for you

1. **Make the repository public** so the judges can read it:
   `gh repo edit kotebibo/cutouts --visibility public --accept-visibility-change-consequences`
2. **Hosted live lookup:** add the RPC and CoinGecko keys to Vercel (steps in docs/hosted-lookup.md), or keep the
   site static. It was tested before the redesign, so it needs one re-test against the new result page.
3. **The headline uses "bought"** ("Who bought in the first minute?"). It was kept as you wrote it.
4. **The evidence only partly supports the framing:**
   - the census found no known group in a day of new launches;
   - none of the bot traces matched.

   The site states both. The framing is yours to choose.
5. **Commit email:** deploys work around it. Setting an email that GitHub recognises would let normal deploys work.

## What is left before 15 Dec

1. Review the live site and send fixes.
2. Rewrite the submission drafts in docs/drafts. They still describe the old site ("core", the old click path).
3. Record the demo video (under 3 minutes).
4. Make the repository public.
5. Submit.
6. Optional: the blog post and X post, drawn from BUILDLOG.md.

## Calls used, by phase

| Phase | Calls |
|---|---|
| The 50,000-token pull | about 102,600 CoinGecko |
| Creator lookups | 5,835 then 6,498 CoinGecko |
| Fix round | 59,273 CoinGecko |
| Proof round | 52,017 Solana RPC |
| Night run, launch reads | 73,129 Solana RPC (ledger total) |
| Census | 3,151 CoinGecko |
| Fee study | 1,728 Solana RPC for sampling |
| Funding study | 913 Solana RPC |
