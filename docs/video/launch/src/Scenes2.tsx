// The map-first screens (owner, 15 Dec): the map forming, the tagline, the problem, how the map is built, the regulars
// on chain, and the one-command check. Every number is read from the site's data (src/data.ts) and lands on the word
// of the voiceover that says it.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./theme";
import { FIG, HELI, MAP, PORT_TL, TAKES, wordAt } from "./data";
import { LEAD } from "./timeline.js";
import { Logo } from "./Logo";

const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);
const inOut = Easing.inOut(Easing.cubic);
const MONO = "'JetBrains Mono', Consolas, monospace";

function cue(line: string, re: RegExp, fps: number, after = 0) {
  return Math.round((LEAD + wordAt(line, re, after)) * fps);
}
function pop(frame: number, at: number, fps: number, damping = 13) {
  return spring({ frame: frame - at, fps, config: { damping, stiffness: 190, mass: 0.8 }, durationInFrames: 16 });
}
function Sfx({ at, src, volume }: { at: number; src: string; volume: number }) {
  return (
    <Sequence from={Math.max(0, at)} durationInFrames={60}>
      <Audio src={staticFile(`sfx/${src}.wav`)} volume={volume} />
    </Sequence>
  );
}
function Big({ children, size, color = C.ink, style }: { children: ReactNode; size: number; color?: string; style?: CSSProperties }) {
  return <div style={{ fontFamily: FONT.display, fontWeight: 900, fontSize: size, lineHeight: 0.9, color, letterSpacing: "0.01em", ...style }}>{children}</div>;
}
function Label({ children, size = 40, color = C.ink, style }: { children: ReactNode; size?: number; color?: string; style?: CSSProperties }) {
  return <div style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: size, lineHeight: 1.2, color, ...style }}>{children}</div>;
}
const hash = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};
/** "3,901,325" as "3.9M". */
const millions = (s: string) => `${Math.round(Number(s.replace(/,/g, "")) / 1e5) / 10}M`;

