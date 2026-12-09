// Local test of the hosted lookup, without deploying:
//   node web/scripts/assemble-deploy.mjs              (builds D:\gecko\tmp\cutouts-hosted from web/out + web/api)
//   node web/scripts/test-hosted-lookup.mjs [deployDir]
//
// Loads the function from the assembled folder (api/lookup.js) and calls its fetch handler with test requests. A local
// HTTP server serves the assembled folder as the "same origin" (STATIC_ORIGIN), and a small stand-in Upstash REST server
// tests the shared-limit path. SOLANA_RPC_URL and COINGECKO_API_KEY are read from D:\gecko\.env.local into this
// process's environment only; they are never printed or written. At most 6 live lookups (MAX_LIVE) are made.
//
// Tests: status and refusals (no keys, turned off, invalid address, non-canonical URL, cross-site, POST); a landing
// example from the snapshot; two landing examples read from the chain (forced) and compared with
// web/public/data/lookup_examples.json and token_static/; a dataset token whose first minute is not in the saved read
// (compared with analysis/lookup.py's own result in data/derived/lookup_cache/); a dataset token never read before; a
// token outside the dataset; a repeat (cache header); the per-visitor limit; the daily cap (DAILY_RPC_CAP set low),
// including a cap reached part way through a read; and the Upstash path. Results: tmp/hosted-lookup-test.json.
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..", "..");
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const DRY = process.argv.includes("--dry"); // no RPC or CoinGecko request at all (checks the plumbing; live checks fail)
const dep = resolve(args[0] ?? join(root, "tmp", "cutouts-hosted"));
const RESULTS = join(root, "tmp", DRY ? "hosted-lookup-test.dry.json" : "hosted-lookup-test.json");
const MAX_LIVE = 6;
const HOST = "https://cutouts-henna.vercel.app";

if (!existsSync(join(dep, "api", "lookup.js")) || !existsSync(join(dep, "data", "hosted", "meta.json"))) {
  console.error(`No assembled folder at ${dep}: run node web/scripts/assemble-deploy.mjs first.`);
  process.exit(1);
}

// ---------------------------------------------------------------- tokens
const EX_POOL = "EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N"; // landing example "pool launch" (core 3)
const EX_CROWD = "4h5LwnV248hPw1Z9qUxnyxxKfHQkfheyocx1JLWxpump"; // landing example "general crowd" (core 1)
const DS_LOCAL = "575ebgQDTYSUhQqigJZUydUbbtE2wonu6CNG98kp5vRh"; // dataset, not in the saved read; lookup.py read it on 8 Dec
const DS_NEW = "12syZQp86tq8wRMNEUgiSmuHznaUePzxN1aK7LBB6boY"; // dataset (core 5), never read: first by address of its kind
const OUTSIDE = "G3WCFyfYU2vS6xzrs2vuAYGo4uFJXkpCSCLi69M6pump"; // not in the dataset; lookup.py read it on 8 Dec
const OUTSIDE_2 = "2hy9gS37vK44ytt8Xtbw7uH4dSpUX6b8Xh2uHwLipump"; // not in the dataset (refused by the limits below)
const DS_NOT_READ = ["13a9JQNTkqMuefCYe4nRRo3RnS9V9buyg4gcGCsiLADg", "13aAWoZYKNvF1rLMLQ9NF6ezfFdLfX1bNResmKahDAd3", "13cucit6zvhffQSDGSR3RBtkjbCYwe8EAGp8tAeBff4q"];
const short = (a) => `${a.slice(0, 4)}…${a.slice(-4)}`;

// ---------------------------------------------------------------- keys (this process only; never printed)
function loadKeys() {
  let text = "";
  try {
    text = readFileSync(join(root, ".env.local"), "utf8");
  } catch {
    return 0;
  }
  let n = 0;
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*(SOLANA_RPC_URL|COINGECKO_API_KEY)\s*=\s*(.*)$/.exec(line);
    if (m) {
      process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
      n += 1;
    }
  }
  return n;
}

