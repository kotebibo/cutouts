import { ATTRIBUTION, COINGECKO_URL, SITE_NAME } from "@/lib/dataset";

export type PageKey = "map" | "lookup" | "cores" | "methods" | "data" | null;

const NAV: { key: Exclude<PageKey, null>; href: string; label: string }[] = [
  { key: "lookup", href: "/lookup/", label: "Check a token" },
  { key: "map", href: "/#atlas", label: "Map" },
  { key: "cores", href: "/core/", label: "Cores" },
  { key: "methods", href: "/methods/", label: "Methods" },
  { key: "data", href: "/data/", label: "Downloads" },
];

/** The record's mark: four needle strokes, the third in recording red (a regular's buy on the trace). */
function Mark() {
  return (
    <svg className="mark" viewBox="0 0 22 16" aria-hidden="true" focusable="false">
      <line x1="0" x2="22" y1="8" y2="8" className="mark-base" />
      <line x1="4" x2="4" y1="4.5" y2="11.5" className="mark-ink" />
      <line x1="8.5" x2="8.5" y1="6" y2="10" className="mark-ink" />
      <line x1="13" x2="13" y1="1" y2="15" className="mark-red" />
      <line x1="17.5" x2="17.5" y1="5.5" y2="10.5" className="mark-ink" />
    </svg>
  );
}

/** Masthead on every page: the mark and name, the pages, and CoinGecko's attribution. */
export default function SiteHeader({ current = null }: { current?: PageKey }) {
  return (
    <header className="site-header">
      <a href="/" className="brand" aria-label={`${SITE_NAME}, home`}>
        <Mark />
        <span className="brand-name">{SITE_NAME}</span>
      </a>
      <nav aria-label="Pages" className="site-nav">
        {NAV.map((n) => (
          <a key={n.key} href={n.href} aria-current={current === n.key ? "page" : undefined}>
            {n.label}
          </a>
        ))}
      </nav>
      <a className="site-attr" href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
        {ATTRIBUTION}
      </a>
    </header>
  );
}
