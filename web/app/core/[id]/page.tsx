import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { groupHref, groupName } from "@/lib/groups";
import { loadProfiles } from "@/lib/profiles";
import MovedTo from "../../groups/MovedTo";
import s from "../../groups/groups.module.css";

// Old address of a group's page (/core/<id>/): every one still exists and sends visitors to /groups/<id>/ (a plain link
// when scripts are off).
export const dynamicParams = false;
export function generateStaticParams() {
  return loadProfiles().cores.map((c) => ({ id: String(c.core_id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return {
    title: groupName(undefined, "core", Number(id)),
    robots: { index: false },
    alternates: { canonical: groupHref(Number(id)) },
  };
}

export default async function OldGroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: raw } = await params;
  const id = Number(raw);
  const href = groupHref(id);
  const name = groupName(undefined, "core", id);
  return (
    <div className="page">
      <MovedTo href={href} />
      <SiteHeader current="groups" />
      <main className={`wrap ${s.main}`}>
        <header className={s.head}>
          <h1 className={s.title}>This page has moved</h1>
          <p className={s.sentence}>
            Go to <a href={href}>{name}</a>.
          </p>
        </header>
      </main>
      <SiteFooter />
    </div>
  );
}
