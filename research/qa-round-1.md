# QA round 1 (2026-12-09, unattended)

Site: `D:\gecko\web` (Next.js 16.4.6 static export in `web/out`), served by `node scripts/serve.mjs out 3417`.
Driver: headless Chrome over the DevTools protocol, `scratchpad/qa/cdp-qa.mjs` (extended from the earlier `cdp-test.mjs`),
run one phase per Chrome process by `scratchpad/qa/flows.mjs`; performance by `scratchpad/qa/perf.mjs` (cold loads, fresh
profile each) and `scratchpad/qa/prof.mjs` (CPU profile). Screenshots: `research/screens/round-1/`.

Checks before fixes: type check passes; no lint existed (added this round, see below); build passes (6 static pages).
Headless flows: 73 checks, 69 passed before fixes (failures listed below; two were driver faults, fixed in the driver).

Test environment notes:
- This PC runs a memory guard (`D:\frontier\.dev-data\memguard.ps1`) that stops headless Chrome when RAM use passes 80 %
  (baseline here 73 to 76 %). It stopped Chrome several times mid-run; the driver now runs lean flags (in-process GPU, one
  renderer), waits for headroom and runs each phase in its own Chrome. Results below come from completed phases.
- The first performance pass used SwiftShader (software WebGL) and was discarded; all numbers below use the laptop's
  Intel UHD GPU (ANGLE D3D11), headless.
- Live lookups this round: one token whose first minute needed a chain read (`Ak7J…JVSW`, dataset token without a saved
  read): 8 chain calls, 0 CoinGecko calls, 7.2 s. Two more lookups were answered without any call (`9PG8…3zCT` from the
  saved sample read; `G3WC…pump` and `2hy9…pump` from saved results on the server).

## Defects

### Blocker
None.

### Major
1. **Landing: the check result is squeezed into the first column.** At 1440 x 900, clicking an example ("Core 3 launch")
   renders the result card inside the 380 px check column: stat tiles wrap word by word, the comparison table is cramped,
   the intro band grows to roughly 2,000 px while the chart and start links sit beside empty space, and the map moves far
   down. Repro: `/` at 1440 x 900, click any example chip (screens `02-check-example-1.png`).
