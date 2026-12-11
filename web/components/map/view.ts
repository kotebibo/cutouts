// Camera helpers for the full-window map. The floating controls (search at the top, key and play control at the bottom,
// the selection card on the right or, on phones, the bottom sheet) cover parts of the canvas, so every fit and fly aims
// at the part they leave free. The sizes follow map.css.
export type Bounds = [number, number, number, number];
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
