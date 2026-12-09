import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Semi_Condensed, Martian_Mono } from "next/font/google";
import "./globals.css";
import { DATASET_CAVEAT, DATASET_DESC, SITE_NAME, SITE_DESCRIPTION } from "@/lib/dataset";

// Social previews: og images must be absolute URLs. A production build stops without SITE_URL (next.config.ts, which
// also passes it here); `npm run verify` checks every built page's og:image and twitter:image.
// The default image is web/public/og/default.png; the three landing examples have their own (scripts/og-images.mjs).
const SITE_URL = process.env.SITE_URL;

// Type (DESIGN.md): Barlow for text and controls (instrument-panel grotesk), Barlow Semi Condensed for record headings,
// Martian Mono for figures (bulletin type; its width axis lets tables set it narrower). Self-hosted by next/font at build.
const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-barlow", display: "swap" });
const barlowSc = Barlow_Semi_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-barlow-sc",
  display: "swap",
});
const martian = Martian_Mono({ subsets: ["latin"], variable: "--font-martian", display: "swap", axes: ["wdth"] });

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL) } : {}),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: `${SITE_DESCRIPTION} Map of ${DATASET_DESC}, placed by shared wallets. ${DATASET_CAVEAT}`,
  openGraph: { siteName: SITE_NAME, type: "website", images: [{ url: "/og/default.png", width: 1200, height: 675 }] },
  twitter: { card: "summary_large_image", images: ["/og/default.png"] },
};

export const viewport: Viewport = { themeColor: "#eef1ec" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${barlowSc.variable} ${martian.variable}`}>
      <body>
        {/*
          DIRECTION CONTRACT (impeccable new-work, seed 10b3e7f5, index 5; research/design-direction.md)
          THESIS: the first minute of a launch is an event worth recording; the same wallets keep turning up in it, and the
            record makes that visible without saying more than the data does.
          OWN-WORLD: a seismological observatory's paper record: helicorder sheets ruled in faint green, carbon ink,
            a recording-red pen for regulars and launch marks, a channel-blue pen for core 1, typed bulletin figures,
            an atlas for the map. Seismology shapes the form, never the words on screen.
          STORY: headline and the check first; the sheet beside it shows 67 launches with one regular in each; then the
            check's answer as a station report, three records to start from, the buy-size chart, and a band that opens the
            atlas, which has its own page (/map/).
          FIRST VIEWPORT: the headline "The first-minute crowd is the same crowd." on the left with the check under it;
            the helicorder sheet on the right, one ruled row per launch, regulars' strokes in red.
          FORM: paper ground, sheets with cut edges and ruled tables, condensed caps for record labels, tabular mono
            figures, one red pen and one blue pen, pen-draw motion only where a trace is drawn.
          FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
        */}
        {children}
      </body>
    </html>
  );
}
