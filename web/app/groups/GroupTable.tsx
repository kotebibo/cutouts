"use client";

import { useMemo, useState } from "react";
import { BADGE_LABEL, type LaunchBadge } from "@/lib/launch";
import s from "./groups.module.css";

export type GroupListRow = { id: number; name: string; href: string; tokens: number; tokensText: string; badge: LaunchBadge };

type Key = "name" | "tokens" | "tag";
type Dir = "asc" | "desc";

/** Tag order: the confirmed pattern first, then read but not confirmed, then not read. */
const TAG_RANK: Record<LaunchBadge, number> = { confirmed: 0, "not confirmed": 1, "not checked": 2 };
/** Direction a column takes on its first click. */
const FIRST_DIR: Record<Key, Dir> = { name: "asc", tokens: "desc", tag: "asc" };
const COLS: { key: Key; label: string; num?: boolean }[] = [
  { key: "name", label: "Group" },
  { key: "tokens", label: "Tokens", num: true },
  { key: "tag", label: "Launch pattern" },
];
const SAYS: Record<Key, Record<Dir, string>> = {
  name: { asc: "by group number, lowest first", desc: "by group number, highest first" },
  tokens: { asc: "by tokens, fewest first", desc: "by tokens, most first" },
  tag: { asc: "by launch pattern, confirmed first", desc: "by launch pattern, not checked first" },
};

function compare(a: GroupListRow, b: GroupListRow, key: Key, dir: Dir): number {
  const sign = dir === "asc" ? 1 : -1;
  if (key === "name") return sign * (a.id - b.id);
  if (key === "tokens") return sign * (a.tokens - b.tokens) || a.id - b.id;
  return sign * (TAG_RANK[a.badge] - TAG_RANK[b.badge]) || b.tokens - a.tokens || a.id - b.id;
}

function SortMark({ dir }: { dir: Dir | null }) {
  return (
    <svg className={s.sortMark} viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      {dir === null ? (
        <path d="M5 6.5 8 3.5l3 3M5 9.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
      ) : dir === "asc" ? (
        <path d="M8 13V3M4 7l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      ) : (
        <path d="M8 3v10M4 9l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      )}
    </svg>
  );
}

/** The groups list: one row per group (name, tokens, launch pattern), sortable by each column; tokens, most first, to start. */
export default function GroupTable({ rows }: { rows: GroupListRow[] }) {
  const [sort, setSort] = useState<{ key: Key; dir: Dir }>({ key: "tokens", dir: "desc" });
  const [said, setSaid] = useState("");
  const sorted = useMemo(() => [...rows].sort((a, b) => compare(a, b, sort.key, sort.dir)), [rows, sort]);

  const sortBy = (key: Key) => {
    const dir: Dir = sort.key === key ? (sort.dir === "asc" ? "desc" : "asc") : FIRST_DIR[key];
    setSort({ key, dir });
    setSaid(`Sorted ${SAYS[key][dir]}.`);
  };

  return (
    <div className={s.tableBox}>
      <table className={s.table}>
        <caption className="sr-only">Groups, sorted {SAYS[sort.key][sort.dir]}</caption>
        <thead>
          <tr>
            {COLS.map((c) => {
              const on = sort.key === c.key;
              return (
                <th
                  key={c.key}
                  scope="col"
                  className={c.num ? s.numCol : undefined}
                  aria-sort={on ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                >
                  <button type="button" className={`${s.sortBtn} ${on ? s.sortOn : ""}`} onClick={() => sortBy(c.key)}>
                    {c.label}
                    <SortMark dir={on ? sort.dir : null} />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.id}>
              <th scope="row">
                <a className={s.rowLink} href={r.href}>
                  {r.name}
                </a>
              </th>
              <td className={s.numCol}>{r.tokensText}</td>
              <td>
                {r.badge === "confirmed" ? (
                  <span className="pill pill-amber">{BADGE_LABEL[r.badge]}</span>
                ) : r.badge === "not confirmed" ? (
                  <span className="pill pill-quiet">{BADGE_LABEL[r.badge]}</span>
                ) : (
                  <span className={s.tagQuiet}>{BADGE_LABEL[r.badge]}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
