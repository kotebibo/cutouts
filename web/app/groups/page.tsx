import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { groupHref, groupName } from "@/lib/groups";
import type { LaunchBadge } from "@/lib/launch";
import { loadProfiles, pInt } from "@/lib/profiles";
import GroupTable, { type GroupListRow } from "./GroupTable";
import s from "./groups.module.css";

export const metadata: Metadata = {
  title: "Groups",
  description: "Every group of tokens tied together by the same wallets, with its token count and launch pattern.",
};

const asBadge = (b: string): LaunchBadge => (b === "confirmed" || b === "not confirmed" ? b : "not checked");

/** /groups/: one line per stable core (public/data/core_profiles.json), sortable; details on each group's page. */
export default function GroupsPage() {
  const rows: GroupListRow[] = loadProfiles().cores.map((c) => ({
    id: c.core_id,
    name: groupName(undefined, "core", c.core_id),
    href: groupHref(c.core_id),
    tokens: c.tokens,
    tokensText: pInt(c.tokens),
    badge: asBadge(c.launch_badge),
  }));
  return (
    <div className="page">
      <SiteHeader current="groups" />
      <main className={`wrap ${s.main}`}>
        <div className={s.band}>
          <header className={s.head}>
            <h1 className={s.title}>Groups</h1>
            <p className={s.sentence}>Each group is a set of tokens tied together by the same wallets.</p>
          </header>
        </div>
        <GroupTable rows={rows} />
      </main>
      <SiteFooter />
    </div>
  );
}
