"use client";

// X1 on the token card: the token's first-minute buyers, each with how many other dataset tokens list it (saved
// top-trader / top-holder lists, wallets.parquet k minus this token), its wallet pool if any (wallet_pools.parquet,
// confirmed groups), its first buy (linked to the transaction on Solscan) and a link to the wallet on Solscan and on the
// wallet page. Sorted by other tokens, most first. Rows come from <EvidenceProvider> (./evidence.ts).
import { useMemo, useState } from "react";
import { mapCore, solscanAccount, solscanTx, walletPage, type BuyerRow } from "./evidence";
import { useEvidence, type BuyerFilter } from "./EvidenceLink";
import { Int, Money, intText } from "./fmt";
import { SUB_CENT_USD } from "@/lib/rules";
import { F } from "@/lib/Fact";
import x from "./extras.module.css";
import HowToRead from "@/components/ui/HowToRead";

const FIRST_ROWS = 20;
const SUB = `$${SUB_CENT_USD}`;
const C_POOL = "#F5A623"; // amber: regulars (owner's brand brief)

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;

const FILTERS: { f: BuyerFilter; label: string; keep: (b: BuyerRow) => boolean }[] = [
  { f: "all", label: "All", keep: () => true },
  { f: "pool", label: "Regulars", keep: (b) => b.pools.length > 0 },
  { f: "subcent", label: "Sub-cent buyers", keep: (b) => b.subCentBuys > 0 },
];

function PoolCell({ b }: { b: BuyerRow }) {
  if (!b.pools.length) return <span className={x.dim}>none</span>;
  // launches_seen_any is per wallet (any read launch), so it is said once after the pools
  const seen = Math.max(0, ...b.pools.map((p) => p.launchesSeenAny ?? 0));
  return (
    <span>
      <svg width="8" height="8" aria-hidden="true" className={x.poolDot}>
        <circle cx="4" cy="4" r="4" fill={C_POOL} />
      </svg>
      {b.pools.map((p, i) => (
        <span key={p.core}>
          {i > 0 && ", "}
          <a href={mapCore(p.core)}>group {p.core}</a>
        </span>
      ))}
      {seen > 0 && (
        <span className={x.dim}>
          {" "}
          (seen at <Int v={seen} /> read {seen === 1 ? "launch" : "launches"})
        </span>
      )}
    </span>
  );
}

function OtherCell({ b }: { b: BuyerRow }) {
  const title = b.k === 0 ? "Not in any saved top-trader or top-holder list" : b.inLists
    ? `On ${intText(b.k)} dataset tokens' saved lists, this token included`
    : `On ${intText(b.k)} dataset tokens' saved lists`;
  return (
    <span title={title}>
      <Int v={b.other} />
      {b.k === 0 && <span className={x.dim}> not listed</span>}
    </span>
  );
}

