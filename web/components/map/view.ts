// Camera helpers for the full-window map. The floating controls (search at the top, key and play control at the bottom,
// the selection card on the right or, on phones, the bottom sheet) cover parts of the canvas, so every fit and fly aims
// at the part they leave free. The sizes follow map.css.
import type { Dataset, GroupRow } from "@/lib/data";

export type Bounds = [number, number, number, number];

/** The linked tokens of a group (a core, or a sub-group). */
export function groupRows(ds: Dataset, g: GroupRow): number[] {
  const col = ds.coreById.get(g.id) === g ? ds.core : ds.sub;
  if (!col) return [];
  return ds.rowsWhere(col, g.id).filter((i) => ds.linked[i] === 1 && Number.isFinite(ds.positions[2 * i]));
}
export type Insets = { top: number; right: number; bottom: number; left: number };

/** Phones and narrow windows (map.css): search over the tools, the card becomes a bottom sheet. */
export const PHONE_MAX = 760;
/** From this width the attribution floats bottom right beside the key and the play control; below it, it sits on a strip under the map. */
export const WIDE_MIN = 1200;

/** Screen pixels the floating controls cover on each side, for a map of w x h with or without the selection card. */
export function insetsFor(w: number, h: number, card: boolean): Insets {
  // top: the search row plus room for the chips drawn above the topmost groups
  // (phones: the tools row under the search; a zoomed group fills the box, so its chips need the whole row cleared)
  if (w <= PHONE_MAX) return { top: card ? 124 : 96, right: 0, left: 0, bottom: card ? Math.round(Math.min(h * 0.55, 280)) : 172 };
  return { top: 100, left: 0, right: card ? 384 : 0, bottom: w >= WIDE_MIN ? 104 : 150 };
}

export function fitZoomFor(b: Bounds, w: number, h: number, pad = 1.08) {
  const dx = Math.max(b[2] - b[0], 0.05) * pad;
  const dy = Math.max(b[3] - b[1], 0.05) * pad;
  return Math.log2(Math.min(Math.max(w, 1) / dx, Math.max(h, 1) / dy));
}

/**
 * Target that puts the layout point (x, y) in the middle of the free part of the map at zoom z (OrthographicView with
 * y up: a point's screen y is h/2 - (y - target.y) * 2^z).
 */
export function centreOn(x: number, y: number, z: number, ins: Insets): [number, number, number] {
  const s = Math.pow(2, z);
  return [x - (ins.left - ins.right) / 2 / s, y + (ins.top - ins.bottom) / 2 / s, 0];
}

/** Zoom and target that show the box b inside the free part of a w x h map (zoom capped at maxZoom). */
export function fitView(b: Bounds, w: number, h: number, ins: Insets, pad = 1.08, maxZoom = Infinity) {
  const fw = Math.max(80, w - ins.left - ins.right);
  const fh = Math.max(80, h - ins.top - ins.bottom);
  const zoom = Math.min(fitZoomFor(b, fw, fh, pad), maxZoom);
  return { zoom, target: centreOn((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, zoom, ins) };
}

// ---------- the map's frame (owner, 11 Dec: "frame the linked tokens, ignore the strays, so the structure fills most
// of the window"). The linked tokens' full box is set by a sparse outer ring: the radius holding 90% of them is 352
// layout units, the farthest is 509. The frame leaves out the outer FIT_TRIM of the linked tokens on each side of each
// axis; the strays past it are still there when zooming out or with Fit while the unlinked strip is shown.
export const FIT_TRIM = 0.03;

/** The box of the linked tokens between the FIT_TRIM and 1 - FIT_TRIM quantiles of x and of y. */
export function structureBox(pos: Float32Array, linked: Uint8Array, n: number, trim = FIT_TRIM): Bounds | null {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i < n; i++) {
    if (linked[i] !== 1) continue;
    const x = pos[2 * i];
    const y = pos[2 * i + 1];
    if (Number.isFinite(x) && Number.isFinite(y)) {
      xs.push(x);
      ys.push(y);
    }
  }
  if (xs.length < 10) return null;
  const X = Float64Array.from(xs).sort();
  const Y = Float64Array.from(ys).sort();
  const q = (a: Float64Array, f: number) => a[Math.min(a.length - 1, Math.max(0, Math.round(f * (a.length - 1))))];
  return [q(X, trim), q(Y, trim), q(X, 1 - trim), q(Y, 1 - trim)];
}

// ---------- flying to a group (owner, 11 Dec: "zoom until the group's tokens are visibly separate, not one blob").
// A group's tokens sit close together: the median distance to the nearest other token of the group is 0.06 to 0.1
// layout units for the nine groups confirmed on 11 Dec (0.52 for group 1), well under a pixel at the fit zoom. The fly zooms in
// until two tokens that far apart are drawn as two dots with a gap between them, and centres on the group's densest
// stretch; a group already spread wide enough keeps the box fit.

/** Point sizes (MapView): a radius in layout units, clamped in screen pixels. */
export const POINT_RADIUS = 0.7;
export const POINT_MIN_PX = 1.3;
export const POINT_MAX_PX = 7;
/** Screen pixels left between two neighbouring dots for them to read as two dots. */
const SEP_GAP_PX = 3;

