// Rendered-page capture for the numbers audit (analysis/n8_verify.py section 5; `npm run verify`).
//   node scripts/verify-pages.mjs --json <file> [--out-dir out] [--only landing,core1,...]
// Serves out/ on a free local port as a plain static host would (no /api/lookup route, so the token check answers from
// the saved snapshot), opens each main page in headless Chrome, waits until it has drawn its numbers and its data
// requests are done, and writes per page: the visible text (names, symbols, coin labels and addresses left out: elements
// marked data-name, code and the mono/addr classes; chart text apart, as axis ticks), the /data/ files the page loaded, every element marked data-fig
// (a launch figure with its core id and launch_cores column, compared with research/launchmap.md) and browser errors.
// No request leaves the machine: anything not on the local server is failed before it is sent.
// One browser at a time, lean flags (this PC stops headless Chrome above 80% RAM), a fresh Chrome per page (a second
// navigation after a WebGL page has crashed headless Chrome here). Exit 0 when every page was captured, 1 when a page
// failed, 3 when Chrome is missing (the JSON then says so).
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const web = resolve(here, "..");
const args = process.argv.slice(2);
const opt = (k) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : undefined);
const outDir = resolve(web, opt("out-dir") ?? "out");
const jsonOut = opt("json") ? resolve(opt("json")) : null;
const only = opt("only")?.split(",") ?? null;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const report = { chrome: null, base: null, pages: [], error: null };
const finish = (code) => {
  const body = JSON.stringify(report, null, 1);
  if (jsonOut) writeFileSync(jsonOut, body);
  else process.stdout.write(body + "\n");
  process.exit(code);
};

const chromePath = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((p) => p && existsSync(p));
if (!chromePath) {
  report.error = "Chrome not found (looked for CHROME and C:/Program Files/Google/Chrome/Application/chrome.exe): the rendered pages were not checked.";
  console.error(`[verify-pages] ${report.error}`);
  finish(3);
}
report.chrome = chromePath;
if (!existsSync(join(outDir, "index.html"))) {
  report.error = `${outDir} has no build: run \`npm run build\` first.`;
  console.error(`[verify-pages] ${report.error}`);
  finish(1);
}

