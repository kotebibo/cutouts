import SiteHeader from "@/components/SiteHeader";
import Intro from "@/components/Intro";
import SiteFooter from "@/components/SiteFooter";
import LegacyMapRedirect from "@/components/LegacyMapRedirect";

export default function Page() {
  return (
    <div className="page">
      <LegacyMapRedirect />
      <SiteHeader />
      <main>
        <Intro />
      </main>
      <SiteFooter />
    </div>
  );
}
