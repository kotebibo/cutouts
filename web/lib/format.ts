import {
  ACTIVE_MIN_USD,
  ACTIVE_WINDOW_LONG_DAYS,
  ACTIVE_WINDOW_SHORT_DAYS,
  NO_SIDE_SELLABLE_USD,
  PULL_DATE_TEXT,
  SELLABLE_LOW_USD,
  TOP_DEVS_COUNTED,
  TOP_LINKING_WALLETS_CHECKED,
} from "./rules";

/**
 * v with d decimals, rounded as the analysis reports round (Python's format, analysis/n7_facts.py): the exact binary
 * value to the nearest, and an exact half to the even digit. JS toFixed sends an exact half up (18.25 -> "18.3", where the
 * report says 18.2); every other value comes out the same.
 */
export function fixedPy(v: number, d: number): string {
  const t = v.toFixed(d);
  if (!Number.isFinite(v) || d > 60) return t;
  const long = Math.abs(v).toFixed(d + 30); // the exact digits of the binary value, far past the cut
  const dot = long.indexOf(".");
  const cut = d === 0 ? dot : dot + 1 + d;
  if (!/^50*$/.test(long.slice(d === 0 ? dot + 1 : cut))) return t;
  const trunc = long.slice(0, cut);
  if (Number(trunc[trunc.length - 1]) % 2 === 1) return t; // the half went up to an even digit: same as toFixed
  return (v < 0 && Number(trunc) !== 0 ? "-" : "") + trunc;
}

export function usd(v: number | null | undefined): string {
  if (v === null || v === undefined || Number.isNaN(v)) return "n/a";
  if (v === 0) return "$0";
  const a = Math.abs(v);
  if (a < 0.01) return "<$0.01";
  if (a < 1000) return `$${v.toFixed(a < 10 ? 2 : 0)}`;
  return `$${new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v)}`;
}

/**
 * USD with the analysis's rule (analysis/n7_facts.py fusd), so per-core numbers read like the facts: $1,000 and up
 * whole dollars with commas, $1 and up two decimals, under $1 two significant digits ($0.073, $0.0065).
 */
export function usdP(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "n/a";
  const a = Math.abs(v);
  if (a === 0) return "$0";
  const sign = v < 0 ? "-" : "";
  if (a >= 1000) return `${sign}$${group(fixedPy(a, 0))}`;
  if (a >= 1) return `${sign}$${group(fixedPy(a, 2))}`;
  const d = Math.max(2, -Math.floor(Math.log10(a)) + 1);
  return `${sign}$${fixedPy(a, d)}`;
}

/** Axis label for a power of ten in USD: $0.001, $0.01, $1, $100, $1K, $10K. */
export function usdPow10(k: number): string {
  if (k < 0) return `$${(10 ** k).toFixed(-k)}`;
  if (k < 3) return `$${10 ** k}`;
  if (k < 6) return `$${10 ** (k - 3)}K`;
  return `$${10 ** (k - 6)}M`;
}

export function pct(v: number | null | undefined, digits = 1): string {
  if (v === null || v === undefined || Number.isNaN(v)) return "n/a";
  return `${fixedPy(v * 100, digits)}%`;
}

/** Thousands separators on a plain decimal string ("1234567.5" -> "1,234,567.5"). */
function group(s: string): string {
  const [i, f] = s.split(".");
  const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return f === undefined ? g : `${g}.${f}`;
}

export function int(v: number | null | undefined): string {
  if (v === null || v === undefined || Number.isNaN(v)) return "n/a";
  return Math.round(v).toLocaleString("en-US");
}

export function shortAddr(a: string): string {
  return a.length > 12 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a;
}

export function utc(epochSec: number | null): string {
  if (!epochSec) return "n/a";
  return new Date(epochSec * 1000).toISOString().replace("T", " ").slice(0, 16) + " UTC";
}

