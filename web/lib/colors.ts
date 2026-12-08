import type { Dataset, GroupRow } from "./data";
import { groupName, type GroupKind } from "./groups";
import { ACTIVITY_COLOR, ACTIVITY_LABEL, ACTIVITY_LABEL_1USD, ACTIVITY_ORDER, activityBucket, activityColumn } from "./activity";

// Same surface and categorical slots as analysis/s5_render.py, so the explorer matches the research PNGs.
export const SURFACE = "#1a1a19";
export const SLOTS = ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181", "#0ca30c", "#9085e9", "#e66767"];
export const NONE = "#5a5954";
export const IN_CORE_NO_SUB = "#6e6d67";

export type RGBA = [number, number, number, number];
export type ColorMode = "core" | "sub" | "hub" | "activity";

export function hex(h: string, a = 255): RGBA {
  const v = parseInt(h.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255, a];
}

function hsl(h: number, s: number, l: number, a = 255): RGBA {
  const k = (n: number) => (n + h / 30) % 12;
  const f = (n: number) => l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255), a];
}

export const css = (c: RGBA) => `rgb(${c[0]},${c[1]},${c[2]})`;

/** Largest groups get the categorical slots; the rest get muted tones (golden-angle hues, low saturation). */
export function groupColor(rank: number): RGBA {
  if (rank < 0) return hex(NONE);
  if (rank < SLOTS.length) return hex(SLOTS[rank]);
  return hsl((rank * 137.508) % 360, 0.32, 0.6, 240);
}

export function rankMap(groups: GroupRow[]): Map<number, number> {
  // rank by tokens actually on the map, so merged / removed groups never take a colour slot
  const sorted = [...groups].sort((a, b) => b.points - a.points || b.tokens - a.tokens || a.id - b.id);
  return new Map(sorted.map((g, i) => [g.id, i]));
}

export type LegendItem = { color: RGBA; label: string; count: number; id?: number };

export type Coloring = { colors: Uint8Array; legend: LegendItem[]; colorOf: (i: number) => RGBA };

function fill(n: number, colorOf: (i: number) => RGBA): Uint8Array {
  const out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) out.set(colorOf(i), i * 4);
  return out;
}

/** Legend counts: linked tokens inside the age filter (keep null = all ages). Colours never depend on the filter. */
const counted = (ds: Dataset, keep: Uint8Array | null, i: number) => ds.linked[i] === 1 && (!keep || keep[i] === 1);

function groupColoring(ds: Dataset, kind: GroupKind, keep: Uint8Array | null): Coloring {
  const ids = (kind === "core" ? ds.core : ds.sub)!;
  const groups = kind === "core" ? ds.cores : ds.subcores;
  const noun = kind === "core" ? "core" : "sub-core";
  const ranks = rankMap(groups);
  const byId = new Map(groups.map((g) => [g.id, g]));
  const core = ds.core;
  // sub-core mode: a token with no sub-core can still be in a core (common in core 1); keep that apart from "no core"
  const inCoreNoSub = hex(IN_CORE_NO_SUB, 200);
  const cache = new Map<number, RGBA>();
  const colorOf = (i: number) => {
    const id = ids[i];
    if (id <= 0) return kind === "sub" && core && core[i] > 0 ? inCoreNoSub : hex(NONE);
    let c = cache.get(id);
    if (!c) {
      c = groupColor(ranks.get(id) ?? 10_000 + id);
      cache.set(id, c);
    }
    return c;
  };
  const counts = new Map<number, number>();
  let noneInCore = 0;
  for (let i = 0; i < ds.n; i++) {
    if (!counted(ds, keep, i)) continue;
    counts.set(ids[i], (counts.get(ids[i]) ?? 0) + 1);
    if (ids[i] <= 0 && kind === "sub" && core && core[i] > 0) noneInCore++;
  }
  const present = [...ranks.entries()].filter(([id]) => (byId.get(id)?.points ?? 0) > 0);
  const top = present.filter(([, r]) => r < SLOTS.length).sort((a, b) => a[1] - b[1]);
  const legend: LegendItem[] = top.map(([id, r]) => ({ color: groupColor(r), label: groupName(byId.get(id), kind, id), count: counts.get(id) ?? 0, id }));
  const rest = present.filter(([, r]) => r >= SLOTS.length);
  if (rest.length) {
    const restCount = rest.reduce((s, [id]) => s + (counts.get(id) ?? 0), 0);
    legend.push({ color: groupColor(SLOTS.length + 3), label: `other ${noun}s (${rest.length}), muted tones`, count: restCount });
  }
  if (kind === "sub" && core) {
    legend.push({ color: inCoreNoSub, label: "in a core, no stable sub-core", count: noneInCore });
    legend.push({ color: hex(NONE), label: "no core", count: (counts.get(0) ?? 0) - noneInCore });
  } else {
    legend.push({ color: hex(NONE), label: `no ${noun}`, count: counts.get(0) ?? 0 });
  }
  return { colors: fill(ds.n, colorOf), legend, colorOf };
}

