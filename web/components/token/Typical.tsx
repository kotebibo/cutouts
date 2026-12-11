"use client";

// "Against a typical launch": where this token sits among group 1's launches read from the chain (the general crowd;
// web/public/data/core1_launches.json). One row per measure: a scale, group 1's middle half as a band, its median as a
// tick, this token as a marker. Neutral inks only: amber stays the regulars' colour.

import type { Core1Launches } from "@/components/lookup/Core1Range";
import { intText, shareText } from "@/components/lookup/fmt";
import type { LookupResult } from "@/components/lookup/types";
import { fixedPy } from "@/lib/format";
import { BADGE_MEDIAN_BUY_MAX_USD } from "@/lib/rules";
import HowToRead from "@/components/ui/HowToRead";
import s from "./token.module.css";

const med1 = (v: number) => fixedPy(v, 1);

function Row({
  title,
  pos,
  value,
  band,
  median,
  typical,
  ticks,
}: {
  title: string;
  pos: (v: number) => number;
  value: number;
  band: [number, number];
  median: number;
  typical: React.ReactNode;
  ticks: { v: number; t: string }[];
}) {
  const pc = (v: number) => Math.min(100, Math.max(0, pos(v) * 100));
  const p = (v: number) => `${pc(v)}%`;
  return (
    <div className={s.tyRow}>
      <div className={s.tyHead}>
        <h3 className={s.tyTitle}>{title}</h3>
        <p className={s.tyTypical}>{typical}</p>
      </div>
      <svg className={s.tyScale} width="100%" height="44" aria-hidden="true" focusable="false">
        <line x1="0" x2="100%" y1="14" y2="14" className={s.tyTrack} />
        <rect x={p(band[0])} y="6" width={`${Math.max(0.6, pc(band[1]) - pc(band[0]))}%`} height="16" className={s.tyBand} />
        <line x1={p(median)} x2={p(median)} y1="3" y2="25" className={s.tyMedian} />
        <line x1={p(value)} x2={p(value)} y1="0" y2="28" className={s.tyMark} />
        {ticks.map((t, i) => (
          <text key={t.t} x={p(t.v)} y="42" className={s.tyTick} textAnchor={i === 0 ? "start" : i === ticks.length - 1 ? "end" : "middle"}>
            {t.t}
          </text>
        ))}
      </svg>
    </div>
  );
}

export default function Typical({ r, core1 }: { r: LookupResult; core1: Core1Launches | null }) {
  const fm = r.first_minute;
  if (fm.status !== "ok" || !core1) return null;
  const buyers = fm.buyers ?? 0;
  const share = fm.share_buys_under_1usd;
  const sh = core1.share_under_1usd;
  // buyers on a log scale from 1 to 1,000 (most launches have a handful; the busiest a few hundred)
  const top = Math.max(1000, buyers);
  const logPos = (v: number) => Math.log10(Math.max(1, v)) / Math.log10(top);
  return (
    <section className={s.typical} aria-labelledby="lk-typ">
      <div className={s.secHead}>
        <h2 id="lk-typ" className={s.h2}>
          Against a typical launch
        </h2>
        <HowToRead>
          <p>
            Group 1&apos;s {intText(core1.launches)} launches read from the chain: the band is the middle half, the tick the
            median, the heavy ink mark this token.
          </p>
        </HowToRead>
      </div>
      <Row
        title={`First-minute buyers: ${intText(buyers)}`}
        pos={logPos}
        value={buyers}
        band={[core1.buyers.p25, core1.buyers.p75]}
        median={core1.buyers.median}
        typical={
          <>
            Typical launch: {med1(core1.buyers.median)} (middle half {med1(core1.buyers.p25)} to {med1(core1.buyers.p75)})
          </>
        }
        ticks={[1, 10, 100, 1000].map((v) => ({ v, t: intText(v) }))}
      />
      {typeof share === "number" && typeof sh.median === "number" && sh.p25 !== null && sh.p75 !== null && (
        <Row
          title={`Buys under $${BADGE_MEDIAN_BUY_MAX_USD}: ${shareText(share)}`}
          pos={(v) => v}
          value={share}
          band={[sh.p25, sh.p75]}
          median={sh.median}
          typical={
            <>
              Typical launch: {shareText(sh.median)} (middle half {shareText(sh.p25)} to {shareText(sh.p75)})
            </>
          }
          ticks={[0, 0.5, 1].map((v) => ({ v, t: `${v * 100}%` }))}
        />
      )}
    </section>
  );
}
