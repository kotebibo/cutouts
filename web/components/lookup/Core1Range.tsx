"use client";

// Pool-free summary at the top of every token card (and of the landing's example preview): the token's first-minute
// buyers and its share of first-minute buys under $1, each placed against the range of group 1's launches read from the
// chain (web/public/data/core1_launches.json, analysis/lookup_index.py: one [buyers, share under $1] pair per read group 1
// token, with the median and middle half). It needs no wallet pool, so it reads the same for a token in no group, a
// token whose buyers are nobody's regulars, a saved read and a live read.
import { BADGE_MEDIAN_BUY_MAX_USD } from "@/lib/rules";
import { fixedPy } from "@/lib/format";
import type { LookupResult } from "./types";
import { intText, shareText } from "./fmt";
import s from "./lookup.module.css";

/** web/public/data/core1_launches.json */
export type Core1Launches = {
  schema: number;
  core_id: number;
  rule: string;
  /** group 1 tokens read from the chain (= launch_cores tokens_read) */
  launches: number;
  buyers: { n: number; median: number; p25: number; p75: number };
  /** over the launches with at least one first-minute buy in USD */
  share_under_1usd: { n: number; median: number | null; p25: number | null; p75: number | null };
  /** per read group 1 token: [first-minute buyers, share of first-minute buys under $1 or null when it had none] */
  tokens: [number, number | null][];
};

export const CORE1_LAUNCHES = "/data/core1_launches.json";

/** The under-$1 cut: the badge's median-buy rule (lib/rules.ts). */
const UNDER_USD = BADGE_MEDIAN_BUY_MAX_USD;

/** k of n as a whole percent ("all" when k = n); never a false "0%" or "100%". */
export function pctOf(k: number, n: number): string {
  if (n <= 0) return "--";
  if (k === n) return "all";
  if (k === 0) return "0%";
  const p = Math.round((100 * k) / n);
  if (p >= 100) return ">99%";
  if (p <= 0) return "<1%";
  return `${p}%`;
}

/** How many values are strictly below and strictly above v. */
export function placeAmong(v: number, values: number[]): { below: number; above: number; n: number } {
  let below = 0;
  let above = 0;
  for (const x of values) {
    if (x < v) below++;
    else if (x > v) above++;
  }
  return { below, above, n: values.length };
}

/** "more first-minute buyers than 92% of them" and the like: the larger side of v among the values. */
function placeText(v: number, values: number[], more: string, fewer: string, same: string, of: string) {
  const p = placeAmong(v, values);
  if (p.n === 0) return null;
  if (p.below === 0 && p.above === 0) return `${same} all ${of}`;
  return p.below >= p.above ? `${more} ${pctOf(p.below, p.n)} ${of}` : `${fewer} ${pctOf(p.above, p.n)} ${of}`;
}

const med1 = (v: number | null | undefined) => (typeof v === "number" && Number.isFinite(v) ? fixedPy(v, 1) : "--");

/** bare: no label above the sentence (the result page's notes section names it); the region keeps an accessible name. */
export default function Core1Range({ r, dist, headingId = "lk-range", bare = false }: { r: LookupResult; dist: Core1Launches | null; headingId?: string; bare?: boolean }) {
  const fm = r.first_minute;
  if (fm.status !== "ok") return null;
  const buyers = fm.buyers ?? 0;
  const share = typeof fm.share_buys_under_1usd === "number" && Number.isFinite(fm.share_buys_under_1usd) ? fm.share_buys_under_1usd : null;
  const bVals = dist ? dist.tokens.map((t) => t[0]) : [];
  const sVals = dist ? dist.tokens.map((t) => t[1]).filter((x): x is number => typeof x === "number") : [];
  const n = dist?.launches ?? 0;
  const bPlace = dist ? placeText(buyers, bVals, "more first-minute buyers than", "fewer first-minute buyers than", "as many first-minute buyers as", "of them") : null;
  const sPlace =
    dist && share !== null
      ? placeText(share, sVals, `a share under $${UNDER_USD} higher than`, `a share under $${UNDER_USD} lower than`, `the same share under $${UNDER_USD} as`, sVals.length === bVals.length ? "of them" : `of the ${intText(sVals.length)} with first-minute buys`)
      : null;
  return (
    <section
      className={s.range}
      aria-labelledby={bare ? undefined : headingId}
      aria-label={bare ? "First minute against group 1 launches" : undefined}
      data-fig-block={dist ? "pool-free" : undefined}
    >
      {!bare && (
        <h3 id={headingId} className={s.rangeHead}>
          First minute against group 1 launches
        </h3>
      )}
      <p>
        <strong>
          {buyers === 0 ? "No" : intText(buyers)} first-minute {buyers === 1 ? "buyer" : "buyers"}
        </strong>
        {buyers === 0 ? " besides the creator" : ""}
        {share !== null ? (
          <>
            ,{" "}
            <strong>
              {shareText(share)} of its first-minute buys under ${UNDER_USD}
            </strong>
          </>
        ) : null}
        .{" "}
        {bPlace && (
          <>
            Against the {intText(bVals.length)} group 1 launches read: {bPlace}
            {sPlace ? <>; {sPlace}</> : null}.
          </>
        )}
        {share === null && buyers > 0 ? <> No USD size for its first-minute buys, so the share under ${UNDER_USD} is not known.</> : null}
      </p>
      {dist && (
        <p className={s.muted}>
          Group 1&apos;s{" "}
          <span data-fig="tokens_read" data-core={dist.core_id}>
            {intText(n)}
          </span>{" "}
          launches read, per launch: a median of{" "}
          <span data-fig="median_first_minute_buyers" data-core={dist.core_id}>
            {med1(dist.buyers.median)}
          </span>{" "}
          first-minute buyers (middle half {med1(dist.buyers.p25)} to {med1(dist.buyers.p75)}); a median of{" "}
          {shareText(dist.share_under_1usd.median)} of a launch&apos;s first-minute buys under ${UNDER_USD} (middle half{" "}
          {shareText(dist.share_under_1usd.p25)} to {shareText(dist.share_under_1usd.p75)}).
        </p>
      )}
    </section>
  );
}
