"use client";

import "./map.css";
import dynamic from "next/dynamic";
import { prefetchDataset } from "@/lib/data";

// Start downloading the map's data now, while the map code below (deck.gl, the largest script) is still loading.
if (typeof window !== "undefined") void prefetchDataset().catch(() => undefined);

// deck.gl needs the browser (WebGL), so the explorer renders client-side only. map.css is imported here as well, so the
// loading frame already fills the window on the map's navy ground.
const Explorer = dynamic(() => import("@/components/Explorer"), {
  ssr: false,
  loading: () => (
    <div className="mx">
      <div className="mx-stage">
        <div className="loading">Loading the map…</div>
      </div>
    </div>
  ),
});

export default function ExplorerLoader() {
  return <Explorer />;
}
