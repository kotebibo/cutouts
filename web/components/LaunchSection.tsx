"use client";

import Icon from "@/components/Icon";
import type { Dataset, GroupRow } from "@/lib/data";
import { fixedPy, int, pct, usdP } from "@/lib/format";
import { groupName } from "@/lib/groups";
import { BADGE_LABEL, badgeOf, badgeTests, launchOf, linkingWallets, POOLS_CSV, POOLS_DICT, referenceCore } from "@/lib/launch";
import {
  BADGE_MEDIAN_BUY_MAX_USD,
  BADGE_RECURRING_MIN_PCT,
  LAUNCH_MAX_TXS,
  LAUNCH_WINDOW_S,
  POOL_LAUNCH_MIN_WALLETS,
  POOL_MIN_TOKENS,
  RECUR_MIN_TOKENS,
  SUB_CENT_USD,
} from "@/lib/rules";
import LaunchBadge from "./LaunchBadge";

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

function Rule({ ok, text }: { ok: boolean | null; text: string }) {
  if (ok === null) return <span className="lt-rule">no number · rule: {text}</span>;
  return (
    <span className={`lt-rule ${ok ? "lt-ok" : "lt-no"}`}>
      <Icon name={ok ? "check" : "cross"} /> {ok ? "meets" : "misses"}: {text}
    </span>
  );
}

/** Links to the regulars' CSV (wallet_pools.csv) and its column guide, when build-data copied them into the site data. */
export function PoolDownloads({ ds }: { ds: Dataset }) {
  const dl = ds.manifest.downloads ?? {};
  if (!dl.csv) return null;
  return (
    <p className="pool-dl small">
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
    </p>
  );
}

/**
 * Launch findings of one core: badge, the two numbers behind it against the rule and the largest core, the core's
 * regulars (confirmed cores: its linking wallets, the "wallet pool" of the data files) or linking wallets (other cores),
 * and the rest. Wording states what was observed. Every launch figure carries data-fig (its launch_cores column) and
 * data-core, so `npm run verify` can compare it with the core's row in research/launchmap.md.
 */
/** A median of whole counts, with one decimal as the reports print it (8.0, 118.5). */
const med1 = (v: number | null) => (v === null ? "n/a" : fixedPy(v, 1));

