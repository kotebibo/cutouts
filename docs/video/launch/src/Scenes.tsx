// The video's own screens (motion graphics): every number is read from the site's data (src/data.ts) and lands on the
// word of the voiceover that says it (word timings from scripts/words.py). On-screen text is kept to a few words.
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./theme";
import { FANS, FIG, num, wordAt, type Bubbles } from "./data";
import { LEAD } from "./timeline.js";
import { Logo } from "./Logo";
import type { CSSProperties, ReactNode } from "react";

const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = Easing.out(Easing.cubic);

/** Frame (in the scene) where the voiceover line's first word matching `re` starts. */
function cue(line: string, re: RegExp, fps: number) {
  return Math.round((LEAD + wordAt(line, re)) * fps);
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

/** A funding fan from the site's layout (web/public/data/bubbles): buyers, funders, the creator and their lines. */
function Fan({
  data, area, appear, line, hubShow, dim, lineColor,
}: {
  data: Bubbles; area: { x: number; y: number; w: number; h: number };
  appear: (i: number) => number; line: (li: number, hub: number) => number; hubShow: (i: number) => number;
  dim: (i: number) => number; lineColor: (hub: number) => string;
}) {
  // the dots' own box (the site's layout leaves margins), fitted and centred in the area
  const pad = 14;
  const x0 = Math.min(...data.nodes.map((n) => n.x - n.r)) - pad;
  const x1 = Math.max(...data.nodes.map((n) => n.x + n.r)) + pad;
  const y0 = Math.min(...data.nodes.map((n) => n.y - n.r)) - pad;
  const y1 = Math.max(...data.nodes.map((n) => n.y + n.r)) + pad;
  const k = Math.min(area.w / (x1 - x0), area.h / (y1 - y0));
  const w = (x1 - x0) * k;
  const h = (y1 - y0) * k;
  return (
    <svg width={w} height={h} viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} style={{ position: "absolute", left: area.x + (area.w - w) / 2, top: area.y + (area.h - h) / 2, overflow: "visible" }}>
      {data.links.map(([b, h], li) => {
        const p = line(li, h);
        if (p <= 0) return null;
        const A = data.nodes[h];
        const B = data.nodes[b];
        return (
          <line key={li} x1={A.x} y1={A.y} x2={A.x + (B.x - A.x) * p} y2={A.y + (B.y - A.y) * p} stroke={lineColor(h)} strokeWidth={1.3} strokeOpacity={0.55} />
        );
      })}
      {data.nodes.map((n, i) => {
        if (n.k !== "b") return null;
        const a = appear(i);
        if (a <= 0) return null;
        const r = Math.max(2.2, n.r) * a;
        return n.reg ? (
          <circle key={i} cx={n.x} cy={n.y} r={r} fill={C.amber} stroke={C.ink} strokeWidth={1.2} opacity={dim(i)} />
        ) : (
          <circle key={i} cx={n.x} cy={n.y} r={Math.max(1.6, r - 0.6)} fill="none" stroke={C.blue} strokeWidth={1.4} opacity={dim(i)} />
        );
      })}
      {data.nodes.map((n, i) => {
        if (n.k === "b") return null;
        const a = hubShow(i);
        if (a <= 0) return null;
        const creator = n.k === "c";
        return (
          <g key={i} transform={`translate(${n.x} ${n.y}) scale(${a})`}>
            <circle r={n.r} fill={creator ? C.ink : C.panel} stroke={C.ink} strokeWidth={3} />
            {creator && <circle r={Math.max(3, n.r - 6)} fill="none" stroke={C.panel} strokeWidth={2} />}
          </g>
        );
      })}
    </svg>
  );
}

function Big({ children, size, color = C.ink, style }: { children: ReactNode; size: number; color?: string; style?: CSSProperties }) {
  return <div style={{ fontFamily: FONT.display, fontWeight: 900, fontSize: size, lineHeight: 0.9, color, letterSpacing: "0.01em", ...style }}>{children}</div>;
}
function Label({ children, size = 40, color = C.ink, style }: { children: ReactNode; size?: number; color?: string; style?: CSSProperties }) {
  return <div style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: size, lineHeight: 1.2, color, ...style }}>{children}</div>;
}