// ---------------------------------------------------------------- local "same origin" static server
const TYPES = { ".json": "application/json; charset=utf-8", ".bin": "application/octet-stream", ".csv": "text/csv; charset=utf-8", ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
const staticHits = new Map();
function staticServer() {
  const srv = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
    staticHits.set(path.split("/").slice(0, 3).join("/"), (staticHits.get(path.split("/").slice(0, 3).join("/")) ?? 0) + 1);
    const file = normalize(join(dep, path));
    if (!file.startsWith(dep + sep)) return void res.writeHead(403).end();
    let st;
    try {
      st = statSync(file);
    } catch {
      return void res.writeHead(404).end();
    }
    if (!st.isFile()) return void res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "content-length": st.size });
    createReadStream(file).pipe(res);
  });
  return new Promise((done) => srv.listen(0, "127.0.0.1", () => done(srv)));
}

// ---------------------------------------------------------------- stand-in Upstash REST (the commands the store uses)
function standInUpstash(token) {
  const kv = new Map();
  let calls = 0;
  const live = (k) => {
    const e = kv.get(k);
    if (e && e.exp && e.exp <= Date.now()) {
      kv.delete(k);
      return null;
    }
    return e ?? null;
  };
  function run(cmd) {
    const [c, ...a] = cmd.map(String);
    const C = c.toUpperCase();
    switch (C) {
      case "GET": {
        const e = live(a[0]);
        return e && e.type === "str" ? e.v : null;
      }
      case "SET": {
        const e = { type: "str", v: a[1], exp: 0 };
        const i = a.findIndex((x) => x.toUpperCase() === "EX");
        if (i >= 0) e.exp = Date.now() + Number(a[i + 1]) * 1000;
        kv.set(a[0], e);
        return "OK";
      }
      case "INCRBY":
      case "DECRBY": {
        const e = live(a[0]) ?? { type: "str", v: "0", exp: 0 };
        const v = Number(e.v) + (C === "INCRBY" ? 1 : -1) * Number(a[1]);
        e.v = String(v);
        kv.set(a[0], e);
        return v;
      }
      case "EXPIRE":
      case "PEXPIRE": {
        const e = live(a[0]);
        if (!e) return 0;
        e.exp = Date.now() + Number(a[1]) * (C === "EXPIRE" ? 1000 : 1);
        return 1;
      }
      case "ZREMRANGEBYSCORE": {
        const e = live(a[0]);
        if (!e) return 0;
        let n = 0;
        for (const [m, s] of e.v) if (s >= Number(a[1]) && s <= Number(a[2])) n += e.v.delete(m) ? 1 : 0;
        return n;
      }
      case "ZADD": {
        const e = live(a[0]) ?? { type: "zset", v: new Map(), exp: 0 };
        kv.set(a[0], e);
        const fresh = !e.v.has(a[2]);
        e.v.set(a[2], Number(a[1]));
        return fresh ? 1 : 0;
      }
      case "ZCARD":
        return live(a[0])?.v.size ?? 0;
      case "ZREM":
        return live(a[0])?.v.delete(a[1]) ? 1 : 0;
      case "ZRANGE": {
        const e = live(a[0]);
        if (!e) return [];
        const arr = [...e.v].sort((x, y) => x[1] - y[1]).slice(Number(a[1]), Number(a[2]) + 1);
        return a.some((x) => x.toUpperCase() === "WITHSCORES") ? arr.flatMap(([m, s]) => [m, String(s)]) : arr.map(([m]) => m);
      }
      default:
        throw new Error(`unknown command ${C}`);
    }
  }
  const srv = createServer((req, res) => {
    let body = "";
    req.on("data", (b) => (body += b));
    req.on("end", () => {
      calls += 1;
      const send = (st, obj) => res.writeHead(st, { "content-type": "application/json" }).end(JSON.stringify(obj));
      if (req.headers.authorization !== `Bearer ${token}`) return send(401, { error: "Unauthorized" });
      let cmds;
      try {
        cmds = JSON.parse(body);
      } catch {
        return send(400, { error: "bad json" });
      }
      const one = (c) => {
        try {
          return { result: run(c) };
        } catch (e) {
          return { error: e.message };
        }
      };
      if (req.url === "/pipeline" || req.url === "/multi-exec") return send(200, cmds.map(one));
      const r = one(cmds);
      return send(r.error ? 400 : 200, r);
    });
  });
  return new Promise((done) => srv.listen(0, "127.0.0.1", () => done({ srv, kv, calls: () => calls })));
}