// ---------- the map's dots (scripts/map-data.py), loaded once
type Points = { xy: Float32Array; byColour: number[][] };
function usePoints(): Points | null {
  const [pts, setPts] = useState<Points | null>(null);
  const [handle] = useState(() => delayRender("map points"));
  useEffect(() => {
    fetch(staticFile("data/map-points.bin"))
      .then((r) => r.arrayBuffer())
      .then((buf) => {
        const n = MAP.count;
        const xy = new Float32Array(buf, 0, n * 2);
        const ci = new Uint16Array(buf, n * 8, n);
        const byColour: number[][] = MAP.palette.map(() => []);
        for (let i = 0; i < n; i++) byColour[ci[i]].push(i);
        setPts({ xy, byColour });
        continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
  }, [handle]);
  return pts;
}

/** The map forming: all 50,000 tokens drift in from noise to their places in the site's layout (the unlinked ones in
 *  the grey band underneath), then the camera pushes in to the linked tokens as the line says "tokens that share
 *  wallets", and the confirmed groups' labels pop on "side by side" (all within about a second, however many there are;
 *  only those that stay inside the picture and clear of the count).
 *  mode "still": the linked map, as a backdrop. */
export function MapForm({ square = false, mode = "form", dim = 0 }: { square?: boolean; mode?: "form" | "still"; dim?: number }) {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const pts = usePoints();
  const ref = useRef<HTMLCanvasElement>(null);
  const fit = (b: number[], fx: number, fy: number) => Math.min((width * fx) / (b[2] - b[0]), (height * fy) / (b[3] - b[1]));
  const F = MAP.frame;
  const E = MAP.every;
  const sF = fit(F, square ? 0.8 : 0.84, square ? 0.7 : 0.86);
  const sE = fit(E, square ? 0.94 : 0.9, square ? 0.78 : 0.84);
  const form = mode === "form";
  const pushAt = form ? cue("hook", /^share/i, fps) - 6 : 0;
  const pushEnd = pushAt + Math.round(1.6 * fps);
  // the camera at frame f: scale and centre (data units)
  const view = (f: number) => {
    const push = form ? interpolate(f, [pushAt, pushEnd], [0, 1], { ...clampOpt, easing: inOut }) : 1;
    const drift = form ? interpolate(f, [pushEnd, durationInFrames], [1, 1.05], clampOpt) : 1;
    return {
      push,
      s: sE * Math.pow(sF / sE, push) * drift,
      cx: (E[0] + E[2]) / 2 + ((F[0] + F[2]) / 2 - (E[0] + E[2]) / 2) * push,
      cy: (E[1] + E[3]) / 2 + ((F[1] + F[3]) / 2 - (E[1] + E[3]) / 2) * push,
    };
  };
  const { push, s, cx, cy } = view(frame);
  const oy = square ? 80 : 0;
  const X = (x: number) => width / 2 + (x - cx) * s;
  const Y = (y: number) => height / 2 + oy - (y - cy) * s;
  const t = frame / fps;
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c || !pts) return;
    const g = c.getContext("2d");
    if (!g) return;
    g.fillStyle = C.cover;
    g.fillRect(0, 0, width, height);
    const size = square ? 2.6 : 2.3;
    pts.byColour.forEach((list, colour) => {
      g.fillStyle = MAP.palette[colour];
      const sz = colour === 0 ? size * 0.6 : size;
      const fade = colour === 0 ? 0.45 : 1;
      g.globalAlpha = fade;
      for (const i of list) {
        const tx = X(pts.xy[2 * i]);
        const ty = Y(pts.xy[2 * i + 1]);
        let px = tx;
        let py = ty;
        if (mode === "form") {
          const d = 0.15 + hash(i, 3) * 1.1;
          const p = inOut(Math.min(1, Math.max(0, (t - d) / 1.7)));
          px = hash(i, 1) * width + (tx - hash(i, 1) * width) * p;
          py = hash(i, 2) * height + (ty - hash(i, 2) * height) * p;
          g.globalAlpha = (0.35 + 0.65 * p) * fade;
        }
        g.fillRect(px - sz / 2, py - sz / 2, sz, sz);
      }
    });
    g.globalAlpha = 1;
    if (dim > 0) {
      g.fillStyle = `rgba(18,22,56,${dim})`;
      g.fillRect(0, 0, width, height);
    }
  });
  const labelsAt = cue("hook", /^side/i, fps);
  const count = mode === "form" ? Math.round(interpolate(frame, [Math.round(LEAD * fps), Math.round(2.6 * fps)], [0, Number(FIG.dataset_tokens.replace(/,/g, ""))], { ...clampOpt, easing: out })) : 0;
  const many = MAP.labels.length > 15;
  const fs = (square ? 26 : 24) * (many ? 0.72 : 1);
  const lift = many ? 18 : 30;
  // 15 Dec: with 43 confirmed groups, some groups lie outside the box the camera pushes in to, so their labels would be
  // cut by the picture's edge or sit on the count. A label is shown only when its box (estimated from the font: the
  // display face runs under 0.55 em a letter) stays 8 px inside the picture and clear of the count, both when the labels
  // pop and at the end of the drift (the camera only moves outward between the two), and does not overlap a label
  // already shown (in the order of MAP.labels), nor the subtitles' place at the foot (src/Captions.tsx; the phrase on
  // screen when the labels pop, "…side by side.", with room to spare).
  const head = square ? [60, 50, 380, 195] : [90, 70, 470, 232];
  const subs = square ? [200, 920, 880, 1080] : [520, 930, 1400, 1080];
  const hit = (a: number[], b: number[]) => a[2] > b[0] && a[0] < b[2] && a[3] > b[1] && a[1] < b[3];
  const boxes = (l: { id: number; x: number; y: number }) => {
    const w = fs * 0.55 * `GROUP ${l.id}`.length + (many ? 12 : 18);
    const h = fs * 1.2 + (many ? 4 : 6);
    return [labelsAt, durationInFrames - 1].map((f) => {
      const v = view(f);
      const x = width / 2 + (l.x - v.cx) * v.s;
      const y = height / 2 + oy - (l.y - v.cy) * v.s - lift;
      return [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
    });
  };
  const shown: typeof MAP.labels = [];
  const kept: number[][][] = [];
  for (const l of mode === "form" ? MAP.labels : []) {
    const b = boxes(l);
    const inside = b.every(([x0, y0, x1, y1]) => x0 >= 8 && y0 >= 8 && x1 <= width - 8 && y1 <= height - 8);
    if (!inside || b.some((r) => hit(r, head) || hit(r, subs)) || kept.some((k) => b.some((r, i) => hit(r, k[i])))) continue;
    shown.push(l);
    kept.push(b);
  }
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={width} height={height} style={{ position: "absolute", inset: 0 }} />
      {mode === "form" &&
        shown.map((l, k) => {
          const a = pop(frame, labelsAt + Math.round(k * Math.min(3, 30 / shown.length)), fps, 12);
          if (a <= 0) return null;
          return (
            <div key={l.id} style={{ position: "absolute", left: X(l.x), top: Y(l.y) - lift, transform: `translate(-50%, -50%) scale(${a})`, padding: many ? "2px 6px" : "3px 9px", borderRadius: many ? 4 : 5, background: C.foil, color: "#fff", fontFamily: FONT.display, fontWeight: 800, fontSize: fs, letterSpacing: "0.03em", whiteSpace: "nowrap" }}>
              GROUP {l.id}
            </div>
          );
        })}
      {form && (
        // the band's label, as the site writes it, until the camera leaves it behind
        <div style={{ position: "absolute", left: X(E[0]), top: Y(E[1]) + 10, opacity: interpolate(frame, [Math.round(2.0 * fps), Math.round(2.6 * fps)], [0, 1], clampOpt) * (1 - push), fontFamily: FONT.body, fontSize: square ? 22 : 20, color: C.onCover2 }}>
          Not linked: {(MAP.count - MAP.linked).toLocaleString("en-US")} tokens
        </div>
      )}
      {mode === "form" && (
        <div style={{ position: "absolute", left: square ? 60 : 90, top: square ? 50 : 70, opacity: interpolate(frame, [4, 14], [0, 1], clampOpt) }}>
          <Big size={square ? 110 : 130} color={C.onCover}>{count.toLocaleString("en-US")}</Big>
          <Label size={square ? 34 : 38} color={C.onCover2} style={{ marginTop: 8 }}>Solana tokens</Label>
        </div>
      )}
      {mode === "form" && <Sfx at={labelsAt} src="chime" volume={0.22} />}
    </AbsoluteFill>
  );
}

