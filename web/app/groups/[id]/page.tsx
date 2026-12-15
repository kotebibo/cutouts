import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import Icon from "@/components/Icon";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { BigNumber, ConfirmedPill, Fold } from "@/components/ui/ui";
import { mapCoreHref } from "@/lib/copy";
import { fixedPy, int, pct, statDisplay, usdP } from "@/lib/format";
import { groupHref, groupName, relatedCores } from "@/lib/groups";
import {
  BADGE_LABEL,
  badgeOf,
  badgeTests,
  familyOf,
  launchOf,
  linkingWallets,
  POOLS_CSV,
  POOLS_DICT,
  type LaunchBadge,
} from "@/lib/launch";
import {
  asGroupRow,
  fundingOf,
  loadCoreRows,
  loadLaunchFile,
  loadProfiles,
  pDay,
  pInt,
  pPct,
  pUsd,
  profileOf,
  referenceCoreId,
  type CoreProfile,
  type GroupFunding,
} from "@/lib/profiles";
import {
  BADGE_MEDIAN_BUY_MAX_USD,
  BADGE_RECURRING_MIN_PCT,
  CANDLE_CHECK_DATE_TEXT,
  FUNDING_FIRST_TXS,
  LAUNCH_MAX_TXS,
  LAUNCH_WINDOW_S,
  NAME_CHECK_TOP_COINS,
  POOL_LAUNCH_MIN_WALLETS,
  POOL_MIN_TOKENS,
  RECUR_MIN_TOKENS,
  SELLABLE_LOW_USD,
  SHUFFLE_PERCENTILE,
  SHUFFLES,
  SUB_CENT_USD,
  VOL_WINDOW_HOURS,
} from "@/lib/rules";
import s from "../groups.module.css";

// One page per stable core ("group" on screen). Figures come from public/data at build time: core_profiles.json (the
// profile rows of research/profiles.md, lib/profiles.ts formats) and cores.json (launch findings, family, related cores,
// reported reserve; lib/format.ts formats, as the map's panel printed them). Every launch figure carries data-fig (its
// launch_cores column) and data-core, as components/LaunchSection.tsx does, so `npm run verify` can compare it with the
// core's row in research/launchmap.md; the three liquidity figures carry the names DetailsPanel gave them.

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
/** data-fig / data-core for one figure of one core. */
const fig = (name: string, core: number) => ({ "data-fig": name, "data-core": String(core) });
/** A median of whole counts, with one decimal as the reports print it (8.0, 118.5). */
const med1 = (v: number | null) => (v === null ? "n/a" : fixedPy(v, 1));
const asBadge = (b: string): LaunchBadge => (b === "confirmed" || b === "not confirmed" ? b : "not checked");

