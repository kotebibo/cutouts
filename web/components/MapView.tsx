"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import DeckGL from "@deck.gl/react";
import { OrthographicView, type OrthographicViewState, type PickingInfo } from "@deck.gl/core";
import { PathLayer, ScatterplotLayer, TextLayer } from "@deck.gl/layers";
import { DataFilterExtension } from "@deck.gl/extensions";
import type { Dataset, GroupRow } from "@/lib/data";
import { hex, LARGEST_GROUP_LIT, type ColorMode, type Coloring } from "@/lib/colors";
import type { ViewCounts } from "@/lib/age";
import { shortAddr } from "@/lib/format";
import { groupName, mergedInto } from "@/lib/groups";
import { activityText } from "@/lib/tokens";
import { activityTitle } from "@/lib/activity";
import { BADGE_LABEL, familyOf } from "@/lib/launch";
import { LABEL_PART_SHARE, padHull, type GroupShape, type HullPart } from "./map/hulls";
import { POINT_MAX_PX, POINT_MIN_PX, POINT_RADIUS } from "./map/view";

/** Group label; in family mode it also names the group's family (the second identity cue next to the colour). */
function coreLabel(d: GroupRow, mode: ColorMode) {
  const f = mode === "family" ? familyOf(d) : null;
  return (f ? `${groupName(d, "core")} · family ${f.id}` : groupName(d, "core")).toUpperCase();
}

export type MapViewState = OrthographicViewState & { nonce?: number };

type Props = {
  ds: Dataset;
  stringsVersion: number;
  coloring: Coloring;
  mode: ColorMode;
  showUnlinked: boolean;
  /** age filter: 1 = in the 30-day view; null = all ages */
  ageKeep: Uint8Array | null;
  view: ViewCounts;
  highlight: number[] | null;
  highlightGroup: GroupRow | null;
  selectedToken: number | null;
  /** groups with the "Pattern confirmed" badge: a thin foil outline around their tokens and foil label chips */
  confirmed: Set<number>;
  /** the confirmed groups' outlined parts (components/map/hulls.ts) */
  shapes: Map<number, GroupShape>;
  /** the largest group, drawn dim when colouring by group; lit in slot 1 when it is the one highlighted */
  largestId: number | null;
  /** the key's "Pattern confirmed" is pressed: all nine confirmed groups are highlighted, every outline stays bright */
  focusConfirmed: boolean;
  /** each token's creation day after the earliest (components/map/time.ts); null without creation times */
  days: Float32Array | null;
  /** play control: tokens created up to this day are drawn; null = all */
  cut: number | null;
  /** the play control is running: the newest tokens fade and grow in */
  playing: boolean;
  initialViewState: MapViewState;
  fitZoom: number;
  width: number;
  onViewChange: (vs: { target: number[]; zoom: number }) => void;
  onPick: (index: number | null, screenX?: number, screenY?: number) => void;
  /** a group or sub-group label (or a confirmed group's outline) was clicked: select it and fly to it */
  onPickGroup?: (kind: "core" | "sub", id: number) => void;
};

type C4 = [number, number, number, number];
type LabelItem = { g: GroupRow; x: number; y: number; conf: boolean; sel: boolean };

const VIEW = new OrthographicView({ id: "ortho", flipY: false });
// three filter values per point: linked (0/1), in the 30-day age view (0/1), creation day after the earliest
const FILTER3 = new DataFilterExtension({ filterSize: 3 });
// The night pitch (app/globals.css tokens): the canvas is the cover navy. Group labels are navy chips a step lighter
// with on-cover lettering (13.3:1) and a 1px edge; a confirmed group's chips are foil with white lettering (5.1:1);
// the selected group's chip is white paper with ink lettering (or foil with a white die-cut edge when confirmed).
const COVER: C4 = [18, 22, 56, 255]; // --cover
const ON_COVER: C4 = [233, 236, 255, 255]; // --on-cover
const ON_COVER_2: C4 = [185, 192, 230, 255]; // --on-cover-2
const CHIP_BG: C4 = [30, 37, 86, 240];
const CHIP_EDGE: C4 = [84, 94, 150, 255];
const FOIL: C4 = [214, 0, 111, 255]; // --foil
const ON_FOIL: C4 = [255, 255, 255, 255]; // --on-foil
const PAPER: C4 = [255, 255, 255, 255]; // --panel
const INK: C4 = [18, 22, 56, 255]; // --text
// the confirmed groups' outline: a thin foil line (3.4:1 on the navy), fainter for the other groups while one is selected
const HULL: C4 = [214, 0, 111, 255];
const HULL_FAINT: C4 = [214, 0, 111, 90];
const HULL_W = 1.6; // px
const HULL_GAP = 4; // px between the outermost dots and the line
// point sizes: POINT_RADIUS layout units, clamped to POINT_MIN_PX..POINT_MAX_PX (components/map/view.ts, shared with
// the fly-to, which zooms until a group's dots stop touching)
const DIM = 0.22; // share of its own colour a point outside the highlighted group keeps (the rest is the ground)
/** Days over which a token fades and grows in while the play control runs. */
const FADE_SHARE = 0.035;
const ALL_DAYS = 1e6;

