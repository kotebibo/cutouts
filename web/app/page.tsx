import SiteHeader from "@/components/SiteHeader";
import Intro from "@/components/Intro";
import ExplorerLoader from "@/components/ExplorerLoader";

export default function Page() {
  return (
    <div className="page page-map">
      <SiteHeader current="map" />
      <Intro />
      <ExplorerLoader />
    </div>
  );
}
