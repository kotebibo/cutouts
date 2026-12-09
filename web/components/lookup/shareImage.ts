// X4: the share image, drawn on a canvas at X's large-card size (1200 x 675). Used by ./ShareCard.tsx (copy / download)
// and by web/app/share/[token]/ (the static og images, web/scripts/og-images.mjs). Names passed in are already masked
// (scripts/mask-names.mjs at build time, or the local server for live reads); this file never sees an unmasked name.
import { ATTRIBUTION, SITE_NAME } from "@/lib/dataset";
import { usdPow10 } from "@/lib/format";
import { BADGE_MEDIAN_BUY_MAX_USD, LAUNCH_WINDOW_S } from "@/lib/rules";
import { hash01 as jitter, needleFrac } from "@/components/observatory/needle";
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

// The observatory record's tokens (app/globals.css, DESIGN.md): paper, carbon ink, the recording-red pen for regulars,
// graphite for other wallets (the timeline's inks, LaunchTimeline.tsx).
const C = {
  surface: "#eef1ec",
  panel: "#f8f9f6",
  line: "#9fb0a4",
  rule: "#cfd8d0",
  text: "#1b1f1d",
  text2: "#47504b",
  dim: "#5c6660",
  accent: "#c2301c",
  grid: "#cfd8d0",
  pool: "#c2301c",
  other: "#7f8881",
};
// the site's faces (next/font family names, read from the root's custom properties when drawing in the page)
let SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
let DISPLAY = SANS;
let MONO = 'ui-monospace, "Cascadia Mono", Consolas, monospace';
function setFaces() {
  if (typeof document === "undefined") return;
  const css = getComputedStyle(document.documentElement);
  const f = (v: string) => css.getPropertyValue(v).trim();
  if (f("--font-barlow")) SANS = `${f("--font-barlow")}, system-ui, sans-serif`;
  if (f("--font-barlow-sc")) DISPLAY = `${f("--font-barlow-sc")}, ${SANS}`;
  if (f("--font-martian")) MONO = `${f("--font-martian")}, ui-monospace, monospace`;
}
/** Resolves when the faces the images use are loaded (canvas text does not wait for web fonts by itself). */
export async function shareFontsReady(): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  setFaces();
  const want = [`500 21px ${SANS}`, `400 18px ${SANS}`, `600 56px ${DISPLAY}`, `700 30px ${DISPLAY}`, `400 56px ${MONO}`];
  await Promise.all(want.map((w) => document.fonts.load(w).catch(() => null)));
  await document.fonts.ready;
}

/** The record's mark (SiteHeader.tsx): four needle strokes on a base line, the third in red. */
function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, k: number) {
  ctx.strokeStyle = C.text;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 0.8 * k;
  ctx.beginPath();
  ctx.moveTo(x, y + 8 * k);
  ctx.lineTo(x + 22 * k, y + 8 * k);
  ctx.stroke();
  ctx.globalAlpha = 1;
  for (const [sx, y0, y1, red] of [
    [4, 4.5, 11.5, false],
    [8.5, 6, 10, false],
    [13, 1, 15, true],
    [17.5, 5.5, 10.5, false],
  ] as const) {
    ctx.strokeStyle = red ? C.accent : C.text;
    ctx.lineWidth = (red ? 1.9 : 1.6) * k;
    ctx.beginPath();
    ctx.moveTo(x + sx * k, y + y0 * k);
    ctx.lineTo(x + sx * k, y + y1 * k);
    ctx.stroke();
  }
}
function drawWordmark(ctx: CanvasRenderingContext2D, x: number, baseline: number) {
  drawMark(ctx, x, baseline - 23, 1.5);
  ctx.fillStyle = C.text;
  ctx.font = `700 27px ${DISPLAY}`;
  ctx.textAlign = "left";
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "4px";
  ctx.fillText(SITE_NAME.toUpperCase(), x + 46, baseline);
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "0px";
}
/** A sheet laid on the page: paper fill, a rule round it, an ink rule on top. */
function sheet(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = C.panel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = C.text;
  ctx.fillRect(x, y, w, 3);
}
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;

