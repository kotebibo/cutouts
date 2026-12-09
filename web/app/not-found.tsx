import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="page">
      <SiteHeader />
      <main className="wrap" style={{ padding: "96px 24px 120px", display: "grid", gap: 24, justifyItems: "start" }}>
        <h1 style={{ margin: 0, font: "700 clamp(40px, 5vw, 60px)/1.02 var(--font-display)", letterSpacing: "-0.025em" }}>
          No page here.
        </h1>
        <a className="btn btn-amber" href="/">
          Check a token
        </a>
      </main>
      <SiteFooter />
    </div>
  );
}
