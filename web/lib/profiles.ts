// Core profiles (item 6): read at build time from public/data/core_profiles.json (analysis/n17_profiles.py; report
// research/profiles.md). Formats follow analysis/n7_facts.py so every figure matches its report row.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export type CoreProfile = {
  core_id: number;
  tokens: number;
  created_first: string;
  created_last: string;
  median_sellable_usd: number;
  share_sellable_under_100usd: number;
  tokens_with_candles: number;
  share_stale_vol24: number | null;
  share_borrowed_name: number;
  family_id: number | null;
  tokens_read: number;
  median_first_minute_buyers?: number | null;
  median_buy_usd?: number | null;
  share_buys_under_1usd?: number | null;
  launch_badge: string;
};

export type ProfilesFile = { cores: CoreProfile[]; tokens: number; linked: number; stale_tokens: number; borrowed_tokens: number };

let cache: ProfilesFile | null = null;
export function loadProfiles(): ProfilesFile {
  if (!cache) cache = JSON.parse(readFileSync(join(process.cwd(), "public", "data", "core_profiles.json"), "utf-8")) as ProfilesFile;
  return cache;
}

export function profileOf(id: number): CoreProfile | undefined {
  return loadProfiles().cores.find((c) => c.core_id === id);
}

/** Same rules as analysis/n7_facts.py fint / fpct / fusd. */
export function pInt(x: number): string {
  return Math.round(x).toLocaleString("en-US");
}
export function pPct(x: number | null | undefined): string {
  return x === null || x === undefined || Number.isNaN(x) ? "n/a" : `${(100 * x).toFixed(1)}%`;
}
export function pUsd(x: number | null | undefined): string {
  if (x === null || x === undefined || Number.isNaN(x)) return "n/a";
  if (x === 0) return "$0";
  const a = Math.abs(x);
  if (a >= 1000) return `$${Math.round(x).toLocaleString("en-US")}`;
  if (a >= 1) return `$${x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const d = Math.max(2, -Math.floor(Math.log10(a)) + 1);
  return `$${x.toFixed(d)}`;
}
export function pDec1(x: number | null | undefined): string {
  return x === null || x === undefined ? "n/a" : x.toFixed(1);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-09-03" -> "3 Sep 2026" (the site's date form); short: "3 Sep". */
export function pDay(iso: string, short = false): string {
  const [y, m, d] = iso.split("-").map(Number);
  return short ? `${d} ${MONTHS[m - 1]}` : `${d} ${MONTHS[m - 1]} ${y}`;
}
