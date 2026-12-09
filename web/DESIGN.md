---
name: Cutouts
description: An observatory's paper record of who bought a Solana token's first minute, and where those wallets have shown up before.
colors:
  record: "#c2301c"
  record-deep: "#9b2414"
  record-wash: "rgba(194, 48, 28, 0.08)"
  channel: "#24518f"
  channel-wash: "rgba(36, 81, 143, 0.08)"
  paper: "#eef1ec"
  paper-sheet: "#f8f9f6"
  paper-band: "#e4e9e3"
  atlas: "#f3f5f1"
  field: "#fdfdfb"
  rule: "#cfd8d0"
  rule-strong: "#9fb0a4"
  ink: "#1b1f1d"
  ink-2: "#47504b"
  ink-3: "#5c6660"
  graphite: "#7f8881"
  atlas-slot-2: "#c87a14"
  atlas-slot-3: "#1e6b4c"
  atlas-slot-4: "#c0608f"
  atlas-slot-5: "#6f6200"
  atlas-slot-6: "#3a95a8"
  atlas-slot-7: "#3b2f86"
  atlas-slot-8: "#8f5a46"
  atlas-none: "#b9c1ba"
  atlas-in-core: "#8e978f"
typography:
  display:
    fontFamily: "Barlow Semi Condensed, Barlow, system-ui, sans-serif"
    fontSize: "clamp(46px, 5vw, 80px)"
    fontWeight: 600
    lineHeight: 0.96
    letterSpacing: "-0.022em"
  headline:
    fontFamily: "Barlow Semi Condensed, Barlow, system-ui, sans-serif"
    fontSize: "clamp(44px, 4.6vw, 68px)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Barlow Semi Condensed, Barlow, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  title-sm:
    fontFamily: "Barlow Semi Condensed, Barlow, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.15
  label:
    fontFamily: "Barlow Semi Condensed, Barlow, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.14em"
  label-section:
    fontFamily: "Barlow Semi Condensed, Barlow, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    letterSpacing: "0.14em"
  table-head:
    fontFamily: "Barlow Semi Condensed, Barlow, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.06em"
  stamp:
    fontFamily: "Barlow Semi Condensed, Barlow, system-ui, sans-serif"
    fontSize: "11.5px"
    fontWeight: 700
    letterSpacing: "0.1em"
  lede:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  body-report:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.65
  caption:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.45
  nav:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
  figure:
    fontFamily: "Martian Mono, ui-monospace, Cascadia Mono, monospace"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  figure-table:
    fontFamily: "Martian Mono, ui-monospace, Cascadia Mono, monospace"
    fontSize: "12.5px"
    fontWeight: 400
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
rounded:
  none: "0px"
  inner: "1px"
  instrument: "2px"
  dot: "50%"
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
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-sheet}"
    rounded: "{rounded.instrument}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.record-deep}"
    textColor: "{colors.paper-sheet}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.instrument}"
    padding: "6px 14px"
    height: "40px"
  button-toggle-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-sheet}"
    rounded: "{rounded.instrument}"
  input-field:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.instrument}"
    padding: "10px 12px"
    height: "48px"
  sheet:
    backgroundColor: "{colors.paper-sheet}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.none}"
    padding: "24px 24px 16px"
  popover:
    backgroundColor: "{colors.paper-sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "8px 10px"
  stamp-confirmed:
    textColor: "{colors.record}"
    typography: "{typography.stamp}"
    rounded: "{rounded.instrument}"
    padding: "0 7px"
  nav-link:
    textColor: "{colors.ink-2}"
    typography: "{typography.nav}"
    padding: "0 12px"
    height: "56px"
  nav-link-current:
    textColor: "{colors.ink}"
  table-head:
    textColor: "{colors.ink-3}"
    typography: "{typography.table-head}"
    padding: "6px 10px"
---

# Design System: Cutouts

## Overview

**Creative North Star: "The Observatory Record"**

Cutouts is set as a seismological observatory's paper record. The ground is pale chart paper ruled in faint green-grey; text and traces are carbon ink; two pens write on it, recording red and channel blue. A launch is an event, its first minute is a trace, and every first-minute buy is a needle stroke on that trace. The check card reads like a station report, a core's profile like a zone sheet, the map like an atlas with its key, and the methods page like the observatory's report. Figures are typed like a bulletin, in tabular mono columns that never move.

