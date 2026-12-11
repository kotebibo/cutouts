"use client";

// The result page's body, as a stats page (owner, 10 Dec 2026: "unintuitive; the dropdowns look like an FAQ; Replay has
// no value"). In reading order:
// 1. identity: name and symbol, group and the "Pattern confirmed" pill, the address with Copy and Solscan;
// 2. the verdict (one line from a fixed set) and one ruled strip of figures; where the token's first-minute buyers were
//    traced, the strip adds how many got their first SOL from one wallet and, where it applies, how many were sent SOL
//    by the token's creator, each linked to the wallet;
// 3. the first minute, with a second tab "Who funded them" for traced tokens;
// 4. against a typical launch (group 1's launches as a range);
// 5. the first-minute buyers table, the token record, and how the figures were read: all open, no folded rows.
// A token with no first minute saved (or no buyers besides the creator) gets the identity, the verdict, the record
// figures and the record.

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ConfirmedPill } from "@/components/ui/ui";
import HowToRead from "@/components/ui/HowToRead";
import { CopyButton, CreatorLine, Title } from "@/components/lookup/LookupCard";
import Core1Range, { type Core1Launches } from "@/components/lookup/Core1Range";
import WalletHistory from "@/components/lookup/WalletHistory";
import ShareCard from "@/components/lookup/ShareCard";
import RecordStrip, { Field } from "@/components/lookup/RecordStrip";
import { EvidenceProvider } from "@/components/lookup/EvidenceLink";
import { solscanAccount } from "@/components/lookup/evidence";
import { tokenRecord, type TokenRecord } from "@/components/lookup/static";
import { Money, intText, shareText } from "@/components/lookup/fmt";
import type { LookupResult, TopList } from "@/components/lookup/types";
import { groupHref, groupName } from "@/lib/groups";
import { ATTRIBUTION, COINGECKO_URL } from "@/lib/dataset";
import { BADGE_MEDIAN_BUY_MAX_USD, FUNDING_KEY_SHARE_MIN_PCT, FUNDING_SAME_WALLET_MIN, LAUNCH_WINDOW_S } from "@/lib/rules";
import MinuteChart from "./MinuteChart";
import Typical from "./Typical";
import FundingView from "./FundingView";
import TokenAlbum from "./TokenAlbum";
import { useFunding, type TokenFunding } from "./useFunding";
import { VERDICTS, verdictOf } from "./verdict";
import s from "./token.module.css";

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "6 Sep 2026" (the site's day format) from an ISO date or time. */
const dayText = (iso: string | null | undefined) => {
  if (!iso) return null;
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return y && m && d ? `${d} ${MONTHS[m - 1]} ${y}` : null;
};
/** "6 Sep 2026, 17:29 UTC" from epoch seconds. */
const timeText = (epoch: number) => {
  const t = new Date(epoch * 1000).toISOString();
  return `${dayText(t)}, ${t.slice(11, 16)} UTC`;
};

/** The shard's record for the token (group size, stale flag), for the record figures. */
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

/** One figure of the strip: label above, the value, one line of context under it. */
function Stat({ label, value, of, context, fig, got = false }: { label: string; value: ReactNode; of?: ReactNode; context?: ReactNode; fig?: Record<string, string | number>; got?: boolean }) {
  return (
    <div className={`${s.stat} ${got ? s.statGot : ""}`}>
      <dt className={s.statLabel}>{label}</dt>
      <dd className={s.statValue}>
        <span {...fig}>{value}</span>
        {of && <span className={s.statOf}> {of}</span>}
      </dd>
      {context && <dd className={s.statContext}>{context}</dd>}
    </div>
  );
}

function WalletLink({ address, label }: { address: string; label: string }) {
  return (
    <a className={s.walletLink} href={solscanAccount(address)} target="_blank" rel="noopener noreferrer" title={address}>
      {label} <code className="mono-addr">{short(address)}</code>
    </a>
  );
}

function MinuteStats({ r, core1, funding }: { r: LookupResult; core1: Core1Launches | null; funding: TokenFunding | null }) {
  const fm = r.first_minute;
  const pool = fm.pool;
  const typicalShare = core1?.share_under_1usd.median;
  const showFunder = !!funding && !!funding.top_funder && funding.top_funder_buyers >= FUNDING_SAME_WALLET_MIN;
  const showCreator = !!funding && !!funding.creator && funding.creator_any > 0;
  return (
    <dl className={s.stats} data-cells={3 + Number(showFunder) + Number(showCreator)}>
      <Stat
        got
        label="Regulars among first-minute buyers"
        value={intText(fm.pool_wallets ?? 0)}
        of={`of ${intText(fm.buyers ?? 0)}`}
        context={pool ? <>most in {groupName(undefined, "core", pool.core_id)}</> : "no confirmed group's regulars"}
      />
      <Stat
        label={`Buys under $${BADGE_MEDIAN_BUY_MAX_USD}`}
        value={shareText(fm.share_buys_under_1usd)}
        context={typeof typicalShare === "number" ? <>typical launch: {shareText(typicalShare)}</> : undefined}
      />
      <Stat
        label="Launches with these regulars"
        value={pool && typeof pool.launches_seen === "number" ? intText(pool.launches_seen) : "None"}
        fig={pool && typeof pool.launches_seen === "number" ? { "data-fig": "pool_launches_seen", "data-core": pool.core_id } : undefined}
        context={pool ? <>read launches of {groupName(undefined, "core", pool.core_id)}</> : undefined}
      />
      {showFunder && funding && (
        <Stat
          label="First SOL from one wallet"
          value={intText(funding.top_funder_buyers)}
          of={`of ${intText(funding.buyers)}`}
          context={
            funding.top_funder_buyers * 100 >= FUNDING_KEY_SHARE_MIN_PCT * funding.buyers ? (
              <WalletLink address={funding.top_funder!} label="funded by" />
            ) : (
              <>{intText(funding.distinct_funders)} different wallets funded them</>
            )
          }
        />
      )}
      {showCreator && funding && (
        <Stat
          label="Sent SOL by the creator"
          value={intText(funding.creator_any)}
          of={`of ${intText(funding.buyers)}`}
          context={<WalletLink address={funding.creator!} label="creator" />}
        />
      )}
    </dl>
  );
}

function RecordStats({ r, rec }: { r: LookupResult; rec: TokenRecord | null | undefined }) {
  const lq = r.liquidity;
  const ok = lq && lq.status === "ok";
  const core = r.dataset.core_id;
  return (
    <dl className={s.stats} data-cells={3}>
      <Stat
        label={core ? "Tokens in its group" : "Group"}
        value={core ? (rec?.coreSize ? intText(rec.coreSize) : rec === undefined ? "…" : "–") : "None"}
        context={core ? groupName(undefined, "core", core) : "in no group"}
      />
      <Stat label="Reported liquidity" value={ok ? <Money v={lq.reported_usd} /> : "n/a"} context="both sides of the main pool" />
      <Stat
        label="Sellable side"
        value={ok ? <Money v={lq.quote_usd} /> : "n/a"}
        context={ok && lq.quote_token ? `${lq.quote_token} side` : "no SOL, USDC or USDT side"}
      />
    </dl>
  );
}

/** Tabs for the first-minute panel: arrow keys move between them; both panels stay in the page (one hidden). */
function MinutePanel({ r, bubbles, onAt }: { r: LookupResult; bubbles: ReturnType<typeof useFunding>["bubbles"]; onAt: (sec: number) => void }) {
  const fm = r.first_minute;
  const [tab, setTab] = useState<"minute" | "funding">("minute");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const label = `${intText(fm.buys ?? 0)} first-minute buys by ${intText(fm.buyers ?? 0)} wallets, placed by second; regulars solid yellow, new faces hollow blue.`;
  const list = bubbles
    ? ([
        ["minute", `The first ${LAUNCH_WINDOW_S} seconds`],
        ["funding", "Who funded them"],
      ] as const)
    : null;
  const onKey = (e: KeyboardEvent, i: number) => {
    if (!list || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
    const j = (i + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length;
    setTab(list[j][0]);
    tabs.current[j]?.focus();
  };
  return (
    <section className={s.minute} aria-labelledby="lk-minute">
      {list ? (
        <div className={s.tabs} role="tablist" aria-label="First minute" id="lk-minute">
          {list.map(([k, t], i) => (
            <button
              key={k}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${k}`}
              aria-selected={tab === k}
              aria-controls={`panel-${k}`}
              tabIndex={tab === k ? 0 : -1}
              className={s.tab}
              onClick={() => setTab(k)}
              onKeyDown={(e) => onKey(e, i)}
            >
              {t}
            </button>
          ))}
        </div>
      ) : (
        <h2 id="lk-minute" className={s.h2}>
          The first {LAUNCH_WINDOW_S} seconds
        </h2>
      )}
      <div role={list ? "tabpanel" : undefined} id="panel-minute" aria-labelledby={list ? "tab-minute" : undefined} hidden={tab !== "minute"}>
        <MinuteChart timeline={fm.timeline ?? []} label={label} onAt={onAt} />
      </div>
      {bubbles && (
        <div role="tabpanel" id="panel-funding" aria-labelledby="tab-funding" hidden={tab !== "funding"}>
          <FundingView data={bubbles} />
        </div>
      )}
    </section>
  );
}

function listValue(t: TopList | undefined) {
  if (!t || t.status !== "ok") return { v: "n/a", sub: "no saved list" };
  if (!t.listed) return { v: "None listed", sub: "no wallets on the saved list" };
  return { v: `${intText(t.pool_wallets ?? 0)} of ${intText(t.listed)}`, sub: "are regulars of a confirmed group" };
}

export default function TokenResult({ r, core1 }: { r: LookupResult; core1: Core1Launches | null }) {
  const fm = r.first_minute;
  const v = verdictOf(r);
  const rec = useRecord(r);
  const { funding, bubbles } = useFunding(r.token);
  const showMinute = fm.status === "ok" && (fm.buyers ?? 0) > 0;
  const ds = r.dataset;
  const [at, setAt] = useState(LAUNCH_WINDOW_S);
  const tl = r.top_lists?.status === "ok" ? r.top_lists : null;
  const traders = listValue(tl?.traders);
  const holders = listValue(tl?.holders);
  const ld = r.last_day;
  return (
    <EvidenceProvider result={r}>
      <article className={s.result} aria-labelledby="lk-verdict">
        <div className={s.band}>
        <div className={s.bandTop}>
        <header className={s.head}>
          <div className={s.ident}>
            <p id="lk-title" className={s.name}>
              <Title r={r} />
            </p>
            <div className={s.tags}>
              {ds.in_dataset && ds.core_id ? (
                <a className={s.group} href={groupHref(ds.core_id)}>
                  {groupName(undefined, "core", ds.core_id)}
                </a>
              ) : (
                <span className={s.groupNone}>{ds.in_dataset ? "In no group" : "Not in the dataset"}</span>
              )}
              {ds.core_confirmed && <ConfirmedPill />}
            </div>
          </div>
          <div className={s.addrRow}>
            <code className={`mono-addr ${s.addr}`}>{r.token}</code>
            <CopyButton text={r.token} />
            <a className={s.ext} href={`https://solscan.io/token/${r.token}`} target="_blank" rel="noopener noreferrer">
              Solscan
            </a>
          </div>
          <h1 id="lk-verdict" className={s.verdict}>
            {VERDICTS[v]}
          </h1>
        </header>
        {showMinute && ds.in_dataset && (
          <TokenAlbum
            token={r.token}
            upTo={at}
            label={`${intText(fm.pool_wallets ?? 0)} of ${intText(fm.buyers ?? 0)} first-minute buyers were regulars, one slot each in buy order.`}
          />
        )}
        </div>

        {showMinute ? <MinuteStats r={r} core1={core1} funding={funding} /> : <RecordStats r={r} rec={rec} />}
        </div>

        {showMinute && <MinutePanel r={r} bubbles={bubbles} onAt={setAt} />}

        {showMinute && <Typical r={r} core1={core1} />}

        {showMinute && (
          <section className={s.block} aria-label="First-minute buyers">
            <WalletHistory page />
          </section>
        )}

        <section className={s.block} aria-labelledby="lk-rec">
          <div className={s.secHead}>
            <h2 id="lk-rec" className={s.h2}>
              Token record
            </h2>
            <p className={s.secNote}>Saved snapshot of {dayText(ds.snapshot_date) ?? "the pull"}, CoinGecko data</p>
          </div>
          <RecordStrip r={r} bare>
            <Field label="Top traders" tone={tl ? undefined : "dim"}>
              {traders.v}
              <span className={s.sub}>{traders.sub}</span>
            </Field>
            <Field label="Top holders" tone={tl ? undefined : "dim"}>
              {holders.v}
              <span className={s.sub}>{holders.sub}</span>
            </Field>
            <Field label="Last day with $1+ traded" tone={ld?.status === "ok" ? undefined : "dim"}>
              {ld?.status === "ok" && ld.day ? dayText(ld.day) : ld?.status === "no_day" ? "None" : "n/a"}
              <span className={s.sub}>from the saved daily candles</span>
            </Field>
            <Field label="First transaction" tone={fm.status === "ok" && fm.t0_epoch ? undefined : "dim"}>
              {fm.status === "ok" && fm.t0_epoch ? timeText(fm.t0_epoch) : "n/a"}
              <span className={s.sub}>{fm.status === "ok" ? "the launch, read from the Solana chain" : "first minute not read"}</span>
            </Field>
            <Field label="Creator" tone={fm.status === "ok" && fm.creator ? undefined : "dim"}>
              {fm.status === "ok" && fm.creator ? <WalletLink address={fm.creator} label="" /> : "n/a"}
              <span className={s.sub}>fee payer of the first successful transaction</span>
            </Field>
          </RecordStrip>
        </section>

        <section className={s.block} aria-labelledby="lk-how">
          <h2 id="lk-how" className={s.h2}>
            How these figures were read
          </h2>
          <div className={s.how}>
            <HowToRead>
            <div className={s.howText}>
              <Core1Range r={r} dist={core1} bare />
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
                {funding ? "First-minute buyers traced to the wallet that sent each its first SOL. " : ""}
                <a href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
                  {ATTRIBUTION}
                </a>{" "}
                (SOL price, top lists, liquidity, daily candles, coin list). These figures describe what was observed, not who
                controls a wallet.
              </p>
            </div>
            </HowToRead>
            <div className={s.share}>
              <ShareCard result={r} />
            </div>
          </div>
        </section>
      </article>
    </EvidenceProvider>
  );
}
