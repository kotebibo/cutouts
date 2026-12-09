// CoinGecko for the hosted lookup (port of analysis/lookup.py CG, LookupPrice, cg_* lines, cg_first_minute and the
// f3_borrowed name check). The key goes in the x-cg-pro-api-key header only; errors keep the exception class name only.
// Every HTTP attempt is reserved from today's CoinGecko budget (DAILY_CG_CAP) before it is sent. Answers (200 and 404)
// are kept in memory per instance (lookup.py keeps them on disk) with lookup.py's lifetimes.
import { CG_BASE, CG_GAP_MS, CG_TIMEOUT_MS, CG_TTL_S, MSG, WINDOW_S } from "./config.js";
import { WSOL } from "./parse.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const nowS = () => Date.now() / 1000;
const respCache = new Map(); // path?params -> {fetched (s), status, body}

export const QUOTES = {
  [WSOL]: "SOL",
  EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v: "USDC",
  Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB: "USDT",
};

export function finite(x) {
  if (x === null || x === undefined || typeof x === "boolean") return false;
  const v = Number(x);
  return Number.isFinite(v);
}

export function fnum(x) {
  if (x === null || x === undefined || typeof x === "boolean" || x === "") return null;
  const v = Number(x);
  return Number.isFinite(v) ? v : null;
}

