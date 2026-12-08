import type { GroupRow } from "@/lib/data";
import { pct } from "@/lib/format";
import { CONFIDENCE_HELP, confidenceOf, confidenceShares } from "@/lib/groups";

/** Small high / medium / low / n/a pill; the hover title carries the two shares and the explanation. */
export default function ConfidenceBadge({ g }: { g: GroupRow }) {
  const c = confidenceOf(g);
  const { c250, c1000 } = confidenceShares(g);
  const shares = c250 !== null || c1000 !== null ? `${pct(c250)} together at cutoff 250, ${pct(c1000)} at 1,000. ` : "";
  return (
    <span className={`conf conf-${c ?? "na"}`} title={`${c ?? "n/a"}: ${shares}${CONFIDENCE_HELP}`}>
      {c ?? "n/a"}
    </span>
  );
}
