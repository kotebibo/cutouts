import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Big_Shoulders, Gochi_Hand, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { DATASET_CAVEAT, DATASET_DESC, SITE_NAME, SITE_DESCRIPTION } from "@/lib/dataset";

// Social previews: og images must be absolute URLs. A production build stops without SITE_URL (next.config.ts, which
// also passes it here); `npm run verify` checks every built page's og:image and twitter:image.
// The default image is web/public/og/default.png; the three examples have their own (scripts/og-images.mjs).
const SITE_URL = process.env.SITE_URL;

// Type (sticker-album redesign, branch redesign-soul, 11 Dec 2026): Big Shoulders, condensed sports-signage lettering,
// for headlines, team names and big numbers; Atkinson Hyperlegible Next for all text; Gochi Hand, a kid's marker, only
// for the album owner's notes ("got!", "x67"); JetBrains Mono only for addresses and axis ticks. Self-hosted by next/font.
const display = Big_Shoulders({ subsets: ["latin"], weight: ["600", "700", "800", "900"], variable: "--font-face-display", display: "swap" });
const text = Atkinson_Hyperlegible_Next({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-face-body", display: "swap" });
const hand = Gochi_Hand({ subsets: ["latin"], weight: ["400"], variable: "--font-face-hand", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-face-mono", display: "swap" });

const CONTRACT = `<!--
DIRECTION CONTRACT (owner: "be bolder, build something more human, give it a soul"; branch redesign-soul)
THESIS: a token's first minute is a packet of stickers, and the page shows which ones you have already got. Refuses
  the dark trading dashboard with a neon accent.
OWN-WORLD: a schoolyard sticker album printed in process brights: cyan pages, a navy cover, die-cut stickers with ink
  outlines, yellow "got" stickers for regulars, empty dashed slots for new faces, a magenta foil sticker for a confirmed
  group, a kid's marker for the owner's notes. Depth only by overlap; no shadows, glows or gradients.
STORY: paste a token, open its packet, see how many were already in the album and who funded them; then the team pages
  (groups), the map and the rules (how it works).
FIRST VIEWPORT: navy cover strip; a cyan page with the question in condensed sports lettering, the name-plate address
  box and a yellow Check sticker; beside it Port's page of 369 slots, 296 stuck.
FORM: candidate 5 of 7, the sticker album; seed 277a4905.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
-->`;

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL) } : {}),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: `${SITE_DESCRIPTION} Map of ${DATASET_DESC}, placed by shared wallets. ${DATASET_CAVEAT}`,
  openGraph: { siteName: SITE_NAME, type: "website", images: [{ url: "/og/default.png", width: 1200, height: 675 }] },
  twitter: { card: "summary_large_image", images: ["/og/default.png"] },
};

export const viewport: Viewport = { themeColor: "#121638" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${hand.variable} ${mono.variable}`}>
      <body>
        <template id="direction-contract" dangerouslySetInnerHTML={{ __html: CONTRACT }} />
        {children}
      </body>
    </html>
  );
}
