// Static social images (og:image) for the site and the three landing examples. Run after `npm run build`:
//   npm run og            (= node scripts/og-images.mjs [--out-dir out])
// Serves out/ on a free local port, opens each example's share page (/share/<token>/, web/app/share/[token]) in headless
// Chrome and saves the image the page draws (components/lookup/shareImage.ts) as web/public/og/<token>.png, plus the site
// image as web/public/og/default.png. The files are also copied into out/og/ so the current build has them.
// Chrome: CHROME=/path/to/chrome, otherwise the usual install paths. One browser, lean flags (this PC stops headless Chrome
// above 80% RAM). A static host cannot make per-token previews on demand; other tokens' links show default.png.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const web = resolve(here, "..");
const outDir = resolve(web, process.argv.includes("--out-dir") ? process.argv[process.argv.indexOf("--out-dir") + 1] : "out");
const pubOg = join(web, "public", "og");
const outOg = join(outDir, "og");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".bin": "application/octet-stream", ".woff2": "font/woff2", ".txt": "text/plain" };

if (!existsSync(join(outDir, "index.html"))) {
  console.error(`[og] ${outDir} has no build: run \`npm run build\` first.`);
  process.exit(1);
}
const examples = JSON.parse(readFileSync(join(web, "public", "data", "lookup_examples.json"), "utf-8")).examples ?? [];

const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  let f = normalize(join(outDir, p));
  if (!f.startsWith(outDir + sep)) return res.writeHead(403).end();
  try {
    if (statSync(f).isDirectory()) f = join(f, "index.html");
    const body = readFileSync(f);
    res.writeHead(200, { "content-type": TYPES[extname(f)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end("not found");
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const chromePath = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((p) => p && existsSync(p));
if (!chromePath) {
  console.error("[og] no Chrome found; set CHROME=/path/to/chrome");
  server.close();
  process.exit(1);
}
const port = 9500 + Math.floor(Math.random() * 300);
const profile = join(tmpdir(), `og-images-${Date.now()}`);
const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--in-process-gpu",
    "--renderer-process-limit=1",
    "--disable-extensions",
    "--disable-background-networking",
    "--disable-component-update",
    "--window-size=1280,900",
    "about:blank",
  ],
  { stdio: "ignore" },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
let n = 0;
const pending = new Map();
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const i = ++n;
    pending.set(i, { resolve, reject });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
async function evaluate(expression) {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 200));
  return r.result.value;
}
async function waitFor(expression, ms = 30000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    try {
      if (await evaluate(expression)) return true;
    } catch {}
    await sleep(150);
  }
  return false;
}

let code = 0;
try {
  let target;
  for (let k = 0; k < 80 && !target; k++) {
    await sleep(250);
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page");
    } catch {}
  }
  if (!target) throw new Error("Chrome did not start");
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  ws.addEventListener("message", (ev) => {
    const m = JSON.parse(ev.data);
    const p = m.id && pending.get(m.id);
    if (!p) return;
    pending.delete(m.id);
    if (m.error) p.reject(new Error(m.error.message));
    else p.resolve(m.result);
  });
  await send("Runtime.enable");
  mkdirSync(pubOg, { recursive: true });
  mkdirSync(outOg, { recursive: true });
  const save = (name, dataUrl) => {
    const buf = Buffer.from(dataUrl.split(",")[1], "base64");
    writeFileSync(join(pubOg, name), buf);
    writeFileSync(join(outOg, name), buf);
    console.log(`[og] ${name} ${buf.length.toLocaleString("en-US")} bytes`);
  };
  let site = false;
  for (const e of examples) {
    await send("Page.navigate", { url: `${base}/share/${e.token}/` });
    if (!(await waitFor("typeof window.__cutoutsShareImage === 'function' && !!document.querySelector('img[data-og]')"))) {
      console.error(`[og] ${e.token}: the share page did not draw its image`);
      code = 1;
      continue;
    }
    save(`${e.token}.png`, await evaluate("window.__cutoutsShareImage()"));
    if (!site) {
      save("default.png", await evaluate("window.__cutoutsSiteImage()"));
      site = true;
    }
  }
  if (!site) code = 1;
} catch (e) {
  console.error(`[og] ${e.message}`);
  code = 1;
} finally {
  try {
    ws?.close();
  } catch {}
  chrome.kill();
  server.close();
  await sleep(400);
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {}
}
process.exit(code);
