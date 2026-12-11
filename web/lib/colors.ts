import type { Dataset, GroupRow } from "./data";
import { groupName, type GroupKind } from "./groups";
import {
  ACTIVITY_COLOR,
  ACTIVITY_LABEL,
  ACTIVITY_LABEL_1USD,
  ACTIVITY_ORDER,
  activityBucket,
  activityColumn,
} from "./activity";
import { familyColumn, familyList } from "./launch";

// Map colours on the dark ground (Cutouts brand, 9 Dec 2026). Amber (#F5A623) means "regular" and is kept out of every
// colour mode: it marks only the confirmed groups (MapView: an amber ring under each point, amber label chips).
//
// How the 8 slots were chosen and checked (dataviz skill's validator, scripts/validate_palette.js: OKLab distances x100,
// CVD simulated with Machado, Oliveira & Fernandes 2009 at severity 1.0, WCAG 2 contrast):
//   1. Candidates: an OKLCH grid (L 0.52 to 0.67, chroma 0.10 to 0.24, hue every 6 deg) inside sRGB, at least 3.4:1 on
//      the ground #0E1116, and at least 40 deg of hue away from amber (OKLCH hue 73).
//   2. Search: 150 random restarts of a slot-by-slot swap search maximising the worst pair over ALL pairs (a map is a
//      scatter: any two groups can sit side by side), amber counted as a ninth member so no slot is close to the ring.
//      Group 1 (half of the linked tokens) was held to a calm blue (hue about 258, L 0.60 or less).
//   3. Order: the 7 other colours were assigned to ranks 2-8 (all 5,040 orders tried) so the groups that lie closest on
//      the map (by centre and box: 7 and 9, 3 and 7, 3 and 9, 6 and 8, 3 and 5) get the most distinct pairs, the
//      confirmed groups among them (3, 5, 9) stay far from amber, and red stays off them.
//   4. Four hexes were nudged by 1 or 2 RGB units after rounding pushed them just out of the band or under the chroma floor.
// Result, `validate_palette.js <slots> --mode dark --surface "#0e1116"`, adjacent and `--pairs all`: ALL CHECKS PASS.
//   - every slot in the dark band (OKLCH L 0.48 to 0.67) with chroma 0.10 or more;
//   - contrast on #0E1116: 3.79, 3.48, 5.78, 3.66, 5.77, 5.95, 3.50, 6.48 (slot order), so 3.48:1 at worst;
//   - all pairs, normal vision: worst dE 15.9 (slots 1 and 8), floor 15;
//   - all pairs, protanopia / deuteranopia: worst dE 8.5 (slots 1 and 5), target 8;
//   - against amber: worst dE 17.8 normal / 9.8 CVD (slot 3, olive), every other slot 20+ normal / 19+ CVD.
// Map labels ("Group N") and the legend name every coloured group, so identity never rests on colour alone.
export const SURFACE = "#0e1116";
export const SLOTS = ["#406bce", "#b3329d", "#8c9510", "#137c5d", "#a970fc", "#c87993", "#cc2631", "#17a4ca"];
/** No group: a neutral grey a step down (3.22:1 on the ground), so the coloured groups lead. */
export const NONE = "#5d6573";
/** In a group but in no sub-group / no family: a lighter neutral (6.49:1), apart from "no group". */
export const IN_CORE_NO_SUB = "#8f98a6";
/**
 * The largest group (group 1, about 22,000 tokens, not confirmed) when colouring by group: a dim slate, OKLCH L 0.42,
 * chroma 0.07, hue 272, 2.04:1 on the map's navy (#121638), so the nine confirmed groups are seen first (owner, 11 Dec:
 * "Group 1 is drawn in a dim, low-contrast tone"). Its points still show the shape of the crowd. The map's key and
 * its "Largest group" swatch use the same tone. When the group itself is selected it is redrawn in slot 1
 * (LARGEST_GROUP_LIT), its validated colour.
 */
export const LARGEST_GROUP = "#404a73";
export const LARGEST_GROUP_LIT = SLOTS[0];

export type RGBA = [number, number, number, number];
export type ColorMode = "core" | "family" | "sub" | "hub" | "activity";

export function hex(h: string, a = 255): RGBA {
  const v = parseInt(h.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255, a];
}

