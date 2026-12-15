import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LegacyMapRedirect from "@/components/LegacyMapRedirect";
import CheckForm from "@/components/home/CheckForm";
import AlbumPage from "@/components/home/AlbumPage";
import { CHECK_SENTENCE, CHECK_TITLE, HEADLINE, HOME_SENTENCE, MAP_PATH } from "@/lib/copy";
import { homeData } from "@/lib/homeData";
import { Tagged } from "@/lib/Fact";
import s from "@/components/home/home.module.css";

const CONTENTS = [
  { href: "/map/", title: "The map", line: "Tokens placed by shared wallets" },
  { href: "/groups/", title: "The groups", line: "Tokens tied by the same wallets" },
  { href: "/methods/", title: "How it works", line: "Method, caveats and downloads" },
];

/** Home (sticker album): a printed cyan page with the headline and the token map beside it (owner, 15 Dec: lead with
 *  the map); then the token check with Port's album page; then the album's contents. */
export default function Page() {
  // the example buttons and Port's album page are read at build time, so they are in the static HTML on first paint
  const { examples, album } = homeData();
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
              <p className={s.sentence}>
                <Tagged text={HOME_SENTENCE} keys={["dataset_tokens"]} />
              </p>
              <div className={s.ctaRow}>
                <a className={`btn btn-amber ${s.cta}`} href={MAP_PATH}>
                  Open the map
                </a>
                <a className={`btn btn-quiet ${s.ctaQuiet}`} href="#check">
                  Check a token
                </a>
              </div>
            </div>
            <a className={s.mapCard} href={MAP_PATH} aria-label="Open the map">
              {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves the file as is */}
              <img
                className={s.mapImg}
                src="/map-preview.webp"
                width={1200}
                height={900}
                alt="The token map: Solana tokens as dots, close together when they share wallets, with the groups labelled and the confirmed groups outlined in magenta."
              />
              <span className={s.mapFoot}>The token map</span>
            </a>
          </div>
        </section>
        <section id="check" className={`wrap ${s.checkIn}`} aria-labelledby="check-h">
          <div className={s.ask}>
            <h2 id="check-h" className={s.checkTitle}>
              {CHECK_TITLE}
            </h2>
            <p className={s.checkSentence}>{CHECK_SENTENCE}</p>
            <CheckForm examples={examples} />
          </div>
          <AlbumPage album={album} />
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
