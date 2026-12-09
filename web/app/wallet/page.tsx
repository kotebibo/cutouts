import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Fold } from "@/components/ui/ui";
import WalletView from "@/components/lookup/WalletView";
import { DISCLAIMER } from "@/lib/dataset";
import { PULL_DATE_TEXT } from "@/lib/rules";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "Wallet",
  description:
    "Paste a Solana wallet address: how many dataset tokens list it among their saved top traders or holders, which confirmed groups it is a regular of, and its first-minute buys in the launches read from the chain.",
};

export default function WalletPage() {
  return (
    <div className="page page-doc">
      <SiteHeader />
      <main className={`doc ${s.main}`}>
        <h1>Wallet</h1>
        <p className="doc-lede">Paste a Solana wallet to see where it has shown up.</p>
        <WalletView />
        <Fold title="How to read this" id="how">
          <ul className={s.how}>
            <li>
              <strong>Dataset tokens that list it</strong>: tokens of the dataset whose saved top-trader or top-holder lists
              (CoinGecko, pulled on {PULL_DATE_TEXT}) hold the wallet.
            </li>
            <li>
              A confirmed group&apos;s <strong>regulars</strong> are the wallets tying it together; see the{" "}
              <a href="/methods/">methods</a>.
            </li>
            <li>
              The site ships only part of the wallets, so a wallet that few tokens list may not be found here; the page
              says so when that happens.
            </li>
            <li>Describes what was observed, not who controls a wallet. {DISCLAIMER}</li>
          </ul>
        </Fold>
      </main>
      <SiteFooter />
    </div>
  );
}
