"use client";

// Home's worked answer as an album page (sticker-album redesign): the first saved example (Port) with its team header,
// the owner's title from /data/lookup_examples.json, how many buyers got their first SOL from one wallet
// (/data/token_funding.json), and one slot per first-minute buyer in the order of their first buy
// (/data/token_static/NN.json): a regular is a yellow "got" sticker stuck in its slot, a new face an empty dashed slot.
// The page settles once on load: slots are there from the start, stickers press into place in buy order.

import { useEffect, useMemo, useState } from "react";
import { useExamples } from "@/components/lookup/useLookup";
import { intText } from "@/components/lookup/fmt";
import { tokenShardEntry } from "@/components/lookup/evidence";
import { hash01 } from "@/components/observatory/needle";
import { useFunding } from "@/components/token/useFunding";
import { tokenHref } from "@/lib/copy";
import { decodeEntities } from "@/lib/format";
import { groupHref, groupName } from "@/lib/groups";
import { FUNDING_SAME_WALLET_MIN, LAUNCH_WINDOW_S } from "@/lib/rules";
import s from "./home.module.css";

export type Cell = { got: boolean; t: number };

/** One cell per first-minute buyer of a dataset token whose first minute is saved, in the order of their first buy
 *  (web/public/data/token_static/NN.json); got: a regular of a confirmed group. Null while loading or with no rows. */
export function useBuyerCells(token: string | undefined): Cell[] | null {
  const [got, setGot] = useState<{ token: string; cells: Cell[] | null } | null>(null);
  useEffect(() => {
    if (!token) return;
    let live = true;
    tokenShardEntry(token).then((e) => {
      if (!live) return;
      const rows = e && e !== "failed" && e.f ? ((e.f as { b?: unknown[][] }).b ?? []) : [];
      const cells = rows
        .map((r) => ({ got: Array.isArray(r[9]) && (r[9] as unknown[]).length > 0, t: Number(r[3]) || 0, w: String(r[0]) }))
        .sort((a, b) => a.t - b.t || (a.w < b.w ? -1 : 1))
        .map(({ got: g, t }) => ({ got: g, t }));
      setGot({ token, cells: cells.length ? cells : null });
    });
    return () => {
      live = false;
    };
  }, [token]);
  return got && got.token === token ? got.cells : null;
}

/** The album page's slots: a regular's yellow sticker pressed into its slot, a new face's slot left empty (dashed blue).
 *  upTo (seconds): only buyers whose first buy came at or before it are stuck; the rest show their empty slot (the
 *  result page drives it from "Play the minute"). */
export function AlbumGrid({ cells, label, upTo = null, cols = 24 }: { cells: Cell[]; label: string; upTo?: number | null; cols?: number }) {
  const cw = 18;
  const ch = 22;
  const gap = 4;
  const rows = Math.ceil(cells.length / cols);
  const W = cols * (cw + gap) - gap + 8;
  const H = rows * (ch + gap) - gap + 8;
  const items = useMemo(
    () =>
      cells.map((c, i) => {
        const x = 4 + (i % cols) * (cw + gap);
        const y = 4 + Math.floor(i / cols) * (ch + gap);
        return { ...c, i, x, y, tilt: (hash01(i, 7) - 0.5) * 9 };
      }),
    [cells, cols],
  );
  return (
    <svg className={s.grid} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <title>{label}</title>
      {items.map((c) =>
        c.got && (upTo === null || c.t <= upTo) ? (
          <g key={c.i} transform={`translate(${c.x + cw / 2} ${c.y + ch / 2})`}>
            <g className={s.stick} style={upTo === null ? { animationDelay: `${Math.min(1400, c.i * 3.5)}ms` } : undefined}>
              <rect x={-cw / 2} y={-ch / 2} width={cw} height={ch} rx={3} className={s.gotSticker} transform={`rotate(${c.tilt})`} />
            </g>
          </g>
        ) : (
          <rect key={c.i} x={c.x} y={c.y} width={cw} height={ch} rx={3} className={s.needSlot} />
        ),
      )}
    </svg>
  );
}

export default function AlbumPage() {
  const { examples } = useExamples();
  const e = examples?.examples[0];
  const fm = e?.result.first_minute;
  const cells = useBuyerCells(e?.token);
  const { funding } = useFunding(e?.token ?? "");
  const sameWallet =
    funding && funding.top_funder && funding.top_funder_buyers >= FUNDING_SAME_WALLET_MIN ? funding.top_funder_buyers : null;
  if (!e || !fm || fm.status !== "ok") {
    return (
      <section className={s.album} aria-busy="true" aria-label="Example">
        <div className={s.albumSkel} />
      </section>
    );
  }
  const name = decodeEntities(e.name || e.symbol || "Example");
  const core = e.result.dataset.core_id;
  const title = `${name}: ${intText(fm.buyers)} buyers in ${LAUNCH_WINDOW_S} seconds. ${intText(fm.pool_wallets)} were regulars.`;
  return (
    <section className={s.album} aria-labelledby="goku-h" id="lk-prev-sum">
      <div className={s.team}>
        <span className={s.teamName} data-name="">
          {name}
        </span>
        {core ? (
          <a className={s.teamGroup} href={groupHref(core)}>
            {groupName(undefined, "core", core)}
          </a>
        ) : null}
        {e.result.dataset.core_confirmed && <span className="pill pill-amber">Pattern confirmed</span>}
      </div>
      <div className={s.albumBody}>
        <h2 id="goku-h" className={s.albumTitle}>
          <span data-name="">{name}</span>: <span className="num">{intText(fm.buyers)}</span> buyers in {LAUNCH_WINDOW_S} seconds.{" "}
          <span className="num">{intText(fm.pool_wallets)}</span> were regulars.
        </h2>
        {sameWallet !== null && (
          <p className={s.albumLine}>
            <span className="num">{intText(sameWallet)}</span> of them got their first SOL from the same wallet.
          </p>
        )}
        {cells ? <AlbumGrid cells={cells} label={title} /> : <div className={s.gridSkel} />}
        <div className={s.albumFoot}>
          <ul className={s.key}>
            <li>
              <span className={s.keyGot} aria-hidden="true" />
              Regular <span className="scrawl">got</span>
            </li>
            <li>
              <span className={s.keyNeed} aria-hidden="true" />
              New face <span className="scrawl">need</span>
            </li>
          </ul>
          <a className="btn btn-quiet" href={tokenHref(e.token)}>
            See the full answer
          </a>
        </div>
        <p className={s.order}>One slot per first-minute buyer, in the order they first bought.</p>
      </div>
    </section>
  );
}
