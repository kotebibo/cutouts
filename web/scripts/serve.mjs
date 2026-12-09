// Minimal static file server for the exported site (out/), plus the live token lookup route.
// Usage: node scripts/serve.mjs [dir] [port]      (binds to 127.0.0.1; set HOST=0.0.0.0 to serve the local network)
//
// GET /api/lookup?token=<Solana address>  -> JSON (application/json, no-store)
//   400 invalid or missing address; 403 when another site's page sends the request (Sec-Fetch-Site / Origin checks);
//   429 per-client limit (5 lookups per 10 minutes per IP, IPv6 per /64), 60 live lookups per hour in all, or 2 lookups
//   already running (the same address asked twice at once shares one run);
//   504 when the lookup takes over 30 s; 502/500 when it fails. A saved result (data/derived/lookup_cache/<address>.json,
//   written by analysis/lookup.py) is served at once and does not count against the limits.
//   The lookup runs `python -I analysis/lookup.py <address>` (Python found like scripts/build-data.mjs does). The RPC and
//   CoinGecko keys are read only by that Python process from D:\gecko\.env.local; this server never reads them, never
//   logs the child's stderr, and refuses to pass on child output that looks like it holds a URL or a key.
//
// GET /api/lookup/status.json -> 200 {ok: true, live: true}: lets the page tell the live route from a static host, where
//   the exported file public/api/lookup/status.json answers {live: false}.
//
// Static files are sent brotli- or gzip-compressed when the browser accepts it (compressed copies are kept in memory
// per file version), with a weak ETag; /_next/static/ files are cached for a year (their names change with content),
// everything else is revalidated. Unknown paths get the site's 404 page.
import { spawn, spawnSync } from "node:child_process";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { brotliCompress, constants as zlibConst, gzip } from "node:zlib";

const dir = resolve(process.argv[2] ?? "out");
const port = Number(process.argv[3] ?? 3000);
const host = process.env.HOST || "127.0.0.1";
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".bin": "application/octet-stream",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
  ".csv": "text/csv; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

// ---------------------------------------------------------------- live lookup
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..", "..");
const derived = join(root, "data", "derived");
const lookupScript = join(root, "analysis", "lookup.py");
const cacheDir = join(derived, "lookup_cache");
// must match analysis/lookup.py VERSION_FILES / data_version()
const VERSION_FILES = ["wallet_pools.parquet", "launch_cores.parquet", "launch_buys.parquet", "launch_tokens.parquet", "lookup_tokens.parquet", "launch_buy_sigs.parquet"];
const ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const LIMIT_PER_IP = 5;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_RUNNING = 2;
const TIMEOUT_MS = 30_000;
const MAX_OUTPUT = 2 * 1024 * 1024;
const GLOBAL_PER_HOUR = 60;
const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
// child output that looks like it holds a key (a key parameter, a key header or variable name) is never passed on
const LEAK = /(api[-_]?key\s*["']?\s*[=:]|x-cg-pro-api-key|SOLANA_RPC_URL|COINGECKO_API_KEY|https?:\/\/[^\s"]*[?&][^\s"]*key)/i;
const STATUS_OF = { invalid_address: 400, usage: 400, internal_error: 500 };

const maskScript = join(here, "mask-names.mjs");
const maskSeen = new Map(); // string -> true when it holds a slur or explicit term (bounded below)
let maskRunning = 0;

// Token names and symbols pass through scripts/mask-names.mjs (the rule build_data.py applies to the map's names) and are
// dropped when it matches; on any failure they are dropped too.
function masked(strings) {
  const todo = [...new Set(strings.filter((x) => !maskSeen.has(x)))];
  if (!todo.length) return Promise.resolve(strings.map((x) => maskSeen.get(x)));
  if (maskRunning >= 4) return Promise.resolve(strings.map((x) => maskSeen.get(x) ?? true)); // busy: hide, don't queue
  if (maskSeen.size > 10_000) maskSeen.clear();
  maskRunning += 1;
  return new Promise((done) => {
    let out = "";
    const child = spawn(process.execPath, [maskScript], { stdio: ["pipe", "pipe", "ignore"], windowsHide: true });
    child.stdin.on("error", () => undefined);
    const timer = setTimeout(() => child.kill(), 5000);
    child.stdout.on("data", (b) => (out += b));
    child.on("error", () => undefined);
    child.on("close", (code) => {
      clearTimeout(timer);
      maskRunning -= 1;
      let flags = null;
      try {
        flags = code === 0 ? JSON.parse(out) : null;
      } catch {
        flags = null;
      }
      if (Array.isArray(flags) && flags.length === todo.length) todo.forEach((x, i) => maskSeen.set(x, flags[i] === true));
      done(strings.map((x) => maskSeen.get(x) ?? true));
    });
    child.stdin.end(JSON.stringify(todo));
  });
}

async function maskResult(r) {
  const ti = r?.token_info;
  if (!ti) return r;
  const vals = [ti.name, ti.symbol].filter((x) => typeof x === "string" && x.length > 0);
  if (!vals.length) return r;
  const flags = await masked(vals);
  if (!flags.some(Boolean)) return r;
  return { ...r, token_info: { ...ti, name: null, symbol: null, name_masked: true } };
}

const hits = new Map(); // client ip -> start times (ms) of lookups that ran
let running = 0;
const allRuns = []; // start times (ms) of every live lookup, for the hourly cap
const inFlight = new Map(); // address -> Promise of its running lookup

/** Base58 that decodes to exactly 32 bytes (analysis/lookup.py valid_address). */
function isAddress(t) {
  if (!ADDRESS.test(t)) return false;
  let n = 0n;
  for (const c of t) n = n * 58n + BigInt(B58.indexOf(c));
  const lead = t.length - t.replace(/^1+/, "").length;
  const bytes = n === 0n ? 0 : Math.ceil(n.toString(2).length / 8);
  return lead + bytes === 32;
}

/** A page on another site must not be able to spend the lookup budget through the visitor's browser. */
function crossSite(req) {
  const site = req.headers["sec-fetch-site"];
  if (site && site !== "same-origin" && site !== "none") return true;
  const origin = req.headers.origin;
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.host) return true;
    } catch {
      return true;
    }
  }
  return false;
}

