import { ATTRIBUTION, COINGECKO_URL, SITE_NAME } from "@/lib/dataset";

/** Site name, the two pages, and CoinGecko's attribution. Shown on every page. */
export default function SiteHeader({ current = null }: { current?: "map" | "lookup" | "methods" | null }) {
  return (
    <header className="site-header">
      <a href="/" className="brand">
        {SITE_NAME}
      </a>
      <nav aria-label="Pages" className="site-nav">
        <a href="/" aria-current={current === "map" ? "page" : undefined}>
          Map
        </a>
        <a href="/lookup/" aria-current={current === "lookup" ? "page" : undefined}>
          Check a token
        </a>
        <a href="/methods/" aria-current={current === "methods" ? "page" : undefined}>
          Methods
        </a>
      </nav>
      <a className="site-attr" href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
        {ATTRIBUTION}
      </a>
    </header>
  );
}
