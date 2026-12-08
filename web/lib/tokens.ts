import type { Dataset } from "./data";
import { ACTIVITY_LABEL, ACTIVITY_LABEL_1USD, activityBucket, activityColumn } from "./activity";

/** "name or symbol matches <coin id>, different address", or null when the token has no borrowed-name flag. */
export function borrowedText(ds: Dataset, i: number): string | null {
  if (ds.value("borrowed_name", i) !== true) return null;
  const match = ds.value("borrowed_name_match", i);
  const field = String(ds.value("borrowed_name_field", i) ?? "").toLowerCase();
  const what = field === "name" ? "name matches" : field === "symbol" ? "symbol matches" : field === "both" ? "name and symbol match" : "name or symbol matches";
  return `${what} ${match ? String(match) : "a CoinGecko coin"}, different address`;
}

export function borrowedCoinId(ds: Dataset, i: number): string | null {
  const m = ds.value("borrowed_name_match", i);
  return typeof m === "string" && m && m !== "(hidden)" ? m : null;
}

export function activityText(ds: Dataset, i: number): string | null {
  const col = activityColumn((c) => ds.has(c));
  if (!col) return null;
  const v = ds.value(col, i);
  if (v === null || v === "") return "no data";
  const b = activityBucket(String(v));
  if (b === "other") return String(v);
  return (col === "activity_status_1usd" ? ACTIVITY_LABEL_1USD : ACTIVITY_LABEL)[b];
}

export type Liquidity = { label: string; value: number | null; flag: string | null; reported: boolean };

/**
 * Quote-side liquidity when the data has it for this token; otherwise the pool's reported reserve, always together
 * with liquidity_flag when that is set (the reported figure is never shown for a flagged token without the flag).
 */
export function liquidity(ds: Dataset, i: number): Liquidity {
  const flagRaw = ds.value("liquidity_flag", i);
  const flag = typeof flagRaw === "string" && flagRaw.trim() ? flagRaw.trim() : null;
  if (ds.has("quote_liquidity_usd")) {
    const q = ds.num("quote_liquidity_usd", i);
    if (q !== null) return { label: "Quote-side liquidity", value: q, flag: null, reported: false };
  }
  return { label: "Reserve (reported)", value: ds.num("reserve_usd", i), flag, reported: true };
}
