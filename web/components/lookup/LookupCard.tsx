"use client";

import { useState, type ReactNode } from "react";
import { ATTRIBUTION, COINGECKO_URL } from "@/lib/dataset";
import { decodeEntities, fixedPy, utc } from "@/lib/format";
import {
  BADGE_MEDIAN_BUY_MAX_USD,
  LAUNCH_WINDOW_S,
  NAME_CHECK_DATE_TEXT,
  NAME_CHECK_TOP_COINS,
  SUB_CENT_USD,
  TOP_HOLDERS_LISTED,
  TOP_TRADERS_LISTED,
} from "@/lib/rules";
import { type Strip } from "./LaunchTimeline";
import ReplayTimeline from "./ReplayTimeline";
import WalletHistory from "./WalletHistory";
import ShareCard from "./ShareCard";
import { EvAccount, EvBuyers, EvCore, EvPool, EvTx, EvidenceProvider, useEvidence } from "./EvidenceLink";
import type { Core1Typical, FirstMinute, LookupResult, NameCheck, PoolRef, TopList } from "./types";
import { Int, Money, Share, dayText, intText, secText } from "./fmt";
import Core1Range, { type Core1Launches } from "./Core1Range";
import RecordStrip from "./RecordStrip";
import s from "./lookup.module.css";

/** The under-$1 share's cut: the same $1 as the badge's median-buy rule (lib/rules.ts). */
const UNDER_USD = BADGE_MEDIAN_BUY_MAX_USD;

const plural = (n: number | null | undefined, one: string, many: string) => (n === 1 ? one : many);
/** A median of whole counts with one decimal, as the reports print it (group 1: 8.0 first-minute buyers). */
const med1 = (v: number | null | undefined) => (typeof v === "number" && Number.isFinite(v) ? fixedPy(v, 1) : "--");
const decoded = (v: string | null | undefined) => (v ? decodeEntities(v) : v);

/** A group's own page (app/groups/[id]); the map stays one click away from there. */
export const coreHref = (core: number) => `/groups/${core}/`;

function CoreLink({ core, children }: { core: number; children?: ReactNode }) {
  return <a href={coreHref(core)}>{children ?? `group ${core}`}</a>;
}

function Line({ id, title, source, children }: { id: string; title: string; source?: string; children: ReactNode }) {
  return (
    <section className={s.line} aria-labelledby={id}>
      <div className={s.lineHead}>
        <h3 id={id}>{title}</h3>
        {source && <span className={s.source}>{source}</span>}
      </div>
      {children}
    </section>
  );
}

function Unavailable({ message }: { message?: string | null }) {
  return <p className={s.muted}>{message || "Not available for this token."}</p>;
}

const SNAP = (asOf: string | undefined, what: string) => `Saved snapshot${asOf ? `, ${dayText(asOf)}` : ""} · ${what}`;

function fmSource(fm: FirstMinute): string | undefined {
  if (fm.source === "chain") return "Live read from the Solana chain";
  if (fm.source === "saved_chain_read") return "Saved read from the Solana chain";
  if (fm.source === "coingecko_trades") return "CoinGecko trade list, last 24 hours";
  return undefined;
}

function cgSource(src: string | undefined, asOf: string | undefined, what: string): string | undefined {
  if (src === "snapshot") return SNAP(asOf, what);
  if (src === "coingecko") return `CoinGecko, fetched now · ${what}`;
  return undefined;
}

function OwnCoreNote({ pool }: { pool: PoolRef | null | undefined }) {
  if (!pool?.own_core) return null;
  return (
    <p className={s.note}>
      This token is in group {pool.core_id}, so its own saved trader and holder lists are part of the evidence for that
      group&apos;s regulars.
    </p>
  );
}

function PoolSentence({ pool, what }: { pool: PoolRef; what: string }) {
  return (
    <>
      {what === "first-minute buyers" ? (
        <EvBuyers filter="pool">
          <Int v={pool.wallets} />
        </EvBuyers>
      ) : (
        <EvPool>
          <Int v={pool.wallets} />
        </EvPool>
      )}{" "}
      of the {what} {pool.wallets === 1 ? "is a regular" : "are regulars"} of{" "}
      <CoreLink core={pool.core_id}>group {pool.core_id}</CoreLink>
      {pool.pool_size ? (
        <>
          {" "}
          (of its{" "}
          <EvCore core={pool.core_id}>
            <span data-fig="pool_wallets" data-core={pool.core_id}>
              <Int v={pool.pool_size} />
            </span>
          </EvCore>{" "}
          regulars)
        </>
      ) : null}
      {pool.launches_seen ? (
        <>
          ; group {pool.core_id}&apos;s regulars were seen buying in the first minute of{" "}
          <EvCore core={pool.core_id}>
            <span data-fig="pool_launches_seen" data-core={pool.core_id}>
              <Int v={pool.launches_seen} />
            </span>
          </EvCore>{" "}
          read launches
        </>
      ) : null}
      .
    </>
  );
}

