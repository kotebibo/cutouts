import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DATASET_CAVEAT, DATASET_DESC, SITE_NAME } from "@/lib/dataset";

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: `Map of ${DATASET_DESC}, placed by shared wallets. ${DATASET_CAVEAT}`,
};

export const viewport: Viewport = { themeColor: "#1a1a19" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
