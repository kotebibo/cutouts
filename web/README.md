# Cutouts (web)

A static explorer for the token map: 50,000 Solana pools created 7 to 90 days before 2 Dec 2026 that CoinGecko's
pool listing still returned, with their tokens placed by shared wallets (force-directed layout from `analysis/`).
Pools with no recent trades drop out of the listing, so tokens that stopped trading long ago are under-represented and those aged 80 to
90 days are over-represented. The site uses the same wording (`lib/dataset.ts`). Next.js (App Router, static export) and deck.gl
(`OrthographicView`, `ScatterplotLayer`, `TextLayer` with `CollisionFilterExtension`).
The map has no backend: everything it shows comes from the files in `public/data/`. The token check asks `/api/lookup` on the local server (`scripts/serve.mjs`) for a live read; on a static host it answers dataset tokens from `public/data/lookup_static/`. Its example chips come from `public/data/lookup_examples.json` (`analysis/lookup_examples.py`; names as the map ships them, already masked), its "Try a random token read from the chain" button from `public/data/lookup_random.json` (`analysis/lookup_index.py`: the tokens read from the chain that have at least one first-minute buyer, addresses only) and the card's pool-free summary from `public/data/core1_launches.json` (`analysis/lookup_index.py`, also alone with `--core1-only`: per read core 1 token its first-minute buyers and share of first-minute buys under $1, with the median and middle half). In user-facing copy a confirmed core's linking wallets (the "wallet pool" of the data files and `wallet_pools.csv`) are its **regulars**.

## Build the data and run the site locally

Requirements: Node 20 or newer (tested with 25.6.1), plus a Python with `pyarrow` and `numpy`.
The build script uses `../analysis/.venv` automatically. To use a different Python, set `PYTHON=/path/to/python`.

```sh
cd web
npm install
npm run build-data     # reads ../data/derived/*.parquet, writes public/data/*
npm run dev            # http://localhost:3000 (hot reload)
```

Static production build (it writes `out/`, which any static host can serve). A production build needs the site's
address for the share images (og:image, twitter:image must be absolute): `next.config.ts` stops the build when `SITE_URL`
is not set (on Vercel it falls back to `VERCEL_PROJECT_PRODUCTION_URL`), and prints a loud warning for a localhost URL:

```sh
SITE_URL=https://cutouts-henna.vercel.app npm run build
SITE_URL=http://localhost:3000 npm run build   # a build only opened on this machine (warning printed)
npm run preview        # serves out/ on http://localhost:3000 (compressed, with the live token check)
```

Checks: `npm run typecheck`, `npm run lint` (ESLint 9 with eslint-config-next, `eslint.config.mjs`) and `npm run verify`
(numbers audit, `analysis/n8_verify.py`, written to `research/numbers-audit.md`): facts, a rebuild of the data files, the
launch rows, the numbers in the built HTML, then the **rendered pages** (`scripts/verify-pages.mjs` serves `out/` on a
free local port and opens the landing, `/lookup/` with each example, core 1's and core 3's panels, `/methods/` and a
wallet page in headless Chrome, one at a time; every visible number must be a fact, a rule constant, a date or a value in
the data files that page loaded, and every launch figure marked `data-fig` must equal its core's row in
`research/launchmap.md`; without Chrome the check fails and says so), the share-image URLs of every built page, the
drafts in `docs/drafts/` (no unfilled placeholder) and the random button's list. Chrome: `CHROME=/path/to/chrome`,
otherwise the usual install paths.

Re-running `npm run build-data` is all it takes to refresh the site after the analysis changes. The dev
server picks up the new files on the next page load. For `out/`, run `npm run build` again, because it copies `public/`.
Options pass through to the script, e.g. `npm run build-data -- --derived D:/other/derived --out public/data`.

## What build-data reads and writes

`scripts/build-data.mjs` finds Python and runs `scripts/build_data.py`. That script takes column names and types
from the files themselves and skips whatever is missing, so new analysis columns show up without code changes.

