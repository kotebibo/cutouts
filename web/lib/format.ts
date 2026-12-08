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
  if (a >= 1000) return `${sign}$${Math.round(a).toLocaleString("en-US")}`;
  if (a >= 1) return `${sign}$${a.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const d = Math.max(2, -Math.floor(Math.log10(a)) + 1);
  return `${sign}$${a.toFixed(d)}`;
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
  return `${(v * 100).toFixed(digits)}%`;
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

// Display names for stat columns. Wording describes the number only.
const LABELS: Record<string, string> = {
  share_traded_24h: "share with 24h volume > 0 (2 Dec)",
  share_zero_vol24: "share with zero 24h volume (2 Dec)",
  vol24_missing: "24h volume missing",
  vol24_usd_sum: "24h volume, sum (2 Dec)",
  median_reserve_usd: "median reported reserve",
  share_active_7d: "share with any trade in the 7 days before the pull (incl. under $1)",
  share_active_30d: "share with any trade in the 30 days before the pull (incl. under $1)",
  share_active_7d_1usd: "share with a $1+ day in the 7 days before the pull",
  share_active_30d_1usd: "share with a $1+ day in the 30 days before the pull",
  share_no_trades_1usd: "share with no $1+ day",
  share_no_ohlcv: "share without daily candles",
  median_life_minutes: "median life",
  median_life_days: "median life in days (first to last $1+ day)",
  share_no_trades: "share with no trades",
  borrowed_name_count: "borrowed names",
  median_age_days_at_snapshot: "median age at 2 Dec (days)",
};

export function humanize(key: string): string {
  const k = key.replace(/_calc$/, "");
  return LABELS[k] ?? k.replace(/_/g, " ");
}

export function minutes(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "n/a";
  if (v < 120) return `${Math.round(v)} min`;
  if (v < 48 * 60) return `${(v / 60).toFixed(1)} h`;
  return `${(v / 1440).toFixed(1)} days`;
}

/** Generic display for a stat value, guessing from the column name. */
export function fmtStat(key: string, v: unknown): string {
  if (v === null || v === undefined) return "n/a";
  if (typeof v === "number") {
    const k = key.toLowerCase();
    if (k.includes("minutes")) return minutes(v);
    if (k.includes("usd")) return usd(v);
    if (k.includes("share") || k.includes("coverage") || k.includes("frac")) return v <= 1 && v >= 0 ? pct(v) : String(v);
    if (Number.isInteger(v)) return int(v);
    return Math.abs(v) >= 100 ? int(v) : v.toPrecision(3);
  }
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
