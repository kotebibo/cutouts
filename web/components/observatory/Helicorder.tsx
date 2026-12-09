"use client";

// The landing's signature: a helicorder sheet. One ruled row per launch in which the regular seen on the most read launches
// bought (data from analysis/n18_hero.py, /data/hero_helicorder.json), each row that launch's first 60 seconds read from the
// chain. Every first-minute buy is a needle stroke (height: buy size on a log scale, alternating up and down like a pen trace);
// regulars' strokes are in recording red, the one wallet's stroke carries a red cap. Rows draw in on load like a pen.
// Numbers in the caption come from facts.json; the sheet itself is the data file drawn as is.

import { useEffect, useMemo, useState } from "react";
import { fact } from "@/lib/facts";
import { LAUNCH_WINDOW_S } from "@/lib/rules";
import { CHECK_EVENT } from "@/components/lookup/LookupBox";
import s from "./Helicorder.module.css";

type Buy = [second: number, usd: number, kind: 0 | 1 | 2];
type Row = { token: string; core: number; t0: number; buys: Buy[] };
type Sheet = { wallet: string; launches: number; buys: number; rows: Row[] };

const W = 760; // drawing width in user units
const LEFT = 46; // month gutter
const RIGHT = 14;
const TOP = 34; // axis band
const PITCH = 8.2; // row spacing
const AMP = 3.9; // max stroke half-height

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "8 Sep 2026", the site's date form (UTC). */
function day(t0: number): string {
  const d = new Date(t0 * 1000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
const monthOf = (t0: number) => new Date(t0 * 1000).getUTCMonth();

/** Stroke height for a buy in USD: $0.0001 (or less) a stub, $1,000 (or more) the full swing. */
function amp(usd: number): number {
  const v = Math.log10(Math.max(usd, 1e-4));
  const f = Math.min(1, Math.max(0.12, (v + 4) / 7));
  return f * AMP;
}

/** Ask the landing's check for a token (LookupBox listens); elsewhere, open the check page. */
function pick(token: string) {
  if (document.getElementById("lookup-slot")) window.dispatchEvent(new CustomEvent(CHECK_EVENT, { detail: token }));
  else window.location.assign(new URL(`/lookup/?token=${encodeURIComponent(token)}`, window.location.origin).href);
}

export default function Helicorder() {
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [failed, setFailed] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/data/hero_helicorder.json")
      .then((r) => (r.ok ? (r.json() as Promise<Sheet>) : Promise.reject(new Error(String(r.status)))))
      .then((d) => live && setSheet(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, []);

  const drawn = useMemo(() => {
    if (!sheet) return null;
    const span = W - LEFT - RIGHT;
    const x = (sec: number) => LEFT + (Math.min(sec, LAUNCH_WINDOW_S) / LAUNCH_WINDOW_S) * span;
    return sheet.rows.map((row, i) => {
      const y = TOP + 8 + i * PITCH;
      let ink = "";
      let red = "";
      const caps: { cx: number; cy: number }[] = [];
      row.buys.forEach(([sec, usd, kind], j) => {
        const a = amp(usd) * (j % 2 === 0 ? -1 : 1);
        const seg = `M${x(sec).toFixed(1)} ${y.toFixed(1)}l0 ${a.toFixed(2)}`;
        if (kind === 0) ink += seg;
        else red += seg;
        if (kind === 2) caps.push({ cx: x(sec), cy: y - AMP - 1.6 });
      });
      return { i, y, row, ink, red, caps };
    });
  }, [sheet]);

  const height = (sheet ? TOP + 8 + sheet.rows.length * PITCH : TOP + 8 + 67 * PITCH) + 10;
  // margin: each month's name beside its first row, like the hour marks on a drum sheet
  const months = useMemo(() => {
    if (!sheet) return [];
    const out: { y: number; label: string; to: number }[] = [];
    sheet.rows.forEach((r, i) => {
      const m = monthOf(r.t0);
      if (!out.length || monthOf(sheet.rows[i - 1].t0) !== m) out.push({ y: TOP + 8 + i * PITCH, label: MONTHS[m], to: i });
    });
    return out.map((m, k) => ({ ...m, end: k + 1 < out.length ? out[k + 1].y - PITCH : TOP + 8 + (sheet.rows.length - 1) * PITCH }));
  }, [sheet]);
  const first = sheet?.rows[0];
  const last = sheet?.rows[sheet.rows.length - 1];
  const span = W - LEFT - RIGHT;
  const ticks = [0, 10, 20, 30, 40, 50, 60];

  const label = `Helicorder sheet: the first ${LAUNCH_WINDOW_S} seconds of ${fact("regular_top_launches")} launches in which one regular bought, read from the Solana chain; ${fact("hero_buys")} first-minute buys, ${fact("hero_regular_share")} of them by regulars (red).`;

  return (
    <figure className={s.figure} aria-label={label}>
      <div className={s.paper}>
        {failed && <p className={s.note}>The sheet could not be loaded.</p>}
        <svg
          className={s.svg}
          viewBox={`0 0 ${W} ${height}`}
          role="img"
          aria-label={label}
          onMouseLeave={() => setHover(null)}
        >
          {/* chart-paper ruling: every 5 seconds, heavier every 10 */}
          <g className={s.ruling} aria-hidden="true">
            {Array.from({ length: 13 }, (_, k) => k * 5).map((sec) => (
              <line
                key={sec}
                x1={LEFT + (sec / LAUNCH_WINDOW_S) * span}
                x2={LEFT + (sec / LAUNCH_WINDOW_S) * span}
                y1={TOP - 4}
                y2={height - 6}
                className={sec % 10 === 0 ? s.ruleMajor : s.ruleMinor}
              />
            ))}
          </g>
          <g className={s.axis} aria-hidden="true">
            {ticks.map((sec) => (
              <text key={sec} x={LEFT + (sec / LAUNCH_WINDOW_S) * span} y={TOP - 12} textAnchor={sec === 0 ? "start" : sec === 60 ? "end" : "middle"}>
                {sec === 0 ? "0 s" : sec === 60 ? `${LAUNCH_WINDOW_S} s` : `${sec}`}
              </text>
            ))}
            <line x1={LEFT} x2={LEFT} y1={TOP - 6} y2={height - 6} className={s.zero} />
          </g>
          <g className={s.months} aria-hidden="true">
            {months.map((m) => (
              <g key={m.label}>
                <line x1={6} x2={6} y1={m.y - 3} y2={m.end + 3} className={s.monthRule} />
                <text x={12} y={m.y + 3}>
                  {m.label}
                </text>
              </g>
            ))}
          </g>
          {drawn?.map((d) => (
            <g
              key={d.row.token}
              className={`${s.row} ${hover === d.i ? s.rowOn : ""}`}
              style={{ ["--i" as string]: d.i }}
              onMouseEnter={() => setHover(d.i)}
              onClick={() => pick(d.row.token)}
            >
              <rect x={LEFT - 4} y={d.y - PITCH / 2} width={W - LEFT + 4} height={PITCH} className={s.hit} />
              <line x1={LEFT} x2={W - RIGHT} y1={d.y} y2={d.y} className={s.base} />
              {d.ink && <path d={d.ink} className={s.ink} />}
              {d.red && <path d={d.red} className={s.red} />}
              {d.caps.map((c, k) => (
                <circle key={k} cx={c.cx} cy={c.cy} r={1.5} className={s.cap} />
              ))}
            </g>
          ))}
        </svg>
      </div>
      <figcaption className={s.caption}>
        <span className={s.key}>
          <span>
            <i className={s.keyRed} aria-hidden="true" />
            regulars
          </span>
          <span>
            <i className={s.keyInk} aria-hidden="true" />
            other first-minute buyers
          </span>
          <span>
            <i className={s.keyCap} aria-hidden="true" />
            the one wallet
          </span>
        </span>
        <span>
          The {fact("regular_top_launches")} launches in which one regular bought
          {first && last ? (
            <>
              , <span className={s.nowrap}>{day(first.t0)}</span> to <span className={s.nowrap}>{day(last.t0)}</span>
            </>
          ) : null}
          , one row each, the first {LAUNCH_WINDOW_S} seconds read from the Solana chain. {fact("hero_buys")} first-minute buys;{" "}
          {fact("hero_regular_share")} were made by regulars.
        </span>
        <span className={s.readout} aria-live="polite">
          {hover !== null && sheet
            ? `${day(sheet.rows[hover].t0)} · core ${sheet.rows[hover].core} · ${sheet.rows[hover].buys.length} first-minute buys, ${
                sheet.rows[hover].buys.filter((b) => b[2] > 0).length
              } by regulars · select to check this token`
            : "Point at a row to read it; select it to check that token."}
        </span>
      </figcaption>
    </figure>
  );
}
