import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import LookupBox from "@/components/lookup/LookupBox";
import { DISCLAIMER } from "@/lib/dataset";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "Token lookup",
  description:
    "Paste a Solana token address: first-minute buyers and how many are pool wallets of confirmed cores, top traders and holders, the name, sellable liquidity and the last trading day.",
};

export default function LookupPage() {
  return (
    <div className="page page-doc">
      <SiteHeader current="lookup" />
      <main className={`doc ${s.main}`}>
        <h1>Token lookup</h1>
        <p className="doc-lede">
          Paste a Solana token address to see who bought in its first minute, how many of those wallets and of its top
          traders and holders are pool wallets of confirmed cores, whether it uses a listed coin&apos;s name, how much of
          its liquidity is on the SOL, USDC or USDT side, and its last day with $1 or more of trading. The map is the
          evidence: each pool links to its core there.
        </p>
        <LookupBox />
        <section className={s.how} aria-labelledby="how">
          <h2 id="how">How it works</h2>
          <ul>
            <li>
              A <strong>wallet pool</strong> is the set of wallets tying a confirmed core together (its linking wallets:
              on the saved top-trader or top-holder lists of 2 or more of the core&apos;s tokens). A core&apos;s launch
              pattern is confirmed when its launches read from the chain show wallets that repeatedly buy at launch and a
              median first-minute buy under $1. <strong>Pool wallets</strong> are wallets in such a pool.{" "}
              <strong>Sub-cent buys</strong> are first-minute buys under $0.01.
            </li>
            <li>
              The first minute is read from the Solana chain: the token&apos;s earliest transactions, then every
              successful transaction up to 60 seconds after the first one. The token&apos;s creator (fee payer of the
              first successful transaction) is left out of the buyers. A first minute with more than 1,000 successful
              transactions is not read.
            </li>
            <li>
              A live read needs the local server (<code>npm run preview</code>), which holds the RPC and CoinGecko keys;
              they never reach the browser. On a static copy of the site, tokens in the dataset are answered from the
              saved snapshot of 2 Dec 2026, and their first minute only when it was read in the sample.
            </li>
            <li>
              For tokens in the dataset, top lists, liquidity and the last trading day come from that snapshot; for other
              tokens, from CoinGecko at the time of the lookup.
            </li>
            <li>
              The card describes what was observed, not who controls a wallet. {DISCLAIMER} See the{" "}
              <Link href="/methods">methods</Link> for how cores, pools and the launch pattern are made.
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
