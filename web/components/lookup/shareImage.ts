// X4: the share image, drawn on a canvas at X's large-card size (1200 x 675). Used by ./ShareCard.tsx (copy / download)
// and by web/app/share/[token]/ (the static og images, web/scripts/og-images.mjs). Names passed in are already masked
// (scripts/mask-names.mjs at build time, or the local server for live reads); this file never sees an unmasked name.
// Drawn in the Cutouts brand (owner's brief, 9 Dec 2026): cut paper on the dark ground, flat hard-edged single-colour
// shapes, no gradients, glows or shadows. Amber is only ever the regulars; new faces are light-blue outlines.
import { ATTRIBUTION, SITE_NAME } from "@/lib/dataset";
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

/** The liquidity numbers replace "0 of 0" for a first minute without buyers besides the creator. */
export const isLiquidityImage = (d: ShareData) => d.buyers === 0 && !!d.liquidity && d.liquidity.reported !== null;

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;
const sideName = (lq: ShareLiquidity) => (lq.quoteToken ? `${lq.quoteToken} side` : "SOL, USDC or USDT side");

/** Alt text for the image drawn from `d`. */
export function shareAlt(d: ShareData | null): string {
  if (!d) return "Share image: how many of a token's first-minute buyers were regulars, drawn as a paper chain.";
  const who = d.name ?? `the token ${short(d.token)}`;
  if (d.buyers === 0) {
    const lq = d.liquidity;
    const liq =
      lq && lq.reported !== null
        ? ` Its main pool reports ${moneyText(lq.reported).label} of liquidity; the ${sideName(lq)} holds ${moneyText(lq.noSide ? 0 : lq.quote).label}.`
        : "";
    return `Share image for ${who}: no first-minute buyers besides the creator, and a paper chain left as outlines.${liq}`;
  }
  return `Share image for ${who}: ${intText(d.poolWallets)} of ${intText(d.buyers)} first-minute buyers were regulars, drawn as a paper chain of solid yellow figures for the regulars' share and outlined figures for new faces.`;
}

// The sticker album's cover (app/globals.css): the navy cover as the ground, its rule, three text tints, the "got" yellow
// for regulars (and the mark), and a light blue for the new faces' outlines on navy.
const C = {
  ground: "#121638",
  border: "#2B3366",
  text: "#E9ECFF",
  text2: "#B9C0E6",
  text3: "#9DA5D1",
  amber: "#FFD31A",
  blue: "#9FC2FF",
};

// The site's faces (next/font family names, read from the custom properties app/layout.tsx sets on <html>): Big
// Shoulders for headlines and big numbers, Atkinson Hyperlegible Next for the rest, JetBrains Mono only for addresses.
let SANS = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
let DISPLAY = `"Space Grotesk", ${SANS}`;
let MONO = '"JetBrains Mono", ui-monospace, "Cascadia Mono", Consolas, monospace';
function setFaces() {
  if (typeof document === "undefined") return;
  const css = getComputedStyle(document.documentElement);
  const f = (v: string) => css.getPropertyValue(v).trim();
  if (f("--font-face-body")) SANS = `${f("--font-face-body")}, system-ui, sans-serif`;
  if (f("--font-face-display")) DISPLAY = `${f("--font-face-display")}, ${SANS}`;
  if (f("--font-face-mono")) MONO = `${f("--font-face-mono")}, ui-monospace, monospace`;
}
/** Resolves when the faces the images use are loaded (canvas text does not wait for web fonts by itself). */
export async function shareFontsReady(): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;
  setFaces();
  const want = [`700 96px ${DISPLAY}`, `400 20px ${SANS}`, `500 20px ${SANS}`, `600 20px ${SANS}`, `400 20px ${MONO}`];
  await Promise.all(want.map((w) => document.fonts.load(w).catch(() => null)));
  await document.fonts.ready;
}

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string };

