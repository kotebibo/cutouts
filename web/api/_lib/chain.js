// First minute read live from the chain (port of analysis/lookup.py chain_first_minute / _chain_read):
//  a. getAccountInfo (is it a mint?) and one light getTransactionsForAddress(mint, signatures, ascending, limit 1,000),
//     in parallel: t0 = earliest blockTime; the successful signatures with blockTime <= t0 + 60. When the list ends inside
//     the first minute (failed transactions fill it), a second light call (the gap call) lists the rest.
//  b. the successful first-minute signatures cut into slot ranges of at most 100 transactions, fetched with
//     transactionDetails "full" (jsonParsed), at most 5 at once; the last range has no slot upper bound and reaches to
//     blockTime t0 + 60; a range that returns a full page is followed page by page.
//  c. buyers and sizes: launch_parse.first_minute rules (./parse.js), run once per transaction for the times.
//     Creator: fee payer of the transaction that initializes the mint (n13_creator_fix.py rule), else of the earliest
//     successful transaction (lookup.py's rule, which the fix corrects when several transactions share the first second).
//  More than 1,000 successful first-minute transactions: status too_large (nothing guessed).
import { MAX_TXS, RPC_PARALLEL, SCHEMA, WINDOW_S } from "./config.js";
import { fnum, finite } from "./coingecko.js";
import { feePayer, firstMinuteTx, initPayer, trades } from "./parse.js";
import { RpcErr, Stop } from "./rpc.js";

const TOKEN_PROGRAMS = new Set(["TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"]);
const BIG = 1e18;
const isObj = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
const bt = (x) => x.blockTime || BIG; // Python: (x.get("blockTime") or 1e18)

