// The lookup itself (port of analysis/lookup.py lookup(), summarize, buyer_list, Pools, wallet_info, snapshot_lines), with
// the dataset read from the deployed static files (./data.js) instead of the parquet tables.
//
// Dataset tokens whose first minute is in the saved read are answered from the snapshot (web/public/data/lookup_static,
// the same answer web/components/lookup/static.ts builds, plus the name the map ships): no RPC or CoinGecko call. Other
// dataset tokens get a live first-minute read with the snapshot lines; tokens outside the dataset get a live read and
// CoinGecko lines.
import { DEADLINE_MS, MSG, SCHEMA, SUB_CENT, WINDOW_S } from "./config.js";
import { chainCreator, chainFirstMinute } from "./chain.js";
import {
  cgFirstMinute,
  cgLastDay,
  cgLiquidity,
  cgTokenPools,
  cgTopLists,
  finite,
  iso,
  makeCg,
  makePrice,
  nameCheck,
} from "./coingecko.js";
import {
  DataUnavailable,
  coinsTable,
  datasetName,
  hostedMeta,
  solSeries,
  tokenListKeys,
  walletKLookup,
  walletPoolRows,
} from "./data.js";
import { maskTokenInfo } from "./mask.js";
import { makeRpc } from "./rpc.js";
import { walletKey } from "./b58.js";

const CACHEABLE_FM = new Set(["too_large", "not_a_mint"]);
const CHAIN_FAILED = new Set(["first_call_failed", "rpc_error", "rpc_rate_limited", "rpc_cap", "timeout"]);
const nowS = () => Date.now() / 1000;
const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// ---------------------------------------------------------------- numbers (Python semantics)
/** Python round(x, n) for n >= 0: the correctly rounded decimal, exact ties to even. */
export function pyRound(x, n) {
  if (!Number.isFinite(x)) return x;
  const ax = Math.abs(x);
  // an exact tie at n decimals needs exactly n + 1 fractional bits (a binary fraction with k bits has k decimals, the
  // last one a 5)
  let y = ax;
  let k = 0;
  while (y !== Math.floor(y) && k <= n + 1) {
    y *= 2;
    k += 1;
  }
  if (k === n + 1 && y === Math.floor(y) && y <= Number.MAX_SAFE_INTEGER) {
    const q2 = BigInt(y) * 5n ** BigInt(n); // = 2 * ax * 10^n, odd
    let q = q2 / 2n; // floor
    if (q % 2n === 1n) q += 1n;
    const s = q.toString().padStart(n + 1, "0");
    const v = Number(n ? `${s.slice(0, -n)}.${s.slice(-n)}` : s);
    return x < 0 ? -v : v;
  }
  return Number(x.toFixed(Math.min(n, 100)));
}

/** lookup.py sig4: 4 significant digits; null stays null. */
export function sig4(x) {
  if (!finite(x)) return null;
  x = Number(x);
  if (x === 0) return 0.0;
  return pyRound(x, Math.max(0, 3 - Math.floor(Math.log10(Math.abs(x)))));
}

// ---------------------------------------------------------------- wallet pools (lookup.py Pools)
export function makePools(meta, wpRows) {
  const confirmed = new Set((meta.confirmed_cores || []).map(Number));
  const pm = (c) => (meta.pools || {})[String(c)] || {};
  const of = new Map();
  for (const [w, rows] of wpRows) {
    const cs = rows.filter((r) => confirmed.has(r.core_id)).map((r) => r.core_id);
    if (cs.length) of.set(w, cs);
  }
  return {
    confirmed,
    core1: meta.core1 ?? null,
    rows: wpRows,
    /** {pool_wallets, pools: [{core_id, wallets, pool_size, launches_seen, own_core}], pool} */
    count(wallets, ownCore = null) {
      const per = new Map();
      const hit = new Set();
      for (const w of new Set(wallets)) {
        for (const c of of.get(w) || []) {
          per.set(c, (per.get(c) ?? 0) + 1);
          hit.add(w);
        }
      }
      const rows = [...per].map(([c, n]) => ({
        core_id: c,
        wallets: n,
        pool_size: pm(c).pool_wallets ?? null,
        launches_seen: pm(c).launches_seen ?? null,
        own_core: c === ownCore,
      }));
      rows.sort((a, b) => b.wallets - a.wallets || (b.launches_seen || 0) - (a.launches_seen || 0) || a.core_id - b.core_id);
      return { pool_wallets: hit.size, pools: rows, pool: rows[0] ?? null };
    },
    coreOf(wallet, prefer = null) {
      const cs = of.get(wallet);
      if (!cs) return 0;
      return prefer !== null && cs.includes(prefer) ? prefer : Math.min(...cs);
    },
  };
}

