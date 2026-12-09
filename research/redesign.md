# Redesign: the observatory record (9 Dec 2026)

For the owner's morning review. Nothing is pushed or deployed; every change is committed locally.

## What it is
The site now looks like a seismological observatory's paper record:
- **Paper and ink.** Cool grey-green chart paper and carbon ink.
- **Two pens.**
  - Recording red marks regulars and the confirmed cores.
  - Channel blue marks core 1, the comparison.
- **Type.** Condensed caps for record labels (Barlow Semi Condensed), an instrument-panel grotesk for text (Barlow), and typed bulletin figures in a mono (Martian Mono).

Seismology shapes the form only. No seismology words appear on screen.

Why this world: the product's finding is that the same wallets keep turning up in a token's first minute. A helicorder sheet is a form built to show a recurring signal across rows, so it draws the finding instead of describing it.

## What changed, page by page
- **Landing.**
  - The headline and the check ("Has this crowd been here before?") sit on the left.
  - On the right is a helicorder sheet: one ruled row per launch, for the 67 launches in which the most-seen regular bought.
    - Each first-minute buy is a needle stroke: height = buy size, other regulars in red, other wallets in ink.
    - The one wallet's buy in each row is a red ring, and a red thread joins the rings row to row.
    - The thread scatters in September, then from October locks onto about 21 to 24 seconds, launch after launch.
    - Point at, tap or arrow-key to a row to read it; "Check this token" runs the check for that launch.
    - The caption links to that wallet's page, which lists the same 67 launches.
  - Below: the check's answer at full width, three records to start from, the buy-size chart, then the map.
- **Check card.**
  - It reads as a station report.
    - It opens with a snapshot record row (item 6): group and size, reported vs sellable liquidity, the stale-volume flag and the borrowed-name flag.
    - Then come the core 1 comparison and the summary.
  - The first minute is drawn as a pen trace: this token, and a typical core 1 launch on the same time axis.
  - Then ruled figure cells, the buyer bulletin, and the other lines with their sources.
- **Map ("The map").**
  - Paper atlas, with the core colours re-validated for a light ground.
  - The confirmed cores have red halos and red-framed labels.
  - The sidebar and the core panel are set as ruled record slips.
- **Methods.** A numbered report with a contents rail.
- **Core profiles (/core/, /core/<id>/) and downloads (/data/).** In the same world.
- **Wallet, share and 404 pages, the share images and the favicon.** Redrawn. The default share image draws the real 67-launch sheet.

Screenshots of the built site: `web/.impeccable/review/`, with `desktop.png`, `mobile.png`, `desktop-first-viewport.png`, `desktop-check-card.png`, `desktop-map-core3.png`, `desktop-methods.png` and `desktop-core3-profile.png`. The same views before the redesign: `research/screens/design-before/`.

To see it locally: in `web/`, run `npm run preview` and open http://127.0.0.1:3000. The build in `web/out` is current, made with SITE_URL set for the share images.

## The design system
`web/DESIGN.md` records the built system: tokens with measured contrast on each ground, type roles, sheets and rules, components, motion, and 13 named rules (the fact registry, observed words, two pens, the one wallet, the needle scale and others). A machine-readable copy is in `web/.impeccable/design.json`. Both were written from the shipped code after the review. Four small defects the documenter found were then fixed and the document updated: selection side stripes, a seismology word in the sheet's screen-reader label, a CSS-drawn flag, and rounded chart bars.

## How it was checked
- **Numbers.** `npm run verify` PASS. Every check passes, including the numbers drawn on the rendered pages, and the new check 9 for core profiles, downloads and the card's record fields.
- **Code checks.** `tsc` and `eslint` are clean.
- **Impeccable detector.** 6 findings (card side-stripes, a decorative grid behind the map), all fixed.
- **Finish review.** A fresh reviewer on screenshots at desktop and phone width. The shipped reviewer agent isn't installed here, so it ran on the skill's fallback instructions.
  - Round 1 asked for 8 fixes:
    - the one wallet had to be findable on the sheet;
    - keyboard and touch use of the sheet;
    - the card's trace in the same stroke grammar;
    - eyebrows removed;
    - drawn icons instead of Unicode glyphs;
    - no tilted stamps;
    - only the two pens on the working screens;
    - phone nav and alignment.
  - Round 2 fixed the thread's dash and the default share image.
  - Verdict: ship.
- **Colour.**
  - The map colours were checked on the paper ground: 3:1 or more contrast each, and apart in normal and deuteranopic vision.
  - One pair is close under protanopia, so every coloured core is also labelled.
  - Text colours meet 4.5:1 or more (WCAG AA) on every paper ground. Measured on the page paper: ink 14.6:1, secondary 7.3:1, labels 5.2:1, red 4.9:1, blue 7.0:1.

## Where your feedback matters most
1. **Light paper instead of a dark terminal.** It is the main risk with a crypto audience. It can be reversed, but a dark version would be a new world, not a recolour.
2. **First screen.** Is the helicorder sheet clear enough without reading the caption?
3. **Map position.** The map now comes after the finding, not first. If you want it to open the page, the landing can flip.
4. **Type.** Barlow and Martian Mono. The mono is wide; the tables use it for every figure.

## Alternates (research/design-direction.md)
If the observatory world is wrong, these were dealt in the same round and kept for you:
- **Jacquard punched card.**
  - Strong on clarity: a wallet-by-launch matrix punched where a regular bought.
  - It resolves into the pattern of the crowd.
- **Photo-finish race timing** (impeccable's own pick).
  - The first minute as a photo-finish strip, regulars as bib numbers on the results sheet.
  - It is the most familiar of the set.
- **Re-roll.** Open in three registers: plain, safer or bolder.

## Not built (the reviewer's ceiling notes)
- **Core profile pages.** They could draw their read launches as helicorder rows; today they show figures only.
- **Atlas labels.** The map could label zones in the margin, as an atlas does, instead of on the dots.
