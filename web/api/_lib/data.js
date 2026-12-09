// Data the route reads from the deployed static files over HTTP (same origin), kept in memory per instance.
//   data/lookup_static/NN.json     dataset membership, snapshot lines, saved first minutes, core 1, pool sizes (64 shards)
//   data/manifest.json + strings.bin   dataset token names and symbols (masked at build time)
//   data/wallet_pools.csv          wallet pools of the confirmed cores (wallet_pools.parquet)
//   data/hosted/meta.json          written by scripts/assemble-deploy.mjs: version, label names, counts
//   data/hosted/wallet_k.bin       per wallet: dataset tokens whose saved lists hold it (k) and CoinGecko label
//   data/hosted/token_lists/NN.json   per dataset token: the wallets on its saved lists (first 4 bytes of the wallet key)
// Wallet key: the first 6 bytes of SHA-256(the 32 address bytes) (./b58.js walletKey).
//   data/hosted/coins.json         CoinGecko top 1,000 coins with their listed Solana addresses (name check)
//   data/hosted/sol_usd.json       the saved hourly SOL/USD series (launch_parse.Price)
import { hexShardName, lookupShardName, walletKey } from "./b58.js";

const FETCH_TIMEOUT_MS = 12_000;
const cache = new Map(); // origin + path -> Promise (failed loads are forgotten, so the next request tries again)

export class DataUnavailable extends Error {
  constructor(what) {
    super(what);
    this.name = "DataUnavailable";
  }
}

async function fetchOk(url, kind) {
  let r;
  try {
    r = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), headers: { accept: kind === "json" ? "application/json" : "*/*" } });
  } catch (e) {
    throw new DataUnavailable(`fetch:${e?.name ?? "Error"}`);
  }
  if (r.status === 404) return null;
  if (!r.ok) throw new DataUnavailable(`http:${r.status}`);
  return kind === "json" ? r.json() : kind === "text" ? r.text() : r.arrayBuffer();
}

function load(origin, path, kind, build = (x) => x) {
  const k = `${origin}|${path}|${kind}`;
  let p = cache.get(k);
  if (!p) {
    p = fetchOk(`${origin}/${path}`, kind).then((x) => (x === null ? null : build(x)));
    cache.set(k, p);
    p.catch(() => cache.delete(k));
  }
  return p;
}

// ---------------------------------------------------------------- lookup_static (snapshot)
/** {meta, rec}: rec is the token's compact record or null when the token is not in the dataset. */
export async function lookupShard(origin, token) {
  const sh = await load(origin, `data/lookup_static/${lookupShardName(token)}.json`, "json");
  if (!sh || !sh.meta || !sh.tokens) throw new DataUnavailable("lookup_static");
  return { meta: sh.meta, rec: sh.tokens[token] ?? null };
}

// ---------------------------------------------------------------- dataset names (strings.bin)
function buildNames([manifest, buf]) {
  const n = manifest.rows;
  const cols = {};
  for (const c of manifest.columns || []) {
    if (c.kind !== "str" || c.file !== "strings.bin" || !["token_address", "name", "symbol"].includes(c.name)) continue;
    const offs = new Uint32Array(buf, c.offsets_offset, n + 1);
    const text = new TextDecoder().decode(new Uint8Array(buf, c.bytes_offset, c.bytes_length));
    cols[c.name] = (i) => text.slice(offs[i], offs[i + 1]);
  }
  if (!cols.token_address) throw new DataUnavailable("strings.bin");
  const index = new Map();
  for (let i = 0; i < n; i++) index.set(cols.token_address(i), i);
  return { index, name: cols.name ?? (() => ""), symbol: cols.symbol ?? (() => "") };
}

/** {name, symbol, masked} of a dataset token as the map ships it, or null. */
export async function datasetName(origin, token) {
  const k = `${origin}|names`;
  let p = cache.get(k);
  if (!p) {
    p = Promise.all([load(origin, "data/manifest.json", "json"), load(origin, "data/strings.bin", "buf")]).then(([m, b]) => {
      if (!m || !b) throw new DataUnavailable("names");
      return buildNames([m, b]);
    });
    cache.set(k, p);
    p.catch(() => cache.delete(k));
  }
  const names = await p;
  const i = names.index.get(token);
  if (i === undefined) return null;
  const name = names.name(i) || null;
  const symbol = names.symbol(i) || null;
  // scripts/build_data.py mask_names: "(name hidden)" / "SYM (name hidden)" and the symbol "(hidden)"
  const masked = (name && name.includes("(name hidden)")) || symbol === "(hidden)";
  return { name, symbol, masked };
}

