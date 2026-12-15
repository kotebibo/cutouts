// Raw screen footage for the launch video, from the local production build (web/out).
//
// Each scene is one page driven by Playwright in Microsoft Edge at 1280x720 with the browser running at a device scale
// factor of 2, captured through Chromium's screencast (the same frames Playwright's own video uses) as JPEG frames of
// 2560x1440 at quality 92, so the video's camera can zoom in close and stay sharp. Frames are assembled by their
// timestamps into a 30 fps clip (public/clips/<scene>.mp4). No cursor is drawn into the page: every mouse position,
// click and key press is logged (public/data/<scene>.json, CSS pixels, seconds from the clip's first frame), and the
// video draws the cursor and points the camera from that log. Recording starts only once the page is drawn.
//
//   npm run record            (from docs/video/launch; needs web/out, Edge, ffmpeg on PATH)
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import http from "node:http";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { readFile, stat, writeFile } from "node:fs/promises";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const PROJECT = resolve(HERE, "..");
const ROOT = resolve(PROJECT, "../../..");
const SITE = process.env.SITE_DIR || join(ROOT, "web", "out");
const WORK = join(ROOT, "tmp", "video-work");
const FFMPEG = process.env.FFMPEG || "ffmpeg";
const CHANNEL = process.env.DEMO_CHANNEL || "msedge";
const VIEW = { width: 1280, height: 720 };
const DSF = 2;
const FPS = 30;
const ONLY = process.argv[2] ? new Set(process.argv[2].split(",")) : null;

const TOKENS = {
  port: "61bf6EKDCEZ7ZStTpPo5vaB49qcUPmGJSXHnWX538zUt",
};
if (!existsSync(join(SITE, "index.html"))) throw new Error(`no build at ${SITE}: run npm run build in web/ first`);

// ---------- a static host for web/out (no API route, like the hosted site)
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".bin": "application/octet-stream", ".csv": "text/csv", ".txt": "text/plain", ".ico": "image/x-icon" };
const TOKEN_RE = /^\/token\/[1-9A-HJ-NP-Za-km-z]{32,44}\/?$/;
const server = http.createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (TOKEN_RE.test(p)) {
    try {
      await stat(join(SITE, p, "index.html"));
    } catch {
      p = "/token/_/";
    }
  }
  p = normalize(p).replace(/^[\\/]+/, "");
  for (const t of [p, join(p, "index.html"), `${p}.html`]) {
    const f = join(SITE, t);
    try {
      if (!(await stat(f)).isFile()) continue;
      res.writeHead(200, { "content-type": MIME[extname(f)] || "application/octet-stream" });
      res.end(await readFile(f));
      return;
    } catch {
      /* next */
    }
  }
  res.writeHead(404, { "content-type": "text/html" });
  res.end(await readFile(join(SITE, "404.html")).catch(() => "not found"));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const LOOKUP_READY =
  "!!document.querySelector('#lk-title') && !document.querySelector('[aria-busy=true]') && !!document.querySelector('[data-fig-block=pool-free]')";
const READY = {
  home: "!!document.querySelector('#lk-prev-sum svg') && !!document.querySelector('form input')",
  token: `${LOOKUP_READY} && !!document.querySelector('#panel-funding svg')`,
  map: "!!document.querySelector('.mx-legend') && !!document.querySelector('canvas')",
};