/** "41 of 50 top traders" / "1 of 28 top holders" for a list that was read and has entries. */
function listPart(t: TopList, what: string): ReactNode {
  return (
    <>
      <strong>
        <EvPool>
          <Int v={t.pool_wallets} />
        </EvPool>
      </strong>{" "}
      of{" "}
      <EvPool>
        <Int v={t.listed} />
      </EvPool>{" "}
      top {what}
    </>
  );
}

const listed = (t: TopList | undefined): t is TopList => t?.status === "ok" && !!t.listed;

/** Clause for a list that is missing: never read, or read with nobody on it. */
const missing = (t: TopList | undefined, what: string) =>
  !t || t.status !== "ok" ? `there is no saved top-${what} list` : `no top ${what}s are listed`;

/** The pool holding the most of the token's top-list wallets (traders or holders), if any. */
function topPool(r: LookupResult): PoolRef | null {
  const tl = r.top_lists;
  if (!tl || tl.status !== "ok") return null;
  const a = tl.traders?.status === "ok" ? tl.traders.pool : null;
  const b = tl.holders?.status === "ok" ? tl.holders.pool : null;
  if (a && b) return b.wallets > a.wallets ? b : a;
  return a ?? b ?? null;
}

/**
 * One sentence on the saved top lists: "41 of 50 top traders and 1 of 28 top holders are regulars of a confirmed group.",
 * "None of its 50 top traders and 13 top holders is a regular of a confirmed group.", or one list with a plain clause for
 * the other.
 */
function TopListsSentence({ traders, holders }: { traders?: TopList; holders?: TopList }) {
  const t = listed(traders) ? traders : null;
  const h = listed(holders) ? holders : null;
  if (!t && !h) return <>No top traders or holders are listed for this token.</>;
  const hits = (t?.pool_wallets ?? 0) + (h?.pool_wallets ?? 0);
  if (hits === 0) {
    return (
      <>
        None of its {t && <><Int v={t.listed} /> top {plural(t.listed, "trader", "traders")}</>}
        {t && h && " and "}
        {h && <><Int v={h.listed} /> top {plural(h.listed, "holder", "holders")}</>} is a regular of a confirmed group
        {!t && `; ${missing(traders, "trader")}`}
        {!h && `; ${missing(holders, "holder")}`}.
      </>
    );
  }
  if (t && h) {
    return (
      <>
        {listPart(t, "traders")} and {listPart(h, "holders")} are regulars of a confirmed group.
      </>
    );
  }
  const one = (t ?? h)!;
  return (
    <>
      {listPart(one, t ? "traders" : "holders")} are regulars of a confirmed group; {t ? missing(holders, "holder") : missing(traders, "trader")}.
    </>
  );
}

/** "uses the symbol of Canton (CC), a coin listed on CoinGecko at a different Solana address" for a borrowed name. */
function borrowedClause(nc: NameCheck | null): ReactNode {
  if (!nc || nc.status !== "ok" || nc.result !== "borrowed" || !nc.coin) return null;
  const c = nc.coin;
  const what = nc.field === "both" ? "name and symbol" : nc.field === "symbol" ? "symbol" : "name";
  return (
    <>
      uses the {what} of <strong data-name="">{decoded(c.name) ?? c.id ?? "a listed coin"}</strong>
      <span data-name="">{c.symbol ? ` (${decoded(c.symbol)})` : ""}</span>, a coin listed on CoinGecko{" "}
      {c.solana_address ? "at a different Solana address" : "with no Solana address on record"}
    </>
  );
}

