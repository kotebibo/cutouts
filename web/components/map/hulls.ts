// The thin foil outline around each confirmed group's tokens (owner's brief, 11 Dec: "each confirmed group gets a thin
// outline around its tokens"). Computed once in the browser from the loaded point positions.
//
// A group's tokens can sit in more than one place on the map (group 22 lies in four patches across it; groups 9, 16 and
// 17 in two). One hull around all of them would cover half the map, so the tokens are first split into parts: points
// closer than LINK layout units (through a grid of LINK-sized cells and their eight neighbours) belong to one part. Parts
// holding under MIN_PART_SHARE of the group (stray tokens) get no outline. Each kept part is outlined by its convex hull,
// padded on screen (padHull) so the line clears the dots at every zoom.
import type { Dataset } from "@/lib/data";

export type Bounds = [number, number, number, number];
export type Pt = [number, number];

/** One patch of a group's tokens: its convex hull (counter-clockwise, layout units), box, size and its tokens' rows. */
export type HullPart = { n: number; share: number; hull: Pt[]; box: Bounds; rows: number[] };
/** A confirmed group's outlined parts, largest first, and the box around all of them. */
export type GroupShape = { id: number; parts: HullPart[]; box: Bounds };

/** Link distance in layout units: about 5px at the map's fit zoom on a 1440x900 window. */
const LINK = 6;
const MIN_PART_SHARE = 0.03;
const MIN_PART_N = 3;
/** Parts holding at least this share of the group get their own label chip. */
export const LABEL_PART_SHARE = 0.1;

const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

/** Convex hull (Andrew's monotone chain): counter-clockwise with y up, no repeated end point; 1 or 2 points when degenerate. */
export function convexHull(points: Pt[]): Pt[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const lower: Pt[] = [];
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: Pt[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  lower.pop();
  upper.pop();
  const h = lower.concat(upper);
  const out: Pt[] = [];
  for (const q of h) if (!out.length || out[out.length - 1][0] !== q[0] || out[out.length - 1][1] !== q[1]) out.push(q);
  if (out.length > 1 && out[0][0] === out[out.length - 1][0] && out[0][1] === out[out.length - 1][1]) out.pop();
  return out.length ? out : p.slice(0, 1);
}

/**
 * The hull grown outward by `pad` (layout units) with round corners: each edge moved out along its normal, joined by
 * arcs around the vertices. A closed path (first point repeated at the end). One point gives a circle, two a capsule.
 */
export function padHull(h: Pt[], pad: number): Pt[] {
  const n = h.length;
  const out: Pt[] = [];
  if (!n) return out;
  if (n === 1) {
    for (let k = 0; k <= 24; k++) {
      const a = (2 * Math.PI * k) / 24;
      out.push([h[0][0] + pad * Math.cos(a), h[0][1] + pad * Math.sin(a)]);
    }
    return out;
  }
  // outward normal of each counter-clockwise edge i (h[i] -> h[i+1]): its right-hand side, (dy, -dx)
  const normal: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = h[i];
    const b = h[(i + 1) % n];
    normal.push(Math.atan2(-(b[0] - a[0]), b[1] - a[1]));
  }
  for (let i = 0; i < n; i++) {
    const from = normal[(i - 1 + n) % n];
    let sweep = normal[i] - from;
    while (sweep <= 0) sweep += 2 * Math.PI;
    const steps = Math.max(1, Math.ceil(sweep / (Math.PI / 10)));
    for (let k = 0; k <= steps; k++) {
      const a = from + (sweep * k) / steps;
      out.push([h[i][0] + pad * Math.cos(a), h[i][1] + pad * Math.sin(a)]);
    }
  }
  out.push(out[0]);
  return out;
}

function boxOf(pts: Pt[]): Bounds {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of pts) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return [x0, y0, x1, y1];
}

/** The outlined parts of each listed group, from its linked tokens' positions. */
export function groupShapes(ds: Dataset, ids: Set<number>): Map<number, GroupShape> {
  const out = new Map<number, GroupShape>();
  if (!ds.core || !ids.size) return out;
  const rows = new Map<number, number[]>();
  for (let i = 0; i < ds.n; i++) {
    const c = ds.core[i];
    if (!ids.has(c) || !ds.linked[i]) continue;
    const x = ds.positions[2 * i];
    const y = ds.positions[2 * i + 1];
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    let r = rows.get(c);
    if (!r) rows.set(c, (r = []));
    r.push(i);
  }
  for (const [id, idx] of rows) {
    // grid cells of LINK units, joined to their occupied neighbours (union-find over cells)
    const cells = new Map<string, number[]>();
    for (const i of idx) {
      const x = ds.positions[2 * i];
      const y = ds.positions[2 * i + 1];
      const k = `${Math.floor(x / LINK)},${Math.floor(y / LINK)}`;
      let c = cells.get(k);
      if (!c) cells.set(k, (c = []));
      c.push(i);
    }
    const parent = new Map<string, string>();
    for (const k of cells.keys()) parent.set(k, k);
    const find = (k: string): string => {
      let r = k;
      while (parent.get(r) !== r) r = parent.get(r)!;
      while (parent.get(k) !== r) {
        const nx = parent.get(k)!;
        parent.set(k, r);
        k = nx;
      }
      return r;
    };
    for (const k of cells.keys()) {
      const [a, b] = k.split(",").map(Number);
      for (let da = -1; da <= 1; da++)
        for (let db = -1; db <= 1; db++) {
          const nk = `${a + da},${b + db}`;
          if (!cells.has(nk)) continue;
          const r1 = find(k);
          const r2 = find(nk);
          if (r1 !== r2) parent.set(r1, r2);
        }
    }
    const groups = new Map<string, number[]>();
    for (const [k, rs] of cells) {
      const r = find(k);
      const g = groups.get(r);
      if (g) g.push(...rs);
      else groups.set(r, [...rs]);
    }
    const all = [...groups.values()].sort((a, b) => b.length - a.length);
    const min = Math.max(MIN_PART_N, MIN_PART_SHARE * idx.length);
    const kept = all.filter((p, k) => k === 0 || p.length >= min);
    const parts: HullPart[] = kept.map((rs) => {
      const pts: Pt[] = rs.map((i) => [ds.positions[2 * i], ds.positions[2 * i + 1]]);
      return { n: rs.length, share: rs.length / idx.length, hull: convexHull(pts), box: boxOf(pts), rows: rs };
    });
    const box: Bounds = [
      Math.min(...parts.map((p) => p.box[0])),
      Math.min(...parts.map((p) => p.box[1])),
      Math.max(...parts.map((p) => p.box[2])),
      Math.max(...parts.map((p) => p.box[3])),
    ];
    out.set(id, { id, parts, box });
  }
  return out;
}
