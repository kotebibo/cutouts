import { BADGE_LABEL, type LaunchBadge as Badge } from "@/lib/launch";

/** The launch badge with its exact label. `compact` = the small marker used in the core list. */
export default function LaunchBadge({ badge, compact = false }: { badge: Badge | null; compact?: boolean }) {
  if (!badge) return null;
  if (compact) {
    return (
      <span className={`lb-mark lb-${badge.replace(" ", "-")}`} title={BADGE_LABEL[badge]} aria-label={BADGE_LABEL[badge]}>
        launch
      </span>
    );
  }
  return <span className={`lb lb-${badge.replace(" ", "-")}`}>{BADGE_LABEL[badge]}</span>;
}
