// Port of analysis/q1_parse.py (trades, pool_flows, fee_payer), analysis/launch_parse.py first_minute (run on one
// transaction at a time, as analysis/lookup.py does) and the creator rule of analysis/n13_creator_fix.py (fee payer of the
// transaction that initializes the token's mint). Inputs are getTransactionsForAddress "full" rows (jsonParsed).
//
// One difference from Python: the token accounts of a transaction are summed in ascending account-index order, where
// Python iterates a set. With one or two accounts per owner and kind (the usual case) the sums are identical; with three
// or more they can differ in the last bit of a float.
export const WSOL = "So11111111111111111111111111111111111111112";
const STABLES = new Set(["EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB"]);
const RENT_SOL = 0.00203928;

const isNone = (v) => v === null || v === undefined;

function keysOf(tx) {
  return (tx.transaction.message.accountKeys || []).map((k) =>
    k !== null && typeof k === "object" ? [k.pubkey, Boolean(k.signer)] : [k, false],
  );
}

function balances(rows) {
  const d = new Map();
  for (const b of rows || []) {
    const amt = b.uiTokenAmount || {};
    let v = amt.uiAmount;
    if (isNone(v)) {
      const raw = Number(amt.amount ?? "0");
      const dec = Number(amt.decimals ?? 0);
      v = Number.isFinite(raw) && Number.isInteger(dec) ? raw / 10 ** dec : 0.0;
    }
    d.set(b.accountIndex, [b.mint, b.owner, Number(v)]);
  }
  return d;
}

function union(pre, post) {
  return [...new Set([...pre.keys(), ...post.keys()])].sort((a, b) => a - b);
}

const failed = (tx) => !tx || typeof tx !== "object" || !isNone((tx.meta || {}).err);

/** [{wallet, side: "buy"|"sell"|null, d_token, sol, stable, fee_payer}] for signers whose token balance changed. */
export function trades(tx, mint) {
  if (failed(tx)) return [];
  const meta = tx.meta;
  const keys = keysOf(tx);
  const pre = balances(meta.preTokenBalances);
  const post = balances(meta.postTokenBalances);
  const idxs = union(pre, post);
  const out = [];
  keys.forEach(([w, signer], i) => {
    if (!signer) return;
    let dTok = 0.0;
    let dws = 0.0;
    let dst = 0.0;
    let created = 0;
    let closed = 0;
    for (const idx of idxs) {
      const [m, o] = post.get(idx) || pre.get(idx);
      if (o !== w) continue;
      const a = pre.has(idx) ? pre.get(idx)[2] : 0.0;
      const b = post.has(idx) ? post.get(idx)[2] : 0.0;
      if (m === mint) dTok += b - a;
      else if (m === WSOL) dws += b - a;
      else if (STABLES.has(m)) dst += b - a;
      if (post.has(idx) && !pre.has(idx)) created += 1;
      else if (pre.has(idx) && !post.has(idx)) closed += 1;
    }
    if (Math.abs(dTok) <= 0) return;
    const lam = (meta.postBalances[i] - meta.preBalances[i]) / 1e9;
    const fee = i === 0 ? (meta.fee ?? 0) / 1e9 : 0.0;
    const dSol = lam + fee + dws + (created - closed) * RENT_SOL;
    let side = null;
    if (dTok > 0 && (dSol < 0 || dst < 0)) side = "buy";
    else if (dTok < 0 && (dSol > 0 || dst > 0)) side = "sell";
    out.push({ wallet: w, side, d_token: dTok, sol: side ? Math.abs(dSol) : 0.0, stable: side ? Math.abs(dst) : 0.0, fee_payer: i === 0 });
  });
  return out;
}

/** Pool-side view of one transaction (q1_parse.pool_flows): non-signer owners whose token balance changed and that also
 *  moved a quote side. -> {owners, d_token_pools, quote_sol, quote_stable, pool_side} or null for a failed transaction. */