async function pool(n, items, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

/** -> raw {source, t0, creator, buys, extra, rpc_calls} or {status, t0?, rpc_calls}. */
export async function chainFirstMinute(mint, { rpc, deadline, price }) {
  const start = rpc.state.calls;
  let res;
  try {
    res = await chainRead(mint, rpc, deadline, price);
  } catch (e) {
    if (e instanceof Stop) res = { status: e.message.includes("cap") ? "rpc_cap" : "rpc_rate_limited" };
    else throw e;
  }
  res.rpc_calls = rpc.state.calls - start;
  return res;
}

async function chainRead(mint, rpc, deadline, price) {
  const light = { transactionDetails: "signatures", sortOrder: "asc", limit: MAX_TXS };
  const [acc, res] = await Promise.all([
    rpc.call("getAccountInfo", [mint, { encoding: "jsonParsed" }]),
    rpc.call("getTransactionsForAddress", [mint, light]),
  ]);
  const val = isObj(acc) ? acc.value : null;
  if (isObj(val)) {
    const data = val.data;
    const parsed = isObj(data) ? data.parsed : null;
    if (!TOKEN_PROGRAMS.has(val.owner) || !isObj(parsed) || parsed.type !== "mint") return { status: "not_a_mint" };
  }
  if (res instanceof RpcErr || !isObj(res)) return { status: "first_call_failed" };
  const sigs = (res.data || []).filter((x) => isObj(x) && x.signature);
  if (!sigs.length) return { status: "no_transactions" };
  const times = sigs.filter((x) => x.blockTime).map((x) => x.blockTime);
  if (!times.length) return { status: "no_transactions" };
  const t0 = Math.min(...times);
  const end = t0 + WINDOW_S;
  if (Date.now() / 1000 < end + 30) return { status: "too_recent", t0 };
  let listed = sigs.filter((x) => bt(x) <= end);
  const lastT = Math.max(...sigs.map((x) => x.blockTime || 0));
  const extraCalls = { light_calls: 1, gap_call: false };
  if (sigs.length >= MAX_TXS && lastT <= end) {
    // the 1,000 listed signatures end inside the first minute (failed transactions fill it): list the rest
    const lastSlot = Math.max(...sigs.map((x) => x.slot));
    const f2 = { ...light, filters: { slot: { gte: lastSlot }, blockTime: { lte: end }, status: "succeeded" } };
    const r2 = await rpc.call("getTransactionsForAddress", [mint, f2]);
    Object.assign(extraCalls, { light_calls: 2, gap_call: true });
    if (r2 instanceof RpcErr || !isObj(r2)) return { status: "rpc_error" };
    const seen = new Set(listed.map((x) => x.signature));
    const more = (r2.data || []).filter((x) => isObj(x) && x.signature && !seen.has(x.signature));
    listed = listed.concat(more);
    if ((r2.data || []).length >= MAX_TXS) return { status: "too_large", t0 };
  }
  const ok = listed.filter((x) => (x.err === null || x.err === undefined) && bt(x) <= end);
  if (ok.length > MAX_TXS) return { status: "too_large", t0 };
  if (!ok.length) {
    return { source: "chain", t0, creator: null, buys: [], schema: SCHEMA, extra: { transactions: 0, creator_sell_s: null, ...extraCalls } };
  }
  // Python {sig: i for i, x in enumerate(ok)}: a repeated signature keeps its last index
  const rank = new Map();
  ok.forEach((x, i) => rank.set(x.signature, i));
  const bySlot = new Map();
  for (const x of ok) bySlot.set(x.slot, (bySlot.get(x.slot) ?? 0) + 1);
  const ranges = [];
  let cur = null;
  let n = 0;
  for (const s of [...bySlot.keys()].sort((a, b) => a - b)) {
    if (cur === null || n + bySlot.get(s) > 100) {
      if (cur) ranges.push(cur);
      cur = [s, s];
      n = 0;
    }
    cur[1] = s;
    n += bySlot.get(s);
  }
  ranges.push(cur);
  const full = { transactionDetails: "full", sortOrder: "asc", limit: 100, encoding: "jsonParsed", maxSupportedTransactionVersion: 1 };

  const parts = await pool(RPC_PARALLEL, ranges, async ([lo, hi], i) => {
    const last = i === ranges.length - 1;
    const flt = last ? { slot: { gte: lo }, blockTime: { lte: end }, status: "succeeded" } : { slot: { gte: lo, lte: hi }, status: "succeeded" };
    let got = [];
    let token = null;
    for (let page = 0; page < 12; page++) {
      if (Date.now() > deadline) return [null, "timeout"];
      const o = { ...full, filters: flt };
      if (token) o.paginationToken = token;
      const r = await rpc.call("getTransactionsForAddress", [mint, o]);
      if (r instanceof RpcErr || !isObj(r)) return [null, r instanceof RpcErr && r.code === "timeout" ? "timeout" : "rpc_error"];
      const data = r.data || [];
      got = got.concat(data);
      token = r.paginationToken;
      if (!token || data.length < 100) break;
    }
    return [got, null];
  });
  for (const [, err] of parts) if (err) return { status: err };
  const txs = new Map();
  for (const [got] of parts) {
    for (const t of got) {
      const s = (((t || {}).transaction || {}).signatures || [null])[0];
      if (s && ((t.meta || {}).err === null || (t.meta || {}).err === undefined) && bt(t) <= end) txs.set(s, t);
    }
  }
  if (txs.size > MAX_TXS) return { status: "too_large", t0 };
  const order = [...txs.keys()].sort((a, b) => {
    const ra = rank.has(a) ? rank.get(a) : 1e9;
    const rb = rank.has(b) ? rank.get(b) : 1e9;
    if (ra !== rb) return ra - rb;
    const sa = txs.get(a).slot || 0;
    const sb = txs.get(b).slot || 0;
    if (sa !== sb) return sa - sb;
    return a < b ? -1 : a > b ? 1 : 0;
  });
  let creator = null;
  let creatorRule = null;
  for (const s of order) {
    const p = initPayer(txs.get(s), mint);
    if (p) {
      creator = p;
      creatorRule = "initialize_mint";
      break;
    }
  }
  if (!creator && order.length) {
    creator = feePayer(txs.get(order[0]));
    creatorRule = creator ? "earliest_transaction" : null;
  }
  const buys = [];
  let creatorBuy = 0.0;
  let sell = null;
  let sellSig = null;
  for (const s of order) {
    const t = txs.get(s);
    const when = t.blockTime || t0;
    const px = await price(when);
    const fm = firstMinuteTx(mint, t, px, creator);
    creatorBuy += finite(fm.creatorBuyUsd) ? fm.creatorBuyUsd : 0.0;
    for (const [w, usd] of fm.buys) buys.push({ wallet: w, t: Math.trunc(when - t0), usd: fnum(usd), sol: null, sig: s });
    if (sell === null && creator) {
      for (const tr of trades(t, mint)) {
        if (tr.wallet === creator && tr.side === "sell") {
          sell = when - t0;
          sellSig = s;
          break;
        }
      }
    }
  }
  return {
    source: "chain",
    t0,
    creator,
    buys,
    schema: SCHEMA,
    extra: {
      transactions: txs.size,
      listed_first_minute: ok.length,
      ranges: ranges.length,
      creator_sell_s: sell,
      creator_buy_usd: creatorBuy,
      creator_rule: creatorRule,
      price_source: [...price.used].sort(),
      first_sig: order[0] ?? null,
      creator_sell_sig: sellSig,
      ...extraCalls,
    },
  };
}

/** lookup.py chain_creator: fee payer of the mint's earliest successful transaction (one call), for the CoinGecko
 *  fallback. -> {creator, blockTime, rpcCalls}. */
export async function chainCreator(mint, rpc) {
  const start = rpc.state.calls;
  let r = null;
  try {
    r = await rpc.call("getTransactionsForAddress", [
      mint,
      { transactionDetails: "full", sortOrder: "asc", limit: 1, encoding: "jsonParsed", maxSupportedTransactionVersion: 1, filters: { status: "succeeded" } },
    ]);
  } catch (e) {
    if (!(e instanceof Stop)) throw e;
    r = null;
  }
  const rpcCalls = rpc.state.calls - start;
  const data = isObj(r) ? r.data || [] : [];
  if (!data.length) return { creator: null, blockTime: null, rpcCalls };
  return { creator: feePayer(data[0]), blockTime: data[0].blockTime ?? null, rpcCalls };
}