/** A font face of the site for map labels: next/font's family name, read from the root's custom property. */
const siteFont = (prop: string, fallback: string) =>
  (typeof window !== "undefined" && getComputedStyle(document.documentElement).getPropertyValue(prop).trim()) || fallback;
const labelFont = () => siteFont("--font-face-display", "'Big Shoulders', 'Arial Narrow', sans-serif");
const textFont = () => siteFont("--font-face-body", "system-ui, sans-serif");

/** Labels shown: the `base` largest at the fit zoom, 4x more per zoom level in, then thinOnScreen drops overlaps. */
function labelCount(zoom: number, fitZoom: number, total: number, base: number) {
  return Math.min(total, Math.round(base * Math.pow(4, Math.max(0, zoom - fitZoom))));
}

/**
 * Overlapping labels dropped on screen, in priority order: an item stays unless its box (layout x, y at its centre;
 * w, h in screen pixels), grown by `grow`, overlaps a box already kept, at scale s (screen pixels per layout unit).
 * This replaces deck.gl's CollisionFilterExtension, which in deck.gl 9.4.1 drew no label at all when the device pixel
 * ratio is not 1 (Retina screens, Windows at 125% or 150%): checked 15 Dec 2026 at ratios 1.25, 1.5 and 2.
 */
function thinOnScreen<T>(items: T[], box: (d: T) => { x: number; y: number; w: number; h: number }, s: number, grow: number): T[] {
  const kept: { x: number; y: number; w: number; h: number }[] = [];
  const out: T[] = [];
  for (const d of items) {
    const b = box(d);
    const k = { x: b.x * s, y: b.y * s, w: b.w * grow, h: b.h * grow };
    if (kept.some((o) => Math.abs(o.x - k.x) < (o.w + k.w) / 2 && Math.abs(o.y - k.y) < (o.h + k.h) / 2)) continue;
    kept.push(k);
    out.push(d);
  }
  return out;
}

/** Outline padding in layout units at zoom z: a few pixels past the outermost dot's edge. */
function hullPad(z: number) {
  const s = Math.pow(2, z);
  return (HULL_GAP + Math.min(POINT_MAX_PX, Math.max(POINT_MIN_PX, POINT_RADIUS * s))) / s;
}