// ---------------------------------------------------------------- static server (what a plain static host gives)
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".bin": "application/octet-stream",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
  // /token/<address>/ with no prebuilt page: the /token/_/ shell, as the host serves it (public/vercel.json rewrite)
  const tk = p.match(new RegExp("^/token/([1-9A-HJ-NP-Za-km-z]{32,44})/?$"));
  if (tk && !existsSync(join(outDir, "token", tk[1], "index.html"))) p = "/token/_/";
  let f = normalize(join(outDir, p));
  if (f !== outDir && !f.startsWith(outDir + sep)) return res.writeHead(403).end();
  try {
    if (statSync(f).isDirectory()) f = join(f, "index.html");
    const body = readFileSync(f);
    res.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream", "cache-control": "no-cache" }).end(body);
  } catch {
    const nf = join(outDir, "404.html");
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" }).end(existsSync(nf) ? readFileSync(nf) : "not found");
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;
report.base = base;

// ---------------------------------------------------------------- the pages
const examples = (() => {
  try {
    return JSON.parse(readFileSync(join(outDir, "data", "lookup_examples.json"), "utf-8")).examples ?? [];
  } catch {
    return [];
  }
})();

/** FNV-1a 32-bit (components/lookup/evidence.ts shardName). */
function fnv(a) {
  let h = 0x811c9dc5;
  for (let i = 0; i < a.length; i++) {
    h ^= a.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** The wallet page to open: among the first example's first-minute buyers in a wallet pool, the one most dataset tokens
 *  list (ties: address), so the page shows pools, launches and token counts. Picked from the shipped files. */
function pickWallet() {
  const tok = examples[0]?.token;
  if (!tok) return null;
  try {
    const sh = JSON.parse(readFileSync(join(outDir, "data", "token_static", `${(fnv(tok) % 256).toString(16).padStart(2, "0")}.json`), "utf-8"));
    const rows = sh.t?.[tok]?.[1]?.b ?? [];
    const pooled = rows.filter((r) => Array.isArray(r[9]) && r[9].length > 0);
    const pick = (pooled.length ? pooled : rows).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
    return pick ? pick[0] : null;
  } catch {
    return null;
  }
}

// a page is drawn when `ready` holds and nothing is loading (no aria-busy, no new resource for QUIET_MS)
const LOOKUP_READY =
  "!!document.querySelector('#lk-title') && !document.querySelector('[aria-busy=true]') && !!document.querySelector('[data-fig-block=pool-free]')";
// a group's own page carries its launch figures (data-fig) from build-time data
const GROUP_READY = "!!document.querySelector('main h1') && !!document.querySelector('[data-fig]')";
/** a dataset token outside the examples, answered through the /token/_/ shell from the saved snapshot */
const shellToken = (() => {
  try {
    const r = JSON.parse(readFileSync(join(outDir, "data", "lookup_random.json"), "utf-8")).tokens ?? [];
    const ex = new Set(examples.map((e) => e.token));
    return r.find((t) => !ex.has(t)) ?? null;
  } catch {
    return null;
  }
})();
/** tokens with a "Who funded them" view (web/out/data/token_funding.json, bubbles: true): their pages wait for it */
const traced = (() => {
  try {
    const t = JSON.parse(readFileSync(join(outDir, "data", "token_funding.json"), "utf-8")).tokens ?? {};
    return new Set(Object.keys(t).filter((k) => t[k].bubbles));
  } catch {
    return new Set();
  }
})();
const readyFor = (tok) => (traced.has(tok) ? `${LOOKUP_READY} && !!document.querySelector('#panel-funding svg')` : LOOKUP_READY);
/** a traced token outside the examples, answered through the shell */
const tracedShell = [...traced].sort().find((t) => !examples.some((e) => e.token === t)) ?? null;
const PAGES = [
  { name: "landing", path: "/", ready: "!!document.querySelector('#lk-prev-sum svg')" },
  ...examples.map((e, i) => ({ name: `lookup-example-${i + 1}`, path: `/token/${e.token}/`, ready: readyFor(e.token), token: e.token })),
  ...(tracedShell ? [{ name: "token-traced", path: `/token/${tracedShell}/`, ready: readyFor(tracedShell), token: tracedShell }] : []),
  ...(shellToken ? [{ name: "token-shell", path: `/token/${shellToken}/`, ready: LOOKUP_READY, token: shellToken }] : []),
  { name: "core1", path: "/groups/1/", ready: GROUP_READY },
  { name: "core3", path: "/groups/3/", ready: GROUP_READY },
  { name: "groups", path: "/groups/", ready: "!!document.querySelector('main h1') && !!document.querySelector('main a[href^=\"/groups/\"]')" },
  { name: "map", path: "/map/", ready: "!!document.querySelector('.mx-legend') && !!document.querySelector('canvas')" },
  { name: "methods", path: "/methods/", ready: "!!document.querySelector('main h1')" },
];
const wallet = pickWallet();
if (wallet) PAGES.push({ name: "wallet", path: `/wallet/?address=${wallet}`, ready: "!!document.querySelector('#wl-title') && !document.querySelector('[aria-busy=true]') && !document.querySelector('[class*=skeleton]')", wallet });
else report.error = "no wallet to open: the first example has no first-minute buyer in web/out/data/token_static";

// ---------------------------------------------------------------- capture (runs in the page)
const CAPTURE = `(() => {
  // folded rows hold the detail: open them so their figures are read too
  document.querySelectorAll('details').forEach((d) => { d.open = true; });
  // hidden tab panels ("Who funded them") and table alternatives are opened too, so every number in them is read
  document.querySelectorAll('[role=tabpanel][hidden], [data-verify-show][hidden]').forEach((el) => { el.hidden = false; });
  // chart axis ticks are read apart from the text (they are scale marks, not figures)
  const axis = [...document.querySelectorAll('svg text')].filter((t) => t.getClientRects().length > 0).map((t) => t.textContent.trim()).filter(Boolean);
  // facts are read apart: each element marked data-fact must show that fact (web/lib/facts.json)
  const facts = [...document.querySelectorAll('[data-fact]')].filter((el) => el.getClientRects().length > 0)
    .map((el) => ({ fact: el.getAttribute('data-fact'), text: el.textContent.trim() }));
  // everything the reader can see, names included, plus chart text, tooltips and labels: n8_verify section 10 runs it
  // through the block list (web/scripts/mask-names.mjs)
  const NL = String.fromCharCode(10);
  const shown = [document.body.innerText, ...axis,
    ...[...document.querySelectorAll('[title], [aria-label]')].flatMap((el) => [el.getAttribute('title') || '', el.getAttribute('aria-label') || ''])].join(NL);
  const hide = document.createElement('style');
  hide.textContent = '[data-name], code, [class*="mono"], [class*="addr"], svg, [data-fact] { display: none !important; }';
  document.head.appendChild(hide);
  const text = document.body.innerText;
  hide.remove();
  const figs = [...document.querySelectorAll('[data-fig]')]
    .filter((el) => el.getClientRects().length > 0)
    .map((el) => ({ fig: el.getAttribute('data-fig'), core: el.getAttribute('data-core'), text: el.innerText.trim(), full: el.getAttribute('data-full') || null }));
  const res = performance.getEntriesByType('resource').map((e) => e.name).filter((u) => u.startsWith(location.origin));
  return { text, shown, axis, figs, facts, resources: [...new Set(res.map((u) => new URL(u).pathname))].sort(), url: location.href };
})()`;

async function freePortChrome() {
  const profile = mkdtempSync(join(tmpdir(), "verify-pages-"));
  const chrome = spawn(
    chromePath,
    [
      "--headless=new",
      "--remote-debugging-port=0",
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--in-process-gpu",
      "--renderer-process-limit=1",
      "--disable-features=site-per-process,IsolateOrigins",
      "--disable-extensions",
      "--disable-background-networking",
      "--disable-component-update",
      "--window-size=1440,900",
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  let port = null;
  for (let k = 0; k < 100 && port === null; k++) {
    await sleep(150);
    try {
      port = Number(readFileSync(join(profile, "DevToolsActivePort"), "utf-8").split("\n")[0]);
    } catch {
      /* not written yet */
    }
  }
  return { chrome, profile, port };
}

async function waitForMemory() {
  // this PC's memory guard stops headless Chrome above 80% RAM: wait for headroom when it reports its level
  for (let k = 0; k < 90; k++) {
    let used = 0;
    try {
      used = Number(readFileSync("D:/frontier/.dev-data/memguard.status", "utf-8").trim());
    } catch {
      return;
    }
    if (!(used >= 76)) return;
    if (k === 0) console.error(`[verify-pages] waiting for memory headroom (${used}% used)`);
    await sleep(2000);
  }
}

async function capturePage(page) {
  await waitForMemory();
  const { chrome, profile, port } = await freePortChrome();
  const out = { name: page.name, path: page.path, ok: false, errors: [], blocked: [] };
  let ws;
  let n = 0;
  const pending = new Map();
  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const i = ++n;
      pending.set(i, { res, rej, method });
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const evaluate = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300));
    return r.result.value;
  };
  try {
    if (!port) throw new Error("Chrome did not start (no DevTools port)");
    let target;
    for (let k = 0; k < 60 && !target; k++) {
      try {
        target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page");
      } catch {
        /* not up yet */
      }
      if (!target) await sleep(200);
    }
    if (!target) throw new Error("Chrome did not open a page");
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r, j) => {
      ws.addEventListener("open", r, { once: true });
      ws.addEventListener("error", () => j(new Error("CDP socket error")), { once: true });
    });
    ws.addEventListener("message", (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) {
        const p = pending.get(m.id);
        pending.delete(m.id);
        if (m.error) p.rej(new Error(`${p.method}: ${m.error.message}`));
        else p.res(m.result);
        return;
      }
      if (m.method === "Fetch.requestPaused") {
        const { requestId, request } = m.params;
        if (request.url.startsWith(base) || request.url.startsWith("data:") || request.url.startsWith("blob:")) {
          send("Fetch.continueRequest", { requestId }).catch(() => undefined);
        } else {
          out.blocked.push(request.url.slice(0, 120));
          send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }).catch(() => undefined);
        }
      } else if (m.method === "Runtime.exceptionThrown") {
        out.errors.push(`exception: ${(m.params.exceptionDetails?.exception?.description ?? m.params.exceptionDetails?.text ?? "").slice(0, 300)}`);
      } else if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") {
        out.errors.push(`console.error: ${m.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300)}`);
      } else if (m.method === "Network.responseReceived" && m.params.response.status >= 400 && m.params.response.url.startsWith(base)) {
        out.errors.push(`HTTP ${m.params.response.status} ${m.params.response.url.replace(base, "")}`);
      }
    });
    await send("Page.enable");
    await send("Runtime.enable");
    await send("Network.enable");
    await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    // the landing's intro band remembers "Hide intro" in localStorage; a fresh profile always starts open
    await send("Page.navigate", { url: base + page.path });
    const t0 = Date.now();
    let ready = false;
    while (Date.now() - t0 < 90000) {
      try {
        if (await evaluate(page.ready)) {
          ready = true;
          break;
        }
      } catch {
        /* navigating */
      }
      await sleep(200);
    }
    if (!ready) throw new Error(`the page did not finish drawing within 90 s (${page.ready.slice(0, 120)})`);
    // quiet: no new same-origin resource and nothing busy for 1.5 s
    let last = -1;
    let still = 0;
    while (still < 6 && Date.now() - t0 < 120000) {
      await sleep(250);
      const cnt = await evaluate("performance.getEntriesByType('resource').length + (document.querySelector('[aria-busy=true]') ? 100000 : 0)");
      still = cnt === last ? still + 1 : 0;
      last = cnt;
    }
    Object.assign(out, await evaluate(CAPTURE));
    out.ok = true;
    if (page.token) out.token = page.token;
    if (page.wallet) out.wallet = page.wallet;
  } catch (e) {
    out.errors.push(`capture failed: ${e.message}`);
  } finally {
    try {
      ws?.close();
    } catch {
      /* closed */
    }
    chrome.kill();
    await sleep(600);
    try {
      rmSync(profile, { recursive: true, force: true });
    } catch {
      /* Chrome may still hold a file; the OS temp cleanup takes it */
    }
  }
  return out;
}

let failed = 0;
for (const p of PAGES) {
  if (only && !only.includes(p.name)) continue;
  const r = await capturePage(p);
  report.pages.push(r);
  console.error(`[verify-pages] ${p.name}: ${r.ok ? `${(r.text ?? "").length} chars, ${r.figs?.length ?? 0} figures, ${r.resources?.length ?? 0} files` : "FAILED"}${r.errors.length ? ` (${r.errors.length} browser errors)` : ""}`);
  if (!r.ok) failed++;
}
server.close();
finish(failed || report.error ? 1 : 0);
