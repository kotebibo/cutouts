// X4: the share image, drawn on a canvas at X's large-card size (1200 x 675). Used by ./ShareCard.tsx (copy / download)
// and by web/app/share/[token]/ (the static og images, web/scripts/og-images.mjs). Names passed in are already masked
// (scripts/mask-names.mjs at build time, or the local server for live reads); this file never sees an unmasked name.
import { SLOTS } from "@/lib/colors";
import { ATTRIBUTION, SITE_NAME } from "@/lib/dataset";
import { BADGE_MEDIAN_BUY_MAX_USD, LAUNCH_WINDOW_S } from "@/lib/rules";
import { radius } from "./LaunchTimeline";
import { intText, shareText } from "./fmt";
import type { TimelineBuy } from "./types";

export const SHARE_W = 1200;
export const SHARE_H = 675;

export type ShareData = {
  /** masked name, "(name hidden)", or null (the short address is shown instead) */
  name: string | null;
  symbol: string | null;
  token: string;
  core: number | null;
  buyers: number;
  buys: number;
  poolWallets: number;
  shareUnder1: number | null;
  core1ShareUnder1: number | null;
  timeline: TimelineBuy[];
  t0Epoch: number | null;
};

// site tokens (app/globals.css); the dots use the timeline's two categorical slots (LaunchTimeline.tsx)
const C = {
  surface: "#1a1a19",
  panel: "#222220",
  line: "#3a3a37",
  text: "#f0efec",
  text2: "#c3c2b7",
  dim: "#a09f96",
  accent: "#f5d76e",
  grid: "#2c2c2a",
  pool: SLOTS[1],
  other: SLOTS[0],
};
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "Cascadia Mono", Consolas, monospace';
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;