let pythonPromise = null;
function findPython() {
  if (!pythonPromise) {
    pythonPromise = new Promise((done) => {
      const candidates = [
        process.env.PYTHON,
        join(root, "analysis", ".venv", "Scripts", "python.exe"),
        join(root, "analysis", ".venv", "bin", "python"),
        "python3",
        "python",
      ].filter(Boolean);
      for (const py of candidates) {
        const isPath = py.includes("/") || py.includes("\\");
        if (isPath && !existsSync(py)) continue;
        const probe = spawnSync(py, ["-I", "-c", "import pyarrow, pandas, numpy, requests"], { stdio: "ignore", windowsHide: true });
        if (probe.status === 0) return done(py);
      }
      pythonPromise = null; // none found: look again on the next request
      done(null);
    });
  }
  return pythonPromise;
}

function sendJson(req, res, status, obj, headers = {}) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "content-length": Buffer.byteLength(body),
    ...headers,
  });
  res.end(req.method === "HEAD" ? undefined : body);
}

function dataVersion() {
  return VERSION_FILES.map((f) => {
    try {
      return String(Math.floor(statSync(join(derived, f)).mtimeMs / 1000));
    } catch {
      return "0";
    }
  }).join("-");
}

function cachedResult(token) {
  try {
    const c = JSON.parse(readFileSync(join(cacheDir, `${token}.json`), "utf-8"));
    const r = c?.response;
    if (!r || typeof r !== "object" || r.token !== token || c.data_version !== dataVersion()) return null;
    if (c.cache_until !== null && !(c.cache_until > Date.now() / 1000)) return null;
    return { ...r, cached: true, seconds: 0 };
  } catch {
    return null;
  }
}

function clientKey(req) {
  const ip = req.socket.remoteAddress ?? "unknown";
  if (ip.includes(":") && !ip.startsWith("::ffff:")) {
    // IPv6: one bucket per /64 (a client usually controls a whole /64)
    const full = ip.includes("::")
      ? (() => {
          const [a, b] = ip.split("::");
          const left = a ? a.split(":") : [];
          const right = b ? b.split(":") : [];
          return [...left, ...Array(8 - left.length - right.length).fill("0"), ...right];
        })()
      : ip.split(":");
    return full.slice(0, 4).join(":") + "::/64";
  }
  return ip;
}