/** "its main pool has $2.94 on the USDC side, against $21.4M reported" (or the plain fact that it has no such side). */
function liquidityClause(r: LookupResult): ReactNode {
  const lq = r.liquidity;
  if (!lq || lq.status !== "ok" || lq.reported_usd === null || lq.reported_usd === undefined) return null;
  if (lq.quote_usd === null || lq.quote_usd === undefined) {
    if (lq.flag !== "no SOL/USDC/USDT side") return null;
    return (
      <>
        its main pool has no SOL, USDC or USDT side (
        <EvPool pool={lq.pool}>
          <Money v={lq.reported_usd} />
        </EvPool>{" "}
        reported)
      </>
    );
  }
  return (
    <>
      its main pool has{" "}
      <EvPool pool={lq.pool}>
        <Money v={lq.quote_usd} />
      </EvPool>{" "}
      on the {lq.quote_token ?? "SOL, USDC or USDT"} side, against{" "}
      <EvPool pool={lq.pool}>
        <Money v={lq.reported_usd} />
      </EvPool>{" "}
      reported
    </>
  );
}

/**
 * What was observed, in plain numbers, under the pool-free range (./Core1Range.tsx): the first minute (regulars of
 * confirmed groups among the buyers, the share of buys under $1 against group 1's), or the top lists when the first minute
 * was not read, plus the
 * name and liquidity when the token uses a listed coin's name. Describes what was seen, not who controls a wallet.
 * Also shown alone on the landing, before any click (./ExamplePreview.tsx), with its own heading id.
 */
export function Summary({ r, headingId = "lk-sum" }: { r: LookupResult; headingId?: string }) {
  const fm = r.first_minute;
  const c1share = r.core1?.share_buys_under_1usd;
  const sentences: ReactNode[] = [];
  if (fm.status === "ok") {
    const n = fm.buyers ?? 0;
    const p = fm.pool;
    const total = fm.pool_wallets ?? 0;
    const share = fm.share_buys_under_1usd;
    if (n === 0) {
      sentences.push(<>No wallet other than the creator was a buyer in its first {LAUNCH_WINDOW_S} seconds.</>);
    } else {
      sentences.push(
        <>
          {p ? (
            <>
              <strong>
                <EvBuyers filter="pool">
                  <Int v={p.wallets} />
                </EvBuyers>{" "}
                of its{" "}
                <EvBuyers>
                  <Int v={n} />
                </EvBuyers>{" "}
                first-minute buyers
              </strong>{" "}
              {p.wallets === 1 ? "is a regular" : "are regulars"} of{" "}
              {p.own_core ? (
                <>
                  its own group (<CoreLink core={p.core_id} />)
                </>
              ) : (
                <CoreLink core={p.core_id}>group {p.core_id}</CoreLink>
              )}
              {p.launches_seen ? (
                <>
                  , whose regulars were seen on{" "}
                  <EvCore core={p.core_id}>
                    <span data-fig="pool_launches_seen" data-core={p.core_id}>
                      <Int v={p.launches_seen} />
                    </span>
                  </EvCore>{" "}
                  read {plural(p.launches_seen, "launch", "launches")}
                </>
              ) : null}
              {total > p.wallets ? (
                <>
                  {" "}
                  (and{" "}
                  <EvBuyers filter="pool">
                    <Int v={total - p.wallets} />
                  </EvBuyers>{" "}
                  {plural(total - p.wallets, "regular", "regulars")} of other groups)
                </>
              ) : null}
            </>
          ) : (
            <>
              None of its{" "}
              <EvBuyers>
                <Int v={n} />
              </EvBuyers>{" "}
              first-minute {plural(n, "buyer", "buyers")} is a regular of a confirmed group
            </>
          )}
          {share !== null && share !== undefined ? (
            <>
              ;{" "}
              <strong>
                <EvBuyers>
                  <Share v={share} />
                </EvBuyers>{" "}
                of its first-minute buys were under ${UNDER_USD}
              </strong>
              {c1share !== null && c1share !== undefined && (
                <>
                  {" "}
                  (group 1 launches:{" "}
                  <EvCore core={1}>
                    <span data-fig="share_buys_under_1usd" data-core={1}>
                      <Share v={c1share} />
                    </span>
                  </EvCore>
                  )
                </>
              )}
            </>
          ) : null}
          .
        </>,
      );
    }
  } else {
    const tl = r.top_lists;
    const tp = topPool(r);
    sentences.push(
      fm.status === "not_read" ? (
        <>Its first minute was not read from the chain in the saved sample.</>
      ) : (
        <>Its first minute could not be read (see First minute below).</>
      ),
    );
    if (tl && tl.status === "ok") {
      sentences.push(
        <>
          In its saved lists: <TopListsSentence traders={tl.traders} holders={tl.holders} />
          {tp && (
            <>
              {" "}
              Most of them are regulars of{" "}
              {tp.own_core ? (
                <>
                  its own group (<CoreLink core={tp.core_id} />)
                </>
              ) : (
                <CoreLink core={tp.core_id}>group {tp.core_id}</CoreLink>
              )}
              {tp.launches_seen ? (
                <>
                  , seen on{" "}
                  <EvCore core={tp.core_id}>
                    <span data-fig="pool_launches_seen" data-core={tp.core_id}>
                      <Int v={tp.launches_seen} />
                    </span>
                  </EvCore>{" "}
                  read {plural(tp.launches_seen, "launch", "launches")}
                </>
              ) : null}
              .
            </>
          )}
        </>,
      );
    }
  }
  const borrowed = borrowedClause(r.name_check);
  if (borrowed) {
    const liq = liquidityClause(r);
    sentences.push(
      <>
        It {borrowed}
        {liq && <>; {liq}</>}.
      </>,
    );
  }
  if (fm.status !== "ok") sentences.push(<>The lines below give its name, sellable liquidity and last trading day.</>);
  return (
    <section className={s.summary} aria-labelledby={headingId}>
      <h3 id={headingId} className={s.visuallyHidden}>
        Summary
      </h3>
      <p>
        {sentences.map((x, i) => (
          <span key={i}>
            {i > 0 && " "}
            {x}
          </span>
        ))}
      </p>
    </section>
  );
}

