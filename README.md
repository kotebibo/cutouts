# Cutouts

**Same wallets. Different tokens.**

50,000 Solana tokens, placed by the wallets they share. Cutouts maps the long tail of Solana tokens by their top
traders and holders from CoinGecko: two tokens are tied when the same wallets appear in both lists, and tokens tied
together form groups (136 of them, from 3,901,325 ties). Zoom into a group, then into one token, and see who bought in
its first 60 seconds, read from the Solana chain, and where those wallets have shown up before.

Live site: **https://cutouts-henna.vercel.app**. It answers the 50,000 tokens of the dataset from the snapshot taken on
2 Dec 2026, and reads any other Solana token's first minute live: a Vercel function (`web/api`, set up as in
`docs/hosted-lookup.md`) reads the chain and CoinGecko, at most 5 uncached lookups per visitor in 10 minutes and 5,000
chain calls and 1,000 CoinGecko calls a day. The local server (see "Run it") does the same.

Built for the CoinGecko "Long Tail" hackathon (Track 01). Data provided by [CoinGecko](https://www.coingecko.com).
Past patterns, not a prediction or a recommendation.

## The finding: same wallets at launch, and who funded them

In 43 of the 136 groups, the same wallets come back among the first-minute buyers at launch after launch: the regulars
(27,495 distinct wallets). Who funded them is the sharpest part. 369 wallets bought Port in its first minute; 292 of them got their first SOL from the same wallet. MarsCoin had 80
first-minute buyers; 64 of them were sent SOL by the token's creator. For 30 tokens in each of groups 16, 17 and 22,
every first-minute buyer was traced to the wallet that sent its first SOL: in group 16, 2,301 of 3,638 buyers (63.2%)
got their first SOL from their token's most common funder; in group 17, 2,796 of 4,383 (63.8%); in group 22, 1,617 of
2,058 (78.6%), and in 29 of group 22's 30 tokens the creator sent SOL to at least one buyer. In each of the other 40
confirmed groups, 50 regulars (all of them where a group has fewer) were traced the same way. In groups 28, 64 and 134 a
few wallets funded most of them too: one wallet funded 39 of 50, 18 of 50 and 9 of 16. In the other 37, the regulars
have many funders: where 50 were traced, the three most common funders funded 6.0% to 30.0% of them; in group 62, all 50
were sent SOL by a creator of the group's tokens in their first 25 transactions. Funding says where a wallet's first SOL
came from. It does not say who controls a wallet.

## What the site does

**Home.** "Same wallets. Different tokens.": the token map, one click away (**Open the map**). Below it, **Check a
token**: paste a Solana token address and press **Check**, or pick an example (Port, MarsCoin, Goku) or **Surprise
me**. The result page for a token (`/token/<address>/`) shows:

- the token's album: one square per first-minute buyer, in buy order; a yellow square is a regular, a blue outline a
  new face;
- four numbers: regulars among the first-minute buyers, the share of buys under $1 (next to a typical launch),
  launches with these regulars, and the funding figure (first SOL from one wallet, or sent SOL by the creator);
- **The first 60 seconds**: every first-minute buy on a timeline; drag the slider or press **Play the minute**;
- **Who funded them** (100 traced tokens): each buyer, each wallet that sent the first SOL to two or more of them,
  and the token's creator; click a funder for its address and its Solscan link;
- **Against a typical launch**, **First-minute buyers** (filters: all, regulars, sub-cent buyers; each wallet links
  to its history and each first buy to its Solscan transaction), **Token record**, and a share image.

A **regular** is a wallet that appears in the top-trader or top-holder lists of two or more tokens of a group whose
launch pattern is confirmed. A **group** is a set of tokens tied together by the same wallets.

**Map** (`/map/`). The 50,000 tokens, placed by the wallets they share. Click a group's label to fly to it and open its
card, then **Open group**. **Find a token** searches by name, symbol or address; **Play** fills the map by creation
date; **More** holds the other colourings.

**Groups** (`/groups/` and `/groups/<id>/`). All 136 groups; each group page has its first minute, its regulars, who
funded them, its tokens, liquidity, and related groups.

**How it works** (`/methods/`). How everything was made, in plain words, including the checks that did not hold.
Downloads: `groups_per_token.csv` and `wallet_pools.csv` (the regulars), each with notes on how it was made.

## Judging criteria

**Who it is for.** Anyone looking at a new Solana token's buyer and holder counts who wants to know what stands
behind them: researchers, journalists, listing reviewers, and traders doing their own checks. The result page shows
what was observed for one token, with the on-chain evidence one click away.

**How CoinGecko data drives it.** The dataset, the map and every group come from CoinGecko's on-chain API: the pool
listing gave the sample, and each token's top traders and top holders gave the wallet lists the links are built from.
Daily candles, pool composition, token info and the coins list gave activity, sellable liquidity, developer addresses
and borrowed names. All calls go to the Pro API from scripts, never from the browser; raw responses are kept in
`data/raw/` (not committed).

| Endpoint | What it supplies | Calls |
|---|---|---|
| `/onchain/pools/megafilter` (Solana, by creation time) | the pool listing the 50,000 tokens were drawn from: 1,992 one-hour windows, 7 to 90 days before 2 Dec 2026 | in the pull |
| `/onchain/networks/solana/tokens/multi/{addresses}?include=top_pools` | name, symbol, saved 24-hour volume and main pool, 50 tokens a call | in the pull |
| `/onchain/networks/solana/tokens/{address}/top_traders` | each token's top traders | in the pull |
| `/onchain/networks/solana/tokens/{address}/top_holders` | each token's top holders | in the pull |
| `/key` | remaining quota during the pull | in the pull |
| the pull, five endpoints above (2 to 3 Dec 2026) | | about 102,600 |
| `/onchain/networks/solana/tokens/{address}/info` | developer addresses | 13,813 |
| `/onchain/networks/solana/pools/{pool}/ohlcv/day` | daily candles of the listing and migrated pools: trading days, the stale-volume check | 56,861 |
| `/onchain/networks/solana/pools/multi/{pools}?include_composition=true` | both reserve sides of each main pool: sellable liquidity | 1,000 |
| `/onchain/networks/solana/pools/{pool}/ohlcv/minute` and `/pools/{pool}/trades` | launch-day minute candles and recent trades for a sample | 1,377 |
| `/coins/markets` and `/coins/list?include_platform=true` | established coins' names, symbols and Solana addresses: borrowed names | 5 |
| `/onchain/pools/megafilter` and `/pools/{pool}/trades` (one-day census) | first minutes of new launches | 3,151 |
| `/coins/solana/market_chart/range` | SOL/USD by the hour: first-minute buys in USD | 2 |
| re-test windows and probes | | 30 |
| tests of the local server's live check (endpoints above) | | 104 |
| **all CoinGecko calls** | | **about 178,900** |

**How to run it.** See "Run it" below: one virtual environment, then `npm ci`, `npm run build-data`, `npm run build`,
`npm run verify` and `npm run preview` in `web/`. No key is needed to build, check and preview the site from the
committed data; the steps were run from a clean clone.

**How Solana is used.** CoinGecko's trades cover only the last 24 hours, so who bought at launch, and who funded them,
had to come from the chain. The scripts read Solana through a JSON-RPC provider (`SOLANA_RPC_URL`); 135,695 calls in all
(ledgers in `data/derived/rpc_calls*.json`):

| Method | Used for | Calls |
|---|---|---|
| `getSignaturesForAddress`, `getTransaction` | launch reads: every transaction of 2,356 sampled tokens' mints, listing pools and migrated pools in 116 groups, kept to the first 60 seconds | 99,394 |
| `getTransactionsForAddress`, ascending (a provider method) | the token check's reader: a token's first minute in a few calls (local server, out-of-sample check, fee study) | 6,819 |
| `getSignaturesForAddress`, `getTransaction` | funding: the first 25 transactions of regulars and first-minute buyers, for the wallet that sent their first SOL | 11,781 |
| same methods | token creators, the bot-trace check, fee-study sampling and probes | 17,701 |

A first-minute buyer is a wallet, other than the token's creator, that buys the token in the 60 seconds after its
first transaction. The creator is the fee payer of the first successful transaction.

**Design and demo.** The site is built as a sticker album: each token's first-minute buyers are the slots of an album
page, and regulars are the stickers already in it. Colour has one meaning each: yellow for regulars, blue for new
faces, magenta for a confirmed group. The map is a night pitch where the confirmed groups are outlined. The demo video
is in `docs/video/` (`cutouts-demo.mp4`, with burned-in subtitles and a timed narration script).

## What we found about the data

- **The saved 24-hour volume is often stale.** Of 27,586 tokens whose saved 24-hour volume was above zero, 19,196 had
  no trading at all in the 1 Dec 2026 daily candle of their listing or migrated pool. The map shows the field as
  saved, with its date; activity uses the daily candles.
- **Reported liquidity is not what a seller can get.** The reported reserve counts both sides of a pool, the token
  itself included; a seller is paid only from the other side. Group 12, the group of borrowed names, has a median
  reported reserve of $114,299,012 and a median sellable liquidity (the SOL, USDC or USDT side) of $10.40; 92.9% of
  its tokens have under $100 on that side, and 417 of them use the name or symbol of an established coin listed on
  CoinGecko, at a different address.
- **The listing is skewed.** Pools with no recent trades drop out of the pool listing, so tokens that stopped trading
  long ago are under-represented and those aged 80 to 90 days are over-represented: 14,610 of the 50,000 are 80 to 90
  days old. For 22,499 tokens the last day with any trade is 25 Nov 2026, with a median of $0.03 traded that day, so
  activity counts only days with at least $1 of trading.

## What did not hold

- **Bot traces.** Holder and buy bots leave three traces, with rules fixed before the numbers were seen. None matched:
  4.4% of the confirmed groups' first-minute buys are at the 5 most common exact SOL amounts (trace at 50% or more);
  the regulars were a median 38.5 days old at their first observed launch buy (trace under 1 day); 49.4% of those with
  a saved top-trader record ever sold (trace under 25%).
- **The census of new pools.** Launches swarmed by sub-cent buys are rare among new pools: of 2,682 new launches whose
  first minute was recovered from CoinGecko's trades endpoint, 19 (0.7%) had 20 or more first-minute buys under one
  cent. 4 of those 19 had 5 or more first-minute buyers from one group's regulars (3 from group 68, 1 from group 31).
- **The fee study.** Pump.fun's first-block fee showed no effect on how many launches draw 20 or more first-minute buys
  under one cent, or under $1: on Pump.fun (300 sampled launches a period) and on Meteora DBC (150), the 95% ranges
  before (20 to 30 Nov 2026) and after (6 to 8 Dec 2026) overlap.
- **The out-of-time test.** Groups rebuilt from older tokens do not predict how a newer token ends: 84% of newer tokens
  matched an older group, and matched tokens did not end worse. Among tokens with similar wallet counts and ages,
  matched tokens had more days with $1 or more of trading (+1.39 days) but lower volume (-$31,851 in the first 24
  hours, -$82,690 over their life).

## Method in short

1. Sample: CoinGecko's pool listing for Solana, pools created 7 to 90 days before the pull (2 Dec 2026), drawn at
   random within one-hour windows; 50,000 tokens.
2. Wallets: the top traders and top holders of every token.
3. Hubs: wallets on so many tokens that they would link everything are removed by a two-part rule (361 wallets), as
   are addresses labelled as exchanges or pools.
4. Links: two tokens are linked when 3 or more of the same wallets appear in both tokens' lists; a wallet on fewer
   tokens counts more (weight 1/ln(1+k)). 3,901,325 links.
5. Groups: Louvain community detection run 10 times; a group is a set of 5 or more tokens that land together in at
   least 8 of the 10 runs. 136 groups.
6. Layout: force-directed (igraph DrL) on the links.
7. Launch badge: a group is "Pattern confirmed" when at least 25% of its first-minute buyers appear on 2 or more of its
   read launches and its median first-minute buy is under $1: 43 confirmed, 73 not confirmed, 20 not checked. Every
   group was tried, up to 30 launches each (120 for group 1); the 20 not checked are groups in which every token has
   more than 2,000 transactions, too many to read.
8. Checks: an out-of-sample check on tokens never read before, the census, the fee study, the bot traces and the
   out-of-time test (above), and a shuffle baseline for names shared between groups.

Every number on the site is recomputed from `data/derived` by `npm run verify` (report: `research/numbers-audit.md`).
Every decision and number is logged in `BUILDLOG.md`; the reports are in `research/`.

## Run it

Needs Node.js 22 or later (built with 25.6.1), Python 3.11, and Chrome or another Chromium browser for `npm run
verify`.

```
# 1. Python packages (the site data step needs numpy and pyarrow; the analysis needs all of them)
python -m venv analysis/.venv
analysis/.venv/Scripts/python -m pip install -r analysis/requirements.txt      # Windows
# analysis/.venv/bin/python -m pip install -r analysis/requirements.txt        # macOS / Linux

# 2. Site
cd web
npm ci
npm run build-data    # rebuilds web/public/data from data/derived
SITE_URL=https://cutouts-henna.vercel.app npm run build    # the static site in web/out
npm run verify        # every number on the site recomputed from data/derived
npm run preview       # http://localhost:3000; also serves /api/lookup for live reads
```

The build needs `SITE_URL` because share images must be absolute https URLs; `npm run verify` fails a build whose
share images point anywhere else (a build made with `SITE_URL=http://localhost:3000` browses fine but fails that
check). In PowerShell, set it first with `$env:SITE_URL = "https://cutouts-henna.vercel.app"`, then `npm run build`.

Checked from a clean clone on 15 Dec 2026 (Windows 11, Node.js 25.6.1, Python 3.11.9): every step above ran without
error in about 4 minutes; `npm run build-data` reproduced the committed data files (only the generation times in
`manifest.json` differ); `npm run verify` passed; `npm run preview` served the home page, the map and a result page.

`npm run build-data` finds Python in `analysis/.venv` (or `$PYTHON`). `npm run verify` opens the built pages in
headless Chrome; set `CHROME` to the path of another Chromium browser (for example Edge) if Chrome is not installed.
The pages are static. The browser calls only the site's own `/api/lookup`; no key is in `web/` (the hosted function
reads its keys from Vercel environment variables).