function retryAfter(ip, now) {
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length) hits.set(ip, list);
  else hits.delete(ip);
  return list.length >= LIMIT_PER_IP ? Math.max(1, Math.ceil((list[0] + WINDOW_MS - now) / 1000)) : 0;
}

setInterval(() => {
  const now = Date.now();
  for (const ip of [...hits.keys()]) retryAfter(ip, now);
}, 60_000).unref();

// The venv's python.exe on Windows is a launcher that starts the real interpreter as a child: end the whole tree.
function killTree(child) {
  if (process.platform === "win32" && child.pid) {
    spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true }).on("error", () => child.kill());
  } else {
    child.kill("SIGKILL");
  }
}

function runLookup(py, token) {
  return new Promise((done) => {
    const child = spawn(py, ["-I", lookupScript, token], { cwd: root, stdio: ["ignore", "pipe", "ignore"], windowsHide: true });
    const chunks = [];
    let size = 0;
    let finished = false;
    const finish = (status, obj) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      done({ status, obj });
    };
    const timer = setTimeout(() => {
      killTree(child);
      finish(504, { ok: false, error: "timeout", message: "The lookup took longer than 30 seconds and was stopped. Try again later." });
    }, TIMEOUT_MS);
    child.stdout.on("data", (b) => {
      size += b.length;
      if (size > MAX_OUTPUT) {
        killTree(child);
        finish(500, { ok: false, error: "internal_error", message: "The lookup failed with an internal error." });
        return;
      }
      chunks.push(b);
    });
    child.on("error", () => finish(500, { ok: false, error: "internal_error", message: "The lookup could not start." }));
    child.on("close", () => {
      const text = Buffer.concat(chunks).toString("utf-8").trim();
      const line = text.split(/\r?\n/).filter(Boolean).pop() ?? "";
      let obj = null;
      try {
        obj = JSON.parse(line);
      } catch {
        obj = null;
      }
      if (!obj || typeof obj !== "object" || typeof obj.ok !== "boolean" || LEAK.test(line)) {
        finish(500, { ok: false, error: "internal_error", message: "The lookup failed with an internal error." });
        return;
      }
      if (obj.ok) finish(200, obj);
      else finish(STATUS_OF[obj.error] ?? 502, { ok: false, error: String(obj.error), message: String(obj.message ?? "") });
    });
  });
}

