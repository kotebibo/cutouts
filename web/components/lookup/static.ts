// Snapshot answers for dataset tokens when the live route is missing (static host). Reads one of 64 small files,
// web/public/data/lookup_static/NN.json (NN = FNV-1a 32-bit of the address mod 64, same as analysis/lookup.shard_of),
// written by analysis/lookup_index.py, and rebuilds a LookupResult from its compact record.
import type { FirstMinute, LookupResult, PoolRef, TimelineBuy } from "./types";

const SHARDS = 64;
const B58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function isAddress(s: string): boolean {
  return B58.test(s);
}

export function shardOf(address: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < address.length; i++) {
    h ^= address.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h % SHARDS;
}

type PoolMeta = { pool_wallets: number | null; launches_seen: number | null };
type Meta = {
  schema: number;
  snapshot_date: string;
  core1: LookupResult["core1"];
  pools: Record<string, PoolMeta>;
  confirmed_cores: number[];
  core_sizes?: Record<string, number>;
};
type StaticFm = {
  t0_epoch: number;
  buyers: number;
  buys: number;
  sub_cent_buyers: number | null;
  sub_cent_buys: number | null;
  median_buy_usd: number | null;
  share_buys_under_1usd: number | null;
  pool_wallets: number;
  creator_sell_s: number | null;
  timeline: TimelineBuy[];
  pool?: [number, number];
};
type StaticRec = {
  c?: number;
  s?: number;
  q?: number;
  r?: number;
  qt?: "SOL" | "USDC" | "USDT";
  lf?: string;
  d?: string;
  n?: ["borrowed" | "same_address", "name" | "symbol" | "both" | null, string | null, string | null, string | null];
  t: [number, number, number, number];
  h: [number, number, number, number];
  f?: StaticFm;
  /** 1 when the saved 24-hour volume is above zero and the 1 Dec 2026 daily candle has none */
  sv?: 0 | 1;
  /** saved 24-hour volume, USD */
  v?: number;
};
type Shard = { meta: Meta; tokens: Record<string, StaticRec> };

const shardCache = new Map<number, Promise<Shard | null>>();

function loadShard(n: number): Promise<Shard | null> {
  let p = shardCache.get(n);
  if (!p) {
    p = fetch(`/data/lookup_static/${String(n).padStart(2, "0")}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Shard>) : null))
      .catch(() => null);
    shardCache.set(n, p);
  }
  return p;
}

const nameCache = new Map<number, Promise<Record<string, [string | null, string | null]> | null>>();

/** The token's name and symbol as the map ships them (web/public/data/token_names/NN.json, masked at build time by
 *  web/scripts/build_data.py; same shard number as lookup_static). Null when the file or the token is missing. */
export async function tokenName(address: string): Promise<{ name: string | null; symbol: string | null } | null> {
  const n = shardOf(address);
  let p = nameCache.get(n);
  if (!p) {
    p = fetch(`/data/token_names/${String(n).padStart(2, "0")}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<Record<string, [string | null, string | null]>>) : null))
      .catch(() => null);
    nameCache.set(n, p);
  }
  const rec = (await p)?.[address];
  return rec ? { name: rec[0], symbol: rec[1] } : null;
}

function poolRef(meta: Meta, core: number, wallets: number, ownCore: number | null): PoolRef | null {
  if (!core) return null;
  const m = meta.pools[String(core)];
  return {
    core_id: core,
    wallets,
    pool_size: m?.pool_wallets ?? null,
    launches_seen: m?.launches_seen ?? null,
    own_core: ownCore === core,
  };
}

/** Snapshot result for a dataset token, or null when the token is not in the dataset (or the files are missing). */
export async function staticLookup(address: string): Promise<LookupResult | null> {
  if (!isAddress(address)) return null;
  const [shard, nm] = await Promise.all([loadShard(shardOf(address)), tokenName(address)]);
  const rec = shard?.tokens[address];
  if (!shard || !rec) return null;
  const meta = shard.meta;
  const own = rec.c ?? null;
  const top = (x: StaticRec["t"]) =>
    x[0]
      ? { status: "ok" as const, listed: x[0], pool_wallets: x[1], pool: poolRef(meta, x[2], x[3], own) }
      : { status: "unavailable" as const, listed: 0, pool_wallets: 0, pool: null, message: "No saved list for this token." };
  let fm: FirstMinute;
  if (rec.f) {
    const f = rec.f;
    fm = {
      status: "ok",
      source: "saved_chain_read",
      t0: new Date(f.t0_epoch * 1000).toISOString().replace(/\.\d{3}Z$/, "Z"),
      t0_epoch: f.t0_epoch,
      transactions: null,
      buyers: f.buyers,
      buys: f.buys,
      sub_cent_buyers: f.sub_cent_buyers,
      sub_cent_buys: f.sub_cent_buys,
      median_buy_usd: f.median_buy_usd,
      share_buys_under_1usd: f.share_buys_under_1usd,
      pool_wallets: f.pool_wallets,
      pool: f.pool ? poolRef(meta, f.pool[0], f.pool[1], own) : null,
      pools: [],
      creator_sell_s: f.creator_sell_s,
      timeline: f.timeline,
    };
  } else {
    fm = {
      status: "not_read",
      message: "This token's first minute was not read from the chain in the saved sample, and this copy of the site has no live read.",
    };
  }
  const n = rec.n;
  return {
    ok: true,
    schema: meta.schema,
    token: address,
    origin: "static",
    dataset: {
      in_dataset: true,
      core_id: own,
      sub_core_id: rec.s ?? null,
      core_confirmed: own !== null && meta.confirmed_cores.includes(own),
      snapshot_date: meta.snapshot_date,
    },
    token_info: { name: nm?.name ?? null, symbol: nm?.symbol ?? null, created: null },
    core1: meta.core1,
    notes: [],
    first_minute: fm,
    top_lists: { status: "ok", source: "snapshot", as_of: "2026-12-03", traders: top(rec.t), holders: top(rec.h) },
    name_check: n
      ? {
          status: "ok",
          source: "snapshot",
          result: n[0],
          field: n[1],
          coin: { name: n[2], symbol: n[3], solana_address: n[4] },
        }
      : { status: "ok", source: "snapshot", result: "no_match", field: null, coin: null },
    liquidity: {
      status: "ok",
      source: "snapshot",
      as_of: "2026-12-05",
      quote_usd: rec.q ?? null,
      quote_token: rec.qt ?? null,
      reported_usd: rec.r ?? null,
      flag: rec.lf ?? null,
    },
    last_day: { status: rec.d ? "ok" : "no_day", source: "snapshot", as_of: "2026-12-01", day: rec.d ?? null },
  };
}

/** Item 6: the snapshot record every card shows (group size, stale 24-hour volume), read from the same shard whatever
 *  answered the lookup. Null when the token is not in the dataset or the files are missing. */
export type TokenRecord = { coreSize: number | null; stale: boolean | null; vol24: number | null };
export async function tokenRecord(address: string): Promise<TokenRecord | null> {
  if (!isAddress(address)) return null;
  const shard = await loadShard(shardOf(address));
  const rec = shard?.tokens[address];
  if (!shard || !rec) return null;
  return {
    coreSize: rec.c !== undefined ? (shard.meta.core_sizes?.[String(rec.c)] ?? null) : null,
    stale: rec.sv === undefined ? null : rec.sv === 1,
    vol24: rec.v ?? null,
  };
}
