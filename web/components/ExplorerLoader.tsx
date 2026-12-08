"use client";

import dynamic from "next/dynamic";

// deck.gl needs the browser (WebGL), so the explorer renders client-side only.
const Explorer = dynamic(() => import("@/components/Explorer"), {
  ssr: false,
  loading: () => (
    <div className="app">
      <div className="loading">Loading the map…</div>
    </div>
  ),
});

export default function ExplorerLoader() {
  return <Explorer />;
}
