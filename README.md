# Cutouts

**Live site: https://cutouts-henna.vercel.app** (static copy: the 50,000 dataset tokens and the three examples are
answered from the 2 Dec snapshot; live chain reads for other tokens need the local server, see "Run it").

A map of 50,000 Solana pools created 7 to 90 days before 2 Dec 2026 that CoinGecko's pool listing still returned.
Pools with no recent trades drop out of the listing, so long-dead tokens are under-represented and those aged 80 to
90 days are over-represented.

**The first-minute crowd is the same crowd.** One wallet bought $0.0047 in the first minute of 67 launches. See who
bought a token's first minute, and where they have shown up before. Paste a Solana token address and the check shows what was observed: how many of its first-minute buyers, and of its top traders and
holders, are regulars of a known core, and which core; the share of its first-minute buys under $1 next to a typical
launch, and how many were under one cent; whether its name belongs to a different listed coin; how much liquidity sits
on the SOL, USDC or USDT side; and its last day with $1 or more of trading.

The map shows where else those wallets have shown up. Each dot is a token; tokens sit close together when the same wallets trade or
hold them, so tokens tied together by the same wallets show up as islands ("cores"). For a sample of tokens, the first
minute after launch was read directly from the Solana chain. Where at least 25% of a core's first-minute buyers return
on 2 or more of its read launches and its median first-minute buy is under $1, the core gets the badge "launch pattern
confirmed", and its linking wallets form its
regulars (downloadable as `web/public/data/wallet_pools.csv` with a data dictionary).

