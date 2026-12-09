import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="page page-doc">
      <SiteHeader />
      <main className="doc">
        <h1>Page not found</h1>
        <p>
          This address has no page. <a href="/map/">Open the map</a> or read the <a href="/methods/">methods</a>.
        </p>
      </main>
    </div>
  );
}
