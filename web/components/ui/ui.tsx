import type { ReactNode } from "react";

/** A big number with a short label (five words or fewer). */
export function BigNumber({ value, label, of, fig }: { value: ReactNode; label: string; of?: ReactNode; fig?: Record<string, string> }) {
  return (
    <div className="bignum">
      <div className="bignum-value" {...fig}>
        {value}
        {of !== undefined && <span className="bignum-of"> {of}</span>}
      </div>
      <div className="bignum-label">{label}</div>
    </div>
  );
}

/** "Pattern confirmed": an amber pill (amber always means regulars). */
export function ConfirmedPill({ children = "Pattern confirmed" }: { children?: ReactNode }) {
  return <span className="pill pill-amber">{children}</span>;
}

/** A folded row: the summary line, the detail inside. */
export function Fold({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <details className="fold" id={id}>
      <summary>
        <span>{title}</span>
        <svg className="fold-chev" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}

/** Two-item legend for the dot chart: regulars (solid amber), new faces (hollow light blue). */
export function DotLegend() {
  return (
    <ul className="dot-legend" aria-label="Legend">
      <li>
        <svg width="14" height="14" aria-hidden="true">
          <circle cx="7" cy="7" r="6" fill="var(--amber)" />
        </svg>
        Regulars
      </li>
      <li>
        <svg width="14" height="14" aria-hidden="true">
          <circle cx="7" cy="7" r="5.2" fill="none" stroke="var(--blue)" strokeWidth="1.6" />
        </svg>
        New faces
      </li>
    </ul>
  );
}
