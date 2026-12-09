// GET /api/lookup?token=<Solana token address>   hosted live lookup (Vercel Node.js function, Web-standard fetch handler)
// GET /api/lookup?status=1                        {ok, live, schema, limits}: the site's "is there a live route?" check.
//     scripts/assemble-deploy.mjs rewrites /api/lookup/status.json (the path the site asks) to this answer.
//
// Same result shape as analysis/lookup.py (SCHEMA 3; web/components/lookup/types.ts). How it answers:
//   400 missing or invalid address (an invalid address is cached a day: it never becomes valid)
//   308 to /api/lookup?token=<address> when the query is anything else (one canonical URL per token = one CDN entry)
//   503 not_configured (SOLANA_RPC_URL or COINGECKO_API_KEY missing) or turned_off (DAILY_RPC_CAP=0, or the Redis key
//       lk:off set); the status answer then says live: false, so the site keeps answering from the snapshot
//   200 dataset token with a saved first minute: the snapshot (no RPC or CoinGecko call, no limit counted)
//   200 live read: dataset tokens without a saved first minute, and every token outside the dataset
//   429 rate_limited (per visitor: LOOKUP_VISITOR_LIMIT uncached lookups per LOOKUP_VISITOR_WINDOW_S, default 5 per
//       10 min) or daily_cap (DAILY_RPC_CAP calls made today, default 5,000); a dataset token gets its snapshot answer
//       instead (200, not cached), with the reason in its first-minute line
//   502 the site's static files could not be read; 504 over 45 s; 500 internal error (logged by class name only)
// Complete answers carry Cache-Control: public, s-maxage=86400 (Vercel's CDN keeps them a day per URL) and are kept in
// the result cache (Upstash or memory) for a day too. Header x-lookup-limits says whether the limits are shared
// (Upstash Redis) or approximate (memory, per instance). Keys come from the environment only and are never logged.
import { isAddress } from "./_lib/b58.js";
import { CACHE_OK, HARD_TIMEOUT_MS, MSG, RESULT_TTL_S, SCHEMA, missingKeys, settings } from "./_lib/config.js";
import { DataUnavailable, hostedMeta, lookupShard } from "./_lib/data.js";
import { liveAnswer, snapshotAnswer } from "./_lib/lookup.js";
import { Store, visitorKey } from "./_lib/store.js";

const inFlight = new Map(); // token -> Promise<{status, body, cacheable}> (the same token asked twice at once runs once)
const short = (a) => `${a.slice(0, 4)}…${a.slice(-4)}`;
const LIMITS_TEXT = { shared: "shared (Upstash Redis)", approximate: "approximate (in-memory per instance)" };

function reply(request, status, obj, { cache = "no-store", headers = {}, store = null } = {}) {
  const h = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": cache,
    "x-content-type-options": "nosniff",
    ...headers,
  };
  if (store) h["x-lookup-limits"] = LIMITS_TEXT[store.mode];
  return new Response(request.method === "HEAD" ? null : JSON.stringify(obj), { status, headers: h });
}

const fail = (error, message, extra = {}) => ({ ok: false, schema: SCHEMA, error, message, ...extra });

function hostOf(request) {
  return request.headers.get("x-forwarded-host") || request.headers.get("host") || new URL(request.url).host;
}

/** A page on another site must not be able to spend the lookup budget through the visitor's browser (serve.mjs). */
function crossSite(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return true;
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== hostOf(request)) return true;
    } catch {
      return true;
    }
  }
  return false;
}

/** Where the static files are read: STATIC_ORIGIN, else the production domain (public even when previews are
 *  protected), else the request's own host. */
function staticOrigin(request, s) {
  if (s.staticOrigin) return s.staticOrigin.replace(/\/+$/, "");
  if (s.vercelEnv === "production" && /^[a-z0-9.-]+$/i.test(s.productionHost)) return `https://${s.productionHost}`;
  const host = hostOf(request);
  if (!/^[a-z0-9.-]+(:\d+)?$/i.test(host)) return null;
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);
  return `${local ? new URL(request.url).protocol.replace(":", "") : "https"}://${host}`;
}

