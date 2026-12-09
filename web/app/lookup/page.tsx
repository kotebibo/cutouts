import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import LookupBox from "@/components/lookup/LookupBox";
import { DISCLAIMER } from "@/lib/dataset";
import { CHECK_HEADING } from "@/lib/copy";
import {
  BADGE_MEDIAN_BUY_MAX_USD,
  LAUNCH_WINDOW_S,
  LOOKUP_MAX_TXS,
  POOL_MIN_TOKENS,
  PULL_DATE_TEXT,
  SUB_CENT_USD,
} from "@/lib/rules";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "Check a token",
  description:
    "Paste a Solana token address: first-minute buyers and how many are regulars of confirmed cores, top traders and holders, the name, sellable liquidity and the last trading day.",
};

export default function LookupPage() {
  return (
    <div className="page page-doc">
      <SiteHeader current="lookup" />
      <main className={`doc ${s.main}`}>
        <h1>{CHECK_HEADING}</h1>
        <p className="doc-lede">
          Paste a Solana token address to see who bought in its first minute, how many of those wallets and of its top
          traders and holders are regulars of confirmed cores, whether it uses a listed coin&apos;s name, how much of
          its liquidity is on the SOL, USDC or USDT side, and its last day with $1 or more of trading. Each core links
          to the map.
        </p>
        <LookupBox />
        <section className={s.how} aria-labelledby="how">
          <h2 id="how">How it works</h2>
          <ul>
            <li>
              A confirmed core&apos;s <strong>regulars</strong> are the wallets tying it together (its linking wallets:
              on the saved top-trader or top-holder lists of {POOL_MIN_TOKENS} or more of the core&apos;s tokens). A
              core&apos;s launch pattern is confirmed when its launches read from the chain show wallets that repeatedly
              buy at launch and a median first-minute buy under ${BADGE_MEDIAN_BUY_MAX_USD}.{" "}
              <strong>Sub-cent buys</strong> are first-minute buys under ${SUB_CENT_USD}.
            </li>
            <li>
              The first minute is read from the Solana chain: the token&apos;s earliest transactions, then every
              successful transaction up to {LAUNCH_WINDOW_S} seconds after the first one. The token&apos;s creator (fee
              payer of the first successful transaction) is left out of the buyers. A first minute with more than{" "}
              {LOOKUP_MAX_TXS.toLocaleString("en-US")} successful transactions is not read.
            </li>
            <li>
              A live read needs the local server (<code>npm run preview</code>), which holds the RPC and CoinGecko keys;
              they never reach the browser. On a static copy of the site, tokens in the dataset are answered from the
              saved snapshot of {PULL_DATE_TEXT}, and their first minute only when it was read in the sample.
            </li>
            <li>
              For tokens in the dataset, top lists, liquidity and the last trading day come from that snapshot; for other
              tokens, from CoinGecko at the time of the lookup.
            </li>
            <li>
              The card describes what was observed, not who controls a wallet. {DISCLAIMER} See the{" "}
              <a href="/methods/">methods</a> for how cores, regulars and the launch pattern are made.
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
