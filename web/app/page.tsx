import SiteHeader from "@/components/SiteHeader";
import Intro from "@/components/Intro";
import ExplorerLoader from "@/components/ExplorerLoader";
import SiteFooter from "@/components/SiteFooter";

export default function Page() {
  return (
    <div className="page page-map">
      <SiteHeader />
      <main>
        <Intro />
        <div className="atlas">
          <ExplorerLoader />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
