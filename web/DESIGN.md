---
name: Cutouts
description: Cut paper on a dark ground. Flat amber marks the regulars, hollow light blue marks everyone else, and each screen asks one question.
colors:
  amber: "#f5a623"
  on-amber: "#141413"
  blue: "#9fc2ff"
  bg: "#0e1116"
  panel: "#161b23"
  raised: "#1c222c"
  border: "#2a313c"
  border-2: "#3a4250"
  control: "#6b7486"
  text: "#e8eaed"
  text-2: "#b6bec9"
  text-3: "#9aa3af"
  map-slot-1: "#406bce"
  map-slot-2: "#b3329d"
  map-slot-3: "#8c9510"
  map-slot-4: "#137c5d"
  map-slot-5: "#a970fc"
  map-slot-6: "#c87993"
  map-slot-7: "#cc2631"
  map-slot-8: "#17a4ca"
  map-none: "#5d6573"
  map-in-group: "#8f98a6"
typography:
  display:
    fontFamily: "Space Grotesk, system-ui, sans-serif"
    fontSize: "clamp(40px, 5.6vw, 60px)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  verdict:
    fontFamily: "Space Grotesk, system-ui, sans-serif"
    fontSize: "clamp(36px, 5vw, 60px)"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  number:
    fontFamily: "Space Grotesk, system-ui, sans-serif"
    fontSize: "44px"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  figure:
    fontFamily: "Space Grotesk, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  section:
    fontFamily: "Space Grotesk, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Space Grotesk, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  fold:
    fontFamily: "Space Grotesk, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 500
    lineHeight: 1.3
  wordmark:
    fontFamily: "Space Grotesk, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    letterSpacing: "-0.01em"
  lede:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  body-long:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.65
  body-sm:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  nav:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
  button:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1
  pill:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 600
    lineHeight: 1
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.08em"
  mono-address:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
  mono-tick:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    fontFeature: "tnum"
rounded:
  panel: "16px"
  control: "12px"
  item: "8px"
  bar: "6px"
  pill: "999px"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
  s-7: "48px"
  s-8: "72px"
components:
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.on-amber}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "#ffb63d"
    textColor: "{colors.on-amber}"
  button-check:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.on-amber}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "60px"
    width: "132px"
  button-quiet:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "44px"
  input-address:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "60px"
  input-search:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "44px"
  nav-link:
    textColor: "{colors.text-2}"
    typography: "{typography.nav}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "44px"
  nav-link-current:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.panel}"
    padding: "32px"
  number-tile:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    typography: "{typography.number}"
    rounded: "{rounded.panel}"
    padding: "24px"
  pill-confirmed:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.on-amber}"
    typography: "{typography.pill}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "28px"
  pill-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.text-2}"
    typography: "{typography.pill}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "28px"
  chip-link:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  fold-row:
    textColor: "{colors.text}"
    typography: "{typography.fold}"
    padding: "12px 4px"
    height: "60px"
  bar-this-token:
    backgroundColor: "{colors.text-2}"
    rounded: "{rounded.bar}"
    height: "22px"
  bar-group-median:
    backgroundColor: "transparent"
    rounded: "{rounded.bar}"
    height: "22px"
  map-label:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    padding: "3px 5px"
  map-label-confirmed:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.on-amber}"
    padding: "3px 5px"
  map-selection-card:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.panel}"
    padding: "24px"
    width: "320px"
---

# Design System: Cutouts

## Overview

**Creative North Star: "Cut Paper on a Dark Ground"**

Cutouts is made from flat shapes cut out of paper and laid on a dark ground. Every shape has one colour, a hard edge and no shading. The ground is near-black blue-grey. Panels are a slightly lighter sheet with a 16px corner. Amber is used for the regulars, wallets that keep turning up in the first minute of launches. Light blue is used for everyone else. The two differ by fill as well as by colour: a regular is a solid amber dot, and a new face is a hollow light-blue ring. The mark is a paper-doll chain cut from one strip of amber paper, and the share image repeats that chain, so the identity and the data use the same material.

Each screen asks one question and answers it before it explains anything. Home asks for a token and shows one worked answer. The result page leads with a one-line verdict and one ruled strip of figures, then the first minute (a chart you can read at any second, with a "Who funded them" tab for traced tokens), one comparison, the buyers, the token record and how the figures were read. Since 10 Dec 2026 the result page has no folded rows: the owner found they read like an FAQ. The map, the groups and How it works each get their own page. How it works is the only long page. The spacing is generous: a 1040px content column, 32px inside panels and 72px around a page. Text sizes come from a short ramp: Space Grotesk for headlines and big numbers, Inter for everything else, and JetBrains Mono only for addresses and axis ticks.

