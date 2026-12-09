"use client";

// The landing's signature: a helicorder sheet. One ruled row per launch in which the regular seen on the most read launches
// bought (data from analysis/n18_hero.py, /data/hero_helicorder.json), each row that launch's first 60 seconds read from the
// chain. Every first-minute buy is a needle stroke (components/observatory/needle.ts: height = buy size on a log scale,
// alternating up and down like a pen trace). Regulars' strokes are in recording red; the one wallet's buy in each row is a
// ringed red mark on the baseline, joined row to row by a red thread, so its 67 launches read as one path down the sheet.
// Rows draw in on load like a pen. The sheet is one control: pointer, touch or arrow keys pick a row, the readout names it
// and offers the check for that launch's token.

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { fact } from "@/lib/facts";
import { LAUNCH_WINDOW_S } from "@/lib/rules";
import { CHECK_EVENT } from "@/components/lookup/LookupBox";
import { needleFrac } from "./needle";
import s from "./Helicorder.module.css";

type Buy = [second: number, usd: number, kind: 0 | 1 | 2];
type Row = { token: string; core: number; t0: number; buys: Buy[] };
type Sheet = { wallet: string; launches: number; buys: number; rows: Row[] };

const W = 760; // drawing width in user units
const LEFT = 46; // month gutter
const RIGHT = 14;
const TOP = 34; // axis band
const PITCH = 8.2; // row spacing
const AMP = 3.9; // full swing either side of a row's baseline

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "8 Sep 2026", the site's date form (UTC). */
function day(t0: number): string {
  const d = new Date(t0 * 1000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
const monthOf = (t0: number) => new Date(t0 * 1000).getUTCMonth();
const rowY = (i: number) => TOP + 8 + i * PITCH;

/** Ask the landing's check for a token (LookupBox listens); elsewhere, open the check page. */
function pick(token: string) {
  if (document.getElementById("lookup-slot")) window.dispatchEvent(new CustomEvent(CHECK_EVENT, { detail: token }));
  else window.location.assign(new URL(`/lookup/?token=${encodeURIComponent(token)}`, window.location.origin).href);
}

export default function Helicorder() {
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState<number | null>(null);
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

  const n = sheet?.rows.length ?? 0;
  const span = W - LEFT - RIGHT;
  const x = (sec: number) => LEFT + (Math.min(Math.max(sec, 0), LAUNCH_WINDOW_S) / LAUNCH_WINDOW_S) * span;

  const drawn = useMemo(() => {
    if (!sheet) return null;
    return sheet.rows.map((row, i) => {
      const y = rowY(i);
      let ink = "";
      let red = "";
      let mark: { x: number; y: number } | null = null;
      row.buys.forEach(([sec, usd, kind], j) => {
        const a = needleFrac(usd) * AMP * (j % 2 === 0 ? -1 : 1);
        const seg = `M${x(sec).toFixed(1)} ${y.toFixed(1)}l0 ${a.toFixed(2)}`;
        if (kind === 0) ink += seg;
        else red += seg;
        if (kind === 2 && !mark) mark = { x: x(sec), y };
      });
      return { i, y, row, ink, red, mark: mark as { x: number; y: number } | null };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet]);

  // the one wallet's thread: its first buy in each row, row to row
  const thread = useMemo(() => {
    if (!drawn) return "";
    const pts = drawn.filter((d) => d.mark).map((d) => `${d.mark!.x.toFixed(1)},${d.mark!.y.toFixed(1)}`);
    return pts.length ? `M${pts.join("L")}` : "";
  }, [drawn]);

  const height = (sheet ? rowY(n - 1) : rowY(66)) + 14;

  // margin: each month's name beside its first row, like the hour marks on a drum sheet
  const months = useMemo(() => {
    if (!sheet) return [];
    const out: { y: number; label: string }[] = [];
    sheet.rows.forEach((r, i) => {
      if (!i || monthOf(sheet.rows[i - 1].t0) !== monthOf(r.t0)) out.push({ y: rowY(i), label: MONTHS[monthOf(r.t0)] });
    });
    return out.map((m, k) => ({ ...m, end: k + 1 < out.length ? out[k + 1].y - PITCH : rowY(sheet.rows.length - 1) }));
  }, [sheet]);
  const first = sheet?.rows[0];
  const last = sheet?.rows[n - 1];

  /** The row under a pointer: its height on the sheet mapped to the nearest row (rows are a few pixels tall). */
  const rowAt = (clientY: number): number | null => {
    const el = svgRef.current;
    if (!el || !n) return null;
    const r = el.getBoundingClientRect();
    const yv = ((clientY - r.top) / r.height) * height;
    return Math.min(n - 1, Math.max(0, Math.round((yv - rowY(0)) / PITCH)));
  };
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "mouse") setActive(rowAt(e.clientY));
  };
  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    pointerKind.current = e.pointerType;
    if (e.pointerType !== "mouse") setActive(rowAt(e.clientY)); // touch and pen: the first tap selects, the readout checks
  };
  const onClick = () => {
    if (pointerKind.current === "mouse" && active !== null && sheet) pick(sheet.rows[active].token);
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
      pick(sheet.rows[active].token);
    }
  };

  const label = `Sheet of first minutes: the first ${LAUNCH_WINDOW_S} seconds of ${fact("regular_top_launches")} launches in which one regular bought, read from the Solana chain; ${fact("hero_buys")} first-minute buys, ${fact("hero_regular_share")} of them by regulars (red).`;
  const ar = active !== null && sheet ? sheet.rows[active] : null;

  return (
    <figure className={s.figure}>
      <div className={s.paper}>
        {failed && <p className={s.note}>The sheet could not be loaded.</p>}
        <svg
          ref={svgRef}
          className={s.svg}
          viewBox={`0 0 ${W} ${height}`}
          role="group"
          aria-roledescription="launch sheet"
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
          {/* chart-paper ruling every 5 seconds; red time marks every 10 at the top and foot of the sheet */}
          <g aria-hidden="true">
            {Array.from({ length: 13 }, (_, k) => k * 5).map((sec) => (
              <line key={sec} x1={x(sec)} x2={x(sec)} y1={TOP - 4} y2={height - 6} className={sec % 10 === 0 ? s.ruleMajor : s.ruleMinor} />
            ))}
            {Array.from({ length: 7 }, (_, k) => k * 10).map((sec) => (
              <g key={sec}>
                <line x1={x(sec)} x2={x(sec)} y1={TOP - 4} y2={TOP + 2} className={s.tick} />
                <line x1={x(sec)} x2={x(sec)} y1={height - 12} y2={height - 6} className={s.tick} />
              </g>
            ))}
          </g>
          <g className={s.axis} aria-hidden="true">
            {[0, 10, 20, 30, 40, 50, 60].map((sec) => (
              <text key={sec} x={x(sec)} y={TOP - 12} textAnchor={sec === 0 ? "start" : sec === 60 ? "end" : "middle"}>
                {sec === 0 ? "0 s" : sec === 60 ? `${LAUNCH_WINDOW_S} s` : `${sec}`}
              </text>
            ))}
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
          {ar && active !== null && <rect x={LEFT - 4} y={rowY(active) - PITCH / 2} width={W - LEFT + 4 - RIGHT + 4} height={PITCH} className={s.rowOn} />}
          <g aria-hidden="true">
            {drawn?.map((d) => (
              <g key={d.row.token} className={s.row} style={{ ["--i" as string]: d.i }}>
                <line x1={LEFT} x2={W - RIGHT} y1={d.y} y2={d.y} className={s.base} />
                {d.ink && <path d={d.ink} className={s.ink} />}
                {d.red && <path d={d.red} className={s.red} />}
              </g>
            ))}
            {thread && <path d={thread} pathLength={1} className={s.thread} />}
            {drawn?.map((d) =>
              d.mark ? <circle key={d.row.token} cx={d.mark.x} cy={d.mark.y} r={2.4} className={s.mark} style={{ ["--i" as string]: d.i }} /> : null,
            )}
          </g>
          <line x1={LEFT} x2={LEFT} y1={TOP - 6} y2={height - 6} className={s.zero} aria-hidden="true" />
        </svg>
      </div>
      <figcaption className={s.caption}>
        <span className={s.key}>
          <span>
            <i className={s.keyMark} aria-hidden="true" />
            the one wallet, row to row
          </span>
          <span>
            <i className={s.keyRed} aria-hidden="true" />
            other regulars
          </span>
          <span>
            <i className={s.keyInk} aria-hidden="true" />
            other first-minute buyers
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
          {fact("hero_regular_share")} were made by regulars.{" "}
          {sheet && <a href={`/wallet/?address=${encodeURIComponent(sheet.wallet)}`}>This wallet&apos;s record</a>}
        </span>
        <span className={s.readout} aria-live="polite">
          <span id={helpId} className={ar ? s.srOnly : undefined}>
            Point at a row, tap it, or focus the sheet and use the arrow keys to read a launch; Enter checks its token.
          </span>
          {ar && (
            <>
              <span>
                {day(ar.t0)} · core {ar.core} · {ar.buys.length} first-minute buys, {ar.buys.filter((b) => b[2] > 0).length} by regulars
              </span>
              <button type="button" className={s.checkBtn} onClick={() => pick(ar.token)}>
                Check this token
              </button>
            </>
          )}
        </span>
      </figcaption>
    </figure>
  );
}
