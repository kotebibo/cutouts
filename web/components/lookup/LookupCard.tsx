"use client";

import { useState, type ReactNode } from "react";
import { ATTRIBUTION, COINGECKO_URL } from "@/lib/dataset";
import { utc } from "@/lib/format";
import LaunchTimeline, { type Strip } from "./LaunchTimeline";
import type { Core1Typical, FirstMinute, LookupResult, PoolRef, TopList } from "./types";
import { Int, Money, Share, dayText, intText, secText } from "./fmt";
import s from "./lookup.module.css";

/** Map link for a core (web/lib/url.ts: c = core id; age=all so the core shows at every token age). */
export const coreHref = (core: number) => `/#c=${core}&age=all`;

function CoreLink({ core, children }: { core: number; children?: ReactNode }) {
  return <a href={coreHref(core)}>{children ?? `core ${core}`}</a>;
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
      This token is in core {pool.core_id}, so its own saved trader and holder lists are part of that pool&apos;s
      evidence.
    </p>
  );
}

function PoolSentence({ pool, what }: { pool: PoolRef; what: string }) {
  return (
    <>
      <Int v={pool.wallets} /> of the {what} {pool.wallets === 1 ? "is" : "are"} in{" "}
      <CoreLink core={pool.core_id}>core {pool.core_id}&apos;s wallet pool</CoreLink>
      {pool.pool_size ? (
        <>
          {" "}
          (<Int v={pool.pool_size} /> wallets)
        </>
      ) : null}
      {pool.launches_seen ? (
        <>
          ; wallets of that pool were seen buying in the first minute of <Int v={pool.launches_seen} /> read launches
        </>
      ) : null}
      .
    </>
  );
}

