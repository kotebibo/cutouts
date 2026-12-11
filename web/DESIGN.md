---
name: Cutouts
description: A schoolyard sticker album printed in process brights. A token's first minute is a packet of stickers; yellow "got" stickers are the regulars, dashed blue slots are the new faces, and a magenta foil sticker marks a confirmed group.
colors:
  cover: "#121638"
  field: "#19a7de"
  bg: "#e4f4fb"
  panel: "#ffffff"
  raised: "#cdeaf7"
  border: "#a9c6d6"
  border-2: "#7d97ab"
  text: "#121638"
  text-2: "#383f69"
  text-3: "#545c86"
  amber: "#ffd31a"
  blue: "#1d4fc4"
  foil: "#d6006f"
  on-foil: "#ffffff"
  on-cover: "#e9ecff"
  on-cover-2: "#b9c0e6"
  map-slot-1: "#406bce"
  map-slot-2: "#b3329d"
  map-slot-3: "#8c9510"
  map-slot-4: "#137c5d"
  map-slot-5: "#a970fc"
  map-slot-6: "#c87993"
  map-slot-7: "#cc2631"
  map-slot-8: "#17a4ca"
  map-no-group: "#5d6573"
typography:
  display:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "clamp(64px, 8.4vw, 116px)"
    fontWeight: 900
    lineHeight: 0.86
    letterSpacing: "0.005em"
  headline:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "clamp(56px, 7.4vw, 100px)"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "0.01em"
  figure:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "56px"
    fontWeight: 900
    lineHeight: 0.95
    letterSpacing: "0.01em"
    fontFeature: "tnum"
  title:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "34px"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0.02em"
  subtitle:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.03em"
  label:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "20px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.04em"
  label-chip:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "19px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.04em"
  pill:
    fontFamily: "Big Shoulders, Arial Narrow, sans-serif"
    fontSize: "15px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.05em"
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  body-lead:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "21px"
    fontWeight: 500
    lineHeight: 1.45
  body-sm:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  caption:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.3
  hand:
    fontFamily: "Gochi Hand, cursive"
    fontSize: "52px"
    fontWeight: 400
    lineHeight: 1
  hand-note:
    fontFamily: "Gochi Hand, cursive"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    letterSpacing: "-0.01em"
  mono-tick:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
rounded:
  page: "6px"
  sticker: "10px"
  circle: "50%"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
  s-7: "48px"
  s-8: "72px"
  s-9: "112px"
components:
  masthead:
    backgroundColor: "{colors.cover}"
    textColor: "{colors.on-cover}"
    height: "68px"
  nav-link:
    textColor: "{colors.on-cover}"
    typography: "{typography.label-chip}"
    rounded: "{rounded.sticker}"
    height: "44px"
    padding: "0 12px"
  nav-link-current:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.text}"
  footer:
    backgroundColor: "{colors.cover}"
    textColor: "{colors.on-cover-2}"
    padding: "32px 24px 48px"
  field-band:
    backgroundColor: "{colors.field}"
    textColor: "{colors.text}"
  button-check:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.sticker}"
    height: "48px"
    padding: "0 24px"
  button-check-large:
    height: "62px"
    width: "140px"
  button-quiet:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.sticker}"
    height: "48px"
    padding: "0 24px"
  input-nameplate:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.sticker}"
    height: "62px"
    padding: "0 24px"
  chip-example:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    typography: "{typography.label-chip}"
    rounded: "{rounded.sticker}"
    height: "44px"
    padding: "0 16px"
  pill-foil:
    backgroundColor: "{colors.foil}"
    textColor: "{colors.on-foil}"
    typography: "{typography.pill}"
    rounded: "{rounded.sticker}"
    height: "30px"
    padding: "0 12px"
  pill-quiet:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text-2}"
    typography: "{typography.pill}"
    rounded: "{rounded.sticker}"
    height: "30px"
    padding: "0 12px"
  name-plate:
    backgroundColor: "{colors.cover}"
    textColor: "{colors.amber}"
    rounded: "{rounded.page}"
    padding: "8px 16px 6px"
  stat-sticker:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    typography: "{typography.figure}"
    rounded: "{rounded.sticker}"
    padding: "16px 16px 24px"
  stat-sticker-got:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.text}"
  album-page:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.page}"
    padding: "24px"
  album-team-header:
    backgroundColor: "{colors.cover}"
    textColor: "{colors.amber}"
    padding: "12px 24px"
  got-sticker:
    backgroundColor: "{colors.amber}"
    width: "18px"
    height: "22px"
    rounded: "3px"
  need-slot:
    backgroundColor: "{colors.bg}"
    width: "18px"
    height: "22px"
    rounded: "3px"
  tab:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text-2}"
    rounded: "{rounded.sticker}"
    height: "52px"
    padding: "0 16px"
  tab-selected:
    backgroundColor: "{colors.cover}"
    textColor: "{colors.amber}"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.page}"
    padding: "32px"
  fold-row:
    textColor: "{colors.text}"
    typography: "{typography.subtitle}"
    height: "64px"
  map-canvas:
    backgroundColor: "{colors.cover}"
  map-label-confirmed:
    backgroundColor: "{colors.foil}"
    textColor: "{colors.on-foil}"