This system replaces the earlier "observatory record" world (light chart paper, red and blue pens, condensed caps, mono figures, sheets with shadows). That world is gone. Its leftovers in the code are compatibility aliases and are recorded as defects. They are not part of this system. The owner's brief rules out gradients, glows, drop shadows and emoji.

**The Fact Registry Rule.** Every number on screen comes from the fact registry (`lib/facts.json`) or the built data files, and `npm run verify` checks it. Design never adds a number: no sample figures, no decorative counts and no thresholds typed into copy. A chart's reference line or a legend value reads its number from `lib/rules.ts` or the data, never from the stylesheet or the markup.

**The Attribution Rule.** Every view that shows the data carries "Past patterns, not a prediction or a recommendation." and "Data provided by CoinGecko", linked to CoinGecko. The site footer carries both on every page. The map carries the disclaimer at the foot of its key and the attribution as a pill on the map. Any new view adds both before it ships.

**The One Question Rule.** Every screen except How it works has one headline, at most one sentence under it, and number labels of five words or fewer. Detail goes into its own section below the answer (folded rows on group pages and How it works), never into a second paragraph under the headline.

**The Observed-Words Rule.** The interface says "group", never "core". "Regulars" means recurring wallets. The wording describes what was observed: never "bought", "hired", "fake", "bot crowd", "operator" or "scam". The one exception is the owner's Home headline, "Who bought in the first minute?", which stays exactly as written. Accessible names and alt text count as words on screen.

**Key Characteristics:**
- A dark ground with flat panels: tone steps and 1px edges, with no shadow anywhere.
- Amber for regulars, the primary action and "Pattern confirmed"; light blue for everyone else and for links.
- Solid against hollow: regulars are filled shapes and new faces are outlines.
- Space Grotesk headlines and big numbers, Inter text, JetBrains Mono only for addresses and ticks.
- One question per screen, with the answer first and the detail in folded rows.
- A paper-doll chain as the mark, redrawn as the share image's data chain.

## Colors

The palette is a dark neutral ramp with two meaningful colours. Amber means regular. Light blue means everyone else. The greys carry all text and structure. All ratios below were measured with the WCAG 2 relative-luminance formula from the token hexes, and each one names its ground.

### Primary
- **Signal Amber** (`amber`): regulars and nothing else in the data. It marks regulars' dots on the first-minute chart and on the How it works chart, the thread and marks of the regular seen most, the amber figures of the share-image chain, and the regulars count on the share image. It also marks the primary action ("Check", "Check another token", "Open on the map", "Check a token"), the "Pattern confirmed" pill, and the confirmed groups on the map (an amber disc under each point and amber label chips). The mark is amber because the owner's brief says so. Amber also carries keyboard attention: the 2px focus ring, the text caret and the 30% selection tint. As text it measures 9.33:1 on the ground, 8.53:1 on a panel and 7.88:1 on `raised`.
- **Ink on Amber** (`on-amber`): text on amber fills (buttons, the confirmed pill, confirmed map labels). It measures 9.10:1 on amber and 10.54:1 on the button's hover fill.

### Secondary
- **Paper Blue** (`blue`): everyone who is not a regular, always drawn as a hollow outline (a 1.5px ring on the dot chart, 1.1px on the How it works chart, and outlined figures in the share chain). It is also the link colour. It measures 10.48:1 on the ground and 9.57:1 on a panel.

### Tertiary
- **Map slots** (`map-slot-1` to `map-slot-8`): the eight categorical colours for the map's colour modes (group, family, sub-group, hub group). The largest groups take slots in rank order, and family k takes slot k. `lib/colors.ts` holds the values and their validation: every slot measures at least 3.48:1 on the ground, the worst pair is ΔE 15.9 in normal vision and 8.5 under protanopia and deuteranopia, and every slot stays at least 40° of hue away from amber. Groups past the eighth slot get muted OKLCH tones (L 0.58, C 0.055, golden-angle hues with the 35° to 110° arc around amber skipped).
- **No group** (`map-none`, 3.22:1 on the ground) and **In a group, no sub-group or family** (`map-in-group`, 6.49:1): two neutral greys kept apart so "in a group, no sub-group" never reads as "no group".

