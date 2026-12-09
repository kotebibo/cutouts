"use client";

import { RECUR_MIN_TOKENS } from "@/lib/rules";
import Icon from "@/components/Icon";
import { ConfirmedPill } from "@/components/ui/ui";
import { useEffect, useRef } from "react";
import type { Dataset, GroupRow } from "@/lib/data";
import { int, pct, shortAddr } from "@/lib/format";
import { groupHref, groupName } from "@/lib/groups";
import { badgeOf, launchOf } from "@/lib/launch";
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
 * The slim card over the map (owner's brief, 9 Dec): a group shows its name, token count, the "Pattern confirmed" pill
 * where it applies, one sentence and "Open group page"; a token shows its name, its group and "Check this token".
 * Statistics, launch tests and families live on the group's own page.
 */
export default function DetailsPanel(p: Props) {
  const { ds, token } = p;
  const ref = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const selection = `${p.token}|${p.core}|${p.sub}`;
  // A selection made from the side panel's controls (legend, search) moves focus into the card, so keyboard users land
  // on what they opened; map clicks leave focus alone. Closing the card returns focus to the control that opened it.
  useEffect(() => {
    const el = ref.current;
    const active = document.activeElement;
    if (!el || !(active instanceof HTMLElement) || el.contains(active) || !active.closest(".sidebar")) return;
    if (active.closest(".search")) return; // a search pick keeps focus in the search box, ready for the next query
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
    <aside className="details" ref={ref} tabIndex={-1} aria-label="Selection">
      <button className="close" onClick={p.onClose} aria-label="Close (Esc)">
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
    <section className="det">
      <h2 className="det-title">
        <span data-name="">{name || "…"}</span>
        {sym && sym !== name && !masked ? (
          <span className="det-sym" data-name="">
            {" "}
            {sym}
          </span>
        ) : null}
      </h2>
      {addr && (
        <p className="det-addr" title={addr}>
          {shortAddr(addr)}
        </p>
      )}
      <div className="det-group">
        {core > 0 ? (
          <>
            <span className="det-in">In</span>
            <button className="det-grouplink" onClick={() => onSelectCore(core)}>
              {groupName(undefined, "core", core)}
            </button>
            {confirmed && <ConfirmedPill />}
          </>
        ) : (
          <span className="det-in">{ds.linked[i] ? "In no group" : "Not linked to other tokens"}</span>
        )}
      </div>
      {addr ? (
        <a className="btn btn-quiet det-action" href={tokenHref(addr)}>
          Check this token
        </a>
      ) : (
        <p className="det-text">Loading the address…</p>
      )}
    </section>
  );
}

/** One sentence for a group: the share of first-minute buyers on its read tokens seen at RECUR_MIN_TOKENS or more of
 *  them (the launch badge's first test; the report's own one-decimal form), when it was read. */
function groupSentence(g: GroupRow): string | null {
  const badge = badgeOf(g);
  if (!badge) return null;
  if (badge === "not checked") return "No token of this group has been read from the chain yet.";
  const share = num(launchOf(g)?.share_buyers_recurring);
  return share === null ? null : `${pct(share, 1)} of its first-minute buyers were seen at ${RECUR_MIN_TOKENS} or more of its read launches.`;
}

function GroupCard({ ds, g, kind }: { ds: Dataset; g: GroupRow; kind: "core" | "sub" }) {
  const parent = kind === "sub" && g.core_id ? g.core_id : null;
  const pageId = kind === "core" ? g.id : parent;
  const confirmed = kind === "core" && badgeOf(g) === "confirmed";
  const sentence = kind === "core" ? groupSentence(g) : parent ? `Part of ${groupName(ds.coreById.get(parent), "core", parent)}.` : null;
  return (
    <section className="det">
      <h2 className="det-title">{groupName(g, kind)}</h2>
      <div className="det-meta">
        <p className="det-num">
          <span className="det-big">{int(g.tokens)}</span> <span className="det-label">tokens</span>
        </p>
        {confirmed && <ConfirmedPill />}
      </div>
      {sentence && <p className="det-text">{sentence}</p>}
      {pageId ? (
        <a className="btn btn-quiet det-action" href={groupHref(pageId)}>
          Open group page
        </a>
      ) : null}
    </section>
  );
}