/**
 * Token names arrive with some HTML entities encoded ("Johnson &amp; Johnson"): decoded for display, up to two passes
 * for text encoded twice. React escapes the result, so "<" and ">" stay text.
 */
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const ENTITY = /&(#\d{1,7}|#x[0-9a-f]{1,6}|[a-z]{2,6});/gi;
export function decodeEntities(s: string): string {
  let out = s;
  for (let pass = 0; pass < 2 && out.includes("&"); pass++) {
    out = out.replace(ENTITY, (m, e: string) => {
      if (e[0] === "#") {
        const cp = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : m;
      }
      return ENTITIES[e.toLowerCase()] ?? m;
    });
  }
  return out;
}

const PULL_SHORT = PULL_DATE_TEXT.replace(/ \d{4}$/, "");
const SUBSCRIPT = "₀₁₂₃₄₅₆₇₈₉";

/** USD for a stat (number-formatting skill): usdP, and under $0.001 a zero-subscript ($0.0₅15) with the full decimal. */
export function usdStat(v: number): { text: string; full: string } {
  const a = Math.abs(v);
  if (a === 0 || a >= 0.001) return { text: usdP(v), full: usdP(v) };
  const sign = v < 0 ? "-" : "";
  let z = -Math.floor(Math.log10(a)) - 1; // zeros after the decimal point
  let digits = Math.round(a * 10 ** (z + 2)); // two significant digits
  if (digits >= 100) {
    z -= 1;
    digits = 10;
  }
  const d = String(digits).padStart(2, "0");
  const sub = [...String(z)].map((c) => SUBSCRIPT[Number(c)]).join("");
  return { text: `${sign}$0.0${sub}${d}`, full: `${sign}$0.${"0".repeat(z)}${d}` };
}

/**
 * Share 0-1 as a percent with one decimal, as the reports print it (99.94% -> "99.9%"); only a share that would round to
 * "0.0%" or "100.0%" without being 0 or 1 shows as "<0.1%" / ">99.9%", never a false "0.0%" or "100.0%".
 */
export function shareStat(v: number): string {
  if (v === 0) return "0%";
  if (v === 1) return "100%";
  const t = fixedPy(v * 100, 1);
  if (v > 0 && t === "0.0") return "<0.1%";
  if (v < 1 && t === "100.0") return ">99.9%";
  return `${t}%`;
}

/** Days with one decimal at most: "21 days", "28.7 days", "1 day". */
export function daysStat(v: number): string {
  const t = fixedPy(v, 1).replace(/\.0$/, "");
  return `${group(t)} ${t === "1" ? "day" : "days"}`;
}

export function minutes(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "n/a";
  if (v < 120) return `${Math.round(v)} min`;
  if (v < 48 * 60) return `${(v / 60).toFixed(1)} h`;
  return `${(v / 1440).toFixed(1)} days`;
}

/** How a core / sub-core stat is shown. "hidden": internal (ids of older runs, flags, parameter echoes). */
export type StatType = "share" | "count" | "days" | "minutes" | "usd" | "text" | "datetime" | "hidden";
type StatSpec = { label: string; type: StatType };

const D1 = `$${ACTIVE_MIN_USD}+`;
// Every stat column the analysis writes today, by name (a _calc suffix is the same stat computed from the points).
// Labels describe the number only.
const STATS: Record<string, StatSpec> = {
  linked_tokens: { label: "linked tokens", type: "count" },
  vol24_usd_sum: { label: `24h volume, sum (${PULL_SHORT})`, type: "usd" },
  vol24_missing: { label: "tokens without a 24h volume", type: "count" },
  share_traded_24h: { label: `share with 24h volume above zero (${PULL_SHORT})`, type: "share" },
  share_zero_vol24: { label: `share with zero 24h volume (${PULL_SHORT})`, type: "share" },
  median_reserve_usd: { label: "median reported reserve", type: "usd" },
  median_age_days: { label: `median age at ${PULL_SHORT}`, type: "days" },
  median_age_days_at_snapshot: { label: `median age at ${PULL_SHORT}`, type: "days" },
  first_created: { label: "first created", type: "datetime" },
  last_created: { label: "last created", type: "datetime" },
  created_earliest: { label: "first created", type: "datetime" },
  created_latest: { label: "last created", type: "datetime" },
  dex_mix: { label: "DEX mix", type: "text" },
  top_dex: { label: "top DEX", type: "text" },
  top_dex_name: { label: "top DEX", type: "text" },
  top_dex_share: { label: "top DEX share", type: "share" },
  top_dex_share_now: { label: "top DEX share", type: "share" },
  n_dex: { label: "DEXes", type: "count" },
  share_name_repeated: { label: "share whose name another token of the group also uses", type: "share" },
  share_name_reused: { label: "share whose name another token of the group also uses", type: "share" },
  token_info_tokens: { label: "tokens with a developer lookup", type: "count" },
  token_info_coverage: { label: "share with a developer lookup", type: "share" },
  distinct_dev_addresses: { label: "distinct developer addresses (looked-up tokens)", type: "count" },
  share_with_dev_address: { label: "looked-up tokens with a developer address", type: "share" },
  top3_dev_share: { label: `looked-up tokens made by the top ${TOP_DEVS_COUNTED} developers`, type: "share" },
  top_dev_tokens: { label: "tokens made by the most frequent developer", type: "count" },
  top20_wallet_inside_share: {
    label: `top linking wallets (up to ${TOP_LINKING_WALLETS_CHECKED}): share of their tokens in this group`,
    type: "share",
  },
  share_active_7d: { label: `share with any trade in the ${ACTIVE_WINDOW_SHORT_DAYS} days before the pull (incl. under $${ACTIVE_MIN_USD})`, type: "share" },
  share_active_30d: { label: `share with any trade in the ${ACTIVE_WINDOW_LONG_DAYS} days before the pull (incl. under $${ACTIVE_MIN_USD})`, type: "share" },
  share_active_7d_1usd: { label: `share with a ${D1} day in the ${ACTIVE_WINDOW_SHORT_DAYS} days before the pull`, type: "share" },
  share_active_30d_1usd: { label: `share with a ${D1} day in the ${ACTIVE_WINDOW_LONG_DAYS} days before the pull`, type: "share" },
  share_no_trades: { label: "share with no trades", type: "share" },
  share_no_trades_1usd: { label: `share with no ${D1} day`, type: "share" },
  share_no_ohlcv: { label: "share without daily candles", type: "share" },
  median_life_days: { label: `median life (first to last ${D1} day)`, type: "days" },
  median_life_minutes: { label: "median life", type: "minutes" },
  median_active_days_1usd: { label: `median days with ${D1} of trading`, type: "days" },
  median_vol_lifetime_usd: { label: "median lifetime volume", type: "usd" },
  // sellable liquidity with the site's rule (web/scripts/build_data.py): a token without a SOL, USDC or USDT side counts
  // as $0. The stats file's median leaves such tokens out, so it is labelled that way and shown only where it differs
  // (STAT_TWINS); its share mixes the two rules (sided tokens under the cut, over all tokens), so it is not shown.
  median_sellable_usd: { label: `median sellable liquidity (SOL, USDC or USDT side; $${NO_SIDE_SELLABLE_USD} when none)`, type: "usd" },
  share_sellable_lt_100usd: {
    label: `share with sellable liquidity under $${SELLABLE_LOW_USD} (SOL, USDC or USDT side; $${NO_SIDE_SELLABLE_USD} when none)`,
    type: "share",
  },
  median_quote_liquidity_usd: { label: "median sellable liquidity, among tokens with a SOL, USDC or USDT side", type: "usd" },
  share_quote_liquidity_lt_100usd: { label: "", type: "hidden" },
  borrowed_name_count: { label: "borrowed names", type: "count" },
  share_borrowed_name: { label: "share with a borrowed name", type: "share" },
  launch_sample_tokens: { label: "tokens sampled for the launch-day span", type: "count" },
  median_launch_span_minutes: { label: "median launch-day trading span", type: "minutes" },
  share_recent_trades_under_1usd: { label: `sampled tokens' last-24h trades under $${ACTIVE_MIN_USD}`, type: "share" },
  // internal: the core id of an earlier run, a lookup-complete flag, a flag the sub-core list already shows, the size
  // of the top-wallet check (a parameter), the former core id (stated in a sentence above the table)
  main_v1_core: { label: "", type: "hidden" },
  dev_lookup_full: { label: "", type: "hidden" },
  has_sub_cores: { label: "", type: "hidden" },
  top20_wallets: { label: "", type: "hidden" },
  former_core_id: { label: "", type: "hidden" },
  centre_x: { label: "", type: "hidden" },
  centre_y: { label: "", type: "hidden" },
};

/** Same stat under two names (an older and a newer analysis step): the second is left out when the values agree. */
export const STAT_TWINS: Record<string, string> = {
  share_name_reused: "share_name_repeated",
  top_dex_name: "top_dex",
  top_dex_share_now: "top_dex_share",
  // the same median when every token of the group has a SOL, USDC or USDT side
  median_quote_liquidity_usd: "median_sellable_usd_calc",
};

const base = (key: string) => key.replace(/_calc$/, "");

/** The column's display spec, or null for a column this code does not know (shown under "Other fields"). */
export function statSpec(key: string): StatSpec | null {
  return STATS[base(key)] ?? null;
}

export function humanize(key: string): string {
  const k = base(key);
  return STATS[k]?.label || k.replace(/_/g, " ");
}

/** Type of a column: its spec, else guessed from the name (shares first, then days, minutes, USD). */
function statType(key: string, v: number): StatType {
  const spec = statSpec(key);
  if (spec) return spec.type;
  const k = key.toLowerCase();
  if ((k.includes("share") || k.includes("coverage") || k.includes("frac")) && v >= 0 && v <= 1) return "share";
  if (/(^|_)days?(_|$)/.test(k)) return "days";
  if (k.includes("minutes")) return "minutes";
  if (k.includes("usd")) return "usd";
  if (/(^|_)(n|count|tokens|wallets)(_|$)/.test(k)) return "count";
  return "text";
}

/** A stat value for display: text, plus the full value for a title / aria-label when the text is rounded. */
export function statDisplay(key: string, v: unknown): { text: string; full?: string } {
  if (v === null || v === undefined || (typeof v === "number" && !Number.isFinite(v))) return { text: "n/a" };
  if (typeof v === "number") {
    switch (statType(key, v)) {
      case "share":
        return { text: v >= 0 && v <= 1 ? shareStat(v) : String(v), full: String(v) };
      case "days":
        return { text: daysStat(v), full: String(v) };
      case "minutes":
        return { text: minutes(v), full: `${v} min` };
      case "usd": {
        const u = usdStat(v);
        return { text: u.text, full: u.full === u.text ? String(v) : u.full };
      }
      case "count":
        return { text: Number.isInteger(v) ? int(v) : String(+v.toFixed(1)) };
      default:
        return { text: Number.isInteger(v) ? int(v) : String(+v.toPrecision(4)), full: String(v) };
    }
  }
  if (typeof v === "string" && statSpec(key)?.type === "datetime") {
    const m = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/.exec(v);
    return { text: m ? `${m[1]} ${m[2]} UTC` : v };
  }
  return { text: fmtStat(key, v) };
}

/** Generic display for a stat value (strings, booleans, lists); numbers go through statDisplay. */
export function fmtStat(key: string, v: unknown): string {
  if (v === null || v === undefined) return "n/a";
  if (typeof v === "number") return statDisplay(key, v).text;
  if (typeof v === "boolean") return v ? "yes" : "no";
  if (typeof v === "string") {
    if (/^\d{4}-\d{2}-\d{2}T/.test(v)) return v.slice(0, 16).replace("T", " ") + " UTC";
    return v;
  }
  if (Array.isArray(v) || typeof v === "object") {
    const entries = Array.isArray(v) ? v.map((x, i) => [String(i), x]) : Object.entries(v as object);
    return entries
      .slice(0, 8)
      .map(([k, x]) => (Array.isArray(v) ? fmtStat(key, x) : `${k}: ${typeof x === "number" && x <= 1 ? pct(x, 0) : String(x)}`))
      .join(", ");
  }
  return String(v);
}
