"use client";

// "Who funded them" (owner, 10 Dec 2026; research/bubbles.md): every first-minute buyer as a bubble (area by its
// first-minute buy in USD, with a floor; solid amber = a regular, hollow light blue = a new face), every wallet that sent
// the first SOL to 2 or more of them as a larger neutral bubble with a thin line to each, and the token's creator as its
// own marked bubble with lines to the buyers it sent SOL to. The layout is computed at build time
// (analysis/n21b_bubbles_site.py); this component only draws it. A funder or the creator can be picked by click or
// keyboard for its figures and a Solscan link; a table carries the same figures. Describes where first SOL came from,
// never who controls a wallet.

import { useMemo, useState, type KeyboardEvent } from "react";
import { intText } from "@/components/lookup/fmt";
import { solscanAccount } from "@/components/lookup/evidence";
import type { BubbleFile, BubbleNode } from "./useFunding";
import { FUNDING_FIRST_TXS } from "@/lib/rules";
import HowToRead from "@/components/ui/HowToRead";
import s from "./token.module.css";

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;

function Details({ node, buyers }: { node: BubbleNode; buyers: number }) {
  const creator = node.k === "c";
  return (
    <div className={s.fvDetails}>
      <p className={s.fvDetailsHead}>
        <span className={s.fvDetailsKind}>{creator ? "The token's creator" : "Funder"}</span>
        <code className="mono-addr" title={node.id}>
          {short(node.id)}
        </code>
      </p>
      <dl className={s.fvFacts}>
        {creator ? (
          <div>
            <dt>Buyers sent SOL by the token&apos;s creator</dt>
            <dd>
              {intText(node.n ?? 0)} of {intText(buyers)}
            </dd>
          </div>
        ) : (
          <>
            <div>
              <dt>Buyers here with their first SOL from it</dt>
              <dd>
                {intText(node.n ?? 0)} of {intText(buyers)}
              </dd>
            </div>
            <div>
              <dt>Regulars among them</dt>
              <dd>{intText(node.nreg ?? 0)}</dd>
            </div>
            <div>
              <dt>Regulars it funded across the traced tokens</dt>
              <dd>{intText(node.regAll ?? 0)}</dd>
            </div>
            {node.fromCreator && (
              <div>
                <dt>Sent SOL by the token&apos;s creator</dt>
                <dd>Yes</dd>
              </div>
            )}
          </>
        )}
      </dl>
      <a className={s.fvOpen} href={solscanAccount(node.id)} target="_blank" rel="noopener noreferrer">
        Open on Solscan
      </a>
    </div>
  );
}