### Neutral
- **Night Ground** (`bg`): the page ground, the theme colour, the map's ground, the map search field's fill and the share image's ground.
- **Panel** (`panel`): panels, number tiles, the map key and selection card, tooltips, quiet buttons and the address input.
- **Raised** (`raised`): hover fills, the bar tracks, skeletons, inline code, the active legend row and the selected chart row.
- **Edge** (`border`): panel edges, dividers between rows, chart gridlines and the masthead's foot. It is an edge colour only (1.44:1 on the ground).
- **Edge Strong** (`border-2`): chip and pill edges, the quiet button's edge, table head rules and chart axes. It is an edge colour only (1.71:1 on a panel).
- **Control Edge** (`control`): the edges of form controls (the address input at 1.5px, the map search, the map's Fit button and the map card's group button) and the hover edge of chips and quiet buttons. It measures 4.02:1 on the ground, 3.68:1 on a panel and 3.40:1 on `raised`: above the 3:1 floor for non-text contrast (WCAG 1.4.11) on every ground.
- **Text** (`text`): headlines, numbers and primary text. 15.69:1 on the ground, 14.34:1 on a panel, 13.25:1 on `raised`.
- **Text 2** (`text-2`): the sentence under a headline, secondary text, nav links and number labels. 10.08:1 on the ground, 9.22:1 on a panel, 8.52:1 on `raised`.
- **Text 3** (`text-3`): quiet text such as captions, placeholders, axis ticks, "of 395" and the footer disclaimer. 7.41:1 on the ground, 6.77:1 on a panel, 6.26:1 on `raised`. The lowest text pairing in the build is `text-3` on `raised` at 6.26:1, so every text pairing clears 4.5:1.

The older names at the end of `:root` in `app/globals.css` (`--paper`, `--paper-sheet`, `--ink`, `--ink-2`, `--ink-3`, `--record`, `--record-deep`, `--channel`, `--rule`, `--rule-strong`, `--atlas`, `--radius-instrument`, `--ease-pen`, `--shadow-sheet: none`, `--accent`, `--link`, `--dim` and others) are compatibility aliases that point at the tokens above. They let unrebuilt classes take the new colours. They are not the system, and new code never uses them. `--amber-wash` and `--blue-wash` are reached only through those aliases, and `--s-9` is unused.

### Named Rules
**The Amber Means Regular Rule.** Amber marks regulars, the primary action and the "Pattern confirmed" pill. It also marks the confirmed groups on the map, the mark, and keyboard attention (focus ring, caret, selection). Nothing else is amber: not hover states, not errors, not decoration, not a chart series that is not regulars.

**The Solid-Against-Hollow Rule.** Regulars are solid amber shapes and everyone else is a hollow light-blue outline, in every chart, legend and image. Amber and light blue are only 1.12:1 apart in luminance, so the difference in fill is what carries the meaning for low vision and colour-vision deficiency. Never draw both as solid shapes, and never draw both as outlines.

**The Neutral Comparison Rule.** When a comparison is not about regulars, it stays grey. On the result page's "Against a typical launch", group 1's middle half is a `raised` band with a `control` edge, its median a 2px `text-3` tick, and this token a 4px `text` mark, on a log scale for buyers and a 0 to 100% scale for buys under $1. Neither uses amber or blue, so amber keeps its one meaning.

**The Categorical-Only Rule.** The map slots appear only on the map and in its key. Amber is kept out of the slots because it marks the confirmed groups on top of any colour mode. Every coloured group is also named by a label, so identity never depends on colour alone.

**The Control Edge Rule.** A form control's edge is `control`, which measures at least 3:1 on every ground. Panel and pill edges (`border`, `border-2`) are drawn edges, never the only cue that something is a field.

## Typography

**Display Font:** Space Grotesk (with system-ui), weights 500 and 700
**Body Font:** Inter (with system-ui), weights 400, 500 and 600
**Label/Mono Font:** JetBrains Mono (with ui-monospace), weights 400 and 500, only for addresses and axis ticks

**Character:** Space Grotesk is a geometric grotesk with a slightly quirky cut and gives headlines and numbers the look of cut shapes. Inter keeps everything else quiet and legible. `next/font` self-hosts all three and exposes them as `--font-display`, `--font-sans` and `--font-mono`.

