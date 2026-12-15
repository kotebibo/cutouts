// Copies what the video shows from the site into public/: the site's fonts (from the build), the funding fans of Port,
// MarsCoin and Goku, the 67 launches of the regular seen most, Port's first-minute timeline, and figures.json: every
// number a custom screen shows, read from web/lib/facts.json and the site's data files (never typed into the video).
//   node scripts/assets.mjs        (needs web/out; then python -I scripts/map-data.py for the map's dots)
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PROJECT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = resolve(PROJECT, "../../..");
const WEB = join(ROOT, "web");
const DATA = join(PROJECT, "public", "data");
const FONTS = join(PROJECT, "public", "fonts");
mkdirSync(DATA, { recursive: true });
mkdirSync(FONTS, { recursive: true });
const j = (p) => JSON.parse(readFileSync(p, "utf8"));

// fonts: the basic-Latin files of the site's faces, found through the built CSS
const cssDir = join(WEB, "out", "_next", "static", "chunks");
const css = readdirSync(cssDir).filter((f) => f.endsWith(".css")).map((f) => readFileSync(join(cssDir, f), "utf8")).join("\n");
const faces = [...css.matchAll(/@font-face\{([^}]*)\}/g)].map((m) => m[1]);
for (const [family, weight, name] of [["Big Shoulders", 900, "big-shoulders.woff2"], ["Atkinson Hyperlegible Next", 400, "atkinson-400.woff2"], ["JetBrains Mono", 400, "jetbrains-mono.woff2"]]) {
  const face = faces.find((f) => f.includes(`font-family:${family};`) && f.includes(`font-weight:${weight};`) && f.includes("unicode-range:U+??"));
  if (!face) throw new Error(`font ${family} ${weight} not found in the build`);
  copyFileSync(join(WEB, "out", "_next", "static", "media", face.match(/url\(\.\.\/media\/([^)]+)\)/)[1]), join(FONTS, name));
}

const T = { port: "61bf6EKDCEZ7ZStTpPo5vaB49qcUPmGJSXHnWX538zUt", mars: "MZGMQoqgkYDWUTdkj8DtDPMsXv8vpVQJ8ZcYqXN3tzk", goku: "EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N" };
for (const [k, a] of Object.entries(T)) copyFileSync(join(WEB, "public", "data", "bubbles", `${a}.json`), join(DATA, `bubbles-${k}.json`));
copyFileSync(join(WEB, "public", "data", "hero_helicorder.json"), join(DATA, "helicorder.json"));
const examples = j(join(WEB, "public", "data", "lookup_examples.json")).examples;
const port = examples.find((e) => e.token === T.port);
writeFileSync(join(DATA, "port-timeline.json"), JSON.stringify({ buyers: port.result.first_minute.buyers, timeline: port.result.first_minute.timeline }));

const facts = j(join(WEB, "lib", "facts.json"));
const text = (k) => {
  if (!facts[k]) throw new Error(`fact ${k} missing`);
  return String(facts[k].text ?? facts[k]);
};
const tf = j(join(WEB, "public", "data", "token_funding.json")).tokens;
const cores = j(join(WEB, "public", "data", "cores.json"));
const rows = Array.isArray(cores) ? cores : cores.rows;
const confirmed = rows.filter((r) => r.launch?.launch_badge === "confirmed").map((r) => r.core_id).sort((a, b) => a - b);
// all CoinGecko calls, from the README's endpoint table ("| **all CoinGecko calls** | | **about 178,900** |")
const readme = readFileSync(join(ROOT, "README.md"), "utf8");
const cgCalls = readme.match(/\*\*all CoinGecko calls\*\*\s*\|\s*\|\s*\*\*about ([\d,]+)\*\*/)?.[1];
if (!cgCalls) throw new Error("the README's CoinGecko call total not found");
const fig = {
  source: "web/lib/facts.json, web/public/data (token_funding.json, cores.json) and README.md (CoinGecko calls), copied by scripts/assets.mjs",
  cg_calls: cgCalls,
  dataset_tokens: text("dataset_tokens"),
  linked_tokens: text("linked_tokens"),
  links: text("links"),
  cores: text("cores"),
  vol24_stale: text("vol24_stale"),
  launch_confirmed: text("launch_confirmed"),
  launch_tokens_read: text("launch_tokens_read"),
  regular_top_launches: text("regular_top_launches"),
  regular_top_median_buy: text("regular_top_median_buy"),
  funded_groups: ["funding_g16_funders", "funding_g17_funders", "funding_g22_funders"].filter((k) => facts[k]).length,
  confirmed_ids: confirmed,
  funded_ids: [16, 17, 22].filter((x) => confirmed.includes(x)),
  port: tf[T.port],
  mars: tf[T.mars],
  goku: tf[T.goku],
};
writeFileSync(join(DATA, "figures.json"), JSON.stringify(fig, null, 1));
console.log(`[assets] fonts, 3 fans, helicorder (${j(join(DATA, "helicorder.json")).rows.length} launches), Port timeline (${port.result.first_minute.timeline.length} buys), figures: CoinGecko calls ${fig.cg_calls}, links ${fig.links}, groups ${fig.cores}, read ${fig.launch_tokens_read}, regular ${fig.regular_top_launches} at ${fig.regular_top_median_buy}`);

// the map's dots (scripts/map-data.py) need pandas: run with the analysis environment's Python (or $PYTHON)
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
const venv = [join(ROOT, "analysis", ".venv", "Scripts", "python.exe"), join(ROOT, "analysis", ".venv", "bin", "python")].find((p) => existsSync(p));
const py = process.env.PYTHON || venv;
if (!py) throw new Error("no Python with pandas: set PYTHON or create analysis/.venv (see the README)");
execFileSync(py, ["-I", join(PROJECT, "scripts", "map-data.py")], { stdio: "inherit" });
