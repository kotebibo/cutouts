"use client";

// The result page's body (owner's brief, 9 Dec 2026), in this order: the token's name, its group and the "Pattern
// confirmed" pill; a one-line verdict; three big numbers; the first 60 seconds as dots with Replay; "Against a typical
// launch" (this token against the group 1 median launch); three folded rows that hold every remaining detail and every
// evidence link. A token with no first minute saved (or no buyers besides the creator) gets a clean card instead: group
// and its size, reported against sellable liquidity, and the stale-volume and borrowed-name flags.

import { useEffect, useState, type ReactNode } from "react";
import DotChart from "@/components/ui/DotChart";
import { BigNumber, ConfirmedPill, DotLegend, Fold } from "@/components/ui/ui";
import {
  CopyButton,
  CreatorLine,
  FirstMinuteLine,
  LastDayLine,
  LiquidityLine,
  NameLine,
  Title,
  TopListsLine,
} from "@/components/lookup/LookupCard";
import Core1Range, { type Core1Launches } from "@/components/lookup/Core1Range";
import WalletHistory from "@/components/lookup/WalletHistory";
import ShareCard from "@/components/lookup/ShareCard";
import RecordStrip from "@/components/lookup/RecordStrip";
import { EvidenceProvider } from "@/components/lookup/EvidenceLink";
import { tokenRecord, type TokenRecord } from "@/components/lookup/static";
import { Money, intText, shareText } from "@/components/lookup/fmt";
import type { LookupResult } from "@/components/lookup/types";
import { groupHref, groupName } from "@/lib/groups";
import { fixedPy } from "@/lib/format";
import { ATTRIBUTION, COINGECKO_URL } from "@/lib/dataset";
import { BADGE_MEDIAN_BUY_MAX_USD, LAUNCH_WINDOW_S } from "@/lib/rules";
import { VERDICTS, verdictOf } from "./verdict";
import s from "./token.module.css";

const med1 = (v: number | null | undefined) => (typeof v === "number" && Number.isFinite(v) ? fixedPy(v, 1) : "--");

/** The shard's record for the token (group size, stale flag), for the clean card and the liquidity row. */
function useRecord(r: LookupResult): TokenRecord | null | undefined {
  const [rec, setRec] = useState<{ token: string; v: TokenRecord | null } | null>(null);
  useEffect(() => {
    if (!r.dataset.in_dataset) return;
    let live = true;
    tokenRecord(r.token).then((v) => live && setRec({ token: r.token, v }));
    return () => {
      live = false;
    };
  }, [r.token, r.dataset.in_dataset]);
  if (!r.dataset.in_dataset) return null;
  return rec && rec.token === r.token ? rec.v : undefined;
}

/** One pair of bars: this token against a typical launch (the median of group 1's launches read from the chain), on one scale. */
function BarPair({ title, a, b, aText, bText }: { title: string; a: number; b: number; aText: ReactNode; bText: ReactNode }) {
  const max = Math.max(a, b, 1e-9);
  return (
    <div className={s.pair}>
      <h3 className={s.pairTitle}>{title}</h3>
      <div className={s.barRow}>
        <span className={s.barLabel}>This token</span>
        <span className={s.barTrack}>
          <span className={`${s.bar} ${s.barToken}`} style={{ width: `${Math.max(1.5, (100 * a) / max)}%` }} />
        </span>
        <span className={s.barValue}>{aText}</span>
      </div>
      <div className={s.barRow}>
        <span className={s.barLabel}>Typical launch</span>
        <span className={s.barTrack}>
          <span className={`${s.bar} ${s.barTypical}`} style={{ width: `${Math.max(1.5, (100 * b) / max)}%` }} />
        </span>
        <span className={s.barValue}>{bText}</span>
      </div>
    </div>
  );
}

function Typical({ r, core1 }: { r: LookupResult; core1: Core1Launches | null }) {
  const fm = r.first_minute;
  if (fm.status !== "ok" || !core1) return null;
  const share = fm.share_buys_under_1usd;
  const c1share = core1.share_under_1usd.median;
  return (
    <section className={`panel ${s.typical}`} aria-labelledby="lk-typ">
      <h2 id="lk-typ" className={s.sectionTitle}>
        Against a typical launch
      </h2>
      <div className={s.pairs}>
        <BarPair
          title="First-minute buyers"
          a={fm.buyers ?? 0}
          b={core1.buyers.median}
          aText={intText(fm.buyers ?? 0)}
          bText={med1(core1.buyers.median)}
        />
        {typeof share === "number" && typeof c1share === "number" && (
          <BarPair title={`Buys under $${BADGE_MEDIAN_BUY_MAX_USD}`} a={share} b={c1share} aText={shareText(share)} bText={shareText(c1share)} />
        )}
      </div>
    </section>
  );
}