export default function MapView(p: Props) {
  const { ds, coloring, showUnlinked, ageKeep, view, highlight, selectedToken, confirmed, shapes, days, cut, playing } = p;
  const [hover, setHover] = useState<{ i: number; x: number; y: number } | null>(null);
  const [zoomQ, setZoomQ] = useState(() => Math.round(Number(p.initialViewState.zoom ?? 0) * 2) / 2);

  // keep the label zoom step in sync when the view is set from outside (URL, search, legend): adjust state while
  // rendering when the prop changes, instead of in an effect (https://react.dev/learn/you-might-not-need-an-effect)
  const [viewSeen, setViewSeen] = useState(p.initialViewState);
  if (viewSeen !== p.initialViewState) {
    setViewSeen(p.initialViewState);
    setZoomQ(Math.round(Number(p.initialViewState.zoom ?? 0) * 2) / 2);
  }

  // The label layers (text and label backgrounds) link several WebGL programs: over a second on an
  // integrated GPU. The points are drawn first and the labels join once the display face has loaded (the label atlas is
  // drawn with it), so the map shows without waiting.
  const [labelsOn, setLabelsOn] = useState(false);
  const firstFrame = useRef(false);
  const onAfterRender = useCallback(() => {
    if (firstFrame.current) return;
    firstFrame.current = true;
    const face = typeof document !== "undefined" && document.fonts ? document.fonts.load(`800 14px ${labelFont()}`) : Promise.resolve();
    Promise.race([face, new Promise((r) => setTimeout(r, 1500))])
      .catch(() => undefined)
      .then(() => requestAnimationFrame(() => setLabelsOn(true)));
  }, []);

  const filterOf = useCallback(
    (i: number, out: Float32Array, k: number) => {
      out[3 * k] = ds.linked[i];
      out[3 * k + 1] = ds.recent ? ds.recent[i] : 1;
      out[3 * k + 2] = days ? days[i] : 0;
    },
    [ds, days],
  );

  const filterVals = useMemo(() => {
    const f = new Float32Array(ds.n * 3);
    for (let i = 0; i < ds.n; i++) filterOf(i, f, i);
    return f;
  }, [ds, filterOf]);

  const hlData = useMemo(() => {
    if (!highlight || !highlight.length) return null;
    const rows = highlight.filter((i) => (showUnlinked || ds.linked[i]) && (!ageKeep || ageKeep[i]));
    if (!rows.length) return null;
    const pos = new Float32Array(rows.length * 2);
    const col = new Uint8Array(rows.length * 4);
    const filt = new Float32Array(rows.length * 3);
    const lit = hex(LARGEST_GROUP_LIT);
    const lightUp = p.mode === "core" && p.largestId !== null && ds.core;
    rows.forEach((i, k) => {
      pos[2 * k] = ds.positions[2 * i];
      pos[2 * k + 1] = ds.positions[2 * i + 1];
      if (lightUp && ds.core![i] === p.largestId) col.set(lit, 4 * k);
      else col.set(coloring.colors.subarray(4 * i, 4 * i + 4), 4 * k);
      col[4 * k + 3] = 255;
      filterOf(i, filt, k);
    });
    return {
      length: rows.length,
      attributes: {
        getPosition: { value: pos, size: 2 },
        getFillColor: { value: col, size: 4, normalized: true },
        getFilterValue: { value: filt, size: 3 },
      },
    };
  }, [ds, highlight, coloring, showUnlinked, ageKeep, filterOf, p.mode, p.largestId]);

  // While a group is highlighted the other points are pulled toward the ground colour, and the highlighted points
  // are redrawn on top at full strength. (Lowering opacity alone left dense areas such as group 1 looking solid,
  // because overlapping translucent dots add up.)
  const fillColors = useMemo(() => {
    if (!hlData) return coloring.colors;
    const c = new Uint8Array(coloring.colors);
    for (let q = 0; q < c.length; q += 4) {
      c[q] = Math.round(COVER[0] + (c[q] - COVER[0]) * DIM);
      c[q + 1] = Math.round(COVER[1] + (c[q + 1] - COVER[1]) * DIM);
      c[q + 2] = Math.round(COVER[2] + (c[q + 2] - COVER[2]) * DIM);
    }
    return c;
  }, [coloring, hlData]);

  const pointsData = useMemo(
    () => ({
      length: ds.n,
      attributes: {
        getPosition: { value: ds.positions, size: 2 },
        getFillColor: { value: fillColors, size: 4, normalized: true },
        getFilterValue: { value: filterVals, size: 3 },
      },
    }),
    [ds, fillColors, filterVals],
  );

  // Play control (owner, 11 Dec): a group's chip and outline appear only once its first token has appeared. The day
  // each group, sub-group and outlined part gets its first linked token; tokens without a creation time (day -1) are
  // always drawn, so they count from the start. Compared with the whole days played so far, so a chip never leads its
  // first dot and the chip layers change at most once a day of the scale.
  const firsts = useMemo(() => {
    if (!days) return null;
    const core = new Map<number, number>();
    const sub = new Map<number, number>();
    const put = (m: Map<number, number>, id: number, d: number) => {
      if (!id) return;
      const v = m.get(id);
      if (v === undefined || d < v) m.set(id, d);
    };
    for (let i = 0; i < ds.n; i++) {
      if (ds.linked[i] !== 1) continue;
      if (ds.core) put(core, ds.core[i], days[i]);
      if (ds.sub) put(sub, ds.sub[i], days[i]);
    }
    const part = new Map<HullPart, number>();
    for (const sh of shapes.values())
      for (const pt of sh.parts) {
        let m = Infinity;
        for (const i of pt.rows) if (days[i] < m) m = days[i];
        part.set(pt, m);
      }
    return { core, sub, part };
  }, [ds, days, shapes]);
  const cutDay = cut === null ? null : Math.floor(cut);
  const started = useCallback(
    (first: number | undefined) => cutDay === null || first === undefined || first <= cutDay,
    [cutDay],
  );

  // the selected group (a core, not a sub-group): its chip is drawn in the selected style, first
  const hg = p.highlightGroup;
  const selCore = hg && ds.coreById.get(hg.id) === hg ? hg.id : null;
  const selSub = hg && selCore === null && ds.subById.get(hg.id) === hg ? hg : null;

  // labels only for groups with tokens in the current view: the confirmed groups first (always labelled, foil, one chip
  // over each sizeable part), then the largest (in view)
  const coreLabels = useMemo(() => {
    const n = (c: GroupRow) => view.core.get(c.id) ?? 0;
    return [...ds.cores]
      .filter((c) => Number.isFinite(c.cx) && Number.isFinite(c.cy) && n(c) > 0 && mergedInto(c) === null && !confirmed.has(c.id))
      .sort((a, b) => n(b) - n(a) || a.id - b.id);
  }, [ds, view, confirmed]);
  const subLabels = useMemo(() => {
    const n = (c: GroupRow) => view.sub.get(c.id) ?? 0;
    return [...ds.subcores]
      .filter((c) => Number.isFinite(c.cx) && Number.isFinite(c.cy) && n(c) > 0)
      .sort((a, b) => n(b) - n(a) || a.id - b.id);
  }, [ds, view]);

  const coreItems = useMemo(() => {
    const px = 1 / Math.pow(2, zoomQ); // layout units per screen pixel at this zoom step
    const pad = hullPad(zoomQ);
    const conf: LabelItem[] = [];
    for (const id of confirmed) {
      const g = ds.coreById.get(id);
      if (!g || !(view.core.get(id) ?? 0) || !started(firsts?.core.get(id))) continue;
      const sh = shapes.get(id);
      if (!sh) {
        if (Number.isFinite(g.cx)) conf.push({ g, x: g.cx, y: g.cy + 13 * px, conf: true, sel: id === selCore });
        continue;
      }
      // only the parts whose first token has appeared (all of them at rest)
      sh.parts
        .filter((part) => started(firsts?.part.get(part)))
        .forEach((part, k) => {
          // the largest part shown always; the other sizeable parts once the map is zoomed in (their outlines show them before)
          if (k > 0 && (part.share < LABEL_PART_SHARE || zoomQ < p.fitZoom + 1.5)) return;
          conf.push({ g, x: (part.box[0] + part.box[2]) / 2, y: part.box[3] + pad + 12 * px, conf: true, sel: id === selCore });
        });
    }
    conf.sort((a, b) => (b.g.points ?? 0) - (a.g.points ?? 0) || a.g.id - b.g.id);
    // the other groups' chips stay few at the fit zoom (fewer on small screens), so the nine foil chips are read first
    const base = p.width <= 760 ? 3 : p.width < 1200 ? 6 : 10;
    const pool = cutDay === null ? coreLabels : coreLabels.filter((g) => started(firsts?.core.get(g.id)));
    const shown = pool.slice(0, labelCount(zoomQ, p.fitZoom, pool.length, base));
    if (selCore !== null && !confirmed.has(selCore) && !shown.some((g) => g.id === selCore) && started(firsts?.core.get(selCore))) {
      const g = ds.coreById.get(selCore);
      if (g && Number.isFinite(g.cx)) shown.unshift(g);
    }
    // a navy chip that would touch a foil chip gives way (a box test on screen at this zoom step)
    const s = Math.pow(2, zoomQ);
    const big = (d: LabelItem) => d.conf || d.sel;
    const wide = (d: LabelItem) => coreLabel(d.g, p.mode).length * (big(d) ? 7.6 : 6.6) + 14;
    const tall = (d: LabelItem) => (big(d) ? 22 : 20);
    const touches = (a: LabelItem, b: LabelItem) =>
      Math.abs(a.x - b.x) * s < (wide(a) + wide(b)) / 2 + 4 && Math.abs(a.y - b.y) * s < (tall(a) + tall(b)) / 2 + 4;
    const rest: LabelItem[] = shown
      .map((g) => ({ g, x: g.cx, y: g.cy + 13 * px, conf: false, sel: g.id === selCore }))
      .filter((d) => d.sel || !conf.some((c) => touches(c, d)));
    // the selected group's chips lead (they are kept first)
    const lead = (a: LabelItem[]) => [...a.filter((d) => d.sel), ...a.filter((d) => !d.sel)];
    // overlapping chips thinned on screen in priority order: the foil chips with a tight footprint (so two close ones
    // both stay), the navy chips with a wide one
    const box = (d: LabelItem) => ({ x: d.x, y: d.y, w: wide(d), h: tall(d) });
    return { conf: thinOnScreen(lead(conf), box, s, 1.15), rest: thinOnScreen(lead(rest), box, s, 2) };
  }, [ds, view, confirmed, shapes, coreLabels, zoomQ, p.fitZoom, p.width, p.mode, selCore, firsts, cutDay, started]);

  // the confirmed groups' outlines: each part's hull, padded for the current zoom step; while playing, only the parts
  // whose first token has appeared
  const hullPaths = useMemo(() => {
    const pad = hullPad(zoomQ);
    const out: { id: number; path: [number, number][] }[] = [];
    for (const sh of shapes.values())
      for (const part of sh.parts) if (started(firsts?.part.get(part))) out.push({ id: sh.id, path: padHull(part.hull, pad) });
    return out;
  }, [shapes, zoomQ, firsts, started]);

  // sub-group labels (sub-group colouring): while playing, only those whose first token has appeared
  const subShown = useMemo(
    () => (cutDay === null ? subLabels : subLabels.filter((g) => started(firsts?.sub.get(g.id)))),
    [subLabels, cutDay, firsts, started],
  );

  const span = useMemo(() => (days ? Math.max(1, days.reduce((m, v) => (v > m ? v : m), 0)) : 1), [days]);

  const layers = useMemo(() => {
    const px = 1 / Math.pow(2, zoomQ);
    const below = (d: GroupRow): [number, number] => [d.cx, d.cy - 12 * px];
    const upTo = cut === null ? ALL_DAYS : cut;
    const filterRange = [
      [showUnlinked ? 0 : 1, 1],
      [ageKeep ? 1 : 0, 1],
      [-1, upTo],
    ];
    // while playing, tokens created in the last few days of the scale fade and grow in
    const filterSoftRange = playing && cut !== null ? [filterRange[0], filterRange[1], [-1, Math.max(-1, upTo - span * FADE_SHARE)]] : null;
    const filter = { extensions: [FILTER3], filterRange, filterSoftRange, filterTransformSize: true, filterTransformColor: true };
    const out: unknown[] = [];
    out.push(
      new ScatterplotLayer({
        id: "points",
        data: pointsData,
        radiusUnits: "common",
        getRadius: POINT_RADIUS,
        radiusMinPixels: POINT_MIN_PX,
        radiusMaxPixels: POINT_MAX_PX,
        stroked: false,
        pickable: true,
        autoHighlight: true,
        highlightColor: ON_COVER,
        ...filter,
      } as never),
    );
    if (hlData) {
      out.push(
        new ScatterplotLayer({
          id: "highlight",
          data: hlData,
          radiusUnits: "common",
          getRadius: POINT_RADIUS * 1.15,
          radiusMinPixels: 1.6,
          radiusMaxPixels: 8,
          stroked: false,
          pickable: false,
          ...filter,
        } as never),
      );
    }
    if (hullPaths.length) {
      // thin foil outlines over the points; while one group is highlighted the others' outlines step back
      const faint = !!hlData && !p.focusConfirmed;
      out.push(
        new PathLayer<{ id: number; path: [number, number][] }>({
          id: "confirmed-hulls",
          data: hullPaths,
          getPath: (d) => d.path,
          getColor: (d) => (faint && d.id !== selCore ? HULL_FAINT : HULL),
          getWidth: HULL_W,
          widthUnits: "pixels",
          jointRounded: true,
          capRounded: true,
          pickable: true,
          updateTriggers: { getColor: [faint, selCore] },
        }),
      );
    }
    if (labelsOn && showUnlinked && ds.unlinkedBounds) {
      const [x0, , , y1] = ds.unlinkedBounds;
      out.push(
        new TextLayer({
          id: "band-label",
          data: [{ p: [x0, y1 + 4], t: `Not linked: ${view.unlinkedInAge.toLocaleString("en-US")} tokens` }],
          getPosition: (d: { p: [number, number] }) => d.p,
          getText: (d: { t: string }) => d.t,
          getSize: 13,
          getColor: ON_COVER_2,
          getTextAnchor: "start",
          getAlignmentBaseline: "bottom",
          fontFamily: textFont(),
        }),
      );
    }
    if (labelsOn && p.mode === "sub" && subShown.length && zoomQ >= p.fitZoom + 1) {
      const subBox = (d: GroupRow) => ({ x: d.cx, y: d.cy - 12 * px, w: groupName(d, "sub").length * 6.2 + 12, h: 18 });
      out.push(
        new TextLayer<GroupRow>({
          id: "sub-labels",
          pickable: true,
          data: thinOnScreen(subShown.slice(0, labelCount(zoomQ, p.fitZoom + 1, subShown.length, 20)), subBox, Math.pow(2, zoomQ), 2),
          getPosition: below,
          getText: (d: GroupRow) => groupName(d, "sub").toUpperCase(),
          getSize: 12,
          getColor: ON_COVER_2,
          updateTriggers: { getPosition: zoomQ },
          background: true,
          getBackgroundColor: CHIP_BG,
          backgroundPadding: [5, 2],
          backgroundBorderRadius: 4,
          fontFamily: labelFont(),
          fontWeight: 700,
          characterSet: "auto",
        } as never),
      );
    }
    if (labelsOn) {
      // Two chip layers: the confirmed groups' foil chips and the other groups' navy chips, each already thinned on
      // screen (coreItems); navy chips touching a foil chip were left out there.
      const chips = (id: string, data: LabelItem[]) =>
        new TextLayer<LabelItem>({
          id,
          pickable: true,
          data,
          getPosition: (d: LabelItem) => [d.x, d.y],
          getText: (d: LabelItem) => coreLabel(d.g, p.mode),
          getSize: (d: LabelItem) => (d.conf || d.sel ? 15 : 13),
          getColor: (d: LabelItem) => (d.conf ? ON_FOIL : d.sel ? INK : ON_COVER_2),
          getBackgroundColor: (d: LabelItem) => (d.conf ? FOIL : d.sel ? PAPER : CHIP_BG),
          getBorderColor: (d: LabelItem) => (d.sel ? PAPER : CHIP_EDGE),
          getBorderWidth: (d: LabelItem) => (d.sel ? 2 : d.conf ? 0 : 1),
          updateTriggers: { getText: p.mode },
          background: true,
          backgroundPadding: [6, 3],
          backgroundBorderRadius: 4,
          fontFamily: labelFont(),
          fontWeight: 800,
          characterSet: "auto",
        } as never);
      if (coreItems.rest.length) out.push(chips("core-labels", coreItems.rest));
      if (coreItems.conf.length) out.push(chips("conf-labels", coreItems.conf));
    }
    if (labelsOn && selSub && Number.isFinite(selSub.cx) && started(firsts?.sub.get(selSub.id))) {
      // the selected sub-group: a white paper chip, apart from the navy and foil ones
      out.push(
        new TextLayer<GroupRow>({
          id: "selected-label",
          pickable: true,
          data: [selSub],
          getPosition: (d: GroupRow) => [d.cx, d.cy],
          getText: (d: GroupRow) => groupName(d, "sub").toUpperCase(),
          getSize: 15,
          getColor: INK,
          getPixelOffset: [0, -14],
          background: true,
          getBackgroundColor: PAPER,
          backgroundPadding: [6, 3],
          backgroundBorderRadius: 4,
          fontFamily: labelFont(),
          fontWeight: 800,
          characterSet: "auto",
        }),
      );
    }
    if (selectedToken !== null && selectedToken >= 0) {
      out.push(
        new ScatterplotLayer({
          id: "selected",
          data: [selectedToken],
          getPosition: (i: number) => [ds.positions[2 * i], ds.positions[2 * i + 1]],
          radiusUnits: "pixels",
          getRadius: 9,
          filled: false,
          stroked: true,
          getLineColor: ON_COVER,
          lineWidthUnits: "pixels",
          getLineWidth: 2,
          updateTriggers: { getPosition: selectedToken },
        }),
      );
    }
    return out;
  }, [ds, span, cut, playing, pointsData, hlData, hullPaths, selCore, selSub, showUnlinked, ageKeep, view, coreItems, subShown, p.mode, p.fitZoom, p.focusConfirmed, zoomQ, selectedToken, labelsOn, firsts, started]);

  const onHover = useCallback((info: PickingInfo) => {
    setHover(info.layer?.id === "points" && info.index >= 0 ? { i: info.index, x: info.x, y: info.y } : null);
  }, []);

  const { onPick, onPickGroup, onViewChange } = p;
  const onClick = useCallback(
    (info: PickingInfo) => {
      const lid = info.layer?.id;
      if (info.object && onPickGroup) {
        if (lid === "core-labels" || lid === "conf-labels") return onPickGroup("core", (info.object as LabelItem).g.id);
        if (lid === "confirmed-hulls") return onPickGroup("core", (info.object as { id: number }).id);
        if (lid === "sub-labels" || lid === "selected-label") return onPickGroup("sub", (info.object as GroupRow).id);
      }
      onPick(lid === "points" && info.index >= 0 ? info.index : null, info.x, info.y);
    },
    [onPick, onPickGroup],
  );

  const onViewStateChange = useCallback(
    ({ viewState }: { viewState: OrthographicViewState }) => {
      const z = typeof viewState.zoom === "number" ? viewState.zoom : 0;
      setZoomQ(Math.round(z * 2) / 2);
      setHover(null);
      onViewChange({ target: (viewState.target ?? [0, 0]) as number[], zoom: z });
    },
    [onViewChange],
  );

  return (
    <>
      <DeckGL
        views={VIEW}
        initialViewState={p.initialViewState}
        controller={{ inertia: 250 }}
        layers={layers as never}
        pickingRadius={4}
        onHover={onHover}
        onClick={onClick}
        onViewStateChange={onViewStateChange as never}
        onAfterRender={onAfterRender}
        getCursor={({ isDragging, isHovering }) => (isDragging ? "grabbing" : isHovering ? "pointer" : "grab")}
      />
      {hover && (
        <Tooltip
          ds={ds}
          i={hover.i}
          x={hover.x > p.width - TIP_W - 24 ? hover.x - TIP_W - 28 : hover.x}
          y={hover.y}
          mode={p.mode}
          confirmed={confirmed}
          v={p.stringsVersion}
        />
      )}
    </>
  );
}

