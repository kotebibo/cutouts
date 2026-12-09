import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import { ATTRIBUTION, COINGECKO_URL } from "@/lib/dataset";
import { loadProfiles, pDec1, pInt, pPct, pUsd } from "@/lib/profiles";
import s from "./core.module.css";

export const metadata: Metadata = {
  title: "Cores",
  description: "Every stable core: token count, creation dates, sellable liquidity, stale volume, borrowed names and first-minute figures.",
};

// Index of all core profiles, as one bulletin table (same figures and formats as research/profiles.md).
export default function CoresIndex() {
  const f = loadProfiles();
  return (
    <div className={s.page}>
      <SiteHeader />
      <main className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Core profiles</p>
          <h1 className={s.title}>{pInt(f.cores.length)} cores</h1>
          <p className={s.lede}>
            <span className="num">{pInt(f.linked)}</span> of <span className="num">{pInt(f.tokens)}</span> tokens sit in a stable
            core: a group of tokens tied together by the same wallets. Each row opens the core&apos;s profile.
          </p>
        </header>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <caption className={s.label}>Cores by size</caption>
            <thead>
              <tr>
                <th scope="col">Core</th>
                <th scope="col">Tokens</th>
                <th scope="col">Created</th>
                <th scope="col">Median sellable</th>
                <th scope="col">Stale 24h volume</th>
                <th scope="col">Borrowed name</th>
                <th scope="col">Read from chain</th>
                <th scope="col">Median first-minute buyers</th>
                <th scope="col">Median first-minute buy</th>
                <th scope="col">Badge</th>
              </tr>
            </thead>
            <tbody>
              {f.cores.map((c) => (
                <tr key={c.core_id} className={c.launch_badge === "confirmed" ? s.confirmed : undefined}>
                  <th scope="row">
                    <a href={`/core/${c.core_id}/`}>Core {c.core_id}</a>
                  </th>
                  <td>{pInt(c.tokens)}</td>
                  <td>
                    {c.created_first} to {c.created_last}
                  </td>
                  <td>{pUsd(c.median_sellable_usd)}</td>
                  <td>{pPct(c.share_stale_vol24)}</td>
                  <td>{pPct(c.share_borrowed_name)}</td>
                  <td>{pInt(c.tokens_read)}</td>
                  <td>{c.tokens_read ? pDec1(c.median_first_minute_buyers) : ""}</td>
                  <td>{c.tokens_read ? pUsd(c.median_buy_usd) : ""}</td>
                  <td>{c.launch_badge}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <footer className={s.foot}>
          <p>
            <a href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
              {ATTRIBUTION}
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}
