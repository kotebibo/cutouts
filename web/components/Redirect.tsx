"use client";

import { useEffect } from "react";

/** A moved page: sends the visitor on (keeping a query or hash the target understands) and shows a plain link meanwhile.
 *  The static host also answers these paths with real redirects (public/vercel.json). */
export default function Redirect({ to, map }: { to: string; map?: "lookup" }) {
  useEffect(() => {
    let target = to;
    if (map === "lookup") {
      const t = new URLSearchParams(window.location.search).get("token");
      if (t && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(t)) target = `/token/${t}/`;
    }
    window.location.replace(target + (map ? "" : window.location.hash));
  }, [to, map]);
  return (
    <main className="wrap" style={{ padding: "96px 24px" }}>
      <p>
        This page has moved: <a href={to}>continue</a>.
      </p>
    </main>
  );
}