/** Tracking for display type, where the browser supports it on canvas (measureText follows it). */
function track(ctx: Ctx, px: number) {
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${px}px`;
}

function fit(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > max) t = t.slice(0, -1);
  return `${t}…`;
}

/** Splits `text` into as few lines as fit `max` px in the current font; two lines are balanced (the split with the
 *  shorter longest line), so a short last word is not left on a line of its own. */
function balancedLines(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(" ");
  const rows: string[] = [];
  let line = "";
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > max && line) {
      rows.push(line);
      line = w;
    } else line = t;
  }
  if (line) rows.push(line);
  if (rows.length !== 2) return rows;
  let best = rows;
  let bestW = Math.max(...rows.map((r) => ctx.measureText(r).width));
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const w = Math.max(...pair.map((r) => ctx.measureText(r).width));
    if (w <= max && w < bestW) {
      best = pair;
      bestW = w;
    }
  }
  return best;
}

/** Largest size up to `size` at which `text` in Space Grotesk 700 fits `max` px; sets the font and its tracking. */
function fitDisplay(ctx: Ctx, text: string, size: number, max: number): number {
  let s = size;
  for (let i = 0; i < 4; i++) {
    ctx.font = `700 ${s}px ${DISPLAY}`;
    track(ctx, -0.02 * s);
    const w = ctx.measureText(text).width;
    if (w <= max) break;
    s = Math.floor((s * max) / w);
  }
  return s;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function utcDay(epoch: number | null): string | null {
  if (!epoch) return null;
  const d = new Date(epoch * 1000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

// ---------- the paper doll (components/ui/Logo.tsx, viewBox 0 0 44 18)

/** One figure in the mark's units: a head circle r 2.8 at y 3.3, a body 6.8 x 11.2 at y 6.4 with radius 3.4; figures
 *  stand 15 units apart, joined by one arm strip at y 7.2, 2.6 tall, which reaches 6.5 units past the outer figures. */
const DOLL = { pitch: 15, reach: 6.5, headY: 3.3, headR: 2.8, bodyY: 6.4, bodyW: 6.8, bodyH: 11.2, bodyR: 3.4, armY: 7.2, armH: 2.6, h: 18 };

/** A rounded rectangle as its own clockwise subpath (so subpaths fill as a union). */
function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  if (w <= 0 || h <= 0) return;
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.moveTo(x + q, y);
  ctx.arcTo(x + w, y, x + w, y + h, q);
  ctx.arcTo(x + w, y + h, x, y + h, q);
  ctx.arcTo(x, y + h, x, y, q);
  ctx.arcTo(x, y, x + w, y, q);
  ctx.closePath();
}

/**
 * Adds a run of figures to the current path: figures centred at `cxs` (mark units from x0) and one arm strip from `armL`
 * to `armR`, scaled by `k`, every edge pulled in by `inset` px (the inner edge of an outlined run).
 */
function dollPath(ctx: CanvasRenderingContext2D, x0: number, y0: number, k: number, cxs: number[], armL: number, armR: number, inset = 0) {
  const i = inset;
  rrect(ctx, x0 + armL * k + i, y0 + DOLL.armY * k + i, (armR - armL) * k - 2 * i, DOLL.armH * k - 2 * i, (DOLL.armH * k) / 2 - i);
  for (const cx of cxs) {
    const X = x0 + cx * k;
    const r = DOLL.headR * k - i;
    if (r > 0) {
      ctx.moveTo(X + r, y0 + DOLL.headY * k);
      ctx.arc(X, y0 + DOLL.headY * k, r, 0, Math.PI * 2);
    }
    rrect(ctx, X - (DOLL.bodyW * k) / 2 + i, y0 + DOLL.bodyY * k + i, DOLL.bodyW * k - 2 * i, DOLL.bodyH * k - 2 * i, DOLL.bodyR * k - i);
  }
}

/** A run drawn solid, or hollow: the outline colour fills the run's shape, then the ground fills it again pulled in by
 *  `line` px, leaving one flat outline of the whole run (heads, bodies and strip as one cut piece). */
function drawRun(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  k: number,
  cxs: number[],
  armL: number,
  armR: number,
  style: { fill: string } | { outline: string; ground: string; line: number },
) {
  ctx.beginPath();
  dollPath(ctx, x0, y0, k, cxs, armL, armR);
  ctx.fillStyle = "fill" in style ? style.fill : style.outline;
  ctx.fill("nonzero");
  if ("fill" in style) return;
  ctx.beginPath();
  dollPath(ctx, x0, y0, k, cxs, armL, armR, style.line);
  ctx.fillStyle = style.ground;
  ctx.fill("nonzero");
}

/** The Cutouts mark at (x, y), `k` px per unit: three figures on one strip, flat amber. */
function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, k: number) {
  drawRun(ctx, x, y, k, [7, 22, 37], 0.5, 43.5, { fill: C.amber });
}

/** The mark and the name as in the masthead (Space Grotesk 700), the name centred on the mark. */
function drawWordmark(ctx: Ctx, x: number, y: number, k: number) {
  drawMark(ctx, x, y, k);
  ctx.fillStyle = C.text;
  ctx.font = `700 ${Math.round(20 * k)}px ${DISPLAY}`;
  track(ctx, -0.2 * k);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(SITE_NAME, x + 54 * k, y + 9 * k);
  const right = x + 54 * k + ctx.measureText(SITE_NAME).width;
  track(ctx, 0);
  ctx.textBaseline = "alphabetic";
  return right;
}

/** Figures in a token image's chain. One figure per first-minute buyer would not fit, so the chain shows a share. */
export const CHAIN_FIGURES = 40;

/**
 * How many of the chain's CHAIN_FIGURES figures are amber (the rest are outlined new faces). The split: regulars divided
 * by first-minute buyers (the two numbers printed on the image), times CHAIN_FIGURES, rounded to the nearest whole figure
 * (a half rounds up). Two clamps keep rounding from erasing a side: any regular at all gives at least 1 amber figure, and
 * any buyer who is not a regular leaves at least 1 outlined figure. 379 of 395, for example: 38.4, so 38 amber and 2
 * outlined. No buyers: 0, an all-outline chain. This count is only drawn, never printed on the image.
 */
export function amberFigures(regulars: number, buyers: number, n = CHAIN_FIGURES): number {
  if (!(buyers > 0) || !(regulars > 0)) return 0;
  const r = Math.min(regulars, buyers);
  let a = Math.round((r / buyers) * n);
  if (a < 1) a = 1;
  if (r < buyers && a > n - 1) a = n - 1;
  return a;
}

/** Width in mark units of a chain of `n` figures, strip end to strip end. */
const chainUnits = (n: number) => DOLL.pitch * (n - 1) + 2 * DOLL.reach;

/**
 * A chain of `n` figures, strip end to strip end from x0, `amber` of them solid amber from the left, the rest a second
 * piece in `outline` (hollow). The two pieces meet halfway between figures with a hairline cut between them.
 */
function drawChain(ctx: CanvasRenderingContext2D, x0: number, y0: number, k: number, n: number, amber: number, outline: string) {
  const cx = (i: number) => DOLL.reach + DOLL.pitch * i;
  const end = chainUnits(n);
  const cut = 1.2 / k; // 1.2 px between the pieces
  const idx = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, j) => cx(from + j));
  if (amber > 0) {
    const r = amber >= n ? end : cx(amber - 1) + DOLL.pitch / 2 - cut / 2;
    drawRun(ctx, x0, y0, k, idx(0, Math.min(amber, n)), 0, r, { fill: C.amber });
  }
  if (amber < n) {
    const l = amber <= 0 ? 0 : cx(amber) - DOLL.pitch / 2 + cut / 2;
    drawRun(ctx, x0, y0, k, idx(Math.max(0, amber), n), l, end, { outline, ground: C.ground, line: Math.max(1.5, 0.8 * k) });
  }
}

/** One figure with its arm stubs, as a key swatch. */
function drawKeyDoll(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, solid: boolean) {
  const style = solid ? { fill: C.amber } : { outline: C.blue, ground: C.ground, line: Math.max(1.5, 0.8 * k) };
  drawRun(ctx, x, y, k, [DOLL.reach], 0, 2 * DOLL.reach, style);
}

// ---------- the per-token image

const P = 64;
const HEAD_Y = 50; // top of the mark
const RULE_Y = 584; // the footer's rule
const FOOT_Y = 626; // the footer's baseline

/** Header: the mark and name on the left; the token's name (small) and short address (mono) on the right. */
function drawHeader(ctx: Ctx, d: ShareData) {
  const k = 1.8;
  const wordRight = drawWordmark(ctx, P, HEAD_Y, k);
  const mid = HEAD_Y + 9 * k;
  ctx.textBaseline = "middle";
  ctx.textAlign = "right";
  ctx.fillStyle = C.text3;
  ctx.font = `400 21px ${MONO}`;
  const addr = short(d.token);
  ctx.fillText(addr, SHARE_W - P, mid);
  let x = SHARE_W - P - ctx.measureText(addr).width - 16;
  const room = x - wordRight - 48;
  if (d.name) {
    const sym = d.symbol && d.symbol !== d.name ? d.symbol : null;
    ctx.font = `500 22px ${SANS}`;
    const symW = sym ? ctx.measureText(sym).width + 10 : 0;
    if (sym && symW < room / 3) {
      ctx.fillStyle = C.text3;
      ctx.fillText(sym, x, mid);
      x -= symW;
    }
    ctx.fillStyle = C.text;
    ctx.font = `600 24px ${SANS}`;
    ctx.fillText(fit(ctx, d.name, x - wordRight - 48), x, mid);
  }
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
}

/** Footer: a rule, where the numbers come from with the attribution, and the day of the first transaction. */
function drawFooter(ctx: CanvasRenderingContext2D, d: ShareData) {
  ctx.fillStyle = C.border;
  ctx.fillRect(P, RULE_Y, SHARE_W - 2 * P, 1);
  ctx.fillStyle = C.text3;
  ctx.font = `400 19px ${SANS}`;
  ctx.textAlign = "left";
  ctx.fillText(`Read from the Solana chain · ${ATTRIBUTION}`, P, FOOT_Y);
  const day = utcDay(d.t0Epoch);
  if (day) {
    ctx.textAlign = "right";
    ctx.fillText(`First transaction ${day} (UTC)`, SHARE_W - P, FOOT_Y);
    ctx.textAlign = "left";
  }
}

/** The chain at the image's text width: CHAIN_FIGURES figures, strip end to strip end from P to SHARE_W - P. */
const CHAIN_K = (SHARE_W - 2 * P) / chainUnits(CHAIN_FIGURES);

/**
 * The first minute without buyers besides the creator: said plainly, the chain left as outlines (in the quiet grey, as
 * there are no new faces either), and the main pool's reported and sellable liquidity as of its saved day.
 */
function drawNoBuyers(ctx: Ctx, d: ShareData) {
  const head = "No first-minute buyers";
  fitDisplay(ctx, head, 104, SHARE_W - 2 * P);
  ctx.fillStyle = C.text;
  ctx.fillText(head, P, 206);
  track(ctx, 0);
  ctx.fillStyle = C.text2;
  ctx.font = `500 32px ${SANS}`;
  ctx.fillText("besides the creator", P, 260);

  drawChain(ctx, P, 300, CHAIN_K, CHAIN_FIGURES, 0, C.text3);

  const lq = d.liquidity;
  if (!lq || lq.reported === null) {
    if (d.nameLine) {
      ctx.fillStyle = C.text2;
      ctx.font = `400 21px ${SANS}`;
      ctx.fillText(fit(ctx, d.nameLine, SHARE_W - 2 * P), P, 400);
    }
    return;
  }
  const q = lq.noSide ? 0 : lq.quote;
  const rep = lq.reported;
  const share = q !== null && rep ? q / rep : null;
  ctx.fillStyle = C.text3;
  ctx.font = `500 20px ${SANS}`;
  ctx.fillText(`Main pool liquidity${lq.asOf ? `, saved ${dayText(lq.asOf)}` : ""}`, P, 398);
  const cols: { value: string; label: string }[] = [
    { value: moneyText(rep).text, label: "Reported" },
    { value: moneyText(q).text, label: lq.noSide ? "No SOL, USDC, USDT side" : lq.quoteToken ? `Sellable: ${lq.quoteToken} side` : "Sellable side" },
  ];
  if (share !== null) cols.push({ value: shareText(share), label: "Sellable share of reported" });
  const colW = (SHARE_W - 2 * P) / 3;
  cols.forEach((c, i) => {
    const x = P + i * colW;
    fitDisplay(ctx, c.value, 60, colW - 32);
    ctx.fillStyle = C.text;
    ctx.fillText(c.value, x, 462);
    track(ctx, 0);
    ctx.fillStyle = C.text2;
    ctx.font = `500 20px ${SANS}`;
    ctx.fillText(fit(ctx, c.label, colW - 32), x, 496);
  });
  // under the numbers: the name line for a borrowed name
  if (d.nameLine) {
    ctx.fillStyle = C.text2;
    ctx.font = `400 20px ${SANS}`;
    ctx.fillText(fit(ctx, d.nameLine, SHARE_W - 2 * P), P, 546);
  }
}

/** Draws the share image for one token's first minute: regulars among the first-minute buyers, as a number and a chain. */
export function drawShareImage(canvas: HTMLCanvasElement, d: ShareData) {
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext("2d") as Ctx | null;
  if (!ctx) return;
  setFaces();
  ctx.fillStyle = C.ground;
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  drawHeader(ctx, d);
  if (d.buyers === 0) {
    drawNoBuyers(ctx, d);
    drawFooter(ctx, d);
    return;
  }

  // the headline number: regulars (amber) of first-minute buyers
  const regs = intText(d.poolWallets);
  const of = ` of ${intText(d.buyers)}`;
  fitDisplay(ctx, regs + of, 184, SHARE_W - 2 * P);
  ctx.fillStyle = C.amber;
  ctx.fillText(regs, P, 304);
  const rw = ctx.measureText(regs).width;
  ctx.fillStyle = C.text;
  ctx.fillText(of, P + rw, 304);
  track(ctx, 0);
  ctx.fillStyle = C.text2;
  ctx.font = `500 34px ${SANS}`;
  ctx.fillText("first-minute buyers were regulars", P, 364);

  // the chain: the regulars' share in amber, new faces outlined (amberFigures has the split)
  drawChain(ctx, P, 432, CHAIN_K, CHAIN_FIGURES, amberFigures(d.poolWallets, d.buyers), C.blue);

  // key under the chain
  const ky = 500;
  const kk = 1.3;
  ctx.font = `500 20px ${SANS}`;
  ctx.textBaseline = "middle";
  let x = P;
  for (const [solid, label] of [
    [true, "Regulars"],
    [false, "New faces"],
  ] as const) {
    drawKeyDoll(ctx, x, ky, kk, solid);
    ctx.fillStyle = C.text2;
    ctx.fillText(label, x + 2 * DOLL.reach * kk + 10, ky + 9 * kk);
    x += 2 * DOLL.reach * kk + 10 + ctx.measureText(label).width + 32;
  }
  ctx.fillStyle = C.text3;
  ctx.font = `400 19px ${SANS}`;
  ctx.textAlign = "right";
  ctx.fillText("Figures show shares, not wallets", SHARE_W - P, ky + 9 * kk);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  drawFooter(ctx, d);
}

// ---------- the site's default image

/** The site's default social image: the mark and name, the landing's headline and its one sentence, a long amber paper
 *  chain running off both edges, and the attribution. */
export function drawSiteImage(canvas: HTMLCanvasElement, lines: { headline: string; sentence: string }) {
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext("2d") as Ctx | null;
  if (!ctx) return;
  setFaces();
  const SP = 72;
  ctx.fillStyle = C.ground;
  ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  drawWordmark(ctx, SP, 56, 1.8);

  // headline, wrapped by words into as few lines as fit, the lines balanced so no word is left alone
  const size = 96;
  ctx.font = `700 ${size}px ${DISPLAY}`;
  track(ctx, -0.02 * size);
  const max = SHARE_W - 2 * SP;
  const rows = balancedLines(ctx, lines.headline, max);
  ctx.fillStyle = C.text;
  const top = rows.length > 2 ? 200 : 244;
  rows.forEach((r, i) => ctx.fillText(r, SP, top + i * size));
  track(ctx, 0);

  ctx.fillStyle = C.text2;
  ctx.font = `400 32px ${SANS}`;
  ctx.fillText(fit(ctx, lines.sentence, max), SP, top + (rows.length - 1) * size + 70);

  // the chain, edge to edge: figures centred on the image's middle, the strip cut off by both edges
  const k = 3;
  const step = DOLL.pitch * k;
  const n = Math.ceil(SHARE_W / step / 2);
  const cxs: number[] = [];
  for (let j = -n; j <= n; j++) cxs.push((SHARE_W / 2 + j * step) / k);
  drawRun(ctx, 0, 482, k, cxs, -DOLL.reach, SHARE_W / k + DOLL.reach, { fill: C.amber });

  ctx.fillStyle = C.text3;
  ctx.font = `400 19px ${SANS}`;
  ctx.fillText(ATTRIBUTION, SP, FOOT_Y);
}

export function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no image"))), "image/png"));
}
