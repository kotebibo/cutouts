"use client";

import { useEffect, useState } from "react";
import LaunchChart from "./LaunchChart";
import LookupBox from "@/components/lookup/LookupBox";
import LaunchBadge from "./LaunchBadge";
import Helicorder from "@/components/observatory/Helicorder";
import { fact, factValue } from "@/lib/facts";
import { int, usdP } from "@/lib/format";
import { DISCLAIMER, SITE_DESCRIPTION } from "@/lib/dataset";
import { CHECK_HEADING, HEADLINE } from "@/lib/copy";
import { BADGE_LABEL, POOLS_CSV, POOLS_DICT, type LaunchDoc } from "@/lib/launch";
import { BADGE_MEDIAN_BUY_MAX_USD, LAUNCH_WINDOW_S, SELLABLE_LOW_USD } from "@/lib/rules";

/** The landing's subline (owner, 9 Dec); the numbers are fact texts (lib/facts.json). */
const SUBLINE_FIGURE = `One wallet bought ${fact("regular_top_median_buy")} in the first minute of ${fact("regular_top_launches")} launches.`;
const LEDE = `Each dot is one of ${fact("dataset_tokens")} Solana tokens, and tokens sit close together when the same wallets trade or hold them; wallets seen together across launches of the same core are its regulars.`;

type Load = { state: "loading" } | { state: "ready"; doc: LaunchDoc } | { state: "error"; message: string };

/**
 * The landing above the atlas, in reading order: the headline with the check under it and the helicorder sheet beside it
 * (first viewport); the check's answer, full width (the first example's summary until a token is checked); three records
 * to start from and the first-minute buy-size chart; then the atlas heading (the map itself follows, app/page.tsx).
 */