---

# Design System: Cutouts

## Overview

**Creative North Star: "The Schoolyard Sticker Album"**

A token's first minute is a packet of stickers, and every page shows which ones you have already got. The site is printed like a cheap, loud collector's album: a navy cover strip at the top and bottom of every page, printed cyan pages for the opening spread of each surface, white sticker paper and pale tinted pages for reading. The data speaks in three stickers only. A regular is a yellow "got" sticker stuck in its slot. A new face is an empty slot with a dashed blue outline. A confirmed group carries a magenta foil sticker. The album owner's marker (a kid's handwriting in Gochi Hand) adds notes such as "got", "need" and "In this album", and never carries a figure on its own.

It refuses the dark trading dashboard with a neon accent, which is what this site used to be. Depth comes only from overlap of flat colour and small tilts: no shadows, glows or gradients anywhere in the system. Type is condensed sports-signage lettering (Big Shoulders, uppercase, tight leading) for headlines, team names, buttons and big numbers, and a highly legible sans (Atkinson Hyperlegible Next) for everything a person reads. Density is low on the opening bands (one question, one verdict, a row of figure stickers) and rises to printed tables and ruled grids further down, where the evidence lives.

The story the pages tell: paste a token, open its packet, see how many buyers were already in the album and who funded them; then the team pages (Groups), the map (the night pitch) and the rules (How it works). Product context: `web/PRODUCT.md` exists, but it is an inferred draft from 9 Dec written for the earlier dark redesign, and its brand section still describes that dark look and a different headline. There is no product brief for this album direction. Only two durable commitments are carried over from it: the attribution line on every data view, and WCAG 2.1 AA as the floor.

**Key Characteristics:**
- Process brights on album paper: navy cover (`cover`), printed cyan (`field`), pale page tint (`bg`), white sticker paper (`panel`).
- Three data stickers with one meaning each: yellow got (regular), dashed blue slot (new face), magenta foil (confirmed group).
- Every sticker has a printed ink outline (2px, or 3px at hero size); printed matter (tables, record grids, reading panels) uses 1px hairlines.
- Condensed uppercase sports lettering for headings, labels and figures; Atkinson for reading; a kid's marker for notes only.
- Depth by overlap and small tilts only; one authored motion: a sticker pressing into its slot.

## Colors

Four process brights (yellow, blue, magenta, cyan) printed with one navy ink on pale album paper; each bright has one job in the data.