// ---------- Port's fan builds: 369 buyers, then the one wallet that funded 292 of them (the "fan" scene and the X clip)
export function Hook({ square = false, line: voLine = "fan" }: { square?: boolean; line?: string }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const data = FANS.port;
  const hub = data.nodes.reduce((best, n, i) => (n.k === "f" && (n.n ?? 0) > (data.nodes[best]?.n ?? -1) ? i : best), -1);
  const funded = new Set(data.links.filter((l) => l[1] === hub).map((l) => l[0]));
  const hx = data.nodes[hub].x;
  const hy = data.nodes[hub].y;
  const buyers = data.nodes.map((n, i) => ({ i, n })).filter((o) => o.n.k === "b");
  const order = new Map(buyers.sort((a, b) => Math.hypot(a.n.x - hx, a.n.y - hy) - Math.hypot(b.n.x - hx, b.n.y - hy)).map((o, r) => [o.i, r]));
  const reveal = cue(voLine, /^292/, fps);
  const popStart = 4;
  const popSpan = 1.6 * fps;
  const appear = (i: number) => pop(frame, popStart + ((order.get(i) ?? 0) / buyers.length) * popSpan, fps, 12);
  const linkOrder = new Map([...funded].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0)).map((b, r) => [b, r]));
  const line = (li: number, h: number) => {
    if (h !== hub) return 0;
    const r = linkOrder.get(data.links[li][0]) ?? 0;
    const at = reveal + 2 + (r / Math.max(1, funded.size)) * 0.9 * fps;
    return interpolate(frame, [at, at + 0.3 * fps], [0, 1], { ...clampOpt, easing: out });
  };
  const hubShow = (i: number) => (i === hub ? pop(frame, reveal - 1, fps, 11) : 0);
  const dimmed = interpolate(frame, [reveal, reveal + 0.5 * fps], [1, 0.22], clampOpt);
  const dim = (i: number) => (funded.has(i) ? 1 : dimmed);
  const count = Math.round(interpolate(frame, [LEAD * fps, LEAD * fps + 1.4 * fps], [0, FIG.port.buyers], { ...clampOpt, easing: out }));
  const swap = interpolate(frame, [reveal - 3, reveal + 6], [0, 1], { ...clampOpt, easing: out });
  const fanArea = square ? { x: 60, y: 270, w: 960, h: 760 } : { x: 860, y: 70, w: 1000, h: 940 };
  const numX = square ? 80 : 140;
  const numY = square ? 56 : 330;
  const numSize = square ? 170 : 300;
  return (
    <AbsoluteFill style={{ background: C.tint }}>
      <Fan data={data} area={fanArea} appear={appear} line={line} hubShow={hubShow} dim={dim} lineColor={() => C.ink} />
      <div style={{ position: "absolute", left: numX, top: numY }}>
        <div style={{ position: "relative", height: numSize * 0.95, width: square ? 900 : 700 }}>
          <Big size={numSize} style={{ position: "absolute", opacity: 1 - swap, transform: `translateY(${-40 * swap}px)` }}>{num(count)}</Big>
          <Big size={numSize} style={{ position: "absolute", opacity: swap, transform: `translateY(${40 * (1 - swap)}px)` }}>{num(FIG.port.top_funder_buyers)}</Big>
        </div>
        <div style={{ position: "relative", height: 60, marginTop: square ? 6 : 18 }}>
          <Label size={square ? 34 : 44} style={{ position: "absolute", whiteSpace: "nowrap", opacity: (1 - swap) * interpolate(frame, [6, 16], [0, 1], clampOpt) }}>
            bought in the first minute
          </Label>
          <Label size={square ? 34 : 44} style={{ position: "absolute", whiteSpace: "nowrap", opacity: swap }}>
            got their first SOL from one wallet
          </Label>
        </div>
      </div>
      <Sfx at={reveal - Math.round(1.4 * fps)} src="riser" volume={0.28} />
      <Sfx at={reveal} src="chime" volume={0.32} />
      <Sfx at={reveal - 1} src="pop" volume={0.45} />
    </AbsoluteFill>
  );
}

