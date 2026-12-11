"use client";

import { useEffect, useMemo, useRef } from "react";
import { DAY, dayText, monthMarks } from "./time";

/** One pass of the play control, empty to full. */
const DURATION_MS = 8000;
/** Under reduced motion the map fills in steps instead: this many, one every STEP_MS. */
const STEPS = 12;
const STEP_MS = 700;

type Props = {
  /** earliest and latest token creation time (s) */
  t0: number;
  t1: number;
  /** tokens created up to this day after t0 are on the map; null = all (the map at rest) */
  cut: number | null;
  onCut: (cut: number | null) => void;
  /** the control is running (the map fades the newest tokens in); the map stops it when a token is picked */
  playing: boolean;
  onPlaying: (playing: boolean) => void;
};

/**
 * The map's play control (owner, 11 Dec): a Play / Pause button and a time scale with month ticks, from the earliest to
 * the latest token creation time. At rest the map is full; Play runs it from empty, filling tokens in by creation date
 * over about eight seconds. Dragging or clicking the scale sets the date. The scale is a native range input (arrow keys:
 * a day, Page Up / Down: a week, Home / End), drawn as an ink scrubber: the playhead is ink, never foil.
 */
export default function PlayControl({ t0, t1, cut, onCut, playing, onPlaying }: Props) {
  const span = (t1 - t0) / DAY;
  const start = useRef(0);
  const marks = useMemo(() => monthMarks(t0, t1), [t0, t1]);
  const value = cut === null ? span : Math.min(span, Math.max(0, cut));

  useEffect(() => {
    if (!playing) return;
    const stop = () => {
      onCut(null);
      onPlaying(false);
    };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let v = start.current;
    if (calm) {
      const step = span / STEPS;
      const id = window.setInterval(() => {
        v += step;
        if (v >= span - 1e-6) stop();
        else onCut(v);
      }, STEP_MS);
      return () => window.clearInterval(id);
    }
    let last = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      v += (span * (now - last)) / DURATION_MS;
      last = now;
      if (v >= span) return stop();
      onCut(v);
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing, span, onCut, onPlaying]);

  const play = () => {
    // from empty, or on from where a pause or a drag left the scale
    start.current = cut === null || cut >= span - 1e-6 ? 0 : cut;
    onCut(start.current);
    onPlaying(true);
  };

  const pause = () => onPlaying(false);

  const setDay = (d: number) => {
    pause();
    const v = Math.min(span, Math.max(0, d));
    onCut(v >= span - 1e-6 ? null : v);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -7, PageUp: 7 }[e.key];
    if (step !== undefined) setDay(value + step);
    else if (e.key === "Home") setDay(0);
    else if (e.key === "End") setDay(span);
    else return;
    e.preventDefault();
  };

  const date = dayText(t0 + value * DAY);
  const readout = cut === null ? `${dayText(t0, false)} to ${dayText(t1)}` : `by ${date}`;
  const share = `${(100 * value) / span}%`;

  return (
    <div className="mx-play" role="group" aria-label="Fill the map by creation date">
      <button type="button" className={`mx-play-btn${playing ? " on" : ""}`} onClick={() => (playing ? pause() : play())}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
          {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor" /> : <path d="M4 2.5v11l9-5.5z" fill="currentColor" />}
        </svg>
        <span>{playing ? "Pause" : "Play"}</span>
      </button>
      <div className="mx-scale">
        <p className="mx-scale-read">
          <span className="mx-scale-title">Created</span> <span className="mx-scale-date">{readout}</span>
        </p>
        <div className="mx-track">
          <span className="mx-track-bar" aria-hidden="true">
            <span className="mx-track-fill" style={{ width: share }} />
            {marks.ticks.map((f) => (
              <span key={f} className="mx-track-tick" style={{ left: `${100 * f}%` }} />
            ))}
          </span>
          <input
            type="range"
            className="mx-range"
            min={0}
            max={span}
            step="any"
            value={value}
            aria-label="Creation date"
            aria-valuetext={cut === null ? `All dates, ${readout}` : date}
            onChange={(e) => setDay(Number(e.target.value))}
            onKeyDown={onKey}
          />
        </div>
        <ol className="mx-months" aria-hidden="true">
          {marks.spans.map((m) => (
            <li key={`${m.label}${m.from}`} style={{ left: `${100 * m.from}%`, width: `${100 * (m.to - m.from)}%` }}>
              {m.to - m.from > 0.1 ? m.label : ""}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