export function poolFlows(tx, mint) {
  if (failed(tx)) return null;
  const meta = tx.meta;
  const keys = keysOf(tx);
  const kidx = new Map();
  keys.forEach(([k], i) => kidx.set(k, i));
  const signers = new Set(keys.filter(([, s]) => s).map(([k]) => k));
  const pre = balances(meta.preTokenBalances);
  const post = balances(meta.postTokenBalances);
  const byOwner = new Map();
  for (const idx of union(pre, post)) {
    const [m, o] = post.get(idx) || pre.get(idx);
    if (isNone(o) || signers.has(o)) continue;
    const a = pre.has(idx) ? pre.get(idx)[2] : 0.0;
    const b = post.has(idx) ? post.get(idx)[2] : 0.0;
    let d = byOwner.get(o);
    if (!d) {
      d = [0.0, 0.0, 0.0];
      byOwner.set(o, d);
    }
    if (m === mint) d[0] += b - a;
    else if (m === WSOL) d[1] += b - a;
    else if (STABLES.has(m)) d[2] += b - a;
  }
  let qs = 0.0;
  let qu = 0.0;
  let dTok = 0.0;
  let n = 0;
  const sides = new Set();
  for (const [o, [tk, ws, st]] of byOwner) {
    if (Math.abs(tk) <= 0) continue;
    let lam = 0.0;
    if (kidx.has(o)) {
      const i = kidx.get(o);
      lam = (meta.postBalances[i] - meta.preBalances[i]) / 1e9;
    }
    if (Math.abs(ws + lam) <= 0 && Math.abs(st) <= 0) continue; // moved the token without a quote side: not a pool
    n += 1;
    qs += Math.abs(ws + lam);
    qu += Math.abs(st);
    dTok += tk;
    sides.add(tk < 0 ? "buy" : "sell"); // pool gave tokens = someone bought
  }
  return {
    owners: n,
    d_token_pools: dTok,
    quote_sol: qs,
    quote_stable: qu,
    pool_side: sides.size === 0 ? null : sides.size === 1 ? [...sides][0] : "both",
  };
}

export function feePayer(tx) {
  try {
    return keysOf(tx)[0][0] ?? null;
  } catch {
    return null;
  }
}

/** Fee payer of the transaction when it initializes `mint` (initializeMint / initializeMint2, outer or inner), else null. */
export function initPayer(tx, mint) {
  if (!tx || typeof tx !== "object") return null;
  const ixs = [...(((tx.transaction || {}).message || {}).instructions || [])];
  for (const g of (tx.meta || {}).innerInstructions || []) ixs.push(...(g.instructions || []));
  for (const ix of ixs) {
    const p = ix && typeof ix === "object" ? ix.parsed : null;
    if (p && typeof p === "object" && (p.type === "initializeMint" || p.type === "initializeMint2") && (p.info || {}).mint === mint) {
      return feePayer(tx);
    }
  }
  return null;
}

/**
 * launch_parse.first_minute for one transaction, with the SOL price `px` at its block time already looked up.
 * buyers: signers with side "buy", plus signers that received the token in a transaction whose pool side only gave
 * tokens (small buys the rent adjustment leaves without a side); the creator is left out (its buys summed apart).
 * size: the pool-side quote amount when exactly one wallet bought in the transaction, else the signer's own quote change.
 * -> {buys: [[wallet, usd, signerUsd]], creatorBuyUsd}
 */
export function firstMinuteTx(mint, tx, px, creator) {
  const trs = trades(tx, mint);
  const pf = poolFlows(tx, mint);
  let b = trs.filter((x) => x.side === "buy");
  if (pf && pf.pool_side === "buy") b = b.concat(trs.filter((x) => x.side === null && x.d_token > 0));
  const buys = [];
  let creatorBuyUsd = 0.0;
  for (const x of b) {
    const signerUsd = x.side === "buy" ? (x.stable > 0 ? x.stable : x.sol * px) : NaN;
    let usd;
    if (b.length === 1 && pf && (pf.quote_sol > 0 || pf.quote_stable > 0)) {
      usd = pf.quote_stable > 0 ? pf.quote_stable : pf.quote_sol * px;
    } else {
      usd = x.side === "buy" ? signerUsd : 0.0;
    }
    if (x.wallet === creator) {
      creatorBuyUsd += usd;
      continue;
    }
    buys.push([x.wallet, usd, signerUsd]);
  }
  return { buys, creatorBuyUsd };
}