// ---------------------------------------------------------------- wallet pools (wallet_pools.csv)
function buildPools(text) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  const head = lines.shift().split(",");
  const col = (name) => {
    const i = head.indexOf(name);
    if (i < 0) throw new DataUnavailable("wallet_pools.csv:" + name);
    return i;
  };
  const [ci, wi, li, si] = [col("core_id"), col("wallet"), col("launches_seen_any"), col("seen_buying_at_launch")];
  const rows = new Map(); // wallet -> [{core_id, launches_seen_any, seen_buying_at_launch}] in file order
  for (const line of lines) {
    const f = line.split(",");
    const w = f[wi];
    const row = { core_id: Number(f[ci]), launches_seen_any: Number(f[li]), seen_buying_at_launch: f[si] === "yes" };
    const list = rows.get(w);
    if (list) list.push(row);
    else rows.set(w, [row]);
  }
  return rows;
}

export async function walletPoolRows(origin) {
  const rows = await load(origin, "data/wallet_pools.csv", "text", buildPools);
  if (!rows) throw new DataUnavailable("wallet_pools.csv");
  return rows;
}

// ---------------------------------------------------------------- hosted tables (scripts/assemble-deploy.mjs)
export async function hostedMeta(origin) {
  const m = await load(origin, "data/hosted/meta.json", "json");
  if (!m || !m.version) throw new DataUnavailable("hosted/meta.json");
  return m;
}

function buildWalletK(buf) {
  const dv = new DataView(buf);
  if (dv.byteLength < 8 || dv.getUint32(0, false) !== 0x43574836) throw new DataUnavailable("wallet_k.bin"); // "CWH6"
  const n = dv.getUint32(4, true);
  const hi = new Uint32Array(buf.slice(8, 8 + 4 * n));
  const lo = new Uint16Array(buf.slice(8 + 4 * n, 8 + 6 * n));
  const k = new Uint16Array(buf.slice(8 + 6 * n, 8 + 8 * n));
  const lab = new Uint8Array(buf.slice(8 + 8 * n, 8 + 9 * n));
  return { n, hi, lo, k, lab };
}

/** (address) -> {k, labelId} or null, from the sorted 6-byte keys of data/hosted/wallet_k.bin. */
export async function walletKLookup(origin) {
  const t = await load(origin, "data/hosted/wallet_k.bin", "buf", buildWalletK);
  if (!t) throw new DataUnavailable("wallet_k.bin");
  return (address) => {
    const key = walletKey(address);
    if (!key) return null;
    let a = 0;
    let b = t.n - 1;
    while (a <= b) {
      const m = (a + b) >> 1;
      const c = t.hi[m] !== key.hi ? t.hi[m] - key.hi : t.lo[m] - key.lo;
      if (c === 0) return { k: t.k[m], labelId: t.lab[m] };
      if (c < 0) a = m + 1;
      else b = m - 1;
    }
    return null;
  };
}

/** Set of 4-byte wallet keys on the dataset token's saved lists (empty set: none), or null when the file is missing. */
export async function tokenListKeys(origin, token) {
  const sh = await load(origin, `data/hosted/token_lists/${hexShardName(token)}.json`, "json");
  if (!sh || !sh.t) throw new DataUnavailable("token_lists");
  const b64 = sh.t[token];
  if (!b64) return new Set();
  const raw = Buffer.from(b64, "base64");
  const out = new Set();
  for (let i = 0; i + 4 <= raw.length; i += 4) out.add(raw.readUInt32LE(i));
  return out;
}

export async function coinsTable(origin) {
  const c = await load(origin, "data/hosted/coins.json", "json");
  if (!c || !Array.isArray(c.coins)) throw new DataUnavailable("coins.json");
  return c;
}

export async function solSeries(origin) {
  const s = await load(origin, "data/hosted/sol_usd.json", "json");
  if (!s || !Array.isArray(s.t) || s.t.length < 2) throw new DataUnavailable("sol_usd.json");
  return s;
}
