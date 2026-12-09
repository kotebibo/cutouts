// activity_status is a short string from the analysis (exact wording may change). It is mapped to a bucket by
// keywords; anything unrecognised keeps its own text and gets a spare colour.

export type ActivityBucket = "d7" | "d30" | "older" | "none" | "other" | "nodata";

export const ACTIVITY_ORDER: ActivityBucket[] = ["d7", "d30", "older", "none", "other", "nodata"];

/**
 * Activity colours on the dark map ground #0E1116, amber kept out (it means "regular"). Recent to old reads as bright
 * blue, mid blue, grey; "no trades" is coral. Checked with the dataviz skill's validator maths (OKLab dE x100, Machado
 * 2009 CVD) over all pairs of d7, d30, older, none and other, amber included: worst dE 15.8 normal, 9.0 under
 * protanopia / deuteranopia. Contrast on the ground: d7 10.05, d30 4.88, older 3.22, none 5.17, other 5.91. "No data"
 * (1.99:1) is deliberately recessive: an absence, named in the legend.
 */
export const ACTIVITY_COLOR: Record<ActivityBucket, string> = {
  d7: "#5cc8ff",
  d30: "#2f7ff0",
  older: "#5d6573",
  none: "#e2584f",
  other: "#b47db8",
  nodata: "#3f4653",
};

/** Legend title and short labels for activity_status (any volume). */
export const ACTIVITY_TITLE = "Last trade";
export const ACTIVITY_LABEL: Record<ActivityBucket, string> = {
  d7: "Within 7 days",
  d30: "Within 30 days",
  older: "Over 30 days ago",
  none: "No trades",
  other: "Other",
  nodata: "No data",
};

/** Legend title and short labels for activity_status_1usd (only days with at least $1 of volume count; see research/mapfix.md part A). */
export const ACTIVITY_TITLE_1USD = "Last day with $1+ volume";
export const ACTIVITY_LABEL_1USD: Record<ActivityBucket, string> = {
  d7: "Within 7 days",
  d30: "8 to 30 days before",
  older: "Over 30 days before",
  none: "No such day",
  other: "Other",
  nodata: "No data",
};

/** The activity column the site uses: the $1 basis when present, else the literal any-volume column. */
export function activityColumn(has: (c: string) => boolean): "activity_status_1usd" | "activity_status" | null {
  return has("activity_status_1usd") ? "activity_status_1usd" : has("activity_status") ? "activity_status" : null;
}

/** The legend title for the activity column in use. */
export function activityTitle(has: (c: string) => boolean): string {
  return activityColumn(has) === "activity_status_1usd" ? ACTIVITY_TITLE_1USD : ACTIVITY_TITLE;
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