// ---------- the tagline, then the name
export function Title2() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(frame, 2, fps, 12);
  const b = pop(frame, cue("title", /^different/i, fps) - 1, fps, 12);
  const c = pop(frame, cue("title", /^this/i, fps) - 1, fps, 11);
  return (
    <AbsoluteFill style={{ background: C.cover, alignItems: "center", justifyContent: "center" }}>
      <Big size={170} color={C.onCover} style={{ opacity: Math.min(1, a * 1.4), transform: `translateY(${30 * (1 - a)}px)` }}>SAME WALLETS.</Big>
      <Big size={170} color={C.amber} style={{ marginTop: 14, opacity: Math.min(1, b * 1.4), transform: `translateY(${30 * (1 - b)}px)` }}>DIFFERENT TOKENS.</Big>
      <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 70, opacity: Math.min(1, c * 1.4), transform: `scale(${1.3 - 0.3 * c}) rotate(${-5 * (1 - c)}deg)` }}>
        <Logo size={120} />
        <Big size={96} color={C.onCover} style={{ letterSpacing: "0.03em" }}>CUTOUTS</Big>
      </div>
      <Sfx at={cue("title", /^this/i, fps)} src="pop" volume={0.5} />
    </AbsoluteFill>
  );
}

// ---------- the problem: a first minute of buyers, and the question
export function Problem() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = 170;
  const R = 1750;
  const midY = 650;
  const t = frame / fps;
  const play = interpolate(t, [LEAD, LEAD + 3.8], [0, 60], { ...clampOpt, easing: inOut });
  const usdR = (u: number) => 3 + Math.min(1, Math.max(0, (Math.log10(Math.max(u, 0.001)) + 3) / 6)) * 12;
  const atNew = cue("problem", /^new/i, fps);
  const atSame = cue("problem", /^same/i, fps);
  const atCant = cue("problem", /^can/i, fps);
  const q1 = pop(frame, atNew, fps, 12);
  const q2 = pop(frame, atSame, fps, 12);
  const shown = PORT_TL.timeline.filter((b) => b[0] <= play);
  const buyers = Math.round((shown.length / PORT_TL.timeline.length) * PORT_TL.buyers);
  const shake = frame >= atCant ? Math.sin(frame * 1.7) * 6 * Math.max(0, 1 - (frame - atCant) / 12) : 0;
  return (
    <AbsoluteFill style={{ background: C.tint }}>
      <div style={{ position: "absolute", left: 100, top: 80 }}>
        <Big size={150}>{buyers}</Big>
        <Label size={40} style={{ marginTop: 8 }}>buyers in the first minute</Label>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={L} x2={R} y1={midY + 170} y2={midY + 170} stroke={C.ink} strokeWidth={3} />
        {[0, 10, 20, 30, 40, 50, 60].map((s) => (
          <g key={s}>
            <line x1={L + ((R - L) * s) / 60} x2={L + ((R - L) * s) / 60} y1={midY + 170} y2={midY + 184} stroke={C.ink} strokeWidth={3} />
            <text x={L + ((R - L) * s) / 60} y={midY + 218} textAnchor="middle" fontFamily={MONO} fontSize={24} fill={C.ink}>{s === 60 ? "60 s" : s}</text>
          </g>
        ))}
        <line x1={L + ((R - L) * play) / 60} x2={L + ((R - L) * play) / 60} y1={midY - 200} y2={midY + 170} stroke={C.ink} strokeWidth={2} strokeDasharray="6 6" opacity={play < 60 ? 0.6 : 0} />
        {shown.map((b, i) => {
          const x = L + ((R - L) * Math.min(60, b[0] + hash(i, 5) * 0.9)) / 60;
          const y = midY - 150 + hash(i, 6) * 300;
          const age = (play - b[0]) / 3;
          const r = usdR(b[1]) * Math.min(1, 0.4 + age);
          return <circle key={i} cx={x} cy={y} r={r} fill={C.panel} stroke={C.ink} strokeWidth={2} transform={`translate(${shake} 0)`} />;
        })}
      </svg>
      <div style={{ position: "absolute", right: 110, top: 110, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 22 }}>
        <div style={{ opacity: Math.min(1, q1 * 1.5), transform: `scale(${q1}) rotate(-2deg)`, padding: "14px 26px", background: C.panel, border: `5px solid ${C.blue}`, borderRadius: 14 }}>
          <Big size={64} color={C.blue}>NEW INTEREST?</Big>
        </div>
        <div style={{ opacity: Math.min(1, q2 * 1.5), transform: `scale(${q2}) rotate(2deg)`, padding: "14px 26px", background: C.amber, border: `5px solid ${C.ink}`, borderRadius: 14 }}>
          <Big size={64}>THE SAME CROWD?</Big>
        </div>
      </div>
      <Sfx at={atNew} src="pop" volume={0.4} />
      <Sfx at={atSame} src="pop" volume={0.4} />
    </AbsoluteFill>
  );
}

