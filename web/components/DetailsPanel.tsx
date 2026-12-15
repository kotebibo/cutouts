"use client";

import Icon from "@/components/Icon";
import { ConfirmedPill } from "@/components/ui/ui";
import { useEffect, useRef } from "react";
import type { Dataset, GroupRow } from "@/lib/data";
import { int, pct, shortAddr, usdP } from "@/lib/format";
import { groupHref, groupName } from "@/lib/groups";
import { BADGE_LABEL, badgeOf, launchOf, linkingWallets, type LaunchBadge } from "@/lib/launch";
import { tokenHref } from "@/lib/copy";

type Props = {
  ds: Dataset;
  /** strings version: re-renders when token names arrive */
  v: number;
  token: number | null;
  core: number | null;
  sub: number | null;
  onSelectCore: (id: number | null) => void;
  onClose: () => void;
};

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/**
 * The one floating card over the map (owner, 11 Dec): for a group its name, its badge, three figures and "Open group";
 * for a token its name, address, group and "Check this token". Top right on wide windows; on phones a bottom sheet
 * pinned to the foot of the map (map.css). Every figure is read from cores.json, as on the group's own page.
 */
export default function DetailsPanel(p: Props) {
  const { ds, token } = p;
  const ref = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const selection = `${p.token}|${p.core}|${p.sub}`;
  // A selection made from the key moves focus into the card, so keyboard users land on what they opened; map clicks and
  // the search leave focus alone. Closing the card returns focus to the control that opened it.
  useEffect(() => {
    const el = ref.current;
    const active = document.activeElement;
    if (!el || !(active instanceof HTMLElement) || el.contains(active) || !active.closest(".mx-legend")) return;
    opener.current = active;
    el.focus({ preventScroll: true });
  }, [selection]);
  useEffect(
    () => () => {
      const o = opener.current;
      const a = document.activeElement;
      if (o?.isConnected && (!a || a === document.body)) o.focus({ preventScroll: true });
    },
    [],
  );

  const sub = token === null && p.sub ? ds.subById.get(p.sub) : undefined;
  const core = token === null && !sub && p.core ? ds.coreById.get(p.core) : undefined;

  return (
    <aside className="mx-card" ref={ref} tabIndex={-1} aria-label={token !== null ? "Selected token" : "Selected group"}>
      <button type="button" className="mx-close" onClick={p.onClose} aria-label="Close (Esc)">
        <Icon name="close" />
      </button>
      {token !== null ? (
        <TokenCard ds={ds} i={token} onSelectCore={p.onSelectCore} />
      ) : sub ? (
        <GroupCard ds={ds} g={sub} kind="sub" />
      ) : core ? (
        <GroupCard ds={ds} g={core} kind="core" />
      ) : null}
    </aside>
  );
}

function TokenCard({ ds, i, onSelectCore }: { ds: Dataset; i: number; onSelectCore: (id: number | null) => void }) {
  const addr = ds.address(i);
  const name = ds.name(i);
  const sym = ds.str("symbol", i);
  const masked = ds.value("name_masked", i) === true;
  const core = ds.core ? ds.core[i] : 0;
  const confirmed = core > 0 && badgeOf(ds.coreById.get(core)) === "confirmed";
  return (
    <section className="mx-det">
      <p className="mx-det-kicker">Token</p>
      <h2 className="mx-det-title mx-det-token">
        <span data-name="">{name || "…"}</span>
        {sym && sym !== name && !masked ? (
          <span className="mx-det-sym" data-name="">
            {" "}
            {sym}
          </span>
        ) : null}
      </h2>
      {addr && (
        <p className="mx-det-addr" title={addr}>
          {shortAddr(addr)}
        </p>
      )}
      <div className="mx-det-group">
        {core > 0 ? (
          <>
            <span className="mx-det-in">In</span>
            <button type="button" className="mx-chip" onClick={() => onSelectCore(core)}>
              {groupName(undefined, "core", core)}
            </button>
            {confirmed && <ConfirmedPill />}
          </>
        ) : (
          <span className="mx-det-in">{ds.linked[i] ? "In no group" : "Not linked to other tokens"}</span>
        )}
      </div>
      {addr ? (
        <a className="btn btn-amber mx-det-action" href={tokenHref(addr)}>
          Check this token
        </a>
      ) : (
        <p className="mx-det-text">Loading the address…</p>
      )}
    </section>
  );
}

type Fig = { label: string; value: string; word?: boolean };

/**
 * A group's three figures, chosen as its own page chooses its headline numbers (app/groups/[id]): tokens; its regulars
 * (confirmed), else the share of first-minute buyers seen on 2+ of its read tokens, else first-minute buyers or linking
 * wallets; and the median first-minute buy (else, unread, "Too many transactions" when every token tried had more than
 * 2,000, otherwise "Not read yet").
 */
function groupFigures(g: GroupRow): Fig[] {
  const l = launchOf(g);
  const badge = badgeOf(g);
  const read = num(l?.tokens_read) ?? 0;
  const share = num(l?.share_buyers_recurring);
  const buy = num(l?.median_buy_usd);
  const buyers = num(l?.first_minute_buyers);
  const linking = linkingWallets(l);
  const pool = badge === "confirmed" ? (num(l?.pool_wallets) ?? linking) : null;
  const out: Fig[] = [{ label: "Tokens", value: int(g.tokens) }];
  if (pool !== null) out.push({ label: "Regulars", value: int(pool) });
  else if (share !== null) out.push({ label: "Recurring first-minute buyers", value: pct(share) });
  else if (read > 0 && buyers !== null) out.push({ label: "First-minute buyers", value: int(buyers) });
  else if (linking !== null) out.push({ label: "Linking wallets", value: int(linking) });
  if (buy !== null) out.push({ label: "Median first-minute buy", value: usdP(buy) });
  else if (read === 0 && badge !== null)
    out.push({ label: "First minute", value: num(l?.skipped_over_2000) ? "Too many transactions" : "Not read yet", word: true });
  else if (read > 0) out.push({ label: "Tokens read from the chain", value: int(read) });
  return out;
}

function Badge({ badge }: { badge: LaunchBadge }) {
  return badge === "confirmed" ? <ConfirmedPill /> : <span className="pill pill-quiet">{BADGE_LABEL[badge]}</span>;
}

function GroupCard({ ds, g, kind }: { ds: Dataset; g: GroupRow; kind: "core" | "sub" }) {
  const parent = kind === "sub" && g.core_id ? g.core_id : null;
  const pageId = kind === "core" ? g.id : parent;
  const badge = kind === "core" ? badgeOf(g) : null;
  const figs: Fig[] = kind === "core" ? groupFigures(g) : [{ label: "Tokens", value: int(g.tokens) }];
  return (
    <section className="mx-det">
      {kind === "sub" && <p className="mx-det-kicker">{parent ? `Part of ${groupName(ds.coreById.get(parent), "core", parent)}` : "Sub-group"}</p>}
      <h2 className="mx-det-title">{groupName(g, kind)}</h2>
      {badge && (
        <p className="mx-det-badge">
          <Badge badge={badge} />
        </p>
      )}
      <dl className={`mx-figs mx-figs-${figs.length}`}>
        {figs.map((f) => (
          <div key={f.label} className={f.word ? "mx-fig mx-fig-word" : "mx-fig"}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
      {pageId ? (
        <a className="btn btn-amber mx-det-action" href={groupHref(pageId)}>
          Open group
        </a>
      ) : null}
    </section>
  );
}