class Take {
  constructor(name, browser) {
    this.name = name;
    this.browser = browser;
    this.mouse = { x: VIEW.width * 0.8, y: VIEW.height * 0.75 };
    this.log = { cursor: [], clicks: [], keys: [], marks: {} };
  }
  async open(path, ready) {
    this.ctx = await this.browser.newContext({ viewport: VIEW, deviceScaleFactor: DSF });
    await this.ctx.addInitScript(() => document.addEventListener("DOMContentLoaded", () => { document.documentElement.style.scrollBehavior = "auto"; }));
    this.page = await this.ctx.newPage();
    await this.page.goto(BASE + path);
    await this.page.waitForFunction(ready, null, { timeout: 90000 });
    await this.page.evaluate(() => document.fonts.ready);
    await this.page.waitForLoadState("networkidle").catch(() => {});
    await sleep(700);
    return this.page;
  }
  /** Starts the screencast; times in the log are seconds from the first frame. */
  async start() {
    this.dir = join(WORK, this.name);
    rmSync(this.dir, { recursive: true, force: true });
    mkdirSync(this.dir, { recursive: true });
    this.frames = [];
    this.writes = [];
    await this.page.mouse.move(this.mouse.x, this.mouse.y);
    this.cdp = await this.ctx.newCDPSession(this.page);
    this.cdp.on("Page.screencastFrame", (f) => {
      const i = this.frames.length;
      const file = join(this.dir, `${String(i).padStart(6, "0")}.jpg`);
      this.frames.push({ file, t: f.metadata.timestamp });
      this.writes.push(writeFile(file, Buffer.from(f.data, "base64")));
      this.cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    });
    await this.cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: VIEW.width * DSF, maxHeight: VIEW.height * DSF, everyNthFrame: 1 });
    // the first frame sets the clock: wait for it, then a little settle time
    for (let i = 0; i < 100 && !this.frames.length; i++) await sleep(20);
    if (!this.frames.length) {
      // a page that does not repaint sends no frame: nudge it
      await this.page.evaluate(() => window.scrollBy(0, 0));
      await this.page.mouse.move(this.mouse.x + 1, this.mouse.y);
      for (let i = 0; i < 100 && !this.frames.length; i++) await sleep(20);
    }
    this.t0 = this.frames[0]?.t ?? Date.now() / 1000;
    this.note();
    await sleep(300);
  }
  now() {
    return Date.now() / 1000 - this.t0;
  }
  note() {
    this.log.cursor.push([+this.now().toFixed(3), +this.mouse.x.toFixed(1), +this.mouse.y.toFixed(1)]);
  }
  mark(k) {
    this.log.marks[k] = +this.now().toFixed(3);
  }
  async glide(x, y, ms, { eased = true } = {}) {
    const from = { ...this.mouse };
    const t0 = Date.now();
    for (;;) {
      const f = Math.min(1, (Date.now() - t0) / ms);
      const k = eased ? ease(f) : f;
      this.mouse = { x: from.x + (x - from.x) * k, y: from.y + (y - from.y) * k };
      await this.page.mouse.move(this.mouse.x, this.mouse.y);
      this.note();
      if (f >= 1) break;
      await sleep(12);
    }
  }
  async click() {
    this.log.clicks.push(+this.now().toFixed(3));
    await this.page.mouse.down();
    await sleep(90);
    await this.page.mouse.up();
  }
  async type(text, delay) {
    for (const ch of text) {
      this.log.keys.push(+this.now().toFixed(3));
      await this.page.keyboard.type(ch);
      await sleep(delay);
    }
  }
  async scrollTo(y, ms) {
    await this.page.evaluate(
      ([y, ms]) =>
        new Promise((res) => {
          const y0 = window.scrollY;
          const t0 = performance.now();
          const k = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
          const step = (t) => {
            const f = Math.min(1, (t - t0) / ms);
            window.scrollTo(0, y0 + (y - y0) * k(f));
            if (f < 1) requestAnimationFrame(step);
            else res();
          };
          requestAnimationFrame(step);
        }),
      [y, ms],
    );
  }
  async yFor(q, below = 24) {
    return this.page.evaluate(
      ([q, below]) => {
        const el = document.querySelector(q);
        if (!el) throw new Error(`not found: ${q}`);
        const head = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0;
        return Math.max(0, el.getBoundingClientRect().top + window.scrollY - head - below);
      },
      [q, below],
    );
  }
  async rect(selector) {
    return this.page.evaluate((q) => {
      const el = [...document.querySelectorAll(q)].find((e) => e.getClientRects().length > 0);
      if (!el) throw new Error(`not visible: ${q}`);
      const b = el.getBoundingClientRect();
      return { x: b.left, y: b.top, w: b.width, h: b.height, cx: b.left + b.width / 2, cy: b.top + b.height / 2 };
    }, selector);
  }
  /** Stops the screencast, builds the 30 fps clip and writes the log. */
  async finish(hold = 0.6) {
    await sleep(hold * 1000);
    this.mark("end");
    const tEnd = Date.now() / 1000;
    await this.cdp.send("Page.stopScreencast");
    await Promise.all(this.writes);
    await this.ctx.close();
    // each frame lasts until the next one; the last one until the end of the take
    const fr = this.frames;
    const lines = [];
    for (let i = 0; i < fr.length; i++) {
      const d = (i + 1 < fr.length ? fr[i + 1].t : tEnd) - fr[i].t;
      lines.push(`file '${fr[i].file.replace(/\\/g, "/")}'`, `duration ${Math.max(0.001, d).toFixed(4)}`);
    }
    lines.push(`file '${fr[fr.length - 1].file.replace(/\\/g, "/")}'`);
    const list = join(this.dir, "frames.txt");
    writeFileSync(list, lines.join("\n") + "\n");
    const out = join(PROJECT, "public", "clips", `${this.name}.mp4`);
    execFileSync(FFMPEG, ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-vf", `fps=${FPS},scale=${VIEW.width * DSF}:${VIEW.height * DSF}`,
      "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-pix_fmt", "yuv420p", "-an", out], { stdio: "inherit" });
    const duration = +(tEnd - this.t0).toFixed(3);
    const data = { scene: this.name, fps: FPS, css: VIEW, dsf: DSF, duration, frames: fr.length, ...this.log };
    writeFileSync(join(PROJECT, "public", "data", `${this.name}.json`), JSON.stringify(data));
    console.log(`[record] ${this.name}: ${duration.toFixed(1)} s, ${fr.length} frames (${(fr.length / duration).toFixed(1)} a second), marks ${JSON.stringify(this.log.marks)}`);
    rmSync(this.dir, { recursive: true, force: true });
  }
}