Density follows the instrument. The map and its key are a working panel (14px base, a 360px key column, a 400px record slip laid over the map). The landing and the check card are a report (15px base, wide sheets, ruled sections). The doc pages are reading pages (17px, a 760px column, a contents rail on wide screens). Motion appears only where a pen draws. Everything else is still paper.

The direction refused two looks, and the build stays clear of both: the near-black crypto dashboard with one neon accent, and the block-explorer table. The paper ground is the risk the direction took knowingly for a crypto audience. Seismology shapes the form and never the words: the screen says launch, first minute, regulars, core, family and map, never the observatory's vocabulary.

**The Fact Registry Rule.** Every number shown comes from the fact registry (`lib/facts.json`) or the built data files, and `npm run verify` checks it. Design never introduces a number: no sample figures, no decorative counts, no typed thresholds in copy. A chart's reference line or a legend value reads its number from `lib/rules.ts` or the data, not from the stylesheet or the markup.

**The Observed-Words Rule.** Wording describes what was observed. Never "operator", "scam", "wash trading", "safe", "unsafe", "avoid", "fake", "hired" or "bought crowds"; never "buy" as advice, and never that a crowd or token "was bought". "First-minute buy" describing an on-chain purchase is allowed.

**The Form-Not-Words Rule.** Seismology shapes the form, never the words on screen. The sheet, the needle, the pen draw, the stamp and the atlas are visual devices. Their names stay in code and comments. On screen, the landing's sheet is labelled "Sheet of first minutes" with the role "launch sheet", and the atlas is headed "The map" (on its page, /map/, and in the landing's band that opens it). Accessible names count as words on screen.

**The Attribution Rule.** Every view that shows CoinGecko's data carries "Data provided by CoinGecko" linked to CoinGecko, and "Past patterns, not a prediction or a recommendation." The build places them in the masthead (attribution, right), under the check (disclaimer), in the colophon, on the map sheet's corner, in the card foot, in every doc and core page footer, and on the share image. A new view adds both before it ships.

**Key Characteristics:**
- Pale green-grey chart paper (`paper`), with sheets laid on it (`paper-sheet`) and banded fills (`paper-band`).
- Two pens only: recording red for regulars, confirmed cores and the record's marks; channel blue for core 1 and links.
- Sheets with cut edges: square corners, a 1px edge, a 3px ink head rule, one long low shadow.
- Condensed caps for record labels, Barlow for words, Martian Mono with tabular numerals for every figure.
- One mark for a buy: the needle stroke, on one shared log scale.
- Pen-draw motion only where a trace is drawn, behind `prefers-reduced-motion`.

## Colors

A paper-and-ink palette with two pens: near-neutral green-greys carry everything, one red and one blue carry meaning, and the map's categorical inks stay on the map. Every text ink meets 4.5:1 on every paper ground (paper, sheet, band, atlas, field); each ratio below names its ground, and recording red has the thinnest margin.

### Primary
- **Recording Red** (`record`): the pen for regulars and confirmed cores. Regulars' needle strokes, the one wallet's mark and thread, the helicorder's zero line and 10-second time ticks, the "launch pattern confirmed" stamp, the confirmed cores' halo and framed labels on the map, the replay playhead and clock, the current page's underline in the masthead, the focus ring, the text caret and the selection tint (18%). Contrast 4.9:1 on the page paper, 5.3:1 on a sheet and 4.57:1 on `paper-band`: above 4.5:1 everywhere, but not 5:1 on the page itself.
- **Record Deep** (`record-deep`): the hover state of the ink buttons and of plain links, error text, and the merged-core line. It is never a second accent.
- **Record Wash** (`record-wash`): the fill under a selected row or focused key entry, under the helicorder's active row, behind an error message, and the highlighter under a `dfn` in the report.

### Secondary
- **Channel Blue** (`channel`): the second pen. It marks core 1, the comparison channel: core 1's bars in the buy-size chart, the "first minute against core 1 launches" block and its square key, core 1's reference figures in the launch tests, and atlas slot 1. It is also the link colour and the dotted underline of evidence links. 7.0:1 on the page paper, 7.5:1 on a sheet.
- **Channel Wash** (`channel-wash`): the fill of an informational notice in the check.

