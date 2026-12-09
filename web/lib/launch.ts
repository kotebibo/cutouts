// Launch findings per core (cores.json "launch", from launch_cores.parquet) and families (cores.json "family", from
// families.parquet). Thresholds live in lib/rules.ts.
import type { Dataset, GroupRow } from "./data";
import { BADGE_MEDIAN_BUY_MAX_USD, BADGE_RECURRING_MIN_PCT } from "./rules";

export type LaunchBadge = "confirmed" | "not confirmed" | "not checked";

export type LaunchStats = {
  tokens_read?: number | null;
  skipped_over_2000?: number | null;
  candidates_tried?: number | null;
  first_minute_buyers?: number | null;
  median_first_minute_buyers?: number | null;
  buys?: number | null;
  median_buy_usd?: number | null;
  p25_buy_usd?: number | null;
  p75_buy_usd?: number | null;
  share_buys_under_1usd?: number | null;
  buyers_recurring?: number | null;
  share_buyers_recurring?: number | null;
  /** kept non-hub wallets on 2+ of the core's tokens (older data: wallet_pool, all kept non-hub wallets) */
  linking_wallets?: number | null;
  wallet_pool?: number | null;
  /** = linking_wallets for confirmed cores (the wallet pool), null otherwise */
  pool_wallets?: number | null;
  /** pool wallets seen buying in the first minute of any token read from the chain */
  pool_wallets_seen_at_launch?: number | null;
  /** tokens read from the chain (any core) with 5+ of the pool's wallets among first-minute buyers */
  pool_launches_seen?: number | null;
  /** first-minute buys under $0.01 */
  share_sub_cent_buys?: number | null;
  median_buy_sol?: number | null;
  launch_badge?: string | null;
  creator_sell_found?: number | null;
  creator_sell_median_s?: number | null;
  sample_source?: string | null;
  [k: string]: unknown;
};

export type FamilyInfo = { id: number; cores: number; tokens: number | null; members: number[] };

/** Exact badge labels shown on the site. */
export const BADGE_LABEL: Record<LaunchBadge, string> = {
  confirmed: "launch pattern confirmed",
  "not confirmed": "not confirmed",
  "not checked": "not checked",
};

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

export function launchOf(g: GroupRow | undefined): LaunchStats | null {
  const l = g?.launch;
  return l && typeof l === "object" ? (l as LaunchStats) : null;
}

export function badgeOf(g: GroupRow | undefined): LaunchBadge | null {
  const b = launchOf(g)?.launch_badge;
  return b === "confirmed" || b === "not confirmed" || b === "not checked" ? b : null;
}

export function familyOf(g: GroupRow | undefined): FamilyInfo | null {
  const f = g?.family as Partial<FamilyInfo> | null | undefined;
  if (!f || typeof f !== "object" || num(f.id) === null) return null;
  return {
    id: f.id as number,
    cores: num(f.cores) ?? (Array.isArray(f.members) ? f.members.length : 0),
    tokens: num(f.tokens),
    members: Array.isArray(f.members) ? f.members.map(Number).filter(Number.isFinite) : [],
  };
}

/** Linking wallets of a core (falls back to wallet_pool in data built before the rename). */
export function linkingWallets(l: LaunchStats | null): number | null {
  return num(l?.linking_wallets) ?? num(l?.wallet_pool);
}

/** The badge test, part by part: true = meets, false = misses, null = no number. */
export function badgeTests(l: LaunchStats | null) {
  const share = num(l?.share_buyers_recurring);
  const buy = num(l?.median_buy_usd);
  return {
    recur: share === null ? null : share * 100 >= BADGE_RECURRING_MIN_PCT,
    buy: buy === null ? null : buy < BADGE_MEDIAN_BUY_MAX_USD,
  };
}

const refCache = new WeakMap<Dataset, GroupRow | null>();

/** The largest core (most tokens; not merged): the "general crowd" every core is compared with. Picked from the data. */
export function referenceCore(ds: Dataset): GroupRow | null {
  let r = refCache.get(ds);
  if (r === undefined) {
    r = null;
    for (const c of ds.cores) {
      if (c.merged_into !== null && c.merged_into !== undefined) continue;
      if (!r || c.tokens > r.tokens || (c.tokens === r.tokens && c.id < r.id)) r = c;
    }
    refCache.set(ds, r);
  }
  return r;
}

const confCache = new WeakMap<Dataset, Set<number>>();

/** Ids of the cores with the "launch pattern confirmed" badge (not merged), from cores.json. */
export function confirmedCoreIds(ds: Dataset): Set<number> {
  let s = confCache.get(ds);
  if (!s) {
    s = new Set(ds.cores.filter((c) => (c.merged_into === null || c.merged_into === undefined) && badgeOf(c) === "confirmed").map((c) => c.id));
    confCache.set(ds, s);
  }
  return s;
}

export function hasLaunch(ds: Dataset): boolean {
  return ds.cores.some((c) => launchOf(c) !== null);
}

export function hasFamilies(ds: Dataset): boolean {
  return ds.cores.some((c) => familyOf(c) !== null);
}

const famCache = new WeakMap<Dataset, Int32Array | null>();

/** Family id per token (0 = no core or no family), from its core. */
export function familyColumn(ds: Dataset): Int32Array | null {
  let f = famCache.get(ds);
  if (f === undefined) {
    f = null;
    if (ds.core && hasFamilies(ds)) {
      const byCore = new Map<number, number>();
      for (const c of ds.cores) {
        const fam = familyOf(c);
        if (fam) byCore.set(c.id, fam.id);
      }
      f = new Int32Array(ds.n);
      for (let i = 0; i < ds.n; i++) f[i] = ds.core[i] > 0 ? (byCore.get(ds.core[i]) ?? 0) : 0;
    }
    famCache.set(ds, f);
  }
  return f;
}

/** One row per family: id, cores, tokens (from the data), most tokens first (family ids already rank them). */
export function familyList(ds: Dataset): FamilyInfo[] {
  const m = new Map<number, FamilyInfo>();
  for (const c of ds.cores) {
    const f = familyOf(c);
    if (f && !m.has(f.id)) m.set(f.id, f);
  }
  return [...m.values()].sort((a, b) => a.id - b.id);
}

// ---- the landing chart's data (public/data/launch.json, written by build-data)
export type Hist = { edges_log10_usd: number[]; counts: number[]; zero: number; n: number };
export type StartCore = {
  id: number;
  tokens: number | null;
  launch_badge: string | null;
  median_buy_usd: number | null;
  share_buyers_recurring: number | null;
  pool_wallets?: number | null;
  pool_wallets_seen_at_launch?: number | null;
  pool_launches_seen?: number | null;
};
export type LaunchDoc = {
  groups: { confirmed?: Hist & { cores: number[] }; reference?: Hist & { core_id: number } };
  reference_core: StartCore | null;
  start_confirmed_core: StartCore | null;
  /** downloadable files copied into public/data by build-data (absent when the analysis has not written them) */
  downloads?: { csv?: string; dictionary?: string };
};

/** Published paths of the wallet-pool download and its column guide. */
export const POOLS_CSV = "/data/wallet_pools.csv";
export const POOLS_DICT = "/data/wallet_pools_dictionary.md";