const TIP_W = 240;

/** Hover card: the token's name, short address and group; outside the default colouring, the value it is coloured by. */
function Tooltip({ ds, i, x, y, mode, confirmed }: { ds: Dataset; i: number; x: number; y: number; mode: ColorMode; confirmed: Set<number>; v: number }) {
  const core = ds.core ? ds.core[i] : 0;
  const addr = ds.address(i);
  let modeLine: string | null = null;
  if (mode === "family") {
    const f = core ? familyOf(ds.coreById.get(core)) : null;
    modeLine = f ? `Family ${f.id}` : "No family";
  } else if (mode === "sub") {
    const s = ds.sub ? ds.sub[i] : 0;
    modeLine = s ? groupName(undefined, "sub", s) : "No sub-group";
  } else if (mode === "hub") {
    const h = ds.hub ? ds.hub[i] : 0;
    modeLine = h ? `Hub group ${h}` : "No hub group";
  } else if (mode === "activity") {
    const a = activityText(ds, i);
    if (a) modeLine = `${activityTitle((c) => ds.has(c))}: ${a.charAt(0).toLowerCase()}${a.slice(1)}`;
  }
  return (
    <div className="tooltip" style={{ left: x + 14, top: y + 14, width: TIP_W }}>
      <div className="tt-name" data-name="">
        {ds.name(i) || "…"}
      </div>
      <div className="tt-addr">{addr ? shortAddr(addr) : "…"}</div>
      <div className="tt-line">
        {core ? groupName(undefined, "core", core) : ds.linked[i] ? "No group" : "Not linked to other tokens"}
        {core && confirmed.has(core) ? <span className="tt-conf"> · {BADGE_LABEL.confirmed}</span> : null}
      </div>
      {modeLine && <div className="tt-line tt-mode">{modeLine}</div>}
    </div>
  );
}
