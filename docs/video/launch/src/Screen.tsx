// A recorded take on screen: the page in a rounded window on the cyan page, a camera that eases between close-ups and
// follows the cursor (Screen Studio style), a drawn cursor with a ring on each click, and click and key sounds at the
// moments the take logged them.
import { AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS, W } from "./theme";
import { TAKES, type Take } from "./data";

type CamKey = { t: number; z: number; f: "cursor" | [number, number]; dx?: number; dy?: number };
export type ScreenScene = { id: string; take: string; from: number; to: number; rate: number; frames: number; cam: CamKey[] };

const CSS = { w: 1280, h: 720 }; // the recorded page, in CSS pixels
// The window on screen: 1728x972, centred, until 15 Dec; now 1584x891 and 26 px from the top, leaving a strip of the
// page colour below it for the subtitles (src/Captions.tsx), so they never cover the site (its play bar, its legend).
const WIN = { w: 1584, h: 891 };
const PAD = { x: (W - WIN.w) / 2, y: 26 };
const BASE = WIN.w / CSS.w; // screen pixels per CSS pixel at z = 1
const ease = Easing.inOut(Easing.cubic);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The cursor at take time t (CSS px), straight from the log. */
function cursorAt(take: Take, t: number): [number, number] {
  const c = take.cursor;
  if (!c.length) return [CSS.w / 2, CSS.h / 2];
  if (t <= c[0][0]) return [c[0][1], c[0][2]];
  const last = c[c.length - 1];
  if (t >= last[0]) return [last[1], last[2]];
  let lo = 0;
  let hi = c.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (c[mid][0] <= t) lo = mid;
    else hi = mid;
  }
  const a = c[lo];
  const b = c[hi];
  const k = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
  return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}

/** The point the camera follows: the cursor a moment behind, averaged, so the camera trails it softly. */
function trailing(take: Take, t: number): [number, number] {
  const w = [0.3, 0.25, 0.2, 0.15, 0.1];
  let x = 0;
  let y = 0;
  w.forEach((wi, i) => {
    const p = cursorAt(take, t - 0.05 - i * 0.06);
    x += p[0] * wi;
    y += p[1] * wi;
  });
  return [x, y];
}

function camera(keys: CamKey[], take: Take, t: number) {
  const at = (k: CamKey): [number, number] => {
    const p = k.f === "cursor" ? trailing(take, t) : k.f;
    return [p[0] + (k.dx ?? 0), p[1] + (k.dy ?? 0)];
  };
  if (t <= keys[0].t) return { z: keys[0].z, f: at(keys[0]) };
  for (let i = 0; i + 1 < keys.length; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t <= b.t) {
      const k = ease(clamp((t - a.t) / Math.max(1e-6, b.t - a.t), 0, 1));
      const fa = at(a);
      const fb = at(b);
      return { z: a.z + (b.z - a.z) * k, f: [fa[0] + (fb[0] - fa[0]) * k, fa[1] + (fb[1] - fa[1]) * k] as [number, number] };
    }
  }
  const l = keys[keys.length - 1];
  return { z: l.z, f: at(l) };
}

function Cursor({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" style={{ position: "absolute", left: x - size * 0.13, top: y - size * 0.07, overflow: "visible" }}>
      <path d="M4 2 L4 24 L9.8 18.6 L13.6 27 L17.4 25.3 L13.6 17 L21.6 17 Z" fill={C.ink} stroke="#ffffff" strokeWidth={2.2} strokeLinejoin="round" />
    </svg>
  );
}

export function Screen({ scene }: { scene: ScreenScene }) {
  const frame = useCurrentFrame();
  const take = TAKES[scene.take];
  const from = Math.round(scene.from * FPS) / FPS;
  const t = from + (frame / FPS) * scene.rate;
  const cam = camera(scene.cam, take, t);
  const scale = BASE * cam.z;
  const cw = CSS.w * scale;
  const ch = CSS.h * scale;
  const ox = clamp(cam.f[0] * scale - WIN.w / 2, 0, cw - WIN.w);
  const oy = clamp(cam.f[1] * scale - WIN.h / 2, 0, ch - WIN.h);
  const toScreen = (p: [number, number]) => [p[0] * scale - ox, p[1] * scale - oy];
  const [cx, cy] = toScreen(cursorAt(take, t));
  const pressed = take.clicks.some((c) => t >= c && t - c < 0.14);
  const rings = take.clicks.filter((c) => t >= c && t - c < 0.5);
  const sceneFrame = (s: number) => Math.round(((s - from) / scene.rate) * FPS);
  const inScene = (s: number) => sceneFrame(s) >= 0 && sceneFrame(s) < scene.frames;
  return (
    <AbsoluteFill style={{ background: C.field }}>
      <div style={{ position: "absolute", left: PAD.x, top: PAD.y, width: WIN.w, height: WIN.h, overflow: "hidden", borderRadius: 26, background: C.panel }}>
        <div style={{ position: "absolute", left: -ox, top: -oy, width: cw, height: ch }}>
          <OffthreadVideo src={staticFile(`clips/${scene.take}.mp4`)} trimBefore={Math.round(scene.from * FPS)} playbackRate={scene.rate} muted style={{ width: "100%", height: "100%" }} />
        </div>
        {rings.map((c) => {
          const [rx, ry] = toScreen(cursorAt(take, c));
          const k = (t - c) / 0.5;
          const r = 14 + 46 * Easing.out(Easing.cubic)(k);
          return (
            <div key={c} style={{ position: "absolute", left: rx - r, top: ry - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `${5 * (1 - k) + 1}px solid ${C.amber}`, opacity: 1 - k, boxShadow: `0 0 0 2px ${C.ink}` }} />
          );
        })}
        <Cursor x={cx} y={cy} size={42 * Math.sqrt(cam.z) * (pressed ? 0.86 : 1)} />
      </div>
      <div style={{ position: "absolute", left: PAD.x, top: PAD.y, width: WIN.w, height: WIN.h, borderRadius: 26, border: `5px solid ${C.ink}`, boxSizing: "border-box" }} />
      {take.clicks.filter(inScene).map((c) => (
        <Sequence key={`c${c}`} from={sceneFrame(c)} durationInFrames={10}>
          <Audio src={staticFile("sfx/click.wav")} volume={0.55} />
        </Sequence>
      ))}
      {take.keys.filter(inScene).map((k, i) => (
        <Sequence key={`k${k}`} from={sceneFrame(k)} durationInFrames={6}>
          <Audio src={staticFile(`sfx/key${(i % 4) + 1}.wav`)} volume={0.22} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