export function iso(ts) {
  if (ts === null || ts === undefined) return null;
  return new Date(ts * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");
}

export function epochOf(s) {
  const t = Date.parse(String(s));
  return Number.isFinite(t) ? t / 1000 : null;
}

function cacheKey(path, params) {
  const sorted = Object.keys(params || {})
    .sort()
    .map((k) => [k, params[k]]);
  return path + "?" + JSON.stringify(sorted);
}

export function makeCg({ key, store, cap }) {
  const st = { calls: 0, nextT: 0 };

  /** -> [status, body, fromCache]; status null: no answer (body = short code "cap" | "no_key" | "exc:Name" | ...). */
  async function get(path, params = {}, ttl = CG_TTL_S) {
    const ck = cacheKey(path, params);
    const hit = respCache.get(ck);
    if (hit && (ttl === null || nowS() - hit.fetched < ttl)) return [hit.status, hit.body, true];
    if (!key) return [null, "no_key", false];
    const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
    let last = [null, "no_answer", false];
    for (let attempt = 0; attempt < 2; attempt++) {
      if (!(await store.take("cg", 1, cap))) return [null, "cap", false];
      st.calls += 1;
      const now = Date.now();
      const t = Math.max(now, st.nextT);
      st.nextT = t + CG_GAP_MS;
      if (t > now) await sleep(t - now);
      let r;
      try {
        r = await fetch(CG_BASE + path + (qs ? "?" + qs : ""), {
          headers: { accept: "application/json", "x-cg-pro-api-key": key },
          signal: AbortSignal.timeout(CG_TIMEOUT_MS),
        });
      } catch (e) {
        last = [null, "exc:" + (e?.name ?? "Error"), false];
        continue;
      }
      const status = r.status;
      if (status === 408 || status === 429 || status >= 500) {
        try {
          await r.arrayBuffer();
        } catch {
          /* ignore */
        }
        last = [status, null, false];
        await sleep(2000);
        continue;
      }
      let body = null;
      try {
        body = await r.json();
      } catch {
        body = null;
      }
      if (status === 200 || status === 404) {
        respCache.set(ck, { fetched: nowS(), status, body });
        if (respCache.size > 2000) respCache.delete(respCache.keys().next().value);
      }
      return [status, body, false];
    }
    return last;
  }

  return { get, state: st };
}

// ---------------------------------------------------------------- SOL price (lookup.py LookupPrice)
/** SOL/USD for a timestamp: the saved hourly series inside its range (launch_parse.Price), otherwise one CoinGecko
 *  market_chart/range call per hour bucket. Async: await price(ts). */
export function makePrice(series, cg) {
  const t = series.t;
  const v = series.v;
  const lo = t[0] - 3600;
  const hi = t[t.length - 1] + 3600;
  const buckets = new Map();
  const used = new Set();

  function saved(ts) {
    // numpy searchsorted (left), clipped to [1, n-1], then the nearer of the two neighbours (ties: the earlier)
    let a = 0;
    let b = t.length;
    while (a < b) {
      const m = (a + b) >> 1;
      if (t[m] < ts) a = m + 1;
      else b = m;
    }
    const i = Math.min(Math.max(a, 1), t.length - 1);
    return Math.abs(t[i - 1] - ts) <= Math.abs(t[i] - ts) ? v[i - 1] : v[i];
  }

  async function price(ts) {
    if (ts === null || ts === undefined) return NaN;
    if (lo <= ts && ts <= hi) {
      used.add("saved");
      return saved(ts);
    }
    const bkt = Math.floor(ts / 3600) * 3600;
    if (!buckets.has(bkt)) {
      buckets.set(
        bkt,
        (async () => {
          const fr = bkt - 3600;
          const to = bkt + 7200;
          const [s, body] = await cg.get(
            "/coins/solana/market_chart/range",
            { vs_currency: "usd", from: fr, to },
            to < nowS() - 600 ? null : 1800,
          );
          const pts = s === 200 && body && typeof body === "object" && !Array.isArray(body) ? body.prices : null;
          return (pts || []).filter((p) => Array.isArray(p) && finite(p[1])).map(([pt, pv]) => [pt / 1000, Number(pv)]);
        })(),
      );
    }
    const pts = await buckets.get(bkt);
    if (!pts.length) return NaN;
    let best = pts[0];
    for (const p of pts) if (Math.abs(p[0] - ts) < Math.abs(best[0] - ts)) best = p;
    if (Math.abs(best[0] - ts) > 2 * 3600) return NaN;
    used.add("coingecko");
    return best[1];
  }

  price.used = used;
  return price;
}

// ---------------------------------------------------------------- name check (analysis/f3_borrowed.py rule)
// Python's str.casefold() differs from toLowerCase() on these characters once everything but [0-9a-z] is removed
// (checked over every code point with the analysis venv's Python).
const FOLD = { "ß": "ss", "ŉ": "n", "ſ": "s", "ǰ": "j", "ẖ": "h", "ẗ": "t", "ẘ": "w", "ẙ": "y", "ẚ": "a", "ẞ": "ss", "ﬀ": "ff", "ﬁ": "fi", "ﬂ": "fl", "ﬃ": "ffi", "ﬄ": "ffl", "ﬅ": "st", "ﬆ": "st" };
const FOLD_RE = new RegExp(`[${Object.keys(FOLD).join("")}]`, "g");

export function norm(x) {
  return String(x ?? "")
    .replace(FOLD_RE, (c) => FOLD[c])
    .toLowerCase()
    .replace(/[^0-9a-z]/g, "");
}

const coinIndexCache = new WeakMap();
function coinIndex(table) {
  let ix = coinIndexCache.get(table);
  if (!ix) {
    const byName = new Map();
    const bySym = new Map();
    for (const [id, symbol, name, rank, sol] of table.coins) {
      const c = { id, symbol, name, rank: rank ?? 1e6, sol: sol || null };
      const n = norm(name);
      const s = norm(symbol);
      if (n) (byName.get(n) ?? byName.set(n, []).get(n)).push(c);
      if (s) (bySym.get(s) ?? bySym.set(s, []).get(s)).push(c);
    }
    ix = { byName, bySym };
    coinIndexCache.set(table, ix);
  }
  return ix;
}

const coinOut = (c) => ({
  id: c.id,
  name: c.name,
  symbol: (c.symbol || "").toUpperCase(),
  solana_address: c.sol,
  rank: c.rank < 1e6 ? c.rank : null,
});

export function nameCheck(table, address, name, symbol) {
  const { byName, bySym } = coinIndex(table);
  const hits = new Map();
  let same = null;
  for (const [fld, tbl, val] of [
    ["name", byName, name],
    ["symbol", bySym, symbol],
  ]) {
    const n = norm(val);
    for (const c of n ? tbl.get(n) || [] : []) {
      if (c.sol === address) {
        same = c;
        continue;
      }
      if (!hits.has(c.id)) hits.set(c.id, { c, f: new Set() });
      hits.get(c.id).f.add(fld);
    }
  }
  if (hits.size) {
    const best = [...hits.values()].sort(
      (a, b) => b.f.size - a.f.size || a.c.rank - b.c.rank || (a.c.id < b.c.id ? -1 : a.c.id > b.c.id ? 1 : 0),
    )[0];
    return { result: "borrowed", field: best.f.size === 2 ? "both" : [...best.f][0], coin: coinOut(best.c), coins_matched: hits.size };
  }
  if (same) return { result: "same_address", field: null, coin: coinOut(same), coins_matched: 0 };
  return { result: "no_match", field: null, coin: null, coins_matched: 0 };
}

// ---------------------------------------------------------------- lines 2-5 for tokens outside the dataset
export async function cgTokenPools(cg, address) {
  const [st, body] = await cg.get(`/onchain/networks/solana/tokens/${address}/pools`, { include: "base_token,quote_token", page: 1 });
  if (st === null) return { status: body === "cap" ? "cap" : "failed" };
  if (st === 404) return { status: "not_listed" };
  if (st !== 200 || !body || typeof body !== "object") return { status: "failed" };
  const toks = new Map((body.included || []).map((x) => [x?.id, x?.attributes || {}]));
  const pools = [];
  let name = null;
  let symbol = null;
  let named = false;
  for (const p of body.data || []) {
    const a = p?.attributes || {};
    const rel = p?.relationships || {};
    const bid = ((rel.base_token || {}).data || {}).id || "";
    const qid = ((rel.quote_token || {}).data || {}).id || "";
    const base = bid.replace("solana_", "");
    const quote = qid.replace("solana_", "");
    for (const [tid, addr] of [
      [bid, base],
      [qid, quote],
    ]) {
      if (addr === address && toks.has(tid) && !named) {
        name = toks.get(tid).name ?? null;
        symbol = toks.get(tid).symbol ?? null;
        named = name !== null; // lookup.py: "and name is None" keeps looking while the name is still None
      }
    }
    pools.push({
      address: a.address,
      reserve: fnum(a.reserve_in_usd),
      created: a.pool_created_at ? epochOf(a.pool_created_at) : null,
      base,
      quote,
      dex: ((rel.dex || {}).data || {}).id ?? null,
      quote_liq: fnum(a.quote_token_liquidity_usd),
      base_liq: fnum(a.base_token_liquidity_usd),
    });
  }
  if (!pools.length) return { status: "not_listed" };
  return { status: "ok", name, symbol, pools };
}

export async function cgLiquidity(cg, address, main) {
  let q = main.quote_liq;
  let b = main.base_liq;
  let rep = main.reserve;
  if (q === null && b === null) {
    const [st, body] = await cg.get(`/onchain/networks/solana/pools/multi/${main.address}`, { include_composition: "true" });
    if (st !== 200 || !body || typeof body !== "object") {
      return { status: "unavailable", message: body === "cap" ? MSG.cg_cap : MSG.cg_failed };
    }
    for (const p of body.data || []) {
      const a = p?.attributes || {};
      if (a.address === main.address) {
        q = fnum(a.quote_token_liquidity_usd);
        b = fnum(a.base_token_liquidity_usd);
        rep = a.reserve_in_usd !== null && a.reserve_in_usd !== undefined ? fnum(a.reserve_in_usd) : rep;
      }
    }
  }
  let side = null;
  let val = null;
  let flag = null;
  if (main.quote in QUOTES && main.quote !== address) [side, val] = [QUOTES[main.quote], q];
  else if (main.base in QUOTES && main.base !== address) [side, val] = [QUOTES[main.base], b];
  else flag = "no SOL/USDC/USDT side";
  if (side && val === null) flag = "quote side value missing";
  return { status: "ok", source: "coingecko", as_of: iso(nowS()), quote_usd: val, quote_token: side, reported_usd: rep, flag, pool: main.address };
}

/** Last UTC day with $1 or more of volume, candles of several pools summed per day (f1b_activity rule). */
export function lastDayFromCandles(lists) {
  const vol = new Map();
  for (const cs of lists) {
    for (const c of cs || []) {
      if (!Array.isArray(c) || c.length < 6) continue;
      const t = Number(c[0]);
      const v = Number(c[5] ?? 0);
      if (!Number.isFinite(t) || !Number.isFinite(v)) continue;
      const day = Math.floor(Math.trunc(t) / 86400) * 86400;
      vol.set(day, (vol.get(day) ?? 0) + v);
    }
  }
  const days = [...vol].filter(([, v]) => v >= 1.0).map(([d]) => d);
  return days.length ? new Date(Math.max(...days) * 1000).toISOString().slice(0, 10) : null;
}

export async function cgLastDay(cg, poolsUsed) {
  const lists = [];
  let ok = 0;
  for (const p of poolsUsed) {
    const [st, body] = await cg.get(`/onchain/networks/solana/pools/${p}/ohlcv/day`, { limit: 1000, currency: "usd" });
    if (st === 200 && body && typeof body === "object") {
      ok += 1;
      lists.push(((body.data || {}).attributes || {}).ohlcv_list || []);
    }
  }
  if (!ok) return { status: "unavailable", message: MSG.cg_failed };
  const day = lastDayFromCandles(lists);
  return { status: day ? "ok" : "no_day", source: "coingecko", as_of: iso(nowS()), day, pools: poolsUsed.length, pool_addresses: [...poolsUsed] };
}

export async function cgTopLists(cg, address, pools) {
  const out = { status: "ok", source: "coingecko", as_of: iso(nowS()) };
  for (const [kind, path, params] of [
    ["traders", "top_traders", { traders: 50, include_address_label: "true" }],
    ["holders", "top_holders", { holders: 40 }],
  ]) {
    const [st, body] = await cg.get(`/onchain/networks/solana/tokens/${address}/${path}`, params);
    if (st !== 200 || !body || typeof body !== "object") {
      out[kind] = { status: "unavailable", message: body === "cap" ? MSG.cg_cap : MSG.cg_failed };
      continue;
    }
    const lst = ((body.data || {}).attributes || {})[kind] || [];
    const ws = lst.filter((x) => x && typeof x === "object" && x.address).map((x) => x.address);
    const pc = pools.count(ws);
    out[kind] = { status: "ok", listed: new Set(ws).size, pool_wallets: pc.pool_wallets, pool: pc.pool };
  }
  if (["traders", "holders"].every((k) => out[k].status !== "ok")) {
    out.status = "unavailable";
    out.message = out.traders.message;
  }
  return out;
}

/** First minute from CoinGecko's trades of the launch pool (lookup.py cg_first_minute): used only when the chain read
 *  failed for a token under 24 hours old and the trades reach back to the pool's creation. -> raw or null. */
export async function cgFirstMinute(cg, launchPool, poolT0, mint, chainCreator) {
  const [st, body] = await cg.get(`/onchain/networks/solana/pools/${launchPool}/trades`, {}, CG_TTL_S);
  if (st !== 200 || !body || typeof body !== "object") return null;
  const rows = [];
  for (const x of body.data || []) {
    const a = x?.attributes || {};
    const t = typeof a.block_timestamp === "string" ? epochOf(a.block_timestamp) : null;
    if (t === null) continue;
    rows.push([t, a]);
  }
  if (!rows.length) return null;
  rows.sort((p, q) => p[0] - q[0]);
  const complete = !((body.meta || {}).next_cursor);
  if (!(complete || rows[0][0] <= poolT0)) return null;
  const { creator, blockTime: cT, rpcCalls } = await chainCreator(mint);
  const t0 = Math.min(...[poolT0, rows[0][0], cT].filter((x) => x));
  const buys = [];
  let sell = null;
  let sellSig = null;
  for (const [t, a] of rows) {
    const w = a.tx_from_address;
    const txHash = typeof a.tx_hash === "string" ? a.tx_hash : null;
    if (creator && w === creator) {
      if (sell === null && a.kind === "sell") [sell, sellSig] = [t - t0, txHash];
      continue;
    }
    if (a.kind === "buy" && t <= t0 + WINDOW_S && w) {
      const sol = a.from_token_address === WSOL ? fnum(a.from_token_amount) : null;
      buys.push({ wallet: w, t: Math.trunc(t - t0), usd: fnum(a.volume_in_usd), sol, sig: txHash });
    }
  }
  return {
    source: "coingecko_trades",
    t0: Math.trunc(t0),
    creator,
    buys,
    rpc_calls: rpcCalls,
    extra: {
      transactions: null,
      creator_sell_s: sell,
      creator_sell_sig: sellSig,
      note:
        "The chain read failed, so these buys come from CoinGecko's trade list of the launch pool. That list shows one side of a transaction that buys and sells at once, so it can count more buyers than the chain read would." +
        (creator ? "" : " The creator could not be identified, so its own buys may be included."),
    },
  };
}
