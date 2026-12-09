// Evidence behind the token card and the wallet page, for any host (static or the local server).
// Saved reads: web/public/data/token_static/NN.json and wallet_static/NN.{json,bin} (analysis/wallet_index.py, NN = FNV-1a
// 32-bit of the address mod 256, two hex digits). Live reads: the lookup result itself (analysis/lookup.py SCHEMA 3 adds
// first_sig, creator_sell_sig, median_buy_sigs and buyer_list to first_minute).
import type { FirstMinute, LookupResult } from "./types";

// ---------------------------------------------------------------- links
export const solscanTx = (sig: string) => `https://solscan.io/tx/${sig}`;
export const solscanAccount = (address: string) => `https://solscan.io/account/${address}`;
export const gtPool = (pool: string) => `https://www.geckoterminal.com/solana/pools/${pool}`;
/** The core on the map (web/lib/url.ts: c = core id; age=all so it shows at every token age). */
export const mapCore = (core: number) => `/map/#c=${core}&age=all`;
/** The token on the map. */
export const mapToken = (token: string) => `/#t=${token}&age=all`;
export const walletPage = (address: string) => `/wallet/?address=${encodeURIComponent(address)}`;
export const checkPage = (token: string) => `/lookup/?token=${encodeURIComponent(token)}`;

// ---------------------------------------------------------------- shards
const SHARDS = 256;
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const B58_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function isAddress(s: string): boolean {
  return B58_RE.test(s) && decode32(s) !== null;
}

/** FNV-1a 32-bit of the address mod 256, as two hex digits (analysis/wallet_index.fnv_shard). */
export function shardName(address: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < address.length; i++) {
    h ^= address.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return (h % SHARDS).toString(16).padStart(2, "0");
}

/** Base58 address -> its 32 bytes, or null when it does not decode to exactly 32 bytes. */
export function decode32(s: string): Uint8Array | null {
  const bytes: number[] = [];
  for (const ch of s) {
    let carry = B58.indexOf(ch);
    if (carry < 0) return null;
    for (let i = 0; i < bytes.length; i++) {
      carry += bytes[i] * 58;
      bytes[i] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }
  for (let i = 0; i < s.length && s[i] === "1"; i++) bytes.push(0);
  if (bytes.length !== 32) return null;
  return Uint8Array.from(bytes.reverse());
}

const jsonCache = new Map<string, Promise<unknown>>();
function getJson<T>(url: string): Promise<T | null> {
  let p = jsonCache.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    jsonCache.set(url, p);
    // a failed fetch is not cached, so "Try again" fetches again
    p.then((v) => v === null && jsonCache.delete(url));
  }
  return p as Promise<T | null>;
}

// ---------------------------------------------------------------- normalised shapes
export type PoolMembership = { core: number; launchesSeenAny: number | null; seenAtLaunch: boolean | null };

/** One first-minute buyer of a token. */
export type BuyerRow = {
  wallet: string;
  /** dataset tokens whose saved top-trader / top-holder lists hold the wallet (0: in none) */
  k: number;
  /** the wallet is on this token's own saved lists, so k counts this token too */
  inLists: boolean;
  /** k minus this token */
  other: number;
  firstS: number;
  firstUsd: number | null;
  firstSig: string | null;
  buys: number;
  subCentBuys: number;
  label: string | null;
  pools: PoolMembership[];
};

export type Evidence = {
  /** main pool (GeckoTerminal link); null when not known */
  pool: string | null;
  firstSig: string | null;
  creatorSellSig: string | null;
  medianSigs: string[] | null;
  /** null: no buyer rows for this result (not read, or the evidence files lack it) */
  buyers: BuyerRow[] | null;
  /** where the buyer rows came from */
  buyersFrom: "result" | "static" | null;
  /** why there are no buyer rows, in a few words */
  buyersWhy: string | null;
};

type StaticF = {
  t0: number;
  n: number;
  s0: string | null;
  cs: string | null;
  md: string[] | null;
  b: (string | number | null | (number | null)[][])[][];
};
type TokenShard = { t: Record<string, [string | null, StaticF?]> };