// ---------------------------------------------------------------- per-wallet facts (lookup.py wallet_info)
/** -> (wallet) -> {k, label, in_lists, pools}, or throws DataUnavailable. */
async function walletInfoFn(origin, token, inDataset, pools) {
  const [kOf, meta, lists] = await Promise.all([
    walletKLookup(origin),
    hostedMeta(origin),
    inDataset ? tokenListKeys(origin, token) : Promise.resolve(new Set()),
  ]);
  const labels = meta.labels || [];
  return (w) => {
    const hit = kOf(w);
    const key = walletKey(w);
    const ps = (pools.rows.get(w) || [])
      .filter((r) => pools.confirmed.has(r.core_id))
      .map((r) => ({ core_id: r.core_id, launches_seen_any: r.launches_seen_any, seen_buying_at_launch: r.seen_buying_at_launch }))
      .sort((a, b) => a.core_id - b.core_id || a.launches_seen_any - b.launches_seen_any);
    return {
      k: hit ? hit.k : 0,
      label: hit && hit.labelId ? labels[hit.labelId - 1] ?? "labelled" : null,
      in_lists: Boolean(hit && key && lists.has(key.hi)),
      pools: ps,
    };
  };
}

function buyerList(buys, info) {
  const order = buys.map((_, j) => j).sort((a, b) => Math.trunc(buys[a].t) - Math.trunc(buys[b].t));
  const first = new Map();
  const nb = new Map();
  const nsub = new Map();
  for (const j of order) {
    const w = buys[j].wallet;
    nb.set(w, (nb.get(w) ?? 0) + 1);
    if (finite(buys[j].usd) && buys[j].usd < SUB_CENT) nsub.set(w, (nsub.get(w) ?? 0) + 1);
    if (!first.has(w)) first.set(w, j);
  }
  const rows = [];
  for (const [w, j] of first) {
    const i = info(w);
    rows.push({
      wallet: w,
      k: i.k,
      in_lists: i.in_lists,
      first_s: Math.trunc(buys[j].t),
      first_usd: sig4(buys[j].usd),
      first_sig: buys[j].sig ?? null,
      buys: nb.get(w),
      sub_cent_buys: nsub.get(w) ?? 0,
      label: i.label,
      pools: i.pools,
    });
  }
  rows.sort((a, b) => b.k - Number(b.in_lists) - (a.k - Number(a.in_lists)) || a.first_s - b.first_s || cmpStr(a.wallet, b.wallet));
  return rows;
}

