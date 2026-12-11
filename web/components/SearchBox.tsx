"use client";

import { useId, useMemo, useState } from "react";
import type { Dataset } from "@/lib/data";
import { DATASET_CAVEAT, DATASET_DESC } from "@/lib/dataset";
import { shortAddr, utc } from "@/lib/format";
import { groupName } from "@/lib/groups";
import { Tagged } from "@/lib/Fact";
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

/**
 * Token search on the map, a name-plate floating at the top (a white sticker with a navy "Find a token" tab): a labelled
 * combobox; arrow keys move through the list, Enter picks, Escape closes the list.
 */
export default function SearchBox({ ds, ready, onPick, ageKeep, onShowAllAges }: Props) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const uid = useId();
  const inputId = `${uid}-q`;
  const listId = `${uid}-list`;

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

  const listOpen = open && (results.length > 0 || hidden > 0 || notFound);
  const activeId = listOpen && results.length ? `${uid}-r${Math.min(active, results.length - 1)}` : undefined;

  return (
    <div className="search mx-search">
      <label className="mx-search-label" htmlFor={inputId}>
        Find a token
      </label>
      <input
        id={inputId}
        type="search"
        role="combobox"
        aria-expanded={listOpen}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeId}
        placeholder={ready ? "Name, symbol or address" : "Loading names…"}
        value={q}
        spellCheck={false}
        autoComplete="off"
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && results.length) pick(results[Math.min(active, results.length - 1)]);
          else if (e.key === "Escape" && listOpen) {
            e.stopPropagation();
            setOpen(false);
          }
        }}
      />
      <ul className="results" id={listId} role="listbox" aria-label="Matching tokens" hidden={!listOpen}>
        {listOpen && notFound && (
          <li className="r-note" role="presentation">
            Address not in this dataset: <Tagged text={DATASET_DESC} keys={["dataset_tokens"]} />. {DATASET_CAVEAT}
          </li>
        )}
        {listOpen &&
          results.map((i, k) => (
            <li
              key={i}
              id={`${uid}-r${k}`}
              role="option"
              aria-selected={k === active}
              className={k === active ? "active" : ""}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(i);
              }}
              onMouseEnter={() => setActive(k)}
            >
              <span className="r-name">
                {ds.name(i)}
                {(sameName.get(ds.name(i)) ?? 0) > 1 && <span className="r-meta"> · created {utc(ds.num("creation_time", i))}</span>}
              </span>
              <span className="r-addr">{shortAddr(ds.address(i))}</span>
              <span className="r-meta">
                {ds.core && ds.core[i] ? groupName(undefined, "core", ds.core[i]) : ds.linked[i] ? "No group" : "Not linked"}
                {ageKeep && !ageKeep[i] ? ` · older than ${RECENT_DAYS} days` : ""}
              </span>
            </li>
          ))}
        {listOpen && hidden > 0 && (
          <li role="presentation" className="r-note">
            {results.length === 0 ? `No match among tokens ${RECENT_DAYS} days old or less. ` : ""}
            {hidden >= LIMIT ? `${LIMIT}+` : hidden} {results.length ? "more " : ""}
            {hidden === 1 ? "match is" : "matches are"} older.{" "}
            <button
              type="button"
              className="r-more"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onShowAllAges();
              }}
            >
              Show all ages
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
