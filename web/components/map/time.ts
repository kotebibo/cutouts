// The play control's time scale: token creation times (points.bin creation_time, epoch seconds) as days after the
// earliest one, so the map can fill in by creation date through a GPU filter value instead of rebuilding buffers.
import type { Dataset } from "@/lib/data";

export const DAY = 86400;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** t0 / t1: the earliest and latest creation time (s); days: each token's days after t0 (-1 without a time: always shown). */
export type TimeDomain = { t0: number; t1: number; span: number; days: Float32Array };

export function timeDomain(ds: Dataset): TimeDomain | null {
  const raw = ds.raw.get("creation_time");
  const meta = ds.meta.get("creation_time");
  if (!raw || meta?.kind !== "time") return null;
  const ok = (v: number) => Number.isFinite(v) && v > 0 && v !== meta.null;
  let t0 = Infinity;
  let t1 = -Infinity;
  for (let i = 0; i < ds.n; i++) {
    const v = raw[i];
    if (!ok(v)) continue;
    if (v < t0) t0 = v;
    if (v > t1) t1 = v;
  }
  if (!(t1 > t0)) return null;
  const days = new Float32Array(ds.n);
  for (let i = 0; i < ds.n; i++) days[i] = ok(raw[i]) ? (raw[i] - t0) / DAY : -1;
  return { t0, t1, span: (t1 - t0) / DAY, days };
}

/** "12 Oct 2026" (UTC), the site's date form. */
export function dayText(sec: number, year = true): string {
  const d = new Date(sec * 1000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${year ? ` ${d.getUTCFullYear()}` : ""}`;
}

/** Month boundaries inside [t0, t1] as shares of the scale, and each month's stretch with its short name. */
export function monthMarks(t0: number, t1: number) {
  const ticks: number[] = [];
  const spans: { label: string; from: number; to: number }[] = [];
  const at = (sec: number) => (sec - t0) / (t1 - t0);
  const d = new Date(t0 * 1000);
  let y = d.getUTCFullYear();
  let m = d.getUTCMonth();
  let from = 0;
  for (;;) {
    m++;
    if (m > 11) {
      m = 0;
      y++;
    }
    const next = Date.UTC(y, m, 1) / 1000;
    const label = MONTHS[(m + 11) % 12];
    if (next >= t1) {
      spans.push({ label, from, to: 1 });
      break;
    }
    const f = at(next);
    spans.push({ label, from, to: f });
    ticks.push(f);
    from = f;
  }
  return { ticks, spans };
}