export const dynamicParams = false;
export function generateStaticParams() {
  return loadProfiles().cores.map((c) => ({ id: String(c.core_id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const name = groupName(undefined, "core", Number(id));
  const p = profileOf(Number(id));
  return {
    title: name,
    description: p
      ? `${name}: ${pInt(p.tokens)} Solana tokens tied together by the same wallets. Its first minute, regulars, liquidity and family.`
      : name,
  };
}

/** The launch pattern as a pill: amber for the confirmed pattern, quiet otherwise. */
function BadgePill({ badge }: { badge: LaunchBadge }) {
  return badge === "confirmed" ? <ConfirmedPill /> : <span className="pill pill-quiet">{BADGE_LABEL[badge]}</span>;
}

/** One figure: a short label, the value, an optional note. */
function Fig({ label, value, f, note, full }: { label: string; value: string; f?: Record<string, string>; note?: ReactNode; full?: string }) {
  return (
    <div className={s.fig}>
      <dt>{label}</dt>
      <dd className={s.figValue} {...f} data-full={full} title={full}>
        {full ? <span aria-label={full}>{value}</span> : value}
      </dd>
      {note && <dd className={s.figNote}>{note}</dd>}
    </div>
  );
}

/** "Meets" / "misses" against the badge rule (not colour alone: an icon and the word). */
function RuleMark({ ok, rule }: { ok: boolean | null; rule: string }) {
  if (ok === null) return <span className={s.rule}>No number · needs {rule}</span>;
  return (
    <span className={`${s.rule} ${ok ? s.ruleOk : ""}`}>
      <Icon name={ok ? "check" : "cross"} /> {ok ? "Meets" : "Misses"}: {rule}
    </span>
  );
}

/** One of the two badge tests: this group's figure, the rule, the reference group's figure. */
function Test({ label, value, ok, rule, note, refLine }: { label: string; value: ReactNode; ok: boolean | null; rule: string; note?: ReactNode; refLine?: ReactNode }) {
  return (
    <div className={s.test}>
      <p className={s.testLabel}>{label}</p>
      <div className={s.testRow}>
        <span className={s.testValue}>{value}</span>
        <RuleMark ok={ok} rule={rule} />
      </div>
      {note && <p className={s.testNote}>{note}</p>}
      {refLine && <p className={s.testRef}>{refLine}</p>}
    </div>
  );
}

/** Who funded the regulars (public/data/funding.json; research/funding2.md): the regulars traced at random, how many
 *  wallets funded them and the three most common funders' share, then one plain line; the creator line only where a
 *  traced regular received SOL from a creator of the group's tokens. */
function Funding({ f }: { f: GroupFunding }) {
  return (
    <Fold title="Who funded the regulars" id="funding">
      <div className={s.foldStack}>
        <dl className={s.figs}>
          <Fig label="Regulars traced" value={int(f.traced)} note="picked at random" />
          <Fig
            label="Funded by"
            value={`${int(f.distinct_funders)} wallets`}
            note={f.with_funder < f.traced ? `${int(f.with_funder)} with a funder found` : undefined}
          />
          <Fig label="Top three funders" value={pct(f.top3_share)} note="share of the traced regulars they funded" />
        </dl>
        <p className={s.note}>
          {f.concentrated
            ? `${int(f.top_funder_regulars)} of the ${int(f.with_funder)} got their first SOL from the same wallet.`
            : `Funded by many wallets: ${int(f.distinct_funders)} different funders for ${int(f.with_funder)} regulars.`}
        </p>
        {f.creator_any > 0 && (
          <p className={s.note}>
            {int(f.creator_any)} of the {int(f.traced)} received SOL from a creator of this group&apos;s tokens in their first{" "}
            {FUNDING_FIRST_TXS}{" "}
            transactions{f.creator_first ? `; ${int(f.creator_first)} got their first SOL from one` : ""}.
          </p>
        )}
        <p className={s.note}>
          A regular&apos;s funder is the wallet that sent it its first SOL, found in its first {FUNDING_FIRST_TXS} transactions.{" "}
          <a href="/methods/#funding">How funders were traced</a>
        </p>
      </div>
    </Fold>
  );
}

export default async function GroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: raw } = await params;
  const id = Number(raw);
  const p: CoreProfile | undefined = profileOf(id);
  const row = loadCoreRows().get(id);
  if (!p || !row) notFound();

  const g = asGroupRow(row);
  const name = groupName(undefined, "core", id);
  const l = launchOf(g);
  const badge = badgeOf(g) ?? asBadge(p.launch_badge);
  const confirmed = badge === "confirmed";
  const read = num(l?.tokens_read) ?? 0;
  const skipped = num(l?.skipped_over_2000);
  const tests = badgeTests(l);
  const share = num(l?.share_buyers_recurring);
  const medBuy = num(l?.median_buy_usd);
  const buyers = num(l?.first_minute_buyers);
  const recurring = num(l?.buyers_recurring);
  const p25 = num(l?.p25_buy_usd);
  const p75 = num(l?.p75_buy_usd);
  const linking = linkingWallets(l);
  const poolN = confirmed ? (num(l?.pool_wallets) ?? linking) : null;
  const seen = num(l?.pool_wallets_seen_at_launch);
  const launches = num(l?.pool_launches_seen);

  // the group every launch is compared with (the largest group, group 1), not on its own page
  const refId = referenceCoreId();
  const refRow = refId !== null && refId !== id ? loadCoreRows().get(refId) : undefined;
  const refG = refRow ? asGroupRow(refRow) : null;
  const refL = refG ? launchOf(refG) : null;
  const refBadge = refG ? badgeOf(refG) : null;
  const refName = refId !== null ? groupName(undefined, "core", refId) : "";
  const refLink = refId !== null ? <a href={groupHref(refId)}>{refName}</a> : null;

  const reserve = num(row.median_reserve_usd);
  const reserveShown = reserve === null ? null : statDisplay("median_reserve_usd", reserve);
  const reserveSub = reserveShown?.full !== undefined && /[₀-₉]/.test(reserveShown.text);

  const funding = confirmed ? fundingOf(id) : undefined;
  const fam = familyOf(g);
  const famOthers = fam ? fam.members.filter((m) => m !== id) : [];
  const related = relatedCores(g);
  const relBaseline = [...loadCoreRows().values()].some((r) => relatedCores(asGroupRow(r)).some((x) => x.shuffledMean !== null));
  const relHasMean = related.some((r) => r.shuffledMean !== null);
  const downloads = loadLaunchFile().downloads ?? {};

  const created =
    p.created_first === p.created_last ? `on ${pDay(p.created_first)}` : `${pDay(p.created_first)} to ${pDay(p.created_last)}`;

  return (
    <div className="page">
      <SiteHeader current="groups" />
      <main className={`wrap ${s.main}`}>
        <div className={s.band}>
        <header className={s.head}>
          <a className={s.back} href="/groups/">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
              <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
            All groups
          </a>
          <div className={s.titleRow}>
            <h1 className={s.title}>{name}</h1>
            {confirmed && (
              <span {...fig("launch_badge", id)}>
                <ConfirmedPill />
              </span>
            )}
          </div>
          <p className={s.sentence}>
            Tokens created {created}, tied together by the same wallets.
          </p>
        </header>

        <div className={s.numbers}>
          <BigNumber value={int(row.tokens)} label="Tokens" fig={fig("tokens", id)} />
          {poolN !== null ? (
            <BigNumber value={int(poolN)} label="Regulars" fig={fig("pool_wallets", id)} />
          ) : share !== null ? (
            <BigNumber value={pct(share)} label="Recurring first-minute buyers" fig={fig("share_buyers_recurring", id)} />
          ) : read > 0 && buyers !== null ? (
            <BigNumber value={int(buyers)} label="First-minute buyers" fig={fig("first_minute_buyers", id)} />
          ) : (
            <BigNumber value={linking === null ? "n/a" : int(linking)} label="Linking wallets" fig={fig("linking_wallets", id)} />
          )}
          {medBuy !== null ? (
            <BigNumber value={usdP(medBuy)} label="Median first-minute buy" fig={fig("median_buy_usd", id)} />
          ) : read > 0 && share === null && buyers !== null && linking !== null ? (
            <BigNumber value={int(linking)} label="Linking wallets" fig={fig("linking_wallets", id)} />
          ) : null}
        </div>

        <p className={s.actions}>
          <a className="btn btn-amber" href={mapCoreHref(id)}>
            Open on the map
          </a>
        </p>

        </div>

        <div className={s.folds}>
          <Fold title="First minute" id="first-minute">
            <div className={s.foldStack}>
              <p className={s.badgeLine}>
                <span>Launch pattern</span>
                <span {...fig("launch_badge", id)}>
                  <BadgePill badge={badge} />
                </span>
              </p>
              {badge === "not checked" ? (
                <p className={s.note}>
                  {skipped ? (
                    <>
                      No token of this group could be read from the chain, so it has no first-minute figures: each of the{" "}
                      <span {...fig("skipped_over_2000", id)}>{int(skipped)}</span> tried has more than {int(LAUNCH_MAX_TXS)}{" "}
                      transactions, the most a launch read takes.
                    </>
                  ) : (
                    "No token of this group has been read from the chain yet, so it has no first-minute figures."
                  )}
                </p>
              ) : (
                <>
                  <div className={s.tests}>
                    <Test
                      label="Recurring first-minute buyers"
                      value={<span {...fig("share_buyers_recurring", id)}>{pct(share)}</span>}
                      ok={tests.recur}
                      rule={`at least ${BADGE_RECURRING_MIN_PCT}%`}
                      note={
                        buyers !== null && recurring !== null ? (
                          <>
                            <span {...fig("buyers_recurring", id)}>{int(recurring)}</span> of{" "}
                            <span {...fig("first_minute_buyers", id)}>{int(buyers)}</span> first-minute buyers were seen on{" "}
                            {RECUR_MIN_TOKENS} or more of its read tokens.
                          </>
                        ) : undefined
                      }
                      refLine={
                        refL && (
                          <>
                            {refLink}: <b {...fig("share_buyers_recurring", refId as number)}>{pct(num(refL.share_buyers_recurring))}</b>
                          </>
                        )
                      }
                    />
                    <Test
                      label="Median first-minute buy"
                      value={<span {...fig("median_buy_usd", id)}>{usdP(medBuy)}</span>}
                      ok={tests.buy}
                      rule={`under $${BADGE_MEDIAN_BUY_MAX_USD}`}
                      note={
                        p25 !== null && p75 !== null ? (
                          <>
                            Middle half {usdP(p25)} to {usdP(p75)}.
                          </>
                        ) : undefined
                      }
                      refLine={
                        refL && (
                          <>
                            {refLink}: <b {...fig("median_buy_usd", refId as number)}>{usdP(num(refL.median_buy_usd))}</b>
                          </>
                        )
                      }
                    />
                  </div>
                  <p className={s.note}>
                    The pattern needs both tests.{" "}
                    {refId === id ? (
                      <>This is the largest group; every other group is compared with it.</>
                    ) : refLink && refBadge ? (
                      <>
                        {refLink}, the largest group, is shown for comparison; its launch pattern is {refBadge}.
                      </>
                    ) : null}
                  </p>
                </>
              )}
              <dl className={s.figs}>
                {badge !== "not checked" && (
                  <>
                    <Fig
                      label="Median first-minute buyers"
                      value={med1(num(l?.median_first_minute_buyers))}
                      f={fig("median_first_minute_buyers", id)}
                      note="per token read"
                    />
                    <Fig label={`Buys under $${BADGE_MEDIAN_BUY_MAX_USD}`} value={pct(num(l?.share_buys_under_1usd))} f={fig("share_buys_under_1usd", id)} />
                    {l && "share_sub_cent_buys" in l && (
                      <Fig label={`Buys under $${SUB_CENT_USD}`} value={pct(num(l.share_sub_cent_buys))} f={fig("share_sub_cent_buys", id)} />
                    )}
                  </>
                )}
                <Fig
                  label="Tokens read from chain"
                  value={int(read)}
                  f={fig("tokens_read", id)}
                  note={
                    skipped !== null ? (
                      <>
                        <span {...fig("skipped_over_2000", id)}>{int(skipped)}</span> skipped: over {int(LAUNCH_MAX_TXS)} transactions
                      </>
                    ) : undefined
                  }
                />
              </dl>
              <p className={s.note}>
                A first-minute buyer is a wallet, other than the token&apos;s creator, with a buy in the first {LAUNCH_WINDOW_S} seconds
                after the token&apos;s first transaction. Tokens are read from the Solana chain at random among those with{" "}
                {int(LAUNCH_MAX_TXS)} or fewer transactions. <a href="/methods/#badge">How the pattern is tested</a>
              </p>
            </div>
          </Fold>

          {poolN !== null ? (
            <Fold title="Regulars" id="regulars">
              <div className={s.foldStack}>
                <dl className={s.figs}>
                  <Fig label="Regulars" value={int(poolN)} f={fig("pool_wallets", id)} />
                  {seen !== null && (
                    <Fig
                      label="Seen at a launch"
                      value={int(seen)}
                      f={fig("pool_wallets_seen_at_launch", id)}
                      note="among the first-minute buyers of a token read from the chain"
                    />
                  )}
                  {launches !== null && (
                    <Fig
                      label={`Launches with ${POOL_LAUNCH_MIN_WALLETS}+ regulars`}
                      value={int(launches)}
                      f={fig("pool_launches_seen", id)}
                      note="tokens read from the chain"
                    />
                  )}
                </dl>
                <p className={s.note}>
                  Its regulars are the wallets on {POOL_MIN_TOKENS} or more of its tokens&apos; top-trader or top-holder lists, hub
                  wallets and flagged addresses left out. <a href="/methods/#pools">About regulars</a>
                </p>
                {downloads.csv && (
                  <p className={s.links}>
                    <a href={POOLS_CSV} download>
                      <Icon name="download" /> Download the regulars (CSV)
                    </a>
                    {downloads.dictionary && (
                      <a href={POOLS_DICT} target="_blank" rel="noopener noreferrer">
                        What the columns mean
                      </a>
                    )}
                  </p>
                )}
              </div>
            </Fold>
          ) : (
            <Fold title="Linking wallets" id="linking-wallets">
              <div className={s.foldStack}>
                <dl className={s.figs}>
                  <Fig label="Linking wallets" value={linking === null ? "n/a" : int(linking)} f={fig("linking_wallets", id)} />
                </dl>
                <p className={s.note}>
                  Wallets on {POOL_MIN_TOKENS} or more of its tokens&apos; top-trader or top-holder lists, hub wallets and flagged
                  addresses left out. In a group with the confirmed pattern, these wallets are its regulars.{" "}
                  <a href="/methods/#pools">About regulars</a>
                </p>
              </div>
            </Fold>
          )}

          {funding && <Funding f={funding} />}

          <Fold title="Its tokens" id="tokens">
            <dl className={s.figs}>
              <Fig
                label={`Stale ${VOL_WINDOW_HOURS}-hour volume`}
                value={pPct(p.share_stale_vol24)}
                note={
                  <>
                    Saved {VOL_WINDOW_HOURS}-hour volume above zero, but no trading in the {CANDLE_CHECK_DATE_TEXT} daily candle
                    {p.tokens_with_candles !== p.tokens ? <>; of {pInt(p.tokens_with_candles)} tokens with candles</> : null}
                  </>
                }
              />
              <Fig
                label="Borrowed name"
                value={pPct(p.share_borrowed_name)}
                note={<>Name or symbol of one of the top {int(NAME_CHECK_TOP_COINS)} coins, at another address</>}
              />
            </dl>
          </Fold>

          <Fold title="Liquidity" id="liquidity">
            <div className={s.foldStack}>
              <dl className={s.figs}>
                <Fig
                  label="Median reported reserve"
                  value={reserveShown ? reserveShown.text : "n/a"}
                  f={fig("median_reported_reserve", id)}
                  full={reserveSub ? reserveShown?.full : undefined}
                />
                <Fig label="Median sellable liquidity" value={pUsd(p.median_sellable_usd)} f={fig("median_sellable", id)} />
                <Fig
                  label={`Sellable under $${SELLABLE_LOW_USD}`}
                  value={pPct(p.share_sellable_under_100usd)}
                  f={fig("share_sellable_under_100", id)}
                />
              </dl>
              <p className={s.note}>
                The reported reserve counts both sides of a token&apos;s pools. A seller is paid from the SOL, USDC or USDT side,
                the sellable part, which is $0 when a token has none. <a href="/methods/#liquidity">About liquidity</a>
              </p>
            </div>
          </Fold>

          <Fold title="Family and related groups" id="family">
            <div className={s.foldStack}>
              {fam ? (
                <>
                  <p className={s.famLine}>
                    <b>Family {fam.id}</b>
                    <span>
                      {int(fam.cores)} groups · {int(fam.tokens)} tokens
                    </span>
                  </p>
                  {famOthers.length > 0 && (
                    <ul className={s.chips} aria-label={`Other groups in family ${fam.id}`}>
                      {famOthers.map((m) => (
                        <li key={m}>
                          <a className={s.chip} href={groupHref(m)}>
                            {groupName(undefined, "core", m)}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className={s.note}>
                    Groups tied by shared token names beyond chance or by shared first-minute buyers.{" "}
                    <a href="/methods/#families">How families are made</a>
                  </p>
                </>
              ) : (
                <p className={s.note}>
                  In no family: no name pair or first-minute buyer pair ties this group to another.{" "}
                  <a href="/methods/#families">How families are made</a>
                </p>
              )}

              <h2 className={s.subTitle}>Related groups</h2>
              {related.length === 0 ? (
                <p className={s.note}>
                  {relBaseline
                    ? `None: no other group shares more token names with it than the ${SHUFFLE_PERCENTILE}th percentile of ${SHUFFLES} shuffles.`
                    : "None."}
                </p>
              ) : (
                <div className={s.relBox}>
                  <table className={s.rel}>
                    <thead>
                      <tr>
                        <th scope="col">Group</th>
                        <th scope="col">Shared names</th>
                        {relHasMean && <th scope="col">Shuffled average</th>}
                        <th scope="col">Shared developers</th>
                      </tr>
                    </thead>
                    <tbody>
                      {related.map((r) => (
                        <tr key={r.id}>
                          <th scope="row">
                            <a href={groupHref(r.id)}>{groupName(undefined, "core", r.id)}</a>
                          </th>
                          <td>{int(r.sharedNames)}</td>
                          {relHasMean && <td>{r.shuffledMean !== null ? fixedPy(r.shuffledMean, 1) : "n/a"}</td>}
                          <td>{int(r.sharedDevs)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {relBaseline && related.length > 0 && (
                <p className={s.note}>
                  Pairs whose shared-name count is above the {SHUFFLE_PERCENTILE}th percentile of {SHUFFLES} shuffles of tokens
                  across groups (same group sizes); the shuffled average is the mean count over those shuffles.
                </p>
              )}
            </div>
          </Fold>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