### Hierarchy
- **Display** (700, `clamp(40px, 5.6vw, 60px)`, 1.02, -0.025em, balanced wrap): the one headline on Home, Groups, a group's page and How it works.
- **Verdict** (700, `clamp(36px, 5vw, 60px)`, 1.04, -0.025em): the result page's one-line verdict, chosen from a fixed set by the data. Its loading and error states use the same size.
- **Number** (700, 44px, 1.05, -0.02em, tabular; 38px on phones): the big numbers in number tiles. An "of 395" tail follows in 500 22px `text-3`. A label in Inter 15px `text-2` sits under each number, and the label has five words or fewer.
- **Figure** (700, 28px, 1.15, tabular): figures inside folded rows on a group page. The badge tests set their value at 36px (32px on phones), and the map card's big number is 40px (30px on phones).
- **Section** (700, 30px, 1.15; 25px on phones): section headings on How it works.
- **Title** (500, 22px, 1.25): panel titles ("The first 60 seconds", "Against a typical launch") and the token name. Home's worked-answer title runs `clamp(22px, 2.6vw, 28px)`. Home's link cards and the download files set 22px at 700.
- **Fold** (500, 19px): the summary line of a folded row, and subheads inside folds.
- **Wordmark** (700, 20px, -0.01em): "Cutouts" beside the mark.
- **Lede** (Inter 400, 19px, 1.5, `text-2`; 17px on phones): the one sentence under a headline, at most 62ch.
- **Body** (Inter 400, 16px, 1.5): the base size.
- **Body long** (Inter 400, 17px, 1.65, `text-2`; 16px on phones): How it works prose, at most 68ch.
- **Body small** (Inter 400, 15px, 1.45): text inside panels and folds, notes, legends and the map card.
- **Nav** (Inter 500, 15px): masthead links.
- **Button** (Inter 600, 16px, 1): buttons. The Check button sets 18px.
- **Pill** (Inter 600, 13.5px, 1): "Pattern confirmed" and quiet status pills.
- **Label** (Inter 600, 12px, 0.08em, uppercase, `text-3`): the labels of control groups in the map key ("Find a token", "Largest groups" with its "Tokens" column head, "Colour by", "Token age at the pull"). Each label sits directly on the control or list it names.
- **Mono address** (JetBrains Mono 400, 13px, `text-2`): token and wallet addresses. The address input sets its value at 16px, and its placeholder drops back to Inter 17px `text-3`.
- **Mono tick** (JetBrains Mono 400, 11px, tabular, `text-3`): axis ticks on the dot chart, the buy-size chart and the How it works chart.

### Named Rules
**The Three Faces Rule.** Space Grotesk is for headlines and big numbers, Inter is for everything else, and JetBrains Mono is only for addresses and axis ticks. A figure is never set in mono. It is Space Grotesk 700 with tabular numerals when it stands alone, and Inter with `tabular-nums` inside a sentence or a table cell.

**The Five-Word Label Rule.** A number's label has five words or fewer. Anything longer becomes a note inside a fold.

## Layout

Content sits in a 1040px column (`--col`) with 24px side padding (16px at 760px and below). The masthead's inner row may widen to 1360px (`--max`). Pages stack vertically with generous gaps: Home uses 48px between blocks and 72px above and below (32px and 48px on phones). The result page uses 32px between blocks (24px on phones), 48px above and 72px below. Groups and group pages use a 32px gap with the same padding. The spacing scale runs 4, 8, 12, 16, 24, 32, 48, 72px.

- **Home:** the headline (at most 820px wide), the sentence, the address box with Check, the example chips, then the worked-answer panel with its dot chart, then three link cards in three columns (16px gap). Below 760px the input and button stack and the cards become one column.
- **Result page:** a name row (name and symbol, group chip, confirmed pill), the address with Copy and Solscan, the verdict, one strip of 3 to 5 figures split by hairlines (two columns on phones), the first-minute panel (tabs "The first 60 seconds" and, for traced tokens, "Who funded them"; the minute chart with a 220px readout beside it, under it below 1080px), "Against a typical launch" as range rows, the first-minute buyers table, the token record as a 3-column ruled grid (one column on phones), and "How these figures were read" beside the share block. No folded rows.
- **Groups:** a sortable table in a panel at most 760px wide, with rows 52px tall. A group page shows a back link, the headline with its pill, the sentence, number tiles (auto-fit, at least 220px each), one primary action, then folded rows.
- **How it works:** the same column with 72px above. From 1100px a 216px sticky contents rail (pinned 88px from the top) sits beside the text with a 48px gap. Below 1100px the contents become a folded row. Sections are 72px apart (48px on phones), each opened by a 1px `border` rule.
- **Map:** the masthead, then the window's full height. A 312px key column sits beside the map as a panel inset 12px from the ground's edges. The selection card (320px) is laid over the map 16px from the top right, the Fit button sits 12px in from the top left, and the attribution pill sits at the bottom left. At 760px and below the page scrolls: the map comes first at `max(320px, 62svh)`, the key follows, and the card spans the width 8px from the bottom.
- **Breakpoints:** 760px (phones: masthead wraps, grids stack, panel padding drops to 24px by 16px), 1100px (the How it works rail), and 520px (the dot chart drops to 80% of its height). The fold internals keep older steps at 860, 560 and 480px.