// ---------- takes
async function home(browser) {
  // the address box: click, type Port's address, press Check
  const tk = new Take("home", browser);
  await tk.open("/", READY.home);
  // the check sits in its own section under the map (owner, 15 Dec): bring it under the masthead
  await tk.page.evaluate((y) => window.scrollTo(0, y), await tk.yFor("#check", 24));
  await sleep(2500); // the album's stickers have pressed in
  const input = await tk.rect("form input");
  const button = await tk.rect("form button[type=submit]");
  tk.mouse = { x: input.x + input.w * 0.7, y: Math.min(VIEW.height - 40, input.y + 170) };
  await tk.start();
  await sleep(700);
  tk.mark("toInput");
  await tk.glide(input.x + 70, input.cy, 1100);
  await tk.click();
  await sleep(250);
  tk.mark("typing");
  await tk.type(TOKENS.port, 55);
  tk.mark("typed");
  await sleep(450);
  await tk.glide(button.cx, button.cy, 900);
  await sleep(250);
  tk.mark("check");
  await tk.click();
  await tk.finish(0.15);
}

async function result(browser) {
  // Port's result page: the album, the four numbers, then the minute scrubbed from 0 to 60 seconds
  const tk = new Take("result", browser);
  await tk.open(`/token/${TOKENS.port}/`, READY.token);
  const grid = await tk.page.evaluate(() => {
    const svgs = [...document.querySelectorAll("main svg")].filter((s) => s.querySelectorAll("rect").length > 50);
    const b = svgs[0]?.getBoundingClientRect();
    return b ? { x: b.left, y: b.top, w: b.width, h: b.height } : null;
  });
  if (!grid) throw new Error("result: no album");
  tk.mouse = { x: grid.x - 80, y: Math.min(VIEW.height - 40, grid.y + grid.h + 30) };
  await tk.start();
  await sleep(600);
  tk.mark("album");
  await tk.glide(grid.x + grid.w * 0.2, grid.y + grid.h * 0.25, 1100);
  await tk.glide(grid.x + grid.w * 0.8, grid.y + grid.h * 0.7, 1700);
  // the four numbers sit below the album: scroll them into view
  let cards = await cardRects(tk.page);
  const low = Math.max(...cards.map((c) => c.bottom));
  if (low > VIEW.height - 16) {
    const y = await tk.page.evaluate(() => window.scrollY);
    await tk.scrollTo(y + low - (VIEW.height - 16), 800);
    cards = await cardRects(tk.page);
  }
  tk.mark("cards");
  for (const [i, c] of cards.slice(0, 4).entries()) {
    await tk.glide(c.x, c.y + 8, i ? 500 : 800);
    await sleep(350);
  }
  tk.mark("toChart");
  await tk.scrollTo(await tk.yFor("#tab-minute", 16), 1200);
  const slider = await tk.rect("#panel-minute input[type=range]");
  await tk.glide(slider.x + 4, slider.cy, 900);
  tk.mark("drag");
  await tk.page.mouse.down();
  await tk.glide(slider.x + slider.w - 4, slider.cy, 5200, { eased: false });
  await tk.page.mouse.up();
  tk.mark("dragged");
  await tk.finish(1.2);
}