function FirstMinuteLine({ r, typical }: { r: LookupResult; typical: Core1Typical | null }) {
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
  const strips: Strip[] = [
    {
      key: "token",
      title: `This token: ${intText(buys)} first-minute buys by ${intText(buyers)} wallets`,
      timeline: fm.timeline ?? [],
      creatorSellS: fm.creator_sell_s,
    },
  ];
  if (typical && typical.token !== r.token) {
    strips.push({
      key: "core1",
      title: `Typical core 1 launch: ${intText(typical.buys)} buys by ${intText(typical.buyers)} wallets`,
      timeline: typical.timeline,
      creatorSellS: typical.creator_sell_s,
    });
  }
  return (
    <Line id="lk-fm" title="First minute" source={fmSource(fm)}>
      <dl className={s.stats}>
        <div className={s.stat}>
          <dt>First-minute buyers</dt>
          <dd className={s.big}>
            <Int v={buyers} />
          </dd>
          <dd className={s.statSub}>
            <Int v={buys} /> buys, creator left out
          </dd>
        </div>
        <div className={s.stat}>
          <dt>Bought under $0.01</dt>
          <dd className={s.big}>
            <Int v={fm.sub_cent_buyers} /> <span className={s.of}>of {intText(buyers)}</span>
          </dd>
          <dd className={s.statSub}>
            <Int v={fm.sub_cent_buys} /> sub-cent buys
          </dd>
        </div>
        <div className={s.stat}>
          <dt>Pool wallets</dt>
          <dd className={s.big}>
            <Int v={fm.pool_wallets} /> <span className={s.of}>of {intText(buyers)}</span>
          </dd>
          <dd className={s.statSub}>
            {fm.pool ? (
              <>
                most in <CoreLink core={fm.pool.core_id} />
              </>
            ) : (
              "in no confirmed core's pool"
            )}
          </dd>
        </div>
      </dl>
      {fm.pool && (
        <p>
          <PoolSentence pool={fm.pool} what="first-minute buyers" />
          {others.length > 0 && (
            <>
              {" "}
              Also in the pools of{" "}
              {others.map((p, i) => (
                <span key={p.core_id}>
                  {i > 0 && ", "}
                  <CoreLink core={p.core_id} /> (<Int v={p.wallets} />)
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
          <caption className={s.visuallyHidden}>This token against core 1</caption>
          <thead>
            <tr>
              <th scope="col" />
              <th scope="col">This token</th>
              <th scope="col">Core 1 ({intText(c1.tokens_read)} launches read)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Median first-minute buy</th>
              <td>
                <Money v={fm.median_buy_usd} />
              </td>
              <td>
                <Money v={c1.median_buy_usd} />
              </td>
            </tr>
            <tr>
              <th scope="row">Buys under $1</th>
              <td>
                <Share v={fm.share_buys_under_1usd} />
              </td>
              <td>
                <Share v={c1.share_buys_under_1usd} />
              </td>
            </tr>
            <tr>
              <th scope="row">Sub-cent buys (under $0.01)</th>
              <td>
                <Share v={subShare} />
              </td>
              <td>
                <Share v={c1.share_sub_cent_buys} />
              </td>
            </tr>
            <tr>
              <th scope="row">First-minute buyers</th>
              <td>
                <Int v={buyers} />
              </td>
              <td>
                <Int v={c1.median_first_minute_buyers} /> <span className={s.dimInline}>median per launch</span>
              </td>
            </tr>
          </tbody>
        </table>
      )}
      <LaunchTimeline strips={strips} />
      <p className={s.muted}>
        First transaction {fm.t0_epoch ? utc(fm.t0_epoch) : "--"}
        {fm.transactions !== null && fm.transactions !== undefined && (
          <>
            ; <Int v={fm.transactions} /> successful transactions in the first 60 seconds
          </>
        )}
        . Creator (fee payer of the first successful transaction):{" "}
        {fm.creator ? (
          <code className={s.addrInline} title={fm.creator}>
            {fm.creator.slice(0, 4)}…{fm.creator.slice(-4)}
          </code>
        ) : (
          "not known"
        )}
        ; first sell {fm.creator_sell_s === null || fm.creator_sell_s === undefined ? "not found in the first minute" : `at ${secText(fm.creator_sell_s)}`}.
      </p>
      {fm.note && <p className={s.muted}>{fm.note}</p>}
    </Line>
  );
}

const listed = (t: TopList | undefined): t is TopList => t?.status === "ok" && !!t.listed;

function listPart(t: TopList, what: string): ReactNode {
  return (
    <>
      <strong>
        <Int v={t.pool_wallets} />
      </strong>{" "}
      of <Int v={t.listed} /> top {what}
    </>
  );
}

const missing = (t: TopList | undefined, what: string) =>
  !t || t.status !== "ok" ? `no ${what} list is available` : `no top ${what} are listed`;

/** "41 of 50 top traders and 1 of 28 top holders are pool wallets.", with a plain clause for a missing list. */
function TopSentence({ traders, holders }: { traders?: TopList; holders?: TopList }) {
  if (listed(traders) && listed(holders)) {
    return (
      <p>
        {listPart(traders, "traders")} and {listPart(holders, "holders")} are pool wallets.
      </p>
    );
  }
  if (listed(traders)) {
    return (
      <p>
        {listPart(traders, "traders")} are pool wallets; {missing(holders, "holders")}.
      </p>
    );
  }
  if (listed(holders)) {
    return (
      <p>
        {listPart(holders, "holders")} are pool wallets; {missing(traders, "traders")}.
      </p>
    );
  }
  return <p className={s.muted}>No top traders or holders are listed for this token.</p>;
}

function TopListsLine({ r }: { r: LookupResult }) {
  const tl = r.top_lists;
  const src = cgSource(tl?.source, tl?.as_of, "top 50 traders, top 40 holders");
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
      <TopSentence traders={tl.traders} holders={tl.holders} />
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

function NameLine({ r }: { r: LookupResult }) {
  const nc = r.name_check;
  const src = "CoinGecko top 1,000 coins, saved 4 Dec 2026";
  if (!nc || nc.status !== "ok") {
    return (
      <Line id="lk-name" title="Name" source={src}>
        <Unavailable message={nc?.message} />
      </Line>
    );
  }
  const c = nc.coin;
  const coin = c ? `${c.name ?? c.id ?? "a listed coin"}${c.symbol ? ` (${c.symbol})` : ""}` : "";
  let text: ReactNode = "No listed coin with this name or symbol.";
  if (nc.result === "borrowed" && c) {
    const what = nc.field === "both" ? "name and symbol" : nc.field === "symbol" ? "symbol" : "name";
    text = (
      <>
        Uses the {what} of <strong>{coin}</strong>,{" "}
        {c.solana_address ? "whose listed Solana address is different." : "which lists no Solana address."}
      </>
    );
  } else if (nc.result === "same_address" && c) {
    text = (
      <>
        Is the listed coin <strong>{coin}</strong> (same Solana address).
      </>
    );
  }
  return (
    <Line id="lk-name" title="Name" source={src}>
      <p>{text}</p>
    </Line>
  );
}

function LiquidityLine({ r }: { r: LookupResult }) {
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
            <Money v={q} />
          </dd>
        </div>
        <div className={s.stat}>
          <dt>Reported liquidity</dt>
          <dd className={s.big}>
            <Money v={rep} />
          </dd>
        </div>
      </dl>
      {share !== null && (
        <p>
          The {side} is <Share v={share} /> of the reported figure; the {side} is what a seller of this token can be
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

function LastDayLine({ r }: { r: LookupResult }) {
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
          <span className={s.num}>{dayText(ld.day)}</span>
        </p>
      )}
    </Line>
  );
}

function CopyButton({ text }: { text: string }) {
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

/** One token's lookup result: five lines, each with its source, plus the first-minute timeline against core 1. */
export default function LookupCard({ result: r, typical }: { result: LookupResult; typical: Core1Typical | null }) {
  const ds = r.dataset;
  const chain = r.first_minute.source === "chain" || r.first_minute.source === "saved_chain_read";
  return (
    <article className={s.card} aria-labelledby="lk-title">
      <header className={s.cardHead}>
        <div className={s.headMain}>
          <h2 id="lk-title" className={s.cardTitle}>
            {r.token_info.name ? (
              <>
                {r.token_info.name}
                {r.token_info.symbol && <span className={s.symbol}> {r.token_info.symbol}</span>}
              </>
            ) : (
              "Check result"
            )}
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
                In the dataset: core {ds.core_id}
                {ds.core_confirmed ? ", launch pattern confirmed" : ""}
              </a>
            ) : (
              <span className={s.chip}>In the dataset, in no core</span>
            )
          ) : (
            <span className={s.chip}>Not in the dataset</span>
          )}
          {r.origin && <span className={`${s.chip} ${s.chipDim}`}>{ORIGIN[r.origin] ?? r.origin}</span>}
        </div>
      </header>
      <FirstMinuteLine r={r} typical={typical} />
      <TopListsLine r={r} />
      <NameLine r={r} />
      <LiquidityLine r={r} />
      <LastDayLine r={r} />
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
  );
}
