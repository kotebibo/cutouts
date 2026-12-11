"use client";

// The first 60 seconds of a launch, readable at any second (owner, 10 Dec 2026: "replay has no value, it just redraws
// the chart"). Top: one dot per first-minute buy at its second, its size the buy in USD (solid amber = a regular, hollow
// light blue = a new face). Below, on the same time axis: running counts of buys by regulars and by new faces, so the
// order of arrival reads at a glance. A position (the slider, a click or a hover on the chart, or Play stepping through
// the minute) dims every later buy and gives the counts up to that second; at rest the counts are the whole minute.
// Data: TimelineBuy = [second, usd | null, regular's group id or 0] from the saved chain read or a live read.

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { hash01 } from "@/components/observatory/needle";
import { dotRadius } from "@/components/ui/DotChart";
import { intText } from "@/components/lookup/fmt";
import type { TimelineBuy } from "@/components/lookup/types";
import { LAUNCH_WINDOW_S } from "@/lib/rules";
import HowToRead from "@/components/ui/HowToRead";
import s from "./token.module.css";

const T = LAUNCH_WINDOW_S; // 60
const DOMAIN = T + 1; // buys at second 60 still sit inside the plot
const STEP_MS = 140; // Play: one second of the launch per step

type Cum = { reg: number[]; neu: number[] };

function cumulative(timeline: TimelineBuy[]): Cum {
  const reg = new Array(T + 1).fill(0);
  const neu = new Array(T + 1).fill(0);
  for (const b of timeline) {
    const sec = Math.min(T, Math.max(0, Math.floor(b[0])));
    (b[2] !== 0 ? reg : neu)[sec] += 1;
  }
  for (let i = 1; i <= T; i++) {
    reg[i] += reg[i - 1];
    neu[i] += neu[i - 1];
  }
  return { reg, neu };
}

