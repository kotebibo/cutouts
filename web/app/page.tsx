import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LegacyMapRedirect from "@/components/LegacyMapRedirect";
import CheckForm from "@/components/home/CheckForm";
import GokuPanel from "@/components/home/GokuPanel";
import { HEADLINE, HOME_SENTENCE } from "@/lib/copy";
import s from "@/components/home/home.module.css";

const CARDS = [
  { href: "/map/", title: "Explore the map", line: "Tokens placed by shared wallets" },
  { href: "/groups/", title: "Browse the groups", line: "Tokens tied by the same wallets" },
  { href: "/methods/", title: "How it works", line: "Method, caveats and downloads" },
];

/** Home: one question, one box, one worked answer, three ways on (owner's brief, 9 Dec). */
export default function Page() {
  return (
    <div className="page">
      <LegacyMapRedirect />
      <SiteHeader />
      <main className={`wrap ${s.home}`}>
        <section className={s.hero} aria-labelledby="home-h">
          <h1 id="home-h" className={s.headline}>
            {HEADLINE}
          </h1>
          <p className={s.sentence}>{HOME_SENTENCE}</p>
          <CheckForm />
        </section>
        <GokuPanel />
        <nav className={s.cards} aria-label="More">
          {CARDS.map((c) => (
            <a key={c.href} className={s.card} href={c.href}>
              <span className={s.cardTitle}>{c.title}</span>
              <span className={s.cardLine}>{c.line}</span>
            </a>
          ))}
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}