/** No first-minute buys by other wallets: nothing to replay. */
const hasNoBuyers = (r: LookupResult) => r.first_minute.status === "ok" && (r.first_minute.buyers ?? 0) === 0;

/**
 * First-minute strips (this token, and a typical group 1 launch) right under the summary. A token with no first-minute
 * buyers gets one plain line instead of an empty strip and a replay that plays nothing.
 */
function TimelineLead({ r, typical }: { r: LookupResult; typical: Core1Typical | null }) {
  const fm = r.first_minute;
  if (fm.status !== "ok") return null;
  if (hasNoBuyers(r)) {
    return (
      <Line id="lk-tl" title="First minute, second by second" source={fmSource(fm)}>
        <p className={s.muted}>
          Nothing to replay: no first-minute buyers besides the creator.
        </p>
      </Line>
    );
  }
  const strips: Strip[] = [
    {
      key: "token",
      title: `This token: ${intText(fm.buys ?? 0)} first-minute buys by ${intText(fm.buyers ?? 0)} wallets`,
      timeline: fm.timeline ?? [],
      creatorSellS: fm.creator_sell_s,
    },
  ];
  if (typical && typical.token !== r.token) {
    strips.push({
      key: "core1",
      title: `Typical group 1 launch: ${intText(typical.buys)} buys by ${intText(typical.buyers)} wallets`,
      timeline: typical.timeline,
      creatorSellS: typical.creator_sell_s,
    });
  }
  return (
    <Line id="lk-tl" title="First minute, second by second" source={fmSource(fm)}>
      <ReplayTimeline strips={strips} typicalToken={strips.length > 1 && typical ? typical.token : null} />
    </Line>
  );
}

/** First transaction, transactions in the window, the creator and its first sell. */
export function CreatorLine({ fm, token }: { fm: FirstMinute; token: string }) {
  const ev = useEvidence()?.ev;
  const sold = fm.creator_sell_s !== null && fm.creator_sell_s !== undefined;
  return (
    <p className={s.muted}>
      First transaction{" "}
      <EvTx sig={ev?.firstSig}>{fm.t0_epoch ? utc(fm.t0_epoch) : "--"}</EvTx>
      {fm.transactions !== null && fm.transactions !== undefined && (
        <>
          ;{" "}
          <EvAccount address={token}>
            <Int v={fm.transactions} />
          </EvAccount>{" "}
          successful transactions in the first {LAUNCH_WINDOW_S} seconds
        </>
      )}
      . Creator (fee payer of the first successful transaction):{" "}
      {fm.creator ? (
        <EvAccount address={fm.creator}>
          <code className={s.addrInline} title={fm.creator}>
            {fm.creator.slice(0, 4)}…{fm.creator.slice(-4)}
          </code>
        </EvAccount>
      ) : (
        "not known"
      )}
      ; first sell{" "}
      {sold ? (
        <>
          at{" "}
          <EvTx sig={ev?.creatorSellSig} why={ev ? "no saved transaction for the sell" : undefined}>
            {secText(fm.creator_sell_s)}
          </EvTx>
        </>
      ) : (
        "not found in the first minute"
      )}
      .
    </p>
  );
}