function rowFromStatic(r: StaticF["b"][number]): BuyerRow {
  const [wallet, k, inl, firstS, buys, firstUsd, firstSig, sub, label, pools] = r as [
    string,
    number,
    number,
    number,
    number,
    number | null,
    string | null,
    number,
    string | null | undefined,
    [number, number, number][] | undefined,
  ];
  return {
    wallet,
    k,
    inLists: inl === 1,
    other: Math.max(0, k - (inl === 1 ? 1 : 0)),
    firstS,
    firstUsd: firstUsd ?? null,
    firstSig: firstSig ?? null,
    buys,
    subCentBuys: sub ?? 0,
    label: label ?? null,
    pools: (pools ?? []).map(([core, ls, seen]) => ({ core, launchesSeenAny: ls, seenAtLaunch: seen === 1 })),
  };
}

/** Live-read fields added by analysis/lookup.py SCHEMA 3 (absent in older results). */
export type FirstMinuteEvidence = FirstMinute & {
  first_sig?: string | null;
  creator_sell_sig?: string | null;
  median_buy_sigs?: string[] | null;
  buyer_list?: {
    wallet: string;
    k: number;
    in_lists: boolean;
    first_s: number;
    first_usd: number | null;
    first_sig: string | null;
    buys: number;
    sub_cent_buys: number;
    label: string | null;
    pools: { core_id: number; launches_seen_any: number; seen_buying_at_launch: boolean }[];
  }[];
};

function rowsFromResult(fm: FirstMinuteEvidence): BuyerRow[] | null {
  if (!fm.buyer_list) return null;
  return fm.buyer_list.map((b) => ({
    wallet: b.wallet,
    k: b.k,
    inLists: !!b.in_lists,
    other: Math.max(0, b.k - (b.in_lists ? 1 : 0)),
    firstS: b.first_s,
    firstUsd: b.first_usd ?? null,
    firstSig: b.first_sig ?? null,
    buys: b.buys,
    subCentBuys: b.sub_cent_buys ?? 0,
    label: b.label ?? null,
    pools: (b.pools ?? []).map((p) => ({ core: p.core_id, launchesSeenAny: p.launches_seen_any, seenAtLaunch: p.seen_buying_at_launch })),
  }));
}

export async function tokenShardEntry(token: string): Promise<{ pool: string | null; f: StaticF | null } | null | "failed"> {
  const sh = await getJson<TokenShard>(`/data/token_static/${shardName(token)}.json`);
  if (!sh) return "failed";
  const e = sh.t[token];
  if (!e) return null;
  return { pool: e[0] ?? null, f: e[1] ?? null };
}

/**
 * The evidence for one lookup result: the result's own fields first (live reads), then the saved files for dataset
 * tokens read from the chain. The saved rows are used only when they describe the same read (same first second and
 * number of buys), so a card never mixes two data builds.
 */
export async function loadEvidence(r: LookupResult): Promise<Evidence> {
  const fm = r.first_minute as FirstMinuteEvidence;
  const ok = fm.status === "ok";
  const fromResult = ok ? rowsFromResult(fm) : null;
  const ev: Evidence = {
    pool: r.liquidity?.pool ?? null,
    firstSig: fm.first_sig ?? null,
    creatorSellSig: fm.creator_sell_sig ?? null,
    medianSigs: fm.median_buy_sigs ?? null,
    buyers: fromResult,
    buyersFrom: fromResult ? "result" : null,
    buyersWhy: ok ? null : "the first minute was not read",
  };
  if (!r.dataset.in_dataset) {
    if (ok && !fromResult) ev.buyersWhy = "this result has no buyer list (made before the lookup kept one)";
    return ev;
  }
  const entry = await tokenShardEntry(r.token);
  if (entry === "failed") {
    if (!ev.buyers && ok) ev.buyersWhy = "the evidence file could not be loaded";
    return ev;
  }
  if (!entry) return ev;
  ev.pool = ev.pool ?? entry.pool;
  const f = entry.f;
  const sameRead = !!f && ok && fm.t0_epoch === f.t0 && (fm.timeline?.length ?? -1) === f.n;
  if (f && sameRead) {
    ev.firstSig = ev.firstSig ?? f.s0;
    ev.creatorSellSig = ev.creatorSellSig ?? f.cs;
    ev.medianSigs = ev.medianSigs ?? f.md;
    if (!ev.buyers) {
      ev.buyers = f.b.map(rowFromStatic);
      ev.buyersFrom = "static";
    }
  } else if (ok && !ev.buyers) {
    ev.buyersWhy = f
      ? "the saved evidence files describe a different read of this token"
      : "the saved evidence files hold no read of this token";
  }
  return ev;
}

