import { ATTRIBUTION, COINGECKO_URL, DISCLAIMER, SITE_NAME } from "@/lib/dataset";

/** The colophon at the foot of the long pages: what the record is, the wording rule, attribution and the page list. */
export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="foot-inner">
        <p className="foot-name">{SITE_NAME}</p>
        <p className="foot-note">
          {DISCLAIMER} The pages describe what was observed on the chain and in CoinGecko&apos;s data, not who controls a wallet.
        </p>
        <nav aria-label="Footer" className="foot-nav">
          <a href="/lookup/">Check a token</a>
          <a href="/#atlas">Map</a>
          <a href="/core/">Cores</a>
          <a href="/methods/">Methods</a>
          <a href="/data/">Downloads</a>
        </nav>
        <p className="foot-attr">
          <a href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
            {ATTRIBUTION}
          </a>
          {" · "}first minutes read from the Solana chain
        </p>
      </div>
    </footer>
  );
}
