"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { TimelineBuy } from "./types";
import { intText, moneyText, secText } from "./fmt";
import { hash01, needleFrac } from "@/components/observatory/needle";
import s from "./lookup.module.css";

// The helicorder's inks (DESIGN.md): other wallets in graphite, regulars of confirmed cores in recording red. On the
// strip ground (--atlas #f3f5f1) graphite is 3.3:1 and red 5.1:1; they differ in lightness (1.5:1) and stroke weight, so they stay apart in
// colour-blind vision.
const C_OTHER = "#9FC2FF";
const C_POOL = "#F5A623";

const H = 112;
const M = { top: 16, right: 14, bottom: 22, left: 14 };
const DOMAIN_S = 61; // seconds 0-60; a buy at second t is spread over [t, t+1) (block times resolve one second)

export type Strip = {
  key: string;
  title: string;
  timeline: TimelineBuy[];
  creatorSellS?: number | null;
};

function buyLabel(b: TimelineBuy): string {
  const who = b[2] ? `regular of core ${b[2]}` : "other wallet";
  const m = moneyText(b[1]);
  return `second ${b[0]}: ${b[1] === null ? "size not known" : m.label}, ${who}`;
}

function summary(strip: Strip): string {
  const n = strip.timeline.length;
  const pool = strip.timeline.filter((b) => b[2] !== 0).length;
  return `${strip.title}: ${intText(n)} first-minute buys, ${intText(pool)} by regulars of confirmed cores, placed by second 0 to 60, stroke height by buy amount.`;
}

/** x position of second t on a plot `width` pixels wide. */
const xAt = (t: number, width: number) => M.left + (t / DOMAIN_S) * Math.max(40, width - M.left - M.right);
const BASE_Y = (M.top + (H - M.bottom)) / 2; // the pen's baseline
const SWING = (H - M.bottom - M.top) / 2 - 3; // the full swing either side of it

/** One launch's first minute as a pen trace: each buy a needle stroke at its second (spread across that second), height
 *  by USD on the sheet's log scale (components/observatory/needle.ts), alternating up and down in time order; regulars
 *  in recording red over graphite. */
function StripChart({ strip, width, upTo = null }: { strip: Strip; width: number; upTo?: number | null }) {
  const plotW = Math.max(40, width - M.left - M.right);
  const x = (t: number) => xAt(t, width);
  const base = H - M.bottom;
  const marks = useMemo(() => {
    const order = strip.timeline.map((b, i) => ({ b, i })).sort((a, c) => a.b[0] - c.b[0] || a.i - c.i);
    return order.map(({ b, i }, k) => ({
      b,
      x: xAt(Math.min(60, Math.max(0, b[0])) + 0.1 + hash01(i, 1) * 0.8, width),
      dy: needleFrac(b[1]) * SWING * (k % 2 === 0 ? -1 : 1),
      pool: b[2] !== 0,
    }));
  }, [strip.timeline, width]);
  const sell = strip.creatorSellS;
  const sellX = sell !== null && sell !== undefined && sell <= 60 ? x(Math.max(0, sell) + 0.5) : null;
  const label = summary(strip);
  const shown = upTo === null ? marks : marks.filter((m) => m.b[0] <= upTo); // replay (ReplayTimeline): not yet in the window
  const path = (pool: boolean, known: boolean) =>
    shown
      .filter((m) => m.pool === pool && (m.b[1] !== null) === known)
      .map((m) => `M${m.x.toFixed(1)} ${BASE_Y}v${m.dy.toFixed(1)}`)
      .join("");
  return (
    <svg className={s.stripSvg} width={width} height={H} viewBox={`0 0 ${width} ${H}`} role="img" aria-label={label}>
      <title>{label}</title>
      {[0, 10, 20, 30, 40, 50, 60].map((t) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={M.top - 4} y2={base} className={s.grid} />
          <text x={x(t)} y={H - 6} className={s.tick} textAnchor={t === 0 ? "start" : t === 60 ? "end" : "middle"}>
            {t === 0 ? "0 s" : t === 60 ? "60 s" : t}
          </text>
        </g>
      ))}
      <line x1={M.left} x2={M.left + plotW} y1={base} y2={base} className={s.axis} />
      <line x1={M.left} x2={M.left + plotW} y1={BASE_Y} y2={BASE_Y} className={s.penBase} />
      {marks.length === 0 && (
        <text x={M.left + plotW / 2} y={BASE_Y - 8} textAnchor="middle" className={s.tick}>
          No first-minute buys by wallets other than the creator
        </text>
      )}
      <path d={path(false, true)} stroke={C_OTHER} strokeWidth={1.3} fill="none" />
      <path d={path(false, false)} stroke={C_OTHER} strokeWidth={1.3} strokeDasharray="1.5 1.5" fill="none" />
      <path d={path(true, true)} stroke={C_POOL} strokeWidth={1.5} fill="none" />
      <path d={path(true, false)} stroke={C_POOL} strokeWidth={1.5} strokeDasharray="1.5 1.5" fill="none" />
      {shown.length <= 60 &&
        shown.map((m, k) => (
          <rect key={k} x={m.x - 2} y={BASE_Y - SWING} width={4} height={2 * SWING} fill="transparent">
            <title>{buyLabel(m.b)}</title>
          </rect>
        ))}
      {upTo !== null && upTo < 60 && (
        <line x1={x(Math.floor(upTo) + 1)} x2={x(Math.floor(upTo) + 1)} y1={M.top - 4} y2={base} className={s.playhead} />
      )}
      {sellX !== null && (upTo === null || (sell ?? 0) <= upTo) && (
        <g>
          <line x1={sellX} x2={sellX} y1={M.top - 6} y2={base} className={s.sellLine} />
          <text
            x={sellX + (sellX > width * 0.6 ? -4 : 4)}
            y={M.top - 6}
            className={s.sellText}
            textAnchor={sellX > width * 0.6 ? "end" : "start"}
          >
            creator&apos;s first sell
          </text>
        </g>
      )}
    </svg>
  );
}

