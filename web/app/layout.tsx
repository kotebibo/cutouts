import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DATASET_CAVEAT, DATASET_DESC, SITE_NAME, SITE_DESCRIPTION } from "@/lib/dataset";

// Social previews: og images must be absolute URLs, so set SITE_URL (e.g. https://example.org) when building for a host.
// The default image is web/public/og/default.png; the three landing examples have their own (scripts/og-images.mjs).
const SITE_URL = process.env.SITE_URL;

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL) } : {}),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: `${SITE_DESCRIPTION} Map of ${DATASET_DESC}, placed by shared wallets. ${DATASET_CAVEAT}`,
  openGraph: { siteName: SITE_NAME, type: "website", images: [{ url: "/og/default.png", width: 1200, height: 675 }] },
  twitter: { card: "summary_large_image", images: ["/og/default.png"] },
};

export const viewport: Viewport = { themeColor: "#1a1a19" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
