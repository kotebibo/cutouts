// The launch video's running order, shared by the video (src/Launch.tsx) and the render script (scripts/render.mjs,
// which writes the subtitle file from it). Plain JavaScript taking its data as arguments, so both can load it.
//
// Every scene lasts its voiceover line plus a lead-in and a tail. A screen scene plays one stretch of a recorded take
// (from, to: seconds in the take) at whatever speed fills the scene exactly (at most maxRate; slower when the line is
// long), so the footage never runs out and the voice is never cut. Its camera keys say how close to be (z, 1 = the
// whole page) and where to look (f: the cursor, or a point in the page's 1280x720 CSS pixels; dx, dy shift it) at a
// moment of the take; between keys the camera eases.

export const FPS = 30;
export const LEAD = 0.3; // the voice starts this long into its scene

/** @param {Record<string, {duration: number, marks: Record<string, number>}>} takes */
export function scenes(takes) {
  const m = (take, k) => {
    const v = takes[take]?.marks?.[k];
    if (typeof v !== "number") throw new Error(`take ${take} has no mark ${k}`);
    return v;
  };
  const end = (take) => takes[take].duration;
  return [
    // the map first (owner, 15 Dec): the map forming, the tagline, the problem, how the map is built
    { kind: "gfx", id: "hook", tail: 1.4 },
    { kind: "gfx", id: "title", tail: 0.9 },
    { kind: "gfx", id: "problem", tail: 0.9 },
    { kind: "gfx", id: "built", tail: 1.3 },
    {
      kind: "screen", id: "map", take: "map", from: 0.6, to: end("map"), tail: 0.6, maxRate: 1.8,
      cam: [
        { t: 0.6, z: 1, f: [640, 360] },
        { t: m("map", "toPlay") + 0.5, z: 1, f: [640, 360] },
        { t: m("map", "play"), z: 1.55, f: "cursor", dy: -60 },
        { t: m("map", "play") + 1.1, z: 1, f: [640, 360] },
        { t: m("map", "toChip"), z: 1, f: [640, 360] },
        { t: m("map", "chip"), z: 1.5, f: "cursor" },
        { t: m("map", "chip") + 0.5, z: 1.15, f: [700, 360] },
        { t: end("map"), z: 1.15, f: [700, 360] },
      ],
    },
    {
      kind: "screen", id: "group", take: "group", from: 0.6, to: end("group"), tail: 0.5, maxRate: 1.7,
      cam: [
        { t: 0.6, z: 1, f: [640, 360] },
        { t: m("group", "figures") + 0.4, z: 1.3, f: "cursor" },
        { t: m("group", "toFold"), z: 1.3, f: "cursor" },
        { t: m("group", "open"), z: 1.6, f: "cursor" },
        { t: m("group", "read") + 0.4, z: 1.35, f: "cursor", dy: 90 },
        { t: end("group"), z: 1.35, f: "cursor", dy: 90 },
      ],
    },
    { kind: "gfx", id: "chain", tail: 1.2 },
    // the token check, then who funded the buyers
    {
      kind: "screen", id: "home", take: "home", from: 0.9, to: end("home"), tail: 0.5, maxRate: 1.8,
      cam: [
        { t: 0.9, z: 1, f: [640, 380] },
        { t: m("home", "toInput") + 0.4, z: 1, f: [640, 380] },
        { t: m("home", "typing"), z: 1.9, f: "cursor", dx: 170, dy: 70 },
        { t: m("home", "typed"), z: 1.9, f: "cursor", dx: 170, dy: 70 },
        { t: m("home", "check"), z: 1.9, f: "cursor", dx: -40, dy: 70 },
        { t: end("home"), z: 1.9, f: "cursor", dx: -40, dy: 70 },
      ],
    },
    {
      kind: "screen", id: "album", take: "result", from: 0.6, to: m("result", "toChart"), tail: 0.6, maxRate: 1.6,
      cam: [
        { t: 0.6, z: 1, f: [640, 360] },
        { t: m("result", "album") + 0.2, z: 1, f: [640, 360] },
        { t: m("result", "album") + 1.2, z: 1.55, f: "cursor" },
        { t: m("result", "cards") - 0.4, z: 1.55, f: "cursor" },
        { t: m("result", "cards") + 0.6, z: 1.3, f: "cursor", dy: -30 },
        { t: m("result", "toChart"), z: 1.3, f: "cursor", dy: -30 },
      ],
    },
    {
      kind: "screen", id: "scrub", take: "result", from: m("result", "toChart"), to: end("result"), tail: 0.5, maxRate: 1.8,
      cam: [
        { t: m("result", "toChart"), z: 1.1, f: [640, 380] },
        { t: m("result", "drag") - 0.6, z: 1.1, f: [640, 380] },
        { t: m("result", "drag"), z: 1.6, f: "cursor", dy: -150 },
        { t: m("result", "dragged"), z: 1.6, f: "cursor", dy: -150 },
        { t: end("result"), z: 1.35, f: "cursor", dy: -150 },
      ],
    },
    { kind: "gfx", id: "fan", tail: 1.0 },
    {
      kind: "screen", id: "funding", take: "funding", from: m("funding", "toHub") - 0.2, to: end("funding"), tail: 0.5, maxRate: 1.6,
      cam: [
        { t: m("funding", "toHub") - 0.2, z: 1.2, f: "cursor" },
        { t: m("funding", "hub"), z: 1.75, f: "cursor" },
        { t: m("funding", "hub") + 0.9, z: 1.6, f: "cursor", dx: 200 },
        { t: m("funding", "link"), z: 1.95, f: "cursor" },
        { t: end("funding"), z: 1.95, f: "cursor" },
      ],
    },
    { kind: "gfx", id: "compare", tail: 1.0 },
    // any token, live
    {
      kind: "screen", id: "live", take: "live", from: 0.5, to: m("live", "check") + 0.7, tail: 0.4, maxRate: 1.6,
      cam: [
        { t: 0.5, z: 1, f: [640, 380] },
        { t: m("live", "typing"), z: 1.9, f: "cursor", dx: 170, dy: 70 },
        { t: m("live", "typed"), z: 1.9, f: "cursor", dx: 170, dy: 70 },
        { t: m("live", "check"), z: 1.9, f: "cursor", dx: -40, dy: 70 },
        { t: m("live", "check") + 0.7, z: 1.9, f: "cursor", dx: -40, dy: 70 },
      ],
    },
    {
      kind: "screen", id: "liveResult", take: "live", from: m("live", "result") - 1.3, to: end("live"), tail: 0.5, maxRate: 1.6,
      cam: [
        { t: m("live", "result") - 1.3, z: 1, f: [640, 360] },
        { t: m("live", "result") + 0.5, z: 1, f: [640, 360] },
        // held on the yellow card (1 regular of 21, most in Group 3), the one the line is about
        { t: m("live", "cards"), z: 1.4, f: [440, 470] },
        { t: end("live"), z: 1.4, f: [440, 470] },
      ],
    },
    { kind: "gfx", id: "verify", tail: 1.0 },
    { kind: "gfx", id: "outro", tail: 2.4 },
  ];
}

/**
 * Places the scenes end to end: start and length in frames, and for screen scenes the playback rate.
 * @param {ReturnType<typeof scenes>} defs
 * @param {{lines: Record<string, {seconds: number}>}} vo
 */
export function place(defs, vo) {
  let at = 0;
  return defs.map((d) => {
    const voice = vo.lines[d.id]?.seconds;
    if (typeof voice !== "number") throw new Error(`no voiceover line for ${d.id}`);
    const want = LEAD + voice + d.tail;
    let seconds = want;
    let rate = 1;
    if (d.kind === "screen") {
      const seg = d.to - d.from;
      seconds = Math.max(want, seg / d.maxRate);
      rate = seg / seconds;
    }
    const frames = Math.round(seconds * FPS);
    const out = { ...d, start: at, frames, rate, voice };
    at += frames;
    return out;
  });
}