// ---------------------------------------------------------------- line 1
function summarize(buys, creator, t0, source, pools, ownCore, extra, info) {
  const buyers = new Set(buys.map((b) => b.wallet));
  const usd = buys.filter((b) => finite(b.usd)).map((b) => b.usd);
  const haveUsd = usd.length === buys.length;
  const sub = buys.filter((b) => finite(b.usd) && b.usd < SUB_CENT);
  const pc = pools.count(buyers, ownCore);
  const best = pc.pool ? pc.pool.core_id : null;
  const tl = buys.map((b) => [Math.trunc(b.t), sig4(b.usd), pools.coreOf(b.wallet, best)]).sort((a, b) => a[0] - b[0]);
  const sorted = [...usd].sort((a, b) => a - b);
  let med = null;
  if (haveUsd && sorted.length) {
    const n = sorted.length;
    med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  }
  const out = {
    status: "ok",
    source,
    t0: iso(t0),
    t0_epoch: t0 !== null && t0 !== undefined ? Math.trunc(t0) : null,
    buyers: buyers.size,
    buys: buys.length,
    sub_cent_buyers: haveUsd ? new Set(sub.map((b) => b.wallet)).size : null,
    sub_cent_buys: haveUsd ? sub.length : null,
    median_buy_usd: med,
    share_buys_under_1usd: haveUsd && usd.length ? usd.filter((u) => u < 1).length / usd.length : null,
    pool_wallets: pc.pool_wallets,
    pool: pc.pool,
    pools: pc.pools.slice(0, 5),
    creator: creator ?? null,
    timeline: tl,
  };
  Object.assign(out, extra || {});
  if (buys.length && !haveUsd) out.note = "SOL price unavailable for this launch time, so USD sizes are not shown.";
  if (med !== null && buys.every((b) => typeof b.sig === "string")) {
    const by = buys.map((_, j) => j).sort((a, b) => buys[a].usd - buys[b].usd);
    const n = by.length;
    out.median_buy_sigs = n % 2 ? [buys[by[(n - 1) / 2]].sig] : [buys[by[n / 2 - 1]].sig, buys[by[n / 2]].sig];
  }
  if (buys.length && source !== "saved_chain_read") {
    if (info) out.buyer_list = buyerList(buys, info);
  }
  return out;
}

function firstMinuteBlock(raw, pools, ownCore, info) {
  if (raw.status) {
    const b = { status: raw.status, message: MSG[raw.status] ?? MSG.rpc_error };
    if (raw.t0) b.t0 = iso(raw.t0);
    return b;
  }
  return summarize(raw.buys, raw.creator, raw.t0, raw.source, pools, ownCore, raw.extra, info);
}

// ---------------------------------------------------------------- snapshot (web/components/lookup/static.ts)
function poolRef(meta, core, wallets, ownCore) {
  if (!core) return null;
  const m = (meta.pools || {})[String(core)];
  return { core_id: core, wallets, pool_size: m?.pool_wallets ?? null, launches_seen: m?.launches_seen ?? null, own_core: ownCore === core };
}

function snapshotLines(meta, rec, own) {
  const top = (x) =>
    x[0]
      ? { status: "ok", listed: x[0], pool_wallets: x[1], pool: poolRef(meta, x[2], x[3], own) }
      : { status: "unavailable", listed: 0, pool_wallets: 0, pool: null, message: MSG.no_list };
  const n = rec.n;
  return {
    tl: { status: "ok", source: "snapshot", as_of: "2026-12-03", traders: top(rec.t), holders: top(rec.h) },
    nc: n
      ? { status: "ok", source: "snapshot", result: n[0], field: n[1], coin: { name: n[2], symbol: n[3], solana_address: n[4] } }
      : { status: "ok", source: "snapshot", result: "no_match", field: null, coin: null },
    liq: {
      status: "ok",
      source: "snapshot",
      as_of: "2026-12-05",
      quote_usd: rec.q ?? null,
      quote_token: rec.qt ?? null,
      reported_usd: rec.r ?? null,
      flag: rec.lf ?? null,
    },
    ld: { status: rec.d ? "ok" : "no_day", source: "snapshot", as_of: "2026-12-01", day: rec.d ?? null },
  };
}