// ---------- how the map is built: CoinGecko's traders and holders for two tokens, three shared wallets, a tie; then the map
export function Built() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const atGecko = cue("built", /^CoinGecko/i, fps);
  const atTraders = cue("built", /^traders/i, fps);
  const atHolders = cue("built", /^holders/i, fps);
  const atCalls = cue("built", /^179/, fps);
  const atThree = cue("built", /^three$/i, fps);
  const atTie = cue("built", /^tie$/i, fps);
  const at39 = cue("built", /^3$/, fps, wordAt("built", /^tie$/i));
  const atThat = cue("built", /^That$/i, fps);
  const atGroups = cue("built", /^136$/, fps);
  const cardsIn = pop(frame, 4, fps, 14);
  const hi = interpolate(frame, [atThree, atThree + 10], [0, 1], { ...clampOpt, easing: out });
  const tie = pop(frame, atTie, fps, 11);
  const toMap = interpolate(frame, [atThat - 4, atThat + 12], [0, 1], { ...clampOpt, easing: inOut });
  const calls = Number(FIG.cg_calls.replace(/,/g, ""));
  const callsNow = Math.round(interpolate(frame, [atGecko, atCalls + 6], [0, calls], { ...clampOpt, easing: out }) / 100) * 100;
  const callsPop = pop(frame, atCalls, fps, 12);
  const shared = new Set([1, 3, 5]);
  const rows = [0, 1, 2, 3, 4, 5, 6];
  const CARD_TOP = 390;
  const ROW0 = CARD_TOP + 26 + 54 + 6 + 29 + 18;
  const rowY = (r: number) => ROW0 + r * 46 + 17;
  const card = (side: "left" | "right") => {
    const x = side === "left" ? 330 : 1110;
    const dx = (side === "left" ? -60 : 60) * (1 - cardsIn);
    return (
      <div style={{ position: "absolute", left: x + dx, top: CARD_TOP, width: 480, padding: "26px 30px", background: C.panel, border: `5px solid ${C.ink}`, borderRadius: 18, opacity: Math.min(1, cardsIn * 1.4) }}>
        <Big size={54}>{side === "left" ? "TOKEN A" : "TOKEN B"}</Big>
        <Label size={24} style={{ marginTop: 6, fontWeight: 400, color: "#383f69" }}>top traders and holders</Label>
        <div style={{ marginTop: 18, display: "grid", gap: 12 }}>
          {rows.map((r) => {
            const on = shared.has(r);
            const wid = 180 + hash(r + (side === "left" ? 0 : 9), 7) * 150;
            // the wallet rows arrive as the calls come back: traders first, then holders
            const at = (r < 4 ? atTraders : atHolders) + (r % 4) * 3 + (side === "left" ? 0 : 2);
            const k = interpolate(frame, [at, at + 7], [0, 1], { ...clampOpt, easing: out });
            return (
              <div key={r} style={{ display: "flex", alignItems: "center", gap: 16, opacity: 0.16 + 0.84 * k, transform: `translateX(${k > 0 ? (1 - k) * 24 : 0}px)` }}>
                <div style={{ width: 34, height: 34, borderRadius: 17, background: on ? mix(hi) : "#cdeaf7", border: `3px solid ${C.ink}`, transform: `scale(${on ? 1 + 0.18 * Math.sin(Math.PI * hi) : 1})` }} />
                <div style={{ width: wid, height: 14, borderRadius: 7, background: on && hi > 0.5 ? C.ink : "#a9c6d6" }} />
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  const chip = (label: string, at: number) => {
    const a = pop(frame, at, fps, 13);
    return (
      <div style={{ opacity: Math.min(1, a * 1.5), transform: `scale(${0.7 + 0.3 * a})`, padding: "8px 16px", borderRadius: 10, background: "#0b0e26", color: C.onCover, fontFamily: MONO, fontSize: 28 }}>
        {label}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ background: C.tint }}>
      <div style={{ position: "absolute", inset: 0, opacity: toMap }}>
        <MapForm mode="still" dim={0.55} />
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - toMap }}>
        {/* the calls: CoinGecko's on-chain API, the two endpoints, the running total */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 190, display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
          <div style={{ opacity: interpolate(frame, [atGecko - 4, atGecko + 6], [0, 1], clampOpt), padding: "10px 20px", borderRadius: 12, background: C.ink }}>
            <Big size={40} color={C.amber} style={{ letterSpacing: "0.04em" }}>COINGECKO API</Big>
          </div>
          {chip("/top_traders", atTraders)}
          {chip("/top_holders", atHolders)}
          <div style={{ marginLeft: 14, opacity: interpolate(frame, [atGecko, atGecko + 8], [0, 1], clampOpt), transform: `scale(${1 + 0.12 * callsPop * (1 - callsPop)})`, display: "flex", alignItems: "baseline", gap: 10 }}>
            <Big size={56}>{callsNow.toLocaleString("en-US")}</Big>
            <Label size={30}>calls</Label>
          </div>
        </div>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {[...shared].map((r, k) => {
            const p = interpolate(frame, [atThree + 6 + k * 4, atThree + 6 + k * 4 + 14], [0, 1], { ...clampOpt, easing: out });
            const y = rowY(r);
            const xa = 800;
            const xb = 1120;
            return <path key={r} d={`M ${xa} ${y} L ${xa + (xb - xa) * p} ${y}`} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="12 9" opacity={p > 0 ? 1 : 0} />;
          })}
        </svg>
        {card("left")}
        {card("right")}
        <div style={{ position: "absolute", left: 960, top: rowY(3), transform: `translate(-50%, -50%) scale(${tie}) rotate(-4deg)`, padding: "8px 22px", background: C.foil, border: `5px solid ${C.ink}`, borderRadius: 12 }}>
          <Big size={60} color="#ffffff">TIED</Big>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", gap: 60 }}>
        {[
          { at: atThat + 8, big: FIG.dataset_tokens, small: "tokens" },
          { at: at39, big: millions(FIG.links), small: "ties" },
          { at: atGroups, big: FIG.cores, small: "groups" },
        ].map((k, i) => {
          const a = pop(frame, k.at, fps, 12);
          return (
            <div key={i} style={{ opacity: Math.min(1, a * 1.4), transform: `scale(${a}) rotate(${i === 1 ? 2 : -2}deg)`, padding: "26px 40px", background: i === 1 ? C.amber : C.panel, border: `5px solid ${C.ink}`, borderRadius: 18, textAlign: "center" }}>
              <Big size={130}>{k.big}</Big>
              <Label size={40} style={{ marginTop: 8 }}>{k.small}</Label>
            </div>
          );
        })}
      </div>
      <Sfx at={atTraders} src="key1" volume={0.25} />
      <Sfx at={atHolders} src="key2" volume={0.25} />
      <Sfx at={atThree} src="chime" volume={0.22} />
      <Sfx at={atTie} src="pop" volume={0.45} />
      <Sfx at={at39} src="pop" volume={0.45} />
      <Sfx at={atGroups} src="pop" volume={0.45} />
    </AbsoluteFill>
  );
}
function mix(k: number) {
  // the light tint to amber, as the shared wallets light up
  const a = [205, 234, 247];
  const b = [255, 211, 26];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;
}

// ---------- the regulars on chain: launches read from Solana, one wallet in 277 of them (at775, atNine, at67: names kept from v3)
export function Chain() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at775 = cue("chain", /^2$/, fps); // "2,356" (whisper writes "2" ",356")
  const atNine = cue("chain", /^43/, fps);
  const at67 = cue("chain", /^277/, fps);
  const rows = HELI.rows.slice(0, 9);
  const L = 520;
  const R = 1820;
  const top = 250;
  const gap = 86;
  const usdR = (u: number) => 2.5 + Math.min(1, Math.max(0, (Math.log10(Math.max(u, 0.0005)) + 3.3) / 6)) * 10;
  const head = pop(frame, at775 - 2, fps, 12);
  const marks: { x: number; y: number }[] = [];
  const drawn = rows.map((row, i) => {
    const start = atNine - 8 + i * 5;
    const sweep = interpolate(frame, [start, start + 16], [0, 60], clampOpt);
    const y = top + i * gap;
    let mark: { x: number; y: number } | null = null;
    const dots = row.buys.map(([sec, usd, kind], j) => {
      const x = L + ((R - L) * Math.min(60, Math.max(0, sec) + hash(j, i) * 0.8)) / 60;
      if (kind === 2 && !mark) mark = { x, y };
      if (sec > sweep) return null;
      const r = usdR(usd);
      if (kind === 0) return <circle key={j} cx={x} cy={y} r={Math.max(1.6, r - 1)} fill="none" stroke={C.onCover2} strokeWidth={1.6} opacity={0.7} />;
      if (kind === 2) return null;
      return <circle key={j} cx={x} cy={y} r={r} fill={C.amber} opacity={0.95} />;
    });
    if (mark) marks.push(mark);
    const rowIn = interpolate(frame, [start - 4, start + 4], [0, 1], clampOpt);
    return { i, y, dots, rowIn, mark: mark as { x: number; y: number } | null, start };
  });
  const line = interpolate(frame, [at67, at67 + 22], [0, 1], { ...clampOpt, easing: inOut });
  const path = marks.map((m, k) => `${k ? "L" : "M"} ${m.x} ${m.y}`).join(" ");
  const big = pop(frame, at67 + 4, fps, 12);
  return (
    <AbsoluteFill style={{ background: C.cover }}>
      <div style={{ position: "absolute", left: 90, top: 70, opacity: Math.min(1, head * 1.4), transform: `translateY(${20 * (1 - head)}px)` }}>
        <Big size={140} color={C.onCover}>{FIG.launch_tokens_read}</Big>
        <Label size={36} color={C.onCover2} style={{ marginTop: 8, maxWidth: 380 }}>launches read from the Solana chain</Label>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {drawn.map((d) => (
          <g key={d.i} opacity={d.rowIn}>
            <line x1={L} x2={R} y1={d.y} y2={d.y} stroke={C.onCover2} strokeWidth={1.2} opacity={0.35} />
            {d.dots}
          </g>
        ))}
        {line > 0 && <path d={path} fill="none" stroke="#ffffff" strokeWidth={4} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - line} />}
        {drawn.map((d) =>
          d.mark && frame >= d.start + 8 ? (
            <circle key={`m${d.i}`} cx={d.mark.x} cy={d.mark.y} r={11 + 3 * line} fill={C.amber} stroke="#ffffff" strokeWidth={4} />
          ) : null,
        )}
      </svg>
      <div style={{ position: "absolute", left: 90, top: 560, opacity: Math.min(1, big * 1.4), transform: `scale(${0.9 + 0.1 * big})`, transformOrigin: "left top" }}>
        <Big size={130} color={C.amber}>{FIG.regular_top_launches}</Big>
        <Label size={34} color={C.onCover} style={{ marginTop: 8, maxWidth: 400 }}>launches with one wallet among the first buyers</Label>
        <Label size={30} color={C.onCover2} style={{ marginTop: 18, fontWeight: 400 }}>median buy {FIG.regular_top_median_buy}</Label>
      </div>
      <Sfx at={at775} src="pop" volume={0.4} />
      <Sfx at={at67 + 4} src="chime" volume={0.26} />
    </AbsoluteFill>
  );
}

// ---------- the one-command check
const VERIFY_LINE = "verify: facts 0, data files 0, launch rows 0, page numbers 0, rendered pages 0, share images 0, drafts 0, random list 0, profiles 0, names 0 failing -> ";
export function Verify() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cmd = "$ npm run verify";
  const typed = Math.round(interpolate(frame, [8, 8 + 0.8 * fps], [0, cmd.length], clampOpt));
  const outAt = Math.round(8 + 1.4 * fps);
  const shownOut = frame >= outAt;
  const pass = pop(frame, outAt + 6, fps, 11);
  const second = interpolate(frame, [cue("verify", /^README/i, fps) - 6, cue("verify", /^README/i, fps) + 6], [0, 1], clampOpt);
  return (
    <AbsoluteFill style={{ background: C.cover, alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 1500, borderRadius: 20, border: `5px solid ${C.onCover2}`, background: "#0b0e26", overflow: "hidden" }}>
        <div style={{ display: "flex", gap: 12, padding: "16px 22px", background: "#1b2050" }}>
          {[C.foil, C.amber, C.onCover2].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
        </div>
        <div style={{ padding: "34px 44px 44px", fontFamily: MONO, fontSize: 34, lineHeight: 1.55, color: C.onCover }}>
          <div>{cmd.slice(0, typed)}<span style={{ opacity: frame % 30 < 15 && !shownOut ? 1 : 0 }}>▍</span></div>
          {shownOut && (
            <div style={{ marginTop: 18, color: C.onCover2, fontSize: 30 }}>
              {VERIFY_LINE}
              <span style={{ display: "inline-block", transform: `scale(${0.6 + 0.4 * pass})`, color: C.cover, background: C.amber, padding: "0 12px", borderRadius: 6, fontWeight: 700 }}>PASS</span>
              {" (details in research/numbers-audit.md)"}
            </div>
          )}
          <div style={{ marginTop: 26, opacity: second, color: C.onCover2, fontSize: 30 }}># every README step, from a clean clone: passed</div>
        </div>
      </div>
      <Sfx at={outAt + 6} src="chime" volume={0.26} />
    </AbsoluteFill>
  );
}

// ---------- outro, with the tagline
export function Outro2() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(frame, 2, fps, 12);
  const b = interpolate(frame, [12, 24], [0, 1], { ...clampOpt, easing: out });
  const c = interpolate(frame, [22, 34], [0, 1], { ...clampOpt, easing: out });
  return (
    <AbsoluteFill style={{ background: C.cover, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 40, transform: `scale(${0.8 + 0.2 * a})`, opacity: Math.min(1, a * 1.4) }}>
        <Logo size={190} />
        <Big size={160} color={C.onCover} style={{ letterSpacing: "0.03em" }}>CUTOUTS</Big>
      </div>
      <Big size={64} color={C.amber} style={{ marginTop: 26, opacity: b }}>SAME WALLETS. DIFFERENT TOKENS.</Big>
      <div style={{ marginTop: 48, padding: "16px 34px", background: C.amber, border: `5px solid ${C.ink}`, borderRadius: 12, transform: `rotate(-2deg) scale(${0.9 + 0.1 * b})`, opacity: b }}>
        <Big size={64}>cutouts-henna.vercel.app</Big>
      </div>
      <Label size={38} color={C.onCover} style={{ marginTop: 50, opacity: c }}>Data provided by CoinGecko</Label>
      <Label size={28} color={C.onCover2} style={{ marginTop: 12, opacity: c, fontWeight: 400 }}>Past patterns, not a prediction or a recommendation.</Label>
      <Sfx at={2} src="pop" volume={0.5} />
    </AbsoluteFill>
  );
}


