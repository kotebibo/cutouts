import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import DownloadsRedirect from "../methods/DownloadsRedirect";

/** The downloads moved into How it works (owner's brief, 9 Dec 2026); this page only forwards old links. */
const TO = "/methods/#downloads";

export const metadata: Metadata = {
  title: "Downloads",
  description: "The downloads are on How it works.",
  robots: { index: false },
};

export default function DataPage() {
  return (
    <div className="page">
      <DownloadsRedirect to={TO} />
      <SiteHeader current="methods" />
      <main className="wrap" style={{ paddingTop: "var(--s-7)", paddingBottom: "var(--s-7)" }}>
        <p>
          The downloads are now on <a href={TO}>How it works</a>.
        </p>
      </main>
    </div>
  );
}
