"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Hist, LaunchDoc } from "@/lib/launch";
import { int, pct, usdPow10 } from "@/lib/format";
import { BADGE_MEDIAN_BUY_MAX_USD } from "@/lib/rules";

// The brand's two marks (owner's brief, 9 Dec 2026): the confirmed groups pooled in solid amber (amber always means
// regulars), group 1, the largest group, in hollow light-blue outlines (everyone else). On a panel #161B23: amber 8.5:1,
// light blue 9.6:1; the two differ by fill as well as colour, and the legend names both. Square bars, no shadows.
// Styles: the lchart / lc classes (app/globals.css), set for the dark brand in app/methods/methods.module.css (.chart).
const C_REF = "var(--blue)";
const C_CONF = "var(--amber)";

const H = 196;
const M = { top: 22, right: 10, bottom: 26, left: 40 };
const MAX_BAR = 14;
const GAP = 3;
const OUTLINE = 1.5; // hollow bars: outline width
const OUTLINE_MIN_W = 5; // narrower than this, a hollow bar is drawn solid so it stays visible

type Series = { key: string; label: string; short: string; color: string; hollow: boolean; hist: Hist };

/** Bin edge in USD with two significant digits ($0.032, $3.2, $320, $3,200). */
function usdEdge(log10: number): string {
  const v = Number((10 ** log10).toPrecision(2));
  return `$${v.toLocaleString("en-US", { maximumFractionDigits: 12 })}`;
}

/** Legend and tooltip key: a small square, solid or outlined like the series' bars. */
function Key({ s }: { s: Series }) {
  return (
    <span
      className="lchart-key"
      style={s.hollow ? { background: "transparent", border: `${OUTLINE}px solid ${s.color}` } : { background: s.color }}
      aria-hidden="true"
    />
  );
}

/**
 * First-minute buy sizes: share of buys per half-decade bin of USD (log scale), the confirmed groups pooled against the
 * largest group. One axis (share of each series' buys), so the two compare whatever their sizes.
 */