export default function Intro() {
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [attempt, setAttempt] = useState(0);
  // the first example's summary and the check's answers open in the band under the hero (LookupBox portals)
  const [previewSlot, setPreviewSlot] = useState<HTMLDivElement | null>(null);
  const [resultSlot, setResultSlot] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("data/launch.json", { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status === 404 ? "not built yet" : `HTTP ${r.status}`))))
      .then((doc: LaunchDoc) => !cancelled && setLoad({ state: "ready", doc }))
      .catch((e: Error) => !cancelled && setLoad({ state: "error", message: e.message }));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const doc = load.state === "ready" ? load.doc : null;
  const pick = doc?.start_confirmed_core ?? null;
  const ref = doc?.reference_core ?? null;
  const borrowed = fact("borrowed_core");
  const borrowedId = factValue("borrowed_core");
  const dl = doc?.downloads;

  return (
    <>
      <section className="hero" aria-labelledby="hero-h">
        <div className="hero-copy">
          <p className="hero-kicker">
            <span className="hero-kicker-dot" aria-hidden="true" />
            Solana launches · the first {LAUNCH_WINDOW_S} seconds, read from the chain
          </p>
          <h1 id="hero-h" className="hero-headline">
            {HEADLINE}
          </h1>
          <p className="hero-subline">
            <span className="hero-figure">{SUBLINE_FIGURE}</span> {SITE_DESCRIPTION}
          </p>
          <section id="lookup-slot" className="check" aria-labelledby="lookup-h">
            <h2 id="lookup-h" className="check-h">
              {CHECK_HEADING}
            </h2>
            <LookupBox compact previewSlot={previewSlot} resultSlot={resultSlot} />
          </section>
          <p className="hero-note">{DISCLAIMER}</p>
        </div>
        <div className="hero-sheet">
          <Helicorder />
        </div>
      </section>

      <div className="answer" aria-label="The check's answer">
        <div ref={setPreviewSlot} className="intro-preview" />
        <div ref={setResultSlot} className="answer-slot" />
      </div>

      <section className="records" aria-label="Where to start">
        <div className="records-start">
          <h2 className="record-h">Three records to start from</h2>
          <ol className="start-list">
            {load.state === "loading" ? (
              <>
                <li className="skel" aria-hidden="true" />
                <li className="skel" aria-hidden="true" />
                <li className="skel" aria-hidden="true" />
              </>
            ) : (
              <>
                {pick ? (
                  <li>
                    <div className="start-top">
                      <a href={`#c=${pick.id}`} className="start-core">
                        Core {pick.id}
                      </a>
                      <LaunchBadge badge="confirmed" />
                    </div>
                    <span className="start-sub">
                      {typeof pick.pool_wallets === "number" ? (
                        <>
                          <span className="num" data-fig="pool_wallets" data-core={pick.id}>
                            {int(pick.pool_wallets)}
                          </span>{" "}
                          regulars
                          {typeof pick.pool_wallets_seen_at_launch === "number" && (
                            <>
                              ,{" "}
                              <span className="num" data-fig="pool_wallets_seen_at_launch" data-core={pick.id}>
                                {int(pick.pool_wallets_seen_at_launch)}
                              </span>{" "}
                              of them seen buying at launch
                            </>
                          )}
                          ; median first-minute buy{" "}
                          <span className="num" data-fig="median_buy_usd" data-core={pick.id}>
                            {usdP(pick.median_buy_usd)}
                          </span>
                          .
                        </>
                      ) : (
                        <>
                          Wallets that repeatedly buy at launch; median first-minute buy{" "}
                          <span className="num" data-fig="median_buy_usd" data-core={pick.id}>
                            {usdP(pick.median_buy_usd)}
                          </span>
                          .
                        </>
                      )}
                    </span>
                  </li>
                ) : (
                  doc && <li className="dim">No core has the {BADGE_LABEL.confirmed} badge in this build.</li>
                )}
                <li>
                  <div className="start-top">
                    <a href={`#c=${borrowedId}`} className="start-core">
                      Core {borrowed}
                    </a>
                    <span className="start-tag">borrowed names, reported vs sellable</span>
                  </div>
                  <span className="start-sub">
                    Median reported reserve {fact("core12_reported_reserve")} against a median {fact("core12_sellable")} on the SOL,
                    USDC or USDT side; {fact("core12_sellable_under_100")} of its tokens have under ${SELLABLE_LOW_USD} there.{" "}
                    {fact("borrowed_core_count")} of its tokens use the name or symbol of an established coin, at a different
                    address.
                  </span>
                </li>
                {ref && (
                  <li>
                    <div className="start-top">
                      <a href={`#c=${ref.id}`} className="start-core start-core-ref">
                        Core {ref.id}
                      </a>
                      <span className="start-tag">the general crowd, for contrast</span>
                    </div>
                    <span className="start-sub">
                      <span className="num" data-fig="tokens" data-core={ref.id}>
                        {int(ref.tokens)}
                      </span>{" "}
                      tokens; median first-minute buy{" "}
                      <span className="num" data-fig="median_buy_usd" data-core={ref.id}>
                        {usdP(ref.median_buy_usd)}
                      </span>
                      {ref.launch_badge && ref.launch_badge !== "confirmed" ? `; ${ref.launch_badge}` : ""}.
                    </span>
                  </li>
                )}
              </>
            )}
          </ol>
          <p className="records-more">
            <a href="/core/">Every core&apos;s profile</a>
            <a href="/methods/">How the map is made</a>
            {dl?.csv && (
              <span>
                <a href={POOLS_CSV} download>
                  Download the regulars (CSV)
                </a>
                {dl.dictionary && (
                  <>
                    {" · "}
                    <a href={POOLS_DICT} target="_blank" rel="noopener noreferrer">
                      what the columns mean
                    </a>
                  </>
                )}
              </span>
            )}
          </p>
        </div>
        <div className="intro-chart">
          <h2 className="record-h">First-minute buy sizes</h2>
          <p className="intro-sub">
            Buys in the first {LAUNCH_WINDOW_S} seconds of tokens read from the chain, as a share of each group&apos;s buys (log
            scale). The line marks ${BADGE_MEDIAN_BUY_MAX_USD}, the badge&apos;s cut-off for a core&apos;s median buy.
          </p>
          {load.state === "loading" && <div className="chart-skel" aria-label="Loading the chart" />}
          {load.state === "error" && (
            <p className="dim small">
              Chart data could not be loaded ({load.message}).{" "}
              <button className="link inline" onClick={() => (setLoad({ state: "loading" }), setAttempt((a) => a + 1))}>
                Try again
              </button>
            </p>
          )}
          {doc && <LaunchChart doc={doc} />}
        </div>
      </section>

      <header id="atlas" className="atlas-head">
        <h2 className="atlas-title">The map</h2>
        <p className="atlas-lede">{LEDE}</p>
      </header>
    </>
  );
}
