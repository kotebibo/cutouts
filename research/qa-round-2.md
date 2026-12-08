# QA round 2 (2026-12-09, unattended)

Same setup as round 1 (`research/qa-round-1.md`): `node scripts/serve.mjs out 3417`, headless Chrome on the laptop GPU,
one phase per Chrome. New this round: an "errors" phase (429, 504 and 502 answers and an unreachable route, simulated
by intercepting `/api/lookup` in the browser, so no chain or CoinGecko call), the landing on a simulated static host,
card-header geometry, and a naming check. Screenshots: `research/screens/round-2/`.

Checks before fixes: type check clean, lint clean (0 problems), build clean. Headless flows: 86 checks, 81 passed.
Live lookups this round: one chain read (`575e…5vRh`, dataset token without a saved read): 5 chain calls, 0 CoinGecko
calls, 2.2 s; the loading state showed the elapsed counter ("1 s"). All other lookups were answered from saved results.
The memory guard stopped Chrome once (map phase); the phase was re-run and passed.

## Defects

### Blocker
None.

### Major
1. **The check speaks to developers on a static host.** A deployed copy has no live route, so every visitor sees, under
   the landing's check: "Live lookup needs the local server (npm run preview). Here, tokens in the dataset are answered
   from the saved snapshot." A token outside the dataset answers "Live lookup needs the local server (npm run preview),
   and this token is not in the dataset's saved snapshot." and dataset answers carry the notice "Live lookup needs the
   local server (npm run preview)…". Visitors cannot run npm; the deploy is planned after this loop. Repro: block
   `/api/lookup*` (as a static host would), open `/` or `/lookup/` (`25a-static-landing-example.png`,
   `26-static-not-in-dataset.png`).

### Minor
2. **Methods-page prose styles leak into the check card on `/lookup/`.** `.doc h2`, `.doc p`, `.doc code` (globals) outrank
   the card's own classes: the card title gets a 30 px top margin, so the chips sit 30 px above the title; the address
   and creator get a code-chip background; the status line and messages get prose margins and colour. The landing's
   card is not affected. Repro: `/lookup/`, look up `G3WC…pump` (`21-lookup-not-in-dataset.png`: chips at y 415, title
   at y 445).
3. **Naming:** the header link says "Check a token", the landing heading says "Check a token", but `/lookup/` is titled
   and headed "Token lookup".
4. **Phone tap targets:** header brand link and CoinGecko attribution 21 px tall, the "Show as a table" disclosure 17 px,
   the manifest link 15 px.

### Cosmetic
5. At 761 to 900 px the landing's check column is about 310 px wide and the input placeholder is cut ("Paste a Solana
   token (m") (`37-landing-768.png`).
6. At the fit view some core labels overlap and the lower one shows through the upper one's translucent background
   ("Core 50", "Core 56" in `37-landing-768.png`).
7. Left over from round 1: example chip tooltip text from the analysis file; the core list truncates the launch marker;
   phone details panel covers the map; 9.5 to 10.5 px text.

Error states (all passed): a 429 shows the server's message ("Try again in 3 min.") and a Try again button; 504 and 502
show their messages and Try again; an unreachable route falls back to the snapshot files for a dataset token;
`/lookup/?token=abc` shows the field error.

## Performance (unchanged code since round 1's fixes; not re-measured this round)

Round 1 after fixes: unthrottled map 657 ms, names 2,255 ms, 2,356,034 bytes until the map; Fast 3G map 15,261 ms.

## Fixes and re-check

| # | fix | re-check |
|---|---|---|
| 1 | `components/lookup/LookupBox.tsx`, `static.ts`: visitor wording on a copy without the live route. Status: "This copy of the site answers the 50,000 tokens in the dataset from the snapshot of 2 Dec 2026; it has no live read for other tokens." (count from `facts.json`, date from `lib/rules.ts`). Notice on dataset answers: "Answered from the saved snapshot of 2 Dec 2026: this copy of the site has no live read." Outside the dataset: "This token is not in the dataset, and this copy of the site has no live read for other tokens." How to run the live route stays in the README and in "How it works" on `/lookup/`. | static phase: landing and `/lookup/` status lines, the not-in-dataset message: no npm command (`25a-static-landing-example.png`, `26-static-not-in-dataset.png`) |
| 2 | `app/globals.css`: the doc-page prose rules (`h2`, `p`, `ul`, `li`, `strong`, `dfn`, `code`, `var`) are wrapped in `:where(.doc)`, so they keep element weight and the card's classes win; the card's address and creator `code` reset the chip background. Side effects, both what the existing classes asked for: the doc ledes get their declared 18 px bottom margin (was 12 px) and the methods page's one `p.dim` line is dim. | `/lookup/` card: chips top-aligned with the title (`21-lookup-not-in-dataset.png`) |
| 3 | `/lookup/` heading and title are "Check a token" (title "Check a token · Cutouts"), as the header link and the landing heading; the card's fallback title is "Check result" | naming check passes |
| 4 | `(pointer: coarse)`: header brand and attribution at least 40 px tall, the chart's table disclosure and the manifest link get 10 px vertical padding | phone scans |
| 5 | `lookup.module.css`: the check box is a size container; below 380 px the input and button stack | 768 px: full placeholder, button below (`37-landing-768.png`) |

Re-check: 84 checks, 84 pass (no live-read check in the re-run: 2 fewer). Browser problems: only the ones the run
creates on purpose (the simulated static host's 404 for `/api/lookup/status`, the simulated 429/504/502/refused
answers, the not-found page). Type check, lint and build clean.

Left: 6 (label overlap at the fit view) and the round-1 cosmetic items. A static host also logs one 404 per page for
the status probe (`/api/lookup/status`); minor, picked up in round 3.

`npm run verify`: `facts 1, data files 0, launch rows 0, page numbers 1 failing -> FAIL`, both the moving `rpc_calls`
count, as in round 1.