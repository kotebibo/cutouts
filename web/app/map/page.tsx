import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import ExplorerLoader from "@/components/ExplorerLoader";
import { DATASET_CAVEAT, DATASET_DESC } from "@/lib/dataset";
import { MAP_LEDE } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Map",
  description: `${MAP_LEDE} ${DATASET_DESC}. ${DATASET_CAVEAT}`,
};

/** The map on its own page: the masthead, then the map filling the rest of the window, its controls floating on it. */
export default function MapPage() {
  return (
    <div className="page page-atlas">
      <SiteHeader current="map" />
      <main className="atlas atlas-page">
        <ExplorerLoader />
      </main>
    </div>
  );
}