**The 44 Pixel Rule.** Every touch target is at least 44px. Buttons, nav links, chips, fold rows (60px), sort buttons, table row links (52px), segmented buttons, the map search field, the close button and standalone links all have a 44px minimum. A link inside a line of text gets 44px of padding with an equal negative margin, so its touch area grows while the text stays in place. A few dense desktop controls (the map legend rows, the Fit button and the How it works rail links) are 36px on a fine pointer and must reach 44px under `pointer: coarse`.

## Elevation & Depth

The system is flat. Nothing casts a shadow, glows or carries a gradient. Depth comes from tone in three steps, `bg` to `panel` to `raised`, with a 1px `border` edge around each panel. Popovers (the map tooltip, the search results, the chart tip, the selection card) are `panel` or `raised` with a 1px `border-2` edge and no shadow. The only `box-shadow` values in the build are `inset 0 0 0 1px` (or 1.5px) strokes that draw an edge inside a shape: the current nav link, the quiet pill, the active legend row and the group 1 median bar. `--shadow-sheet` resolves to `none`.

### Named Rules
**The Cut Paper Rule.** A surface is one flat colour with a hard edge. Separation comes from a step in tone or a 1px edge, never from a shadow, glow, blur or gradient. State changes alter a fill, an edge or a text colour within 140ms on `--ease` (`cubic-bezier(0.2, 0.7, 0.2, 1)`). Nothing lifts or scales.

## Shapes

Two radii carry the form: panels are 16px (`panel`) and controls are 12px (`control`). Chips, pills, the group chip and the attribution are fully round (`pill`). Inner items take smaller steps: legend rows and search results use 8px (`item`), and comparison bars and inline code use 6px (`bar`). Segmented buttons use 9px inside their 3px-padded 12px track, so their corners stay concentric. Chart swatches are round for points and square for bars.

Edges are 1px: `border` between rows and around panels, `border-2` around chips, pills and axes, and `control` around form controls (1.5px on the address input). Dots are true circles, and their size encodes the buy in USD. The mark and the share chain are rounded shapes cut from one strip: round heads, bodies with fully rounded ends, and arms joined into one piece.

**The Two Radii Rule.** A panel takes 16px and a control takes 12px. Do not add a third panel or control radius. Round pills are only for status and chips, never for a primary button.

## Components

### Buttons
Flat paper tabs: the main action is solid amber and everything else is a quiet panel.
- **Shape:** gently rounded (12px).
- **Primary:** an amber fill with `on-amber` text, Inter 600 16px, 44px tall with 24px side padding. It is used for Check, Check another token (in the masthead on a result page), Open on the map and Check a token. Home's Check is 60px tall and at least 132px wide, set at 18px, and spans the width on phones.
- **Hover / Focus:** the fill lightens to the hover amber in 140ms. Focus is a 2px amber outline at a 2px offset. While loading, a disabled button drops to 0.6 opacity with a progress cursor.
- **Quiet:** a `panel` fill, a 1px `border-2` edge and `text`, 44px tall (Play the minute, Show as a table, Try again, the download files). On hover the edge turns `control`.

