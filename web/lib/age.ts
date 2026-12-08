// Age filter. The default view keeps tokens created on or after 2 Nov 2026 00:00 UTC (creation_time), i.e. 30 days
// old or less at the pull (pool records fetched 2 Dec 2026; build_data.py measures ages to 2 Dec 00:00 UTC).
// Core and sub-core statistics come from the analysis over all ages; only the map, search and legend counts follow
// the filter.
import type { Dataset } from "./data";

export type AgeMode = "recent" | "all";

export const PULL_SEC = Date.UTC(2026, 11, 2) / 1000;
export const RECENT_FROM_SEC = Date.UTC(2026, 10, 2) / 1000;
export const RECENT_DAYS = 30;

/** Short wording for the default view, used in notes ("in view" counts). */
export const RECENT_TEXT = "created 30 days or less before the pull (on or after 2 Nov 2026)";

/** Tokens in the current view: inside the age filter (keep null = all ages) and linked unless unlinked ones are shown. */
export type ViewCounts = {
  shown: number;
  inAge: number;
  unlinkedInAge: number;
  core: Map<number, number>;
  sub: Map<number, number>;
};

export function viewCounts(ds: Dataset, keep: Uint8Array | null, showUnlinked: boolean): ViewCounts {
  const core = new Map<number, number>();
  const sub = new Map<number, number>();
  let shown = 0;
  let inAge = 0;
  let unlinkedInAge = 0;
  for (let i = 0; i < ds.n; i++) {
    if (keep && !keep[i]) continue;
    inAge++;
    if (!ds.linked[i]) {
      unlinkedInAge++;
      if (!showUnlinked) continue;
    }
    shown++;
    const c = ds.core ? ds.core[i] : 0;
    if (c > 0) core.set(c, (core.get(c) ?? 0) + 1);
    const s = ds.sub ? ds.sub[i] : 0;
    if (s > 0) sub.set(s, (sub.get(s) ?? 0) + 1);
  }
  return { shown, inAge, unlinkedInAge, core, sub };
}

/** Whole days from creation to the pull, or null when creation_time is missing. */
export function ageDaysAtPull(ds: Dataset, i: number): number | null {
  const c = ds.num("creation_time", i);
  return c === null ? null : (PULL_SEC - c) / 86400;
}

/** Tokens of one group (ids = ds.core or ds.sub) inside the 30-day view; null when the data has no creation_time. */
export function recentInGroup(ds: Dataset, ids: Int32Array | null, id: number): number | null {
  if (!ds.recent || !ids) return null;
  let n = 0;
  for (let i = 0; i < ds.n; i++) if (ids[i] === id && ds.recent[i]) n++;
  return n;
}
