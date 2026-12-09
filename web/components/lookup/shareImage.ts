// X4: the share image, drawn on a canvas at X's large-card size (1200 x 675). Used by ./ShareCard.tsx (copy / download)
// and by web/app/share/[token]/ (the static og images, web/scripts/og-images.mjs). Names passed in are already masked
// (scripts/mask-names.mjs at build time, or the local server for live reads); this file never sees an unmasked name.
import { SLOTS } from "@/lib/colors";
import { ATTRIBUTION, SITE_NAME } from "@/lib/dataset";
import { usdPow10 } from "@/lib/format";
import { BADGE_MEDIAN_BUY_MAX_USD, LAUNCH_WINDOW_S } from "@/lib/rules";
import { radius } from "./LaunchTimeline";
import { dayText, intText, moneyText, shareText } from "./fmt";
import type { TimelineBuy } from "./types";

export const SHARE_W = 1200;
export const SHARE_H = 675;

/** The card's sellable-liquidity line: the main pool's SOL, USDC or USDT side against its reported liquidity. */
export type ShareLiquidity = {
  /** USD on the SOL, USDC or USDT side; 0 when the pool has no such side */
  quote: number | null;
  quoteToken: string | null;
  reported: number | null;
  noSide: boolean;
  /** snapshot day, YYYY-MM-DD */
  asOf: string | null;
};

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
  /** drawn instead of the first-minute numbers when no wallet other than the creator bought in the first minute */
  liquidity: ShareLiquidity | null;
  /** "Uses the name of X (SYM), a coin listed on CoinGecko at a different Solana address." or null */
  nameLine: string | null;
};

/** The liquidity image replaces "0 / 0 of 0 / --" for a first minute without buyers. */
export const isLiquidityImage = (d: ShareData) => d.buyers === 0 && !!d.liquidity && d.liquidity.reported !== null;

/** Alt text for the image drawn from `d`. */
export function shareAlt(d: ShareData | null): string {
  if (d && isLiquidityImage(d)) {
    return "Share image: the token's name, its main pool's reported liquidity against the part on the SOL, USDC or USDT side, and its first-minute buyers (none besides the creator).";
  }
  return "Share image: the token's name, its first-minute buyers, regulars of confirmed cores among them, the share of buys under one dollar, and the first minute as dots.";
}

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

type Tile = { label: string; value: string; of?: string; note: string };

function drawTiles(ctx: CanvasRenderingContext2D, P: number, tiles: Tile[]) {
  const gap = 24;
  const tw = (SHARE_W - 2 * P - 2 * gap) / 3;
  const ty = 222;
  const th = 150;
  ctx.textAlign = "left";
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
    ctx.fillText(fit(ctx, t.value, tw - 48), x + 24, ty + 104);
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
}

/**
 * The card's sellable-liquidity line for a first minute without buyers: reported liquidity against the SOL, USDC or
 * USDT side as two bars on one log axis, the name line (borrowed names) under them.
 */
