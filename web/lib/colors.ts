import type { Dataset, GroupRow } from "./data";
import { groupName, type GroupKind } from "./groups";
import { ACTIVITY_COLOR, ACTIVITY_LABEL, ACTIVITY_LABEL_1USD, ACTIVITY_ORDER, activityBucket, activityColumn } from "./activity";
import { familyColumn, familyList } from "./launch";

// Atlas on paper (redesign 9 Dec 2026, DESIGN.md). Slots checked on the atlas sheet #f3f5f1: every slot 3:1 or more,
// pairwise CIE76 dE 26 or more in normal vision, 11 or more under deuteranopia (Machado 2009); one pair (slots 3 and 8)
// is close under protanopia, so the map labels and the legend name every coloured core. Slot 1 is channel blue, the
// site's colour for core 1. Recording red is kept out of the slots: it marks the confirmed cores.
export const SURFACE = "#f3f5f1";
export const SLOTS = ["#24518f", "#c87a14", "#1e6b4c", "#c0608f", "#6f6200", "#3a95a8", "#3b2f86", "#8f5a46"];
export const NONE = "#b9c1ba";
export const IN_CORE_NO_SUB = "#8e978f";

export type RGBA = [number, number, number, number];
export type ColorMode = "core" | "family" | "sub" | "hub" | "activity";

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
  return hsl((rank * 137.508) % 360, 0.3, 0.46, 235);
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

/**
 * Colour by family: family k takes categorical slot k (family 1 holds the most tokens), in the fixed slot order, so a
 * family keeps its colour whatever the filter. Families past the slots share one muted tone. A token in a core with no
 * family is neutral grey; a token in no core the darker "none" grey.
 */
function familyColoring(ds: Dataset, keep: Uint8Array | null): Coloring {
  const fam = familyColumn(ds)!;
  const core = ds.core;
  const noFamily = hex(IN_CORE_NO_SUB, 200);
  const none = hex(NONE);
  const other = groupColor(SLOTS.length + 3);
  const slotColors = SLOTS.map((h) => hex(h));
  const slot = (id: number) => (id <= SLOTS.length ? slotColors[id - 1] : other);
  const colorOf = (i: number) => (fam[i] > 0 ? slot(fam[i]) : core && core[i] > 0 ? noFamily : none);
  const counts = new Map<number, number>();
  let noFam = 0;
  let noCore = 0;
  for (let i = 0; i < ds.n; i++) {
    if (!counted(ds, keep, i)) continue;
    if (fam[i] > 0) counts.set(fam[i], (counts.get(fam[i]) ?? 0) + 1);
    else if (core && core[i] > 0) noFam++;
    else noCore++;
  }
  const fams = familyList(ds);
  const legend: LegendItem[] = fams
    .filter((f) => f.id <= SLOTS.length)
    .map((f) => ({ color: slot(f.id), label: `Family ${f.id} · ${f.cores} cores`, count: counts.get(f.id) ?? 0, id: f.id }));
  const rest = fams.filter((f) => f.id > SLOTS.length);
  if (rest.length) {
    legend.push({ color: other, label: `other families (${rest.length}), muted tone`, count: rest.reduce((s, f) => s + (counts.get(f.id) ?? 0), 0) });
  }
  legend.push({ color: noFamily, label: "in a core, no family", count: noFam });
  legend.push({ color: none, label: "no core", count: noCore });
  return { colors: fill(ds.n, colorOf), legend, colorOf };
}

export function computeColoring(ds: Dataset, mode: ColorMode, keep: Uint8Array | null = null): Coloring {
  if (mode === "core" && ds.core) return groupColoring(ds, "core", keep);
  if (mode === "family" && familyColumn(ds)) return familyColoring(ds, keep);
  if (mode === "sub" && ds.sub) return groupColoring(ds, "sub", keep);
  if (mode === "hub" && ds.hub) {
    const hub = ds.hub;
    const byId = (id: number) => (id > 0 && id <= SLOTS.length ? hex(SLOTS[id - 1]) : id > 0 ? hex("#7d867f") : hex(NONE));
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
  const spare = ["#3b2f86", "#c0608f", "#24518f", "#8f5a46", "#1e6b4c"];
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
