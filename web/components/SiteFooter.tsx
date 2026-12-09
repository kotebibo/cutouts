import { ATTRIBUTION, COINGECKO_URL, DISCLAIMER } from "@/lib/dataset";

/** Two lines on every page that shows the data (owner's brief). */
export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>{DISCLAIMER}</p>
      <p>
        <a href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
          {ATTRIBUTION}
        </a>
      </p>
    </footer>
  );
}
