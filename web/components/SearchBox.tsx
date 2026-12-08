"use client";

import { useMemo, useState } from "react";
import type { Dataset } from "@/lib/data";
import { DATASET_CAVEAT, DATASET_DESC } from "@/lib/dataset";
import { shortAddr, usd, utc } from "@/lib/format";
import { RECENT_DAYS } from "@/lib/rules";

const ADDRESS_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const LIMIT = 40;

type Props = {
  ds: Dataset;
  ready: boolean;
  onPick: (i: number) => void;
  /** age filter: results are limited to it (1 = in view); null = all ages */
  ageKeep: Uint8Array | null;
  onShowAllAges: () => void;
};

export default function SearchBox({ ds, ready, onPick, ageKeep, onShowAllAges }: Props) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  // results inside the age view, plus how many matches the age filter leaves out (capped at LIMIT)
  const { results, hidden } = useMemo(() => {
    if (!ready || q.trim().length < 2) return { results: [] as number[], hidden: 0 };
    const t = q.trim();
    const keep = ageKeep ? (i: number) => ageKeep[i] === 1 : undefined;
    if (ADDRESS_RE.test(t)) {
      // an exact address is listed at any age: picking it switches the map to all ages, as a token link does
      const i = ds.findAddress(t);
      if (i >= 0) return { results: [i], hidden: 0 };
    }
    return { results: ds.search(t, LIMIT, keep), hidden: keep ? ds.search(t, LIMIT, (i) => !keep(i)).length : 0 };
  }, [ds, q, ready, ageKeep]);

  const pick = (i: number) => {
    onPick(i);
    setOpen(false);
  };

  const notFound = ready && ADDRESS_RE.test(q.trim()) && results.length === 0 && hidden === 0;
  // tokens with identical names: show the creation date so they can be told apart
  const sameName = useMemo(() => {
    const c = new Map<string, number>();
    for (const i of results) c.set(ds.name(i), (c.get(ds.name(i)) ?? 0) + 1);
    return c;
  }, [ds, results]);

  return (
    <div className="search">
      <input
        type="search"
        aria-label="Search tokens on the map by name, symbol or address"
        placeholder={ready ? "Token name, symbol or address" : "Loading names…"}
        value={q}
        spellCheck={false}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") setActive((a) => Math.min(a + 1, results.length - 1));
          else if (e.key === "ArrowUp") setActive((a) => Math.max(a - 1, 0));
          else if (e.key === "Enter" && results.length) pick(results[Math.min(active, results.length - 1)]);
          else if (e.key === "Escape") setOpen(false);
        }}
      />
      {open && (results.length > 0 || hidden > 0 || notFound) && (
        <ul className="results">
          {notFound && (
            <li className="dim r-note">
              <span>
                Address not in this dataset: {DATASET_DESC}. {DATASET_CAVEAT}
              </span>
            </li>
          )}
          {results.map((i, k) => (
            <li
              key={i}
              className={k === active ? "active" : ""}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(i);
              }}
              onMouseEnter={() => setActive(k)}
            >
              <span className="r-name">
                {ds.name(i)}
                {(sameName.get(ds.name(i)) ?? 0) > 1 && <span className="dim small"> · created {utc(ds.num("creation_time", i))}</span>}
              </span>
              <span className="mono dim">{shortAddr(ds.address(i))}</span>
              <span className="dim small">
                {ds.core && ds.core[i] ? `core ${ds.core[i]}` : ds.linked[i] ? "no core" : "unlinked"} · {usd(ds.num("vol24_usd", i))}
                {ageKeep && !ageKeep[i] ? ` · older than ${RECENT_DAYS} days (opens with all ages)` : ""}
              </span>
            </li>
          ))}
          {hidden > 0 && (
            <li
              className="dim r-note"
              onMouseDown={(e) => {
                e.preventDefault();
                onShowAllAges();
              }}
            >
              <span>
                {results.length === 0 ? "No match among tokens 30 days old or less; " : ""}
                {hidden >= LIMIT ? `${LIMIT}+` : hidden} {results.length ? "more " : ""}
                {hidden === 1 ? "match is" : "matches are"} older. <span className="link-text">Show all ages</span>
              </span>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