export default function LaunchSection({ ds, g, onSelectCore }: { ds: Dataset; g: GroupRow; onSelectCore: (id: number) => void }) {
  const l = launchOf(g);
  const badge = badgeOf(g);
  if (!l || !badge) return null;
  const ref = referenceCore(ds);
  const refL = ref && ref.id !== g.id ? launchOf(ref) : null;
  const refBadge = ref && ref.id !== g.id ? badgeOf(ref) : null;
  const tests = badgeTests(l);
  const read = num(l.tokens_read) ?? 0;
  const skipped = num(l.skipped_over_2000);
  const recurText = `at least ${BADGE_RECURRING_MIN_PCT}%`;
  const buyText = `under $${BADGE_MEDIAN_BUY_MAX_USD}`;
  const p25 = num(l.p25_buy_usd);
  const p75 = num(l.p75_buy_usd);
  const buyers = num(l.first_minute_buyers);
  const recurring = num(l.buyers_recurring);
  const linking = linkingWallets(l);
  const poolN = badge === "confirmed" ? (num(l.pool_wallets) ?? linking) : null;
  const seen = num(l.pool_wallets_seen_at_launch);
  const launches = num(l.pool_launches_seen);
  const subCent = num(l.share_sub_cent_buys);
  const refLink = ref ? (
    <button className="link" onClick={() => onSelectCore(ref.id)}>
      {groupName(ref, "core")}
    </button>
  ) : null;

  return (
    <div className="launch-block">
      <div className="sub-title">Launch: first {LAUNCH_WINDOW_S} seconds</div>
      <div className="lb-line">
        <span data-fig="launch_badge" data-core={g.id}>
          <LaunchBadge badge={badge} />
        </span>
        {badge === "not checked" && (
          <span className="dim small">
            {skipped ? (
              <>
                No token could be read: each of the{" "}
                <span data-fig="skipped_over_2000" data-core={g.id}>
                  {int(skipped)}
                </span>{" "}
                tried has more than {int(LAUNCH_MAX_TXS)} transactions.
              </>
            ) : (
              "No token of this group has been read from the chain yet."
            )}
          </span>
        )}
      </div>
      {badge !== "not checked" && (
        <div className="lt">
          <div className="lt-test">
            <div className="lt-label">First-minute buyers seen on {RECUR_MIN_TOKENS}+ read tokens of the group</div>
            <div className="lt-val">
              <b data-fig="share_buyers_recurring" data-core={g.id}>
                {pct(num(l.share_buyers_recurring))}
              </b>{" "}
              <Rule ok={tests.recur} text={recurText} />
            </div>
            {refL && (
              <div className="lt-ref">
                {refLink}{" "}
                <b data-fig="share_buyers_recurring" data-core={ref?.id}>
                  {pct(num(refL.share_buyers_recurring))}
                </b>
              </div>
            )}
          </div>
          <div className="lt-test">
            <div className="lt-label">Median first-minute buy</div>
            <div className="lt-val">
              <b data-fig="median_buy_usd" data-core={g.id}>
                {usdP(num(l.median_buy_usd))}
              </b>{" "}
              <Rule ok={tests.buy} text={buyText} />
            </div>
            {refL && (
              <div className="lt-ref">
                {refLink}{" "}
                <b data-fig="median_buy_usd" data-core={ref?.id}>
                  {usdP(num(refL.median_buy_usd))}
                </b>
              </div>
            )}
          </div>
          {refBadge && (
            <div className="dim small">
              For comparison, {refLink} (the largest group): {BADGE_LABEL[refBadge]}.
            </div>
          )}
        </div>
      )}

      {poolN !== null && (
        <div className="pool">
          <div className="sub-title">The group&apos;s regulars</div>
          <div className="big-stats pool-stats">
            <div>
              <b data-fig="pool_wallets" data-core={g.id}>
                {int(poolN)}
              </b>
              <span>regulars</span>
            </div>
            {seen !== null && (
              <div>
                <b data-fig="pool_wallets_seen_at_launch" data-core={g.id}>
                  {int(seen)}
                </b>
                <span>seen buying at launch</span>
              </div>
            )}
            {launches !== null && (
              <div>
                <b data-fig="pool_launches_seen" data-core={g.id}>
                  {int(launches)}
                </b>
                <span>launches seen</span>
              </div>
            )}
          </div>
          <p className="small pool-text">
            The wallets tying this group together, its regulars: {int(poolN)} wallets on {POOL_MIN_TOKENS} or more of its
            tokens&apos; top-trader or top-holder lists, hubs and flagged addresses left out.
            {seen !== null && <> {int(seen)} of them were seen buying in the first minute of a token read from the chain.</>}
            {launches !== null && (
              <>
                {" "}
                {int(launches)} tokens read from the chain had {POOL_LAUNCH_MIN_WALLETS} or more of the group&apos;s regulars
                among their first-minute buyers.
              </>
            )}
          </p>
          <PoolDownloads ds={ds} />
        </div>
      )}

      <table className="kv launch-kv">
        <tbody>
          {badge !== "not checked" && (
            <>
              <tr>
                <th>median first-minute buyers per token</th>
                <td className="num" data-fig="median_first_minute_buyers" data-core={g.id}>
                  {med1(num(l.median_first_minute_buyers))}
                </td>
              </tr>
              <tr>
                <th>median first-minute buy</th>
                <td className="num">
                  <span data-fig="median_buy_usd" data-core={g.id}>
                    {usdP(num(l.median_buy_usd))}
                  </span>
                  {p25 !== null && p75 !== null && (
                    <div className="dim small">
                      middle half {usdP(p25)} to {usdP(p75)}
                    </div>
                  )}
                </td>
              </tr>
              <tr>
                <th>share of first-minute buys under ${BADGE_MEDIAN_BUY_MAX_USD}</th>
                <td className="num" data-fig="share_buys_under_1usd" data-core={g.id}>
                  {pct(num(l.share_buys_under_1usd))}
                </td>
              </tr>
              {"share_sub_cent_buys" in l && (
                <tr>
                  <th>sub-cent buys (under ${SUB_CENT_USD})</th>
                  <td className="num" data-fig="share_sub_cent_buys" data-core={g.id}>
                    {pct(subCent)}
                  </td>
                </tr>
              )}
              <tr>
                <th>first-minute buyers seen on {RECUR_MIN_TOKENS}+ read tokens of the group</th>
                <td className="num">
                  <span data-fig="share_buyers_recurring" data-core={g.id}>
                    {pct(num(l.share_buyers_recurring))}
                  </span>
                  {buyers !== null && recurring !== null && (
                    <div className="dim small">
                      <span data-fig="buyers_recurring" data-core={g.id}>
                        {int(recurring)}
                      </span>{" "}
                      of{" "}
                      <span data-fig="first_minute_buyers" data-core={g.id}>
                        {int(buyers)}
                      </span>{" "}
                      buyers
                    </div>
                  )}
                </td>
              </tr>
            </>
          )}
          {poolN === null && (
            <tr>
              <th>linking wallets</th>
              <td className="num">
                <span data-fig="linking_wallets" data-core={g.id}>
                  {linking === null ? "n/a" : int(linking)}
                </span>
                <div className="dim small">on {POOL_MIN_TOKENS}+ of the group&apos;s tokens</div>
              </td>
            </tr>
          )}
          <tr>
            <th>tokens read from the chain</th>
            <td className="num">
              <span data-fig="tokens_read" data-core={g.id}>
                {int(read)}
              </span>
              {skipped !== null && (
                <div className="dim small">
                  <span data-fig="skipped_over_2000" data-core={g.id}>
                    {int(skipped)}
                  </span>{" "}
                  skipped: over {int(LAUNCH_MAX_TXS)} transactions
                </div>
              )}
            </td>
          </tr>
        </tbody>
      </table>
      <p className="dim small launch-help">
        A first-minute buyer is a wallet (not the token&apos;s creator) with a buy in the first {LAUNCH_WINDOW_S} seconds after the
        token&apos;s first transaction. Linking wallets are the wallets on {POOL_MIN_TOKENS} or more of the group&apos;s tokens&apos;
        top-trader or top-holder lists, without hubs and flagged addresses; for a group with the badge they are its regulars.
        The badge needs both: at least {BADGE_RECURRING_MIN_PCT}% of first-minute buyers seen on {RECUR_MIN_TOKENS} or more read
        tokens, and a median first-minute buy under ${BADGE_MEDIAN_BUY_MAX_USD}. <a href="/methods/#pools">About regulars</a>
      </p>
    </div>
  );
}
