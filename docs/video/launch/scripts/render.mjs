// Renders the launch video and the two square X clips (the map forming, Port's funding fan).
//
//   npm run render            (from docs/video/launch, after npm run record, voice, sfx; or npm run make for all four)
//
// Remotion draws the frames (JPEG sequence) and mixes the soundtrack (WAV); the system ffmpeg encodes them: Remotion's
// own bundled encoder stopped part way on this PC, so it is not used. The soundtrack is normalised to -16 LUFS. Also
// writes docs/video/cutouts-demo.srt from the voiceover's word timings and the running order.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { FPS, LEAD, place, scenes } from "../src/timeline.js";
import { MAX_CHARS, linePhrases, phraseSpan } from "../src/phrases.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const PROJECT = resolve(HERE, "..");
const ROOT = resolve(PROJECT, "../../..");
const OUT = resolve(PROJECT, "..");
const WORK = join(ROOT, "tmp", "video-work");
const FFMPEG = process.env.FFMPEG || "ffmpeg";
const BROWSER = process.env.REMOTION_BROWSER || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const CLI = join(PROJECT, "node_modules", "@remotion", "cli", "remotion-cli.js");

// Remotion's CLI run with this Node directly (no shell, so the browser path may hold spaces)
function remotion(args) {
  execFileSync(process.execPath, [CLI, "render", "src/index.ts", ...args, `--browser-executable=${BROWSER}`], { cwd: PROJECT, stdio: ["ignore", "ignore", "inherit"] });
}

function build(comp, file) {
  const frames = join(WORK, `${comp}-frames`);
  const audio = join(WORK, `${comp}.wav`);
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames, { recursive: true });
  console.log(`[render] ${comp}: frames`);
  remotion([comp, frames, "--sequence", "--image-format=jpeg", "--jpeg-quality=95", "--concurrency=6"]);
  console.log(`[render] ${comp}: soundtrack`);
  remotion([comp, audio, "--codec=wav"]);
  const first = readdirSync(frames).filter((f) => f.endsWith(".jpeg")).sort()[0];
  const digits = first.match(/(\d+)\.jpeg$/)[1].length;
  const prefix = first.slice(0, first.length - digits - 5);
  console.log(`[render] ${comp}: encoding ${file}`);
  execFileSync(FFMPEG, ["-v", "error", "-y", "-framerate", String(FPS), "-i", join(frames, `${prefix}%0${digits}d.jpeg`), "-i", audio,
    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", join(OUT, file)], { stdio: "inherit" });
  rmSync(frames, { recursive: true, force: true });
  rmSync(audio, { force: true });
}

// subtitles: the phrases the video shows (src/phrases.js), each timed as on screen, cut at its scene's end
function srt() {
  const j = (p) => JSON.parse(readFileSync(join(PROJECT, "public", "data", p), "utf8"));
  const takes = Object.fromEntries(["home", "result", "funding", "map", "group", "live"].map((k) => [k, j(`${k}.json`)]));
  const vo = j("vo.json");
  const words = j("vo-words.json");
  const stamp = (s) => {
    const ms = Math.round(s * 1000);
    const p = (n, w = 2) => String(n).padStart(w, "0");
    return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
  };
  const cues = [];
  for (const p of place(scenes(takes), vo)) {
    const t0 = p.start / FPS + LEAD;
    const sceneEnd = (p.start + p.frames) / FPS;
    const ps = linePhrases(vo, words, p.id, MAX_CHARS.wide);
    ps.forEach((ph, i) => {
      const [from, to] = phraseSpan(ps, i);
      cues.push(`${cues.length + 1}\n${stamp(t0 + from)} --> ${stamp(Math.min(sceneEnd, t0 + to))}\n${ph.text}\n`);
    });
  }
  writeFileSync(join(OUT, "cutouts-demo.srt"), cues.join("\n"));
  console.log(`[render] cutouts-demo.srt: ${cues.length} phrases`);
}

// steps: all by default, or any of Launch, FanClip, MapClip, srt (e.g. node scripts/render.mjs FanClip srt)
const STEPS = process.argv.slice(2);
const want = (k) => !STEPS.length || STEPS.includes(k);
mkdirSync(WORK, { recursive: true });
if (want("Launch")) build("Launch", "cutouts-demo.mp4");
if (want("FanClip")) build("FanClip", "fan-clip.mp4");
if (want("MapClip")) build("MapClip", "map-clip.mp4");
if (want("srt")) srt();
for (const f of ["cutouts-demo.mp4", "fan-clip.mp4", "map-clip.mp4"]) {
  const d = execFileSync(FFMPEG.replace(/ffmpeg(\.exe)?$/i, "ffprobe$1"), ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", join(OUT, f)]).toString().trim();
  console.log(`[render] ${f}: ${Number(d).toFixed(2)} s`);
}
