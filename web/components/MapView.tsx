"use client";

import Icon from "@/components/Icon";
import { useCallback, useMemo, useRef, useState } from "react";
import DeckGL from "@deck.gl/react";
import { OrthographicView, type OrthographicViewState, type PickingInfo } from "@deck.gl/core";
import { ScatterplotLayer, TextLayer } from "@deck.gl/layers";
import { CollisionFilterExtension, DataFilterExtension } from "@deck.gl/extensions";
import type { Dataset, GroupRow } from "@/lib/data";
import { hex, SURFACE, type ColorMode, type Coloring } from "@/lib/colors";
import type { ViewCounts } from "@/lib/age";
import { shortAddr, usd } from "@/lib/format";
import { confidenceOf, groupName, mergedInto } from "@/lib/groups";
import { activityText, borrowedText } from "@/lib/tokens";
import { familyOf } from "@/lib/launch";
import { PULL_DATE_TEXT } from "@/lib/rules";

/** Core label; in family mode it also names the core's family (the second identity cue next to the colour). */
function coreLabel(d: GroupRow, mode: ColorMode) {
  const f = mode === "family" ? familyOf(d) : null;
  return f ? `${groupName(d, "core")} · family ${f.id}` : groupName(d, "core");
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
  /** cores with the "launch pattern confirmed" badge: their points get an outline and their labels a frame */
  confirmed: Set<number>;
  initialViewState: MapViewState;
  fitZoom: number;
  width: number;
  onViewChange: (vs: { target: number[]; zoom: number }) => void;
  onPick: (index: number | null, screenX?: number) => void;
};

const VIEW = new OrthographicView({ id: "ortho", flipY: false });
// two filter values per point: linked (0/1) and in the 30-day age view (0/1)
const FILTER2 = new DataFilterExtension({ filterSize: 2 });
const COLLIDE = new CollisionFilterExtension();
// atlas on paper (DESIGN.md): ink labels on paper slips; recording red marks the confirmed cores
const TEXT1: [number, number, number, number] = [27, 31, 29, 255];
const TEXT2: [number, number, number, number] = [71, 80, 75, 255];
const INK: [number, number, number, number] = [27, 31, 29, 255];
const LABEL_BG: [number, number, number, number] = [248, 249, 246, 230];
const POINT_RADIUS = 0.7; // layout units; scales with zoom, clamped in pixels below
const DIM = 0.22; // share of its own colour a point outside the highlighted group keeps (the rest is background)
const BG = hex(SURFACE);
// outline of the confirmed cores' points: a recording-red disc drawn under each point, a little larger than it
const CONF_RING: [number, number, number, number] = [194, 48, 28, 170];
const CONF_RING_DIM: [number, number, number, number] = [194, 48, 28, 55];
const CONF_LABEL_BORDER: [number, number, number, number] = [194, 48, 28, 255];
/** The site's text face for map labels (next/font's family name, read from the root's custom property). */
const labelFont = () =>
  (typeof window !== "undefined" && getComputedStyle(document.documentElement).getPropertyValue("--font-barlow").trim()) ||
  "system-ui, sans-serif";

/** Labels shown: the `base` largest at the fit zoom, 4x more per zoom level in, then the collision filter thins overlaps. */
function labelCount(zoom: number, fitZoom: number, total: number, base: number) {
  return Math.min(total, Math.round(base * Math.pow(4, Math.max(0, zoom - fitZoom))));
}

function priority(rank: number, count: number) {
  return Math.round(1000 - (2000 * rank) / Math.max(1, count - 1));
}