function fit(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > max) t = t.slice(0, -1);
  return `${t}…`;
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
    ctx.fillStyle = C.text;
    ctx.fillRect(x, ty, tw, 2);
    ctx.fillStyle = C.rule;
    ctx.fillRect(x, ty + th, tw, 1);
    ctx.fillStyle = C.dim;
    ctx.font = `500 21px ${SANS}`;
    ctx.fillText(fit(ctx, t.label, tw - 8), x, ty + 38);
    ctx.fillStyle = C.text;
    ctx.font = `400 54px ${MONO}`;
    ctx.fillText(fit(ctx, t.value, tw - 8), x, ty + 104);
    if (t.of) {
      const vw = ctx.measureText(t.value).width;
      ctx.fillStyle = C.text2;
      ctx.font = `400 24px ${SANS}`;
      ctx.fillText(t.of, x + vw + 12, ty + 104);
    }
    ctx.fillStyle = C.text2;
    ctx.font = `400 18px ${SANS}`;
    ctx.fillText(fit(ctx, t.note, tw - 8), x, ty + 134);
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
  sheet(ctx, sx, sy, sw, sh);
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
    { label: "Reported", v: rep, color: C.other },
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
      ctx.fillRect(x0, cy - 10, end - x0, 20);
    }
    ctx.fillStyle = C.text;
    ctx.font = `400 19px ${MONO}`;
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
  setFaces();
  const liqImage = isLiquidityImage(d);
  ctx.fillStyle = C.surface;
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  ctx.textBaseline = "alphabetic";

  // header: the mark and name, what the image shows
  drawWordmark(ctx, P, 76);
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
  ctx.font = `600 56px ${DISPLAY}`;
  ctx.fillText(fit(ctx, d.name ?? `Token ${short(d.token)}`, SHARE_W - 2 * P), P, 152);
  ctx.fillStyle = C.text2;
  ctx.font = `400 19px ${MONO}`;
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
  sheet(ctx, sx, sy, sw, sh);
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
  ctx.font = `400 14px ${MONO}`;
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
  // the first minute as a pen trace (components/observatory/needle.ts): a stroke per buy at its second, height by USD
  // on the sheet's log scale, alternating up and down in time order; regulars in red over graphite
  const mid = (top + base) / 2;
  const swing = (base - top) / 2 - 4;
  ctx.strokeStyle = C.text;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sx + ml, mid);
  ctx.lineTo(sx + ml + plotW, mid);
  ctx.stroke();
  ctx.globalAlpha = 1;
  const dots = d.timeline
    .map((b, i) => ({ b, i }))
    .sort((p, q) => p.b[0] - q.b[0] || p.i - q.i)
    .map(({ b, i }, k) => ({
      b,
      x: xAt(Math.min(LAUNCH_WINDOW_S, Math.max(0, b[0])) + 0.1 + jitter(i, 1) * 0.8),
      dy: needleFrac(b[1]) * swing * (k % 2 === 0 ? -1 : 1),
    }));
  for (const pool of [false, true]) {
    for (const p of dots) {
      if ((p.b[2] !== 0) !== pool) continue;
      ctx.strokeStyle = pool ? C.pool : C.other;
      ctx.lineWidth = pool ? 2.2 : 1.8;
      ctx.setLineDash(p.b[1] === null ? [2, 2] : []);
      ctx.beginPath();
      ctx.moveTo(p.x, mid);
      ctx.lineTo(p.x, mid + p.dy);
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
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
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx + 5, ly - 16);
    ctx.lineTo(lx + 5, ly + 2);
    ctx.stroke();
    ctx.fillStyle = C.text2;
    ctx.fillText(label, lx + 18, ly);
    lx += 18 + ctx.measureText(label).width + 28;
  }
  ctx.fillStyle = C.text2;
  ctx.fillText("stroke height: buy in USD (log scale)", lx, ly);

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

/** One launch on the landing's helicorder sheet (/data/hero_helicorder.json, analysis/n18_hero.py): each first-minute
 *  buy as [second, USD, kind], kind 2 = the one wallet, 1 = another regular, 0 = other wallets. */
export type SheetRow = { buys: [number, number, number][] };

/** The site's default social image: the mark and name, the headline, what it is; on the right the landing's helicorder
 *  sheet drawn from its data (one row per launch, regulars in red, the one wallet's buy capped). */
