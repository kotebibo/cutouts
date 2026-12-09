"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import LaunchChart from "./LaunchChart";
import LookupBox from "@/components/lookup/LookupBox";
import LaunchBadge from "./LaunchBadge";
import { fact, factValue } from "@/lib/facts";
import { int, usdP } from "@/lib/format";
import { DISCLAIMER, SITE_DESCRIPTION } from "@/lib/dataset";
import { CHECK_HEADING } from "@/lib/copy";
import { BADGE_LABEL, POOLS_CSV, POOLS_DICT, type LaunchDoc } from "@/lib/launch";
import { BADGE_MEDIAN_BUY_MAX_USD, LAUNCH_WINDOW_S, SELLABLE_LOW_USD } from "@/lib/rules";

const KEY = "tokenmap.intro";

/** The landing's headline and subline (owner, 9 Dec); the numbers are fact texts (lib/facts.json). */
export const HEADLINE = "The first-minute crowd is the same crowd.";
const SUBLINE = `One wallet bought ${fact("regular_top_median_buy")} in the first minute of ${fact("regular_top_launches")} launches. ${SITE_DESCRIPTION}`;
const LEDE = `Each dot on the map is one of ${fact("dataset_tokens")} Solana tokens, and tokens sit close together when the same wallets trade or hold them; wallets seen together across launches of the same core are its regulars.`;

type Load = { state: "loading" } | { state: "ready"; doc: LaunchDoc } | { state: "error"; message: string };

// The remembered open/closed state lives in localStorage. Read as an external store: the static HTML renders the open
// band, and the browser switches to the stored state right after hydration (no mismatch, no setState in an effect).
const onStorage = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};
const storedState = () => {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null; // storage blocked: stay open
  }
};
const noStoredState = () => null;

/**
 * Landing content above the map, in this order: the token check (a slot the lookup box fills), what the check and the
 * map are, the first-minute buy chart, and three cores to start from. Everything but the check collapses.
 */
export default function Intro() {
  const stored = useSyncExternalStore(onStorage, storedState, noStoredState);
  const [choice, setChoice] = useState<boolean | null>(null); // this visit's toggle, ahead of the stored state
  const open = choice ?? stored !== "closed";
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [attempt, setAttempt] = useState(0);
  // the first example's summary sits under the chart (free space in that column), filled by the check's LookupBox
  const [previewSlot, setPreviewSlot] = useState<HTMLDivElement | null>(null);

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

  const toggle = () => {
    const next = !open;
    setChoice(next);
    try {
      window.localStorage.setItem(KEY, next ? "open" : "closed");
    } catch {
      /* not remembered */
    }
  };

  // open band: the full check (input, three example tokens, result card); closed band: one line linking to it
  const lookup = (
    <section id="lookup-slot" className="lookup-slot" aria-labelledby="lookup-h">
      <h2 id="lookup-h" className="lookup-h">
        {CHECK_HEADING}
      </h2>
      <LookupBox compact previewSlot={previewSlot} />
    </section>
  );
  const lookupClosed = (
    <section id="lookup-slot" className="lookup-slot" aria-labelledby="lookup-h">
      <h2 id="lookup-h" className="lookup-h">
        {CHECK_HEADING}
      </h2>
      <a href="/lookup/" className="lookup-link">
        Open the token check
      </a>
    </section>
  );

  if (!open) {
    return (
      <section className="intro intro-closed" aria-label="Token check and introduction">
        <h1 className="sr-only">{HEADLINE}</h1>
        {lookupClosed}
        <button className="intro-toggle" onClick={toggle} aria-expanded={false}>
          Show intro
        </button>
      </section>
    );
  }

  const doc = load.state === "ready" ? load.doc : null;
  const pick = doc?.start_confirmed_core ?? null;
  const ref = doc?.reference_core ?? null;
  const borrowed = fact("borrowed_core");
  const borrowedId = factValue("borrowed_core");
  const dl = doc?.downloads;

  return (
    <section className="intro" aria-label="Token check and introduction">
      {/* the headline, the check, the text, the chart and the start links are grid areas of .intro: a check result widens
          the check */}
      <div className="intro-head">
        <h1 className="intro-headline">{HEADLINE}</h1>
        <p className="intro-subline">{SUBLINE}</p>
      </div>
      {lookup}
      <div id="intro-body" className="intro-body">
        <p className="intro-lede">{LEDE}</p>
        <p className="intro-note">{DISCLAIMER}</p>
        <p className="intro-more">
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
          <button className="intro-toggle" onClick={toggle} aria-expanded={true}>
            Hide intro
          </button>
        </p>
      </div>
      <div className="intro-chart">
        <h2 className="intro-h">First-minute buy sizes</h2>
        <p className="intro-sub">
          Buys in the first {LAUNCH_WINDOW_S} seconds of tokens read from the chain, as a share of each group&apos;s buys (log scale).
          The line marks ${BADGE_MEDIAN_BUY_MAX_USD}, the badge&apos;s cut-off for a core&apos;s median buy.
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
        <div ref={setPreviewSlot} className="intro-preview" />
      </div>
      <div className="intro-start">
        <h2 className="intro-h">Start here on the map</h2>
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
                  <a href={`#c=${pick.id}`}>Core {pick.id}</a> <LaunchBadge badge="confirmed" />
                  <span className="start-sub">
                    {typeof pick.pool_wallets === "number" ? (
                      <>
                        <span data-fig="pool_wallets" data-core={pick.id}>
                          {int(pick.pool_wallets)}
                        </span>{" "}
                        regulars
                        {typeof pick.pool_wallets_seen_at_launch === "number" && (
                          <>
                            ,{" "}
                            <span data-fig="pool_wallets_seen_at_launch" data-core={pick.id}>
                              {int(pick.pool_wallets_seen_at_launch)}
                            </span>{" "}
                            of them seen buying at launch
                          </>
                        )}
                        ; median first-minute buy{" "}
                        <span data-fig="median_buy_usd" data-core={pick.id}>
                          {usdP(pick.median_buy_usd)}
                        </span>
                        .
                      </>
                    ) : (
                      <>
                        Wallets that repeatedly buy at launch; median first-minute buy{" "}
                        <span data-fig="median_buy_usd" data-core={pick.id}>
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
                <a href={`#c=${borrowedId}`}>Core {borrowed}</a> <span className="start-tag">borrowed names, reported vs sellable</span>
                <span className="start-sub">
                  Median reported reserve {fact("core12_reported_reserve")} against a median {fact("core12_sellable")} on the SOL, USDC
                  or USDT side; {fact("core12_sellable_under_100")} of its tokens have under ${SELLABLE_LOW_USD} there.{" "}
                  {fact("borrowed_core_count")} of its tokens use the name or symbol of an established coin, at a different
                  address.
                </span>
              </li>
              {ref && (
                <li>
                  <a href={`#c=${ref.id}`}>Core {ref.id}</a> <span className="start-tag">the general crowd, for contrast</span>
                  <span className="start-sub">
                    <span data-fig="tokens" data-core={ref.id}>
                      {int(ref.tokens)}
                    </span>{" "}
                    tokens; median first-minute buy{" "}
                    <span data-fig="median_buy_usd" data-core={ref.id}>
                      {usdP(ref.median_buy_usd)}
                    </span>
                    {ref.launch_badge && ref.launch_badge !== "confirmed" ? `; ${ref.launch_badge}` : ""}.
                  </span>
                </li>
              )}
            </>
          )}
        </ol>
      </div>
    </section>
  );
}
