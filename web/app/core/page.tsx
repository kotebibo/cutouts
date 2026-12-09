import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MovedTo from "../groups/MovedTo";
import s from "../groups/groups.module.css";

// Old address of the groups list: sends visitors to /groups/ (a plain link when scripts are off).
export const metadata: Metadata = {
  title: "Groups",
  robots: { index: false },
  alternates: { canonical: "/groups/" },
};

export default function OldGroupsList() {
  return (
    <div className="page">
      <MovedTo href="/groups/" />
      <SiteHeader current="groups" />
      <main className={`wrap ${s.main}`}>
        <header className={s.head}>
          <h1 className={s.title}>This page has moved</h1>
          <p className={s.sentence}>
            Go to <a href="/groups/">the groups</a>.
          </p>
        </header>
      </main>
      <SiteFooter />
    </div>
  );
}