### Tertiary
- **Atlas inks** (`atlas-slot-2` to `atlas-slot-8`, with slot 1 = `channel`): the eight categorical slots for the map's colour modes (core, family, sub-core, hub group). The largest groups take the slots in rank order, families take slot k for family k, and groups past the slots get muted golden-angle tones (HSL saturation 0.3, lightness 0.46). Every slot measures 3.06:1 or more on the atlas sheet. `lib/colors.ts` holds the normative values and the colour-vision checks; the activity mode's own key lives in `lib/activity.ts`.
- **No Group** (`atlas-none`) and **In a Core, No Sub-group** (`atlas-in-core`): the two greys for points outside any group, kept apart so "in a core, no sub-core" never reads as "no core".

### Neutral
- **Chart Paper** (`paper`): the page ground, the theme colour, the fill of notes and of the card foot.
- **Sheet** (`paper-sheet`): a sheet laid on the desk: cards, the check, panels, popovers, the masthead (at 94% with a 6px blur), the text on ink buttons.
- **Band** (`paper-band`): banded and hovered rows, skeletons, the colophon's ground, inline code.
- **Atlas Sheet** (`atlas`): the map's ground and the needle strips' ground.
- **Field White** (`field`): the fill of text inputs and selects, a shade whiter than the sheet so a field reads as a place to write.
- **Ruling** (`rule`): hairlines between rows, chart gridlines, the helicorder's ruling.
- **Sheet Edge** (`rule-strong`): sheet edges, control borders, the double rule. 2.0:1 on the page paper and 2.2:1 on a sheet, so it is an edge colour, never text.
- **Carbon Ink** (`ink`): text, traces, ink buttons, head rules. 14.6:1 on the page paper, 15.8:1 on a sheet.
- **Ink 2** (`ink-2`): secondary text, ledes, prose on doc pages. 7.3:1 on the page paper, 7.9:1 on a sheet.
- **Ink 3** (`ink-3`): labels, field names, captions, axis ticks. 5.2:1 on the page paper, 5.6:1 on a sheet and 4.8:1 on `paper-band`, so it is the lightest ink allowed for text.
- **Graphite** (`graphite`): the needle strokes of other wallets on the check card's strips and the share image. 3.3:1 on the strips' `atlas` ground and 3.5:1 on the share image's sheet: mark contrast, not text contrast. It differs from recording red in lightness (1.5:1) as well as hue, and by stroke weight (1.3 against 1.5).

### Named Rules
**The Two Pens Rule.** Recording red marks regulars and confirmed cores; channel blue marks core 1. No third accent exists. Red also carries the record's own marks and keyboard attention (focus ring, caret, current page), and blue also carries links. Neither pen is used for decoration, a background block or an icon tint.

**The Categorical-Only Rule.** Inks beyond the two pens appear only where categorical data needs them: the map's colour modes and their key. Recording red is kept out of the slots because it marks the confirmed cores on top of any mode.

**The Ink-Weight Rule.** Grades of confidence and status are steps of ink weight and line style, never traffic-light colours: a high mark is an ink outline, medium a grey outline, low a dashed outline, "not checked" dotted.

## Typography

**Display Font:** Barlow Semi Condensed (with Barlow, system-ui), weights 500, 600 and 700
**Body Font:** Barlow (with system-ui), weights 400, 500, 600 and 700
**Label/Mono Font:** Martian Mono (with ui-monospace, Cascadia Mono), loaded with its width axis

**Character:** An instrument-panel grotesk for words and controls, its semi-condensed cut for record headings and caps labels, and a bulletin mono for every figure. All three are self-hosted by `next/font` and exposed as `--font-sans`, `--font-display` and `--font-mono`.