async function group(browser) {
  // Group 17's page: its header figures, then "Who funded the regulars" opened
  const tk = new Take("group", browser);
  await tk.open("/groups/17/", "!!document.querySelector('main h1') && !!document.querySelector('[data-fig]')");
  const head = await tk.rect("main h1");
  const fold = await tk.page.evaluate(() => {
    const s = [...document.querySelectorAll("summary")].find((x) => /Who funded the regulars/.test(x.textContent));
    const b = s.getBoundingClientRect();
    return { x: b.left + 120, y: b.top + b.height / 2, top: b.top + window.scrollY };
  });
  tk.mouse = { x: head.x + head.w + 260, y: head.y + 60 };
  await tk.start();
  await sleep(700);
  tk.mark("figures");
  await tk.glide(head.x + 120, head.y + head.h + 150, 1300);
  await sleep(500);
  tk.mark("toFold");
  const y = Math.max(0, fold.top - 180);
  await tk.scrollTo(y, 1100);
  const f2 = await tk.page.evaluate(() => {
    const s = [...document.querySelectorAll("summary")].find((x) => /Who funded the regulars/.test(x.textContent));
    const b = s.getBoundingClientRect();
    return { x: b.left + 140, y: b.top + b.height / 2 };
  });
  await tk.glide(f2.x, f2.y, 900);
  tk.mark("open");
  await tk.click();
  await sleep(900);
  tk.mark("read");
  await tk.glide(f2.x + 160, f2.y + 160, 1300);
  await tk.finish(1.6);
}

async function live(browser) {
  // a token launched minutes before, outside the dataset, read live by the local server (npm run preview in web/,
  // with the keys in .env.local): typed on the home page, checked, then its result page
  const base = process.env.LIVE_BASE || "http://127.0.0.1:3000";
  const status = await fetch(`${base}/api/lookup/status.json`).then((r) => r.json()).catch(() => null);
  if (!status?.live) throw new Error(`live: no live lookup at ${base} (start npm run preview in web/)`);
  const token = process.env.LIVE_TOKEN || "3NtGQ6yQw87CYBZxGJicbUX416qMGtHqMFzrBiAsJafx";
  const tk = new Take("live", browser);
  tk.ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: DSF });
  tk.page = await tk.ctx.newPage();
  await tk.page.goto(base + "/");
  await tk.page.waitForFunction(READY.home, null, { timeout: 90000 });
  await tk.page.evaluate(() => document.fonts.ready);
  await tk.page.evaluate((y) => window.scrollTo(0, y), await tk.yFor("#check", 24));
  await sleep(2500);
  const input = await tk.rect("form input");
  const button = await tk.rect("form button[type=submit]");
  tk.mouse = { x: input.x + input.w * 0.7, y: Math.min(VIEW.height - 40, input.y + 170) };
  await tk.start();
  await sleep(500);
  await tk.glide(input.x + 70, input.cy, 900);
  await tk.click();
  tk.mark("typing");
  await tk.type(token, 30);
  tk.mark("typed");
  await tk.glide(button.cx, button.cy, 700);
  tk.mark("check");
  await tk.click();
  await tk.page.waitForFunction(READY.token.replace(" && !!document.querySelector('#panel-funding svg')", ""), null, { timeout: 90000 });
  tk.mark("result");
  await sleep(900);
  const cards = await cardRects(tk.page);
  const low = Math.max(...cards.map((c) => c.bottom));
  if (low > VIEW.height - 16) {
    const y = await tk.page.evaluate(() => window.scrollY);
    await tk.scrollTo(y + low - (VIEW.height - 16), 900);
  }
  const c2 = await cardRects(tk.page);
  tk.mark("cards");
  for (const c of c2.slice(0, 2)) {
    await tk.glide(c.x, c.y + 8, 700);
    await sleep(400);
  }
  await tk.finish(1.4);
}