async function handleLookup(req, res, url) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    sendJson(req, res, 405, { ok: false, error: "method_not_allowed", message: "Use GET." }, { allow: "GET, HEAD" });
    return;
  }
  if (crossSite(req)) {
    sendJson(req, res, 403, { ok: false, error: "cross_site", message: "The lookup answers this site's own pages only." });
    return;
  }
  const token = (url.searchParams.get("token") ?? "").trim();
  if (!token) {
    sendJson(req, res, 400, { ok: false, error: "missing_token", message: "Add ?token=<Solana token address>." });
    return;
  }
  if (!isAddress(token)) {
    sendJson(req, res, 400, { ok: false, error: "invalid_address", message: "This is not a Solana address (base58, 32 to 44 characters)." });
    return;
  }
  const hit = cachedResult(token);
  if (hit) {
    sendJson(req, res, 200, await maskResult(hit));
    return;
  }
  const same = inFlight.get(token);
  if (same) {
    const o = await same;
    sendJson(req, res, o.status, o.obj.ok ? await maskResult(o.obj) : o.obj);
    return;
  }
  const ip = clientKey(req);
  const now = Date.now();
  const wait = retryAfter(ip, now);
  if (wait) {
    sendJson(req, res, 429, {
      ok: false, error: "rate_limited", retry_after_s: wait,
      message: `This browser has run ${LIMIT_PER_IP} live lookups in the last 10 minutes. Try again in ${Math.ceil(wait / 60)} min.`,
    }, { "retry-after": String(wait) });
    return;
  }
  while (allRuns.length && now - allRuns[0] > 3_600_000) allRuns.shift();
  if (allRuns.length >= GLOBAL_PER_HOUR) {
    const w = Math.max(1, Math.ceil((allRuns[0] + 3_600_000 - now) / 1000));
    sendJson(req, res, 429, {
      ok: false, error: "busy", retry_after_s: w,
      message: `The server has run ${GLOBAL_PER_HOUR} live lookups in the last hour. Try again in ${Math.ceil(w / 60)} min.`,
    }, { "retry-after": String(w) });
    return;
  }
  if (running >= MAX_RUNNING) {
    sendJson(req, res, 429, {
      ok: false, error: "busy", retry_after_s: 15,
      message: `${MAX_RUNNING} lookups are already running. Try again in a few seconds.`,
    }, { "retry-after": "15" });
    return;
  }
  const py = await findPython();
  if (!py) {
    sendJson(req, res, 500, { ok: false, error: "no_python", message: "The server found no Python with pandas, pyarrow and requests." });
    return;
  }
  if (running >= MAX_RUNNING) {   // re-check after the await
    sendJson(req, res, 429, { ok: false, error: "busy", retry_after_s: 15, message: `${MAX_RUNNING} lookups are already running. Try again in a few seconds.` }, { "retry-after": "15" });
    return;
  }
  hits.set(ip, [...(hits.get(ip) ?? []), now]);
  allRuns.push(now);
  running += 1;
  const t = Date.now();
  const job = runLookup(py, token);
  inFlight.set(token, job);
  let out;
  try {
    out = await job;
  } finally {
    running -= 1;
    inFlight.delete(token);
  }
  console.log(`lookup ${token.slice(0, 4)}…${token.slice(-4)} -> ${out.status}${out.obj.ok ? "" : ` ${out.obj.error}`} in ${((Date.now() - t) / 1000).toFixed(1)} s`);
  sendJson(req, res, out.status, out.obj.ok ? await maskResult(out.obj) : out.obj);
}

// ---------------------------------------------------------------- compression
const brotliAsync = promisify(brotliCompress);
const gzipAsync = promisify(gzip);
const COMPRESSIBLE = new Set([".html", ".js", ".css", ".json", ".bin", ".svg", ".txt", ".csv", ".md"]);
const PACK_LIMIT = 256 * 1024 * 1024; // compressed copies kept in memory, in bytes
const packed = new Map(); // "<file>|<encoding>" -> { version, body: Promise<Buffer>, size }
let packedBytes = 0;

/** "br", "gzip" or null, from the request's Accept-Encoding (q=0 means refused). */
function pickEncoding(req) {
  const q = new Map();
  for (const part of String(req.headers["accept-encoding"] ?? "").split(",")) {
    const [name, ...params] = part.trim().toLowerCase().split(";");
    if (!name) continue;
    const qv = params.map((x) => x.trim()).find((x) => x.startsWith("q="));
    q.set(name, qv ? Number(qv.slice(2)) : 1);
  }
  const ok = (name) => (q.get(name) ?? 0) > 0;
  return ok("br") ? "br" : ok("gzip") ? "gzip" : null;
}

/** The file compressed with `enc`, made once per file version (size + modification time). */
function compressedBody(file, st, enc) {
  const k = `${file}|${enc}`;
  const version = `${st.size}-${st.mtimeMs}`;
  const hit = packed.get(k);
  if (hit && hit.version === version) return hit.body;
  if (hit) packedBytes -= hit.size;
  const body = readFile(file).then((raw) =>
    enc === "br"
      ? brotliAsync(raw, {
          params: {
            // quality 5 for the multi-megabyte data files (about 0.1 s each), 9 for pages, scripts and JSON
            [zlibConst.BROTLI_PARAM_QUALITY]: raw.length > 1_000_000 ? 5 : 9,
            [zlibConst.BROTLI_PARAM_SIZE_HINT]: raw.length,
          },
        })
      : gzipAsync(raw, { level: 6 }),
  );
  const entry = { version, body, size: 0 };
  packed.set(k, entry);
  body.then(
    (b) => {
      entry.size = b.length;
      packedBytes += b.length;
      if (packedBytes > PACK_LIMIT) {
        packed.clear();
        packedBytes = 0;
      }
    },
    () => packed.delete(k),
  );
  return body;
}

