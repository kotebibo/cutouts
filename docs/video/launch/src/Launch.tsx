// The launch video: the scenes of src/timeline.js in order, each with its voiceover line, a short entrance and a
// whoosh on the cut. Also the two square clips for X: the map forming, and Port's funding fan.
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { ReactNode } from "react";
import "./fonts";
import { C } from "./theme";
import { TAKES, VO, wordAt } from "./data";
import { LEAD, place, scenes } from "./timeline.js";
import { Screen, type ScreenScene } from "./Screen";
import { Compare, Hook } from "./Scenes";
import { Built, Chain, LiveClock, MapForm, Outro2, Problem, Title2, Verify } from "./Scenes2";
import { CAP, Captions, mixStyle, type CapStyle } from "./Captions";

export const PLACED = place(scenes(TAKES), VO);
export const TOTAL = PLACED.reduce((s, p) => s + p.frames, 0);

const GFX: Record<string, () => JSX.Element> = {
  hook: () => <MapForm />,
  title: () => <Title2 />,
  problem: () => <Problem />,
  built: () => <Built />,
  chain: () => <Chain />,
  fan: () => <Hook line="fan" />,
  compare: () => <Compare />,
  verify: () => <Verify />,
  outro: () => <Outro2 />,
};

// The subtitles' style per scene, from the background behind them (src/Captions.tsx); screen recordings take the plate.
// "built" turns from its light cards to the dark map on "That" (Scenes2.tsx Built: toMap).
const BUILT_DARK = Math.round((LEAD + wordAt("built", /^That$/i)) * 30);
const CAPTION_STYLE: Record<string, CapStyle | ((frame: number) => CapStyle)> = {
  hook: CAP.dark,
  title: CAP.dark,
  problem: CAP.light,
  built: (f) => mixStyle(CAP.light, CAP.dark, interpolate(f, [BUILT_DARK - 4, BUILT_DARK + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })),
  chain: CAP.dark,
  fan: CAP.light,
  compare: CAP.light,
  verify: CAP.dark,
  outro: CAP.dark,
};

function Enter({ children, first }: { children: ReactNode; first: boolean }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (first) return <>{children}</>;
  const k = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 12 });
  return (
    <AbsoluteFill style={{ opacity: interpolate(k, [0, 0.6], [0, 1], { extrapolateRight: "clamp" }), transform: `scale(${0.955 + 0.045 * k}) translateY(${36 * (1 - k)}px)` }}>
      {children}
    </AbsoluteFill>
  );
}

export function Launch() {
  return (
    <AbsoluteFill style={{ background: C.cover }}>
      {PLACED.map((p, i) => (
        <Sequence key={p.id} from={p.start} durationInFrames={p.frames} name={p.id}>
          <Enter first={i === 0}>
            {p.kind === "screen" ? <Screen scene={p as unknown as ScreenScene} /> : GFX[p.id]()}
            {p.id === "liveResult" && <LiveClock from={(p as unknown as ScreenScene).from} rate={(p as unknown as ScreenScene).rate} />}
          </Enter>
          <Captions line={p.id} style={CAPTION_STYLE[p.id] ?? CAP.plate} />
          <Sequence from={Math.round(LEAD * 30)}>
            <Audio src={staticFile(VO.lines[p.id].file)} volume={1} />
          </Sequence>
        </Sequence>
      ))}
      {PLACED.slice(1).map((p) => (
        <Sequence key={`w${p.id}`} from={p.start - 8} durationInFrames={20}>
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}

/** X clip 1: Port's funding fan, square, with its own line. */
export const FAN_FRAMES = Math.round((LEAD + VO.lines.fanclip.seconds + 2.2) * 30);
export function FanClip() {
  return (
    <AbsoluteFill style={{ background: C.tint }}>
      <Hook square line="fanclip" />
      <Captions square line="fanclip" style={CAP.light} />
      <Sequence from={Math.round(LEAD * 30)}>
        <Audio src={staticFile(VO.lines.fanclip.file)} />
      </Sequence>
    </AbsoluteFill>
  );
}

/** X clip 2: the map forming, square, with the opening line. */
export const MAP_FRAMES = Math.round((LEAD + VO.lines.hook.seconds + 3.2) * 30);
export function MapClip() {
  return (
    <AbsoluteFill style={{ background: C.cover }}>
      <MapForm square />
      <Captions square line="hook" style={CAP.dark} />
      <Sequence from={Math.round(LEAD * 30)}>
        <Audio src={staticFile(VO.lines.hook.file)} />
      </Sequence>
    </AbsoluteFill>
  );
}
