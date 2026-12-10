"use client";

// Home's one worked answer: the first saved example (Port since 10 Dec 2026, owner's pick) as the first-60-seconds dot
// chart, titled with its own figures from /data/lookup_examples.json (first-minute buyers and how many were regulars) and
// its real buy times; under the title, where its buyers were traced (/data/token_funding.json), how many got their first
// SOL from the same wallet.

import DotChart from "@/components/ui/DotChart";
import { DotLegend } from "@/components/ui/ui";
import { useExamples } from "@/components/lookup/useLookup";
import { intText } from "@/components/lookup/fmt";
import { tokenHref } from "@/lib/copy";
import { useFunding } from "@/components/token/useFunding";
import { decodeEntities } from "@/lib/format";
import { FUNDING_SAME_WALLET_MIN, LAUNCH_WINDOW_S } from "@/lib/rules";
import s from "./home.module.css";

export default function GokuPanel() {
  const { examples } = useExamples();
  const e = examples?.examples[0];
  const fm = e?.result.first_minute;
  const { funding } = useFunding(e?.token ?? "");
  const sameWallet = funding && funding.top_funder && funding.top_funder_buyers >= FUNDING_SAME_WALLET_MIN ? funding.top_funder_buyers : null;
  if (!e || !fm || fm.status !== "ok") {
    return (
      <section className={`panel ${s.goku}`} aria-busy="true" aria-label="Example">
        <div className={s.gokuTitleSkel} />
        <div className="chart-skel" />
      </section>
    );
  }
  const name = decodeEntities(e.name || e.symbol || "Example");
  const title = `${name}: ${intText(fm.buyers)} buyers in ${LAUNCH_WINDOW_S} seconds. ${intText(fm.pool_wallets)} were regulars.`;
  return (
    <section className={`panel ${s.goku}`} aria-labelledby="goku-h" id="lk-prev-sum">
      <h2 id="goku-h" className={s.gokuTitle}>
        <span data-name="">{name}</span>: <span className="num">{intText(fm.buyers)}</span> buyers in {LAUNCH_WINDOW_S} seconds.{" "}
        <span className="num">{intText(fm.pool_wallets)}</span> were regulars.
      </h2>
      {sameWallet !== null && (
        <p className={s.gokuLine}>
          <span className="num">{intText(sameWallet)}</span> of them got their first SOL from the same wallet.
        </p>
      )}
      <DotChart timeline={fm.timeline ?? []} label={title} height={220} />
      <div className={s.gokuFoot}>
        <DotLegend />
        <a className={s.gokuMore} href={tokenHref(e.token)}>
          See the full answer
        </a>
      </div>
    </section>
  );
}