// ---------------------------------------------------------------- wallets
type WalletMeta = {
  schema: number;
  shards: number;
  min_k: number;
  snapshot_date: string;
  tokens: [string, number, string | null, string | null][];
  confirmed_cores: number[];
  pools: Record<string, { pool_wallets: number | null; launches_seen: number | null }>;
  wallets: number;
  wallets_in_dataset: number;
};
type RichWallet = [number, string | null, [number, number, number, number][] | null, [number, number, number, number | null][] | null];
type WalletShard = { w: Record<string, RichWallet> };

export type WalletLaunchBuy = {
  token: string;
  core: number;
  name: string | null;
  symbol: string | null;
  firstS: number;
  buys: number;
  firstUsd: number | null;
};

export type WalletRecord =
  | { found: false; minK: number }
  | {
      found: true;
      minK: number;
      k: number;
      label: string | null;
      pools: (PoolMembership & { coreTokensListed: number; poolSize: number | null })[];
      launchBuys: WalletLaunchBuy[];
    };

export const loadWalletMeta = () => getJson<WalletMeta>("/data/wallet_static/meta.json");

const binCache = new Map<string, Promise<DataView | null>>();
function getBin(url: string): Promise<DataView | null> {
  let p = binCache.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((b) => (b ? new DataView(b) : null))
      .catch(() => null);
    binCache.set(url, p);
    p.then((v) => v === null && binCache.delete(url));
  }
  return p;
}

/** k of a plain wallet from NN.bin ("CWK1", uint32 count, sorted 32-byte keys, uint16 k each), or null. */
function binLookup(dv: DataView, key: Uint8Array): number | null {
  if (dv.byteLength < 8 || dv.getUint32(0, true) !== 0x314b5743) return null; // "CWK1" little-endian
  const n = dv.getUint32(4, true);
  const cmp = (i: number) => {
    const off = 8 + i * 32;
    for (let j = 0; j < 32; j++) {
      const d = dv.getUint8(off + j) - key[j];
      if (d) return d;
    }
    return 0;
  };
  let lo = 0;
  let hi = n - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const c = cmp(mid);
    if (c === 0) return dv.getUint16(8 + n * 32 + mid * 2, true);
    if (c < 0) lo = mid + 1;
    else hi = mid - 1;
  }
  return null;
}

/** A wallet's saved history, or "failed" when the files could not be loaded. */
export async function loadWallet(address: string): Promise<WalletRecord | "failed"> {
  const key = decode32(address);
  const name = shardName(address);
  const [meta, sh, bin] = await Promise.all([
    loadWalletMeta(),
    getJson<WalletShard>(`/data/wallet_static/${name}.json`),
    getBin(`/data/wallet_static/${name}.bin`),
  ]);
  if (!meta || !sh || !bin || !key) return "failed";
  const minK = meta.min_k;
  const rich = sh.w[address];
  if (rich) {
    const [k, label, pools, buys] = rich;
    return {
      found: true,
      minK,
      k,
      label,
      pools: (pools ?? []).map(([core, ls, seen, listed]) => ({
        core,
        launchesSeenAny: ls,
        seenAtLaunch: seen === 1,
        coreTokensListed: listed,
        poolSize: meta.pools[String(core)]?.pool_wallets ?? null,
      })),
      launchBuys: (buys ?? []).map(([ti, firstS, n, usd]) => {
        const t = meta.tokens[ti];
        return { token: t?.[0] ?? "", core: t?.[1] ?? 0, name: t?.[2] ?? null, symbol: t?.[3] ?? null, firstS, buys: n, firstUsd: usd };
      }),
    };
  }
  const k = binLookup(bin, key);
  if (k === null) return { found: false, minK };
  return { found: true, minK, k, label: null, pools: [], launchBuys: [] };
}

/** Masked name and symbol of a token read from the chain (wallet_static/meta.json), or null. */
export async function readTokenName(token: string): Promise<{ name: string | null; symbol: string | null } | null> {
  const meta = await loadWalletMeta();
  const t = meta?.tokens.find((x) => x[0] === token);
  return t ? { name: t[2], symbol: t[3] } : null;
}
