import SiteHeader from "@/components/SiteHeader";
import Intro from "@/components/Intro";
import ExplorerLoader from "@/components/ExplorerLoader";
import { SITE_NAME } from "@/lib/dataset";

export default function Page() {
  return (
    <div className="page page-map">
      <SiteHeader current="map" />
      <h1 className="sr-only">{SITE_NAME}: Solana tokens placed by shared wallets</h1>
      <Intro />
      <ExplorerLoader />
    </div>
  );
}
