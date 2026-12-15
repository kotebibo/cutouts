# Hosted live lookup (Vercel)

The site is a static export on Vercel (team mercato, CLI scope `mercato2`, project `cutouts`,
https://cutouts-henna.vercel.app). Its token lookup answers the dataset from the snapshot. This adds a Vercel function,
`GET /api/lookup?token=<mint>`, that reads any token's first minute from the chain, the way `web/scripts/serve.mjs` +
`analysis/lookup.py` do on the local server. It returns the same result shape (SCHEMA 3), so the existing card shows it.

Switched on 15 Dec 2026: the two keys are set in production, the Upstash store `cutouts-lookup` (Washington, D.C.,
iad1) is connected, and the site is deployed with the function, so the limits are shared. The steps below are how it
was done.

## What the route does

| Request | Answer | Calls |
|---|---|---|
| dataset token whose first minute is in the saved read | the snapshot (`data/lookup_static`), cached a day | none |
| dataset token whose first minute is not in the saved read | live first-minute read + snapshot lines | RPC |
| token outside the dataset | live first-minute read + CoinGecko lines (top lists, name check, liquidity, last day) | RPC + CoinGecko |
| the same token again within 24 h | Vercel's CDN (one URL per token), else the result cache (Upstash or memory) | none |
| `/api/lookup/status.json` (the site asks this on load) | `{"ok":true,"live":true,...}`, or `live:false` when switched off or not configured | none |

The chain read is a port of `lookup.py`:
- one light ascending `getTransactionsForAddress` call;
- the gap call when failed transactions fill the first page;
- slot ranges of at most 100 transactions, fetched with `transactionDetails: "full"`, 5 at a time;
- at most 1,000 transactions.

Buyers, sizes, small buys and pool-side sizes follow the `q1_parse.py` and `launch_parse.py` rules. The creator is the
fee payer of the transaction that initializes the mint. The port was checked against the Python rules on 19,940 saved
transactions: same buys, same USD sizes and same creators.

Limits and switches:
- Per visitor: 5 uncached lookups per 10 minutes, counted per IP. IPv6 addresses are counted per /64. Only stored as a
  hash.
- Per day: `DAILY_RPC_CAP` RPC calls (default 5,000) and `DAILY_CG_CAP` CoinGecko calls (default 1,000), per UTC day.
  Every HTTP attempt counts, retries included.
- When the daily cap is reached, tokens outside the dataset get `429` with "The live lookup has reached today's limit;
  tokens in the dataset are still answered from the snapshot." Dataset tokens still get their snapshot answer.
- With Upstash, the limits are shared by every function instance. Without it, each instance counts on its own, and the
  response header `x-lookup-limits` says `approximate (in-memory per instance)`.
- Keys are read from environment variables only. They are never logged; errors are logged by class name only.
- If a key is missing, the route answers `503 not_configured`, and the status says `live:false`. The site then keeps
  answering from the snapshot.

## Steps

All commands are for Git Bash on this PC. Each one runs from a folder linked to the project: `D:/gecko/tmp/cutouts`
already is, and the assembled folder is too, since step 4 copies its link.

### 1. Create the free Upstash Redis store and connect it

1. Open https://vercel.com, switch to team **mercato**, then open project **cutouts**.
2. Open the **Storage** tab. Click **Create Database**, then under Marketplace pick **Upstash**, then
   **Upstash for Redis**.
3. Choose the **Free** plan and the region **Washington, D.C. (iad1 / us-east-1)**. Functions run in iad1 by default.
   Name the store `cutouts-lookup` and click **Create**.
4. In **Connect Project**, pick `cutouts` and the **Production** environment (Preview too if you test previews). Then
   click **Connect**.
5. Five variables appear in the project: `KV_REST_API_URL`, `KV_REST_API_TOKEN`, `KV_REST_API_READ_ONLY_TOKEN`,
   `KV_URL` and `REDIS_URL`.
   - The route uses `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
   - It also accepts `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` if you set those yourself.
   - Check with:

   ```bash
   cd D:/gecko/tmp/cutouts
   vercel env ls production --scope mercato2
   ```

This step is optional. Without the store, the route still works with per-instance limits, as described above.

### 2. Set the two keys (production)

```bash
cd D:/gecko/tmp/cutouts
vercel env add SOLANA_RPC_URL production --scope mercato2
vercel env add COINGECKO_API_KEY production --scope mercato2
```

Each command asks for the value; paste it at the prompt. The values are the same as in `D:\gecko\.env.local`:
- `SOLANA_RPC_URL` is the full Helius URL with its key. The route uses Helius's `getTransactionsForAddress`.
- `COINGECKO_API_KEY` is the Pro key. It is sent as `x-cg-pro-api-key` to `pro-api.coingecko.com`.

Never put a value on the command line or in a file in the repo.

### 3. Optional: caps and visitor limit

```bash
vercel env add DAILY_RPC_CAP production --scope mercato2         # e.g. 5000 (the default); 0 switches the route off
vercel env add DAILY_CG_CAP production --scope mercato2          # e.g. 1000 (the default)
vercel env add LOOKUP_VISITOR_LIMIT production --scope mercato2  # e.g. 5 (the default), per LOOKUP_VISITOR_WINDOW_S
vercel env add LOOKUP_VISITOR_WINDOW_S production --scope mercato2  # e.g. 600 (the default)
```

Environment variables apply to new deployments only, so step 5 is needed after any change.

### 4. Build the site and assemble the deploy folder

```bash
cd D:/gecko/web
SITE_URL=https://cutouts-henna.vercel.app npm run build
node scripts/assemble-deploy.mjs
```

`assemble-deploy.mjs` writes `D:\gecko\tmp\cutouts-hosted\`. It does not change `web/out` or the local route. The folder
holds:
- `web/out` without its `api/` folder;
- `api/` (the function) with the vendored name matcher;
- `data/hosted/` (about 24 MB, made from `data/derived` and `data/raw` with the analysis venv, no API calls). Per wallet
  it holds hashed wallet keys with the count of dataset tokens that list the wallet and its CoinGecko label. Per dataset
  token it holds the hashed keys of the wallets on its saved lists. It also holds CoinGecko's top 1,000 coins and the
  saved SOL/USD series;
- `vercel.json`, which sends `/api/lookup/status.json` to the function and sets `maxDuration` 60 s;
- `.vercel/project.json`, copied from `tmp/cutouts`.

Assembling takes about 10 s. Run it again after any site or data rebuild.

Optional local test before deploying (needs both keys in `.env.local`):

```bash
node scripts/test-hosted-lookup.mjs --dry   # no network: checks status, refusals, limits, cache, Upstash path
node scripts/test-hosted-lookup.mjs         # makes at most 6 live lookups (about 30 RPC and 6 CoinGecko calls)
```

### 5. Deploy

Set `GIT_CEILING_DIRECTORIES` so that the CLI does not attach the repo's commit. Vercel blocks deploys whose commit
email is not a GitHub account. Write the output to a file and do not pipe it into `head`:

```bash
cd D:/gecko/tmp/cutouts-hosted
GIT_CEILING_DIRECTORIES="D:/gecko/tmp" vercel deploy --prod --yes --scope mercato2 > ../deploy-hosted.log 2>&1
tail -5 ../deploy-hosted.log
```

### 6. Check that it works, and how to turn it off

Check:

```bash
curl -s https://cutouts-henna.vercel.app/api/lookup/status.json
#   {"ok":true,"live":true,"schema":3,"limits":"shared"}      (limits "approximate" without step 1)

curl -s -D - -o /dev/null "https://cutouts-henna.vercel.app/api/lookup?token=EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N"
#   200, x-lookup-source: snapshot (a landing example, no calls)

curl -s "https://cutouts-henna.vercel.app/api/lookup?token=G3WCFyfYU2vS6xzrs2vuAYGo4uFJXkpCSCLi69M6pump" | head -c 400
#   a token outside the dataset: "in_dataset":false, a first_minute with "source":"chain", rpc_calls 3, cg_calls about 6

curl -s -D - -o /dev/null "https://cutouts-henna.vercel.app/api/lookup?token=G3WCFyfYU2vS6xzrs2vuAYGo4uFJXkpCSCLi69M6pump"
#   the same again: x-vercel-cache: HIT (CDN) or x-lookup-source: result-cache
```

Then:
- Open https://cutouts-henna.vercel.app/lookup/ and look up a token outside the dataset. The card should show "Live
  lookup" with its chain and CoinGecko call counts.
- Read the function logs with `vercel logs https://cutouts-henna.vercel.app --scope mercato2`. There is one line per
  live lookup, holding the first and last 4 characters of the token, the status, the call counts and the seconds. The
  logs carry no keys.
- Use of the daily budgets shows in Upstash's Data Browser as the keys `lk:d:rpc:<YYYY-MM-DD>` and
  `lk:d:cg:<YYYY-MM-DD>`.

Turn it off, fastest first. In every case the site falls back to the snapshot. Answers already in the CDN stay served
and cost no calls.
- **With Upstash, no redeploy needed.** In the Upstash console (Vercel → Storage → `cutouts-lookup` → Open in Upstash
  → Data Browser or CLI), run `SET lk:off 1`. The status says `live:false` within 60 s, and lookups answer `503
  turned_off`. Run `DEL lk:off` to turn it back on.
- **Cap to zero:** `vercel env rm DAILY_RPC_CAP production --scope mercato2` (if set), then
  `vercel env add DAILY_RPC_CAP production --scope mercato2` with the value `0`, then redeploy (step 5).
- **Remove a key:** `vercel env rm SOLANA_RPC_URL production --scope mercato2`, then redeploy (step 5). The route
  answers `503 not_configured`.
- **Back to the plain static site:** deploy `D:\gecko\tmp\cutouts` again, as before. It has no function.

## Cost model

| What | Per lookup | Daily ceiling (defaults) |
|---|---|---|
| RPC (Helius) | about 3 to 8 calls (2 light calls + 1 per 100 first-minute transactions, + the gap call, + retries). Tests: 3, 4, 5, 6 and 8 | `DAILY_RPC_CAP` 5,000 calls, about 600 to 1,600 live lookups |
| CoinGecko (Pro) | tokens outside the dataset: 4 to 8 calls (token pools, top traders, top holders, 1-2 daily candle lists, pool composition when missing, 0-2 SOL price calls for launches after 3 Dec). Dataset tokens: 0 | `DAILY_CG_CAP` 1,000 calls, about 125 to 250 lookups of tokens outside the dataset |
| Vercel function | 1 to 3 s per live read, under 0.2 s for snapshot answers | covered by the plan's function usage |
| Upstash (free) | about 20 to 30 commands per live read (2 per RPC or CoinGecko call, plus 8), 1 to 2 per other request | check the free plan's allowance in the Upstash console |

- The Helius credit cost of `getTransactionsForAddress` and `getAccountInfo` depends on the plan. Check the Helius
  dashboard, and set `DAILY_RPC_CAP` to what the plan allows.
- **CoinGecko Analyst access ends 31 Dec.** After that, the CoinGecko lines for tokens outside the dataset show
  "CoinGecko data could not be fetched right now", and those results are not cached. USD sizes of launches after 3 Dec
  are also not shown, with a note: they need CoinGecko's SOL price.
- The first-minute buyers still show after 31 Dec, because they come from the chain.
- A free Demo key would need a code change: `CG_BASE` and the key header in `web/api/_lib/config.js` and
  `web/api/_lib/coingecko.js`.

## The site change it needs

None for detection. Vercel sends `/api/lookup/status.json`, the path `web/components/lookup/LookupBox.tsx` already
asks, to the function, which answers `live: true`. The one line to change is the status text in
`web/components/lookup/LookupBox.tsx` (line 249 today). It says "through the local server":

```tsx
            "Live lookup is on: any token is read from the Solana chain and CoinGecko through the local server."}
```

becomes

```tsx
            "Live lookup is on: any token is read from the Solana chain and CoinGecko."}
```

## Known differences from the local route

- **Snapshot answers.** These are given for dataset tokens with a saved first minute. Their numbers come from
  `data/lookup_static`, as on the static host, so sizes are rounded to 4 significant digits. They lack:
  - the token's creation date;
  - the name check's coin id and rank;
  - the liquidity pool address;
  - lookup.py's evidence fields.

  The card loads that evidence from `data/token_static`, as on the static host.
- **Creator.** The creator is the fee payer of the mint's initializing transaction (the `n13_creator_fix.py` rule).
  `lookup.py` takes the fee payer of the earliest transaction. They agreed on every token tested.
- **Creator's first sell.** It is searched inside the first minute only, as in `lookup.py`. The saved read found one
  example's sell 25 days later.
- **Timeline order.** Buys in the same second can be listed in a different order than in the saved read. The values
  are the same.
- **RPC rate.** It is 5 calls per second within one lookup. Separate lookups do not share a rate. `lookup.py` shares 5
  per second across processes.
- **Concurrent reads.** Two instances reading the same token at the same moment both read it. Within one instance they
  share one read.