function savedFirstMinute(meta, f, own) {
  return {
    status: "ok",
    source: "saved_chain_read",
    t0: iso(f.t0_epoch),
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
}

function datasetBlock(meta, rec) {
  const own = rec && rec.c !== undefined && rec.c !== null ? rec.c : null;
  return {
    own,
    block: {
      in_dataset: Boolean(rec),
      core_id: own,
      sub_core_id: rec && rec.s !== undefined && rec.s !== null ? rec.s : null,
      core_confirmed: own ? (meta.confirmed_cores || []).includes(own) : false,
      snapshot_date: meta.snapshot_date,
    },
  };
}

async function datasetTokenInfo(origin, token) {
  const ti = { name: null, symbol: null, created: null };
  try {
    const n = await datasetName(origin, token);
    if (n && n.masked) return { ...ti, name_masked: true };
    if (n) return { ...ti, name: n.name, symbol: n.symbol };
  } catch {
    /* names are optional: the card says "No name on record" */
  }
  return ti;
}

/**
 * Snapshot answer for a dataset token: its saved first minute (or `fmOverride`, e.g. "not read because of a limit"),
 * the snapshot lines and the name the map ships. No RPC or CoinGecko call.
 */
export async function snapshotAnswer(origin, token, meta, rec, fmOverride = null, tStart = Date.now()) {
  const { own, block } = datasetBlock(meta, rec);
  const { tl, nc, liq, ld } = snapshotLines(meta, rec, own);
  const fm = fmOverride ?? (rec.f ? savedFirstMinute(meta, rec.f, own) : { status: "not_read", message: MSG.not_read_static });
  return {
    ok: true,
    schema: SCHEMA,
    token,
    generated_at: iso(nowS()),
    cached: false,
    dataset: block,
    token_info: await datasetTokenInfo(origin, token),
    core1: meta.core1 ?? null,
    notes: [],
    first_minute: fm,
    top_lists: tl,
    name_check: nc,
    liquidity: liq,
    last_day: ld,
    rpc_calls: 0,
    cg_calls: 0,
    seconds: Math.round((Date.now() - tStart) / 10) / 100,
  };
}

// ---------------------------------------------------------------- the live lookup
async function settle(p, deadline) {
  const ms = Math.max(1000, deadline - Date.now() + 3000);
  let timer;
  try {
    return await Promise.race([
      p,
      new Promise((_, rej) => {
        timer = setTimeout(() => rej(Object.assign(new Error("timeout"), { name: "TimeoutError" })), ms);
      }),
    ]);
  } catch (e) {
    return { status: "unavailable", message: MSG.cg_failed, error: e?.name ?? "Error" };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Live lookup (lookup.py lookup() with use_cache off). ctx: {origin, store, s (settings), tStart, forceChain}.
 * -> {body, cacheable}. Throws DataUnavailable when the static files cannot be read.
 */
export async function liveAnswer(token, meta, rec, ctx) {
  const { origin, store, s } = ctx;
  const tStart = ctx.tStart ?? Date.now();
  const deadline = tStart + DEADLINE_MS;
  const rpc = makeRpc({ url: s.rpcUrl, store, cap: s.dailyRpcCap, deadline });
  const cg = makeCg({ key: s.cgKey, store, cap: s.dailyCgCap });
  const { own, block } = datasetBlock(meta, rec);
  const [rows, series] = await Promise.all([walletPoolRows(origin), solSeries(origin)]);
  const pools = makePools(meta, rows);
  const infoP = walletInfoFn(origin, token, Boolean(rec), pools);
  infoP.catch(() => undefined);
  const namesP = rec ? datasetTokenInfo(origin, token) : null; // never throws
  const res = {
    ok: true,
    schema: SCHEMA,
    token,
    generated_at: iso(nowS()),
    cached: false,
    dataset: block,
    token_info: { name: null, symbol: null, created: null },
    core1: pools.core1,
    notes: [],
  };
  let cgLive = false;
  const fut = {};
  let tl = null;
  let nc = null;
  let liq = null;
  let ld = null;
  let launchPool = null;
  let poolT0 = null;
  if (rec) {
    ({ tl, nc, liq, ld } = snapshotLines(meta, rec, own));
  } else {
    const tp = await cgTokenPools(cg, token);
    cgLive = true;
    nc = { status: "unavailable", source: "coingecko" };
    if (tp.status === "ok") {
      res.token_info = { ...res.token_info, name: tp.name, symbol: tp.symbol };
      const ps = tp.pools;
      const main = ps.reduce((m, p) => ((p.reserve || 0.0) > (m.reserve || 0.0) ? p : m), ps[0]);
      const first = ps.reduce((m, p) => ((p.created || 1e18) < (m.created || 1e18) ? p : m), ps[0]);
      launchPool = first.address;
      poolT0 = first.created;
      if (poolT0) res.token_info.created = iso(poolT0);
      fut.liq = cgLiquidity(cg, token, main);
      fut.ld = cgLastDay(cg, [...new Set([main.address, first.address])].sort());
      fut.tl = cgTopLists(cg, token, pools);
      if (tp.name || tp.symbol) {
        try {
          nc = { status: "ok", source: "coingecko", ...nameCheck(await coinsTable(origin), token, tp.name, tp.symbol) };
        } catch {
          nc = { status: "unavailable", source: "coingecko", message: MSG.cg_failed };
        }
      } else {
        nc = { status: "unavailable", source: "coingecko", message: "CoinGecko gives no name for this token." };
      }
    } else {
      const code = { not_listed: "cg_not_listed", cap: "cg_cap" }[tp.status] ?? "cg_failed";
      const un = { status: "unavailable", source: "coingecko", message: MSG[code] };
      [tl, nc, liq, ld] = [{ ...un }, { ...un }, { ...un }, { ...un }];
      if (code === "cg_not_listed") nc.message = "CoinGecko gives no name for this token.";
    }
  }
  for (const k of Object.keys(fut)) fut[k].catch(() => undefined);
  // line 1
  const price = makePrice(series, cg);
  let rpcCalls = 0;
  let raw = await chainFirstMinute(token, { rpc, deadline, price });
  rpcCalls += raw.rpc_calls || 0;
  delete raw.rpc_calls;
  const age = poolT0 ? nowS() - poolT0 : null;
  const young = Boolean(launchPool && poolT0 && WINDOW_S + 60 < age && age < 86400);
  if (CHAIN_FAILED.has(raw.status) && !ctx.forceChain && young) {
    const alt = await cgFirstMinute(cg, launchPool, poolT0, token, (m) => chainCreator(m, rpc));
    if (alt) {
      rpcCalls += alt.rpc_calls || 0;
      delete alt.rpc_calls;
      raw = alt;
    }
  }
  let info = null;
  let infoMissing = false;
  if (!raw.status && raw.buys.length && raw.source !== "saved_chain_read") {
    try {
      info = await infoP;
    } catch (e) {
      if (!(e instanceof DataUnavailable)) throw e;
      infoMissing = true;
      res.notes.push("The wallet tables could not be loaded, so the list of first-minute buyers is not shown.");
    }
  }
  res.first_minute = firstMinuteBlock(raw, pools, own, info);
  for (const [k, p] of Object.entries(fut)) {
    const v = await settle(p, deadline);
    if (k === "liq") liq = v;
    else if (k === "ld") ld = v;
    else if (k === "tl") tl = v;
  }
  res.top_lists = tl;
  res.name_check = nc;
  res.liquidity = liq;
  res.last_day = ld;
  res.rpc_calls = rpcCalls;
  res.cg_calls = cg.state.calls;
  if (namesP) res.token_info = await namesP;
  if (cgLive) res.token_info = await maskTokenInfo(res.token_info);
  res.seconds = Math.round((Date.now() - tStart) / 10) / 100;
  // complete results are cached for a day: a first minute that is over (2-minute margin) or a final status, and no
  // CoinGecko line that failed or hit the daily limit
  const fmDone = raw.source === "chain" && raw.t0 + WINDOW_S < nowS() - 120;
  const anyFailed = [tl, nc, liq, ld].some(
    (x) => x && x.status === "unavailable" && (x.message === MSG.cg_failed || x.message === MSG.cg_cap),
  );
  const cacheable = (fmDone || CACHEABLE_FM.has(raw.status)) && !anyFailed && !infoMissing;
  return { body: res, cacheable };
}
