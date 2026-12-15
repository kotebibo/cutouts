"use client";

// "The regular seen most" (How it works, app/methods/page.tsx): one row per launch where the regular seen on the most
// read launches was among the first-minute buyers (data from analysis/n18_hero.py, /data/hero_helicorder.json), each row
// that launch's first 60 seconds read from the chain. Every first-minute buy is a dot at its second (spread across that
// second; block times resolve one second), its size the buy in USD on the site's log scale (./needle.ts usdLogFrac). The
// brand's dot grammar (components/ui/DotChart.tsx): regulars are solid amber dots, new faces hollow light-blue rings. The
// one wallet's buy in each row is a larger amber dot, joined row to row by an amber thread, so its launches read as one
// path down the chart. The chart is drawn at its own width in CSS pixels, so dots keep their size on a phone. It is one
// control: pointer, touch or arrow keys pick a row; the readout names it and links to that token's page.

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { fact, factValue } from "@/lib/facts";
import { LAUNCH_WINDOW_S } from "@/lib/rules";
import { groupHref } from "@/lib/groups";
import { tokenHref } from "@/lib/copy";
import { hash01, usdLogFrac } from "./needle";
import { F } from "@/lib/Fact";
import s from "./Helicorder.module.css";

type Buy = [second: number, usd: number, kind: 0 | 1 | 2];
type Row = { token: string; core: number; t0: number; buys: Buy[] };
type Sheet = { wallet: string; launches: number; buys: number; rows: Row[] };

const LEFT = 44; // month labels
const RIGHT = 16; // room for the last tick label
const TOP = 28; // tick labels
const BOTTOM = 8;
const PITCH = 10; // row spacing, px, up to PITCH_ROWS rows
const PITCH_ROWS = 90;
/** Row spacing for n rows: PITCH up to PITCH_ROWS rows, then smaller (at least 4 px) so the chart stays about as tall as
 *  90 rows; dots scale with it (15 Dec: the regular seen most has 277 launches after every group was read). */
