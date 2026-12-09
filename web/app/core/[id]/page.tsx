import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import { ATTRIBUTION, COINGECKO_URL } from "@/lib/dataset";
import { LAUNCH_WINDOW_S, SELLABLE_LOW_USD } from "@/lib/rules";
import { loadProfiles, pDay, pDec1, pInt, pPct, pUsd, profileOf } from "@/lib/profiles";
import s from "../core.module.css";

// One profile page per stable core (item 6). Figures: public/data/core_profiles.json, the same rows as
// research/profiles.md (analysis/n17_profiles.py); `npm run verify` checks them against that report.

export function generateStaticParams() {
  return loadProfiles().cores.map((c) => ({ id: String(c.core_id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = profileOf(Number(id));
  return {
    title: `Core ${id}`,
    description: p
      ? `Core ${id}: ${pInt(p.tokens)} tokens created ${pDay(p.created_first)} to ${pDay(p.created_last)}; liquidity, stale volume, borrowed names and first-minute figures.`
      : `Core ${id}`,
  };
}

export default async function CorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = profileOf(Number(id));
  if (!p) return null;
  const confirmed = p.launch_badge === "confirmed";
  const read = p.tokens_read > 0;
  return (
    <div className={s.page}>
      <SiteHeader current="cores" />
      <main className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>
            Core profile · <a href="/core/">all {pInt(loadProfiles().cores.length)} cores</a>
          </p>
          <h1 className={s.title}>
            Core {p.core_id}
            {confirmed && <span className={s.stamp}>launch pattern confirmed</span>}
          </h1>
          <p className={s.lede}>
            <span className="num">{pInt(p.tokens)}</span> tokens created {pDay(p.created_first)} to {pDay(p.created_last)}
            {p.family_id !== null && (
              <>
                {" "}
                · family <span className="num">{p.family_id}</span>
              </>
            )}
            .
          </p>
          <p className={s.actions}>
            <a className={s.primary} href={`/#c=${p.core_id}&age=all`}>
              Open core {p.core_id} on the map
            </a>
            <a href="/data/">Downloads</a>
          </p>
        </header>

        <section className={s.sheet} aria-labelledby="tokens-h">
          <h2 id="tokens-h" className={s.label}>
            Its tokens, from the 2 Dec 2026 snapshot
          </h2>
          <dl className={s.figures}>
            <div>
              <dt>Tokens</dt>
              <dd className="num">{pInt(p.tokens)}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd className={s.text}>
                {pDay(p.created_first)} to {pDay(p.created_last)}
              </dd>
            </div>
            <div>
              <dt>Median sellable liquidity</dt>
              <dd className="num">{pUsd(p.median_sellable_usd)}</dd>
              <dd className={s.def}>SOL, USDC or USDT side of its pools; $0 when there is none</dd>
            </div>
            <div>
              <dt>Sellable under ${pInt(SELLABLE_LOW_USD)}</dt>
              <dd className="num">{pPct(p.share_sellable_under_100usd)}</dd>
            </div>
            <div>
              <dt>Stale 24-hour volume</dt>
              <dd className="num">{pPct(p.share_stale_vol24)}</dd>
              <dd className={s.def}>
                saved 24h volume above zero, no trading in the 1 Dec daily candle; of {pInt(p.tokens_with_candles)} tokens with candles
              </dd>
            </div>
            <div>
              <dt>Borrowed name</dt>
              <dd className="num">{pPct(p.share_borrowed_name)}</dd>
              <dd className={s.def}>name or symbol of one of the top 1,000 coins, at a different address</dd>
            </div>
          </dl>
        </section>

        <section className={s.sheet} aria-labelledby="launch-h">
          <h2 id="launch-h" className={s.label}>
            First minute, read from the Solana chain
          </h2>
          {read ? (
            <>
              <p className={s.coverage}>
                Read for <span className="num">{pInt(p.tokens_read)}</span> of its <span className="num">{pInt(p.tokens)}</span>{" "}
                tokens (a random sample of tokens with 2,000 or fewer transactions); the figures below cover those only.
              </p>
              <dl className={s.figures}>
                <div>
                  <dt>Median first-minute buyers</dt>
                  <dd className="num">{pDec1(p.median_first_minute_buyers)}</dd>
                </div>
                <div>
                  <dt>Median first-minute buy</dt>
                  <dd className="num">{pUsd(p.median_buy_usd)}</dd>
                </div>
                <div>
                  <dt>Buys under $1</dt>
                  <dd className="num">{pPct(p.share_buys_under_1usd)}</dd>
                  <dd className={s.def}>share of its first-minute buys (first {LAUNCH_WINDOW_S} seconds)</dd>
                </div>
                <div>
                  <dt>Launch pattern</dt>
                  <dd className={s.text}>
                    {confirmed ? <span className={s.stampSmall}>confirmed</span> : p.launch_badge}
                  </dd>
                </div>
              </dl>
            </>
          ) : (
            <p className={s.coverage}>
              No token of this core was read from the chain, so its launch pattern is {p.launch_badge}: first-minute figures are not
              available.
            </p>
          )}
        </section>

        <footer className={s.foot}>
          <p>
            Groups are defined by shared wallets, so some recurrence of the same wallets within a group is built in. Past
            patterns, not a prediction or a recommendation. See the <a href="/methods/">methods</a>.
          </p>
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