export default function LaunchChart({ doc }: { doc: LaunchDoc }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(460);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(260, Math.floor(el.clientWidth))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const series = useMemo(() => {
    const out: Series[] = [];
    const c = doc.groups.confirmed;
    if (c && c.n > 0) {
      out.push({ key: "confirmed", label: `Confirmed groups (${c.cores.length}), pooled`, short: "confirmed groups", color: C_CONF, hollow: false, hist: c });
    }
    const r = doc.groups.reference;
    if (r && r.n > 0)
      out.push({ key: "reference", label: `Group ${r.core_id}, the largest group`, short: `group ${r.core_id}`, color: C_REF, hollow: true, hist: r });
    return out;
  }, [doc]);

  const geo = useMemo(() => {
    if (!series.length) return null;
    const edges = series[0].hist.edges_log10_usd;
    const nb = edges.length - 1;
    if (series.some((s) => s.hist.counts.length !== nb || s.hist.edges_log10_usd.length !== edges.length)) return null;
    let lo = nb;
    let hi = -1;
    for (const s of series)
      s.hist.counts.forEach((c, i) => {
        if (c > 0) {
          lo = Math.min(lo, i);
          hi = Math.max(hi, i);
        }
      });
    if (hi < 0) return null;
    // widen to whole decades so the axis starts and ends on a labelled power of ten
    const e0 = Math.floor(edges[lo] + 1e-9);
    const e1 = Math.ceil(edges[hi + 1] - 1e-9);
    let i0 = edges.findIndex((e) => e >= e0 - 1e-9);
    let i1 = nb;
    for (let i = nb; i >= 0; i--)
      if (edges[i] <= e1 + 1e-9) {
        i1 = i;
        break;
      }
    if (i0 < 0 || i0 > lo) i0 = lo;
    if (i1 < hi + 1) i1 = hi + 1;
    const shares = series.map((s) => s.hist.counts.map((c) => c / s.hist.n));
    let max = 0;
    for (const sh of shares) for (let i = i0; i < i1; i++) max = Math.max(max, sh[i]);
    const step = max > 0.3 ? 0.1 : max > 0.12 ? 0.05 : max > 0.05 ? 0.02 : 0.01;
    const yMax = Math.max(step, Math.ceil(max / step - 1e-9) * step);
    return { edges, i0, i1, shares, yMax, step };
  }, [series]);

  if (!series.length || !geo) return <p className="dim small">No first-minute buys in this build of the data.</p>;

  const { edges, i0, i1, shares, yMax, step } = geo;
  const iw = w - M.left - M.right;
  const ih = H - M.top - M.bottom;
  const x = (e: number) => M.left + ((e - edges[i0]) / (edges[i1] - edges[i0])) * iw;
  const y = (v: number) => M.top + ih - (v / yMax) * ih;
  const base = M.top + ih;
  const bins = Array.from({ length: i1 - i0 }, (_, k) => i0 + k);
  const yTicks = Array.from({ length: Math.round(yMax / step) + 1 }, (_, k) => k * step);
  const kStep = w < 420 ? 2 : 1;
  const xTicks: number[] = [];
  for (let k = Math.ceil(edges[i0]); k <= Math.floor(edges[i1]); k++) if (k % kStep === 0) xTicks.push(k);
  const oneUsd = Math.log10(BADGE_MEDIAN_BUY_MAX_USD);
  const showRule = oneUsd >= edges[i0] && oneUsd <= edges[i1];

  const barW = (i: number) => {
    const bw = x(edges[i + 1]) - x(edges[i]);
    return Math.max(2, Math.min(MAX_BAR, (bw - 4 - GAP * (series.length - 1)) / series.length));
  };
  const barX = (i: number, k: number) => {
    const bw = x(edges[i + 1]) - x(edges[i]);
    const b = barW(i);
    const gw = series.length * b + GAP * (series.length - 1);
    return x(edges[i]) + (bw - gw) / 2 + k * (b + GAP);
  };

  // direct labels at each series' peak, dropped when they would collide (the legend still names both)
  const peaks = series.map((s, k) => {
    let best = i0;
    for (let i = i0; i < i1; i++) if (shares[k][i] > shares[k][best]) best = i;
    const cx = barX(best, k) + barW(best) / 2;
    return { k, i: best, cx: Math.min(w - M.right - 52, Math.max(M.left + 52, cx)), cy: y(shares[k][best]) - 7 };
  });
  const labelsFit = peaks.every((p, a) => peaks.every((q, b) => a === b || Math.abs(p.cx - q.cx) > 120));

  const summary = series
    .map((s, k) => `${s.label}: most buys (${pct(shares[k][peaks[k].i])}) between ${usdEdge(edges[peaks[k].i])} and ${usdEdge(edges[peaks[k].i + 1])}`)
    .join("; ");

  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Escape") return;
    e.preventDefault();
    if (e.key === "Escape") return setActive(null);
    const cur = active ?? (e.key === "ArrowRight" ? i0 - 1 : i1);
    setActive(Math.min(i1 - 1, Math.max(i0, cur + (e.key === "ArrowRight" ? 1 : -1))));
  };

  const tipLeft = active !== null ? Math.min(w - 200, Math.max(0, (x(edges[active]) + x(edges[active + 1])) / 2 - 100)) : 0;
  const zeros = series.filter((s) => s.hist.zero > 0);

  return (
    <div className="lchart">
      <ul className="lchart-legend">
        {series.map((s) => (
          <li key={s.key}>
            <Key s={s} />
            {s.label} <span className="dim">· {int(s.hist.n)} buys</span>
          </li>
        ))}
      </ul>
      <div className="lchart-plot" ref={wrap}>
        <svg
          width={w}
          height={H}
          viewBox={`0 0 ${w} ${H}`}
          role="img"
          aria-label={`Share of first-minute buys by size in USD, log scale. ${summary}. Use the left and right arrow keys to read each size range.`}
          tabIndex={0}
          onKeyDown={onKey}
          onBlur={() => setActive(null)}
          onMouseLeave={() => setActive(null)}
        >
          {yTicks.map((v) => (
            <g key={v}>
              <line x1={M.left} x2={w - M.right} y1={y(v)} y2={y(v)} className={v === 0 ? "lc-base" : "lc-grid"} />
              <text x={M.left - 6} y={y(v)} dy="0.32em" textAnchor="end" className="lc-tick">
                {pct(v, 0)}
              </text>
            </g>
          ))}
          {xTicks.map((k) => (
            <text key={k} x={x(k)} y={base + 17} textAnchor="middle" className="lc-tick">
              {usdPow10(k)}
            </text>
          ))}
          {active !== null && (
            <rect x={x(edges[active])} y={M.top - 4} width={x(edges[active + 1]) - x(edges[active])} height={ih + 4} className="lc-hover" />
          )}
          {showRule && <line x1={x(oneUsd)} x2={x(oneUsd)} y1={M.top - 8} y2={base} className="lc-rule" />}
          {bins.map((i) =>
            series.map((s, k) => {
              const v = shares[k][i];
              if (!(v > 0)) return null;
              const top = Math.min(base - 1, y(v));
              const bx = barX(i, k);
              const bw = barW(i);
              if (s.hollow && bw >= OUTLINE_MIN_W && base - top >= 2 * OUTLINE) {
                // outline inside the bar's box, so hollow and solid bars of the same share are the same size
                const o = OUTLINE / 2;
                return (
                  <rect key={`${s.key}-${i}`} x={bx + o} y={top + o} width={bw - OUTLINE} height={base - top - o} fill="none" stroke={s.color} strokeWidth={OUTLINE} />
                );
              }
              return <rect key={`${s.key}-${i}`} x={bx} y={top} width={bw} height={base - top} fill={s.color} stroke="var(--text)" strokeWidth={1} />;
            }),
          )}
          {labelsFit &&
            peaks.map((p) => (
              <text key={p.k} x={p.cx} y={Math.max(12, p.cy)} textAnchor="middle" className="lc-direct">
                {series[p.k].short}
              </text>
            ))}
          {bins.map((i) => (
            <rect
              key={`hit-${i}`}
              x={x(edges[i])}
              y={M.top - 4}
              width={x(edges[i + 1]) - x(edges[i])}
              height={ih + M.bottom}
              fill="transparent"
              onMouseEnter={() => setActive(i)}
            />
          ))}
        </svg>
        {active !== null && (
          <div className="lchart-tip" style={{ left: tipLeft }} role="status">
            <div className="lchart-tip-h">
              {usdEdge(edges[active])} to {usdEdge(edges[active + 1])}
            </div>
            {series.map((s, k) => (
              <div key={s.key} className="lchart-tip-row">
                <Key s={s} />
                <span>{s.short}</span>
                <b>{pct(shares[k][active])}</b>
                <span className="dim">{int(s.hist.counts[active])}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      {zeros.length > 0 && (
        <p className="dim small">
          {zeros.map((s) => `${int(s.hist.zero)} ${s.short} buys at $0`).join(", ")} are counted in the shares but not drawn.
        </p>
      )}
      <details className="lchart-table">
        <summary>Show as a table</summary>
        <table className="kv">
          <thead>
            <tr>
              <th>first-minute buy</th>
              {series.map((s) => (
                <th key={s.key} className="num">
                  {s.short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bins.map((i) => (
              <tr key={i}>
                <td>
                  {usdEdge(edges[i])} to {usdEdge(edges[i + 1])}
                </td>
                {series.map((s, k) => (
                  <td key={s.key} className="num">
                    {pct(shares[k][i])} <span className="dim">({int(s.hist.counts[i])})</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