### Primary
- **Got-Sticker Yellow** (`amber`): the regulars, and nothing else in the data: the got stickers in the album grid, the regulars' figure sticker on the result page, the regulars' dots and running line in the minute chart, the regulars' bubbles in the funding graph, the swatch in every key. Outside the data it is the action sticker (Check, Check another token, Open on the map, Surprise me), the current page's index tab on the cover, the footer links on the cover, the team name and token name plate printed on navy, the keyboard focus ring on the cover, and text selection. On a light ground it always has an ink edge: yellow on white is 1.44:1 and on cyan 1.91:1, so the ink outline carries the shape. On the navy cover (12.2:1) it needs no edge. Ink on yellow (`text`) is 12.2:1.

### Secondary
- **New-Face Blue** (`blue`): new faces, as hollow rings, dashed slots and the new faces' running line; also inline links. 6.3:1 on the tint, 7.1:1 on white. It is never a solid fill for a buyer.

### Tertiary
- **Foil Magenta** (`foil`): in the data, a confirmed group: the "Pattern confirmed" foil pill and launch badges, the map's label chips for confirmed groups, the thin outline drawn around each patch of their tokens, the "Pattern confirmed" row of the map's legend, and the bold "Pattern confirmed" note in the map's tooltip. White on foil (`on-foil`) is 5.1:1. Outside the data, the same magenta is the album owner's marker ink (Gochi Hand notes), the text caret and the edge of an error message.

### Neutral
- **Cover Navy** (`cover`): the album cover. Masthead, footer, the team header on an album page, the token's name plate, the selected index tab, and the map canvas. Text on it is `on-cover` (14.9:1) and `on-cover-2` (9.8:1).
- **Printed Cyan** (`field`): full-bleed opening bands only (Home's first spread, the result page's identity band, Groups and group pages). Never a card fill, never a text colour.
- **Page Tint** (`bg`): the reading ground of every page, and the fill of an empty slot.
- **Sticker Paper** (`panel`): stickers, album pages, panels, tables, the name-plate input.
- **Empty-Slot Blue** (`raised`): skeletons, hover fills, the typical-launch band, unselected tab hover.
- **Printed Ink** (`text`): all primary text, every sticker outline, axes and marks. `--control` and `--on-amber` are the same ink. 15.6:1 on the tint, 17.5:1 on white, 6.4:1 on cyan.
- **Ink 2 / Ink 3** (`text-2`, `text-3`): secondary and tertiary text, on the tint or white only: `text-2` 8.9:1 on the tint and 10.1:1 on white; `text-3` 5.7:1 and 6.5:1.
- **Hairline / Strong Rule** (`border`, `border-2`): dashed slots, table and grid hairlines, dashed row separators. Never the only edge of a control.
- **Map Slots** (`map-slot-1` to `map-slot-8`, `map-no-group`): the eight categorical group colours from `lib/colors.ts`, kept from the earlier palette. They appear only on the map and in its key.

### Named Rules
**The Got Sticker Rule.** Yellow means a regular and nothing else in the data, and on a light ground it always carries an ink edge (1.5px on a sticker or swatch, 1px on a chart dot, 2px on a figure sticker). A chart series, group colour, status or highlight that is not regulars is never yellow.

**The Empty Slot Rule.** New faces are hollow or dashed blue: a dashed `blue` outline on a `bg` slot in the album, a hollow 1.5px ring in the minute chart and the funding graph, a thin blue running line. Solid against hollow carries the meaning, so a new face is never drawn as a solid shape.

**The Foil Rule.** In the data, magenta foil means a confirmed group, everywhere it appears: the tilted "Pattern confirmed" pill and launch badges, and on the map the label chips, the outline around each patch of a confirmed group and the tooltip's note. No other data state takes foil: the token's creator, "this token" and the playhead are ink.

**The Ink on Cyan Rule.** Only `text` (ink, 6.4:1) sits on the printed cyan. `text-2` is 3.7:1 there and white is 2.75:1, so secondary text goes only on the tint or white. On a cyan band the sentence, the back link and the address switch to ink; anything quieter rides on a white sticker.

