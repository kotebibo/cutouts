"use client";

// Replay clock for the launch timeline: runs seconds 0-60 of a launch in about REPLAY_MS of real time. With
// prefers-reduced-motion the clock never animates: it starts at the final state and moves only by steps or the slider.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

export const REPLAY_END_S = 60;
/** Real time for the whole first minute. */
export const REPLAY_MS = 8000;
/** One step of the step control, in launch seconds. */
export const STEP_S = 5;

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const getReduced = () => window.matchMedia(QUERY).matches;
const getServerReduced = () => false;

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getReduced, getServerReduced);
}

export type Replay = {
  /** launch second shown (dots at or before it are drawn); REPLAY_END_S = the full minute */
  clock: number;
  playing: boolean;
  reduced: boolean;
  /** true once the viewer has played, stepped or scrubbed (the chart then shows the playhead) */
  touched: boolean;
  play: () => void;
  pause: () => void;
  seek: (s: number) => void;
  step: (dir: 1 | -1) => void;
};

export function useReplay(): Replay {
  const reduced = useReducedMotion();
  const [clock, setClock] = useState(REPLAY_END_S);
  const [playing, setPlaying] = useState(false);
  const [touched, setTouched] = useState(false);
  const clockRef = useRef(clock);
  useEffect(() => {
    clockRef.current = clock; // declared before the animation effect, so it runs first after each render
  }, [clock]);

  useEffect(() => {
    if (!playing || reduced) return;
    const from = clockRef.current >= REPLAY_END_S ? 0 : clockRef.current;
    const start = performance.now() - (from / REPLAY_END_S) * REPLAY_MS;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(REPLAY_END_S, ((now - start) / REPLAY_MS) * REPLAY_END_S);
      setClock(t);
      if (t >= REPLAY_END_S) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, reduced]);

  const play = useCallback(() => {
    if (reduced) return;
    if (clockRef.current >= REPLAY_END_S) {
      clockRef.current = 0;
      setClock(0);
    }
    setTouched(true);
    setPlaying(true);
  }, [reduced]);
  const pause = useCallback(() => setPlaying(false), []);
  const seek = useCallback((s: number) => {
    const v = Math.max(0, Math.min(REPLAY_END_S, s));
    clockRef.current = v;
    setPlaying(false);
    setTouched(true);
    setClock(v);
  }, []);
  const step = useCallback(
    (dir: 1 | -1) => {
      // steps land on whole multiples of STEP_S
      const c = clockRef.current;
      const next = dir > 0 ? Math.floor(c / STEP_S + 1e-9) * STEP_S + STEP_S : Math.ceil(c / STEP_S - 1e-9) * STEP_S - STEP_S;
      seek(next);
    },
    [seek],
  );
  return { clock, playing: playing && !reduced, reduced, touched, play, pause, seek, step };
}
