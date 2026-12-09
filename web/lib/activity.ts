// activity_status is a short string from the analysis (exact wording may change). It is mapped to a bucket by
// keywords; anything unrecognised keeps its own text and gets a spare colour.

export type ActivityBucket = "d7" | "d30" | "older" | "none" | "other" | "nodata";

export const ACTIVITY_ORDER: ActivityBucket[] = ["d7", "d30", "older", "none", "other", "nodata"];

export const ACTIVITY_COLOR: Record<ActivityBucket, string> = {
  d7: "#1e7a52",
  d30: "#c87a14",
  older: "#8e978f",
  none: "#9a4a3c",
  other: "#3b2f86",
  nodata: "#c9d0ca",
};

export const ACTIVITY_LABEL: Record<ActivityBucket, string> = {
  d7: "last trade within 7 days",
  d30: "last trade within 30 days",
  older: "last trade older than 30 days",
  none: "no trades",
  other: "other",
  nodata: "no data",
};

/** Wording for activity_status_1usd (only days with at least $1 of volume count; see research/mapfix.md part A). */
export const ACTIVITY_LABEL_1USD: Record<ActivityBucket, string> = {
  d7: "last $1+ day within 7 days of the pull",
  d30: "last $1+ day 8-30 days before the pull",
  older: "last $1+ day over 30 days before the pull",
  none: "no day with $1+ volume",
  other: "other",
  nodata: "no data",
};

/** The activity column the site uses: the $1 basis when present, else the literal any-volume column. */
export function activityColumn(has: (c: string) => boolean): "activity_status_1usd" | "activity_status" | null {
  return has("activity_status_1usd") ? "activity_status_1usd" : has("activity_status") ? "activity_status" : null;
}

export function activityBucket(s: string | null | undefined): ActivityBucket {
  if (s === null || s === undefined) return "nodata";
  const t = s.trim().toLowerCase();
  if (!t || t === "nan" || t === "null" || t === "unknown" || t.includes("no data") || t.includes("no_data")) return "nodata";
  if (/\bno\b.*trade|never|^none$|no_trades|zero trades/.test(t)) return "none";
  // "older" first: "last trade older than 30 days" must not land in the 30-day bucket
  if (/older|\bold\b|stale|inactive|>\s*30|more than 30|over 30/.test(t)) return "older";
  if (/\b7\s*(d|day)|7d|week/.test(t)) return "d7";
  if (/\b30\s*(d|day)|30d|month/.test(t)) return "d30";
  return "other";
}
