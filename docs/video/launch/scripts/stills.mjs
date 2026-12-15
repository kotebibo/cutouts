// Renders stills to check the video by eye: by default one per scene at 60% of the way through, or at given seconds.
//   node scripts/stills.mjs                    (Launch, one per scene)
//   node scripts/stills.mjs Launch 12.5 built+9  (Launch at 12.5 s, and 9 s into the built scene)
//   node scripts/stills.mjs MapClip 1 4 7
// Writes PNGs to tmp/video-work/stills (outside the repo's tracked files).
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { FPS, place, scenes } from "../src/timeline.js";

const PROJECT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(PROJECT, "..", "..", "..", "tmp", "video-work", "stills");
const BROWSER = process.env.REMOTION_BROWSER || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
mkdirSync(OUT, { recursive: true });
const [comp = "Launch", ...times] = process.argv.slice(2);

const j = (p) => JSON.parse(readFileSync(join(PROJECT, "public", "data", p), "utf8"));
const takes = Object.fromEntries(["home", "result", "funding", "map", "group", "live"].map((k) => [k, j(`${k}.json`)]));
const placed = place(scenes(takes), j("vo.json"));
// a time is seconds into the composition, or "scene+seconds" into a scene of the launch video (e.g. built+9.5)
const at = (t) => {
  const m = String(t).match(/^([A-Za-z]+)\+([\d.]+)$/);
  if (!m) return Math.round(Number(t) * FPS);
  const p = placed.find((x) => x.id === m[1]);
  if (!p) throw new Error(`no scene ${m[1]}`);
  return p.start + Math.round(Number(m[2]) * FPS);
};
const shots = times.length
  ? times.map((t) => ({ name: `${comp}-${String(t).replace("+", "_")}s`, frame: at(t) }))
  : placed.map((p, i) => ({ name: `${String(i + 1).padStart(2, "0")}-${p.id}`, frame: p.start + Math.round(p.frames * 0.6) }));
const serveUrl = await bundle({ entryPoint: join(PROJECT, "src", "index.ts") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable: BROWSER });
for (const s of shots) {
  const output = join(OUT, `${s.name}.png`);
  await renderStill({ serveUrl, composition, frame: Math.min(s.frame, composition.durationInFrames - 1), output, browserExecutable: BROWSER });
  console.log(`[stills] ${s.name} (frame ${s.frame})`);
}
console.log(`[stills] ${shots.length} in ${OUT}`);
