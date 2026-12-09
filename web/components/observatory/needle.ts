// The site's one log scale for a buy's size in USD: $0.0001 (or less) at the bottom, $1,000 (or more) at the top.
// needleFrac: a needle stroke's share of the full swing (a stub stays visible), still drawn by the token card's
// first-minute strips (components/lookup/LaunchTimeline.tsx) and the share image (components/lookup/shareImage.ts).
// usdLogFrac: the same scale from 0 to 1, for dot sizes (the "regular seen most" chart on How it works,
// components/observatory/Helicorder.tsx). hash01: deterministic jitter, also used by components/ui/DotChart.tsx.
export const NEEDLE_LOG_LO = -4; // $0.0001
export const NEEDLE_LOG_HI = 3; // $1,000
export const NEEDLE_MIN = 0.12; // a stub stays visible

/** Share of the full swing for a buy of `usd` (null or 0: the stub). */
export function needleFrac(usd: number | null): number {
  if (usd === null || !(usd > 0)) return NEEDLE_MIN;
  const f = (Math.log10(usd) - NEEDLE_LOG_LO) / (NEEDLE_LOG_HI - NEEDLE_LOG_LO);
  return Math.min(1, Math.max(NEEDLE_MIN, f));
}

/** Place of `usd` on the scale, 0 ($0.0001 or less, null or 0) to 1 ($1,000 or more). */
export function usdLogFrac(usd: number | null): number {
  if (usd === null || !(usd > 0)) return 0;
  const f = (Math.log10(usd) - NEEDLE_LOG_LO) / (NEEDLE_LOG_HI - NEEDLE_LOG_LO);
  return Math.min(1, Math.max(0, f));
}

/** Deterministic jitter in [0, 1) (spreads buys of the same second across that second). */
export function hash01(i: number, salt: number): number {
  let h = Math.imul(i + 1, 2654435761) ^ Math.imul(salt + 7, 40503);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