/** Over the live result: the time since Check was clicked, from the take's own log, ticking until the result is on
 *  screen and then held (the read was live: the local server logged it, see BUILDLOG). */
export function LiveClock({ from, rate }: { from: number; rate: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const marks = TAKES.live.marks;
  const t = Math.round(from * fps) / fps + (frame / fps) * rate;
  const done = t >= marks.result;
  const secs = Math.max(0, Math.min(t, marks.result) - marks.check);
  const a = pop(frame, 2, fps, 13);
  const d = pop(frame, Math.round(((marks.result - from) / rate) * fps), fps, 11);
  return (
    <div style={{ position: "absolute", right: 56, top: 26, transform: `rotate(2deg) scale(${(0.8 + 0.2 * a) * (1 + 0.08 * d * (1 - d))})`, opacity: Math.min(1, a * 1.5), display: "flex", alignItems: "center", gap: 14, padding: "12px 22px", borderRadius: 14, background: done ? C.amber : C.panel, border: `5px solid ${C.ink}` }}>
      <div style={{ width: 16, height: 16, borderRadius: 8, background: done ? C.ink : C.foil, opacity: done || frame % 20 < 12 ? 1 : 0.25 }} />
      <Label size={30}>{done ? "Read live from Solana" : "Reading live from Solana"}</Label>
      <Big size={44} style={{ fontVariantNumeric: "tabular-nums", minWidth: 96, textAlign: "right" }}>{secs.toFixed(1)} s</Big>
    </div>
  );
}
