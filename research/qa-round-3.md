# QA round 3 (2026-12-09, unattended)

Same setup as rounds 1 and 2. New this round: a craft pass (frontend-design-guidelines, craft-and-polish list) and an
accessibility pass on keyboard focus (impeccable audit), with three new checks in the driver: Enter on a core row and
Esc with focus tracking, the example chips' hover text, and failed requests on a simulated static host. Screenshots:
`research/screens/round-3/`.

Checks before fixes: type check clean, lint clean, build clean. Headless flows: 88 checks, 85 passed; every phase ran
on its first attempt. Live lookups this round: none needed a chain or CoinGecko call (saved results only; 0 RPC).

## Defects

### Blocker
None.

### Major
None.

### Minor
1. **Keyboard focus stays in the sidebar after opening a core.** Enter on a core row opens the details panel, but focus
   stays on the row; the panel is last in the tab order, after the whole core list (136 rows), the legend and the map
   controls. Repro: `/`, Tab to a core row, Enter, Tab.
2. **A static host logs a 404 on every page with the check:** the live-route probe `/api/lookup/status` does not exist
   there (seen in the simulated static host).
3. **Example chips' hover text is an analysis note**, e.g. "no read token in core 12; another confirmed core instead"
   (`picked_by` from `public/data/lookup_examples.json`) instead of the address the chip abbreviates.

### Cosmetic
4. The core list truncated "Core 3 LAUNCH" to "Core 3…" in narrow rows, hiding the launch marker (round 1 item 15).
5. Craft list, not changed: buttons have hover and focus states but no pressed state; the core list's empty filter
   result says "No core matches." without the next step; core labels can overlap at the fit view; the 3 px left rule on
   the check's message boxes (impeccable "side-tab" pattern); hard-coded greys in `globals.css` outside the token set
   (`#2c2c2a`, `#3a3a36`, `#6a6a64`, badge colours).

Craft list, passing: focus rings in the accent colour on every control; tabular figures for numbers; skeletons shaped
like the chart, the start links and the card; transitions name their properties (120 ms, ease-out); loading appears at
once; error messages say what to do (Try again, wait time); copy feedback ("Copied", 1.5 s); full address available
behind every shortened one in the card (`title` on the creator); Solscan and GeckoTerminal links on mainnet;
`prefers-reduced-motion` respected by the skeleton pulses and scrolling.

## Performance (re-measured, unchanged since round 1's fixes)

| run | map shows | names ready | interactive | bytes until map | bytes in all | blocking before map |
|---|---|---|---|---|---|---|
| unthrottled, median of 5 | 664 ms | 2,188 ms | 2,188 ms | 2,356,153 | 8,113,935 | 171 ms |
| Fast 3G-like | 15,193 ms | 37,060 ms | 37,060 ms | 2,356,153 | 8,113,935 | 267 ms |

(119 bytes more than after round 1: round 2's copy and style changes.)

## Fixes and re-check

| # | fix | re-check |
|---|---|---|
| 1 | `components/DetailsPanel.tsx`: a selection made from the page's controls (core list, legend, start links, card links; not the search box, not map clicks) moves focus to the panel (`aside`, `tabIndex=-1`, labelled "Selection details", accent outline on keyboard focus); closing it (Esc or ×) returns focus to the control that opened it. The × button has an accessible name. | Enter on a core row: focus in the panel; Esc: panel gone, focus back on the row |
| 2 | `public/api/lookup/status.json` (`{"ok": true, "live": false}`) is exported with the site; `scripts/serve.mjs` answers `/api/lookup/status.json` itself with `live: true`; `LookupBox` probes it and turns the live route on only for `live: true` | simulated static host: no failed request to `/api/lookup` (status or lookups) |
| 3 | `components/lookup/LookupBox.tsx`: example chips' hover text is the full token address | check passes |
| 4 | `components/CoreList.tsx` + `globals.css`: the launch marker leads the second line of a core-list row, so "Core 3" is never cut (first attempt, a flex row, cut the name to "C…" instead; replaced) | `07-core-selected.png` |

Re-check: 88 checks, 88 pass (map phase re-run after fix 4: 25/25). The memory guard stopped Chrome once (map phase,
re-run). Browser problems: only those the run creates on purpose (simulated 429/504/502/refused answers, the not-found
page).

Final performance (after all fixes, median of 5 cold loads; Fast 3G one run):

| run | map shows | names ready | interactive | bytes until map | bytes in all | blocking before map |
|---|---|---|---|---|---|---|
| unthrottled | 638 ms | 2,203 ms | 2,203 ms | 2,356,380 | 8,114,162 | 153 ms |
| Fast 3G-like | 15,234 ms | 37,090 ms | 37,090 ms | 2,356,380 | 8,114,162 | 287 ms |

Left (cosmetic): item 5's craft notes. This round found nothing above minor, so the loop stops here (3 of 5 rounds).

`npm run verify`: `facts 1, data files 0, launch rows 0, page numbers 1 failing -> FAIL`; both are `rpc_calls`
(fact 67,846; ledger now 73,129 while the background read runs), as in rounds 1 and 2.