Keys are needed only for live reads on the local server and to re-pull data: copy `.env.example` to `.env.local` in
the repository root and fill in `COINGECKO_API_KEY` and `SOLANA_RPC_URL`. With them, `npm run preview` answers tokens
outside the dataset by reading their first minute from the chain. CoinGecko Analyst access for this project ends on
31 Dec 2026.

## Limits

- The listing returns only pools that traded recently, so the sample is not all Solana tokens: long-dead tokens are
  missing and 80-to-90-day-old ones are over-represented.
- Wallet lists are CoinGecko's top traders and holders at the pull (2 Dec 2026), not every wallet, and not as of launch.
- Launches were read only for a sample, and only for tokens with 2,000 or fewer transactions. The live check reads at
  most 1,000 successful first-minute transactions and says so when a launch holds more.
- Groups are defined by shared wallets, so some recurrence within a group is built in; the first-minute reads are
  separate, from the chain.
- Nothing here says who controls a wallet.

## Repository layout

| Path | What |
|---|---|
| `data/scripts/pull.py` | the 50,000-token pull |
| `analysis/` | every analysis step, one script per step |
| `data/derived/` | analysis outputs the site is built from (committed) |
| `data/raw/` | raw API and chain responses (local only, not committed) |
| `web/` | the site (Next.js static export, deck.gl) |
| `research/` | reports and screenshots |
| `docs/drafts/` | submission and post drafts |
| `docs/video/` | the demo video, its narration and how to re-record it |
| `BUILDLOG.md` | decisions and results in order |