async function cardRects(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("[data-cells] > *")].map((c) => {
      const b = c.getBoundingClientRect();
      return { x: b.left + b.width / 2, y: b.top + b.height / 2, bottom: b.bottom };
    }),
  );
}

async function funding(browser) {
  // "Who funded them": click Port's main funder, then point at its Solscan link
  const tk = new Take("funding", browser);
  await tk.open(`/token/${TOKENS.port}/`, READY.token);
  await tk.page.click("#tab-funding");
  await sleep(900);
  await tk.page.evaluate((y) => window.scrollTo(0, y), await tk.yFor("#tab-funding", 16));
  await sleep(500);
  const hubs = await tk.page.evaluate(() =>
    [...document.querySelectorAll("#panel-funding g[role=button]")].map((g) => {
      const b = g.getBoundingClientRect();
      const label = g.getAttribute("aria-label") || "";
      const m = label.match(/(\d[\d,]*) buyers/);
      return { creator: label.startsWith("The token's creator"), n: m ? Number(m[1].replace(/,/g, "")) : 0, x: b.left + b.width / 2, y: b.top + b.height / 2 };
    }),
  );
  const h = hubs.filter((b) => !b.creator).sort((a, b) => b.n - a.n)[0];
  if (!h) throw new Error("funding: no funder bubble");
  tk.mouse = { x: Math.min(VIEW.width - 60, h.x + 320), y: Math.min(VIEW.height - 40, h.y + 200) };
  await tk.start();
  await sleep(800);
  tk.mark("toHub");
  await tk.glide(h.x, h.y, 1500);
  await sleep(200);
  tk.mark("hub");
  await tk.click();
  await sleep(700);
  let link = await tk.rect("#panel-funding a[href*='solscan']");
  if (link.y + link.h > VIEW.height - 24) {
    const y = await tk.page.evaluate(() => window.scrollY);
    await tk.scrollTo(y + (link.y + link.h - VIEW.height + 90), 900);
    link = await tk.rect("#panel-funding a[href*='solscan']");
  }
  await sleep(900);
  tk.mark("toLink");
  await tk.glide(link.cx, link.cy, 1200);
  tk.mark("link");
  await tk.finish(1.6);
  return { hub: h };
}

async function map(browser) {
  // the map: Play fills it by creation date; then Group 17's label is clicked and the map flies to it
  const tk = new Take("map", browser);
  await tk.open("/map/", READY.map);
  const labels = async () => {
    let found = null;
    for (let i = 0; i < 12 && !found; i++) {
      await sleep(1500);
      found = await foilLabels(tk.page);
    }
    if (!found) throw new Error("map: the foil labels did not appear");
    return found;
  };
  // which foil label is Group 17's: before the recording starts, click the labels nearest where it sat with nine
  // confirmed groups (lower right) until Group 17's card opens, reloading the map between tries (15 Dec: 43 labels)
  const near = (b) => Math.hypot(b.x - VIEW.width * 0.66, b.y - VIEW.height * 0.75);
  let chip = null;
  for (const b of (await labels()).sort((p, q) => near(p) - near(q)).slice(0, 14)) {
    // the map picks on hover: move there first, as the recorded glide does
    await tk.page.mouse.move(b.x - 30, b.y - 20);
    await tk.page.mouse.move(b.x, b.y, { steps: 8 });
    await sleep(300);
    await tk.page.mouse.click(b.x, b.y);
    await sleep(1400);
    const hit = await tk.page.evaluate(() => /\bgroup 17\b/i.test(document.body.innerText));
    console.log(`[map] tried ${Math.round(b.x)}, ${Math.round(b.y)}: ${hit ? "Group 17" : "another group"}`);
    await tk.page.goto("about:blank");
    await tk.page.goto(BASE + "/map/");
    await tk.page.waitForFunction(READY.map, null, { timeout: 90000 });
    if (hit) {
      chip = b;
      break;
    }
    await labels();
  }
  if (!chip) throw new Error("map: no foil label opened Group 17's card");
  console.log(`[map] Group 17's label at ${Math.round(chip.x)}, ${Math.round(chip.y)}`);
  await labels();
  await tk.page.waitForLoadState("networkidle").catch(() => {});
  await sleep(700);
  const play = await tk.rect(".mx-play-btn");
  tk.mouse = { x: VIEW.width * 0.72, y: VIEW.height * 0.35 };
  await tk.start();
  await sleep(600);
  tk.mark("toPlay");
  await tk.glide(play.cx, play.cy, 1200);
  await sleep(150);
  tk.mark("play");
  await tk.click();
  await sleep(9300);
  tk.mark("toChip");
  await tk.glide(chip.x, chip.y, 1300);
  await sleep(150);
  tk.mark("chip");
  await tk.click();
  await sleep(1200);
  const opened = await tk.page.evaluate(() => /group 17/i.test(document.body.innerText));
  if (!opened) throw new Error("map: Group 17's card did not open after the click");
  await tk.glide(tk.mouse.x + 120, tk.mouse.y + 90, 900);
  await tk.finish(2.2);
}