export function computeColoring(ds: Dataset, mode: ColorMode, keep: Uint8Array | null = null): Coloring {
  if (mode === "core" && ds.core) return groupColoring(ds, "core", keep);
  if (mode === "sub" && ds.sub) return groupColoring(ds, "sub", keep);
  if (mode === "hub" && ds.hub) {
    const hub = ds.hub;
    const byId = (id: number) => (id > 0 && id <= SLOTS.length ? hex(SLOTS[id - 1]) : id > 0 ? hex("#8a8983") : hex(NONE));
    const cache = Array.from({ length: SLOTS.length + 2 }, (_, k) => byId(k));
    const colorOf = (i: number) => (hub[i] <= SLOTS.length ? cache[Math.max(0, hub[i])] : cache[SLOTS.length + 1]);
    const counts = new Map<number, number>();
    for (let i = 0; i < ds.n; i++) if (counted(ds, keep, i)) counts.set(hub[i], (counts.get(hub[i]) ?? 0) + 1);
    const ids = [...counts.keys()].filter((k) => k > 0).sort((a, b) => a - b);
    const legend: LegendItem[] = ids.map((id) => ({ color: byId(id), label: `hub group ${id}`, count: counts.get(id)! }));
    legend.push({ color: hex(NONE), label: "no hub", count: counts.get(0) ?? 0 });
    return { colors: fill(ds.n, colorOf), legend, colorOf };
  }
  return activityColoring(ds, keep);
}

/** Colour by activity_status_1usd (else activity_status). Known values get fixed wording; unknown strings keep theirs and get spare colours. */
function activityColoring(ds: Dataset, keep: Uint8Array | null): Coloring {
  const col = activityColumn((c) => ds.has(c)) ?? "activity_status";
  const words = col === "activity_status_1usd" ? ACTIVITY_LABEL_1USD : ACTIVITY_LABEL;
  const spare = ["#9085e9", "#d55181", "#3987e5", "#e66767", "#0ca30c"];
  const byText = new Map<string, { color: RGBA; bucket: number; label: string; count: number }>();
  let spareUsed = 0;
  const entryFor = (raw: string | null) => {
    const key = raw ?? "__no_value__";
    let e = byText.get(key);
    if (!e) {
      const b = activityBucket(raw);
      const color = b === "other" ? hex(spare[spareUsed++ % spare.length]) : hex(ACTIVITY_COLOR[b], b === "older" ? 220 : 255);
      e = { color, bucket: ACTIVITY_ORDER.indexOf(b), label: raw === null || b === "nodata" ? "no data" : b === "other" ? raw : words[b], count: 0 };
      byText.set(key, e);
    }
    return e;
  };
  const rowEntry = new Array(ds.n);
  for (let i = 0; i < ds.n; i++) {
    const v = ds.value(col, i);
    const e = entryFor(typeof v === "string" ? v : v === null ? null : String(v));
    rowEntry[i] = e;
    if (counted(ds, keep, i)) e.count++;
  }
  const colorOf = (i: number) => rowEntry[i].color as RGBA;
  const legend: LegendItem[] = [...byText.values()]
    .filter((e) => e.count > 0)
    .sort((a, b) => a.bucket - b.bucket || b.count - a.count)
    .map((e) => ({ color: e.color, label: e.label, count: e.count }));
  return { colors: fill(ds.n, colorOf), legend, colorOf };
}
