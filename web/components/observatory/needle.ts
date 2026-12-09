// The record's one mark for a buy (DESIGN.md): a needle stroke from the pen's baseline, its height the buy in USD on a log
// scale, $0.0001 (or less) a stub and $1,000 (or more) the full swing, alternating up and down in time order like a pen
// trace. Shared by the landing's helicorder sheet, the check card's first-minute strips and the share image.
export const NEEDLE_LOG_LO = -4; // $0.0001
export const NEEDLE_LOG_HI = 3; // $1,000
export const NEEDLE_MIN = 0.12; // a stub stays visible

/** Share of the full swing for a buy of `usd` (null or 0: the stub). */
export function needleFrac(usd: number | null): number {
  if (usd === null || !(usd > 0)) return NEEDLE_MIN;
  const f = (Math.log10(usd) - NEEDLE_LOG_LO) / (NEEDLE_LOG_HI - NEEDLE_LOG_LO);
  return Math.min(1, Math.max(NEEDLE_MIN, f));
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