function Numbers({ r }: { r: LookupResult }) {
  const fm = r.first_minute;
  const pool = fm.pool;
  return (
    <div className={s.numbers}>
      <BigNumber value={intText(fm.pool_wallets ?? 0)} of={`of ${intText(fm.buyers ?? 0)}`} label="Regulars among first-minute buyers" />
      <BigNumber value={shareText(fm.share_buys_under_1usd)} label={`Buys under $${BADGE_MEDIAN_BUY_MAX_USD}`} />
      <BigNumber
        value={
          pool && typeof pool.launches_seen === "number" ? (
            <span data-fig="pool_launches_seen" data-core={pool.core_id}>
              {intText(pool.launches_seen)}
            </span>
          ) : (
            "None"
          )
        }
        label="Launches with these regulars"
      />
    </div>
  );
}

/** The clean card for a token without first-minute buyers to show: group, size, liquidity, flags. */
function RecordNumbers({ r, rec }: { r: LookupResult; rec: TokenRecord | null | undefined }) {
  const lq = r.liquidity;
  const ok = lq && lq.status === "ok";
  const nc = r.name_check;
  const borrowed = nc?.status === "ok" && nc.result === "borrowed";
  const core = r.dataset.core_id;
  return (
    <>
      <div className={s.numbers}>
        <BigNumber
          value={core ? (rec?.coreSize ? intText(rec.coreSize) : rec === undefined ? "…" : "–") : "None"}
          label={core ? "Tokens in its group" : "No group"}
        />
        <BigNumber value={ok ? <Money v={lq.reported_usd} /> : "n/a"} label="Reported liquidity" />
        <BigNumber value={ok ? <Money v={lq.quote_usd} /> : "n/a"} label="Sellable side" />
      </div>
      <div className={s.flags}>
        {rec?.stale ? <span className="pill pill-quiet">Stale 24h volume</span> : null}
        {borrowed ? <span className="pill pill-quiet">Borrowed name</span> : null}
        {!rec?.stale && !borrowed && rec !== undefined ? <span className={s.noFlags}>No volume or name flags</span> : null}
      </div>
    </>
  );
}

export default function TokenResult({ r, core1 }: { r: LookupResult; core1: Core1Launches | null }) {
  const fm = r.first_minute;
  const v = verdictOf(r);
  const rec = useRecord(r);
  const showMinute = fm.status === "ok" && (fm.buyers ?? 0) > 0;
  const ds = r.dataset;
  return (
    <EvidenceProvider result={r}>
      <article className={s.result} aria-labelledby="lk-verdict">
        <header className={s.head}>
          <div className={s.nameRow}>
            <span id="lk-title" className={s.name}>
              <Title r={r} />
            </span>
            {ds.in_dataset && ds.core_id ? (
              <a className={s.group} href={groupHref(ds.core_id)}>
                {groupName(undefined, "core", ds.core_id)}
              </a>
            ) : (
              <span className={s.groupNone}>{ds.in_dataset ? "In no group" : "Not in the dataset"}</span>
            )}
            {ds.core_confirmed && <ConfirmedPill />}
          </div>
          <div className={s.addrRow}>
            <code className="mono-addr">{r.token}</code>
            <CopyButton text={r.token} />
          </div>
          <h1 id="lk-verdict" className={s.verdict}>
            {VERDICTS[v]}
          </h1>
        </header>

        {showMinute ? <Numbers r={r} /> : <RecordNumbers r={r} rec={rec} />}

        {showMinute && (
          <section className={`panel ${s.minute}`} aria-labelledby="lk-minute">
            <h2 id="lk-minute" className={s.sectionTitle}>
              The first {LAUNCH_WINDOW_S} seconds
            </h2>
            <DotChart
              timeline={fm.timeline ?? []}
              replay
              label={`${intText(fm.buys ?? 0)} first-minute buys by ${intText(fm.buyers ?? 0)} wallets, placed by second; regulars solid amber, new faces hollow blue.`}
            />
            <DotLegend />
          </section>
        )}

        {showMinute && <Typical r={r} core1={core1} />}

        <div className={s.folds}>
          <Fold title="Where else these wallets showed up" id="where">
            <div className={s.foldStack}>
              <FirstMinuteLine r={r} />
              {showMinute && <WalletHistory />}
              <TopListsLine r={r} />
            </div>
          </Fold>
          <Fold title="Liquidity: reported vs sellable" id="liquidity">
            <div className={s.foldStack}>
              <RecordStrip r={r} />
              <LiquidityLine r={r} />
              <NameLine r={r} />
              <LastDayLine r={r} />
            </div>
          </Fold>
          <Fold title="How we know" id="how">
            <div className={s.foldStack}>
              <Core1Range r={r} dist={core1} />
              {fm.status === "ok" && <CreatorLine fm={fm} token={r.token} />}
              {r.notes.length > 0 && (
                <ul className={s.notes}>
                  {r.notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              )}
              <p className={s.source}>
                {fm.source === "chain" || fm.source === "saved_chain_read" ? "First minute read from the Solana chain. " : ""}
                <a href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
                  {ATTRIBUTION}
                </a>{" "}
                (SOL price, top lists, liquidity, daily candles, coin list). Describes what was observed, not who controls a wallet.
              </p>
              <ShareCard result={r} />
            </div>
          </Fold>
        </div>
      </article>
    </EvidenceProvider>
  );
}
