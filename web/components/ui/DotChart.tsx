"use client";

// The first 60 seconds of a launch as dots (owner's brand brief): one dot per first-minute buy at its second (spread
// across that second; block times resolve one second), placed at a fixed random height, its size the buy in USD on a log
// scale. Regulars are solid amber dots; new faces are hollow light-blue rings, so the two differ by fill as well as
// colour. `upTo` (seconds) draws only the buys up to that second (the replay). Data: TimelineBuy = [second, usd | null,
// regular's group id or 0], from the saved chain read (lookup_static / lookup_examples) or a live read.

import { useEffect, useMemo, useRef, useState } from "react";
import { hash01 } from "@/components/observatory/needle";
import type { TimelineBuy } from "@/components/lookup/types";

const DOMAIN_S = 61;
const R_MIN = 2.4;
const R_MAX = 9;
const LOG_LO = -4; // $0.0001
const LOG_HI = 3; // $1,000

export function dotRadius(usd: number | null): number {
  if (usd === null || !(usd > 0)) return R_MIN;
  const f = Math.min(1, Math.max(0, (Math.log10(usd) - LOG_LO) / (LOG_HI - LOG_LO)));
  return R_MIN + f * (R_MAX - R_MIN);
}

export function DotPlot({
  timeline,
  width,
  height,
  upTo = null,
  label,
}: {
  timeline: TimelineBuy[];
  width: number;
  height: number;
  upTo?: number | null;
  label: string;
}) {
  const M = { top: 14, right: 16, bottom: 30, left: 16 };
  const plotW = Math.max(40, width - M.left - M.right);
  const base = height - M.bottom;
  const x = (t: number) => M.left + (t / DOMAIN_S) * plotW;
  // narrow charts (phones) draw smaller dots, so a busy minute does not merge into one blot
  const k = Math.min(1, Math.max(0.6, width / 760));
  const dots = useMemo(
    () =>
      timeline
        .map((b, i) => {
          const r = dotRadius(b[1]) * k;
          return {
            b,
            r,
            cx: x(Math.min(60, Math.max(0, b[0])) + 0.1 + hash01(i, 1) * 0.8),
            cy: M.top + R_MAX + hash01(i, 2) * Math.max(4, base - M.top - 2 * R_MAX),
          };
        })
        .sort((a, c) => c.r - a.r), // large first, so small dots stay visible on top
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [timeline, width, height],
  );
  return (
    <svg className="dotplot" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
      <title>{label}</title>
      {[0, 10, 20, 30, 40, 50, 60].map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={M.top - 6} y2={base} className="dotplot-grid" />
          <text x={x(t)} y={height - 8} className="dotplot-tick" textAnchor={t === 0 ? "start" : t === 60 ? "end" : "middle"}>
            {t === 0 ? "0 s" : t === 60 ? "60 s" : t}
          </text>
        </g>
      ))}
      <line x1={M.left} x2={M.left + plotW} y1={base} y2={base} className="dotplot-axis" />
      {dots.map((d, i) => {
        if (upTo !== null && d.b[0] > upTo) return null;
        const regular = d.b[2] !== 0;
        return regular ? (
          <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill="var(--amber)" />
        ) : (
          <circle key={i} cx={d.cx} cy={d.cy} r={Math.max(1.8, d.r - 0.8)} fill="none" stroke="var(--blue)" strokeWidth={1.5} />
        );
      })}
      {upTo !== null && upTo < 60 && (
        <line x1={x(Math.floor(upTo) + 1)} x2={x(Math.floor(upTo) + 1)} y1={M.top - 6} y2={base} className="dotplot-head" />
      )}
    </svg>
  );
}

/** The chart at its container's width, with an optional Replay button that plays the minute in about six seconds. */
export default function DotChart({
  timeline,
  label,
  height = 240,
  replay = false,
}: {
  timeline: TimelineBuy[];
  label: string;
  height?: number;
  replay?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(720);
  const [upTo, setUpTo] = useState<number | null>(null);
  const raf = useRef<number | null>(null);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(260, Math.floor(el.clientWidth))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => () => (raf.current ? cancelAnimationFrame(raf.current) : undefined), []);
  const play = () => {
    if (raf.current) cancelAnimationFrame(raf.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setUpTo(null);
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const s = ((now - start) / 6000) * 60;
      if (s >= 60) {
        setUpTo(null);
        raf.current = null;
        return;
      }
      setUpTo(s);
      raf.current = requestAnimationFrame(step);
    };
    setUpTo(0);
    raf.current = requestAnimationFrame(step);
  };
  const playing = upTo !== null;
  return (
    <div className="dotchart">
      <div ref={wrap} className="dotchart-plot">
        <DotPlot timeline={timeline} width={w} height={w < 520 ? Math.round(height * 0.8) : height} upTo={upTo} label={label} />
      </div>
      {replay && (
        <div className="dotchart-controls">
          <button type="button" className="btn btn-quiet" onClick={play} aria-label="Replay the first minute">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path d="M4 2.5v11l9-5.5z" fill="currentColor" />
            </svg>
            {playing ? "Replaying" : "Replay"}
          </button>
          <span className="dotchart-clock" aria-live="off">
            {playing ? `${Math.floor(upTo ?? 0)} s` : ""}
          </span>
        </div>
      )}
    </div>
  );
}