const pitchFor = (n: number) => (n <= PITCH_ROWS ? PITCH : Math.max(4, (PITCH * PITCH_ROWS) / n));
const R_MIN = 1.7; // a buy of $0.0001 or less
const R_MAX = 4.4; // $1,000 or more: under half the row spacing, so rows never touch
const R_MARK = 4.8; // the one wallet's buy
const RING = 1.1; // new faces: ring width
const DOMAIN_S = LAUNCH_WINDOW_S + 1; // second 60 gets its own slot, as in the dot chart

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "8 Sep 2026", the site's date form (UTC). */
function day(t0: number): string {
  const d = new Date(t0 * 1000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
const monthOf = (t0: number) => new Date(t0 * 1000).getUTCMonth();
const rowY = (i: number, p: number) => TOP + p / 2 + i * p;
const f1 = (v: number) => v.toFixed(1);
/** A full circle as two arcs, so a row's dots of one kind draw as one path. */
const disc = (cx: number, cy: number, r: number) =>
  `M${f1(cx - r)} ${f1(cy)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0`;
const open = (token: string) => window.location.assign(tokenHref(token));

export default function Helicorder() {
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [w, setW] = useState(720);
  const plotRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pointerKind = useRef<string>("mouse");
  const helpId = useId();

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

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(280, Math.floor(el.clientWidth))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = sheet?.rows.length ?? 0;
  const pitch = pitchFor(sheet ? n : factValue("regular_top_launches"));
  const k = pitch / PITCH; // dot sizes scale with the rows
  const span = w - LEFT - RIGHT;
  const x = (sec: number) => LEFT + (Math.min(Math.max(sec, 0), DOMAIN_S) / DOMAIN_S) * span;

  const drawn = useMemo(() => {
    if (!sheet) return null;
    const xs = (sec: number) => LEFT + (Math.min(Math.max(sec, 0), DOMAIN_S) / DOMAIN_S) * (w - LEFT - RIGHT);
    return sheet.rows.map((row, i) => {
      const y = rowY(i, pitch);
      let rings = "";
      let dots = "";
      let mark: { x: number; y: number } | null = null;
      row.buys.forEach(([sec, usd, kind], j) => {
        const cx = xs(Math.min(LAUNCH_WINDOW_S, Math.max(0, sec)) + 0.1 + hash01(j, i) * 0.8);
        const r = (R_MIN + usdLogFrac(usd) * (R_MAX - R_MIN)) * k;
        if (kind === 0) rings += disc(cx, y, Math.max(1.2 * k, r - (RING * k) / 2));
        else if (kind === 2 && !mark) mark = { x: cx, y };
        else dots += disc(cx, y, r);
      });
      return { i, y, row, rings, dots, mark: mark as { x: number; y: number } | null };
    });
  }, [sheet, w, pitch, k]);

  // the one wallet's thread: its first buy in each row, row to row; left out when the rows are packed (over PITCH_ROWS),
  // where it would cross the chart from side to side between neighbouring rows
  const dense = (sheet ? n : 0) > PITCH_ROWS;
  const thread = useMemo(() => {
    if (!drawn || dense) return "";
    const pts = drawn.filter((d) => d.mark).map((d) => `${f1(d.mark!.x)},${f1(d.mark!.y)}`);
    return pts.length ? `M${pts.join("L")}` : "";
  }, [drawn, dense]);

  const rows = sheet ? n : factValue("regular_top_launches");
  const height = TOP + rows * pitch + BOTTOM;

  // left margin: each month's name beside its first row, with a rule down its rows
  const months = useMemo(() => {
    if (!sheet) return [];
    const out: { y: number; label: string }[] = [];
    sheet.rows.forEach((r, i) => {
      if (!i || monthOf(sheet.rows[i - 1].t0) !== monthOf(r.t0)) out.push({ y: rowY(i, pitch), label: MONTHS[monthOf(r.t0)] });
    });
    const ruled = out.map((m, j) => ({ ...m, end: j + 1 < out.length ? out[j + 1].y - pitch : rowY(sheet.rows.length - 1, pitch) }));
    // a month's name only where it does not overlap the one above (packed rows); its rule is kept
    let lastY = -Infinity;
    return ruled.map((m) => {
      const show = m.y - lastY >= 12;
      if (show) lastY = m.y;
      return { ...m, show };
    });
  }, [sheet, pitch]);
  const first = sheet?.rows[0];
  const last = sheet?.rows[n - 1];
  const ticks = w < 480 ? [0, 30, 60] : [0, 10, 20, 30, 40, 50, 60];

  /** The row under a pointer: its height on the chart mapped to the nearest row. */
  const rowAt = (clientY: number): number | null => {
    const el = svgRef.current;
    if (!el || !n) return null;
    const r = el.getBoundingClientRect();
    const yv = ((clientY - r.top) / r.height) * height;
    return Math.min(n - 1, Math.max(0, Math.round((yv - rowY(0, pitch)) / pitch)));
  };
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "mouse") setActive(rowAt(e.clientY));
  };
  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    pointerKind.current = e.pointerType;
    if (e.pointerType !== "mouse") setActive(rowAt(e.clientY)); // touch and pen: the first tap selects, the readout opens
  };
  const onClick = () => {
    if (pointerKind.current === "mouse" && active !== null && sheet) open(sheet.rows[active].token);
  };
  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    if (!n) return;
    const cur = active ?? -1;
    const to =
      e.key === "ArrowDown" ? Math.min(n - 1, cur + 1) : e.key === "ArrowUp" ? Math.max(0, cur - 1) : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (to !== null) {
      e.preventDefault();
      setActive(to);
    } else if ((e.key === "Enter" || e.key === " ") && active !== null && sheet) {
      e.preventDefault();
      open(sheet.rows[active].token);
    }
  };

  const label = `Chart of first minutes: one row for each of the ${fact("regular_top_launches")} launches where one regular was among the first-minute buyers, the first ${LAUNCH_WINDOW_S} seconds of each read from the Solana chain; ${fact("hero_buys")} first-minute buys, ${fact("hero_regular_share")} of them by regulars (solid yellow dots).`;
  const ar = active !== null && sheet ? sheet.rows[active] : null;

  return (
    <figure className={s.figure}>
      <div className={s.panel} aria-busy={!sheet && !failed}>
        {failed && <p className={s.note}>The chart could not be loaded.</p>}
        <div ref={plotRef} className={s.plot}>
          <svg
            ref={svgRef}
            className={s.svg}
            viewBox={`0 0 ${w} ${height}`}
            role="group"
            aria-roledescription="launch chart"
            aria-label={label}
            aria-describedby={helpId}
            tabIndex={0}
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
            onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
            onClick={onClick}
            onKeyDown={onKeyDown}
            onFocus={() => active === null && n && setActive(0)}
          >
            <g aria-hidden="true">
              {[0, 10, 20, 30, 40, 50, 60].map((sec) => (
                <line key={sec} x1={x(sec)} x2={x(sec)} y1={TOP - 6} y2={height - BOTTOM} className={sec === 0 ? s.zero : s.guide} />
              ))}
            </g>
            <g className={s.axis} aria-hidden="true">
              {ticks.map((sec) => (
                <text key={sec} x={x(sec)} y={TOP - 12} textAnchor={sec === 0 ? "start" : "middle"}>
                  {sec === 0 ? "0 s" : sec === LAUNCH_WINDOW_S ? `${LAUNCH_WINDOW_S} s` : `${sec}`}
                </text>
              ))}
            </g>
            <g className={s.months} aria-hidden="true">
              {months.map((m) => (
                <g key={`${m.label}-${m.y}`}>
                  <line x1={LEFT - 10} x2={LEFT - 10} y1={m.y - 3} y2={m.end + 3} className={s.monthRule} />
                  {m.show && (
                    <text x={0} y={m.y + 4}>
                      {m.label}
                    </text>
                  )}
                </g>
              ))}
            </g>
            {ar && active !== null && (
              <rect x={LEFT - 4} y={rowY(active, pitch) - pitch / 2} width={w - LEFT - RIGHT + 8} height={pitch} rx={2} className={s.rowOn} />
            )}
            <g aria-hidden="true">
              {drawn?.map((d) => (
                <g key={`${d.i}-${d.row.token}`} className={s.row} style={{ ["--i" as string]: d.i }}>
                  {d.rings && <path d={d.rings} className={s.ring} />}
                  {d.dots && <path d={d.dots} className={s.dot} />}
                </g>
              ))}
              {thread && <path d={thread} pathLength={1} className={`${s.thread} ${s.threadCut}`} />}
              {thread && <path d={thread} pathLength={1} className={s.thread} />}
              {drawn?.map((d) =>
                d.mark ? (
                  <circle key={`${d.i}-${d.row.token}`} cx={d.mark.x} cy={d.mark.y} r={R_MARK * Math.max(k, 0.6)} className={s.mark} style={{ ["--i" as string]: d.i }} />
                ) : null,
              )}
            </g>
          </svg>
        </div>
      </div>
      <figcaption className={s.caption}>
        <ul className={s.key} aria-label="Key">
          <li>
            {dense ? (
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                <circle cx="6" cy="6" r="4.5" fill="var(--text)" />
              </svg>
            ) : (
              <svg width="28" height="12" viewBox="0 0 28 12" aria-hidden="true">
                <line x1="5" x2="23" y1="6" y2="6" stroke="var(--text)" strokeWidth="1.5" />
                <circle cx="5" cy="6" r="4.5" fill="var(--text)" />
                <circle cx="23" cy="6" r="4.5" fill="var(--text)" />
              </svg>
            )}
            {dense ? "the one wallet's first buy" : "the one wallet, row to row"}
          </li>
          <li>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <circle cx="6" cy="6" r="4.5" fill="var(--amber)" stroke="var(--text)" strokeWidth="0.8" />
            </svg>
            other regulars
          </li>
          <li>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <circle cx="6" cy="6" r="4" fill="none" stroke="var(--blue)" strokeWidth="1.5" />
            </svg>
            new faces
          </li>
        </ul>
        <p className={s.text}>
          The <F k="regular_top_launches" /> launches where one regular was among the first-minute buyers
          {first && last ? (
            <>
              , <span className={s.nowrap}>{day(first.t0)}</span> to <span className={s.nowrap}>{day(last.t0)}</span>
            </>
          ) : null}
          , one row each: the first {LAUNCH_WINDOW_S} seconds of each, read from the Solana chain. A dot&apos;s size is the buy in
          USD, on a log scale. <F k="hero_buys" /> first-minute buys; <F k="hero_regular_share" /> were made by regulars.{" "}
          {sheet && <a href={`/wallet/?address=${encodeURIComponent(sheet.wallet)}`}>This wallet&apos;s record</a>}
        </p>
        <p className={s.readout} aria-live="polite">
          <span id={helpId} className={ar ? s.srOnly : undefined}>
            Point at a row, tap it, or focus the chart and use the arrow keys to read a launch; Enter opens its token.
          </span>
          {ar && (
            <>
              <span>
                {day(ar.t0)} · <a href={groupHref(ar.core)}>group {ar.core}</a> · {ar.buys.length} first-minute buys,{" "}
                {ar.buys.filter((b) => b[2] > 0).length} by regulars
              </span>
              <a className={`btn btn-quiet ${s.open}`} href={tokenHref(ar.token)}>
                Check this token
              </a>
            </>
          )}
        </p>
      </figcaption>
    </figure>
  );
}