function clientIp(request) {
  const real = request.headers.get("x-real-ip");
  if (real) return real.trim();
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return "unknown";
}

const toUtcMidnightS = () => {
  const now = Date.now();
  const next = new Date(now);
  next.setUTCHours(24, 0, 0, 0);
  return Math.max(1, Math.ceil((next.getTime() - now) / 1000));
};

function withTimeout(p, ms) {
  let timer;
  return Promise.race([
    p,
    new Promise((_, rej) => {
      timer = setTimeout(() => rej(Object.assign(new Error("hard timeout"), { name: "HardTimeout" })), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

async function status(request, s, store) {
  const missing = missingKeys(s);
  let off = s.dailyRpcCap <= 0;
  if (!off && !missing.length) off = await store.isOff();
  const live = !missing.length && !off;
  const body = { ok: true, live, schema: SCHEMA, limits: store.mode };
  if (!live) body.note = missing.length ? "The live lookup is not configured on this host." : "The live lookup is turned off on this host.";
  return reply(request, 200, body, { cache: "public, s-maxage=60", store });
}

async function handle(request) {
  const tStart = Date.now();
  if (request.method !== "GET" && request.method !== "HEAD") {
    return reply(request, 405, fail("method_not_allowed", "Use GET."), { headers: { allow: "GET, HEAD" } });
  }
  const url = new URL(request.url);
  const s = settings();
  const store = new Store(s);
  if (url.searchParams.get("status") === "1" || /\/status(\.json)?$/.test(url.pathname)) return status(request, s, store);
  if (crossSite(request)) return reply(request, 403, fail("cross_site", "The lookup answers this site's own pages only."));
  const token = (url.searchParams.get("token") ?? "").trim();
  if (!token) return reply(request, 400, fail("missing_token", "Add ?token=<Solana token address>."));
  if (!isAddress(token)) return reply(request, 400, fail("invalid_address", MSG.invalid_address), { cache: CACHE_OK });
  if (url.search !== `?token=${token}`) {
    return new Response(null, { status: 308, headers: { location: `/api/lookup?token=${token}`, "cache-control": CACHE_OK } });
  }
  if (missingKeys(s).length) {
    return reply(request, 503, fail("not_configured", "The live lookup is not configured on this host."), { store });
  }
  if (s.dailyRpcCap <= 0 || (await store.isOff())) {
    return reply(request, 503, fail("turned_off", "The live lookup is turned off on this host."), { store });
  }
  const origin = staticOrigin(request, s);
  if (!origin) return reply(request, 500, fail("internal_error", "The lookup failed with an internal error."));

  let meta;
  let rec;
  let version;
  try {
    [{ meta, rec }, { version }] = await Promise.all([lookupShard(origin, token), hostedMeta(origin)]);
  } catch (e) {
    console.error(`lookup ${short(token)}: data ${e?.name ?? "Error"}`);
    return reply(request, 502, fail("data_unavailable", "The site's data files could not be read. Try again in a minute."), { store });
  }

  // 1. a dataset token whose first minute is in the saved read: the snapshot, free
  if (rec && rec.f) {
    const body = await snapshotAnswer(origin, token, meta, rec, null, tStart);
    return reply(request, 200, body, { cache: CACHE_OK, store, headers: { "x-lookup-source": "snapshot" } });
  }
  // 2. a complete result kept from an earlier live read (Upstash or this instance), free
  const ckey = `${SCHEMA}:${version}:${token}`;
  const kept = await store.getResult(ckey);
  if (kept && kept.token === token) {
    const body = { ...kept, cached: true, seconds: Math.round((Date.now() - tStart) / 10) / 100 };
    return reply(request, 200, body, { cache: CACHE_OK, store, headers: { "x-lookup-source": "result-cache" } });
  }
  // 3. the same token is being read right now: share that read, free
  const same = inFlight.get(token);
  if (same) {
    const o = await same;
    return reply(request, o.status, o.body, { cache: o.cacheable ? CACHE_OK : "no-store", store, headers: { "x-lookup-source": "shared-run" } });
  }
  // 4. limits, then a live read
  const used = await store.used("rpc");
  if (used >= s.dailyRpcCap) {
    if (rec) {
      const fm = {
        status: "not_read",
        message:
          "The live lookup has reached today's limit, so this token's first minute was not read now (it is not in the saved sample). The other lines come from the snapshot.",
      };
      const body = await snapshotAnswer(origin, token, meta, rec, fm, tStart);
      return reply(request, 200, body, { store, headers: { "x-lookup-source": "snapshot-daily-cap" } });
    }
    const wait = toUtcMidnightS();
    return reply(request, 429, fail("daily_cap", MSG.daily_cap, { retry_after_s: wait }), { store, headers: { "retry-after": String(wait) } });
  }
  const v = await store.visitorHit(visitorKey(clientIp(request)), s.visitorLimit, s.visitorWindowS);
  if (!v.ok) {
    const mins = Math.ceil(v.retryAfterS / 60);
    const ran = `This browser has run ${s.visitorLimit} live lookups in the last ${Math.round(s.visitorWindowS / 60)} minutes`;
    if (rec) {
      const fm = {
        status: "not_read",
        message: `${ran}, so this token's first minute was not read now (it is not in the saved sample). Try again in ${mins} min; the other lines come from the snapshot.`,
      };
      const body = await snapshotAnswer(origin, token, meta, rec, fm, tStart);
      return reply(request, 200, body, { store, headers: { "x-lookup-source": "snapshot-visitor-limit", "retry-after": String(v.retryAfterS) } });
    }
    return reply(request, 429, fail("rate_limited", `${ran}. Try again in ${mins} min.`, { retry_after_s: v.retryAfterS }), {
      store,
      headers: { "retry-after": String(v.retryAfterS) },
    });
  }

  const job = (async () => {
    try {
      const { body, cacheable } = await withTimeout(liveAnswer(token, meta, rec, { origin, store, s, tStart }), HARD_TIMEOUT_MS);
      if (cacheable) await store.setResult(ckey, body, RESULT_TTL_S);
      return { status: 200, body, cacheable };
    } catch (e) {
      const name = e?.name ?? "Error";
      console.error(`lookup ${short(token)}: ${name}`);
      if (name === "HardTimeout") {
        return { status: 504, body: fail("timeout", "The lookup took longer than 45 seconds and was stopped. Try again later."), cacheable: false };
      }
      if (e instanceof DataUnavailable) {
        return { status: 502, body: fail("data_unavailable", "The site's data files could not be read. Try again in a minute."), cacheable: false };
      }
      return { status: 500, body: fail("internal_error", "The lookup failed with an internal error."), cacheable: false };
    }
  })();
  inFlight.set(token, job);
  let o;
  try {
    o = await job;
  } finally {
    inFlight.delete(token);
  }
  const fm = o.body.first_minute;
  console.log(
    `lookup ${short(token)} -> ${o.status}${o.body.ok ? ` ${fm?.status} rpc=${o.body.rpc_calls} cg=${o.body.cg_calls}` : ` ${o.body.error}`} ` +
      `${((Date.now() - tStart) / 1000).toFixed(1)} s, limits ${store.mode}`,
  );
  return reply(request, o.status, o.body, { cache: o.cacheable ? CACHE_OK : "no-store", store, headers: { "x-lookup-source": "live" } });
}

const route = {
  async fetch(request) {
    try {
      return await handle(request);
    } catch (e) {
      console.error(`lookup: ${e?.name ?? "Error"}`);
      return reply(request, 500, fail("internal_error", "The lookup failed with an internal error."));
    }
  },
};

export default route;