**The Ink Playhead Rule.** "This token" marks, the scrubber and the playhead are ink, never foil: the 5px ink mark on the typical-launch scale, the 2px ink playhead in the minute chart, the slider's ink accent, and in the funding graph the creator's ink disc, its dashed ink links and its legend swatch. Foil stays the confirmed group's colour.

**The Night Pitch Rule.** The map canvas is the navy cover, so its eight categorical group colours keep their contrast. They were validated on the earlier dark ground `#0e1116` (3.48:1 at worst, per `lib/colors.ts`); measured on the navy they run from 3.22:1 to 6.01:1. Group labels on the map are dark chips with light text, and the confirmed groups' chips are foil with white text. Group 1, the largest, is drawn dim (`#404a73`, 2.04:1 on the navy) so the smaller groups read first; it takes its normal colour back when selected.

## Typography

**Display Font:** Big Shoulders (with Arial Narrow, sans-serif), self-hosted at weights 600, 700, 800 and 900
**Body Font:** Atkinson Hyperlegible Next (with system-ui, sans-serif), weights 400, 500 and 700
**Marker Font:** Gochi Hand (with cursive), weight 400
**Mono Font:** JetBrains Mono (with ui-monospace, monospace), weights 400 and 500

**Character:** Condensed sports lettering at black weight, set in capitals with tight leading, does the shouting: it is the printing on a team page. Atkinson does all the reading, chosen for legibility over flavour. The marker is a child's hand writing in the margin.

### Hierarchy
- **Display** (900, clamp(64px, 8.4vw, 116px), line-height 0.86, uppercase): Home's question only, ink on cyan. 64px under 760px.
- **Headline** (900, clamp(56px, 7.4vw, 100px), line-height 0.9, uppercase): page titles on Groups, a group page and How it works. The result page's verdict is the same voice at clamp(56px, 7.2vw, 96px), line-height 0.9, at most 16ch, 48px on phones. The map key's title is 900 44px uppercase.
- **Contents entries** (900, 54px, line-height 0.95, uppercase): Home's "In this album" list. 40px on phones.
- **Figure** (900, 56px, line-height 0.95, tabular numerals): figure stickers on the result page (42px on phones), with "of N" in 600 24px `text-3`. Group figure blocks use 900 60px (48px on phones); the minute chart's running counts use 900 46px.
- **Name plate** (900, 40px, line-height 1, letter-spacing 0.03em, uppercase): the token's name in yellow on navy (32px on phones); the team name on Home's album page is 900 34px; the brand name in the masthead is 900 30px (26px on phones).
- **Title** (900, 34px, line-height 1, letter-spacing 0.02em, uppercase): section heads on the result page (28px on phones). How it works uses 900 30px (25px on phones); the funding caption 900 28px; Home's album title 800 27px, not uppercase (23px on phones).
- **Subtitle** (800, 24px, line-height 1.1, letter-spacing 0.03em, uppercase): fold rows. Typical-launch row titles, "The whole minute" and the share heading use 900 24px.
- **Label** (800, 20px, line-height 1, letter-spacing 0.04em, uppercase): every button. Check at hero size is 26px; the masthead's button drops to 17px on phones. Index tabs are 900 22px (17px on phones). Nav links, example chips, group chips and the team's group link are 800 19px (nav 18px on phones). Pills are 800 15px with 0.05em tracking.
- **Body** (400, 17px, line-height 1.55): all reading text. How it works sets 17px at 1.65 (16px on phones) with a 19px lede and a 68ch measure; Home's sentence is 500 21px at 1.45 with a 30ch measure (18px on phones); the groups band sentence is 500 19px.
- **Small** (400, 15px): legends, notes, the footer, figure notes. 14 to 14.5px for stat context, section notes and tables.
- **Caption** (400, 13.5px, line-height 1.3): stat labels (700 on a sticker), chart hints and table captions, down to 13px.
- **Hand** (Gochi Hand 400): "In this album" at 52px in foil, tilted -2deg; "Or try one:" at 24px in ink; the "got" / "need" key notes at 22px (20px on the result album), tilted -4deg.
- **Mono** (JetBrains Mono 400): addresses at 13px (13.5px on the result band), axis ticks at 11px, buyer-table figures at 12.5px, and the address input at 16px (its placeholder switches to Atkinson 18px).

