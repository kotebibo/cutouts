// Burned-in subtitles with kinetic type (owner's feedback, 15 Dec: the video lacked subtitles; their colours should
// follow the background). Each voiceover line as written, cut into short phrases (src/phrases.js); the words still to
// come show faintly, each word pops up to full strength as it is said, the word being said takes the accent colour,
// and numbers are set in the display face, larger, in the accent colour. Three styles, chosen per scene from the background behind the subtitles (measured on the
// rendered video, 15 Dec): light type on the navy scenes, navy type on a white card on the light scenes, and a solid
// navy plate on the screen recordings, whose cyan page, white cards and navy map change under the subtitles.
import { useMemo } from "react";
import { interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT } from "./theme";
import { VO, WORDS } from "./data";
import { LEAD } from "./timeline.js";
import { MAX_CHARS, TIMING, linePhrases } from "./phrases.js";

export type CapStyle = { text: string; accent: string; plate: string; border: string };
export const CAP: Record<"dark" | "light" | "plate", CapStyle> = {
  // navy scenes: white type, amber accents, a faint darker plate to keep the map's dots off the letters
  dark: { text: "#ffffff", accent: C.amber, plate: "rgba(11,14,38,0.62)", border: "rgba(11,14,38,0)" },
  // light scenes: navy type on a white card with the site's navy edge, accents in the confirmed groups' pink
  light: { text: C.ink, accent: C.foil, plate: "#ffffff", border: C.ink },
  // screen recordings: a solid navy plate, white type, amber accents
  plate: { text: "#ffffff", accent: C.amber, plate: C.ink, border: C.ink },
};

/** A style moving from a to b as k goes from 0 to 1 (the "built" scene turns from its light cards to the dark map). */
export function mixStyle(a: CapStyle, b: CapStyle, k: number): CapStyle {
  const m = (x: string, y: string) => interpolateColors(k, [0, 1], [x, y]);
  return { text: m(a.text, b.text), accent: m(a.accent, b.accent), plate: m(a.plate, b.plate), border: m(a.border, b.border) };
}

const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const { early: EARLY, hold: HOLD, gap: GAP } = TIMING; // src/phrases.js: when phrases show
const OUT = 0.2; // a leaving phrase's fade
const GHOST = 0.3; // the opacity of a word still to come

/** The subtitles of one voiceover line, inside its scene (frame 0 = the scene's start; the voice starts at LEAD). */
export function Captions({ line, style, square = false }: { line: string; style: CapStyle | ((frame: number) => CapStyle); square?: boolean }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ps = useMemo(() => linePhrases(VO, WORDS, line, square ? MAX_CHARS.square : MAX_CHARS.wide), [line, square]);
  const t = frame / fps - LEAD; // seconds into the line
  let i = -1;
  for (let k = 0; k < ps.length; k++) if (t >= ps[k].start - EARLY) i = k;
  if (i < 0) return null;
  const p = ps[i];
  const next = ps[i + 1];
  const leave = !next ? p.end + HOLD : next.start - p.end > GAP ? p.end + HOLD : Infinity;
  if (t >= leave + OUT) return null;
  const prev = ps[i - 1];
  // a phrase after a pause (or the line's first) rises in with its plate; one that follows straight on swaps in place
  const fresh = !prev || p.start - prev.end > GAP;
  const inAt = Math.round((LEAD + p.start - EARLY) * fps);
  const rise = fresh ? spring({ frame: frame - inAt, fps, config: { damping: 200 }, durationInFrames: 9 }) : 1;
  const fade = Number.isFinite(leave) ? interpolate(t, [leave, leave + OUT], [1, 0], clampOpt) : 1;
  const s = typeof style === "function" ? style(frame) : style;
  const size = 44;
  const big = 58;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: square ? 44 : 36, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "baseline",
          columnGap: "0.27em",
          fontSize: size,
          whiteSpace: "nowrap",
          boxSizing: "content-box",
          height: 62,
          padding: "10px 26px 8px",
          borderRadius: 16,
          background: s.plate,
          border: `4px solid ${s.border}`,
          opacity: rise * fade,
          transform: `translateY(${(1 - rise) * 18}px) scale(${0.97 + 0.03 * rise})`,
        }}
      >
        {p.words.map((w: { text: string; start: number; end: number }, k: number) => {
          const at = Math.round((LEAD + w.start - EARLY) * fps);
          const num = /\d/.test(w.text);
          // 0 until the word is said, then springs to 1 (numbers with more bounce)
          const a = spring({ frame: frame - at, fps, config: num ? { damping: 9, stiffness: 210, mass: 0.7 } : { damping: 13, stiffness: 230, mass: 0.6 }, durationInFrames: 14 });
          const shown = Math.min(1, Math.max(0, a));
          const until = p.words[k + 1]?.start ?? w.end + 0.25;
          const saying = t >= w.start - EARLY && t < until - EARLY;
          // the word being said: accent colour and a small lift, eased in and out over a few frames
          const lit = t < w.start - EARLY ? 0 : saying ? Math.min(1, (t - (w.start - EARLY)) / 0.08) : Math.max(0, 1 - (t - (until - EARLY)) / 0.12);
          return (
            <span
              key={k}
              style={{
                display: "inline-block",
                fontFamily: num ? FONT.display : FONT.body,
                fontWeight: num ? 800 : 700,
                fontSize: num ? big : size,
                lineHeight: 1,
                letterSpacing: num ? "0.01em" : "0",
                color: num && shown > 0 ? interpolateColors(shown, [0, 1], [s.text, s.accent]) : interpolateColors(lit, [0, 1], [s.text, s.accent]),
                // a word still to come shows faintly (read ahead), then pops up to full strength as it is said
                opacity: GHOST + (1 - GHOST) * shown,
                transform: `translateY(${(1 - shown) * 6 - 3 * lit}px) scale(${(num ? 0.84 : 0.92) + (num ? 0.16 : 0.08) * a + 0.05 * lit})`,
                transformOrigin: "50% 80%",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
}
