"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SLOTS } from "@/lib/colors";
import type { TimelineBuy } from "./types";
import { intText, moneyText, secText } from "./fmt";
import s from "./lookup.module.css";

// Categorical slots 1 and 2 of the map palette (lib/colors.ts SLOTS, dataviz reference palette, dark steps), the same
// pair the landing's launch chart uses: other wallets keep slot 1, pool wallets of confirmed cores take slot 2.
// Validated as a pair on the card surface #222220: CVD dE 26.8, normal-vision dE 31.8, both >= 3:1.
const C_OTHER = SLOTS[0];
const C_POOL = SLOTS[1];

const H = 104;
const M = { top: 16, right: 14, bottom: 22, left: 14 };
const DOMAIN_S = 61; // seconds 0-60; a buy at second t is spread over [t, t+1) (block times resolve one second)
const R_MIN = 3;
const R_MAX = 11;
const LOG_LO = -3; // $0.001
const LOG_HI = 4; // $10,000

export type Strip = {
  key: string;
  title: string;
  timeline: TimelineBuy[];
  creatorSellS?: number | null;
};

/** Dot radius on one fixed log scale ($0.001 -> 3 px, $10,000 -> 11 px) so strips compare. */
export function radius(usd: number | null): number {
  if (usd === null || !(usd > 0)) return R_MIN;
  const l = Math.min(LOG_HI, Math.max(LOG_LO, Math.log10(usd)));
  return R_MIN + ((l - LOG_LO) / (LOG_HI - LOG_LO)) * (R_MAX - R_MIN);
}

/** Deterministic jitter in [0, 1). */
function hash01(i: number, salt: number): number {
  let h = Math.imul(i + 1, 2654435761) ^ Math.imul(salt + 7, 40503);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

function dotLabel(b: TimelineBuy): string {
  const who = b[2] ? `regular of core ${b[2]}` : "other wallet";
  const m = moneyText(b[1]);
  return `second ${b[0]}: ${b[1] === null ? "size not known" : m.label}, ${who}`;
}

function summary(strip: Strip): string {
  const n = strip.timeline.length;
  const pool = strip.timeline.filter((b) => b[2] !== 0).length;
  return `${strip.title}: ${intText(n)} first-minute buys, ${intText(pool)} by regulars of confirmed cores, placed by second 0 to 60, dot size by buy amount.`;
}

const Y_TOP = M.top + R_MAX;
const Y_BAND = Math.max(4, H - M.bottom - R_MAX - Y_TOP);

/** x position of second t on a plot `width` pixels wide. */
const xAt = (t: number, width: number) => M.left + (t / DOMAIN_S) * Math.max(40, width - M.left - M.right);

function StripChart({ strip, width, upTo = null }: { strip: Strip; width: number; upTo?: number | null }) {
  const plotW = Math.max(40, width - M.left - M.right);
  const x = (t: number) => xAt(t, width);
  const base = H - M.bottom;
  const dots = useMemo(
    () =>
      strip.timeline
        .map((b, i) => ({
          b,
          cx: xAt(Math.min(60, Math.max(0, b[0])) + 0.1 + hash01(i, 1) * 0.8, width),
          cy: Y_TOP + hash01(i, 2) * Y_BAND,
          r: radius(b[1]),
        }))
        .sort((a, c) => c.r - a.r), // large first, so small dots stay on top
    [strip.timeline, width],
  );
  const sell = strip.creatorSellS;
  const sellX = sell !== null && sell !== undefined && sell <= 60 ? x(Math.max(0, sell) + 0.5) : null;
  const label = summary(strip);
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
      {dots.length === 0 && (
        <text x={M.left + plotW / 2} y={(M.top + base) / 2 + 4} textAnchor="middle" className={s.tick}>
          No first-minute buys by wallets other than the creator
        </text>
      )}
      {dots.map((d, i) => {
        if (upTo !== null && d.b[0] > upTo) return null; // replay (ReplayTimeline): not bought yet
        const pool = d.b[2] !== 0;
        const hollow = d.b[1] === null;
        return (
          <g key={i}>
            <title>{dotLabel(d.b)}</title>
            <circle
              cx={d.cx}
              cy={d.cy}
              r={d.r}
              fill={hollow ? "none" : pool ? C_POOL : C_OTHER}
              stroke={hollow ? (pool ? C_POOL : C_OTHER) : "var(--panel)"}
              strokeWidth={hollow ? 1.5 : 1.25}
              fillOpacity={0.9}
            />
          </g>
        );
      })}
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

/** First-minute buys as dot strips on one 0-60 s axis: this token, and the typical core 1 launch for comparison. */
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
          <svg width="12" height="12" aria-hidden="true">
            <circle cx="6" cy="6" r="5" fill={C_POOL} />
          </svg>
          regulars of confirmed cores
        </span>
        <span className={s.legendItem}>
          <svg width="12" height="12" aria-hidden="true">
            <circle cx="6" cy="6" r="5" fill={C_OTHER} />
          </svg>
          other wallets
        </span>
        <span className={s.legendItem}>
          <svg width="58" height="24" aria-hidden="true">
            {[0.01, 1, 100].map((v, i) => (
              <circle key={v} cx={8 + i * 20} cy={12} r={radius(v)} fill="none" stroke="var(--text-2)" strokeWidth="1.25" />
            ))}
          </svg>
          size: $0.01, $1, $100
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