/** This token's median first-minute buy, linked to the buy (or the two middle buys) it comes from. */
function MedianBuy({ v }: { v: number | null | undefined }) {
  const ctx = useEvidence();
  if (v === null || v === undefined) return <Money v={v} />;
  return (
    <EvTx sigs={ctx?.ev?.medianSigs} why={ctx?.loading ? undefined : "no saved signatures for this read"}>
      <Money v={v} />
    </EvTx>
  );
}

export function FirstMinuteLine({ r }: { r: LookupResult }) {
  const fm = r.first_minute;
  const c1 = r.core1;
  if (fm.status !== "ok") {
    return (
      <Line id="lk-fm" title="First minute" source={fmSource(fm)}>
        <Unavailable message={fm.message} />
        {fm.t0 && <p className={s.muted}>First transaction: {fm.t0.replace("T", " ").replace("Z", " UTC")}</p>}
      </Line>
    );
  }
  const buyers = fm.buyers ?? 0;
  const buys = fm.buys ?? 0;
  const subShare = fm.sub_cent_buys !== null && fm.sub_cent_buys !== undefined && buys ? fm.sub_cent_buys / buys : null;
  const others = (fm.pools ?? []).filter((p) => p.core_id !== fm.pool?.core_id);
  if (buyers === 0) {
    return (
      <Line id="lk-fm" title="First minute" source={fmSource(fm)}>
        <dl className={`${s.stats} ${s.stats4}`}>
          <div className={s.stat}>
            <dt>First-minute buyers</dt>
            <dd className={s.big}>
              <Int v={0} />
            </dd>
            <dd className={s.statSub}>creator left out</dd>
          </div>
        </dl>
        <p className={s.muted}>
          No wallet other than the creator was a buyer in the first {LAUNCH_WINDOW_S} seconds, so regulars and buy sizes do not
          apply. Group 1 launches for comparison: a median of{" "}
          <EvCore core={1}>
            <span data-fig="median_first_minute_buyers" data-core={1}>
              {med1(c1?.median_first_minute_buyers)}
            </span>
          </EvCore>{" "}
          first-minute buyers,{" "}
          <EvCore core={1}>
            <span data-fig="share_buys_under_1usd" data-core={1}>
              <Share v={c1?.share_buys_under_1usd} />
            </span>
          </EvCore>{" "}
          of buys under ${UNDER_USD}.
        </p>
        <CreatorLine fm={fm} token={r.token} />
      </Line>
    );
  }
  return (
    <Line id="lk-fm" title="First minute" source={fmSource(fm)}>
      <dl className={`${s.stats} ${s.stats4}`}>
        <div className={s.stat}>
          <dt>First-minute buyers</dt>
          <dd className={s.big}>
            <EvBuyers>
              <Int v={buyers} />
            </EvBuyers>
          </dd>
          <dd className={s.statSub}>
            <EvBuyers>
              <Int v={buys} />
            </EvBuyers>{" "}
            buys, creator left out
          </dd>
        </div>
        <div className={s.stat}>
          <dt>Regulars</dt>
          <dd className={s.big}>
            <EvBuyers filter="pool">
              <Int v={fm.pool_wallets} />
            </EvBuyers>{" "}
            <span className={s.of}>of {intText(buyers)}</span>
          </dd>
          <dd className={s.statSub}>
            {fm.pool ? (
              <>
                most of <CoreLink core={fm.pool.core_id} />
              </>
            ) : (
              "of no confirmed group"
            )}
          </dd>
        </div>
        <div className={s.stat}>
          <dt>Buys under ${UNDER_USD}</dt>
          <dd className={s.big}>
            <EvBuyers>
              <Share v={fm.share_buys_under_1usd} />
            </EvBuyers>
          </dd>
          <dd className={s.statSub}>
            group 1 launches:{" "}
            <EvCore core={1}>
              <span data-fig="share_buys_under_1usd" data-core={1}>
                <Share v={c1?.share_buys_under_1usd} />
              </span>
            </EvCore>
          </dd>
        </div>
        <div className={s.stat}>
          <dt>Sub-cent buyers</dt>
          <dd className={s.big}>
            <EvBuyers filter="subcent">
              <Int v={fm.sub_cent_buyers} />
            </EvBuyers>{" "}
            <span className={s.of}>of {intText(buyers)}</span>
          </dd>
          <dd className={s.statSub}>
            <EvBuyers filter="subcent">
              <Int v={fm.sub_cent_buys} />
            </EvBuyers>{" "}
            sub-cent {plural(fm.sub_cent_buys, "buy", "buys")} (
            <EvBuyers filter="subcent">
              <Share v={subShare} />
            </EvBuyers>
            ; group 1:{" "}
            <EvCore core={1}>
              <span data-fig="share_sub_cent_buys" data-core={1}>
                <Share v={c1?.share_sub_cent_buys} />
              </span>
            </EvCore>
            )
          </dd>
        </div>
      </dl>
      {fm.pool && (
        <p>
          <PoolSentence pool={fm.pool} what="first-minute buyers" />
          {others.length > 0 && (
            <>
              {" "}
              Also regulars of{" "}
              {others.map((p, i) => (
                <span key={p.core_id}>
                  {i > 0 && ", "}
                  <CoreLink core={p.core_id} /> (
                  <EvBuyers filter="pool">
                    <Int v={p.wallets} />
                  </EvBuyers>
                  )
                </span>
              ))}
              .
            </>
          )}
        </p>
      )}
      <OwnCoreNote pool={fm.pool} />
      {c1 && (
        <table className={s.compare}>
          <caption className={s.visuallyHidden}>This token against group 1</caption>
          <thead>
            <tr>
              <th scope="col" />
              <th scope="col">This token</th>
              <th scope="col">
                Group 1 (
                <EvCore core={1}>
                  <span data-fig="tokens_read" data-core={1}>
                    {intText(c1.tokens_read)}
                  </span>
                </EvCore>{" "}
                launches read)
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Median first-minute buy</th>
              <td>
                <MedianBuy v={fm.median_buy_usd} />
              </td>
              <td>
                <EvCore core={1}>
                  <span data-fig="median_buy_usd" data-core={1}>
                    <Money v={c1.median_buy_usd} />
                  </span>
                </EvCore>
              </td>
            </tr>
            <tr>
              <th scope="row">Buys under ${UNDER_USD}</th>
              <td>
                <EvBuyers>
                  <Share v={fm.share_buys_under_1usd} />
                </EvBuyers>
              </td>
              <td>
                <EvCore core={1}>
                  <span data-fig="share_buys_under_1usd" data-core={1}>
                    <Share v={c1.share_buys_under_1usd} />
                  </span>
                </EvCore>
              </td>
            </tr>
            <tr>
              <th scope="row">Sub-cent buys (under ${SUB_CENT_USD})</th>
              <td>
                <EvBuyers filter="subcent">
                  <Share v={subShare} />
                </EvBuyers>
              </td>
              <td>
                <EvCore core={1}>
                  <span data-fig="share_sub_cent_buys" data-core={1}>
                    <Share v={c1.share_sub_cent_buys} />
                  </span>
                </EvCore>
              </td>
            </tr>
            <tr>
              <th scope="row">First-minute buyers</th>
              <td>
                <EvBuyers>
                  <Int v={buyers} />
                </EvBuyers>
              </td>
              <td>
                <EvCore core={1}>
                  <span data-fig="median_first_minute_buyers" data-core={1}>
                    {med1(c1.median_first_minute_buyers)}
                  </span>
                </EvCore>{" "}
                <span className={s.dimInline}>median per launch</span>
              </td>
            </tr>
          </tbody>
        </table>
      )}
      <CreatorLine fm={fm} token={r.token} />
      {fm.note && <p className={s.muted}>{fm.note}</p>}
    </Line>
  );
}