// ---------------------------------------------------------------- helpers
const checks = [];
const rows = [];
let liveCount = 0;
function check(name, ok, detail = "") {
  checks.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` (${detail})` : ""}`);
}
// Network guard: RPC and CoinGecko requests go out only inside a budgeted live section; anything else is refused here
// (and counted), so a test that goes wrong cannot spend calls.
const realFetch = globalThis.fetch;
let allowNetwork = false;
let blocked = 0;
globalThis.fetch = (input, init) => {
  const u = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const external = u === process.env.SOLANA_RPC_URL || u.startsWith("https://pro-api.coingecko.com/");
  if (external && !allowNetwork) {
    blocked += 1;
    return Promise.reject(Object.assign(new Error("blocked by the test harness"), { name: "BlockedByTest" }));
  }
  return realFetch(input, init);
};
async function liveSection(what, fn) {
  if (DRY) return fn();
  liveCount += 1;
  if (liveCount > MAX_LIVE) throw new Error(`live lookup budget (${MAX_LIVE}) exceeded at ${what}`);
  allowNetwork = true;
  try {
    return await fn();
  } finally {
    allowNetwork = false;
  }
}

let handler;
let L;
let D;
let S;
let C;
let origin;

async function call(token, { ip = "198.51.100.1", query, headers = {}, method = "GET" } = {}) {
  const url = `${HOST}/api/lookup${query ?? `?token=${token}`}`;
  const t = Date.now();
  const res = await handler.fetch(new Request(url, { method, headers: { "x-forwarded-for": ip, "sec-fetch-site": "same-origin", ...headers } }));
  const text = await res.text();
  let body = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = null;
  }
  return { status: res.status, h: Object.fromEntries(res.headers), body, ms: Date.now() - t };
}

const rpcUsed = () => new S.Store(C.settings()).used("rpc");
const cgUsed = () => new S.Store(C.settings()).used("cg");

function row(test, token, r, rpcDelta, cgDelta) {
  const fm = r.body?.first_minute;
  rows.push({
    test,
    token: token ? short(token) : "",
    http: r.status,
    seconds: r.body?.seconds ?? +(r.ms / 1000).toFixed(2),
    rpc_calls: rpcDelta,
    cg_calls: cgDelta,
    first_minute: fm ? `${fm.status}${fm.source ? "/" + fm.source : ""}` : r.body?.error ?? "",
    buyers: fm?.buyers ?? "",
    cache: `${r.h["cache-control"] ?? ""}${r.h["x-lookup-source"] ? ` [${r.h["x-lookup-source"]}]` : ""}`,
    limits: r.h["x-lookup-limits"] ?? "",
  });
}

async function measured(test, token, fn) {
  const [r0, c0] = [await rpcUsed(), await cgUsed()];
  const r = await fn();
  const [r1, c1] = [await rpcUsed(), await cgUsed()];
  row(test, token, r, r1 - r0, c1 - c0);
  return { r, rpc: r1 - r0, cg: c1 - c0 };
}

const json = (p) => JSON.parse(readFileSync(p, "utf8"));
const FNV = (a) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < a.length; i++) {
    h ^= a.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
};

/** Compares buyer_list rows with the saved evidence rows of web/public/data/token_static (analysis/wallet_index.py). */
function compareWithTokenStatic(token, buyerList) {
  const sh = json(join(root, "web", "public", "data", "token_static", `${(FNV(token) % 256).toString(16).padStart(2, "0")}.json`));
  const f = sh.t[token]?.[1];
  if (!f) return { saved: 0 };
  const saved = new Map(f.b.map((r) => [r[0], r]));
  let same = 0;
  let k = 0;
  let inl = 0;
  let pools = 0;
  let sig = 0;
  const differ = [];
  for (const b of buyerList ?? []) {
    const s = saved.get(b.wallet);
    if (!s) continue;
    same += 1;
    if (s[1] === b.k) k += 1;
    if ((s[2] === 1) === b.in_lists) inl += 1;
    const sp = JSON.stringify((s[9] ?? []).map(([c, ls, seen]) => [c, ls, seen === 1]));
    const bp = JSON.stringify(b.pools.map((p) => [p.core_id, p.launches_seen_any, p.seen_buying_at_launch]));
    if (sp === bp) pools += 1;
    else if (differ.length < 3) differ.push(short(b.wallet));
    if (s[6] === b.first_sig) sig += 1;
  }
  return { saved: saved.size, live: buyerList?.length ?? 0, same_wallets: same, same_k: k, same_in_lists: inl, same_pools: pools, same_first_sig: sig, pool_differ: differ };
}

/** Field by field against another result's first_minute. */
function compareFm(a, b, fields) {
  const out = {};
  for (const f of fields) {
    const x = a?.[f];
    const y = b?.[f];
    const same = typeof x === "number" && typeof y === "number" ? Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y)) : JSON.stringify(x) === JSON.stringify(y);
    out[f] = same ? "same" : { hosted: x, reference: y };
  }
  return out;
}

const FM_FIELDS = ["t0_epoch", "buyers", "buys", "sub_cent_buyers", "sub_cent_buys", "median_buy_usd", "share_buys_under_1usd", "pool_wallets", "creator", "creator_sell_s"];

// ---------------------------------------------------------------- run
async function main() {
  const nKeys = loadKeys();
  const keys = { SOLANA_RPC_URL: process.env.SOLANA_RPC_URL, COINGECKO_API_KEY: process.env.COINGECKO_API_KEY };
  console.log(`keys read from .env.local: ${nKeys} of 2 (values not shown)`);
  if (nKeys < 2) throw new Error("both keys are needed in .env.local");
  for (const k of ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN", "VERCEL_ENV"]) delete process.env[k];
  const srv = await staticServer();
  origin = `http://127.0.0.1:${srv.address().port}`;
  Object.assign(process.env, { STATIC_ORIGIN: origin, LOOKUP_VISITOR_LIMIT: "2", LOOKUP_VISITOR_WINDOW_S: "600", DAILY_RPC_CAP: "5000", DAILY_CG_CAP: "1000" });
  handler = (await import(pathToFileURL(join(dep, "api", "lookup.js")).href)).default;
  L = await import(pathToFileURL(join(dep, "api", "_lib", "lookup.js")).href);
  D = await import(pathToFileURL(join(dep, "api", "_lib", "data.js")).href);
  S = await import(pathToFileURL(join(dep, "api", "_lib", "store.js")).href);
  C = await import(pathToFileURL(join(dep, "api", "_lib", "config.js")).href);
  const examples = json(join(root, "web", "public", "data", "lookup_examples.json")).examples;
  const exResult = (t) => examples.find((e) => e.token === t)?.result;
  const out = { started: new Date().toISOString(), comparisons: {} };

  // ---- 0. refusals and the status answer (no live lookup)
  delete process.env.SOLANA_RPC_URL;
  delete process.env.COINGECKO_API_KEY;
  let r = await call(null, { query: "?status=1" });
  check("status without keys says live: false", r.status === 200 && r.body?.live === false, JSON.stringify(r.body));
  r = await call(EX_POOL);
  check("lookup without keys: 503 not configured", r.status === 503 && r.body?.error === "not_configured");
  Object.assign(process.env, keys);
  r = await call(null, { query: "?status=1" });
  check("status with keys says live: true", r.status === 200 && r.body?.live === true && /approximate/.test(r.h["x-lookup-limits"] ?? ""), `limits header: ${r.h["x-lookup-limits"]}`);
  r = await handler.fetch(new Request(`${HOST}/api/lookup/status.json`));
  check("the site's status path (/api/lookup/status.json, rewritten on Vercel) answers too", r.status === 200 && (await r.json()).live === true);
  r = await call("not-a-solana-address0OIl");
  check("invalid address: 400", r.status === 400 && r.body?.error === "invalid_address", r.h["cache-control"]);
  row("invalid address", null, r, 0, 0);
  r = await call("1111111111111111111111111111111111111111111z");
  check("base58 that is not 32 bytes: 400", r.status === 400 && r.body?.error === "invalid_address");
  r = await call(EX_POOL, { query: `?token=${EX_POOL}&utm=1` });
  check("non-canonical query: 308 to the one URL per token", r.status === 308 && r.h.location === `/api/lookup?token=${EX_POOL}`, r.h.location);
  r = await call(EX_POOL, { headers: { "sec-fetch-site": "cross-site", origin: "https://elsewhere.example" } });
  check("cross-site request: 403", r.status === 403);
  r = await call(EX_POOL, { method: "POST" });
  check("POST: 405", r.status === 405);

  // ---- 1. landing example from the snapshot (no call)
  let m = await measured("example, snapshot", EX_CROWD, () => call(EX_CROWD));
  const exC = exResult(EX_CROWD);
  check(
    "dataset token with a saved first minute: snapshot, 0 calls, cached a day",
    m.r.status === 200 && m.rpc === 0 && m.cg === 0 && m.r.body.first_minute.source === "saved_chain_read" && m.r.h["cache-control"] === "public, s-maxage=86400",
  );
  out.comparisons.snapshot_vs_examples = compareFm(m.r.body.first_minute, exC.first_minute, ["t0_epoch", "buyers", "buys", "sub_cent_buyers", "sub_cent_buys", "median_buy_usd", "pool_wallets", "creator_sell_s", "timeline"]);

  // ---- 2. two landing examples read from the chain (forced, as lookup.py --chain), compared with the saved read
  for (const [tok, label] of [
    [EX_POOL, "example pool launch, chain (forced)"],
    [EX_CROWD, "example general crowd, chain (forced)"],
  ]) {
    const s = C.settings();
    const store = new S.Store(s);
    const { meta, rec } = await D.lookupShard(origin, tok);
    m = await liveSection(label, () =>
      measured(label, tok, async () => {
        const t = Date.now();
        const { body, cacheable } = await L.liveAnswer(tok, meta, rec, { origin, store, s, tStart: t, forceChain: true });
        return { status: 200, h: { "cache-control": cacheable ? C.CACHE_OK : "no-store", "x-lookup-source": "live (forced chain)", "x-lookup-limits": `${store.mode}` }, body, ms: Date.now() - t };
      }),
    );
    const fm = m.r.body.first_minute;
    const ex = exResult(tok).first_minute;
    const cmp = compareFm(fm, ex, FM_FIELDS);
    cmp.timeline = JSON.stringify(fm.timeline) === JSON.stringify(ex.timeline) ? "same" : `${(fm.timeline ?? []).filter((x, i) => JSON.stringify(x) !== JSON.stringify(ex.timeline?.[i])).length} of ${fm.timeline?.length} entries differ`;
    cmp.pool = JSON.stringify(fm.pool) === JSON.stringify(ex.pool) ? "same" : { hosted: fm.pool, reference: ex.pool };
    cmp.first_sig = fm.first_sig === ex.first_sig ? "same" : { hosted: fm.first_sig, reference: ex.first_sig };
    cmp.median_buy_sigs = JSON.stringify(fm.median_buy_sigs) === JSON.stringify(ex.median_buy_sigs) ? "same" : { hosted: fm.median_buy_sigs, reference: ex.median_buy_sigs };
    cmp.creator_rule = fm.creator_rule;
    cmp.buyer_rows_vs_token_static = compareWithTokenStatic(tok, fm.buyer_list);
    out.comparisons[label] = cmp;
    const core = ["buyers", "buys", "sub_cent_buys", "pool_wallets", "creator"].every((f) => cmp[f] === "same");
    check(`${label}: buyers, buys, sub-cent buys, pool wallets and creator match lookup_examples.json`, core, JSON.stringify(Object.fromEntries(Object.entries(cmp).filter(([, v]) => v !== "same" && typeof v !== "object")) ));
    const bs = cmp.buyer_rows_vs_token_static;
    check(`${label}: buyer rows match token_static (wallets, k, in_lists, pools, first signature)`, bs.saved === bs.live && bs.same_wallets === bs.saved && bs.same_k === bs.saved && bs.same_in_lists === bs.saved && bs.same_pools === bs.saved, JSON.stringify(bs));
  }

  // ---- 3. dataset token whose first minute is not in the saved read (lookup.py read it on 8 Dec)
  m = await liveSection("dataset, not in saved read", () => measured("dataset, not in saved read", DS_LOCAL, () => call(DS_LOCAL, { ip: "203.0.113.7" })));
  {
    const ref = json(join(root, "data", "derived", "lookup_cache", `${DS_LOCAL}.json`)).response;
    const fm = m.r.body?.first_minute;
    const cmp = compareFm(fm, ref.first_minute, [...FM_FIELDS, "transactions", "timeline"]);
    const refRows = new Map((ref.first_minute.buyer_list ?? []).map((b) => [b.wallet, b]));
    let same = 0;
    const diffs = [];
    for (const b of fm?.buyer_list ?? []) {
      const x = refRows.get(b.wallet);
      if (x && JSON.stringify(x) === JSON.stringify(b)) same += 1;
      else if (diffs.length < 3) diffs.push({ hosted: b, reference: x ?? null });
    }
    cmp.buyer_list = { reference_rows: refRows.size, hosted_rows: fm?.buyer_list?.length ?? 0, identical_rows: same, first_differences: diffs };
    cmp.lines = ["top_lists", "name_check", "liquidity", "last_day"].map((k) => `${k}: ${JSON.stringify(m.r.body?.[k]) === JSON.stringify(ref[k]) ? "same" : "differs"}`);
    out.comparisons["dataset, not in saved read (vs lookup.py 8 Dec)"] = cmp;
    check("dataset token read live: first minute matches lookup.py's result", m.r.status === 200 && ["buyers", "buys", "transactions", "creator", "timeline"].every((f) => cmp[f] === "same"), JSON.stringify(Object.keys(cmp).filter((k) => cmp[k] !== "same" && FM_FIELDS.concat(["transactions", "timeline"]).includes(k))));
    check("dataset token read live: buyer_list rows identical to lookup.py's (k, in_lists, label, pools, first buy)", cmp.buyer_list.identical_rows === cmp.buyer_list.reference_rows && cmp.buyer_list.hosted_rows === cmp.buyer_list.reference_rows, `${cmp.buyer_list.identical_rows} of ${cmp.buyer_list.reference_rows}`);
  }

  // ---- 4. dataset token never read before
  m = await liveSection("dataset, never read", () => measured("dataset, never read", DS_NEW, () => call(DS_NEW, { ip: "203.0.113.7" })));
  {
    const fm = m.r.body?.first_minute;
    out.comparisons["dataset, never read"] = { first_minute: fm ? { ...fm, buyer_list: `${fm.buyer_list?.length ?? 0} rows`, timeline: `${fm.timeline?.length ?? 0} buys` } : null, buyer_list_sample: fm?.buyer_list?.slice(0, 5) ?? null };
    check("dataset token never read: answered live", m.r.status === 200 && m.r.body?.dataset?.in_dataset === true && !!fm && m.rpc > 0, `${fm?.status} ${fm?.buyers ?? ""} buyers, ${m.rpc} RPC calls`);
  }

  // ---- 5. token outside the dataset (lookup.py read it on 8 Dec)
  m = await liveSection("outside the dataset", () => measured("outside the dataset", OUTSIDE, () => call(OUTSIDE, { ip: "192.0.2.10" })));
  {
    const ref = json(join(root, "data", "derived", "lookup_cache", `${OUTSIDE}.json`)).response;
    const fm = m.r.body?.first_minute;
    const cmp = compareFm(fm, ref.first_minute, [...FM_FIELDS, "transactions", "timeline"]);
    cmp.lines = Object.fromEntries(["top_lists", "name_check", "liquidity", "last_day"].map((k) => [k, m.r.body?.[k]?.status]));
    cmp.token_info = m.r.body?.token_info;
    cmp.buyer_list = fm?.buyer_list;
    out.comparisons["outside the dataset (vs lookup.py 8 Dec)"] = cmp;
    check("token outside the dataset: live read with CoinGecko lines", m.r.status === 200 && m.r.body?.dataset?.in_dataset === false && fm?.status === "ok" && m.r.body?.top_lists?.source === "coingecko", `${fm?.buyers} buyers, ${m.cg} CoinGecko calls`);
    check("token outside the dataset: first minute matches lookup.py's result", ["buyers", "buys", "transactions", "creator", "timeline"].every((f) => cmp[f] === "same"), JSON.stringify(Object.fromEntries(["buyers", "buys", "transactions", "creator"].map((f) => [f, cmp[f]]))));
    check("complete live result carries Cache-Control: public, s-maxage=86400", m.r.h["cache-control"] === "public, s-maxage=86400");
  }

  // ---- 6. repeat
  m = await measured("repeat (outside token)", OUTSIDE, () => call(OUTSIDE, { ip: "192.0.2.10" }));
  check("repeat: served from the result cache, cached: true, no call, same cache header", m.r.status === 200 && m.r.body?.cached === true && m.rpc === 0 && m.cg === 0 && m.r.h["cache-control"] === "public, s-maxage=86400" && m.r.h["x-lookup-source"] === "result-cache");

  // ---- 7. per-visitor limit (LOOKUP_VISITOR_LIMIT=2 here; 203.0.113.7 ran 2 live lookups above)
  m = await measured("visitor limit, outside token", OUTSIDE_2, () => call(OUTSIDE_2, { ip: "203.0.113.7" }));
  check("per-visitor limit: 429 rate_limited with Retry-After, no call", m.r.status === 429 && m.r.body?.error === "rate_limited" && Number(m.r.h["retry-after"]) > 0 && m.rpc === 0, m.r.body?.message);
  m = await measured("visitor limit, dataset token", DS_NOT_READ[0], () => call(DS_NOT_READ[0], { ip: "203.0.113.7" }));
  check("per-visitor limit, dataset token: snapshot answer (not cached) saying why", m.r.status === 200 && m.r.body?.first_minute?.status === "not_read" && /live lookups/.test(m.r.body?.first_minute?.message ?? "") && m.r.h["cache-control"] === "no-store" && m.rpc === 0, m.r.body?.first_minute?.message);
  r = await call(EX_CROWD, { ip: "203.0.113.7" });
  check("per-visitor limit does not touch saved answers", r.status === 200 && r.body?.first_minute?.source === "saved_chain_read");

  // ---- 8. daily cap reached (DAILY_RPC_CAP set to the calls made so far)
  const usedNow = await rpcUsed();
  process.env.DAILY_RPC_CAP = String(usedNow);
  m = await measured(`daily cap (DAILY_RPC_CAP=${usedNow}), outside token`, OUTSIDE_2, () => call(OUTSIDE_2, { ip: "192.0.2.99" }));
  check("daily cap: 429 daily_cap with the agreed message", m.r.status === 429 && m.r.body?.error === "daily_cap" && m.r.body?.message === C.MSG.daily_cap && m.rpc === 0, m.r.body?.message);
  m = await measured("daily cap, dataset token not read", DS_NOT_READ[1], () => call(DS_NOT_READ[1], { ip: "192.0.2.99" }));
  check("daily cap, dataset token: snapshot answer saying why", m.r.status === 200 && m.r.body?.first_minute?.status === "not_read" && /today's limit/.test(m.r.body?.first_minute?.message ?? "") && m.rpc === 0, m.r.body?.first_minute?.message);
  m = await measured("daily cap, dataset token saved", EX_POOL, () => call(EX_POOL, { ip: "192.0.2.99" }));
  check("daily cap, saved dataset token: still answered from the snapshot", m.r.status === 200 && m.r.body?.first_minute?.source === "saved_chain_read");

  // ---- 9. cap reached part way through a read (DAILY_RPC_CAP = used + 1)
  process.env.DAILY_RPC_CAP = String(usedNow + 1);
  m = await liveSection("cap part way", () =>
    measured(`cap part way (DAILY_RPC_CAP=${usedNow + 1})`, DS_NOT_READ[2], () => call(DS_NOT_READ[2], { ip: "192.0.2.150" })),
  );
  check("cap reached during a read: first minute rpc_cap, nothing cached, the cap holds", m.r.status === 200 && m.r.body?.first_minute?.status === "rpc_cap" && m.r.h["cache-control"] === "no-store" && m.rpc === 1, `${m.rpc} RPC call(s) made`);
  process.env.DAILY_RPC_CAP = "5000";

  // ---- 10. shared limits through a stand-in Upstash
  const standIn = await standInUpstash("test-token-not-a-secret");
  Object.assign(process.env, { UPSTASH_REDIS_REST_URL: `http://127.0.0.1:${standIn.srv.address().port}`, UPSTASH_REDIS_REST_TOKEN: "test-token-not-a-secret" });
  S.resetMemory(); // a fresh instance: nothing in memory
  r = await call(null, { query: "?status=1" });
  check("Upstash: status says limits shared", r.body?.limits === "shared" && /shared/.test(r.h["x-lookup-limits"] ?? ""), r.h["x-lookup-limits"]);
  const st = new S.Store(C.settings());
  const vk = S.visitorKey("2001:db8:1:2:3:4:5:6");
  const v1 = await st.visitorHit(vk, 2, 600);
  const v2 = await st.visitorHit(S.visitorKey("2001:db8:1:2:ffff::1"), 2, 600); // same /64
  const v3 = await st.visitorHit(vk, 2, 600);
  check("Upstash: per-visitor sliding window (IPv6 per /64) refuses the third lookup", v1.ok && v2.ok && !v3.ok && v3.retryAfterS > 500, JSON.stringify([v1, v2, v3]));
  const t1 = await st.take("rpc", 3, 5);
  const t2 = await st.take("rpc", 3, 5);
  check("Upstash: daily budget reserves calls and refunds a refused reservation", t1 && !t2 && (await st.used("rpc")) === 3);
  process.env.DAILY_RPC_CAP = "3";
  r = await call(OUTSIDE_2, { ip: "192.0.2.200" });
  check("Upstash: daily cap answered 429 from the shared counter", r.status === 429 && r.body?.error === "daily_cap" && /shared/.test(r.h["x-lookup-limits"] ?? ""));
  process.env.DAILY_RPC_CAP = "5000";
  const meta = await D.hostedMeta(origin);
  await st.setResult(`${C.SCHEMA}:${meta.version}:${DS_LOCAL}`, { ok: true, token: DS_LOCAL, schema: 3, first_minute: { status: "ok" }, kept: "from redis" }, 60);
  S.resetMemory();
  r = await call(DS_LOCAL, { ip: "192.0.2.201" });
  check("Upstash: result cache shared across instances", r.status === 200 && r.body?.kept === "from redis" && r.body?.cached === true && r.h["x-lookup-source"] === "result-cache");
  standIn.kv.set("lk:off", { type: "str", v: "1", exp: 0 });
  r = await call(null, { query: "?status=1" });
  const r2 = await call(OUTSIDE_2, { ip: "192.0.2.202" });
  check("Upstash: key lk:off turns the route off without a redeploy", r.body?.live === false && r2.status === 503 && r2.body?.error === "turned_off");
  standIn.kv.delete("lk:off");
  process.env.UPSTASH_REDIS_REST_URL = "http://127.0.0.1:9"; // nothing listens there
  r = await call(null, { query: "?status=1" });
  check("Upstash unreachable: falls back to memory and says limits approximate", r.body?.live === true && /approximate/.test(r.h["x-lookup-limits"] ?? ""));
  standIn.srv.close();
  for (const k of ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"]) delete process.env[k];

  // ---- 11. turned off by DAILY_RPC_CAP=0
  process.env.DAILY_RPC_CAP = "0";
  r = await call(null, { query: "?status=1" });
  const off = await call(OUTSIDE, { ip: "192.0.2.10" });
  check("DAILY_RPC_CAP=0: status live false, lookups 503 turned_off", r.body?.live === false && off.status === 503 && off.body?.error === "turned_off");
  process.env.DAILY_RPC_CAP = "5000";

  if (!DRY) check("no RPC or CoinGecko request outside the budgeted live lookups", blocked === 0, `${blocked} blocked`);
  srv.close();
  out.finished = new Date().toISOString();
  out.live_lookups = liveCount;
  out.blocked_requests = blocked;
  out.static_reads = Object.fromEntries(staticHits);
  out.rows = rows;
  out.checks = checks;
  writeFileSync(RESULTS, JSON.stringify(out, null, 1));

  console.log(`\nlive lookups: ${liveCount} of at most ${MAX_LIVE}`);
  console.log("\n| test | token | HTTP | s | RPC | CG | first minute | buyers | cache | limits |");
  console.log("|---|---|---|---|---|---|---|---|---|---|");
  for (const x of rows) console.log(`| ${x.test} | ${x.token} | ${x.http} | ${x.seconds} | ${x.rpc_calls} | ${x.cg_calls} | ${x.first_minute} | ${x.buyers} | ${x.cache} | ${x.limits} |`);
  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed; details in ${RESULTS}`);
  process.exitCode = failed.length ? 1 : 0;
}

main().catch((e) => {
  console.error(`test stopped: ${e?.name ?? "Error"}${e?.message && !/https?:\/\//.test(e.message) ? `: ${e.message}` : ""}`);
  process.exitCode = 1;
});
