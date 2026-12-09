import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { DATASET_CAVEAT, DATASET_DESC, SITE_NAME, SITE_DESCRIPTION } from "@/lib/dataset";

// Social previews: og images must be absolute URLs. A production build stops without SITE_URL (next.config.ts, which
// also passes it here); `npm run verify` checks every built page's og:image and twitter:image.
// The default image is web/public/og/default.png; the three examples have their own (scripts/og-images.mjs).
const SITE_URL = process.env.SITE_URL;

// Type (owner's brand brief, 9 Dec 2026; DESIGN.md): Space Grotesk for headlines and big numbers, Inter for everything
// else, JetBrains Mono only for addresses and axis ticks. Self-hosted by next/font at build.
const display = Space_Grotesk({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-grotesk", display: "swap" });
const text = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL) } : {}),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: `${SITE_DESCRIPTION} Map of ${DATASET_DESC}, placed by shared wallets. ${DATASET_CAVEAT}`,
  openGraph: { siteName: SITE_NAME, type: "website", images: [{ url: "/og/default.png", width: 1200, height: 675 }] },
  twitter: { card: "summary_large_image", images: ["/og/default.png"] },
};

export const viewport: Viewport = { themeColor: "#0E1116" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${mono.variable}`}>
      <body>
        {/*
          DIRECTION CONTRACT (owner-pinned brand brief, 9 Dec 2026; replaces the observatory record)
          THESIS: one question per screen, the answer before the explanation; ease of use over showing everything.
          OWN-WORLD: cut paper. Flat, hard-edged, single-colour shapes on a dark ground; a paper-doll chain as the mark;
            amber always means "regular" (solid), light blue is everyone else (hollow outline). No gradients, glows,
            drop shadows or emoji.
          STORY: Home asks one question (paste a token) and shows one worked answer (Goku's first minute); the result
            page answers with a verdict, three numbers and the minute itself, and keeps all detail in three folded rows;
            the map, the groups and how it works each have their own page.
          FIRST VIEWPORT: "Who bought in the first minute?", one sentence, one large address box with Check, four
            examples, then the Goku panel with its dot chart.
          FORM: Space Grotesk headlines and big numbers, Inter text, JetBrains Mono only for addresses and ticks;
            16px-radius panels on #0E1116, 1040px content column, generous spacing.
          FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
        */}
        {children}
      </body>
    </html>
  );
}