function cacheControl(p) {
  return p.startsWith("/_next/static/") ? "public, max-age=31536000, immutable" : "no-cache";
}

// ---------------------------------------------------------------- server
// last resort: keep serving, and log the error's class only (messages are never logged)
process.on("uncaughtException", (e) => console.error(`error: ${e?.name ?? "unknown"}`));

function notFound(req, res) {
  const page = join(dir, "404.html");
  try {
    const body = readFileSync(page);
    res.writeHead(404, { "content-type": types[".html"], "content-length": body.length, "cache-control": "no-cache" });
    res.end(req.method === "HEAD" ? undefined : body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("not found");
  }
}

createServer((req, res) => {
  let url;
  let p;
  try {
    url = new URL(req.url ?? "/", "http://x");
    p = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end("bad request");
    return;
  }
  if (p === "/api/lookup/status.json" || p === "/api/lookup/status") {
    sendJson(req, res, 200, { ok: true, live: true });
    return;
  }
  if (p === "/api/lookup" || p === "/api/lookup/") {
    handleLookup(req, res, url).catch(() => {
      if (!res.headersSent) sendJson(req, res, 500, { ok: false, error: "internal_error", message: "The lookup failed with an internal error." });
    });
    return;
  }
  // moved pages (the same rules as public/vercel.json): 308 to the new address
  const B58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
  const moved = (() => {
    if (p === "/lookup/" || p === "/lookup") {
      const t = url.searchParams.get("token");
      return t && B58.test(t) ? `/token/${t}/` : "/";
    }
    if (p === "/core/" || p === "/core") return "/groups/";
    const c = p.match(new RegExp("^/core/(\\d+)/?$"));
    if (c) return `/groups/${c[1]}/`;
    if (p === "/data/" || p === "/data") return "/methods/#downloads";
    return null;
  })();
  if (moved) {
    res.writeHead(308, { location: moved }).end();
    return;
  }
  // /token/<address>/: a prebuilt page when there is one (the examples), else the /token/_/ shell (it reads the URL)
  const tk = p.match(new RegExp("^/token/([^/]+)/?$"));
  if (tk && B58.test(tk[1])) {
    try {
      statSync(join(dir, "token", tk[1], "index.html"));
    } catch {
      p = "/token/_/";
    }
  }
  const route = p;
  if (p.endsWith("/")) p += "index.html";
  let file = normalize(join(dir, p));
  if (!file.startsWith(dir + sep) && file !== dir) {
    res.writeHead(403).end();
    return;
  }
  let st;
  try {
    st = statSync(file);
    if (st.isDirectory()) {
      file = join(file, "index.html");
      st = statSync(file);
    }
  } catch {
    try {
      file = file + ".html";
      st = statSync(file);
    } catch {
      notFound(req, res);
      return;
    }
  }
  if (!st.isFile()) {
    notFound(req, res);
    return;
  }
  const ext = extname(file);
  const enc = COMPRESSIBLE.has(ext) && st.size > 1024 ? pickEncoding(req) : null;
  const etag = `W/"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`;
  const headers = {
    "content-type": types[ext] ?? "application/octet-stream",
    "cache-control": cacheControl(route),
    etag,
    ...(COMPRESSIBLE.has(ext) ? { vary: "Accept-Encoding" } : {}),
  };
  const inm = String(req.headers["if-none-match"] ?? "");
  if (inm && inm.split(",").some((t) => t.trim() === etag)) {
    res.writeHead(304, headers).end();
    return;
  }
  const plain = () => {
    res.writeHead(200, { ...headers, "content-length": st.size });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    createReadStream(file)
      .on("error", () => res.destroy())
      .pipe(res);
  };
  if (!enc) {
    plain();
    return;
  }
  compressedBody(file, st, enc).then(
    (body) => {
      res.writeHead(200, { ...headers, "content-encoding": enc, "content-length": body.length });
      res.end(req.method === "HEAD" ? undefined : body);
    },
    () => plain(),
  );
}).listen(port, host, () => console.log(`serving ${dir} on http://${host === "127.0.0.1" ? "localhost" : host}:${port} (live lookup at /api/lookup)`));