// ---------- 2. Title: the mark and the name, stamped
export function Title() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(frame, 2, fps, 11);
  return (
    <AbsoluteFill style={{ background: C.cover, alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${1.5 - 0.5 * s}) rotate(${-7 * (1 - s)}deg)`, opacity: Math.min(1, s * 1.5), display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <Logo size={300} />
        <Big size={230} color={C.onCover} style={{ letterSpacing: "0.03em" }}>CUTOUTS</Big>
      </div>
      <Sfx at={3} src="pop" volume={0.55} />
    </AbsoluteFill>
  );
}

// ---------- 7. Compare: MarsCoin's creator fan, then Goku's crowd of separate funders
export function Compare() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mars = FANS.mars;
  const goku = FANS.goku;
  const creator = mars.nodes.findIndex((n) => n.k === "c");
  const at64 = cue("compare", /^64/, fps);
  const atGoku = cue("compare", /^Goku/i, fps);
  const appearM = (i: number) => pop(frame, 4 + (i / mars.nodes.length) * 0.9 * fps, fps, 12);
  const lineM = (li: number, h: number) => {
    const start = h === creator ? at64 : at64 + 0.4 * fps;
    return interpolate(frame, [start + (li / mars.links.length) * 0.6 * fps, start + (li / mars.links.length) * 0.6 * fps + 0.3 * fps], [0, 1], { ...clampOpt, easing: out });
  };
  const hubM = (i: number) => pop(frame, i === creator ? at64 - 2 : at64 + 0.4 * fps, fps, 11);
  const appearG = (i: number) => pop(frame, atGoku + (i / goku.nodes.length) * 1.1 * fps, fps, 12);
  const lineG = (li: number) => interpolate(frame, [atGoku + 1.2 * fps + li * 2, atGoku + 1.5 * fps + li * 2], [0, 1], clampOpt);
  const hubG = () => pop(frame, atGoku + 1.1 * fps, fps, 11);
  const right = interpolate(frame, [atGoku - 4, atGoku + 8], [0, 1], { ...clampOpt, easing: out });
  const countG = Math.round(interpolate(frame, [atGoku, atGoku + 1.2 * fps], [0, FIG.goku.distinct_funders], { ...clampOpt, easing: out }));
  const head = (o: number) => ({ opacity: o, transform: `translateY(${24 * (1 - o)}px)` });
  const leftIn = interpolate(frame, [2, 12], [0, 1], clampOpt);
  const m64 = interpolate(frame, [at64 - 3, at64 + 6], [0, 1], { ...clampOpt, easing: out });
  return (
    <AbsoluteFill style={{ background: C.tint }}>
      <div style={{ position: "absolute", left: 100, top: 80, ...head(leftIn) }}>
        <Label size={46} style={{ letterSpacing: "0.02em" }}>MarsCoin</Label>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 8, opacity: m64 }}>
          <Big size={170}>{FIG.mars.creator_any}</Big>
          <Big size={80} color={C.ink} style={{ opacity: 0.6 }}>of {FIG.mars.buyers}</Big>
        </div>
        <Label size={36} style={{ opacity: m64, marginTop: 10 }}>sent SOL by the creator</Label>
      </div>
      <Fan data={mars} area={{ x: 80, y: 400, w: 840, h: 620 }} appear={appearM} line={lineM} hubShow={hubM} dim={() => 1} lineColor={(h) => (h === creator ? C.ink : "#7d97ab")} />
      <div style={{ position: "absolute", left: 1000, top: 80, ...head(right) }}>
        <Label size={46} style={{ letterSpacing: "0.02em" }}>Goku</Label>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 8 }}>
          <Big size={170}>{num(countG)}</Big>
          <Big size={80} style={{ opacity: 0.6 }}>funders</Big>
        </div>
        <Label size={36} style={{ marginTop: 10 }}>for {num(FIG.goku.buyers)} buyers</Label>
      </div>
      <div style={{ opacity: right }}>
        <Fan data={goku} area={{ x: 1000, y: 400, w: 840, h: 620 }} appear={appearG} line={lineG} hubShow={hubG} dim={() => 1} lineColor={() => "#7d97ab"} />
      </div>
      <div style={{ position: "absolute", left: 958, top: 90, width: 4, height: 900, background: C.ink, opacity: 0.12 * right }} />
      <Sfx at={at64} src="chime" volume={0.26} />
      <Sfx at={atGoku - 2} src="pop" volume={0.4} />
    </AbsoluteFill>
  );
}

// ---------- 9. Outro
export function Outro() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = pop(frame, 2, fps, 12);
  const b = interpolate(frame, [10, 22], [0, 1], { ...clampOpt, easing: out });
  const c = interpolate(frame, [20, 32], [0, 1], { ...clampOpt, easing: out });
  return (
    <AbsoluteFill style={{ background: C.cover, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 40, transform: `scale(${0.8 + 0.2 * a})`, opacity: Math.min(1, a * 1.4) }}>
        <Logo size={200} />
        <Big size={170} color={C.onCover} style={{ letterSpacing: "0.03em" }}>CUTOUTS</Big>
      </div>
      <div style={{ marginTop: 56, padding: "18px 36px", background: C.amber, border: `5px solid ${C.ink}`, borderRadius: 12, transform: `rotate(-2deg) scale(${0.9 + 0.1 * b})`, opacity: b }}>
        <Big size={70}>cutouts-henna.vercel.app</Big>
      </div>
      <Label size={40} color={C.onCover} style={{ marginTop: 60, opacity: c }}>Data provided by CoinGecko</Label>
      <Label size={28} color={C.onCover2} style={{ marginTop: 14, opacity: c, fontWeight: 400 }}>Past patterns, not a prediction or a recommendation.</Label>
      <Sfx at={2} src="pop" volume={0.5} />
    </AbsoluteFill>
  );
}