### Named Rules
**The Four Faces Rule.** Big Shoulders for headlines, team names, buttons, pills, tabs and big numbers; Atkinson for every sentence, label and table cell; Gochi Hand only for the owner's notes; JetBrains Mono only for addresses, axis ticks and the address input. A standalone figure is Big Shoulders 900 with tabular numerals, never mono.

**The Marker Rule.** Gochi Hand writes notes beside things that are already labelled ("got" next to "Regular", "need" next to "New face"). It is never a figure's only carrier, never a button, never body text.

## Layout

One content column of 1120px plus 24px gutters (16px under 760px); the masthead runs to 1360px. Each surface opens on a full-bleed printed cyan band (Home's first spread, the result page's identity band, Groups and a group page) closed by a 2px ink rule, then continues on the page tint. Home's spread is the question beside the example's album page (a 1fr and 560px grid, 48px gap); the result band puts the verdict beside the token's own album page (1fr and 440px), with a row of three to five figure stickers below (16px gap; three columns under 1080px, two under 760px). Below the bands, sections stack at 48px (`s-7`) on the result page and 72px (`s-8`) around Home's contents.

Spacing follows the 4 to 112px scale (`s-1` to `s-9`): 8 and 12px inside controls, 16 and 24px inside stickers and panels, 32px panel padding, 48 and 72px between sections. Breakpoints: 760px (phones: single column, stacked forms, smaller display sizes, buyer table rows stack as labelled blocks), 1080px (the album pages drop below the text and lose their tilt), 1100px and 1180px (How it works' sticky contents rail, 216px wide), and `pointer: coarse` (dense controls grow to 44px).

The map fills the window below the masthead with no side panel. Floating on the navy: Fit and More (the other colour modes, toggles and "About this map") at the top left, the "Find a token" name plate at the top, one white card for the selected group or token (name, badge, three figures, "Open group" or "Check this token"; a bottom sheet on phones), a small legend at the bottom left (Pattern confirmed, Largest group, Other groups) and a play control by creation date with month ticks at the bottom (full at rest; Play runs from empty). The disclaimer and the CoinGecko line sit bottom right on wide screens and on a navy strip under the map below 1200px. How it works is a long reading page (a sticky rail beside 68ch prose) and opens on the tint, not on a cyan band. The Groups index stays a sortable table of 136 rows inside a white box with an ink edge; it was not rebuilt as album pages.

### Named Rules
**The 44 Pixel Rule.** Every touch target is at least 44px: nav links 44px, buttons 48px, the address box and Check 62px, index tabs 52px, fold rows 64px, example and group chips 44px, the "funded by" and creator wallet links 44px, map legend rows 44px. A few dense controls on a fine pointer (the How it works rail at 30px, the map's Fit button at 36px) grow to 44px under `pointer: coarse`.

**The Attribution Rule.** Every view of the data carries "Past patterns, not a prediction or a recommendation." and "Data provided by CoinGecko" linked to CoinGecko: the cover footer on every page, the foot of the map's key and a pill on the map canvas.

## Elevation & Depth

The system is flat. There are no shadows, glows, blurs or gradients (`--shadow-sheet` is `none`); even a highlighted term (`dfn`) is a flat `raised` fill, and skeletons are flat `raised` blocks. Depth is overlap of flat colour and a few small tilts, as stickers sit slightly askew on a page: the album page +1.2deg, the token's name plate -1.5deg, figure stickers alternating -1deg and +0.8deg, the foil pill -3deg, the current nav tab -2deg, the example chips -2deg and +1.5deg. Each got sticker in a grid sits at its own tilt within ±4.5deg. Under `prefers-reduced-motion: reduce` the tilts on buttons, pills, the nav tab, example chips, figure stickers, the name plate and the result page's album page are removed, and both album pages lie flat under 1080px. Home's album page and the static tilts inside the artwork (each got sticker, the key swatch, the marker notes) keep their angle, because nothing moves.

### Named Rules
**The Overlap Rule.** Depth only by overlap and small tilts. Separation comes from a fill change, an ink outline or a hairline, never from a shadow, glow, blur or gradient. Two controls draw a 1 to 1.5px inset ring with `box-shadow: inset` (the map's selected legend row, a hit verdict on How it works); that is an edge, not elevation.

## Shapes

Two radii: album pages, panels and the name plate take paper corners (`page`, 6px); die-cut stickers (buttons, pills, chips, inputs, figure stickers, index tabs, the map's search box) take 10px (`sticker`). Index tabs round only their top corners. Slots and got stickers in the grid are 18 by 22px with a 3px corner; chart dots, legend swatches and Home's contents arrows are circles. The printed ink outline is `--ink-line`, 2px, on every sticker, pill, figure sticker, fold rule and the groups table; 3px on the album page, the minute panel, the address box and the Check sticker at hero size. Hairlines (1px `border` or `border-2`) are for printed matter only: tables, the token record grid, the How it works panels and row separators. Dashed lines mean empty or secondary: the new-face slot, the quiet "Not confirmed" pill, the 2px dashed separators between typical-launch rows, buyer rows on phones and the share frame.

### Named Rules
**The Ink Line Rule.** A sticker or slot always has a printed outline: ink for a sticker, dashed blue for an empty slot, dashed `border-2` for a quiet pill. Printed matter (tables, record grids, reading panels) gets 1px hairlines instead, so a hairline never reads as a sticker.

**The Two Radii Rule.** Pages are 6px, stickers are 10px. Every chip, mark, badge and pill is die-cut at 10px; nothing is full-round except true circles (dots, swatches, Home's contents arrows). A third radius is not added for a new panel or control.

## Components

### Buttons
Die-cut stickers with a printed ink outline.
- **Shape:** 10px corners (`sticker`), 2px ink outline (3px at hero size), 48px tall (62px for Check on Home), 24px side padding.
- **Primary (Check):** yellow with ink lettering, Big Shoulders 800 20px uppercase (26px on Home). On the cover the yellow sticker drops its ink edge for a yellow one.
- **Quiet:** white sticker paper with ink lettering ("See the full answer", "Play the minute", "Show as a table").
- **Hover / Active / Focus:** hover tilts the sticker -1.5deg over 160ms on `--snap`; active presses it 1px right and 2px down with no tilt (60ms); keyboard focus is a 3px ink ring at 3px offset (yellow on the cover). Disabled is 60% opacity.

### Chips and Pills
- **Example chips** ("Or try one:"): white stickers with an ink edge, Big Shoulders 800 19px, 44px tall, alternately tilted -2deg and +1.5deg; hover straightens and lifts them 2px. The last one ("Surprise me") is yellow, an action sticker.
- **Pattern confirmed:** the foil pill, magenta with white lettering, Big Shoulders 800 15px uppercase, 30px tall, tilted -3deg.
- **Not confirmed:** the quiet pill, white with a dashed `border-2` edge and `text-2` lettering. "Not checked" is plain text in the groups table.
- **Group chip** on the result band: a white sticker with an ink edge in Big Shoulders 19px; hover fills it yellow.
- **Family chips** on a group page: die-cut at 10px with a 2px ink edge, Atkinson 500 15px, 44px tall; hover fills them `raised`. The badge-test marks beside a group's figures ("Meets: at least 25%") are 10px with a 1px edge, ink when the test is met.

### Figure stickers
The result page's and a group page's figures are white stickers on the cyan band: 2px ink edge, 10px corners, 16px padding (24px at the foot), alternating tilt. The label is Atkinson 700 13.5px in `text-2`, the figure Big Shoulders 900 56px, the context 14px. The regulars' figure is the one yellow sticker (`stat-sticker-got`), with all its text in ink. A wallet link inside a sticker ("funded by", the creator) is a 44px target.

### Inputs / Fields
- **Name-plate address box:** white, 3px ink edge, 10px corners, 62px tall, JetBrains Mono 16px; its placeholder is Atkinson 18px in `text-3`.
- **Focus:** a 3px ink outline at 3px offset; the caret is foil.
- **Error:** the box's edge turns foil, and the message sits below on a white sticker with a 2px foil edge and ink text.
- **Map search:** a 44px field on the tint with a 1px ink edge and 10px corners.

### Navigation
The cover strip: a sticky 68px navy masthead with the brand (Big Shoulders 900 30px, yellow paper-doll mark) and nav links in Big Shoulders 800 19px uppercase on `on-cover`, 44px tall. Hover turns a link yellow; the current page is a yellow index tab with ink lettering, tilted -2deg. On phones the nav wraps to a full-width second row, spaced across. The footer is the back cover: navy, `on-cover-2` text at 15px, yellow links.

### Album page (signature)
A white page with a 3px ink edge and 6px corners, tilted +1.2deg. On Home it carries a navy team header (the token's name in yellow Big Shoulders 900 34px, the group link, the foil pill) above a title, one sentence and the grid; on the result page it sits beside the verdict with only the grid and its key. The grid has one 18 by 22px slot per first-minute buyer in buy order: a regular is a yellow got sticker with a 1.5px ink edge at its own small tilt; a new face is a `bg` slot with a dashed 1.2px blue outline. The key pairs each swatch with its plain label and a marker note ("Regular got", "New face need").

### Index tabs and the minute panel
The first-minute panel is a white page with a 3px ink edge. Its tabs ("The first 60 seconds", "Who funded them") are top-rounded stickers 52px tall in Big Shoulders 900 22px uppercase; unselected tabs are tint with `text-2`, the selected tab is navy with yellow lettering, sitting on a 3px ink rule. The minute chart plots one dot per buy (yellow with an ink edge for regulars, hollow blue for new faces), two running lines beneath (the regulars' yellow over a 5px ink casing, the new faces' blue), an ink playhead and an ink-accented slider; later buys dim to 16%. The funding graph draws funders as white discs with a 2px ink edge, links as `text-2` hairlines at 45%, and buyers as yellow or hollow-blue bubbles; the token's creator is an ink disc with a white inner ring, joined to its buyers by dashed ink links. A focused funder or creator takes a dashed 3px ink ring.

### Folds
Album sections behind a ruled edge: a 2px ink rule above each fold (and below the last), a 64px summary row in Big Shoulders 800 24px uppercase with a chevron that turns 180deg over 180ms on `--snap`. Hover turns the summary blue.

### Tables and the token record
Printed matter: white or tint, 1px hairline rows, Big Shoulders column heads in uppercase, tabular numerals, links in blue. The groups table sits in a white box with a 2px ink edge, sort buttons 44px and row links 52px. On phones each buyer row stacks into labelled lines with a 2px dashed separator. The token record is a three-column hairline grid (one column on phones) with Big Shoulders 700 20px values.

### Map (the night pitch)
The canvas is navy. Points take the eight categorical slots; confirmed groups get a flat foil ring under each point and foil label chips with white text; other labels are dark chips with light text. The hover tooltip is a white card that names the group and adds "Pattern confirmed" in bold foil for a confirmed one. The key panel is a white sheet with a 44px search box, a "Pattern confirmed" key line (foil ring swatch), 44px legend rows, and the disclaimer pinned at its foot. The Fit button and the CoinGecko attribution sit on the canvas as white stickers; the attribution is die-cut with a 2px ink edge. The selection card takes a 3px ink focus ring when focus moves to it.

### Share image
1200 by 675, printed on the cover: navy ground, `#2B3366` rules, text in `#E9ECFF`, `#B9C0E6` and `#9DA5D1`, regulars in `#FFD31A`, and new faces in a lighter blue (`#9FC2FF`) because the print blue would disappear on navy. Big Shoulders for the title and figures, Atkinson for text, JetBrains Mono for the address.

### Named Rules
**The Press Rule.** The system has one authored motion: a sticker pressing into its slot. It starts at scale 1.35 and -14deg and settles flat over 420ms on `--snap` (`cubic-bezier(0.16, 1, 0.3, 1)`, an exponential ease-out). On Home it runs once on load in buy order (3.5ms apart, capped at 1.4s); on the result page it follows "Play the minute" (one launch second every 140ms), pressing each regular's sticker as their first buy arrives. Everything else is a state change: colour on `--ease` (`cubic-bezier(0.2, 0.7, 0.2, 1)`) in 140ms, small tilts in 160 to 180ms. Under reduced motion the press and the skeleton pulse are off.

**The Ink Focus Rule.** Keyboard focus is a 3px ink ring at 3px offset on every paper ground; on the navy cover (masthead and footer) the ring is yellow; inside the funding graph a focused hub takes a dashed 3px ink ring. Focus is never foil, so magenta keeps its one meaning.

## Do's and Don'ts

### Do:
- **Do** open each surface on a full-bleed printed cyan band (`field`) closed by a 2px ink rule, with only ink on it.
- **Do** draw every regular as a yellow sticker with an ink edge, and every new face as a dashed or hollow blue outline on the tint.
- **Do** put the "Pattern confirmed" foil pill (magenta, white lettering, -3deg) wherever a confirmed group is named, including the map's chips and point rings.
- **Do** set headlines, buttons, tabs and big numbers in Big Shoulders 900 or 800 uppercase, and every sentence in Atkinson at 15px or more (17px for body).
- **Do** give every sticker a 2px ink outline (3px at hero size) and 10px corners, and every page 6px corners.
- **Do** draw keyboard focus as a 3px ink ring at 3px offset, yellow on the navy cover.
- **Do** keep every touch target at 44px or more, and let dense fine-pointer controls grow to 44px under `pointer: coarse`.
- **Do** carry "Past patterns, not a prediction or a recommendation." and "Data provided by CoinGecko" on every view of the data.

### Don't:
- **Don't** use yellow for anything in the data that is not regulars, and don't draw yellow on a light ground without an ink edge (1.44:1 on white, 1.91:1 on cyan).
- **Don't** use foil for "this token", a playhead, a scrubber, the token's creator, a focus ring or any data state other than a confirmed group.
- **Don't** put `text-2`, `text-3`, white or yellow text on the cyan field; only ink (6.4:1) sits there.
- **Don't** add shadows, glows, blurs or gradients; depth is overlap and small tilts, and a new component's tilt goes flat under reduced motion.
- **Don't** add a second authored animation; stickers pressing into slots is the only one.
- **Don't** move the map off the navy cover, or use its eight slot colours outside the map and its key.
- **Don't** return to the dark trading dashboard with a neon accent.

### Known gaps (not rules)
- `web/PRODUCT.md` is an inferred 9 Dec draft for the earlier dark direction; there is no product brief for the album.
- The Groups index stays a sortable 136-row table rather than album pages.
- The map's eight group colours were kept from the earlier palette (validated on `#0e1116`); on the navy canvas the weakest slot (`map-slot-2`) measures 3.22:1.
- Home's album page and the static tilts inside the artwork (each got sticker, the key swatch, the marker notes) stay tilted under reduced motion.
- Carried by the build but not part of the system: stale comments naming Space Grotesk, Inter or a dark ground in the groups, methods and map styles, `MapView.tsx` and `shareImage.ts` (whose faces are read from the site's custom properties at runtime), and the launch badge's "amber pill" comment in `globals.css`.