export default function FundingView({ data }: { data: BubbleFile }) {
  const [sel, setSel] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const hubs = useMemo(
    () =>
      data.nodes
        .map((n, i) => ({ n, i }))
        .filter((x) => x.n.k !== "b")
        .sort((a, b) => (a.n.k === "c" ? -1 : b.n.k === "c" ? 1 : (b.n.n ?? 0) - (a.n.n ?? 0))),
    [data],
  );
  const linked = useMemo(() => {
    if (sel === null) return null;
    const set = new Set<number>([sel]);
    for (const [b, h] of data.links) if (h === sel) set.add(b);
    return set;
  }, [sel, data]);
  const pick = (i: number) => setSel((cur) => (cur === i ? null : i));
  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(i);
    }
  };
  const selNode = sel !== null ? data.nodes[sel] : null;
  const hasCreator = data.nodes.some((n) => n.k === "c");
  const hasFunder = data.nodes.some((n) => n.k === "f");

  return (
    <div className={s.fv}>
      <p className={s.fvCaption}>{data.caption}</p>
      <div className={s.fvBody}>
        <div className={s.fvPlot}>
          <svg
            viewBox={`0 0 ${data.w} ${data.h}`}
            className={s.fvSvg}
            role="group"
            aria-label="Bubbles: first-minute buyers and the wallets that sent them their first SOL. Use Tab to reach the funders."
          >
            <g className={s.fvLinks}>
              {data.links.map(([b, h], i) => {
                const A = data.nodes[b];
                const B = data.nodes[h];
                const on = linked ? linked.has(b) && h === sel : false;
                const cr = B.k === "c";
                return (
                  <line
                    key={i}
                    x1={A.x}
                    y1={A.y}
                    x2={B.x}
                    y2={B.y}
                    className={`${cr ? s.fvLinkCreator : s.fvLink} ${linked ? (on ? s.fvOn : s.fvOff) : ""}`}
                  />
                );
              })}
            </g>
            {data.nodes.map((n, i) =>
              n.k === "b" ? (
                n.reg ? (
                  <circle key={i} cx={n.x} cy={n.y} r={n.r} className={`${s.fvBuyerReg} ${linked && !linked.has(i) ? s.fvOff : ""}`} />
                ) : (
                  <circle
                    key={i}
                    cx={n.x}
                    cy={n.y}
                    r={Math.max(1.5, n.r - 0.75)}
                    className={`${s.fvBuyerNew} ${linked && !linked.has(i) ? s.fvOff : ""}`}
                  />
                )
              ) : null,
            )}
            {hubs.map(({ n, i }) => (
              <g
                key={i}
                role="button"
                tabIndex={0}
                aria-pressed={sel === i}
                aria-label={
                  n.k === "c"
                    ? `The token's creator ${short(n.id)}: sent SOL to ${n.n} buyers`
                    : `Funder ${short(n.id)}: first SOL to ${n.n} buyers`
                }
                className={`${s.fvHub} ${n.k === "c" ? s.fvCreator : s.fvFunder} ${sel === i ? s.fvSel : ""}`}
                onClick={() => pick(i)}
                onKeyDown={(e) => onKey(e, i)}
              >
                <circle cx={n.x} cy={n.y} r={n.r} />
                {n.k === "c" && <circle cx={n.x} cy={n.y} r={Math.max(3, n.r - 5)} className={s.fvCreatorInner} />}
                <text x={n.x + n.r + 6} y={n.y + 5} textAnchor="start" className={s.fvHubLabel}>
                  {n.k === "c" ? "creator" : n.n}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <aside className={s.fvSide}>
          {selNode ? (
            <Details node={selNode} buyers={data.buyers} />
          ) : (
            <p className={s.fvPrompt}>{hasCreator ? "Pick a funder or the creator to see its figures." : "Pick a funder to see its figures."}</p>
          )}
          <ul className={s.fvLegend}>
            <li>
              <span className={`${s.sw} ${s.swReg}`} aria-hidden="true" />
              Regular
            </li>
            <li>
              <span className={`${s.sw} ${s.swNew}`} aria-hidden="true" />
              New face
            </li>
            {hasFunder && (
              <li>
                <span className={`${s.sw} ${s.swFunder}`} aria-hidden="true" />
                Funder of two or more
              </li>
            )}
            {hasCreator && (
              <li>
                <svg className={s.swSvg} viewBox="0 0 14 14" width="14" height="14" aria-hidden="true">
                  <circle cx="7" cy="7" r="6.5" className={s.swCreatorDisc} />
                  <circle cx="7" cy="7" r="3.5" className={s.swCreatorRing} />
                </svg>
                The token&apos;s creator
              </li>
            )}
          </ul>
          <HowToRead>
            <p>Each small bubble is a first-minute buyer; its area is the buyer&apos;s first-minute buy in USD.</p>
            <p>
              A larger bubble is a wallet that sent the first SOL to two or more of them, with a line to each; funders of a
              single buyer are not drawn. A first SOL is the first incoming SOL in the wallet&apos;s first {FUNDING_FIRST_TXS}{" "}
              transactions.
            </p>
          </HowToRead>
        </aside>
      </div>
      <button type="button" className={`btn btn-quiet ${s.fvToggle}`} aria-expanded={table} onClick={() => setTable((v) => !v)}>
        {table ? "Hide the table" : "Show as a table"}
      </button>
      <div className={s.fvTableWrap} hidden={!table} data-verify-show="">
        <table className={s.fvTable}>
          <caption>Funders of two or more first-minute buyers, and the token&apos;s creator</caption>
          <thead>
            <tr>
              <th scope="col">Wallet</th>
              <th scope="col">Buyers here</th>
              <th scope="col">Regulars among them</th>
              <th scope="col">Regulars funded, traced tokens</th>
            </tr>
          </thead>
          <tbody>
            {hubs.map(({ n, i }) => (
              <tr key={i}>
                <th scope="row">
                  <a href={solscanAccount(n.id)} target="_blank" rel="noopener noreferrer">
                    <code className="mono-addr">{short(n.id)}</code>
                  </a>
                  <span className={s.fvRole}>{n.k === "c" ? "creator, sent SOL" : "first SOL"}</span>
                </th>
                <td>{intText(n.n ?? 0)}</td>
                <td>{n.k === "c" ? "" : intText(n.nreg ?? 0)}</td>
                <td>{n.k === "c" ? "" : intText(n.regAll ?? 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={s.fvNote}>
          Of {intText(data.buyers)} first-minute buyers, {intText(data.funders_single)} got their first SOL from a wallet that
          funded no other buyer here, and {intText(data.no_funder)} had no SOL in their first {FUNDING_FIRST_TXS} transactions.
        </p>
      </div>
    </div>
  );
}