/** The card's list of first-minute buyers. Hidden until the evidence has loaded; says why when there is none. */
/** page: the result page's own section (no inset, a section-level heading); default: inside a card. */
export default function WalletHistory({ page = false }: { page?: boolean }) {
  const ctx = useEvidence();
  const [all, setAll] = useState<string | null>(null); // token whose full list is open
  const active = ctx?.filter ?? "all";
  const buyers = ctx?.ev?.buyers ?? null;
  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((d) => [d.f, buyers ? buyers.filter(d.keep).length : 0])) as Record<BuyerFilter, number>,
    [buyers],
  );
  if (!ctx) return null;
  const head = (
    <div className={`${x.lineHead} ${page ? x.pageHead : ""}`}>
      {page ? (
        <h2 id={`${ctx.listId}-h`}>First-minute buyers</h2>
      ) : (
        <h3 id={`${ctx.listId}-h`}>First-minute buyers and their other tokens</h3>
      )}
      <span className={x.source}>Saved top-trader and top-holder lists · regulars of confirmed groups</span>
    </div>
  );
  if (ctx.loading) {
    return (
      <section className={`${x.section} ${page ? x.sectionPage : ""}`} aria-labelledby={`${ctx.listId}-h`} aria-busy="true" id={ctx.listId} tabIndex={-1}>
        {head}
        <div className={x.skRow} />
        <div className={x.skRow} />
        <div className={x.skRow} />
      </section>
    );
  }
  if (ctx.failed || !buyers) {
    return (
      <section className={`${x.section} ${page ? x.sectionPage : ""}`} aria-labelledby={`${ctx.listId}-h`} id={ctx.listId} tabIndex={-1}>
        {head}
        <p className={x.nedLine}>
          <strong>Not enough data</strong>: {ctx.failed ? "the evidence file could not be loaded" : ctx.ev?.buyersWhy ?? "no buyer list for this read"}.
        </p>
        {ctx.failed && (
          <button type="button" className={x.btn} onClick={ctx.retry}>
            Try again
          </button>
        )}
      </section>
    );
  }
  const def = FILTERS.find((d) => d.f === active) ?? FILTERS[0];
  const rows = buyers.filter(def.keep);
  const token = ctx.listId;
  const open = all === token;
  const shown = open ? rows : rows.slice(0, FIRST_ROWS);
  return (
    <section className={`${x.section} ${page ? x.sectionPage : ""}`} aria-labelledby={`${ctx.listId}-h`} id={ctx.listId} tabIndex={-1}>
      {head}
      {page ? (
        <HowToRead>
          <p>
            Other dataset tokens: how many of the <F k="dataset_tokens" /> tokens list the wallet among their saved top
            traders or holders, this token left out. Each first buy links to its transaction on Solscan.
          </p>
        </HowToRead>
      ) : (
        <p className={x.lead}>
          Other dataset tokens: how many of the <F k="dataset_tokens" /> tokens list the wallet among their saved top traders
          or holders, this token left out. Each first buy links to its transaction on Solscan.
        </p>
      )}
      <div className={x.chips} role="group" aria-label="Show buyers">
        {FILTERS.map((d) => (
          <button
            key={d.f}
            type="button"
            className={x.chip}
            aria-pressed={active === d.f}
            onClick={() => ctx.setFilter(d.f)}
          >
            {d.label} <span className={x.num}>{intText(counts[d.f])}</span>
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className={x.dim}>No first-minute buyer matches this filter.</p>
      ) : (
        <div className={x.tableWrap}>
          <table className={x.table}>
            <caption className={x.srOnly}>
              {def.label === "All" ? "First-minute buyers" : def.label}, most other dataset tokens first
            </caption>
            <thead>
              <tr>
                <th scope="col">Wallet</th>
                <th scope="col" className={x.right}>
                  Other dataset tokens
                </th>
                <th scope="col">Regular of</th>
                <th scope="col" className={x.right}>
                  First buy
                </th>
                <th scope="col" className={x.right}>
                  Buys
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((b) => (
                <tr key={b.wallet}>
                  <th scope="row" className={x.walletCell}>
                    <a href={solscanAccount(b.wallet)} target="_blank" rel="noopener noreferrer" title={`${b.wallet} on Solscan`} className={x.mono}>
                      {short(b.wallet)}
                      <span className={x.srOnly}> on Solscan, opens in a new tab</span>
                    </a>{" "}
                    <a href={walletPage(b.wallet)} className={x.small} title="This wallet's saved history on this site">
                      history
                    </a>
                    {b.label && (
                      <span className={x.tag} data-name="">
                        {b.label}
                      </span>
                    )}
                  </th>
                  <td className={x.right} data-label="Other dataset tokens">
                    <OtherCell b={b} />
                  </td>
                  <td className={x.poolTd} data-label="Regular of">
                    <PoolCell b={b} />
                  </td>
                  <td className={x.right} data-label="First buy">
                    {b.firstSig ? (
                      <a href={solscanTx(b.firstSig)} target="_blank" rel="noopener noreferrer" title="Transaction on Solscan">
                        <span className={x.num}>{b.firstS} s</span> · <Money v={b.firstUsd} />
                        <span className={x.srOnly}> transaction on Solscan, opens in a new tab</span>
                      </a>
                    ) : (
                      <>
                        <span className={x.num}>{b.firstS} s</span> · <Money v={b.firstUsd} />{" "}
                        <span className={x.ned}>not enough data: no signature saved</span>
                      </>
                    )}
                  </td>
                  <td className={x.right} data-label="Buys">
                    <Int v={b.buys} />
                    {b.subCentBuys > 0 && (
                      <span className={x.dim} title={`Buys under ${SUB}`}>
                        {" "}
                        (<Int v={b.subCentBuys} /> under {SUB})
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > FIRST_ROWS && (
        <button type="button" className={x.btn} onClick={() => setAll(open ? null : token)} aria-expanded={open}>
          {open ? `Show the first ${intText(FIRST_ROWS)}` : `Show all ${intText(rows.length)}`}
        </button>
      )}
    </section>
  );
}