/** The foil labels (confirmed groups), found in a screenshot: the foil chips are solid magenta (214, 0, 111). Returned
 *  as centres in CSS pixels; null until the labels are drawn. */
async function foilLabels(page) {
  const png = join(WORK, "map.png");
  mkdirSync(WORK, { recursive: true });
  await page.screenshot({ path: png });
  const raw = execFileSync(FFMPEG, ["-v", "error", "-i", png, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 128 * 1024 * 1024 });
  const w = VIEW.width * DSF;
  const h = raw.length / 3 / w;
  const foil = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = raw[3 * i];
    const g = raw[3 * i + 1];
    const b = raw[3 * i + 2];
    foil[i] = Math.abs(r - 214) < 18 && g < 30 && Math.abs(b - 111) < 22 ? 1 : 0;
  }
  const seen = new Uint8Array(w * h);
  const boxes = [];
  for (let i = 0; i < w * h; i++) {
    if (!foil[i] || seen[i]) continue;
    // one connected shape; a chip often touches the thin outline ring drawn under it, so the chip is taken as the
    // shape's top block of solid rows (rows holding at least a quarter of the fullest row's pixels)
    const stack = [i];
    seen[i] = 1;
    const rows = new Map();
    while (stack.length) {
      const j = stack.pop();
      const x = j % w;
      const y = (j - x) / w;
      const r = rows.get(y);
      if (r) { r.n++; r.x0 = Math.min(r.x0, x); r.x1 = Math.max(r.x1, x); } else rows.set(y, { n: 1, x0: x, x1: x });
      for (const k of [j - 1, j + 1, j - w, j + w]) if (k >= 0 && k < w * h && foil[k] && !seen[k]) { seen[k] = 1; stack.push(k); }
    }
    const ys = [...rows.keys()].sort((p, q) => p - q);
    const full = Math.max(...[...rows.values()].map((r) => r.n));
    let y0 = -1, y1 = -1, x0 = w, x1 = 0, area = 0;
    for (const y of ys) {
      const r = rows.get(y);
      if (r.n < full / 4) { if (y0 >= 0) break; continue; }
      if (y0 < 0) y0 = y;
      if (y1 >= 0 && y > y1 + 3) break;
      y1 = y;
      x0 = Math.min(x0, r.x0);
      x1 = Math.max(x1, r.x1);
      area += r.n;
    }
    if (y0 < 0) continue;
    const bw = x1 - x0 + 1;
    const bh = y1 - y0 + 1;
    if (bw >= 40 * DSF && bw <= 200 * DSF && bh >= 14 * DSF && bh <= 40 * DSF && area / (bw * bh) > 0.4) boxes.push({ x: (x0 + bw / 2) / DSF, y: (y0 + bh / 2) / DSF });
  }
  if (boxes.length < 5) return null;
  console.log(`[map] ${boxes.length} foil labels`);
  return boxes;
}

// ---------- run
mkdirSync(join(PROJECT, "public", "clips"), { recursive: true });
mkdirSync(join(PROJECT, "public", "data"), { recursive: true });
const browser = await chromium.launch({ channel: CHANNEL, headless: true, args: ["--hide-scrollbars", `--force-device-scale-factor=${DSF}`] });
try {
  const takes = { home, result, funding, map, group, live };
  for (const [k, fn] of Object.entries(takes)) if (!ONLY || ONLY.has(k)) await fn(browser);
} finally {
  await browser.close();
  server.close();
}