export default function MapView(p: Props) {
  const { ds, coloring, showUnlinked, ageKeep, view, highlight, selectedToken, confirmed } = p;
  const [hover, setHover] = useState<{ i: number; x: number; y: number } | null>(null);
  const [zoomQ, setZoomQ] = useState(() => Math.round(Number(p.initialViewState.zoom ?? 0) * 2) / 2);

  // keep the label zoom step in sync when the view is set from outside (URL, search, core list): adjust state while
  // rendering when the prop changes, instead of in an effect (https://react.dev/learn/you-might-not-need-an-effect)
  const [viewSeen, setViewSeen] = useState(p.initialViewState);
  if (viewSeen !== p.initialViewState) {
    setViewSeen(p.initialViewState);
    setZoomQ(Math.round(Number(p.initialViewState.zoom ?? 0) * 2) / 2);
  }

  // The label layers (text, label backgrounds, collision filter) link several WebGL programs: over a second on an
  // integrated GPU. The points are drawn first and the labels join a frame later, so the map shows without waiting.
  const [labelsOn, setLabelsOn] = useState(false);
  const firstFrame = useRef(false);
  const onAfterRender = useCallback(() => {
    if (firstFrame.current) return;
    firstFrame.current = true;
    requestAnimationFrame(() => setTimeout(() => setLabelsOn(true), 0));
  }, []);

  const filterVals = useMemo(() => {
    const f = new Float32Array(ds.n * 2);
    for (let i = 0; i < ds.n; i++) {
      f[2 * i] = ds.linked[i];
      f[2 * i + 1] = ds.recent ? ds.recent[i] : 1;
    }
    return f;
  }, [ds]);

  // the confirmed cores' points, with the same two filter values as the map's points (linked, 30-day view)
  const confData = useMemo(() => {
    if (!ds.core || !confirmed.size) return null;
    const rows: number[] = [];
    for (let i = 0; i < ds.n; i++) if (confirmed.has(ds.core[i])) rows.push(i);
    if (!rows.length) return null;
    const pos = new Float32Array(rows.length * 2);
    const filt = new Float32Array(rows.length * 2);
    rows.forEach((i, k) => {
      pos[2 * k] = ds.positions[2 * i];
      pos[2 * k + 1] = ds.positions[2 * i + 1];
      filt[2 * k] = ds.linked[i];
      filt[2 * k + 1] = ds.recent ? ds.recent[i] : 1;
    });
    return { length: rows.length, attributes: { getPosition: { value: pos, size: 2 }, getFilterValue: { value: filt, size: 2 } } };
  }, [ds, confirmed]);

  const hlData = useMemo(() => {
    if (!highlight || !highlight.length) return null;
    const rows = highlight.filter((i) => (showUnlinked || ds.linked[i]) && (!ageKeep || ageKeep[i]));
    if (!rows.length) return null;
    const pos = new Float32Array(rows.length * 2);
    const col = new Uint8Array(rows.length * 4);
    rows.forEach((i, k) => {
      pos[2 * k] = ds.positions[2 * i];
      pos[2 * k + 1] = ds.positions[2 * i + 1];
      col.set(coloring.colors.subarray(4 * i, 4 * i + 4), 4 * k);
      col[4 * k + 3] = 255;
    });
    return { length: rows.length, attributes: { getPosition: { value: pos, size: 2 }, getFillColor: { value: col, size: 4, normalized: true } } };
  }, [ds, highlight, coloring, showUnlinked, ageKeep]);

  // While a group is highlighted the other points are pulled toward the background colour, and the highlighted points
  // are redrawn on top at full strength. (Lowering opacity alone left dense areas such as core 1 looking solid, because
  // overlapping translucent dots add up.)
  const fillColors = useMemo(() => {
    if (!hlData) return coloring.colors;
    const c = new Uint8Array(coloring.colors);
    for (let q = 0; q < c.length; q += 4) {
      c[q] = Math.round(BG[0] + (c[q] - BG[0]) * DIM);
      c[q + 1] = Math.round(BG[1] + (c[q + 1] - BG[1]) * DIM);
      c[q + 2] = Math.round(BG[2] + (c[q + 2] - BG[2]) * DIM);
    }
    return c;
  }, [coloring, hlData]);

  const pointsData = useMemo(
    () => ({
      length: ds.n,
      attributes: {
        getPosition: { value: ds.positions, size: 2 },
        getFillColor: { value: fillColors, size: 4, normalized: true },
        getFilterValue: { value: filterVals, size: 2 },
      },
    }),
    [ds, fillColors, filterVals],
  );

  // labels only for groups with tokens in the current view: the confirmed cores first (always labelled, framed), then the
  // largest (in view)
  const coreLabels = useMemo(() => {
    const n = (c: GroupRow) => view.core.get(c.id) ?? 0;
    const conf = (c: GroupRow) => (confirmed.has(c.id) ? 1 : 0);
    return [...ds.cores]
      .filter((c) => Number.isFinite(c.cx) && Number.isFinite(c.cy) && n(c) > 0 && mergedInto(c) === null)
      .sort((a, b) => conf(b) - conf(a) || n(b) - n(a) || a.id - b.id);
  }, [ds, view, confirmed]);
  const subLabels = useMemo(() => {
    const n = (c: GroupRow) => view.sub.get(c.id) ?? 0;
    return [...ds.subcores]
      .filter((c) => Number.isFinite(c.cx) && Number.isFinite(c.cy) && n(c) > 0)
      .sort((a, b) => n(b) - n(a) || a.id - b.id);
  }, [ds, view]);

  const layers = useMemo(() => {
    const px = 1 / Math.pow(2, zoomQ); // layout units per screen pixel at this zoom step
    const above = (d: GroupRow): [number, number] => [d.cx, d.cy + 13 * px];
    const below = (d: GroupRow): [number, number] => [d.cx, d.cy - 12 * px];
    const filterRange = [
      [showUnlinked ? 0 : 1, 1],
      [ageKeep ? 1 : 0, 1],
    ];
    const out: unknown[] = [];
    if (confData) {
      // drawn first, so each confirmed point sits on a slightly larger light disc: an outline that hides no other dot
      out.push(
        new ScatterplotLayer({
          id: "confirmed-outline",
          data: confData,
          radiusUnits: "common",
          getRadius: POINT_RADIUS * 1.9,
          radiusMinPixels: 2.6,
          radiusMaxPixels: 11,
          stroked: false,
          getFillColor: hlData ? CONF_RING_DIM : CONF_RING,
          updateTriggers: { getFillColor: !!hlData },
          pickable: false,
          extensions: [FILTER2],
          filterRange,
        } as never),
      );
    }
    out.push(
      new ScatterplotLayer({
        id: "points",
        data: pointsData,
        radiusUnits: "common",
        getRadius: POINT_RADIUS,
        radiusMinPixels: 1.3,
        radiusMaxPixels: 7,
        stroked: false,
        pickable: true,
        autoHighlight: true,
        highlightColor: INK,
        extensions: [FILTER2],
        filterRange,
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
        } as never),
      );
    }
    if (labelsOn && showUnlinked && ds.unlinkedBounds) {
      const [x0, , , y1] = ds.unlinkedBounds;
      out.push(
        new TextLayer({
          id: "band-label",
          data: [{ p: [x0, y1 + 4], t: `no link: ${view.unlinkedInAge.toLocaleString("en-US")} tokens (not tied to others by shared wallets)` }],
          getPosition: (d: { p: [number, number] }) => d.p,
          getText: (d: { t: string }) => d.t,
          getSize: 11,
          getColor: TEXT2,
          getTextAnchor: "start",
          getAlignmentBaseline: "bottom",
          fontFamily: labelFont(),
        }),
      );
    }
    if (labelsOn && p.mode === "sub" && subLabels.length && zoomQ >= p.fitZoom + 1) {
      out.push(
        new TextLayer<GroupRow>({
          id: "sub-labels",
          data: subLabels.slice(0, labelCount(zoomQ, p.fitZoom + 1, subLabels.length, 20)),
          getPosition: below,
          getText: (d: GroupRow) => groupName(d, "sub"),
          getSize: 10,
          getColor: TEXT2,
          updateTriggers: { getPosition: zoomQ },
          background: true,
          getBackgroundColor: LABEL_BG,
          backgroundPadding: [3, 1],
          collisionTestProps: { sizeScale: 2 },
          fontFamily: labelFont(),
          characterSet: "auto",
          extensions: [COLLIDE],
          collisionGroup: "subs",
          getCollisionPriority: (_d: GroupRow, { index }: { index: number }) => priority(index, subLabels.length),
        } as never),
      );
    }
    if (labelsOn && coreLabels.length) {
      out.push(
        new TextLayer<GroupRow>({
          id: "core-labels",
          data: coreLabels.slice(0, labelCount(zoomQ, p.fitZoom, coreLabels.length, 24)),
          getPosition: above,
          getText: (d: GroupRow) => coreLabel(d, p.mode),
          getSize: 12,
          getColor: TEXT1,
          updateTriggers: { getPosition: zoomQ, getText: p.mode, getBorderWidth: confirmed },
          background: true,
          getBackgroundColor: LABEL_BG,
          // a confirmed core's label is framed (the legend's "launch pattern confirmed" line)
          getBorderColor: CONF_LABEL_BORDER,
          getBorderWidth: (d: GroupRow) => (confirmed.has(d.id) ? 1.5 : 0),
          backgroundPadding: [4, 2],
          collisionTestProps: { sizeScale: 2 },
          fontFamily: labelFont(),
          fontWeight: 600,
          characterSet: "auto",
          extensions: [COLLIDE],
          collisionGroup: "cores",
          getCollisionPriority: (_d: GroupRow, { index }: { index: number }) => priority(index, coreLabels.length),
        } as never),
      );
    }
    if (labelsOn && p.highlightGroup && Number.isFinite(p.highlightGroup.cx)) {
      out.push(
        new TextLayer<GroupRow>({
          id: "selected-label",
          data: [p.highlightGroup],
          getPosition: (d: GroupRow) => [d.cx, d.cy],
          getText: (d: GroupRow) => groupName(d, ds.subById.get(d.id) === d ? "sub" : "core"),
          getSize: 13,
          getColor: [248, 249, 246, 255],
          getPixelOffset: [0, -14],
          background: true,
          getBackgroundColor: [27, 31, 29, 240],
          backgroundPadding: [5, 3],
          fontFamily: labelFont(),
          fontWeight: 700,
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
          getLineColor: INK,
          lineWidthUnits: "pixels",
          getLineWidth: 2,
          updateTriggers: { getPosition: selectedToken },
        }),
      );
    }
    return out;
  }, [ds, pointsData, hlData, confData, confirmed, showUnlinked, ageKeep, view, coreLabels, subLabels, p.mode, p.fitZoom, p.highlightGroup, zoomQ, selectedToken, labelsOn]);

  const onHover = useCallback((info: PickingInfo) => {
    setHover(info.layer?.id === "points" && info.index >= 0 ? { i: info.index, x: info.x, y: info.y } : null);
  }, []);

  const { onPick, onViewChange } = p;
  const onClick = useCallback(
    (info: PickingInfo) => {
      onPick(info.layer?.id === "points" && info.index >= 0 ? info.index : null, info.x);
    },
    [onPick],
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
      {hover && <Tooltip ds={ds} i={hover.i} x={hover.x > p.width - 290 ? hover.x - 290 : hover.x} y={hover.y} v={p.stringsVersion} />}
    </>
  );
}

