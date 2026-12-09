import type { Dataset, GroupRow } from "./data";
import { HUB_CUTOFF_HIGH, HUB_CUTOFF_LOW, HUB_CUTOFF_TOKENS } from "./rules";

export type GroupKind = "core" | "sub";

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
export type Confidence = "high" | "medium" | "low";

export const CONFIDENCE_HELP = `Confidence: how many of the core's tokens stay together when the hub cutoff changes from ${HUB_CUTOFF_TOKENS} to ${HUB_CUTOFF_LOW} or ${HUB_CUTOFF_HIGH.toLocaleString("en-US")}.`;

/** Short name used on the map, in the list and as panel titles. Ids can have gaps; they are shown as they are. */
/** On screen a core is a "group" and a sub-core a "sub-group" (owner, 9 Dec): "Group 3", "Sub-group 12". */
export function groupName(g: Pick<GroupRow, "id"> | undefined, kind: GroupKind, id?: number): string {
  return `${kind === "core" ? "Group" : "Sub-group"} ${g?.id ?? id}`;
}

/** The page of a group (app/groups/[id]). */
export const groupHref = (id: number) => `/groups/${id}/`;

/**
 * Label segments dropped from older labels: "still trading" / "traded" (activity comes from share_active_7d_1usd),
 * and any share of tokens presented as gone quiet: "last $1+ day over 30 d before the pull for 1%", or worded as
 * dead / died / inactive. "launch-day trading span" stays.
 */
const DROP_SEGMENT = /still trading|\btraded\b|^last \$1\+ day over 30 d|over 30 d(ays)? before the pull|\b(dead|died|inactive)\b/i;

/** The analysis label (a numbers-only description) or null when it is empty or a default name. */
export function groupDesc(g: GroupRow): string | null {
  const l = typeof g.label === "string" ? g.label.trim() : "";
  if (!l || /^(core|sub-core)\s+\d+$/i.test(l)) return null;
  const kept = l
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s && !DROP_SEGMENT.test(s));
  return kept.length ? kept.join(", ") : null;
}

/**
 * Group columns never shown (panel, list, tooltips, generic stat tables): the shares of tokens whose last trade or
 * last $1+ day is over 30 days before the pull, and any column named as dead / died / inactive.
 */
const HIDDEN_STATS = new Set(["share_older", "share_older_1usd"]);
export function hiddenStat(key: string): boolean {
  return HIDDEN_STATS.has(key.replace(/_calc$/, "")) || /dead|died|inactive/i.test(key);
}

function ids(v: unknown): number[] {
  if (v === null || v === undefined) return [];
  if (Array.isArray(v)) return v.map(Number).filter(Number.isFinite);
  return String(v)
    .split(/[^0-9]+/)
    .filter(Boolean)
    .map(Number);
}

/** Core ids this core took in (absorbed_core_ids, e.g. "2" or "2,5"). */
export function absorbedIds(g: GroupRow | undefined): number[] {
  return ids(g?.absorbed_core_ids);
}

/**
 * The core a (possibly old) core id now lives in: itself, its merged_into target, or the core that lists it in
 * absorbed_core_ids. Null when unknown.
 */
export function resolveCoreId(ds: Dataset, id: number): number | null {
  const g = ds.coreById.get(id);
  if (g) return mergedInto(g) ?? id;
  const host = ds.cores.find((c) => absorbedIds(c).includes(id));
  return host ? host.id : null;
}

/** The sub-core that a former core became (sub-cores carry former_core_id). */
export function subFromFormerCore(ds: Dataset, coreId: number): GroupRow | undefined {
  return ds.subcores.find((s) => Number(s.former_core_id) === coreId);
}

/** Share of the group's tokens whose last day with $1+ volume is within 7 days of the pull (falls back to any volume). */
export function shareActive7d(g: GroupRow | undefined): number | null {
  return num(g?.share_active_7d_1usd) ?? num(g?.share_active_7d);
}

export function borrowedCount(g: GroupRow | undefined): number | null {
  return num(g?.borrowed_name_count) ?? num(g?.borrowed_name_count_calc);
}

export type Related = {
  id: number;
  sharedNames: number | null;
  sharedDevs: number | null;
  /** average shared-name count over 200 shuffles (null when the data has no shuffle baseline) */
  shuffledMean: number | null;
  /** 99th percentile of the shuffled counts */
  shuffledP99: number | null;
  note?: string;
};