function sellNote(v: number | null | undefined): string {
  if (v === null || v === undefined) return "Creator's first sell: not found in the first minute.";
  if (v > 60) return `Creator's first sell at ${secText(v)}, after the window.`;
  return `Creator's first sell at ${secText(v)} (dashed line).`;
}

function bins(tl: TimelineBuy[]) {
  const out = [];
  for (let lo = 0; lo <= 60; lo += 10) {
    const hi = lo === 50 ? 60 : lo + 9;
    const rows = tl.filter((b) => b[0] >= lo && b[0] <= hi);
    if (lo === 60) break;
    const usd = rows
      .map((b) => b[1])
      .filter((v): v is number => v !== null)
      .sort((a, c) => a - c);
    const n = usd.length;
    const med = n ? (n % 2 ? usd[(n - 1) / 2] : (usd[n / 2 - 1] + usd[n / 2]) / 2) : null;
    out.push({ lo, hi, buys: rows.length, pool: rows.filter((b) => b[2] !== 0).length, med });
  }
  return out;
}

/** First-minute buys as pen traces on one 0-60 s axis: this token, and the typical core 1 launch for comparison. */
/** `upTo` (launch seconds, set by ./ReplayTimeline.tsx while replaying): draw only the buys at or before that second. */
export default function LaunchTimeline({ strips, upTo = null }: { strips: Strip[]; upTo?: number | null }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(560);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(240, Math.floor(el.clientWidth))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <figure className={s.timeline}>
      <figcaption className={s.legend}>
        <span className={s.legendItem}>
          <svg width="8" height="16" aria-hidden="true">
            <line x1="4" x2="4" y1="1" y2="15" stroke={C_POOL} strokeWidth="2" />
          </svg>
          regulars of confirmed cores
        </span>
        <span className={s.legendItem}>
          <svg width="8" height="16" aria-hidden="true">
            <line x1="4" x2="4" y1="1" y2="15" stroke={C_OTHER} strokeWidth="2" />
          </svg>
          other wallets
        </span>
        <span className={s.legendItem}>
          <svg width="40" height="24" aria-hidden="true">
            <line x1="2" x2="38" y1="12" y2="12" className={s.penBase} />
            {[0.01, 1, 100].map((v, i) => (
              <line key={v} x1={8 + i * 12} x2={8 + i * 12} y1={12} y2={12 - needleFrac(v) * 11} stroke="var(--ink-2)" strokeWidth="1.5" />
            ))}
          </svg>
          height: $0.01, $1, $100
        </span>
        <span className={s.legendItem}>
          <svg width="14" height="14" aria-hidden="true">
            <line x1="7" x2="7" y1="0" y2="14" className={s.sellLine} />
          </svg>
          creator&apos;s first sell
        </span>
      </figcaption>
      <div ref={wrap} className={s.strips}>
        {strips.map((st) => (
          <div key={st.key} className={s.strip}>
            <div className={s.stripTitle}>{st.title}</div>
            <StripChart strip={st} width={w} upTo={upTo} />
            <div className={s.stripNote}>{sellNote(st.creatorSellS)}</div>
          </div>
        ))}
      </div>
      <details className={s.tableToggle}>
        <summary>Buys by 10-second step, as a table</summary>
        {strips.map((st) => (
          <table key={st.key} className={s.binTable}>
            <caption>{st.title}</caption>
            <thead>
              <tr>
                <th scope="col">Seconds</th>
                <th scope="col">Buys</th>
                <th scope="col">By regulars</th>
                <th scope="col">Median buy</th>
              </tr>
            </thead>
            <tbody>
              {bins(st.timeline).map((b) => (
                <tr key={b.lo}>
                  <th scope="row">
                    {b.lo}–{b.hi}
                  </th>
                  <td>{intText(b.buys)}</td>
                  <td>{intText(b.pool)}</td>
                  <td>{moneyText(b.med).text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </details>
    </figure>
  );
}