export function TopListsLine({ r }: { r: LookupResult }) {
  const tl = r.top_lists;
  const src = cgSource(tl?.source, tl?.as_of, `top ${TOP_TRADERS_LISTED} traders, top ${TOP_HOLDERS_LISTED} holders`);
  if (!tl || tl.status !== "ok") {
    return (
      <Line id="lk-top" title="Top traders and holders" source={src}>
        <Unavailable message={tl?.message} />
      </Line>
    );
  }
  const tp = tl.traders?.status === "ok" ? tl.traders.pool : null;
  const hp = tl.holders?.status === "ok" ? tl.holders.pool : null;
  return (
    <Line id="lk-top" title="Top traders and holders" source={src}>
      <p>
        <TopListsSentence traders={tl.traders} holders={tl.holders} />
      </p>
      {tp && (
        <p>
          <PoolSentence pool={tp} what="top traders" />
        </p>
      )}
      {hp && (
        <p>
          <PoolSentence pool={hp} what="top holders" />
        </p>
      )}
      <OwnCoreNote pool={tp?.own_core ? tp : hp} />
    </Line>
  );
}

export function NameLine({ r }: { r: LookupResult }) {
  const nc = r.name_check;
  const src = `CoinGecko top ${NAME_CHECK_TOP_COINS.toLocaleString("en-US")} coins, saved ${NAME_CHECK_DATE_TEXT}`;
  if (!nc || nc.status !== "ok") {
    return (
      <Line id="lk-name" title="Name" source={src}>
        <Unavailable message={nc?.message} />
      </Line>
    );
  }
  const c = nc.coin;
  const coin = c ? `${decoded(c.name) ?? c.id ?? "a listed coin"}${c.symbol ? ` (${decoded(c.symbol)})` : ""}` : "";
  let text: ReactNode = "No listed coin with this name or symbol.";
  if (nc.result === "borrowed" && c) {
    const what = nc.field === "both" ? "name and symbol" : nc.field === "symbol" ? "symbol" : "name";
    text = (
      <>
        Uses the {what} of <strong data-name="">{coin}</strong>,{" "}
        {c.solana_address ? "whose listed Solana address is different." : "which lists no Solana address."}
      </>
    );
  } else if (nc.result === "same_address" && c) {
    text = (
      <>
        Is the listed coin <strong data-name="">{coin}</strong> (same Solana address).
      </>
    );
  }
  return (
    <Line id="lk-name" title="Name" source={src}>
      <p>{text}</p>
    </Line>
  );
}