/** A point's radius in screen pixels at scale s (screen pixels per layout unit). */
export const dotPx = (s: number) => Math.min(POINT_MAX_PX, Math.max(POINT_MIN_PX, POINT_RADIUS * s));

/** Median distance from a token of `rows` to its nearest other token of `rows` (layout units; Infinity under 2 tokens). */
export function medianSpacing(pos: Float32Array, rows: number[]): number {
  const m = rows.length;
  if (m < 2) return Infinity;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const i of rows) {
    const x = pos[2 * i];
    const y = pos[2 * i + 1];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  // grid cells of about half the mean spacing; each sampled token searches growing squares of cells until the nearest
  // token found is closer than the square's edge
  const cell = Math.max(Math.sqrt(Math.max((x1 - x0) * (y1 - y0), 1e-9) / m) / 2, 1e-6);
  const grid = new Map<string, number[]>();
  const key = (a: number, b: number) => `${a},${b}`;
  for (const i of rows) {
    const k = key(Math.floor((pos[2 * i] - x0) / cell), Math.floor((pos[2 * i + 1] - y0) / cell));
    const c = grid.get(k);
    if (c) c.push(i);
    else grid.set(k, [i]);
  }
  const step = Math.max(1, Math.floor(m / 3000));
  const found: number[] = [];
  for (let k = 0; k < m; k += step) {
    const i = rows[k];
    const x = pos[2 * i];
    const y = pos[2 * i + 1];
    const gx = Math.floor((x - x0) / cell);
    const gy = Math.floor((y - y0) / cell);
    let best = Infinity;
    for (let r = 1; r <= 12; r++) {
      for (let a = gx - r; a <= gx + r; a++)
        for (let b = gy - r; b <= gy + r; b++) {
          if (r > 1 && Math.abs(a - gx) < r && Math.abs(b - gy) < r) continue; // inner cells were searched already
          const c = grid.get(key(a, b));
          if (!c) continue;
          for (const j of c) {
            if (j === i) continue;
            const d = Math.hypot(pos[2 * j] - x, pos[2 * j + 1] - y);
            if (d < best) best = d;
          }
        }
      if (best <= r * cell) break;
    }
    if (Number.isFinite(best)) found.push(best);
  }
  if (!found.length) return Infinity;
  found.sort((a, b) => a - b);
  return found[Math.floor(found.length / 2)];
}

/** The lowest zoom from z0 (in 0.05 steps, up to maxZoom) at which dots `spacing` layout units apart leave a gap. */
export function separateZoom(spacing: number, z0: number, maxZoom: number) {
  if (!Number.isFinite(spacing)) return z0;
  if (spacing <= 0) return maxZoom;
  for (let z = z0; z < maxZoom; z += 0.05) {
    const s = Math.pow(2, z);
    if (spacing * s >= 2 * dotPx(s) + SEP_GAP_PX) return z;
  }
  return maxZoom;
}

/** Centre of the fullest fw x fh window over the tokens of `rows`: the fullest cell of half that size, then the mean of the tokens in a window around it, three times. */
export function densestCentre(pos: Float32Array, rows: number[], fw: number, fh: number): [number, number] {
  const cw = fw / 2;
  const ch = fh / 2;
  const counts = new Map<string, number>();
  let bestK = "";
  let bestN = 0;
  for (const i of rows) {
    const k = `${Math.floor(pos[2 * i] / cw)},${Math.floor(pos[2 * i + 1] / ch)}`;
    const c = (counts.get(k) ?? 0) + 1;
    counts.set(k, c);
    if (c > bestN) {
      bestN = c;
      bestK = k;
    }
  }
  const [a, b] = bestK.split(",").map(Number);
  let cx = (a + 0.5) * cw;
  let cy = (b + 0.5) * ch;
  for (let it = 0; it < 3; it++) {
    let sx = 0;
    let sy = 0;
    let n = 0;
    for (const i of rows) {
      const x = pos[2 * i];
      const y = pos[2 * i + 1];
      if (Math.abs(x - cx) <= fw / 2 && Math.abs(y - cy) <= fh / 2) {
        sx += x;
        sy += y;
        n++;
      }
    }
    if (!n) break;
    cx = sx / n;
    cy = sy / n;
  }
  return [cx, cy];
}

/** Zoom and target for a group: its box fit, or closer in on its densest stretch until its tokens are separate dots. */
export function groupView(pos: Float32Array, rows: number[], box: Bounds, w: number, h: number, ins: Insets, maxZoom: number) {
  const fit = fitView(box, w, h, ins, 1.4, maxZoom);
  const z = Math.min(maxZoom, separateZoom(medianSpacing(pos, rows), fit.zoom, maxZoom));
  if (z <= fit.zoom || !rows.length) return fit;
  const s = Math.pow(2, z);
  const fw = Math.max(80, w - ins.left - ins.right) / s;
  const fh = Math.max(80, h - ins.top - ins.bottom) / s;
  const [cx, cy] = densestCentre(pos, rows, fw, fh);
  return { zoom: z, target: centreOn(cx, cy, z, ins) };
}