export function drawSiteImage(
  canvas: HTMLCanvasElement,
  lines: { title: string; lede: string; sub: string; headline?: string },
  sheetRows: SheetRow[] = [],
) {
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  setFaces();
  const P = 72;
  ctx.fillStyle = C.surface;
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);

  // the sheet (right): ruled rows, needle strokes
  const sx = 676;
  const sy = 64;
  const sw = SHARE_W - sx - 48;
  const sh = SHARE_H - sy - 64;
  sheet(ctx, sx, sy, sw, sh);
  const left = sx + 26;
  const right = sx + sw - 18;
  ctx.strokeStyle = C.grid;
  ctx.lineWidth = 1;
  for (let k = 0; k <= 6; k++) {
    const x = left + ((right - left) * k) / 6;
    ctx.beginPath();
    ctx.moveTo(x + 0.5, sy + 18);
    ctx.lineTo(x + 0.5, sy + sh - 12);
    ctx.stroke();
  }
  ctx.strokeStyle = C.accent;
  ctx.beginPath();
  ctx.moveTo(left + 0.5, sy + 18);
  ctx.lineTo(left + 0.5, sy + sh - 12);
  ctx.stroke();
  // the sheet's rows, as the landing draws them (components/observatory/Helicorder.tsx): x = second, stroke height = buy
  // size on a log scale ($0.0001 a stub, $1,000 the full swing), alternating up and down
  const rows = sheetRows.length;
  const pitch = rows ? (sh - 44) / rows : 0;
  const ampMax = Math.min(5.5, pitch * 0.48);
  const amp = (usd: number) => Math.min(1, Math.max(0.12, (Math.log10(Math.max(usd, 1e-4)) + 4) / 7)) * ampMax;
  const xs = (sec: number) => left + (Math.min(Math.max(sec, 0), LAUNCH_WINDOW_S) / LAUNCH_WINDOW_S) * (right - left);
  // as on the landing: other regulars a step down in red, the one wallet's first buy per row a ringed mark on the
  // baseline, its marks joined row to row by a red thread
  const marks: [number, number][] = [];
  sheetRows.forEach((row, r) => {
    const y = sy + 30 + r * pitch;
    ctx.strokeStyle = C.text;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
    let marked = false;
    row.buys.forEach(([sec, usd, kind], j) => {
      const a = amp(usd) * (j % 2 === 0 ? -1 : 1);
      ctx.strokeStyle = kind ? C.pool : C.text;
      ctx.globalAlpha = kind ? 0.62 : 0.5;
      ctx.lineWidth = kind ? 0.9 : 0.8;
      ctx.beginPath();
      ctx.moveTo(xs(sec), y);
      ctx.lineTo(xs(sec), y + a);
      ctx.stroke();
      if (kind === 2 && !marked) {
        marks.push([xs(sec), y]);
        marked = true;
      }
    });
    ctx.globalAlpha = 1;
  });
  if (marks.length) {
    ctx.strokeStyle = C.pool;
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    marks.forEach(([mx, my], k) => (k ? ctx.lineTo(mx, my) : ctx.moveTo(mx, my)));
    ctx.stroke();
    ctx.globalAlpha = 1;
    for (const [mx, my] of marks) {
      ctx.fillStyle = C.pool;
      ctx.strokeStyle = C.panel;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(mx, my, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // the record (left): mark and name, headline, lede
  drawWordmark(ctx, P, 112);
  const wrap = (text: string, y: number, size: number, color: string, max: number, font: string, lead = 1.3) => {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = "left";
    const words = text.split(" ");
    let line = "";
    for (const w of words) {
      const t = line ? `${line} ${w}` : w;
      if (ctx.measureText(t).width > max && line) {
        ctx.fillText(line, P, y);
        y += size * lead;
        line = w;
      } else line = t;
    }
    if (line) ctx.fillText(line, P, y);
    return y + size * lead;
  };
  const head = lines.headline ?? lines.title;
  let y = wrap(head, 232, 66, C.text, 548, `600 66px ${DISPLAY}`, 1.0);
  y = wrap(lines.lede, y + 24, 27, C.text2, 540, `400 27px ${SANS}`, 1.35);
  wrap(lines.sub, y + 4, 21, C.dim, 540, `400 21px ${SANS}`, 1.35);
  ctx.fillStyle = C.dim;
  ctx.font = `400 19px ${SANS}`;
  ctx.fillText(ATTRIBUTION, P, SHARE_H - 64);
}

export function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no image"))), "image/png"));
}
