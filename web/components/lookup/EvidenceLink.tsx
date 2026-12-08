"use client";

// Evidence links for the numbers on the token card: each number links to what backs it (a transaction on Solscan, the
// pool on GeckoTerminal, the core on the map, or the card's own list of first-minute buyers, which links every buyer's
// transaction). A number the data cannot back says "not enough data" and why. The evidence is loaded once per card by
// <EvidenceProvider> (./evidence.ts: the result's own fields, then web/public/data/token_static/).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { gtPool, loadEvidence, mapCore, solscanAccount, solscanTx, type Evidence } from "./evidence";
import type { LookupResult } from "./types";
import x from "./extras.module.css";

/** Which buyers the card's list shows (set by the numbers that link to it). */
export type BuyerFilter = "all" | "pool" | "subcent";

type Ctx = {
  ev: Evidence | null;
  loading: boolean;
  failed: boolean;
  retry: () => void;
  filter: BuyerFilter;
  setFilter: (f: BuyerFilter) => void;
  /** set the filter and bring the list into view */
  showBuyers: (f: BuyerFilter) => void;
  listId: string;
};

const EvidenceCtx = createContext<Ctx | null>(null);

export function useEvidence(): Ctx | null {
  return useContext(EvidenceCtx);
}

/** Loads the evidence for one result and shares it with the links and the buyer list inside the card. */
export function EvidenceProvider({ result, children }: { result: LookupResult; children: ReactNode }) {
  const [state, setState] = useState<{ key: string; ev: Evidence | null; failed: boolean }>({ key: "", ev: null, failed: false });
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState<{ key: string; f: BuyerFilter }>({ key: "", f: "all" });
  const key = `${result.token}|${result.origin ?? ""}|${result.generated_at ?? ""}|${attempt}`;
  useEffect(() => {
    let cancelled = false;
    loadEvidence(result).then(
      (ev) => !cancelled && setState({ key, ev, failed: false }),
      () => !cancelled && setState({ key, ev: null, failed: true }),
    );
    return () => {
      cancelled = true;
    };
  }, [result, key]);
  const listId = `lk-buyers-${result.token.slice(0, 8)}`;
  const showBuyers = useCallback(
    (f: BuyerFilter) => {
      setFilter({ key: result.token, f });
      const el = document.getElementById(listId);
      if (el) {
        el.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        el.focus({ preventScroll: true });
      }
    },
    [listId, result.token],
  );
  const value = useMemo<Ctx>(
    () => ({
      ev: state.key === key ? state.ev : null,
      loading: state.key !== key,
      failed: state.key === key && state.failed,
      retry: () => setAttempt((a) => a + 1),
      filter: filter.key === result.token ? filter.f : "all",
      setFilter: (f: BuyerFilter) => setFilter({ key: result.token, f }),
      showBuyers,
      listId,
    }),
    [state, key, filter, result.token, showBuyers, listId],
  );
  return <EvidenceCtx.Provider value={value}>{children}</EvidenceCtx.Provider>;
}

function External({ href, title, children }: { href: string; title: string; children: ReactNode }) {
  return (
    <a className={x.ev} href={href} target="_blank" rel="noopener noreferrer" title={title}>
      {children}
      <span className={x.srOnly}> ({title}, opens in a new tab)</span>
    </a>
  );
}

/** A number backed by one transaction (or two, for a median between two buys). */
export function EvTx({ sig, sigs, children, why }: { sig?: string | null; sigs?: string[] | null; children: ReactNode; why?: string }) {
  const list = (sigs ?? (sig ? [sig] : [])).filter(Boolean);
  if (!list.length) return why ? <Unbacked why={why}>{children}</Unbacked> : <>{children}</>;
  if (list.length === 1) return <External href={solscanTx(list[0])} title="Transaction on Solscan">{children}</External>;
  return (
    <span className={x.evGroup}>
      <External href={solscanTx(list[0])} title="First of the two middle buys, on Solscan">
        {children}
      </External>
      <a className={x.evAlt} href={solscanTx(list[1])} target="_blank" rel="noopener noreferrer" title="Second of the two middle buys, on Solscan">
        2nd<span className={x.srOnly}> middle buy, on Solscan, opens in a new tab</span>
      </a>
    </span>
  );
}

/** A number backed by an account's history on Solscan (a wallet, or the token's own address). */
export function EvAccount({ address, children }: { address?: string | null; children: ReactNode }) {
  if (!address) return <>{children}</>;
  return <External href={solscanAccount(address)} title="Account on Solscan">{children}</External>;
}

/** A number backed by the pool's page on GeckoTerminal (liquidity, candles, top traders and holders). */
export function EvPool({ pool, children, why }: { pool?: string | null; children: ReactNode; why?: string }) {
  const ctx = useEvidence();
  const p = pool ?? ctx?.ev?.pool ?? null;
  if (!p) return ctx?.loading ? <>{children}</> : <Unbacked why={why ?? "no pool address in the saved data"}>{children}</Unbacked>;
  return <External href={gtPool(p)} title="Pool on GeckoTerminal">{children}</External>;
}

/** A number backed by a core on the map. */
export function EvCore({ core, children }: { core: number; children: ReactNode }) {
  return (
    <a className={x.ev} href={mapCore(core)} title={`Core ${core} on the map`}>
      {children}
    </a>
  );
}

/** A count backed by the card's list of first-minute buyers (each row links its transaction). */
export function EvBuyers({ filter = "all", children }: { filter?: BuyerFilter; children: ReactNode }) {
  const ctx = useEvidence();
  if (!ctx) return <>{children}</>;
  if (!ctx.loading && !ctx.ev?.buyers) {
    return <Unbacked why={ctx.ev?.buyersWhy ?? "no buyer list for this read"}>{children}</Unbacked>;
  }
  const what = filter === "pool" ? "pool wallets" : filter === "subcent" ? "sub-cent buyers" : "first-minute buyers";
  return (
    <a
      className={x.ev}
      href={`#${ctx.listId}`}
      title={`List of the ${what}, each with its transaction`}
      onClick={(e) => {
        e.preventDefault();
        ctx.showBuyers(filter);
      }}
    >
      {children}
    </a>
  );
}

/** The value as shown, with a short note that the data cannot back it. */
export function Unbacked({ why, children }: { why: string; children?: ReactNode }) {
  return (
    <span className={x.unbacked}>
      {children}
      <span className={x.ned}>
        {children ? " " : ""}not enough data: {why}
      </span>
    </span>
  );
}

/** A whole line the data cannot support. */
export function NotEnoughData({ why }: { why: string }) {
  return (
    <p className={x.nedLine}>
      <strong>Not enough data</strong>: {why}.
    </p>
  );
}