| Input (in `data/derived/`) | Used for |
|---|---|
| `tokens.parquet` (required) | Every column is exported except `main_pool` (the token check's server reads it from `data/derived`; it was about half of `strings.bin`). Needs `token_address`, `x`, `y`. The core column is `stable_core_id` (or `core_id`). `sub_core_id` turns on the sub-core colour mode. |
| `tokens_base.parquet` (optional) | `pool_address` (for GeckoTerminal pool links) and `symbol`, joined on token address |
| `cores.parquet` (optional) | One row per core, keyed by `core_id`. `label` and every stat column are shown in the core panel, except `share_older` / `share_older_1usd`, which are not written (see below). |
| `subcores.parquet` (optional) | One row per sub-core, keyed by `sub_core_id`, same treatment (`parent_core_id` links it to its core) |
| `related_cores.parquet` (optional) | `core_id`, `related_core_id`, `shared_names`, `shared_devs`, `shuffled_mean_names`, `shuffled_p99_names` (both directions): the core pairs whose shared-name count is above the 99th percentile of 200 shuffles. Attached to each core as a `related` list, most shared names first; a core with no pair gets an empty list. Without the file, the `related_cores` string column in `cores.parquet` (`65 (names 57, shuffled avg 39.4, devs 0); ...`) is parsed. Older files without the shuffle columns still load; the panel then says the pairs are not tested against chance. |
| `launch_cores.parquet` (optional) | One row per core, keyed by `core_id`: launch findings read from the chain (`tokens_read`, `skipped_over_2000`, `median_first_minute_buyers`, `median_buy_usd`, `p25_buy_usd`, `p75_buy_usd`, `share_buys_under_1usd`, `share_sub_cent_buys`, `first_minute_buyers`, `buyers_recurring`, `share_buyers_recurring`, `linking_wallets` (older files: `wallet_pool`), `pool_wallets`, `pool_wallets_seen_at_launch`, `pool_launches_seen`, `launch_badge`, ...). Every column except `core_id` goes into the core's `launch` object in `cores.json` (null for a core without a row), so new columns flow through. |
| `families.parquet` (optional) | `core_id`, `family_id`, `family_cores`, `family_tokens` for the cores in a family. Each core gets a `family` object (`id`, `cores`, `tokens`, `members` = the family's core ids, most tokens first) or null. |
| `launch_hist.json` (optional) | First-minute buy histograms (`edges_log10_usd`, `counts`, `zero`, `n`) per core id plus `confirmed_pooled` and `confirmed_cores`. Written to `launch.json` (below) for the landing chart. |
| `wallet_pools.csv`, `wallet_pools_dictionary.md` (optional) | Copied byte for byte into `public/data/` (the regulars download and its column guide). |

Token columns the explorer uses when they exist (and leaves out quietly when they don't): `activity_status`
(activity colour mode, tooltip, panel), `first_trade_day`, `last_trade_day`, `active_days`, `vol_first_24h_usd`,
`vol_lifetime_usd`, `vol_7d_before_pull_usd`, `quote_liquidity_usd`, `liquidity_flag`, `borrowed_name`,
`borrowed_name_match`, `borrowed_name_field`. Core columns: `confidence` (+ the two shares), `share_active_7d`
(list column and sort), `borrowed_name_count`, `merged_into` / `absorbed_core_ids` (old core links open the core
that took them in).

**Not shown:** `share_older` and `share_older_1usd` (shares of a group's tokens whose last trade, or last $1+ day, is
over 30 days before the pull) are dropped from `cores.json` / `subcores.json`, and a label segment starting
"last $1+ day over 30 d before the pull" is removed from older labels. The browser hides them as well
(`lib/groups.ts`), in case the data was built by an older script. The per-token activity colour mode stays.

**Names are masked in this step.** Token names and symbols that contain slurs or explicit terms are replaced
before they are written ("SYMBOL (name hidden)"; a matching symbol becomes "(hidden)"), so the original never
reaches the browser. The address stays. The check is `scripts/mask-names.mjs`: the obscenity package's English
preset, then the LDNOOBW English list on whole words. Both are vendored with their licences and sources in
`scripts/vendor/*/SOURCE.md`. build-data needs Node for this and stops rather than write unmasked names. The counts
are in `manifest.json` under `masking`.

Output in `public/data/` (each file is replaced atomically, and the manifest is written last):

| File | Content |
|---|---|
| `manifest.json` | Column layout (type, offset, null sentinel, dictionary values), row counts, optional columns found, and source files with their modification times |
| `points.bin` | Numeric and dictionary-coded columns as little-endian typed arrays (x/y float32, ids int8/16/32, time uint32 seconds, DEX uint8 codes) |
| `strings.bin` | Packed strings (name, token_address, symbol): uint32 UTF-16 offsets, then the UTF-8 bytes |
| `pools.bin` | Packed `pool_address` (loaded after the map is up) |
| `launch.json` | The landing chart and start-here cores, picked at build time: `groups.confirmed` (the confirmed cores' first-minute buys pooled), `groups.reference` (the largest core), `start_confirmed_core` (the confirmed core with the most tokens), `reference_core` (the largest core), and `downloads` when the wallet-pool files were copied. No core id is typed by hand; the borrowed-names core comes from `lib/facts.json` (`borrowed_core`). |
| `wallet_pools.csv`, `wallet_pools_dictionary.md` | Copies of the derived files (only when they exist) |
| `cores.json` / `subcores.json` | One row per group: label, token count, centre (median of the linked points unless the file gives one), a 2-98 percentile box for fly-to, stats computed from the points (suffix `_calc`), and every column from the parquet file |

If a parquet file is being rewritten while the script reads it, the script waits and retries (8 tries, 4 s apart).

## Pages, numbers and wording

- **`/` (map):** a header (Cutouts, Map, Check a token, Methods, CoinGecko attribution), then the landing band: the headline
  ("The first-minute crowd is the same crowd.") and its subline (two fact texts, `regular_top_median_buy` and
  `regular_top_launches`, then the site description), the token check slot ("Has this crowd been here before?",
  `#lookup-slot`, filled by the lookup box), the dataset line, "Past patterns, not a prediction or a recommendation.",
  the regulars download, the first-minute buy chart (`components/LaunchChart.tsx`, from `launch.json`) with the first
  example's pool-free summary and summary under it, and three start-here links (`#c=<core>`). The band collapses ("Hide intro", remembered in
  localStorage); on short windows the page scrolls so the map keeps at least 520 px.
- **`/methods/`:** a static page in plain words; every term is defined on first use.
- **Numbers in page text** come from `lib/facts.json` (generated by `analysis/n7_facts.py`; read through `lib/facts.ts`)
  or from the rule constants in `lib/rules.ts` (thresholds, method parameters, dates). Per-core numbers come from the
  built data files. `analysis/n8_verify.py` (`npm run verify`) checks the built pages against both.
- Pages export as `<page>/index.html` (`trailingSlash: true`), and cross-page links are plain anchors, so any static
  host serves them without the client fetching segment files.

## Using the explorer

- **Age filter:** by default the map shows every token ("All ages"). The "30 days or less" toggle keeps the tokens 30
  days old or less at the pull, i.e. `creation_time` on or after 2026-11-02 00:00 UTC (22,166 of the 50,000 in the
  current data). The filter applies to the map points, search results (with a "show all ages" line when older tokens
  match) and the legend and unlinked counts. Core and sub-core statistics come from the analysis over all ages; the list and panel say so
  and show how many of the group's tokens are in view. `creation_time` already reaches the browser in `points.bin`.
- **Launch findings:** each core's panel shows its launch badge ("launch pattern confirmed", "not confirmed", "not
  checked"), the two numbers behind it against the rule (`lib/rules.ts`) and the largest core's numbers, the core's
  regulars (confirmed cores: regulars, how many were seen buying at launch, launches seen, the CSV) or the linking
  wallets (other cores), and the other launch numbers, each marked `data-fig` for the audit. Medians of counts show one
  decimal as the reports do (8.0, 118.5). Confirmed cores carry a small "launch" marker in the core list; on the map
  their points are outlined (a light disc under each point, so no other dot is hidden) and their labels framed and
  always shown, with a legend line "launch pattern confirmed". In the 30-day view, a link to a core with no token in
  it switches to all ages so the core is shown.
- **Families:** each core's panel names its family with the other cores as links and a highlight button. "Family"
  colours the map by family (family k takes categorical slot k, the same eight slots as the core mode; cores without a
  family grey); clicking a family in the legend highlights it, and map labels name each core's family. With five or
  more families the slots cannot all be told apart in a scatter (dataviz validator, all pairs), so the labels and the
  highlight carry the identity as well as the colour.
- **Colour modes:** core, family, sub-core, hub group and activity (last trade within 7 days / 30 days / older / no
  trades / no data, from `activity_status`). Each mode appears only when its column exists. The 8 largest groups get
  distinct colours; the rest get muted tones. Clicking a legend entry highlights that core.
- **Unlinked tokens** are hidden by default. A checkbox shows them in their strip under the map.
- **Hover** shows a tooltip. **Click** opens the side panel with the token's details, its core's stats, and
  GeckoTerminal and Solscan links. Liquidity is the quote-side figure when the data has it; otherwise the pool's
  reported reserve, labelled "reported" and always shown with `liquidity_flag` when that is set. A borrowed name
  shows as "name or symbol matches <coin id>, different address".
- **Core list:** a confidence badge per core, sort by size, by share active in the last 7 days (when the data has
  it) or by confidence, and filter by confidence. Clicking a core flies to it and highlights its tokens. The core
  panel lists related cores, each one clickable, with shared names, the shuffled average and shared developers per
  pair; only pairs above the 99th percentile of 200 shuffles are listed ("none above the shuffle baseline" otherwise).
- **Search** by name, symbol, address prefix, or a full pasted address. Results with identical names show their
  creation date.
- **The URL hash keeps the view:** `#x=..&y=..&z=..&t=<token address>&c=<core>&s=<sub-core>&m=<core|family|sub|hub|activity>&u=1&age=recent`.
  Every part restores on load. A link with only a core, sub-core or token flies there and opens the panel. The
  target is centred in the map area left of the panel. Without `age=recent` (or with the older `age=all`) every age is
  shown; with it, a link to a token older than 30 days switches to all ages so the token is shown. Changing only the hash (the start-here links) applies it
  without a reload. `Esc` clears the selection.

24h volume and the reported reserve come from the pool records fetched on 2 Dec 2026.

## Token check extras: wallet history, evidence links, replay, share image

All four work on a static host. Their data comes from `analysis/wallet_index.py` (no API or RPC calls), run after
`analysis/n2_launch_cores.py` and `analysis/lookup_index.py`:

```sh
analysis/.venv/Scripts/python -I analysis/wallet_index.py   # add --keep-sigs to reuse the recovered signatures
```

It writes:

- `data/derived/launch_buy_sigs.parquet` and `launch_token_sigs.parquet`: the transaction signature of every first-minute
  buy, row for row with `launch_buys.parquet`, plus each read token's first transaction and the creator's first sell.
  `launch_buys.parquet` keeps no signatures, so they are recovered from the raw chain reads in `data/raw/rpc` (the same
  `launch_parse.first_minute` call that made it) and checked against it row by row. Without `data/raw` the saved files are
  kept. `analysis/lookup.py` (SCHEMA 3) reads them for saved reads and adds `first_sig`, `creator_sell_sig`,
  `median_buy_sigs` and, for live reads, `buyer_list` to `first_minute`.
- `public/data/token_static/NN.json` (256 files, NN = FNV-1a of the token address mod 256, in hex): each dataset token's
  main pool (GeckoTerminal links), and for tokens read from the chain their first-minute buyers: wallet, `k`, whether the
  wallet is on this token's own lists, wallet pools, first buy (second, USD, signature), buys and sub-cent buys.
- `public/data/wallet_static/NN.json` + `NN.bin` + `meta.json` (same hash on the wallet address): the wallet page. Not all
  wallets fit the size target, so it ships the wallets on 2 or more dataset tokens' saved lists, every pool wallet and every
  first-minute buyer of a read token. Wallets with nothing but `k` sit in `NN.bin` (sorted 32-byte keys, then a uint16 `k`
  each); the others in `NN.json`. For any other address the page says it is on fewer than 2 dataset tokens, or not in the
  saved lists.

On the card:

- **First minute against core 1 launches** (`components/lookup/Core1Range.tsx`), first on every card and on the
  landing's example: the token's first-minute buyers and its share of first-minute buys under $1, each placed among core
  1's launches read (`public/data/core1_launches.json`: "more first-minute buyers than 92% of them"), with core 1's median
  and middle half. It uses no wallet pool, so it reads the same for a token in no core and for a live read.
- **First-minute buyers and their other tokens** (`components/lookup/WalletHistory.tsx`): each buyer with how many other
  dataset tokens list it, which confirmed cores it is a regular of, its first buy linked to the transaction on Solscan, and links to the wallet on
  Solscan and on `/wallet/?address=<address>`. Sorted by other tokens, most first.
- **Evidence links** (`EvidenceLink.tsx`): every number links to what backs it: a count of buyers to that list (filtered
  to regulars or sub-cent buyers where it counts those), the median buy to its transaction(s), the first transaction and
  the creator's first sell to theirs, top lists, liquidity and the last trading day to the pool on GeckoTerminal, pool sizes,
  launches seen and core 1's figures to the core on the map. A number the data cannot back shows "not enough data" and why.
- **Replay** (`ReplayTimeline.tsx`, `useReplay.ts`): Play runs the first 60 seconds in about 8 seconds, with running counts
  of buyers and buys under $0.01. With `prefers-reduced-motion` the chart stays in its final state and a step control moves
  through it.
- **Share image** (`ShareCard.tsx`, `shareImage.ts`): a 1200 x 675 PNG with the masked name, the three headline numbers,
  the timeline strip and the site name. "Copy image" uses the Clipboard API, and where the browser cannot, it downloads the
  PNG.

Social previews: the default image (`public/og/default.png`) and one per landing example (`public/og/<token>.png`, used by
`/share/<token>/`) are made after the build by drawing the same image in headless Chrome:

```sh
SITE_URL=https://cutouts-henna.vercel.app npm run build
npm run og        # writes public/og/*.png and copies them into out/og/
```

og:image needs an absolute URL, so a production build stops without `SITE_URL` (see above); `npm run verify` checks that
every built page's og:image and twitter:image is an absolute https URL on one host, never localhost. A static host cannot make a preview for each looked-up token on demand: a
shared `/lookup/?token=...` link shows the default image, and only the three examples have their own.

## Attribution

The map shows "Data provided by CoinGecko", linked to https://www.coingecko.com. This is one of the text options
in CoinGecko's attribution guide (https://brand.coingecko.com/resources/attribution-guide). The text-only
form is used, so no logo files are bundled.
