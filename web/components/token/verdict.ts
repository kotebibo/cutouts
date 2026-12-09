// The result page's one-line verdict, chosen from a fixed set by the data (owner's brief, 9 Dec 2026). Neutral wording:
// it says what the first minute shows, never what anyone intended.
import type { LookupResult } from "@/components/lookup/types";
import { VERDICT_REGULARS_MIN_PCT } from "@/lib/rules";

export type VerdictKey = "regulars" | "some" | "new" | "nobuyers" | "nominute";

export const VERDICTS: Record<VerdictKey, string> = {
  regulars: "This crowd has been here before.",
  some: "Mostly new faces, some regulars.",
  new: "Mostly new faces.",
  nobuyers: "No first-minute buyers besides the creator.",
  nominute: "No first minute saved for this token.",
};

export function verdictOf(r: LookupResult): VerdictKey {
  const fm = r.first_minute;
  if (fm.status !== "ok") return "nominute";
  const buyers = fm.buyers ?? 0;
  if (buyers === 0) return "nobuyers";
  const regulars = fm.pool_wallets ?? 0;
  if (regulars === 0) return "new";
  return (100 * regulars) / buyers >= VERDICT_REGULARS_MIN_PCT ? "regulars" : "some";
}