/** onAt: told the second being read (the slider, a click, a hover or Play), so the page's album presses the same slots. */
export default function MinuteChart({ timeline, label, onAt }: { timeline: TimelineBuy[]; label: string; onAt?: (sec: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(760);
  const [pos, setPos] = useState(T); // pinned second (slider, click, Play); T = the whole minute
  const [hover, setHover] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(280, Math.floor(el.clientWidth))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => () => (timer.current ? window.clearInterval(timer.current) : undefined), []);

  const cum = useMemo(() => cumulative(timeline), [timeline]);
  const narrow = w < 560;
  const M = { top: 10, right: 14, bottom: 26, left: 14 };
  const dotH = narrow ? 150 : 200;
  const gap = 18;
  const cumH = narrow ? 64 : 84;
  const H = M.top + dotH + gap + cumH + M.bottom;
  const plotW = Math.max(40, w - M.left - M.right);
  const x = (sec: number) => M.left + (sec / DOMAIN) * plotW;
  const dotBase = M.top + dotH;
  const cumTop = dotBase + gap;
  const cumBase = cumTop + cumH;
  const k = Math.min(1, Math.max(0.6, w / 760));
  const yMax = Math.max(1, cum.reg[T], cum.neu[T]);
  const y = (n: number) => cumBase - (n / yMax) * cumH;

  const dots = useMemo(
    () =>
      timeline
        .map((b, i) => ({
          sec: b[0],
          regular: b[2] !== 0,
          r: dotRadius(b[1]) * k,
          cx: x(Math.min(T, Math.max(0, b[0])) + 0.1 + hash01(i, 1) * 0.8),
          cy: M.top + 9 + hash01(i, 2) * Math.max(4, dotH - 18),
        }))
        .sort((a, c) => c.r - a.r),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [timeline, w],
  );

  const at = hover ?? pos;
  useEffect(() => {
    onAt?.(Math.floor(at));
  }, [at, onAt]);
  const whole = at >= T;
  const reg = cum.reg[Math.floor(at)];
  const neu = cum.neu[Math.floor(at)];

  const stepPath = (arr: number[]) => {
    let d = `M${x(0)},${y(0)}`;
    for (let i = 0; i <= T; i++) d += `L${x(i)},${y(i === 0 ? 0 : arr[i - 1])}L${x(i)},${y(arr[i])}`;
    return d + `L${x(DOMAIN)},${y(arr[T])}`;
  };
  const headX = x(Math.min(DOMAIN, Math.floor(at) + 1));

  const secFrom = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.min(T, Math.max(0, Math.floor(((e.clientX - r.left - M.left) / plotW) * DOMAIN)));
  };

  const stop = () => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    setPlaying(false);
  };
  const play = () => {
    if (playing) return stop();
    setHover(null);
    let sec = pos >= T ? 0 : pos;
    setPos(sec);
    setPlaying(true);
    timer.current = window.setInterval(() => {
      sec += 1;
      if (sec >= T) {
        setPos(T);
        stop();
        return;
      }
      setPos(sec);
    }, STEP_MS);
  };

  return (
    <div className={s.mc}>
      <div className={s.mcMain}>
        <div ref={wrap} className={s.mcPlot}>
          <svg
            className={s.mcSvg}
            width={w}
            height={H}
            viewBox={`0 0 ${w} ${H}`}
            role="img"
            aria-label={label}
            onPointerMove={(e) => !playing && e.pointerType === "mouse" && setHover(secFrom(e))}
            onPointerLeave={() => setHover(null)}
            onPointerDown={(e) => {
              stop();
              setHover(null);
              setPos(secFrom(e));
            }}
          >
            <title>{label}</title>
            {[0, 10, 20, 30, 40, 50, 60].map((t) => (
              <g key={t}>
                <line x1={x(t)} x2={x(t)} y1={M.top} y2={cumBase} className={s.mcGrid} />
                <text x={x(t)} y={H - 8} className={s.mcTick} textAnchor={t === 0 ? "start" : "middle"}>
                  {t === 0 ? "0 s" : t}
                </text>
              </g>
            ))}
            <line x1={M.left} x2={M.left + plotW} y1={dotBase} y2={dotBase} className={s.mcAxis} />
            <line x1={M.left} x2={M.left + plotW} y1={cumBase} y2={cumBase} className={s.mcAxis} />
            {dots.map((d, i) => {
              const later = d.sec > at;
              return d.regular ? (
                <circle key={i} cx={d.cx} cy={d.cy} r={d.r} className={later ? s.mcLater : undefined} fill="var(--amber)" stroke="var(--text)" strokeWidth={1} />
              ) : (
                <circle
                  key={i}
                  cx={d.cx}
                  cy={d.cy}
                  r={Math.max(1.8, d.r - 0.8)}
                  className={later ? s.mcLater : undefined}
                  fill="none"
                  stroke="var(--blue)"
                  strokeWidth={1.5}
                />
              );
            })}
            <defs>
              <clipPath id="mc-upto">
                <rect x={0} y={0} width={headX} height={H} />
              </clipPath>
            </defs>
            <path d={stepPath(cum.neu)} className={`${s.mcRun} ${s.mcRunNew} ${s.mcFaint}`} />
            <path d={stepPath(cum.reg)} className={`${s.mcRun} ${s.mcRunCase} ${s.mcFaint}`} />
            <path d={stepPath(cum.reg)} className={`${s.mcRun} ${s.mcRunReg} ${s.mcFaint}`} />
            <g clipPath="url(#mc-upto)">
              <path d={stepPath(cum.neu)} className={`${s.mcRun} ${s.mcRunNew}`} />
              <path d={stepPath(cum.reg)} className={`${s.mcRun} ${s.mcRunCase}`} />
              <path d={stepPath(cum.reg)} className={`${s.mcRun} ${s.mcRunReg}`} />
            </g>
            {!whole && <line x1={headX} x2={headX} y1={M.top - 4} y2={cumBase} className={s.mcHead} />}
          </svg>
        </div>
        <div className={s.mcControls}>
          <button type="button" className={`btn btn-quiet ${s.mcPlay}`} onClick={play} aria-pressed={playing}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor" /> : <path d="M4 2.5v11l9-5.5z" fill="currentColor" />}
            </svg>
            {playing ? "Pause" : "Play the minute"}
          </button>
          <label className={s.mcSlider}>
            <span className="sr-only">Second of the first minute</span>
            <input
              type="range"
              min={0}
              max={T}
              step={1}
              value={Math.floor(pos)}
              onChange={(e) => {
                stop();
                setPos(Number(e.target.value));
              }}
              aria-valuetext={pos >= T ? "the whole minute" : `up to second ${pos}`}
            />
          </label>
        </div>
      </div>
      <div className={s.mcRead} aria-live={playing ? "off" : "polite"}>
        <p className={s.mcWhen}>{whole ? "The whole minute" : `Up to ${Math.floor(at)} s`}</p>
        <dl className={s.mcCounts}>
          <div>
            <dt>
              <span className={`${s.sw} ${s.swReg}`} aria-hidden="true" />
              Buys by regulars
            </dt>
            <dd data-derive="timeline_regular_buys">{intText(reg)}</dd>
          </div>
          <div>
            <dt>
              <span className={`${s.sw} ${s.swNew}`} aria-hidden="true" />
              Buys by new faces
            </dt>
            <dd data-derive="timeline_new_buys">{intText(neu)}</dd>
          </div>
        </dl>
        <div className={s.mcHint}>
          <HowToRead>
            <p>One dot per first-minute buy at its second; its size is the buy in USD. Solid yellow: a regular. Hollow blue: a new face.</p>
            <p>The two lines count buys so far by regulars and by new faces. Drag the slider, click or point at the chart to read any second; Play steps through the minute.</p>
          </HowToRead>
        </div>
      </div>
    </div>
  );
}
