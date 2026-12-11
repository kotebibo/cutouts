import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LegacyMapRedirect from "@/components/LegacyMapRedirect";
import CheckForm from "@/components/home/CheckForm";
import AlbumPage from "@/components/home/AlbumPage";
import { HEADLINE, HOME_SENTENCE } from "@/lib/copy";
import s from "@/components/home/home.module.css";

const CONTENTS = [
  { href: "/map/", title: "The map", line: "Tokens placed by shared wallets" },
  { href: "/groups/", title: "The groups", line: "Tokens tied by the same wallets" },
  { href: "/methods/", title: "How it works", line: "Method, caveats and downloads" },
];

/** Home (sticker album): a printed cyan page with the question, the name-plate box and Port's album page beside it;
 *  then the album's contents. */
export default function Page() {
  return (
    <div className="page">
      <LegacyMapRedirect />
      <SiteHeader />
      <main className={s.home}>
        <section className={s.cover} aria-labelledby="home-h">
          <div className={`wrap ${s.coverIn}`}>
            <div className={s.ask}>
              <h1 id="home-h" className={s.headline}>
                {HEADLINE}
              </h1>
              <p className={s.sentence}>{HOME_SENTENCE}</p>
              <CheckForm />
            </div>
            <AlbumPage />
          </div>
        </section>
        <nav className={`wrap ${s.contents}`} aria-labelledby="contents-h">
          <h2 id="contents-h" className={s.contentsTitle}>
            In this album
          </h2>
          <ol className={s.contentsList}>
            {CONTENTS.map((c) => (
              <li key={c.href}>
                <a className={s.entry} href={c.href}>
                  <span className={s.entryTitle}>{c.title}</span>
                  <span className={s.entryLine}>{c.line}</span>
                  <span className={s.entryArrow} aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="24" height="24">
                      <path d="M4 12h15M13 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.5" />
                    </svg>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}
