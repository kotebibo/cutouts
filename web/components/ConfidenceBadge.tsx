import type { GroupRow } from "@/lib/data";
import { pct } from "@/lib/format";
import { CONFIDENCE_HELP, confidenceOf, confidenceShares } from "@/lib/groups";
import { HUB_CUTOFF_HIGH, HUB_CUTOFF_LOW } from "@/lib/rules";

/** Small high / medium / low / n/a pill; the hover title carries the two shares and the explanation. */
export default function ConfidenceBadge({ g }: { g: GroupRow }) {
  const c = confidenceOf(g);
  const { c250, c1000 } = confidenceShares(g);
  const shares = c250 !== null || c1000 !== null ? `${pct(c250)} together at cutoff ${HUB_CUTOFF_LOW}, ${pct(c1000)} at ${HUB_CUTOFF_HIGH.toLocaleString("en-US")}. ` : "";
  return (
    <span className={`conf conf-${c ?? "na"}`} title={`${c ?? "n/a"}: ${shares}${CONFIDENCE_HELP}`}>
      {c ?? "n/a"}
    </span>
  );
}
