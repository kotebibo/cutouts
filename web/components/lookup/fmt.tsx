// Number display for the lookup card (number-formatting skill): null/NaN -> "--", no scientific notation, sub-$0.001
// values as zero-subscript with the full decimal in aria-label/title, $100K+ abbreviated, otherwise lib/format usdP
// ($1,234 / $1.50 / $0.055 / $0.0050). Raw values go into `title` so hovering or copying gives full precision.
import { usdP } from "@/lib/format";
import s from "./lookup.module.css";

const SUB = "₀₁₂₃₄₅₆₇₈₉";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const ok = (v: number | null | undefined): v is number => typeof v === "number" && Number.isFinite(v);

/** Plain decimal string with no exponent (for titles and aria-labels). */
export function plain(v: number): string {
  if (v === 0) return "0";
  const a = Math.abs(v);
  if (a >= 1e-6 && a < 1e21) return String(v);
  return v.toFixed(Math.min(20, Math.max(0, -Math.floor(Math.log10(a)) + 3)));
}

export function moneyText(v: number | null | undefined): { text: string; label: string } {
  if (!ok(v)) return { text: "--", label: "not available" };
  const a = Math.abs(v);
  if (a === 0) return { text: "$0", label: "0 US dollars" };
  const sign = v < 0 ? "-" : "";
  if (a < 0.001) {
    let z = -Math.floor(Math.log10(a)) - 1; // zeros after the decimal point
    let digits = Math.round(a * 10 ** (z + 2)); // two significant digits
    if (digits >= 100) {
      z -= 1;
      digits = 10;
    }
    const sub = String(z)
      .split("")
      .map((d) => SUB[Number(d)])
      .join("");
    const full = `${sign}$0.${"0".repeat(z)}${String(digits).padStart(2, "0")}`;
    return { text: `${sign}$0.0${sub}${String(digits).padStart(2, "0")}`, label: full };
  }
  if (a >= 100_000) {
    const t = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(a);
    return { text: `${sign}$${t}`, label: `${sign}$${Math.round(a).toLocaleString("en-US")}` };
  }
  const t = usdP(v);
  return { text: t, label: t };
}

export function shareText(v: number | null | undefined): string {
  if (!ok(v)) return "--";
  if (v === 0) return "0%";
  if (v > 0 && v < 0.001) return "<0.1%";
  if (v === 1) return "100%";
  if (v < 1 && v > 0.999) return ">99.9%"; // never a false "100.0%"
  return `${(v * 100).toFixed(1)}%`;
}

export function intText(v: number | null | undefined): string {
  if (!ok(v)) return "--";
  return Math.round(v).toLocaleString("en-US");
}

/** "2026-11-25" -> "25 Nov 2026". */
export function dayText(d: string | null | undefined): string {
  if (!d) return "--";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d);
  if (!m) return d;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
}

/** "10.0 s" style seconds after launch, whole seconds (block times resolve one second). */
export function secText(v: number | null | undefined): string {
  if (!ok(v)) return "--";
  return v < 120 ? `${Math.round(v)} s` : v < 7200 ? `${Math.round(v / 60)} min` : `${(v / 3600).toFixed(1)} h`;
}

export function Money({ v }: { v: number | null | undefined }) {
  const m = moneyText(v);
  return (
    <span className={s.num} title={ok(v) ? plain(v) : undefined} aria-label={m.text === m.label ? undefined : m.label}>
      {m.text}
    </span>
  );
}

export function Int({ v }: { v: number | null | undefined }) {
  return <span className={s.num}>{intText(v)}</span>;
}

export function Share({ v }: { v: number | null | undefined }) {
  return (
    <span className={s.num} title={ok(v) ? plain(v) : undefined}>
      {shareText(v)}
    </span>
  );
}