const SHUF = /shuf|mean|avg|average|baseline|expected|random/i;
const P99 = /p99|99|pct|percentile/i;

/** Puts one "label number" (or "number label") pair from a related_cores string into r. */
function setField(r: Related, label: string, v: number) {
  const l = label.toLowerCase();
  if (SHUF.test(l) && P99.test(l)) r.shuffledP99 = v;
  else if (SHUF.test(l)) r.shuffledMean = v;
  else if (P99.test(l)) r.shuffledP99 = v;
  else if (/dev/.test(l)) r.sharedDevs = v;
  else if (/name/.test(l)) r.sharedNames = v;
}

/** One entry of a related_cores string: "5 (names 249, devs 0)", "5 (names 249, shuffled mean 12.3, devs 0)", ... */
function parseRelatedPart(part: string, self: number): Related | null {
  const m = part.match(/(\d+)/);
  if (!m) return null;
  const id = Number(m[1]);
  if (id === self) return null;
  const rest = part
    .replace(m[0], "")
    .replace(/^[\s:()-]*core\s*/i, "")
    .replace(/^[\s:(-]+|[\s)]+$/g, "")
    .trim();
  const r: Related = { id, sharedNames: null, sharedDevs: null, shuffledMean: null, shuffledP99: null };
  const numberFirst = /^\d/.test(rest);
  const re = numberFirst
    ? /(\d+(?:\.\d+)?)\s*([A-Za-z][A-Za-z0-9 .$+-]*)/g
    : /([A-Za-z_][\w .$+-]*?)(?:\s*[:=]\s*|\s+)(\d+(?:\.\d+)?)/g;
  let found = false;
  for (const x of rest.matchAll(re)) {
    const [label, v] = numberFirst ? [x[2], Number(x[1])] : [x[1], Number(x[2])];
    if (!Number.isFinite(v)) continue;
    setField(r, label, v);
    found = true;
  }
  if (!found && rest) r.note = rest;
  return r;
}

/**
 * Related cores: the related list from related_cores.parquet (an empty list means the file has no pair for this core),
 * else parsed from the related_cores string column of cores.parquet.
 */
export function relatedCores(g: GroupRow): Related[] {
  if (Array.isArray(g.related)) {
    return g.related
      .filter((r) => Number.isFinite(Number(r.id)))
      .map((r) => ({
        id: Number(r.id),
        sharedNames: num(r.shared_names),
        sharedDevs: num(r.shared_devs),
        shuffledMean: num(r.shuffled_mean_names),
        shuffledP99: num(r.shuffled_p99_names),
      }));
  }
  const s = typeof g.related_cores === "string" ? g.related_cores.trim() : "";
  if (!s) return [];
  const out: Related[] = [];
  for (const part of s.split(/[;|]|,(?![^(]*\))/)) {
    const r = parseRelatedPart(part, g.id);
    if (r && !out.some((o) => o.id === r.id)) out.push(r);
  }
  return out;
}

const baselineCache = new WeakMap<Dataset, boolean>();

/**
 * True when the related-core data carries the shuffle baseline (shuffled_mean_names / shuffled_p99_names): the pairs
 * are then only those whose shared-name count is above the 99th percentile of 200 shuffles.
 */
export function relatedHasBaseline(ds: Dataset): boolean {
  let v = baselineCache.get(ds);
  if (v === undefined) {
    v = ds.cores.some((c) => relatedCores(c).some((r) => r.shuffledMean !== null || r.shuffledP99 !== null));
    baselineCache.set(ds, v);
  }
  return v;
}

export function confidenceOf(g: GroupRow | undefined): Confidence | null {
  const c = typeof g?.confidence === "string" ? g.confidence.trim().toLowerCase() : null;
  return c === "high" || c === "medium" || c === "low" ? c : null;
}

export const CONFIDENCE_RANK: Record<Confidence, number> = { high: 3, medium: 2, low: 1 };

export function mergedInto(g: GroupRow | undefined): number | null {
  const m = g?.merged_into;
  if (m === null || m === undefined) return null;
  const v = Number(m);
  return Number.isFinite(v) && v !== g!.id ? v : null;
}


export function confidenceShares(g: GroupRow): { c250: number | null; c1000: number | null } {
  return { c250: num(g.confidence_share_c250), c1000: num(g.confidence_share_c1000) };
}
