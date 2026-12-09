import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import WalletView from "@/components/lookup/WalletView";
import { DISCLAIMER } from "@/lib/dataset";
import { PULL_DATE_TEXT } from "@/lib/rules";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "Wallet",
  description:
    "Paste a Solana wallet address: how many dataset tokens list it among their saved top traders or holders, which confirmed cores it is a regular of, and its first-minute buys in the launches read from the chain.",
};

export default function WalletPage() {
  return (
    <div className="page page-doc">
      <SiteHeader />
      <main className={`doc ${s.main}`}>
        <h1>Wallet</h1>
        <p className="doc-lede">
          Paste a Solana wallet address to see how many dataset tokens list it among their saved top traders or holders,
          which confirmed core it is a regular of, and where it bought in the first minute of a launch read from the chain.
          Every wallet links to Solscan, every core to the map.
        </p>
        <WalletView />
        <section className={s.how} aria-labelledby="how">
          <h2 id="how">What this shows</h2>
          <ul>
            <li>
              <strong>Dataset tokens that list it</strong>: tokens of the dataset whose saved top-trader or top-holder lists
              (CoinGecko, pulled on {PULL_DATE_TEXT}) hold the wallet.
            </li>
            <li>
              A confirmed core&apos;s <strong>regulars</strong> are the wallets tying it together; see the{" "}
              <a href="/methods/">methods</a>.
            </li>
            <li>
              The site ships only part of the wallets, so a wallet that few tokens list may not be found here; the page
              says so when that happens.
            </li>
            <li>Describes what was observed, not who controls a wallet. {DISCLAIMER}</li>
          </ul>
        </section>
      </main>
    </div>
  );
}