function Tooltip({ ds, i, x, y }: { ds: Dataset; i: number; x: number; y: number; v: number }) {
  const core = ds.core ? ds.core[i] : 0;
  const conf = core ? confidenceOf(ds.coreById.get(core)) : null;
  const coreText = core ? `${groupName(undefined, "core", core)}${conf ? ` (${conf} confidence)` : ""}` : "no core";
  const fam = core ? familyOf(ds.coreById.get(core)) : null;
  const sub = ds.sub ? ds.sub[i] : 0;
  const addr = ds.address(i);
  const activity = activityText(ds, i);
  const borrowed = borrowedText(ds, i);
  return (
    <div className="tooltip" style={{ left: x + 14, top: y + 14 }}>
      <div className="tt-name">{ds.name(i) || "…"}</div>
      <div className="mono dim">{addr ? shortAddr(addr) : "loading…"}</div>
      <div>
        {coreText}
        {fam ? ` · family ${fam.id}` : ""}
        {sub ? ` · ${groupName(undefined, "sub", sub)}` : ""}
        {!ds.linked[i] ? " · unlinked" : ""}
      </div>
      <div>
        {(ds.value("dex", i) as string) ?? "n/a"} · 24h vol {usd(ds.num("vol24_usd", i))}
      </div>
      {activity && <div>activity: {activity}</div>}
      {borrowed && (
        <div className="flag">
          <Icon name="flag" /> {borrowed}
        </div>
      )}
      <div className="dim small">24h volume: pool snapshot {PULL_DATE_TEXT}</div>
    </div>
  );
}
