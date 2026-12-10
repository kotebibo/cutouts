"use client";

// Item 6: the snapshot record every card carries, for all 50,000 dataset tokens whether or not their first minute was
// read: the group and its size, reported liquidity next to the sellable (SOL/USDC/USDT) side, the stale 24-hour volume
// flag and the borrowed-name flag. Group size and the stale flag come from web/public/data/lookup_static/ (analysis/
// lookup_index.py from data/derived/token_flags.parquet); liquidity and the name check from the result itself.

import { useEffect, useState } from "react";
import type { LookupResult } from "./types";
import { tokenRecord, type TokenRecord } from "./static";
import { Money, intText } from "./fmt";
import { decodeEntities } from "@/lib/format";
import { NAME_CHECK_TOP_COINS } from "@/lib/rules";
import Icon from "@/components/Icon";
import s from "./record.module.css";

export function Field({ label, children, tone }: { label: string; children: React.ReactNode; tone?: "flag" | "dim" }) {
  return (
    <div className={`${s.field} ${tone === "flag" ? s.flag : tone === "dim" ? s.dim : ""}`}>
      <dt>{label}</dt>
      <dd>
        {tone === "flag" && <Icon name="flag" className={s.flagIcon} />}
        {children}
      </dd>
    </div>
  );
}

const decoded = (v: string | null | undefined) => (v ? decodeEntities(v) : null);
const TOP = NAME_CHECK_TOP_COINS.toLocaleString("en-US");

/** bare: no heading of its own (the result page gives the section one); children: more fields in the same grid. */
export default function RecordStrip({ r, bare = false, children }: { r: LookupResult; bare?: boolean; children?: React.ReactNode }) {
  // the shard's record for this token: undefined while it loads, null outside the dataset or when the files are missing
  const [loaded, setLoaded] = useState<{ token: string; rec: TokenRecord | null } | null>(null);
  useEffect(() => {
    if (!r.dataset.in_dataset) return;
    let live = true;
    tokenRecord(r.token).then((x) => live && setLoaded({ token: r.token, rec: x }));
    return () => {
      live = false;
    };
  }, [r.token, r.dataset.in_dataset]);
  const rec = !r.dataset.in_dataset ? null : loaded && loaded.token === r.token ? loaded.rec : undefined;

  const ds = r.dataset;
  const lq = r.liquidity;
  const nc = r.name_check;
  const borrowed = nc?.status === "ok" && nc.result === "borrowed";
  const coin = borrowed && nc.coin ? decoded(nc.coin.name) ?? decoded(nc.coin.symbol) : null;
  const lqOk = lq && lq.status === "ok";

  return (
    <section className={`${s.strip} ${bare ? s.bare : ""}`} aria-labelledby={bare ? undefined : "lk-record"} aria-label={bare ? "Token record" : undefined}>
      {!bare && (
        <h3 id="lk-record" className={s.head}>
          Snapshot record
        </h3>
      )}
      <dl className={s.grid}>
        <Field label="Group" tone={ds.in_dataset ? undefined : "dim"}>
          {!ds.in_dataset ? (
            "Not in the dataset"
          ) : ds.core_id ? (
            <>
              <a href={`/groups/${ds.core_id}/`}>Group {ds.core_id}</a>
              <span className={s.sub}>
                {rec?.coreSize ? (
                  <>
                    <span className={s.num}>{intText(rec.coreSize)}</span> tokens
                  </>
                ) : rec === undefined ? (
                  "…"
                ) : null}
                {ds.core_confirmed ? " · launch pattern confirmed" : ""}
              </span>
            </>
          ) : (
            <>
              In no group<span className={s.sub}>no stable group of 5 or more tokens</span>
            </>
          )}
        </Field>
        <Field label="Reported liquidity / sellable side">
          {lqOk ? (
            <>
              <span className={s.num}>
                <Money v={lq.reported_usd} />
              </span>
              <span className={s.sep}> / </span>
              <span className={`${s.num} ${s.strong}`}>
                <Money v={lq.quote_usd} />
              </span>
              <span className={s.sub}>
                {lq.quote_token ? `${lq.quote_token} side of the main pool` : "no SOL, USDC or USDT side"}
              </span>
            </>
          ) : (
            <span className={s.sub}>not available</span>
          )}
        </Field>
        <Field label="24-hour volume" tone={rec?.stale ? "flag" : rec?.stale === false ? undefined : "dim"}>
          {rec?.stale ? (
            <>
              Stale
              <span className={s.sub}>
                saved figure <span className={s.num}>{rec.vol24 !== null ? <Money v={rec.vol24} /> : "above $0"}</span>, no trading in
                the 1 Dec daily candle
              </span>
            </>
          ) : rec?.stale === false ? (
            <>
              Not stale<span className={s.sub}>saved figure agrees with the 1 Dec daily candle</span>
            </>
          ) : rec === undefined ? (
            "…"
          ) : (
            <span className={s.sub}>{ds.in_dataset ? "no daily candles saved" : "only checked for dataset tokens"}</span>
          )}
        </Field>
        <Field label="Name" tone={borrowed ? "flag" : nc?.status === "ok" ? undefined : "dim"}>
          {nc?.status !== "ok" ? (
            <span className={s.sub}>not checked</span>
          ) : borrowed ? (
            <>
              Borrowed
              <span className={s.sub}>
                {coin ? (
                  <>
                    uses the {nc.field === "symbol" ? "symbol" : nc.field === "both" ? "name and symbol" : "name"} of{" "}
                    <span data-name="">{coin}</span>
                  </>
                ) : (
                  `a top-${TOP} coin's name at a different address`
                )}
              </span>
            </>
          ) : nc.result === "same_address" ? (
            <>
              Listed coin<span className={s.sub}>same Solana address as the listed coin</span>
            </>
          ) : (
            <>
              Not borrowed<span className={s.sub}>{`no top-${TOP} coin with this name or symbol`}</span>
            </>
          )}
        </Field>
        {children}
      </dl>
    </section>
  );
}
