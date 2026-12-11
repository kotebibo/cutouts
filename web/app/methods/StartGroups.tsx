"use client";

// "Three groups to start from" on How it works (moved from the old landing, components/Intro.tsx): a confirmed group
// (launch.json start_confirmed_core), the group of borrowed names (facts) and the largest group for contrast (launch.json
// reference_core). Launch figures carry data-fig / data-core: the numbers audit compares each with that group's row in
// research/launchmap.md.
import { ConfirmedPill } from "@/components/ui/ui";
import { factValue } from "@/lib/facts";
import { int, usdP } from "@/lib/format";
import { groupHref } from "@/lib/groups";
import { BADGE_LABEL } from "@/lib/launch";
import { SELLABLE_LOW_USD } from "@/lib/rules";
import { useLaunchDoc } from "./launchDoc";
import { F } from "@/lib/Fact";
import s from "./methods.module.css";

export default function StartGroups() {
  const { load, retry } = useLaunchDoc();
  const doc = load.state === "ready" ? load.doc : null;
  const pick = doc?.start_confirmed_core ?? null;
  const ref = doc?.reference_core ?? null;
  const borrowedId = factValue("borrowed_core");

  if (load.state === "loading") {
    return (
      <ol className={s.records} aria-busy="true" aria-label="Loading the groups">
        <li className={s.recordSkel} aria-hidden="true" />
        <li className={s.recordSkel} aria-hidden="true" />
        <li className={s.recordSkel} aria-hidden="true" />
      </ol>
    );
  }

  return (
    <>
      <ol className={s.records}>
        {pick ? (
          <li className={s.record}>
            <div className={s.recordTop}>
              <a href={groupHref(pick.id)} className={s.recordName}>
                Group {pick.id}
              </a>
              <ConfirmedPill>{BADGE_LABEL.confirmed}</ConfirmedPill>
            </div>
            <p className={s.recordText}>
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
            </p>
          </li>
        ) : (
          doc && (
            <li className={s.record}>
              <p className={s.recordText}>No group has the {BADGE_LABEL.confirmed} badge in this build.</p>
            </li>
          )
        )}
        <li className={s.record}>
          <div className={s.recordTop}>
            <a href={groupHref(borrowedId)} className={s.recordName}>
              Group{" "}
              <F k="borrowed_core" />
            </a>
            <span className="pill pill-quiet">borrowed names, reported vs sellable</span>
          </div>
          <p className={s.recordText}>
            Median reported reserve <F k="core12_reported_reserve" /> against a median <F k="core12_sellable" /> on the SOL, USDC
            or USDT side; <F k="core12_sellable_under_100" /> of its tokens have under ${SELLABLE_LOW_USD} there.{" "}
            <F k="borrowed_core_count" /> of its tokens use the name or symbol of an established coin, at a different address.
          </p>
        </li>
        {ref && (
          <li className={s.record}>
            <div className={s.recordTop}>
              <a href={groupHref(ref.id)} className={s.recordName}>
                Group {ref.id}
              </a>
              <span className="pill pill-quiet">the general crowd, for contrast</span>
            </div>
            <p className={s.recordText}>
              <span className="num" data-fig="tokens" data-core={ref.id}>
                {int(ref.tokens)}
              </span>{" "}
              tokens; median first-minute buy{" "}
              <span className="num" data-fig="median_buy_usd" data-core={ref.id}>
                {usdP(ref.median_buy_usd)}
              </span>
              {ref.launch_badge && ref.launch_badge !== "confirmed" ? `; ${ref.launch_badge}` : ""}.
            </p>
          </li>
        )}
      </ol>
      {load.state === "error" && (
        <p className={s.loadNote}>
          The launch figures could not be loaded ({load.message}).{" "}
          <button type="button" className="btn btn-quiet" onClick={retry}>
            Try again
          </button>
        </p>
      )}
      <p className={s.more}>
        <a href="/groups/">Browse every group</a>
      </p>
    </>
  );
}