function hash01(i: number, salt: number): number {
  let h = Math.imul(i + 1, 2654435761) ^ Math.imul(salt + 7, 40503);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function fit(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > max) t = t.slice(0, -1);
  return `${t}…`;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function utcDay(epoch: number | null): string | null {
  if (!epoch) return null;
  const d = new Date(epoch * 1000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** Draws the share image for one token's first minute. */
export function drawShareImage(canvas: HTMLCanvasElement, d: ShareData) {
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const P = 64;
  ctx.fillStyle = C.surface;
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  ctx.textBaseline = "alphabetic";

  // header: site name, what the image shows
  ctx.fillStyle = C.accent;
  ctx.font = `700 30px ${SANS}`;
  ctx.textAlign = "left";
  ctx.fillText(SITE_NAME, P, 76);
  ctx.fillStyle = C.dim;
  ctx.font = `400 21px ${SANS}`;
  ctx.textAlign = "right";
  ctx.fillText(`First ${LAUNCH_WINDOW_S} seconds after the first transaction`, SHARE_W - P, 76);

  // token
  ctx.textAlign = "left";
  ctx.fillStyle = C.text;
  ctx.font = `700 52px ${SANS}`;
  ctx.fillText(fit(ctx, d.name ?? `Token ${short(d.token)}`, SHARE_W - 2 * P), P, 150);
  ctx.fillStyle = C.text2;
  ctx.font = `400 21px ${MONO}`;
  const sub = [d.symbol && d.name && d.symbol !== d.name ? d.symbol : null, short(d.token), d.core ? `core ${d.core}` : null]
    .filter(Boolean)
    .join("  ·  ");
  ctx.fillText(fit(ctx, sub, SHARE_W - 2 * P), P, 188);

  // three headline numbers
  const gap = 24;
  const tw = (SHARE_W - 2 * P - 2 * gap) / 3;
  const ty = 222;
  const th = 150;
  const tiles: { label: string; value: string; of?: string; note: string }[] = [
    { label: "First-minute buyers", value: intText(d.buyers), note: `${intText(d.buys)} buys, creator left out` },
    {
      label: "Pool wallets among them",
      value: intText(d.poolWallets),
      of: `of ${intText(d.buyers)}`,
      note: "wallets of confirmed cores' pools",
    },
    {
      label: `First-minute buys under $${BADGE_MEDIAN_BUY_MAX_USD}`,
      value: shareText(d.shareUnder1),
      note: d.core1ShareUnder1 !== null ? `core 1 launches: ${shareText(d.core1ShareUnder1)}` : "",
    },
  ];
  tiles.forEach((t, i) => {
    const x = P + i * (tw + gap);
    ctx.fillStyle = C.panel;
    roundRect(ctx, x, ty, tw, th, 12);
    ctx.fill();
    ctx.fillStyle = C.text2;
    ctx.font = `500 21px ${SANS}`;
    ctx.fillText(fit(ctx, t.label, tw - 48), x + 24, ty + 40);
    ctx.fillStyle = C.text;
    ctx.font = `700 60px ${SANS}`;
    ctx.fillText(t.value, x + 24, ty + 104);
    if (t.of) {
      const vw = ctx.measureText(t.value).width;
      ctx.fillStyle = C.text2;
      ctx.font = `400 24px ${SANS}`;
      ctx.fillText(t.of, x + 24 + vw + 12, ty + 104);
    }
    ctx.fillStyle = C.dim;
    ctx.font = `400 18px ${SANS}`;
    ctx.fillText(fit(ctx, t.note, tw - 48), x + 24, ty + 134);
  });

  // timeline strip: each first-minute buy by second, pool wallets in slot 2, size by USD (the card's scale, enlarged)
  const sx = P;
  const sy = 400;
  const sw = SHARE_W - 2 * P;
  const sh = 150;
  ctx.fillStyle = C.panel;
  roundRect(ctx, sx, sy, sw, sh, 12);
  ctx.fill();
  const ml = 22;
  const mr = 22;
  const base = sy + sh - 34;
  const top = sy + 20;
  const plotW = sw - ml - mr;
  const domain = LAUNCH_WINDOW_S + 1;
  const xAt = (t: number) => sx + ml + (t / domain) * plotW;
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 1;
  ctx.fillStyle = C.dim;
  ctx.font = `400 16px ${SANS}`;
  for (let t = 0; t <= LAUNCH_WINDOW_S; t += 10) {
    ctx.beginPath();
    ctx.moveTo(xAt(t), top);
    ctx.lineTo(xAt(t), base);
    ctx.stroke();
    ctx.textAlign = t === 0 ? "left" : t === LAUNCH_WINDOW_S ? "right" : "center";
    ctx.fillText(t === 0 ? "0 s" : t === LAUNCH_WINDOW_S ? `${t} s` : String(t), xAt(t), base + 24);
  }
  ctx.strokeStyle = C.line;
  ctx.beginPath();
  ctx.moveTo(sx + ml, base);
  ctx.lineTo(sx + ml + plotW, base);
  ctx.stroke();
  const scale = 1.45;
  const rMax = radius(1e4) * scale;
  const band = Math.max(4, base - top - 2 * rMax);
  const dots = d.timeline
    .map((b, i) => ({
      b,
      x: xAt(Math.min(LAUNCH_WINDOW_S, Math.max(0, b[0])) + 0.1 + hash01(i, 1) * 0.8),
      y: top + rMax + hash01(i, 2) * band,
      r: radius(b[1]) * scale,
    }))
    .sort((a, c) => c.r - a.r);
  for (const p of dots) {
    const pool = p.b[2] !== 0;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    if (p.b[1] === null) {
      ctx.strokeStyle = pool ? C.pool : C.other;
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = pool ? C.pool : C.other;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = C.panel;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  if (!dots.length) {
    ctx.fillStyle = C.dim;
    ctx.font = `400 20px ${SANS}`;
    ctx.textAlign = "center";
    ctx.fillText("No first-minute buys by wallets other than the creator", sx + sw / 2, (top + base) / 2 + 6);
  }

  // legend
  ctx.textAlign = "left";
  ctx.font = `400 18px ${SANS}`;
  let lx = P;
  const ly = 584;
  for (const [color, label] of [
    [C.pool, "pool wallets"],
    [C.other, "other wallets"],
  ] as const) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(lx + 7, ly - 6, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.text2;
    ctx.fillText(label, lx + 22, ly);
    lx += 22 + ctx.measureText(label).width + 28;
  }
  ctx.fillStyle = C.text2;
  ctx.fillText("dot size: buy in USD", lx, ly);

  // footer: source and attribution
  ctx.fillStyle = C.dim;
  ctx.font = `400 18px ${SANS}`;
  ctx.fillText(`Read from the Solana chain · ${ATTRIBUTION}`, P, 632);
  const day = utcDay(d.t0Epoch);
  if (day) {
    ctx.textAlign = "right";
    ctx.fillText(`First transaction ${day} (UTC)`, SHARE_W - P, 632);
  }
}

/** The site's default social image: name, what it is, attribution. */
export function drawSiteImage(canvas: HTMLCanvasElement, lines: { title: string; lede: string; sub: string }) {
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const P = 80;
  ctx.fillStyle = C.surface;
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  // a field of dots in the two timeline colours, deterministic
  for (let i = 0; i < 520; i++) {
    const x = 700 + hash01(i, 11) * 470;
    const y = 40 + hash01(i, 12) * 600;
    const near = Math.hypot(x - 935, y - 330) < 170 + 50 * hash01(i, 13);
    ctx.globalAlpha = near ? 0.85 : 0.35;
    ctx.fillStyle = near ? C.pool : C.other;
    ctx.beginPath();
    ctx.arc(x, y, 2.5 + hash01(i, 14) * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.accent;
  ctx.font = `700 84px ${SANS}`;
  ctx.textAlign = "left";
  ctx.fillText(lines.title, P, 250);
  const wrap = (text: string, y: number, size: number, color: string, max: number) => {
    ctx.fillStyle = color;
    ctx.font = `400 ${size}px ${SANS}`;
    const words = text.split(" ");
    let line = "";
    for (const w of words) {
      const t = line ? `${line} ${w}` : w;
      if (ctx.measureText(t).width > max && line) {
        ctx.fillText(line, P, y);
        y += size * 1.3;
        line = w;
      } else line = t;
    }
    if (line) ctx.fillText(line, P, y);
    return y + size * 1.3;
  };
  const y = wrap(lines.lede, 330, 34, C.text, 560);
  wrap(lines.sub, y + 10, 22, C.text2, 560);
  ctx.fillStyle = C.dim;
  ctx.font = `400 20px ${SANS}`;
  ctx.fillText(ATTRIBUTION, P, 610);
}

export function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no image"))), "image/png"));
}