2. **Selecting a confirmed core from the core list shows an empty map.** Under the default 30-day view, Core 3 and Core 5
   (the confirmed cores, the product's main evidence) have no token in view. The start-here links switch to all ages, but
   the core list, the legend and panel links do not: the map shows only a floating "Core 3" label over empty space, and
   the panel's top-token list is empty. Repro: `/` → core list → "Core 3" (`07-core-selected.png`).
3. **Slow first load on a slow link.** The landing transfers 7.18 MB before the map shows and 15.6 MB in all; the local
   server sends everything uncompressed. Fast 3G-like profile: map after 43.1 s, names (search) after 74.1 s. Unthrottled
   the map shows after 2.29 s (median of 5), under the 3 s line, but 1.7 s of that is main-thread blocking: the CPU
   profile shows WebGL program linking for the label layers (`_getLinkStatus` 1.26 s, first-frame GPU wait 0.65 s); the
   points layer alone costs about 0.2 s.

### Minor
4. Every page with the check logs a console error: the live-route probe `GET /api/lookup` (no token) answers 400.
5. `/lookup/` logs a 404 for `/methods/__next.methods.__PAGE__.txt`: its "methods" link was a `next/link` (prefetches RSC
   segment files the static export names differently); every other cross-page link is a plain anchor by design.
6. Unknown addresses on the local server return a bare "not found" text instead of the site's 404 page.
7. The map search input and the core-list filter have no label (placeholder only).
8. The map search input and core filter show focus only as a faint border change (`outline: none`).
9. Map search: a full address of a dataset token older than 30 days is hidden behind "1 match is older"; Enter does
   nothing, although a `#t=` link to the same token opens it.
10. Card wording when a top list is missing: "41 of 50 top traders and no holders list are pool wallets." and
    "no top traders listed and no top holders listed are pool wallets." (`22-lookup-too-large.png`).
11. Contrast: dim text (`--dim` #8f8e86) is 4.31:1 on the example chips and 3.72:1 on the selected core-list row
    (needs 4.5:1 at 10.5 to 11.5 px).
12. Pasting a link with a view (`#c=3&…&x=..&y=..&z=..`) into a tab already on the map changes only the hash; the view in
    the link was ignored (the core was flown to instead).
13. Touch screens: core-list sort buttons (22 px), the confidence select (23 px), "Hide intro", the panel close button
    (26 px) are below 40 px.

### Cosmetic
14. Example chip tooltip shows the analysis note "no read token in core 12; another confirmed core instead"
    (`picked_by` in `public/data/lookup_examples.json`, written by `analysis/lookup_examples.py`; not edited here).
15. The core list truncates "Core 3 LAUNCH" to "Core 3…", hiding the launch marker in narrow rows.
16. Phone: the details panel covers the whole 45 vh map, so a highlighted core cannot be seen under it.
17. Some text is 9.5 to 10.5 px (launch marker, core-list descriptions).

Not defects: the hover tooltip check failed because the test zoomed into an empty area; the "token from core panel" and
"Enter opens the token" failures follow from defects 2 and 9; the "shared URL with a view" failure was the driver
navigating within the same document (defect 12 is the real part).

## Performance before fixes (landing `/`, cold cache, 1440 x 900)

| run | map shows | names ready | interactive (last long task) | bytes until map | bytes in all | main-thread blocking before map |
|---|---|---|---|---|---|---|
| unthrottled, median of 5 | 2,291 ms | 2,329 ms | 2,329 ms | 7,178,503 | 15,612,678 | 1,709 ms |
| Fast 3G-like (562.5 ms RTT, 1.44 Mbit/s down) | 43,148 ms | 74,149 ms | 74,149 ms | 7,178,503 | 15,612,678 | 1,655 ms |

First contentful paint: 152 ms unthrottled, 1,708 ms Fast 3G.

## Performance after fixes (same method)

| run | map shows | names ready | interactive (last long task) | bytes until map | bytes in all | main-thread blocking before map |
|---|---|---|---|---|---|---|
| unthrottled, median of 5 | 657 ms (was 2,291) | 2,255 ms (was 2,329) | 2,255 ms (was 2,329) | 2,356,034 (was 7,178,503) | 8,113,816 (was 15,612,678) | 168 ms (was 1,709) |
| Fast 3G-like | 15,261 ms (was 43,148) | 37,202 ms (was 74,149) | 37,202 ms (was 74,149) | 2,356,034 | 8,113,816 | 269 ms (was 1,655) |

What changed: (a) `scripts/serve.mjs` sends brotli (gzip fallback) with a per-file-version memory cache, weak ETags
with 304 answers, a one-year cache for `/_next/static/`; `points.bin` goes from 4.65 MB to 1.84 MB, `cores.json` from
419 kB to 39 kB, `subcores.json` from 617 kB to 69 kB. (b) The map draws its points first and adds the label layers one
frame later (`components/MapView.tsx`), so the 1.3 s of label shader linking no longer delays the first map frame; it now
runs right after (the "interactive" time is about the same, the map is visible 1.6 s sooner). (c) The landing starts
fetching the manifest, points and group tables while the map code downloads (`lib/data.ts` `prefetchDataset`, called by
`components/ExplorerLoader.tsx`): `points.bin` arrives at about 215 ms instead of 326 ms.
Still slow on Fast 3G: names need `strings.bin` (6.04 MB raw, 4.07 MB compressed), half of it the `main_pool` column the
search does not use. Splitting it needs a data rebuild (`scripts/build_data.py`), left for the main session.
On a static host the `.bin` files must be served compressed too (most hosts compress JSON and JS but not
`application/octet-stream`).

## Fixes and re-check

| # | fix | re-check |
|---|---|---|
| 1 | `components/Intro.tsx` + `app/globals.css`: the band is now a grid of named areas; when the check shows a result, loading or error (`:has()` on the live region), the check takes two columns (three columns at 1181 px and up: check, check, start; 761-1180 px: full width) and the chart moves under it | card 1,003 px wide at 1440 px (was about 380 px); `02-check-example-1.png` |
| 2 | `components/Explorer.tsx`: selecting a core or sub-core (list, legend, panel links) with no token in the 30-day view switches to all ages, as links already did | Core 3 from the list: "All ages" on, 12 top tokens listed, token panel opens (`07-core-selected.png`, `08-token-panel.png`) |
| 3 | compression, label deferral and data prefetch (above) | numbers above |
| 4 | `GET /api/lookup/status` (200 `{ok, live}`) added to `serve.mjs`; `LookupBox` probes it | no console errors on `/`, `/lookup/` with the live server |
| 5 | `app/lookup/page.tsx`: methods link is a plain anchor | no 404 on `/lookup/` |
| 6 | `serve.mjs` serves `out/404.html` with status 404 | `/no-such-page/` shows the site header and "Page not found" |
| 7 | `aria-label` on the map search, core filter and confidence select | 0 unlabelled inputs on every page scanned |
| 8 | focus ring (2 px accent outline) on the map search and core filter | keyboard scan: every one of 30 tab stops on the landing shows a ring |
| 9 | `components/SearchBox.tsx`: an exact address is listed at any age ("older than 30 days (opens with all ages)") | Enter opens `9PG8…3zCT` |
| 10 | `components/lookup/LookupCard.tsx`: top-list sentence with plain clauses ("41 of 50 top traders are pool wallets; no holders list is available.", "No top traders or holders are listed for this token.") | card text checked in the lookup phase |
| 11 | `--dim` raised to #a09f96 (4.6:1 on the selected row, 5.3:1 on panel-2) | 0 low-contrast text items on every page scanned |
| 12 | `components/Explorer.tsx`: a hash change with x, y, z applies that view | pasted `#c=5&age=all&x=1.00&y=2.00&z=4.00` keeps the view and opens Core 5 |
| 13 | `(pointer: coarse)`: sidebar controls, intro toggle, Fit and panel buttons at least 40 px | phone scans: small targets 9 → 5 (remaining: inline text links and the checkbox inside its label) |

Rename (coordinator request during this round): the site is now **Cutouts**: `lib/dataset.ts` `SITE_NAME`, so the
header, page titles (`Cutouts`, `Methods · Cutouts`, `Token lookup · Cutouts`) and the landing's hidden h1; the two
mentions in `app/methods/page.tsx`; `web/README.md`; package name `cutouts` (package.json and lock). The localStorage key
`tokenmap.intro` was kept so visitors' "Hide intro" choice survives.

Left (minor/cosmetic): 14 (data file written by the analysis), 15, 16 (needs a bottom-sheet panel on phones), 17. The
impeccable detector flags the 3 px left rule on the check's error and notice boxes as a "side-tab" pattern; it marks
the message state and was kept.

Re-check run: 75 checks, 75 pass (the one failure in the first re-run was the driver: it toggled "All ages" after fix 2
had already switched to it; corrected and the map phase re-run, 23/23). Browser problems left: none on the live server;
the expected 404s in the static-host simulation (`/api/lookup/status`) and on the not-found page.

## Lint

ESLint 9.39.5 + eslint-config-next 16.4.6 (exact versions; eslint-plugin-react's peer range stops at ESLint 9, so not
10), flat config `web/eslint.config.mjs` (core-web-vitals + TypeScript sets; ignores `.next`, `out`, `node_modules`,
`scripts/vendor`, `public`, `next-env.d.ts`), script `npm run lint`.
First run: 10 errors, 1 warning. Turned off: `@next/next/no-html-link-for-pages` (cross-page links are plain anchors on
purpose so the static export needs no RSC segment fetches; the one `next/link` was itself a defect, 5 above).
Fixed: `react-hooks/set-state-in-effect` in `Explorer` (URL read as lazy initial state), `MapView` (zoom step adjusted
while rendering), `Intro` (stored band state through `useSyncExternalStore`); `react-hooks/purity` in `LookupBox`
(elapsed seconds kept in state by the interval instead of `Date.now()` in render); `exhaustive-deps` in
`LaunchTimeline` and `MapView`. One line-level disable kept: `LookupBox` reads `?token=` after hydration (the page is
prerendered without it). Now: 0 errors, 0 warnings; type check clean; build clean.

`npm run verify`: `facts 1, data files 0, launch rows 0, page numbers 1 failing -> FAIL`; both failures are `rpc_calls`
(fact 67,846 vs ledger 70,169, and that number on the methods page): the moving RPC count, as expected.