### Chips and pills
- **Example and link chips:** fully round, transparent, with a 1px `border-2` edge, Inter 500 15px `text` and a 44px height (Home's "Or try one:" chips and "Surprise me", the family chips on a group page). On hover the edge turns `control` and the chip takes a `panel` fill.
- **Pattern confirmed:** a solid amber pill with `on-amber` text, Inter 600 13.5px, 28px tall. It appears beside a token's name, beside a group's headline, in the groups table and in How it works.
- **Quiet status pill:** transparent, `text-2`, with an inset 1px `border-2` edge ("Not confirmed", "Stale 24h volume", "Borrowed name"). "Not checked" is plain `text-3` text with no pill.
- **Badge-test mark:** a round 30px pill with the check or cross icon and the words "Meets" or "Misses". When the test is met, the edge turns `control` and the text turns `text`. The state is never shown by colour alone.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** `panel` on the `bg` ground.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px `border`.
- **Internal Padding:** 32px (24px by 16px on phones). Number tiles pad 24px, and Home's link cards pad 24px and stand at least 120px tall.

### Inputs / Fields
- **Address input:** 60px tall, a `panel` fill, a 1.5px `control` edge and a 12px radius. The value is JetBrains Mono 16px and the placeholder is Inter 17px `text-3`. On hover the edge turns `text-3`. Focus turns the edge amber. The caret is amber.
- **Map search:** 44px tall, a `bg` fill, a 1px `control` edge and Inter 15px. Focus turns the edge `text-2`. Results drop below it in a `panel` list with a `border-2` edge, using 8px-radius rows 44px tall, a `raised` fill for the active row and addresses in mono 12px.
- **Errors:** the message is `text` 15px under the field with `role="alert"`.

### Navigation
- **Masthead:** sticky and 64px tall on the `bg` ground with a 1px `border` foot. The mark (44 by 18) and the wordmark sit on the left, then three links: Map, Groups and How it works. A result page adds the primary "Check another token" button on the right.
- **Links:** Inter 500 15px in `text-2`, 44px tall, 12px padding and a 12px radius. On hover a link turns `text` on a `raised` fill. The current page is `text` on a `panel` fill with an inset 1px `border-2` edge.
- **Phones:** at 760px the links move to a second row spread across the full width.
- **Footer:** centred under a 1px `border` rule. The disclaimer is in `text-3` 14px, and the CoinGecko attribution link is in `text-2`.

### Folded rows
Details sit behind one line each. A folded row is a native `details` element whose summary is Space Grotesk 500 19px, at least 60px tall, with a 16px chevron (1.8 stroke) in `text-3` that turns 180° in 160ms. Rows are divided by 1px `border` rules, and the last row closes with one. The body pads 32px below. A result page has three rows: "Where else these wallets showed up", "Liquidity: reported vs sellable" and "How we know". A group page has five. Every evidence link and every remaining figure lives inside these rows.

**The Folded Detail Rule.** The face of a result shows the verdict, three numbers, one chart and one comparison. Everything else goes into a folded row, and a new detail adds a line inside a fold rather than a block on the face.

### Comparison bars ("Against a typical launch")
Two pairs, first-minute buyers and buys under $1. Each pair has a short title in Inter 500 15px `text-2`. Each row is a 120px label, a 22px track and a 72px value (104px and 64px on phones). The track is `raised` with a 6px radius. This token is a solid `text-2` bar, and the group 1 median is a transparent bar outlined 1.5px in `text-3` (see The Neutral Comparison Rule). Values are Space Grotesk 700 19px, tabular and right-aligned. Both bars of a pair share one scale.

### Dot chart: the first 60 seconds (signature)
An SVG of one launch's first minute with one dot per first-minute buy. Each dot sits at the second of its buy, spread across that second, at a fixed pseudo-random height. Its radius encodes the buy in USD on a log scale from $0.0001 to $1,000 (2.4px to 9px), scaled by the chart's width (0.6 to 1 times, relative to 760px). Regulars are solid amber. New faces are light-blue rings with a 1.5px stroke, drawn 0.8px smaller. Larger dots are drawn first, so small dots stay visible on top. Gridlines every 10 seconds are `border`, the base axis is `border-2`, and the ticks ("0 s" to "60 s") are mono 11px `text-3`. The chart is 240px tall on the result page and 220px on Home, and drops to 80% of that below 520px. The legend under it shows a solid amber dot for "Regulars" and a hollow blue ring for "New faces". Replay redraws the minute in about six seconds behind a 1.5px `text` playhead, with a mono clock. Under reduced motion, Replay shows the whole minute at once.

### The regular seen most (How it works)
One row per launch in which the regular seen on the most launches bought, each row covering that launch's first minute. The chart uses the same solid-against-hollow inks: regulars' buys are amber dots and new faces are light-blue rings with a 1.1px stroke. The one wallet is a larger amber mark on each row, ringed in the panel colour and joined row to row by a 1.5px amber thread laid over a 5px panel-coloured cut, so the path reads through dense rows. The guides are `border`, the zero line is `border-2`, and the axis and month labels are mono 11px `text-3`. A selected row takes a `raised` fill with a `border-2` edge. Rows fade in from the top (320ms, 14ms stagger), then the thread draws down the chart (1200ms) and the marks fade in. All of this sits behind `prefers-reduced-motion: no-preference`. The row count comes from the fact registry.

### Buy-size chart (How it works)
Columns of the share of buys per USD bin on a log axis: the confirmed groups pooled as solid amber bars against the largest group as light-blue outlined bars. The square key, gridlines in `border`, a dashed `text-3` line at the $1 cut-off, mono 11px ticks, direct labels in Inter 13px `text-2`, and a tip on `raised` with a `border-2` edge and a 12px radius. The numbers also sit in a table behind a "details" toggle.

### The map
- **Points:** coloured by the selected mode from the map slots. Each point of a confirmed group sits on an amber disc 1.9 times its radius, which reads as a ring and hides no other dot.
- **Labels:** Inter 600 12px chips with no shadow. Most groups get a `panel` chip with `text` and a 1px `border-2` edge. A confirmed group gets an amber chip with `on-amber` text. The selected group gets a light chip (`text` fill, `bg` text). The selected token gets a 2px `text` ring.
- **Key:** the 312px panel holds the "Map" headline (Space Grotesk 700, 32px), one sentence, the search field, the legend (round 12px swatches; rows of 36px, or 44px on touch, with an 8px radius; the active row is `raised` with an inset 1px `text-3` edge; counts are tabular), a "Pattern confirmed" entry with an amber ring swatch, and a "More" fold holding the segmented controls. A segmented control is a `bg` track with a `border-2` edge, and the selected segment is a `text` fill with `bg` text. The key's foot carries the disclaimer.
- **Selection card:** 320px wide on `panel` with a `border-2` edge and a 16px radius. It holds the name in Space Grotesk 700 26px, the address in mono 13px, a group button with a `control` edge and one big number at 40px. The 44px close button sits in the corner.

### The mark: a paper-doll chain (signature)
An inline SVG 44 by 18 in one flat amber (`components/ui/Logo.tsx`). Three identical figures stand 15 units apart, each with a round head (r 2.8) and a 6.8 by 11.2 body with fully rounded ends. One horizontal strip, 2.6 units tall, joins them at arm height (y 7.2). Beside it the wordmark is Space Grotesk 700 20px, with a 10px gap.

**The Paper Doll Rule.** The mark is one piece of amber paper: three identical figures on one strip, with no outline, shading or second colour. The share image redraws the chain from the same geometry. On a token's image the chain has 40 figures: the regulars' share is solid amber from the left, and the rest is one outlined light-blue piece, with a 1.2px cut between the two pieces. With no buyers the chain is all outline in `text-3`. On the site's default image a long amber chain runs off both edges.

### Share image
1200 by 675 on canvas, on the `bg` ground. The wordmark sits at top left, and the token's name and short address (JetBrains Mono 21px `text-3`) sit at top right. The headline number is the regulars count in amber followed by " of N" in `text`, in Space Grotesk 700 up to 184px, with "first-minute buyers were regulars" in Inter 500 34px `text-2` below it. Then come the chain, its key ("Regulars", "New faces") and the note "Figures show shares, not wallets". The footer is a 1px `border` rule, then "Read from the Solana chain · Data provided by CoinGecko" and the first transaction's day in Inter 19px `text-3`. Names arrive already masked.

## Do's and Don'ts

### Do:
- **Do** take every number from `lib/facts.json` or the built data files, so `npm run verify` checks it.
- **Do** keep "Past patterns, not a prediction or a recommendation." and "Data provided by CoinGecko" (linked) on every view that shows the data.
- **Do** give each screen except How it works one headline, at most one sentence under it, and number labels of five words or fewer.
- **Do** say "group", not "core", and "regulars" for recurring wallets.
- **Do** draw regulars as solid amber shapes and everyone else as hollow light-blue outlines.
- **Do** keep comparisons that are not about regulars neutral: a `text-2` solid bar against a `text-3` outline.
- **Do** use amber for the primary action (Check, Check another token, Open on the map) and the "Pattern confirmed" pill.
- **Do** build containers as flat `panel` sheets: a 1px `border` edge, a 16px radius and 32px padding.
- **Do** set headlines and big numbers in Space Grotesk, everything else in Inter, and addresses and axis ticks in JetBrains Mono.
- **Do** put detail into folded rows (60px summaries in Space Grotesk 500 19px).
- **Do** edge form controls in `control` (#6b7486), which keeps non-text contrast at 3:1 or more on every ground.
- **Do** keep text at 4.5:1 or more. The lightest text, `text-3`, measures 6.26:1 on its lightest ground.
- **Do** make every touch target 44px or more, and raise dense desktop controls to 44px under `pointer: coarse`.
- **Do** show focus as a 2px amber outline at a 2px offset.
- **Do** keep motion short (140ms state changes) and put any drawn motion behind `prefers-reduced-motion: no-preference`.

### Don't:
- **Don't** use gradients, glows, drop shadows, blur or emoji anywhere: not on surfaces, charts, images or the mark.
- **Don't** use amber for anything that is not a regular, the primary action, "Pattern confirmed", a confirmed group on the map, the mark or keyboard attention. That rules out amber hovers, errors, decoration and non-regular data series.
- **Don't** draw regulars and new faces with the same fill; at 1.12:1 luminance, colour alone does not separate them.
- **Don't** use light blue as a group marker or as a solid fill for data; it means everyone else, as an outline, or a link.
- **Don't** set a figure in JetBrains Mono, and don't use mono for labels, headings or prose.
- **Don't** set a small uppercase line above a larger heading (an eyebrow or kicker); uppercase labels only name a control group in the map key.
- **Don't** use "core", "bought" (except in the owner's Home headline), "hired", "fake", "bot crowd", "operator" or "scam" on screen, in alt text or in accessible names.
- **Don't** type a number into copy, CSS or markup that the fact registry or the data does not supply.
- **Don't** use the map slots outside the map and its key, or put amber into a colour mode.
- **Don't** use `border` or `border-2` for text, or as the only edge of a form control.
- **Don't** add a second sentence under a headline; move the detail into a fold.
- **Don't** use the compatibility aliases (`--paper`, `--ink`, `--record`, `--channel` and the rest) in new code.

### Known defects in the build (not rules)
These are places where the shipped code breaks the brief. They are recorded so nothing copies them. None of them is part of the system.
- **Fold internals still use observatory styles** (`components/lookup/lookup.module.css`, `record.module.css`, `extras.module.css`):
  - Figures are set in JetBrains Mono (`.big` at 22px, `.compare` cells, the liquidity record strip's `.num`, the buyer table's number cells).
  - Heads are condensed uppercase caps (`.lineHead h3` at 14px and 0.14em, the record strip head, the table heads) over 1.5px head rules in `--ink`, which now resolves to bright `text`.
  - Notes are boxed on `--paper`.
  - Group 1's range head in "How we know" is light blue with a blue square key, which gives light blue a "group 1" meaning.
  - The replay clock is also mono. That case is borderline: it is a time readout, not an axis tick.
- **Touch targets under 44px:**
  - Copy is 30px (40px on touch).
  - The result page's group chip is 32px.
  - The buyer list's chips and buttons in the first fold are 36px, with no touch override.
  - The map's Fit button reaches only 40px on touch, because the `.map-controls button` rule in `globals.css` outranks the 44px `.map-btn` rule in `map.css` by specificity.
- **Amber drift:** a fold's summary line turns amber on hover, Home's link cards take an amber edge on hover, and an invalid address field takes an amber edge.
- **Kickers on How it works:** each section heading has a "01" counter on its own line above it (`.h2::before`), and the contents rail opens with a 14px tracked-caps "Contents".
- **Share image disclaimer:** the per-token share image carries the attribution but not "Past patterns, not a prediction or a recommendation." The share page's note carries it, but the image travels alone.
- **Map key text below the 15px body floor:** the key's base is 14px, the help text 13.5px, legend counts 13px, the foot 12.5px and the tooltip 13.5px. Contrast holds (`text-3` at 6.77:1 on a panel), but the sizes break the brief.
- **Leftover classes in `globals.css`:**
  - `.doc`, `.toc`, `.facts-list`, `.doc-table`, `.bot-rows` and `.doc-foot` (with its 3px double rule) are still rendered on /wallet/ and /share/ through `.doc`.
  - `.lt`, `.lb` and `.legend li.on` are still defined; `.legend li.on` carries the old red `rgba(194, 48, 28, 0.45)`.
  - Also still defined: a `linear-gradient` highlighter under `:where(.doc) dfn`, a 2px head rule on `.lchart-tip` (overridden on How it works), and the lookup skeleton's `repeating-linear-gradient` ruling (`.skBlock`).