function drawLiquidity(ctx: CanvasRenderingContext2D, P: number, d: ShareData) {
  const lq = d.liquidity!;
  const side = lq.quoteToken ? `${lq.quoteToken} side` : "SOL, USDC or USDT side";
  const q = lq.noSide ? 0 : lq.quote;
  const rep = lq.reported;
  drawTiles(ctx, P, [
    { label: "Reported liquidity", value: moneyText(rep).text, note: "main pool, as the pool reports it" },
    {
      label: `Sellable: ${side}`,
      value: moneyText(q).text,
      note: lq.noSide ? "the main pool has no such side" : "what a seller can be paid out of",
    },
    { label: "First-minute buyers", value: intText(d.buyers), note: "no wallet other than the creator" },
  ]);

  // bars on one log axis (powers of ten), so a few dollars and many millions fit on one line
  const sx = P;
  const sy = 400;
  const sw = SHARE_W - 2 * P;
  const sh = 150;
  ctx.fillStyle = C.panel;
  roundRect(ctx, sx, sy, sw, sh, 12);
  ctx.fill();
  const ml = 250;
  const mr = 150;
  const x0 = sx + ml;
  const plotW = sw - ml - mr;
  const vals = [rep, q].filter((v): v is number => typeof v === "number" && v > 0);
  const lo = Math.min(-2, ...vals.map((v) => Math.floor(Math.log10(v))));
  const hi = Math.max(lo + 2, ...vals.map((v) => Math.ceil(Math.log10(v))));
  const xAt = (v: number) => x0 + ((Math.log10(v) - lo) / (hi - lo)) * plotW;
  const base = sy + sh - 36;
  const stepK = Math.max(1, Math.ceil((hi - lo) / 8));
  ctx.lineWidth = 1;
  ctx.font = `400 16px ${SANS}`;
  ctx.textAlign = "center";
  for (let k = lo; k <= hi; k += stepK) {
    ctx.strokeStyle = C.grid;
    ctx.beginPath();
    ctx.moveTo(xAt(10 ** k), sy + 16);
    ctx.lineTo(xAt(10 ** k), base);
    ctx.stroke();
    ctx.fillStyle = C.dim;
    ctx.fillText(usdPow10(k), xAt(10 ** k), base + 24);
  }
  ctx.textAlign = "left";
  ctx.fillText("log scale", sx + 24, base + 24);
  const rows: { label: string; v: number | null; color: string }[] = [
    { label: "Reported", v: rep, color: C.text2 },
    { label: `Sellable (${side})`, v: q, color: C.accent },
  ];
  rows.forEach((row, i) => {
    const cy = sy + 38 + i * 38;
    ctx.fillStyle = C.text2;
    ctx.font = `500 18px ${SANS}`;
    ctx.textAlign = "left";
    ctx.fillText(fit(ctx, row.label, ml - 40), sx + 24, cy + 6);
    const end = row.v && row.v > 0 ? xAt(row.v) : x0;
    if (end > x0) {
      ctx.fillStyle = row.color;
      roundRect(ctx, x0, cy - 10, end - x0, 20, 4);
      ctx.fill();
    }
    ctx.fillStyle = C.text;
    ctx.font = `700 20px ${SANS}`;
    ctx.fillText(moneyText(row.v).text, end + 12, cy + 7);
  });

  // under the bars: the name line for a borrowed name, else the sellable share of the reported figure
  const share = q !== null && rep ? q / rep : null;
  const line = d.nameLine ?? (share !== null ? `The ${side} is ${shareText(share)} of the reported figure.` : "");
  ctx.fillStyle = C.text2;
  ctx.font = `400 19px ${SANS}`;
  ctx.textAlign = "left";
  ctx.fillText(fit(ctx, line, SHARE_W - 2 * P), P, 590);
}

/** Draws the share image for one token's first minute (or, with no first-minute buyers, its liquidity line). */
export function drawShareImage(canvas: HTMLCanvasElement, d: ShareData) {
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const P = 64;
  const liqImage = isLiquidityImage(d);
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
  ctx.fillText(
    liqImage
      ? `Main pool liquidity${d.liquidity?.asOf ? `, saved ${dayText(d.liquidity.asOf)}` : ""}`
      : `First ${LAUNCH_WINDOW_S} seconds after the first transaction`,
    SHARE_W - P,
    76,
  );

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

  if (liqImage) {
    drawLiquidity(ctx, P, d);
    drawFooter(ctx, P, d);
    return;
  }

  // three headline numbers
  drawTiles(ctx, P, [
    { label: "First-minute buyers", value: intText(d.buyers), note: `${intText(d.buys)} buys, creator left out` },
    {
      label: "Regulars among them",
      value: intText(d.poolWallets),
      of: `of ${intText(d.buyers)}`,
      note: "regulars of confirmed cores",
    },
    {
      label: `First-minute buys under $${BADGE_MEDIAN_BUY_MAX_USD}`,
      value: shareText(d.shareUnder1),
      note: d.core1ShareUnder1 !== null ? `core 1 launches: ${shareText(d.core1ShareUnder1)}` : "",
    },
  ]);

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
    [C.pool, "regulars"],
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

  drawFooter(ctx, P, d);
}

/** Footer: source and attribution, and the day of the first transaction. */
function drawFooter(ctx: CanvasRenderingContext2D, P: number, d: ShareData) {
  ctx.fillStyle = C.dim;
  ctx.font = `400 18px ${SANS}`;
  ctx.textAlign = "left";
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