### Hierarchy
- **Display** (600, `clamp(46px, 5vw, 80px)`, 0.96, -0.022em, balanced wrap): the landing headline only, "The first-minute crowd is the same crowd."
- **Headline** (600, `clamp(44px, 4.6vw, 68px)`, 1, -0.02em): doc-page titles. Core and download pages set their title at `clamp(40px, 5vw, 64px)` and the landing's map band at `clamp(36px, 3.4vw, 52px)`, both in this face and weight; the map page's own heading sits at the top of its key column at 32px.
- **Title** (600, 30px, 1.1, -0.01em): doc-page section heads and the record slip's core name. The check card's token name is 34px/1.05 (28px on phones). Doc section heads drop to 25px on phones.
- **Title small** (600, 24px, 1.15): the check's heading and the names in "Three records to start from".
- **Label** (Semi Condensed 600, 12px, 0.14em, uppercase, `ink-3`): field labels, control-group labels in the map key, the snapshot record's head. Variants at 12.5px and 13px head the report's sub-blocks and the core sheets.
- **Section label** (Semi Condensed 600, 14px, 0.14em, uppercase, `ink`): the heads of the card's ruled sections and the landing's record heads, which sit under a 1.5px ink rule.
- **Table head** (Semi Condensed 600, 12px, 0.06em, uppercase, `ink-3`): column heads over a 1.5px ink rule.
- **Stamp** (Semi Condensed 700, 11.5px, 0.1em, uppercase, `record`): the confirmed label. The core-profile header sets it at 13px, 0.12em.
- **Lede** (400, 19px, 1.5, `ink-2`, at most 44 to 62ch): the hero subline and doc ledes; 17px on phones. Core pages use 18px/1.5. The check card's summary is 18px/1.5 in `ink`.
- **Body** (400, 15px, 1.45): the base. The map app sets 14px. Card prose is 15px/1.55 at most 78ch.
- **Body report** (400, 17px, 1.65, `ink-2`): doc-page prose in a 760px column; 16px on phones.
- **Caption** (400, 13px): status lines, sources, card-foot notes, stat field names.
- **Nav** (500, 15px): masthead links; 14px on phones.
- **Figure** (Martian Mono 400, 22px, 1.3, -0.02em, tabular): headline figures in the card and core sheets (21px in the record slip, 19px on phones).
- **Figure table** (Martian Mono 400, 12.5px, -0.01em, tabular): numbers in ruled tables and the key's counts (12 to 13.5px by table).

### Named Rules
**The Tabular Figures Rule.** Every figure is set in Martian Mono with tabular numerals, right-aligned in its column, so columns never move as values change. Words around a figure ("of 395", "tokens") drop back to Barlow in `ink-3`. Addresses are mono too, at 12 to 13.5px.

**The Record Label Rule.** Condensed caps name the thing that follows them: a ruled section, a field, a control group, a table column, a stamp. Each sits on or directly under its rule and is that block's heading. A small caps line stacked above a larger heading (an eyebrow) is not a record label and is not used.

## Layout

The page is a 12-column grid inside a 1360px measure (`--max`) with 32px gutters (`s-6`) and 32px side padding, 16px on phones. The landing splits 5 and 7: the headline and the check on the left, the helicorder sheet on the right; the records list and the buy-size chart repeat the split below; the closing map band sets title 5 and lede 7, with an ink "Open the map" button under the lede. The colophon runs 3, 6 and 3. Below 1100px every split collapses to one column.

Vertical rhythm comes from the spacing scale (4, 8, 12, 16, 24, 32, 48, 72, 112px). Bands open with 72px (`s-8`) above the hero and 48px between record bands; sheets pad at 24px (`s-5`) and drop to 16px on phones.

