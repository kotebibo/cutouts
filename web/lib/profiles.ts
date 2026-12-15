// Core profiles (item 6): read at build time from public/data/core_profiles.json (analysis/n17_profiles.py; report
// research/profiles.md). Formats follow analysis/n7_facts.py so every figure matches its report row.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { GroupRow } from "./data";
import type { LaunchStats } from "./launch";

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

// ---- groups pages (app/groups/**): the per-core rows of public/data/cores.json (launch findings, family, related cores,
// reported reserve) and the reference core of public/data/launch.json, read at build time like the profiles above.
export type CoreRow = {
  core_id: number;
  tokens: number;
  median_reserve_usd?: number | null;
  related?: GroupRow["related"];
  related_cores?: string | null;
  launch?: LaunchStats | null;
  family?: { id: number; cores?: number; tokens?: number | null; members?: number[] } | null;
  [k: string]: unknown;
};

let rowsCache: Map<number, CoreRow> | null = null;
/** cores.json rows by core id. */
export function loadCoreRows(): Map<number, CoreRow> {
  if (!rowsCache) {
    const f = JSON.parse(readFileSync(join(process.cwd(), "public", "data", "cores.json"), "utf-8")) as { rows: CoreRow[] };
    rowsCache = new Map(f.rows.map((r) => [r.core_id, r]));
  }
  return rowsCache;
}

/** A cores.json row in the shape the map's helpers take (lib/launch.ts, lib/groups.ts): `id` for core_id. */
export function asGroupRow(r: CoreRow): GroupRow {
  return { ...r, id: r.core_id } as unknown as GroupRow;
}

type LaunchFile = { reference_core?: { id: number } | null; downloads?: { csv?: string; dictionary?: string } };
let launchCache: LaunchFile | null = null;
export function loadLaunchFile(): LaunchFile {
  if (!launchCache) launchCache = JSON.parse(readFileSync(join(process.cwd(), "public", "data", "launch.json"), "utf-8")) as LaunchFile;
  return launchCache;
}

/** The core every core's launch is compared with: launch.json's reference core, else the largest core in cores.json
 *  (lib/launch.ts referenceCore picks it the same way). */
export function referenceCoreId(): number | null {
  const id = loadLaunchFile().reference_core?.id;
  if (typeof id === "number") return id;
  let best: CoreRow | null = null;
  for (const r of loadCoreRows().values()) {
    if (r.merged_into !== null && r.merged_into !== undefined) continue;
    if (!best || r.tokens > best.tokens || (r.tokens === best.tokens && r.core_id < best.core_id)) best = r;
  }
  return best ? best.core_id : null;
}

/** "Who funded the regulars" for a confirmed group (public/data/funding.json, analysis/n19c_report.py; report
 *  research/funding2.md). creator_first is null where the first study did not count it. */
export type GroupFunding = {
  traced: number;
  with_funder: number;
  distinct_funders: number;
  top3_share: number;
  top_funder_regulars: number;
  concentrated: boolean;
  creator_any: number;
  creator_first: number | null;
  exchange_or_service_funded: number | null;
};

let fundingCache: { first_transactions: number; groups: Record<string, GroupFunding> } | null = null;
export function fundingOf(id: number): GroupFunding | undefined {
  if (!fundingCache) {
    try {
      fundingCache = JSON.parse(readFileSync(join(process.cwd(), "public", "data", "funding.json"), "utf-8"));
    } catch {
      fundingCache = { first_transactions: 0, groups: {} };
    }
  }
  return fundingCache!.groups[String(id)];
}

/** Confirmed groups whose traced regulars had few funders (concentrated), lowest id first, leaving out `except`. */
export function concentratedFundingGroups(except: number[] = []): number[] {
  fundingOf(0);
  return Object.entries(fundingCache!.groups)
    .filter(([id, g]) => g.concentrated && !except.includes(Number(id)))
    .map(([id]) => Number(id))
    .sort((a, b) => a - b);
}
