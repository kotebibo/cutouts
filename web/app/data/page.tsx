import type { Metadata } from "next";
import Icon from "@/components/Icon";
import SiteHeader from "@/components/SiteHeader";
import {
  ATTRIBUTION,
  COINGECKO_URL,
  DATASET_CAVEAT,
  DATASET_DESC,
} from "@/lib/dataset";
import { loadProfiles, pInt } from "@/lib/profiles";
import s from "../core/core.module.css";

export const metadata: Metadata = {
  title: "Downloads",
  description:
    "Groups per token and the regulars of the confirmed cores, as CSV files with notes on how each was made and its limits.",
};

// Downloads (item 6). The files are copied into public/data/downloads/ by analysis/n17_profiles.py.
export default function DataPage() {
  const f = loadProfiles();
  return (
    <div className={s.page}>
      <SiteHeader current="data" />
      <main className={s.main}>
        <header className={s.head}>
          <h1 className={s.title}>Downloads</h1>
          <p className={s.lede}>
            {DATASET_DESC}. {DATASET_CAVEAT}
          </p>
        </header>

        <div className={s.catalogue}>
          <section className={s.sheet} aria-labelledby="groups-h">
            <h2 id="groups-h" className={s.label}>
              Groups per token
            </h2>
            <p className={s.actions}>
              <a
                className={`${s.primary} ${s.file}`}
                href="/data/downloads/groups_per_token.csv"
                download
              >
                <Icon name="download" /> groups_per_token.csv
              </a>
              <a href="/data/downloads/groups_per_token_notes.md">
                notes and columns
              </a>
            </p>
            <p>
              One row per token (<span className="num">{pInt(f.tokens)}</span>):
              its core, the core&apos;s size, sub-core, family and the
              core&apos;s launch badge. How it was made: two tokens are linked
              when at least 3 of the same wallets appear in both tokens&apos;
              saved top-trader or top-holder lists (CoinGecko, pulled 2 Dec
              2026), after removing hub wallets and labelled addresses; a core
              is a group of 5 or more tokens that land together in at least 8 of
              10 community-detection runs.
            </p>
            <p className={s.def}>
              Limits: only pools the listing still returned; wallet lists are
              top lists at the pull, not every wallet and not as of launch;
              groups are defined by shared wallets, so some recurrence within a
              group is built in.
            </p>
          </section>

          <section className={s.sheet} aria-labelledby="regulars-h">
            <h2 id="regulars-h" className={s.label}>
              Regulars of the confirmed cores
            </h2>
            <p className={s.actions}>
              <a
                className={`${s.primary} ${s.file}`}
                href="/data/downloads/wallet_pools.csv"
                download
              >
                <Icon name="download" /> wallet_pools.csv
              </a>
              <a href="/data/downloads/wallet_pools_dictionary.md">
                data dictionary
              </a>
            </p>
            <p>
              One row per wallet per core, for the cores whose launch pattern is
              confirmed: how many of the core&apos;s tokens list the wallet, and
              on how many launches read from the Solana chain it bought in the
              first minute.
            </p>
            <p className={s.def}>
              Limits: only a sample of launches was read from the chain (tokens
              with 2,000 or fewer transactions), so &ldquo;not yet&rdquo; means
              not seen in that sample. The file describes what was observed; it
              does not say who controls a wallet.
            </p>
          </section>
        </div>

        <footer className={s.foot}>
          <p>
            Past patterns, not a prediction or a recommendation.{" "}
            <a href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
              {ATTRIBUTION}
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}