The map has its own page (/map/): the masthead, then a full-window working panel (100dvh less the 56px masthead), a 360px key column beside the atlas. The key opens with the page's heading ("The map"), what the map shows and the dataset line; its foot carries the disclaimer. The record slip (400px) is laid over the atlas 12px in from the top, right and bottom. At 760px and below the page scrolls: the atlas takes 62vh, the key follows under it, and the slip spans the width with 8px margins. Older links that carried a map view in the landing's hash (/#c=3) open the same view on /map/.

Doc pages read in a 760px column. The methods report adds a 260px sticky contents rail beside a 70ch column at 1180px and wider. Core and download pages use a 1120px column; the cores index widens to 1360px.

Breakpoints in use: 1180px (methods rail), 1100px (landing splits collapse), 860px (record strip to two columns), 760px (masthead wraps, map stacks), 640px (helicorder labels enlarge, core pages tighten), 560px (card sections tighten, stats stack), 480px (record strip to one column), plus a 380px container query that stacks the check's input row. Under `pointer: coarse`, controls are at least 40px tall and the phone masthead links 44px.

## Elevation & Depth

Depth is paper laid on a desk. Surfaces step in tone (paper, then sheet, then field) and a sheet sits on the paper with one long, low, soft shadow and a 1px rule under its edge. Popovers sit higher with a shorter, darker shadow and an ink head; the record slip over the map casts the deepest shadow. Buttons, chips and inputs have no shadow; the address input carries only a faint inset (`inset 0 1px 2px rgba(27, 31, 29, 0.06)`) to read as a recess.

### Shadow Vocabulary
- **Sheet** (`box-shadow: 0 1px 0 var(--rule), 0 22px 44px -30px rgba(27, 31, 29, 0.32)`, token `--shadow-sheet`): the check, the station report card, the helicorder, the example preview, the share preview, core and download sheets.
- **Popover** (`box-shadow: 0 14px 30px -14px rgba(27, 31, 29, 0.35)`): the map tooltip and the chart tip; the search results list uses `0 14px 30px -12px rgba(27, 31, 29, 0.3)`.
- **Record slip** (`box-shadow: 0 24px 48px -24px rgba(27, 31, 29, 0.4)`): the core and token details laid over the atlas.

### Named Rules
**The Sheet Rule.** A sheet is `paper-sheet` with a 1px `rule-strong` edge, square corners, a 3px `ink` head rule and the sheet shadow. The check, the station report card, the helicorder, the example preview, the record slip, the loading skeleton and the share image's panels all follow it. The report sheets on core and download pages keep the edge and shadow without the ink head. Popovers keep the ink head at 2px.

**The Flat-Controls Rule.** Controls never lift. State shows as a change of border, fill or ink in 140ms on `--ease-pen`; the only movement is the ink submit button pressing down 1px.

## Shapes

The form language is cut paper and ruled lines. Sheets, popovers, tables and the map have square corners. Controls, chips, stamps, confidence marks and inline code take a 2px instrument radius (`--radius-instrument`); segmented buttons inside their track take 1px. Dots and swatches in keys are round; the chart legend's swatches are square, and so are the tops of the chart's bars.

Lines carry the structure and each weight has a job:
- **1px `rule`**: hairlines between rows, list items, stat cells and table rows; cell dividers in the record strip.
- **1px `rule-strong`**: sheet edges, control borders, the masthead's foot.
- **1.5px `ink`**: the head of a ruled list or section (the core list, the landing's record heads, the contents, the facts list, the record strip) and the underline of table heads.
- **3px `ink`**: the head rule of a sheet; 2px on popovers.
- **3px double `rule-strong`**: a closing rule: the colophon, the doc foot, and the foot of a core page's header.
- **1px `record` at 45%, inset all round**: the outline of a selected row or key entry, over the `record-wash` fill (`box-shadow: inset 0 0 0 1px rgba(194, 48, 28, 0.45)`).
- **Dashed and dotted**: low confidence and "not checked" marks, dimmed chips, the random-token button at rest, the creator's-sell line and the chart's $1 reference line on the plots.

## Components

### Buttons
Ink on paper: the main action is a block of carbon ink; everything else is an outline on the sheet.
- **Shape:** squared, with the 2px instrument radius.
- **Primary (ink):** `ink` fill, `paper-sheet` text, 600 weight. The check's "Look up" is 48px tall with 22px side padding at 16px; the core page's "Open core on the map" pads 10px 16px 9px; the replay and "Check this token" buttons are 40 and 32px (44px on phones).
- **Hover / Focus:** the fill turns `record-deep`; focus is a 2px `record` outline at 2px offset. Disabled drops to 0.5 to 0.7 opacity with a progress cursor while loading.
- **Outline:** transparent with a 1px `rule-strong` border and `ink` text, 40px tall (retry, copy, example chips, the map's Fit button); hover takes an `ink` border and a sheet fill.
- **Toggle (on):** an `ink` fill with `paper-sheet` text marks the chosen segment, sort, filter chip or row action.
- **Random pick:** a dashed `ink-3` outline with a 7px red dot before the label; on hover the border goes solid `ink`.

### Chips
- **Example chips:** `paper` fill, 1px `rule-strong`, a name at 600 plus a tag in `ink-3`. Pressed: `ink` border, sheet fill and a 2px `record` underline inside the chip's foot.
- **Link chips** in the card head: 1px `rule-strong` border, `ink` text; hover turns the border `ink` and the text `record-deep`. Dimmed chips are dashed with `ink-3` text.
- **Tags** in tables: 12px `ink-2` text in a 1px `rule-strong` frame.

### Stamp (launch pattern confirmed)
An outlined stamp in recording red: Semi Condensed 700 caps at 0.1em with a 1.5px `record` border and no fill. It marks a confirmed core on the record slip, in the core list (a small 9.5px mark), in the cores index, on the core profile header (13px) and in its figures (15px). It stays an outline, red caps and a red border on the sheet, and never becomes a solid red block.

### Confidence marks
46px wide minimum, 11.5px 600 text, 2px radius, transparent fill. High: `ink` text and border. Medium: `ink-2` text, `rule-strong` border. Low: `ink-3` text, dashed `ink-3` border.

### Cards / Containers: the station report
- **Corner Style:** square.
- **Background:** `paper-sheet`; the foot is `paper` and holds the source notes and the attribution.
- **Shadow Strategy:** the sheet shadow (see Elevation & Depth).
- **Border:** 1px `rule-strong` with a 3px `ink` head.
- **Internal Padding:** 24px sides (16px on phones); sections are separated by 1px `rule` hairlines, each headed by a section label and a source note set right in `ink-3`.
- **Order:** the head (name, address, chips), the snapshot record strip, the core 1 comparison, the summary, the first minute second by second, the figures, the buyer list, and then the rest.
- **Summary:** 18px `ink` prose with one red needle stroke in the left margin (2px by 19px, level with the first line), drawn as on the sheet.
- **Core 1 block:** headed in `channel` caps after a 9px `channel` square, the comparison channel's key.
- **Stats:** figures under 1px `rule-strong` top rules, a caption name above, a sub-line below; four across on a wide card, two by two on a narrow one.
- **Notes:** `paper` fill with a 1px `rule` edge, 14px `ink-2`.

### Inputs / Fields
- **Style:** `field` fill, 1px `rule-strong`, 2px radius, a faint inset. The token address input is 48px tall and set in Martian Mono 13.5px; the map's search and filter fields use Barlow 14px.
- **Focus:** the border turns `ink` and a 2px `record` outline appears at 1 to 2px offset. Hover takes an `ink-3` border.
- **Error:** an invalid field takes a `record` border; the message below is `record-deep` 14px. A failed check shows a message panel with a `record` border on `record-wash`.
- **Caret:** `record`.

### Navigation
- **Masthead:** sticky, 56px tall, `paper-sheet` at 94% with a 6px backdrop blur and a 1px `rule-strong` foot. The mark and the name (Semi Condensed 700, 18px, 0.14em caps) on the left; page links in Barlow 500 15px `ink-2`; "Data provided by CoinGecko" pushed right in 13px `ink-3`.
- **States:** hover turns the link `ink` with a 2px `rule-strong` underline; the current page is `ink` with a 2px `record` underline that sits on the masthead's foot.
- **Mobile:** at 760px the links move to a second row across the full width, 44px tall at 14px, under a 1px `rule` line.
- **Colophon:** `paper-band` ground under a 3px double rule; the name in caps, the disclaimer and the wording note, the page list, and the attribution with "first minutes read from the Solana chain".

### Ruled tables
Column heads in table-head caps over a 1.5px `ink` rule; rows separated by 1px `rule`; names left in Barlow, figures right in tabular mono; hovered rows take `paper-band`. Wide tables scroll inside their sheet. Every chart offers its numbers as one of these tables behind a `details` toggle.

### Evidence links
A figure that links to its transaction, pool or group keeps its ink colour and takes a dotted `channel` underline (1.5px, 3px offset); on hover the underline goes solid and the figure turns `channel`. The evidence sits on the number itself.

### Icons and the mark
- **Icons** (`components/Icon.tsx`): flag, external, close, check, cross, up, down and download, drawn on a 16-unit grid with a 1.5 stroke, square caps and mitre joins, in `currentColor`, sized 0.95em. The replay's play and pause marks are drawn the same way inline. A raised flag in the snapshot record strip (stale volume, borrowed name) is the set's flag in ink at 0.8em before the value.
- **The mark:** four needle strokes on a base line, the third in recording red (a regular's buy on the trace), 26 by 19px beside the name. The share image redraws it at 1.5x.

### Helicorder sheet (signature)
The landing's first viewport: one ruled row per launch in which the regular seen on the most read launches bought, each row that launch's first 60 seconds. It sits on a sheet (Sheet Rule) and is drawn in SVG, 760 units wide with an 8.2-unit row pitch.
- **Ruling:** vertical rules every 5 seconds (0.8 stroke at 10-second marks, 0.4 between); red time ticks every 10 seconds at the head and foot; a red zero line at 0 s; mono axis figures in `ink-2`; month names in Semi Condensed caps in the left margin with a short `ink-3` bracket rule.
- **Inks:** each row's pen baseline in `ink` at 0.35 stroke and 0.4 opacity; other buyers' strokes in `ink` at 0.7 and 0.5 opacity; other regulars in `record` at 0.75 and 0.62 opacity.
- **Interaction:** the whole sheet is one control. Pointer, tap or arrow keys pick a row (`record-wash` fill with a faint red edge); the readout below names the launch and offers "Check this token"; Enter checks it.
- **Motion:** rows sweep in from the left like a drum turning (900ms, `--ease-pen`, 22ms stagger after 150ms); then the thread draws down the sheet (1400ms from 1500ms) and the marks fade in (240ms, staggered).
- **Phones:** the sheet scales to about half size, so its labels are set twice as large in drawing units and alternate axis labels hide.
- **Accessible name:** "Sheet of first minutes", followed by its figures from the fact registry; role "launch sheet".

**The One Wallet Rule.** On the helicorder, one wallet gets the only filled marks: a red dot (radius 2.4, ringed in `paper-sheet`) on each row's baseline at its first buy, joined row to row by a red thread (0.7 stroke, 0.9 opacity), so its launches read as one path down the sheet. The key names it first ("the one wallet, row to row"). Wherever the sheet is redrawn, the mark, the thread and the step-down of the other inks under it stay.

**The Needle Rule.** A buy is a needle stroke from the pen's baseline. Its height is the buy in USD on one log scale, from $0.0001 or less (a stub, 12% of the swing) to $1,000 or more (the full swing), and the strokes alternate up and down in time order like a pen trace. `components/observatory/needle.ts` is the only scale, and the helicorder, the check card's strips and the share image all draw from it.

### Needle strips and the replay
The check card's "first minute, second by second": one 112px strip per launch on the `atlas` ground with a 1px `rule` edge, the token above and a typical core 1 launch below on the same 0 to 60 s axis. Other wallets are drawn in `graphite` (1.3 stroke), regulars of confirmed cores in `record` (1.5 stroke), and buys of unknown size are dotted. The creator's first sell is a dashed 1.5px `ink` line. The replay draws the minute in about 8 seconds behind a red playhead, with a red mono clock, an ink play button and a range slider in the accent.

### Buy-size chart
Grouped, square-topped columns of shares per half-decade USD bin on a log axis: the confirmed cores pooled in `record` against core 1 in `channel`, with a square key and direct labels at the peaks. Gridlines are `rule`, the base `ink`, the $1 badge cut-off a dashed `ink` line. Arrow keys step through bins; the tip is a popover with a 2px ink head.

### Atlas, its key and the record slip
- **Atlas:** points on the `atlas` sheet, coloured by mode from the categorical slots; confirmed cores carry a recording-red halo disc under each point and framed labels; group labels are ink on paper slips at 90% opacity; the selected token is ringed in ink.
- **Key:** the 360px column on `paper-sheet`: the dataset note, search, segmented age and colour-mode controls (ink fill on), round swatches with mono counts, and the confirmed cores' entry in `record-deep`. The core list below is a ruled bulletin under a 1.5px ink head, with a share bar per row (14% ink fill closed by a 1.5px ink edge).
- **Record slip:** a sheet laid over the map (Sheet Rule, the deepest shadow) with the core name at 30px, a sticky close button, figures in mono and launch tests on a `paper` inset with core 1's reference figures in `channel`.
- **Selection:** a selected core-list row and a focused key entry take the `record-wash` fill and a full 1px recording-red outline at 45% inside their edge, never a stripe on one side.
- **Open ceiling (finish review, not rules):** zone labels set in the margin of the atlas, as on a printed seismicity atlas, rather than only on slips over the points.

### Core profiles and downloads
Report sheets in a 1120px column: a headline with the confirmed stamp beside it, a lede, an ink action and plain links, closed by a 3px double rule; then sheets of figures in auto-filling 220px cells with mono values and short definitions in `ink-3`; a footer with the caveat, the disclaimer and the attribution. Download files are ink buttons with the download icon and a mono file name.
- **Open ceiling (finish review, not rules):** the traces of a core's read launches drawn on its profile page, so a zone sheet shows its events and not only its figures.

### Share image
1200 by 675 on canvas, drawn from the same tokens: `paper` ground, a sheet with an ink head, the wordmark, the token's figures in Martian Mono, and its first minute on the needle scale in graphite and recording red, with the attribution. Names arrive already masked.

## Do's and Don'ts

### Do:
- **Do** take every number from `lib/facts.json` or the built data files, so `npm run verify` checks it.
- **Do** keep "Past patterns, not a prediction or a recommendation." and "Data provided by CoinGecko" (linked) on every view that shows its data.
- **Do** describe what was observed, in the product's own words: launch, first minute, regulars, core, family, map.
- **Do** use the two pens by meaning: recording red for regulars, confirmed cores and the record's marks; channel blue for core 1 and links.
- **Do** keep the one wallet's red mark and thread on the helicorder, with the other inks stepped down beneath it.
- **Do** draw every buy as a needle stroke on the scale in `components/observatory/needle.ts`.
- **Do** build containers as sheets: `paper-sheet`, a 1px `rule-strong` edge, a 3px `ink` head, `--shadow-sheet`, square corners.
- **Do** set every figure in Martian Mono with tabular numerals, right-aligned in ruled columns.
- **Do** head ruled sections with condensed caps (0.14em) under a 1.5px ink rule.
- **Do** draw icons from `components/Icon.tsx`: 16-unit grid, 1.5 stroke, `currentColor`.
- **Do** show focus as a 2px `record` outline and keep touch targets at 40px or more under `pointer: coarse`.
- **Do** put motion only where a pen draws a trace, behind `prefers-reduced-motion: no-preference`.

### Don't:
- **Don't** introduce a number in design: no sample figures, typed thresholds or decorative counts.
- **Don't** use "operator", "scam", "wash trading", "safe", "unsafe", "avoid", "fake", "hired" or "bought crowds", and never "buy" as advice.
- **Don't** put seismology on screen in words: no "helicorder", "seismic", "tremor", "epicentre" or "station" in copy, labels, alt text or accessible names.
- **Don't** add a third accent, or use the atlas inks anywhere but categorical data on the map and its key.
- **Don't** put a coloured stripe down the side of a card, row, callout, panel or key entry. Selection is a wash with a full 1px outline. The summary's needle stroke (2px by one line, level with the first line) is the record's mark, not a stripe, and 1px `rule` dividers between ruled cells are ruling.
- **Don't** set an eyebrow: no small caps line above a larger heading. Condensed caps are the heading of their own ruled block.
- **Don't** use Unicode glyphs as icons (arrows, check marks, crosses, flags, triangles, dots); use `components/Icon.tsx`.
- **Don't** grade confidence or status with traffic-light colours; step the ink weight and line style.
- **Don't** use `graphite` or `rule-strong` for text; they fall below 4.5:1 on every paper ground.
- **Don't** round sheets, or lift controls with shadows.
- **Don't** return to the near-black dashboard with a neon accent, or to the bare block-explorer table.