export function LiquidityLine({ r }: { r: LookupResult }) {
  const lq = r.liquidity;
  const src = cgSource(lq?.source, lq?.as_of, "main pool");
  if (!lq || lq.status !== "ok") {
    return (
      <Line id="lk-liq" title="Sellable liquidity" source={src}>
        <Unavailable message={lq?.message} />
      </Line>
    );
  }
  const q = lq.quote_usd;
  const rep = lq.reported_usd;
  const share = q !== null && q !== undefined && rep ? q / rep : null;
  const side = lq.quote_token ? `${lq.quote_token} side` : "SOL/USDC/USDT side";
  return (
    <Line id="lk-liq" title="Sellable liquidity" source={src}>
      <dl className={s.pair}>
        <div className={s.stat}>
          <dt>{side}</dt>
          <dd className={s.big}>
            <EvPool pool={lq.pool}>
              <Money v={q} />
            </EvPool>
          </dd>
        </div>
        <div className={s.stat}>
          <dt>Reported liquidity</dt>
          <dd className={s.big}>
            <EvPool pool={lq.pool}>
              <Money v={rep} />
            </EvPool>
          </dd>
        </div>
      </dl>
      {share !== null && (
        <p>
          The {side} is{" "}
          <EvPool pool={lq.pool}>
            <Share v={share} />
          </EvPool>{" "}
          of the reported figure; the {side} is what a seller of this token can be
          paid out of.
        </p>
      )}
      {lq.flag === "no SOL/USDC/USDT side" && <p className={s.muted}>The main pool has no SOL, USDC or USDT side.</p>}
      {lq.flag === "quote side value missing" && (
        <p className={s.muted}>CoinGecko gave no value for the SOL, USDC or USDT side.</p>
      )}
    </Line>
  );
}

export function LastDayLine({ r }: { r: LookupResult }) {
  const ld = r.last_day;
  const src =
    ld?.source === "snapshot"
      ? `Saved daily candles, days up to ${dayText(ld.as_of)}`
      : ld?.source === "coingecko"
        ? "CoinGecko daily candles, fetched now"
        : undefined;
  return (
    <Line id="lk-day" title="Last day with $1 or more of trading" source={src}>
      {!ld || ld.status === "unavailable" ? (
        <Unavailable message={ld?.message} />
      ) : ld.status === "no_day" ? (
        <p>No day with $1 or more of trading.</p>
      ) : (
        <p className={s.big}>
          <EvPool>
            <span className={s.num}>{dayText(ld.day)}</span>
          </EvPool>
        </p>
      )}
    </Line>
  );
}

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={s.copy}
      onClick={() => {
        navigator.clipboard?.writeText(text).then(
          () => {
            setDone(true);
            window.setTimeout(() => setDone(false), 1500);
          },
          () => setDone(false),
        );
      }}
      aria-label="Copy the token address"
    >
      {done ? "Copied" : "Copy"}
    </button>
  );
}

