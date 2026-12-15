// The home page's map picture (web/public/map-preview.webp): the map page of the local build at 1440x900, device scale 2,
// with only the map's canvas (dots, outlines and group labels) visible on the navy ground, cropped to the map.
//   node scripts/map-preview.mjs        (needs web/out, Edge, ffmpeg)
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const SITE = join(ROOT, "web", "out");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".bin": "application/octet-stream" };
const server = http.createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^[\/]+/, "");
  for (const t of [p, join(p, "index.html"), `${p}.html`]) { const f = join(SITE, t); try { if (!(await stat(f)).isFile()) continue; res.writeHead(200, { "content-type": MIME[extname(f)] || "application/octet-stream" }); res.end(await readFile(f)); return; } catch {} }
  res.writeHead(404); res.end("nf");
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({ channel: "msedge", headless: true, args: ["--hide-scrollbars", "--force-device-scale-factor=2"] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.goto(`http://127.0.0.1:${server.address().port}/map/`);
await page.waitForFunction("!!document.querySelector('.mx-legend') && !!document.querySelector('canvas')", null, { timeout: 90000 });
await page.waitForTimeout(9000); // the labels join once the display face is drawn
await page.addStyleTag({ content: "html, body { background: #121638 !important; } body * { visibility: hidden !important; } canvas { visibility: visible !important; }" });
await page.waitForTimeout(800);
const png = join(ROOT, "tmp", "map-preview.png");
await page.screenshot({ path: png });
await browser.close();
server.close();
// crop to the map (the middle of the window), 4:3, and save as WebP
const out = join(ROOT, "web", "public", "map-preview.webp");
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-vf", "crop=1760:1320:560:240,scale=1200:900:flags=lanczos", "-c:v", "libwebp", "-quality", "86", out], { stdio: "inherit" });
console.log("wrote", out);
