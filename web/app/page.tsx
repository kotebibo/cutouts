"use client";

import dynamic from "next/dynamic";

// deck.gl needs the browser (WebGL), so the explorer renders client-side only.
const Explorer = dynamic(() => import("@/components/Explorer"), {
  ssr: false,
  loading: () => <div className="loading">Loading…</div>,
});

export default function Page() {
  return <Explorer />;
}