Built for the CoinGecko "Long Tail" hackathon (Track 01). Data provided by [CoinGecko](https://www.coingecko.com).
Past patterns, not a prediction or a recommendation.

## What you can do

- **Check a token** (landing page and `/lookup`): first-minute buyers and sub-cent buys, regulars among them and
  among its top traders and holders, the pool they belong to and how many launches it was seen on, a name check
  against CoinGecko's listed coins, sellable liquidity next to the reported figure, and its last $1+ trading day. A
  launch timeline shows each first-minute buy, regulars in colour, next to a typical core 1 launch. Three example
  tokens work on any host; other tokens in the dataset are answered from the snapshot; tokens outside it need the
  local server (live chain and CoinGecko reads).
- **Explore the map**: zoom from all tokens to one core; colour by core, family, activity or age; default view is
  tokens 30 days old or less (toggle "All ages").
- **Open a core**: its launch findings from the chain (badge "launch pattern confirmed", "not confirmed" or "not
  checked", with the numbers behind it and core 1's numbers for comparison), its regulars, its family, related cores.
- **Download the regulars**: `wallet_pools.csv` and its data dictionary.
- **Methods** (`/methods`): how everything was made, in plain words, and whether the pattern matches holder and buy bots.

**CoinGecko access:** the live lookup calls CoinGecko server side (the key never reaches the browser). Analyst access
for this project ends on 31 Dec 2026; after that the lookup falls back to the snapshot in `data/derived` and says so.

## Run it

Needs Node.js 22 or later (built with 25.6.1) and Python 3.11.

```
# 1. Python packages (the site data step needs numpy and pyarrow; the analysis needs all of them)
python -m venv analysis/.venv
analysis/.venv/Scripts/python -m pip install -r analysis/requirements.txt      # Windows
# analysis/.venv/bin/python -m pip install -r analysis/requirements.txt        # macOS / Linux

# 2. Site
cd web
npm ci
npm run build-data    # one command: rebuilds web/public/data from data/derived
npm run build         # static site in web/out
npm run verify        # numbers audit: every number on the site recomputed from data/derived
npm run preview       # http://localhost:3000, also serves /api/lookup for the live lookup
```

`npm run build-data` finds Python in `analysis/.venv` (or `$PYTHON`). The site is static: no API calls from the
browser and no keys in `web/`. Keys are needed only to re-pull data or for the live lookup: copy `.env.example` to
`.env.local` in the repository root and fill it in.

## How the CoinGecko API is used

All calls go to the Pro API (`pro-api.coingecko.com/api/v3`) from the scripts, never from the browser. Raw responses
are kept in `data/raw/` (not committed).

| Endpoint | What it supplies | Script |
|---|---|---|
| `/onchain/pools/megafilter` (network solana, by creation time) | the pool listing the 50,000-token sample was drawn from, one-hour windows 7 to 90 days back | data/scripts/pull.py |
| `/onchain/networks/solana/tokens/multi/{addresses}` | token records in batches of 50 with `include=top_pools`: name, symbol, 24h volume, first pool | data/scripts/pull.py, analysis/f1_ohlcv.py |
| `/onchain/networks/solana/tokens/{address}/top_traders` | each token's top 50 traders: the wallet lists the links are built from | data/scripts/pull.py |
| `/onchain/networks/solana/tokens/{address}/top_holders` | each token's top 40 holders: the other half of the wallet lists | data/scripts/pull.py |
| `/onchain/networks/solana/pools/{pool}/ohlcv/day` | daily candles of the listing pool and the migrated pool: trading days, first-24h and lifetime volume, the 25 Nov trades | analysis/f1_ohlcv.py |
| `/onchain/networks/solana/pools/multi/{pools}?include_composition=true` | pool records with both reserve sides: liquidity on the SOL, USDC or USDT side | analysis/f2_liquidity.py |
| `/onchain/networks/solana/pools/{pool}/ohlcv/minute` | launch-day minute candles: launch-day trading span | analysis/f4_launch.py |
| `/onchain/networks/solana/pools/{pool}/trades` | the last 24 hours of trades: checked for launch trades in the fix round (too short for old launches, so the sample was read from the chain); in the live check, the fallback for the first minute of a token under 24 hours old when the chain read fails | analysis/f4_launch.py, analysis/lookup.py |
| `/onchain/networks/solana/tokens/{address}/info` | token info: developer address (repeat developers, developer baseline) | analysis/r3_core_outcomes.py, r7_lookups.py |
| `/coins/markets` (top 1,000 by market cap) and `/coins/list?include_platform=true` | names, symbols and Solana addresses of established coins: "borrowed names" | analysis/f3_borrowed.py |
| `/coins/solana/market_chart/range` | hourly SOL/USD price: first-minute buys in USD | analysis/q1_fetch.py, analysis/lookup.py |
| `/key` | remaining call quota, checked during the pull | data/scripts/pull.py |

Early tests (research/killtests, research/maptest) also used `/coins/categories/list` and token hourly and daily
candles; the map does not use them.

## How Solana is used

CoinGecko's trades endpoint covers only the last 24 hours, so who bought at launch had to come from the chain. The
scripts read Solana through a JSON-RPC provider (`SOLANA_RPC_URL`):

- `getSignaturesForAddress` and `getTransaction` (jsonParsed, transaction version up to 1): every transaction of a
  sampled token's mint, listing pool and migrated pool; the first 60 seconds after its first transaction; the
  creator's first sell; trades on 25 Nov 2026; where first-minute buyers got their first SOL
  (analysis/q1_fetch.py, n1_fetch.py; rules in q1_parse.py and launch_parse.py).
- `getTransactionsForAddress` with ascending order (a provider method): the live lookup reads a token's first minute
  in a few calls instead of paging its whole history (analysis/lookup.py; probe results in data/derived/n5c_probe.json).
- The first-minute buyers decide each core's launch badge and feed the core families.
- Call ledgers: data/derived/rpc_calls.json, rpc_calls_probe.json, rpc_calls_lookup.json.

## Method in short

1. Sample: CoinGecko's pool listing for Solana, pools created 7 to 90 days before the pull (2 Dec 2026), listed in
   one-hour windows; an equal quota per window (capped by what the window holds), chosen at random inside it; 50,000
   tokens.
2. Wallets: top traders and top holders of every token.
3. Hubs: wallets on so many tokens that they would link everything are removed (two-part rule), as are labelled
   exchange and pool addresses.
4. Links: two tokens are linked when 3 or more of the same remaining wallets appear in both; a wallet on fewer tokens
   counts more (weight 1/ln(1+k)).
5. Cores: Louvain communities in 10 runs; a core is a group of 5+ tokens that land together in at least 8 of them.
   The first hub cutoff was tested at 250, 500 and 1,000 tokens.
6. Layout: force-directed (igraph DrL) on the links.
7. Outcomes: daily candles, liquidity and names from CoinGecko; launch transactions from the chain for a sample.
8. Checks: a shuffle baseline for shared names between cores; an out-of-time test (cores built from older tokens,
   newer tokens matched to them).

Full detail: `/methods` on the site, and the reports in `research/` (mappull.md, mapfull.md, maprefine.md,
maprefine2.md, mapfix.md, mapproof.md, launchmap.md, numbers-audit.md). Every decision and number is logged in
BUILDLOG.md.

## Limits

- The listing returns only pools that traded recently, so the sample is not all Solana tokens: long-dead tokens are
  missing and 80-to-90-day-old ones are over-represented. No share of tokens that died can be computed from it.
- Wallet lists are CoinGecko's top traders and holders at the pull (2 Dec), not every wallet, and not as of launch.
- Launch transactions were read only for a sample, and only for tokens with 2,000 or fewer transactions in their
  history; busier tokens are left out of the sample. The live check reads at most 1,000 successful first-minute
  transactions and says so when a launch holds more.
- 2026-11-25 holds a burst of tiny trades on tens of thousands of old pools; trading-day counts ignore days under $1.
- The saved 24-hour volume field was often stale: many tokens with positive saved 24h volume had no trading in the
  1 Dec daily candle.
- Groups are described by what the numbers show; nothing here says who controls a wallet.

## Repository layout

| Path | What |
|---|---|
| `data/scripts/pull.py` | the 50,000-token pull |
| `analysis/` | every analysis step (one script per step; reports in `research/`) |
| `data/derived/` | analysis outputs the site is built from (committed) |
| `data/raw/` | raw API and chain responses (local only, not committed) |
| `web/` | the site (Next.js static export, deck.gl) |
| `research/` | reports, the night checklist (NIGHT.md) and screenshots |
| `BUILDLOG.md` | decisions and results in order |
