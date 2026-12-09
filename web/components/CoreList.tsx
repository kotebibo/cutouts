"use client";

import Icon from "@/components/Icon";
import { memo, useMemo, useState } from "react";
import type { Dataset, GroupRow } from "@/lib/data";
import { css, groupColor, rankMap } from "@/lib/colors";
import { int, pct } from "@/lib/format";
import {
  CONFIDENCE_HELP,
  CONFIDENCE_RANK,
  borrowedCount,
  confidenceOf,
  groupDesc,
  groupName,
  mergedInto,
  shareActive7d,
  type Confidence,
} from "@/lib/groups";
import type { ViewCounts } from "@/lib/age";
import ConfidenceBadge from "./ConfidenceBadge";
import LaunchBadge from "./LaunchBadge";
import { badgeOf } from "@/lib/launch";
import { RECENT_DAYS } from "@/lib/rules";

type SortKey = "tokens" | "active7d" | "confidence";
type ConfFilter = "all" | Confidence | "na";

type Props = {
  ds: Dataset;
  selected: number | null;
  onSelect: (id: number | null) => void;
  /** true while the 30-day age filter is on: rows then also show how many tokens are in view */
  ageOn: boolean;
  view: ViewCounts;
};

function CoreList({ ds, selected, onSelect, ageOn, view }: Props) {
  const [key, setKey] = useState<SortKey>("tokens");
  const [desc, setDesc] = useState(true);
  const [filter, setFilter] = useState("");
  const [conf, setConf] = useState<ConfFilter>("all");
  const ranks = useMemo(() => rankMap(ds.cores), [ds]);
  const live = useMemo(() => ds.cores.filter((c) => mergedInto(c) === null), [ds]);
  const merged = ds.cores.length - live.length;
  const hasConfidence = useMemo(() => ds.cores.some((c) => confidenceOf(c) !== null), [ds]);
  // the share-active column and sort exist only when the data has share_active_7d
  const hasActive = useMemo(() => ds.cores.some((c) => shareActive7d(c) !== null), [ds]);
  const sortKey: SortKey = key === "active7d" && !hasActive ? "tokens" : key;

  const rows = useMemo(() => {
    const f = filter.trim().toLowerCase();
    const list = live.filter((c) => {
      const cc = confidenceOf(c);
      if (conf !== "all" && (conf === "na" ? cc !== null : cc !== conf)) return false;
      if (!f) return true;
      return String(c.id) === f || groupName(c, "core").toLowerCase().includes(f) || (groupDesc(c) ?? "").toLowerCase().includes(f);
    });
    const confVal = (c: GroupRow) => {
      const cc = confidenceOf(c);
      const share = typeof c.confidence_share_c250 === "number" ? c.confidence_share_c250 : 0;
      return cc ? CONFIDENCE_RANK[cc] + share / 10 : -1; // band first, then share at cutoff 250
    };
    const val = (c: GroupRow) => (sortKey === "tokens" ? c.tokens : sortKey === "active7d" ? (shareActive7d(c) ?? -1) : confVal(c));
    // missing values stay at the bottom in either direction
    const na = (c: GroupRow) => ((sortKey === "confidence" && !confidenceOf(c)) || (sortKey === "active7d" && shareActive7d(c) === null) ? 1 : 0);
    return list.sort((a, b) => na(a) - na(b) || (desc ? val(b) - val(a) : val(a) - val(b)) || b.tokens - a.tokens || a.id - b.id);
  }, [live, sortKey, desc, filter, conf]);

  const sortBtn = (k: SortKey, label: string) => (
    <button
      className={sortKey === k ? "on" : ""}
      onClick={() => {
        if (sortKey === k) setDesc(!desc);
        else {
          setKey(k);
          setDesc(true);
        }
      }}
    >
      {label} {sortKey === k ? <Icon name={desc ? "down" : "up"} /> : null}
    </button>
  );

  return (
    <div className="corelist">
      <div className="cl-head">
        <span className="section-title">Cores ({live.length})</span>
        <input className="cl-filter" placeholder="filter" aria-label="Filter cores by number or description" value={filter} onChange={(e) => setFilter(e.target.value)} />
        <select className="cl-conf" aria-label="Filter cores by confidence" value={conf} onChange={(e) => setConf(e.target.value as ConfFilter)} title={CONFIDENCE_HELP}>
          <option value="all">any confidence</option>
          <option value="high">high</option>
          <option value="medium">medium</option>
          <option value="low">low</option>
          <option value="na">n/a</option>
        </select>
      </div>
      <div className="cl-sort">
        sort: {sortBtn("tokens", "size")} {hasActive && sortBtn("active7d", "active 7d")} {sortBtn("confidence", "confidence")}
      </div>
      {ageOn && <div className="dim small">Stats cover all ages; &quot;in view&quot; = {RECENT_DAYS} days old or less.</div>}
      {!hasConfidence && <div className="dim small">No confidence in the data yet (badges show n/a).</div>}
      <div className={`cl-rows${hasActive ? "" : " no-active"}`}>
        {rows.map((c) => {
          const d = groupDesc(c);
          const confirmed = badgeOf(c) === "confirmed";
          const borrowed = borrowedCount(c);
          const active = shareActive7d(c);
          const sub = [
            ageOn ? `${int(view.core.get(c.id) ?? 0)} in view` : null,
            borrowed ? `${int(borrowed)} borrowed name${borrowed === 1 ? "" : "s"}` : null,
            d,
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            <button
              key={c.id}
              className={`cl-row${selected === c.id ? " sel" : ""}`}
              onClick={() => onSelect(selected === c.id ? null : c.id)}
              title={sub || undefined}
            >
              <span className="swatch" style={{ background: css(groupColor(ranks.get(c.id) ?? 999)) }} />
              <span className="cl-label">
                <span className="cl-name">
                  <span className="cl-name-text">{groupName(c, "core")}</span>
                </span>
                {/* the launch marker leads the second line, so a narrow row never cuts the core's name */}
                {(sub || confirmed) && (
                  <span className="cl-desc">
                    {confirmed && <LaunchBadge badge="confirmed" compact />}
                    {confirmed && sub ? " " : null}
                    {sub}
                  </span>
                )}
              </span>
              <ConfidenceBadge g={c} />
              <span className="cl-num">{int(c.tokens)}</span>
              {hasActive && (
                <span className="cl-share" title="share of the core's tokens (all ages) with a day of $1+ volume in the 7 days before the pull">
                  <span className="bar" style={{ width: `${Math.round((active ?? 0) * 100)}%` }} />
                  <span className="bar-text">{pct(active, 0)}</span>
                </span>
              )}
            </button>
          );
        })}
        {rows.length === 0 && <div className="dim small">No core matches.</div>}
      </div>
      {merged > 0 && <div className="dim small">{merged} merged core(s) hidden (see the core they merged into).</div>}
    </div>
  );
}

export default memo(CoreList);