const ORIGIN: Record<string, string> = { live: "Live lookup", static: "Saved snapshot", example: "Example, saved data" };

/** Card title: the token's name (and symbol), "Name hidden" when masked, or "No name on record". A static-host answer
 *  carries no names (the snapshot files keep numbers only), so it says what the card is instead. */
export function Title({ r }: { r: LookupResult }) {
  const ti = r.token_info;
  const name = decoded(ti.name) || decoded(ti.symbol);
  const sym = ti.name && ti.symbol && ti.symbol.toLowerCase() !== ti.name.toLowerCase() ? decoded(ti.symbol) : null;
  if (name) {
    return (
      <span data-name="">
        {name}
        {sym && <span className={s.symbol}> {sym}</span>}
      </span>
    );
  }
  if (ti.name_masked) return <>Name hidden</>;
  if (r.origin === "static") return <>Token in the dataset</>;
  return <>No name on record</>;
}

/**
 * One token's lookup result: a summary of what was observed, the first-minute timeline against a typical group 1
 * launch, then the five detail lines, each with its source.
 */
export default function LookupCard({
  result: r,
  typical,
  core1,
}: {
  result: LookupResult;
  typical: Core1Typical | null;
  /** group 1's launches read (web/public/data/core1_launches.json); null while loading or when the file is missing */
  core1: Core1Launches | null;
}) {
  const ds = r.dataset;
  const chain = r.first_minute.source === "chain" || r.first_minute.source === "saved_chain_read";
  // with no first-minute buyers the card leads with what there is to see: reported against sellable liquidity
  const noBuyers = hasNoBuyers(r);
  return (
    <EvidenceProvider result={r}>
      <article className={s.card} aria-labelledby="lk-title">
        <header className={s.cardHead}>
          <div className={s.headMain}>
            <h2 id="lk-title" className={s.cardTitle}>
              <Title r={r} />
            </h2>
            {r.token_info.name_masked && (
              <p className={s.muted}>Name and symbol hidden: they contain a slur or explicit term. The address is unchanged.</p>
            )}
            <div className={s.addrRow}>
              <code className={s.addr}>{r.token}</code>
              <CopyButton text={r.token} />
            </div>
          </div>
          <div className={s.chips}>
            {ds.in_dataset ? (
              ds.core_id ? (
                <a className={s.chip} href={coreHref(ds.core_id)}>
                  In the dataset: group {ds.core_id}
                  {ds.core_confirmed ? ", launch pattern confirmed" : ""}
                </a>
              ) : (
                <span className={s.chip}>In the dataset, in no group</span>
              )
            ) : (
              <span className={s.chip}>Not in the dataset</span>
            )}
            {r.origin && <span className={`${s.chip} ${s.chipDim}`}>{ORIGIN[r.origin] ?? r.origin}</span>}
          </div>
        </header>
        <RecordStrip r={r} />
        <Core1Range r={r} dist={core1} />
        <Summary r={r} />
        <TimelineLead r={r} typical={typical} />
        {noBuyers && <LiquidityLine r={r} />}
        <FirstMinuteLine r={r} />
        {r.first_minute.status === "ok" && (r.first_minute.buyers ?? 0) > 0 && <WalletHistory />}
        <TopListsLine r={r} />
        <NameLine r={r} />
        {!noBuyers && <LiquidityLine r={r} />}
        <LastDayLine r={r} />
        <ShareCard result={r} />
        <footer className={s.cardFoot}>
          {r.notes.length > 0 && (
            <ul className={s.notes}>
              {r.notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          )}
          <p>
            {chain && <>First minute read from the Solana chain. </>}
            <a href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
              {ATTRIBUTION}
            </a>{" "}
            (SOL price, top lists, liquidity, daily candles, coin list). Describes what was observed, not who controls a
            wallet.
          </p>
          {r.origin === "live" && (
            <p className={s.meta}>
              {r.cached
                ? "Served from the saved result"
                : `${intText(r.rpc_calls ?? 0)} chain calls, ${intText(r.cg_calls ?? 0)} CoinGecko calls`}
              {typeof r.seconds === "number" ? ` · ${r.seconds.toFixed(1)} s` : ""}
              {r.generated_at ? ` · made ${r.generated_at.replace("T", " ").replace("Z", " UTC")}` : ""}
            </p>
          )}
        </footer>
      </article>
    </EvidenceProvider>
  );
}