/** OKLCH to sRGB (clamped), for the muted tones. */
function oklch(L: number, C: number, hDeg: number, a = 255): RGBA {
  const h = (hDeg * Math.PI) / 180;
  const A = C * Math.cos(h);
  const B = C * Math.sin(h);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const enc = (c: number) => {
    const v = Math.max(0, Math.min(1, c));
    return Math.round((v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255);
  };
  return [enc(lin[0]), enc(lin[1]), enc(lin[2]), a];
}

export const css = (c: RGBA) => `rgb(${c[0]},${c[1]},${c[2]})`;

/**
 * Largest groups get the categorical slots; the rest get muted tones: OKLCH L 0.58 (4.27 to 4.56:1 on the ground),
 * chroma 0.055, golden-angle hues with the orange-to-yellow arc around amber (hue 35 to 110) skipped.
 */
export function groupColor(rank: number): RGBA {
  if (rank < 0) return hex(NONE);
  if (rank < SLOTS.length) return hex(SLOTS[rank]);
  const h = 110 + ((rank * 137.508) % 285); // 110..395, i.e. every hue but 35..110
  return oklch(0.58, 0.055, h % 360, 235);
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
  const noun = kind === "core" ? "group" : "sub-group";
  const ranks = rankMap(groups);
  const byId = new Map(groups.map((g) => [g.id, g]));
  const core = ds.core;
  // sub-group mode: a token with no sub-group can still be in a group (common in group 1); keep that apart from "no group"
  const inCoreNoSub = hex(IN_CORE_NO_SUB, 200);
  const cache = new Map<number, RGBA>();
  // colouring by group, the largest group (rank 0) takes the dim tone; sub-groups keep every slot
  const tone = (r: number) => (kind === "core" && r === 0 ? hex(LARGEST_GROUP) : groupColor(r));
  const colorOf = (i: number) => {
    const id = ids[i];
    if (id <= 0) return kind === "sub" && core && core[i] > 0 ? inCoreNoSub : hex(NONE);
    let c = cache.get(id);
    if (!c) {
      c = tone(ranks.get(id) ?? 10_000 + id);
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
  const legend: LegendItem[] = top.map(([id, r]) => ({ color: tone(r), label: groupName(byId.get(id), kind, id), count: counts.get(id) ?? 0, id }));
  const rest = present.filter(([, r]) => r >= SLOTS.length);
  if (rest.length) {
    const restCount = rest.reduce((s, [id]) => s + (counts.get(id) ?? 0), 0);
    legend.push({ color: groupColor(SLOTS.length + 3), label: `${rest.length} other ${noun}s`, count: restCount });
  }
  if (kind === "sub" && core) {
    legend.push({ color: inCoreNoSub, label: "In a group, no sub-group", count: noneInCore });
    legend.push({ color: hex(NONE), label: "No group", count: (counts.get(0) ?? 0) - noneInCore });
  } else {
    legend.push({ color: hex(NONE), label: `No ${noun}`, count: counts.get(0) ?? 0 });
  }
  return { colors: fill(ds.n, colorOf), legend, colorOf };
}

/**
 * Colour by family: family k takes categorical slot k (family 1 holds the most tokens), in the fixed slot order, so a
 * family keeps its colour whatever the filter. Families past the slots share one muted tone. A token in a group with no
 * family is the light neutral; a token in no group the darker "none" grey.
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
    .map((f) => ({ color: slot(f.id), label: `Family ${f.id} · ${f.cores} groups`, count: counts.get(f.id) ?? 0, id: f.id }));
  const rest = fams.filter((f) => f.id > SLOTS.length);
  if (rest.length) {
    legend.push({ color: other, label: `${rest.length} other families`, count: rest.reduce((s, f) => s + (counts.get(f.id) ?? 0), 0) });
  }
  legend.push({ color: noFamily, label: "In a group, no family", count: noFam });
  legend.push({ color: none, label: "No group", count: noCore });
  return { colors: fill(ds.n, colorOf), legend, colorOf };
}

export function computeColoring(ds: Dataset, mode: ColorMode, keep: Uint8Array | null = null): Coloring {
  if (mode === "core" && ds.core) return groupColoring(ds, "core", keep);
  if (mode === "family" && familyColumn(ds)) return familyColoring(ds, keep);
  if (mode === "sub" && ds.sub) return groupColoring(ds, "sub", keep);
  if (mode === "hub" && ds.hub) {
    const hub = ds.hub;
    const otherHub = groupColor(SLOTS.length + 3);
    const byId = (id: number) => (id > 0 && id <= SLOTS.length ? hex(SLOTS[id - 1]) : id > 0 ? otherHub : hex(NONE));
    const cache = Array.from({ length: SLOTS.length + 2 }, (_, k) => byId(k));
    const colorOf = (i: number) => (hub[i] <= SLOTS.length ? cache[Math.max(0, hub[i])] : cache[SLOTS.length + 1]);
    const counts = new Map<number, number>();
    for (let i = 0; i < ds.n; i++) if (counted(ds, keep, i)) counts.set(hub[i], (counts.get(hub[i]) ?? 0) + 1);
    const ids = [...counts.keys()].filter((k) => k > 0).sort((a, b) => a - b);
    const legend: LegendItem[] = ids.map((id) => ({ color: byId(id), label: `Hub group ${id}`, count: counts.get(id)! }));
    legend.push({ color: hex(NONE), label: "No hub group", count: counts.get(0) ?? 0 });
    return { colors: fill(ds.n, colorOf), legend, colorOf };
  }
  return activityColoring(ds, keep);
}

/** Colour by activity_status_1usd (else activity_status). Known values get fixed wording; unknown strings keep theirs and get spare colours. */
function activityColoring(ds: Dataset, keep: Uint8Array | null): Coloring {
  const col = activityColumn((c) => ds.has(c)) ?? "activity_status";
  const words = col === "activity_status_1usd" ? ACTIVITY_LABEL_1USD : ACTIVITY_LABEL;
  // spare colours for unexpected status strings: categorical slots the activity buckets do not use
  const spare = ["#a970fc", "#8c9510", "#137c5d", "#b3329d", "#c87993"];
  const byText = new Map<string, { color: RGBA; bucket: number; label: string; count: number }>();
  let spareUsed = 0;
  const entryFor = (raw: string | null) => {
    const key = raw ?? "__no_value__";
    let e = byText.get(key);
    if (!e) {
      const b = activityBucket(raw);
      const color = b === "other" ? hex(spare[spareUsed++ % spare.length]) : hex(ACTIVITY_COLOR[b]);
      e = { color, bucket: ACTIVITY_ORDER.indexOf(b), label: raw === null || b === "nodata" ? words.nodata : b === "other" ? raw : words[b], count: 0 };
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
