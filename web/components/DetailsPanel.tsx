"use client";

import Icon from "@/components/Icon";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Dataset, GroupRow } from "@/lib/data";
import { ageDaysAtPull, type ViewCounts } from "@/lib/age";
import { STAT_TWINS, fixedPy, humanize, int, pct, statDisplay, statSpec, usd, utc } from "@/lib/format";
import { fact, factValue } from "@/lib/facts";
import {
  CONFIDENCE_HELP,
  borrowedCount,
  confidenceOf,
  confidenceShares,
  groupDesc,
  groupName,
  hiddenStat,
  mergedInto,
  absorbedIds,
  relatedCores,
  relatedHasBaseline,
  shareActive7d,
  subFromFormerCore,
} from "@/lib/groups";
import { activityText, borrowedCoinId, borrowedText, liquidity } from "@/lib/tokens";
import ConfidenceBadge from "./ConfidenceBadge";
import LaunchSection from "./LaunchSection";
import FamilySection from "./FamilySection";
import {
  HUB_CUTOFF_HIGH,
  HUB_CUTOFF_LOW,
  PULL_DATE_TEXT,
  RECENT_DAYS,
  SELLABLE_LOW_USD,
  SHUFFLE_PERCENTILE,
  SHUFFLES,
} from "@/lib/rules";

type Props = {
  ds: Dataset;
  v: number;
  token: number | null;
  core: number | null;
  sub: number | null;
  /** age filter: 1 = in the 30-day view; null = all ages */
  ageKeep: Uint8Array | null;
  view: ViewCounts;
  onShowAllAges: () => void;
  onSelectCore: (id: number | null) => void;
  onSelectSub: (id: number | null) => void;
  onSelectToken: (i: number) => void;
  /** highlighted family (null = none) */
  family: number | null;
  onSelectFamily: (id: number | null) => void;
  onClose: () => void;
};

const RELATED_NOTE = `Pairs whose shared-name count is above the ${SHUFFLE_PERCENTILE}th percentile of ${SHUFFLES} shuffles of token-to-core assignments (same core sizes).`;
const PULL_SHORT = PULL_DATE_TEXT.replace(/ \d{4}$/, "");

// shown elsewhere in the section (title, confidence line, parent link) or internal
const GROUP_SKIP = new Set([
  "id", "core_id", "sub_core_id", "parent_core_id", "label", "points", "cx", "cy", "x0", "y0", "x1", "y1", "centre_x", "centre_y",
  "tokens", "confidence", "confidence_share_c250", "confidence_share_c1000", "merged_into",
  "related", "related_cores", "share_active_7d_1usd", "borrowed_name_count", "borrowed_name_count_calc",
  "absorbed_core_ids", "former_core_id", "launch", "family",
]);

/**
 * Core stats that research/launchmap.md states per core ("Reported and sellable liquidity"), marked with data-fig so
 * `npm run verify` compares the panel with the report's row.
 */
const REPORT_FIG: Record<string, string> = {
  median_reserve_usd: "median_reported_reserve",
  median_sellable_usd_calc: "median_sellable",
  share_sellable_lt_100usd_calc: "share_sellable_under_100",
};

/** One stat row: the label from lib/format (raw name for a column it does not know) and the value typed by column. */
function StatRow({ k, v, core }: { k: string; v: unknown; core?: number }) {
  const d = statDisplay(k, v);
  const sub = d.full !== undefined && /[₀-₉]/.test(d.text);
  const fig = core !== undefined ? REPORT_FIG[k] : undefined;
  return (
    <tr>
      <th>{humanize(k)}</th>
      <td className="sv" title={d.full} data-fig={fig} data-core={fig ? core : undefined} data-full={fig && sub ? d.full : undefined}>
        <span aria-label={sub ? d.full : undefined}>{d.text}</span>
      </td>
    </tr>
  );
}

/** The same stat stored under a second name with the same value (left out; numbers equal up to float rounding). */
const isTwin = (g: GroupRow, k: string, v: unknown) => {
  const t = STAT_TWINS[k.replace(/_calc$/, "")];
  if (t === undefined || !(t in g)) return false;
  const w = g[t];
  if (typeof v === "number" && typeof w === "number") return Math.abs(v - w) <= 1e-9 * Math.max(Math.abs(v), Math.abs(w), 1e-12);
  return w === v;
};

/**
 * Core 12's reported against sellable liquidity and its borrowed names, from lib/facts.json (the analysis report's
 * numbers). Shown in the panel of the borrowed-names core.
 */
function BorrowedCoreLiquidity() {
  return (
    <div className="liq-story">
      <div className="sub-title">Reported and sellable liquidity</div>
      <div className="big-stats liq-stats">
        <div>
          <b>{fact("core12_reported_reserve")}</b>
          <span>median reported reserve</span>
        </div>
        <div>
          <b>{fact("core12_sellable")}</b>
          <span>median on the SOL, USDC or USDT side</span>
        </div>
        <div>
          <b>{fact("core12_sellable_under_100")}</b>
          <span>of its tokens under ${SELLABLE_LOW_USD} on that side</span>
        </div>
      </div>
      <p className="small liq-text">
        The reported reserve counts both sides of a token&apos;s pools; a seller of the token is paid out of the SOL, USDC or
        USDT side. {fact("borrowed_core_count")} of this core&apos;s tokens use the name or symbol of an established coin
        listed on CoinGecko, at a different address. <a href="/methods/#liquidity">About reported and sellable liquidity</a>
      </p>
    </div>
  );
}

/** Day-like column as YYYY-MM-DD (timestamps) or as given (strings); null when the column is absent. */
function dayText(ds: Dataset, col: string, i: number): string | null {
  const m = ds.meta.get(col);
  if (!m) return null;
  const v = ds.value(col, i);
  if (v === null) return "n/a";
  if (m.kind === "time" && typeof v === "number") return new Date(v * 1000).toISOString().slice(0, 10);
  return String(v);
}

function LiquidityCell({ ds, i }: { ds: Dataset; i: number }) {
  const l = liquidity(ds, i);
  return (
    <>
      {usd(l.value)} {l.reported && <span className="dim small">(reported, {PULL_SHORT})</span>}
      {l.flag && (
        <div className="flag small">
          <Icon name="flag" /> {l.flag}
        </div>
      )}
    </>
  );
}

export default function DetailsPanel(p: Props) {
  const { ds, token } = p;
  const ref = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const selection = `${p.token}|${p.core}|${p.sub}`;
  // A selection made from the page's controls (core list, legend, search, start links, card links) moves focus into the
  // panel, so keyboard users land on what they opened instead of tabbing past the whole core list; map clicks leave
  // focus alone. Closing the panel returns focus to the control that opened it.
  useEffect(() => {
    const el = ref.current;
    const active = document.activeElement;
    if (!el || !(active instanceof HTMLElement) || el.contains(active) || !active.closest(".sidebar, .intro")) return;
    if (active.closest(".search")) return; // a search pick keeps focus in the search box, ready for the next query
    opener.current = active;
    el.focus({ preventScroll: true });
  }, [selection]);
  useEffect(
    () => () => {
      const o = opener.current;
      const a = document.activeElement;
      if (o?.isConnected && (!a || a === document.body)) o.focus({ preventScroll: true });
    },
    [],
  );
  const tokenCore = token !== null && ds.core ? ds.core[token] : 0;
  const tokenSub = token !== null && ds.sub ? ds.sub[token] : 0;
  const coreId = token !== null ? tokenCore : p.sub ? (ds.subById.get(p.sub)?.core_id ?? p.core) : p.core;
  const subId = token !== null ? tokenSub : p.sub;
  const core = coreId ? ds.coreById.get(coreId) : undefined;
  const sub = subId ? ds.subById.get(subId) : undefined;

  return (
    <aside className="details" ref={ref} tabIndex={-1} aria-label="Selection details">
      <button className="close" onClick={p.onClose} title="Close (Esc)" aria-label="Close the details (Esc)">
        <Icon name="close" />
      </button>
      {token !== null && <TokenSection {...p} token={token} />}
      {sub && (
        <GroupSection
          ds={ds}
          kind="sub"
          g={sub}
          ids={ds.sub!}
          fileCols={ds.manifest.subcores?.columns_from_file ?? []}
          ageKeep={p.ageKeep}
          inView={p.view.sub.get(sub.id) ?? 0}
          view={p.view}
          onShowAllAges={p.onShowAllAges}
          selected={p.sub === sub.id}
          onToggle={() => p.onSelectSub(p.sub === sub.id ? null : sub.id)}
          onSelectToken={p.onSelectToken}
          onSelectCore={p.onSelectCore}
        />
      )}
      {core && (
        <GroupSection
          ds={ds}
          kind="core"
          g={core}
          ids={ds.core!}
          fileCols={ds.manifest.cores?.columns_from_file ?? []}
          ageKeep={p.ageKeep}
          inView={p.view.core.get(core.id) ?? 0}
          view={p.view}
          onShowAllAges={p.onShowAllAges}
          selected={p.core === core.id && !p.sub}
          onToggle={() => p.onSelectCore(p.core === core.id && !p.sub ? null : core.id)}
          onSelectToken={p.onSelectToken}
          onSelectSub={p.onSelectSub}
          onSelectCore={p.onSelectCore}
          family={p.family}
          onSelectFamily={p.onSelectFamily}
        />
      )}
      {token !== null && !core && <p className="dim">This token is in no stable core.</p>}
    </aside>
  );
}

function TokenSection({ ds, token: i, onSelectCore, onSelectSub }: Props & { token: number }) {
  const [copied, setCopied] = useState(false);
  const addr = ds.address(i);
  const pool = ds.str("pool_address", i);
  const sym = ds.str("symbol", i);
  const name = ds.name(i);
  const core = ds.core ? ds.core[i] : 0;
  const sub = ds.sub ? ds.sub[i] : 0;
  const gt = pool ? `https://www.geckoterminal.com/solana/pools/${pool}` : `https://www.geckoterminal.com/solana/tokens/${addr}`;
  const masked = ds.value("name_masked", i) === true;
  const borrowed = borrowedText(ds, i);
  const coinId = borrowedCoinId(ds, i);
  const liq = liquidity(ds, i);
  const extra: [string, string | null][] = [
    ["activity", activityText(ds, i)],
    ["first trade", dayText(ds, "first_trade_day", i)],
    ["last trade (any volume)", dayText(ds, "last_trade_day", i)],
    ["last day with $1+ volume", dayText(ds, "last_trade_day_1usd", i)],
    ["active days", ds.has("active_days") ? int(ds.num("active_days", i)) : null],
    ["volume, first 24h", ds.has("vol_first_24h_usd") ? usd(ds.num("vol_first_24h_usd", i)) : null],
    ["volume, lifetime", ds.has("vol_lifetime_usd") ? usd(ds.num("vol_lifetime_usd", i)) : null],
    ["volume, 7 days before pull", ds.has("vol_7d_before_pull_usd") ? usd(ds.num("vol_7d_before_pull_usd", i)) : null],
  ];

  return (
    <section>
      <h2>
        <span data-name="">{name || "…"}</span>{" "}
        {sym && sym !== name && !masked ? (
          <span className="dim" data-name="">
            ({sym})
          </span>
        ) : null}
      </h2>
      {masked && <p className="dim small">Name or symbol hidden: it contains a slur or explicit term. The address is unchanged.</p>}
      <div className="addr">
        <span className="mono">{addr || "loading…"}</span>
        {addr && (
          <button
            className="mini"
            onClick={() => {
              navigator.clipboard?.writeText(addr).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1200);
              });
            }}
          >
            {copied ? "copied" : "copy"}
          </button>
        )}
      </div>
      {addr && (
        <div className="links">
          <a href={gt} target="_blank" rel="noopener noreferrer">
            GeckoTerminal{pool ? " (pool)" : ""} <Icon name="external" />
          </a>
          <a href={`https://solscan.io/token/${addr}`} target="_blank" rel="noopener noreferrer">
            Solscan <Icon name="external" />
          </a>
        </div>
      )}
      {borrowed && (
        <p className="flag">
          <Icon name="flag" /> {borrowed}
          {coinId && (
            <>
              {" "}
              <a href={`https://www.coingecko.com/en/coins/${encodeURIComponent(coinId)}`} target="_blank" rel="noopener noreferrer">
                (CoinGecko <Icon name="external" />)
              </a>
            </>
          )}
        </p>
      )}
      <table className="kv">
        <tbody>
          <tr>
            <th>created</th>
            <td>
              {utc(ds.num("creation_time", i))}
              {ageDaysAtPull(ds, i) !== null && <span className="dim small"> ({Math.floor(ageDaysAtPull(ds, i)!)} days before the pull)</span>}
            </td>
          </tr>
          <tr>
            <th>DEX</th>
            <td>{(ds.value("dex", i) as string) ?? "n/a"}</td>
          </tr>
          <tr>
            <th>24h volume</th>
            <td>
              {usd(ds.num("vol24_usd", i))} <span className="dim small">(snapshot {PULL_SHORT})</span>
            </td>
          </tr>
          <tr>
            <th>{liq.label}</th>
            <td>
              <LiquidityCell ds={ds} i={i} />
            </td>
          </tr>
          {extra
            .filter(([, v]) => v !== null)
            .map(([k, v]) => (
              <tr key={k}>
                <th>{k}</th>
                <td>{v}</td>
              </tr>
            ))}
          <tr>
            <th>core</th>
            <td>
              {core ? (
                <button className="link" onClick={() => onSelectCore(core)}>
                  {groupName(undefined, "core", core)}
                </button>
              ) : (
                "none"
              )}
            </td>
          </tr>
          {ds.sub && (
            <tr>
              <th>sub-core</th>
              <td>
                {sub ? (
                  <button className="link" onClick={() => onSelectSub(sub)}>
                    {groupName(undefined, "sub", sub)}
                  </button>
                ) : (
                  <span className="dim">none (no stable sub-core)</span>
                )}
              </td>
            </tr>
          )}
          <tr>
            <th>hub group</th>
            <td>{ds.hub && ds.hub[i] ? ds.hub[i] : "none"}</td>
          </tr>
          <tr>
            <th>linked</th>
            <td>{ds.linked[i] ? "yes" : "no (no shared wallets above threshold)"}</td>
          </tr>
        </tbody>
      </table>
      <details>
        <summary>All columns</summary>
        <table className="kv">
          <tbody>
            {ds.manifest.columns.map((c) => {
              const v = ds.value(c.name, i);
              let s: string;
              if (v === null) s = "null";
              else if (c.kind === "time") s = c.name.endsWith("_day") ? new Date((v as number) * 1000).toISOString().slice(0, 10) : utc(v as number);
              else if (typeof v === "number" && c.kind === "num") s = c.name.includes("usd") ? `${usd(v)} (${v})` : String(+v.toPrecision(7));
              else s = String(v);
              // the reported reserve is never shown without its flag
              if (c.name === "reserve_usd" && v !== null) {
                const f = liquidity(ds, i).flag ?? (typeof ds.value("liquidity_flag", i) === "string" ? String(ds.value("liquidity_flag", i)) : null);
                s = `${s} reported${f ? ` · flag: ${f}` : ""}`;
              }
              return (
                <tr key={c.name}>
                  <th>{c.name}</th>
                  <td className={c.kind === "str" ? "mono small" : ""}>{s}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </details>
    </section>
  );
}

function GroupSection({
  ds,
  kind,
  g,
  ids,
  fileCols,
  ageKeep,
  inView,
  view,
  onShowAllAges,
  selected,
  onToggle,
  onSelectToken,
  onSelectSub,
  onSelectCore,
  family = null,
  onSelectFamily,
}: {
  ds: Dataset;
  kind: "core" | "sub";
  g: GroupRow;
  ids: Int32Array;
  fileCols: string[];
  ageKeep: Uint8Array | null;
  /** tokens of this group in the current view */
  inView: number;
  view: ViewCounts;
  onShowAllAges: () => void;
  selected: boolean;
  onToggle: () => void;
  onSelectToken: (i: number) => void;
  onSelectSub?: (id: number) => void;
  onSelectCore: (id: number | null) => void;
  family?: number | null;
  onSelectFamily?: (id: number | null) => void;
}) {
  // top tokens follow the age filter, like the map
  const top = useMemo(() => {
    const vol = ds.vol;
    const rows = ds.rowsWhere(ids, g.id).filter((i) => !ageKeep || ageKeep[i]);
    if (vol) rows.sort((a, b) => (Number.isNaN(vol[b]) ? -1 : vol[b]) - (Number.isNaN(vol[a]) ? -1 : vol[a]));
    return rows.slice(0, 12);
  }, [ds, ids, g.id, ageKeep]);
  const subs = useMemo(
    () => (kind === "core" ? ds.subcores.filter((s) => s.core_id === g.id).sort((a, b) => b.tokens - a.tokens || a.id - b.id) : []),
    [ds, kind, g.id],
  );
  const subsHaveConfidence = useMemo(() => ds.subcores.some((s) => s.confidence !== undefined), [ds]);
  const fileSet = new Set(fileCols);
  const entries = Object.entries(g).filter(
    ([k, v]) => !GROUP_SKIP.has(k) && !hiddenStat(k) && statSpec(k)?.type !== "hidden" && !isTwin(g, k, v),
  );
  // columns this code has a label and a type for; any other (added by a later analysis) goes in a fold
  const known = entries.filter(([k]) => statSpec(k) !== null);
  const other = entries.filter(([k]) => statSpec(k) === null);
  const fromFile = known.filter(([k]) => fileSet.has(k));
  // a stat computed from the points that reads exactly like one from the stats file (same label, same shown value) is
  // the same figure twice: shown once. Where the two differ, both stay.
  const shownFromFile = new Set(fromFile.map(([k, v]) => `${humanize(k)}|${statDisplay(k, v).text}`));
  const computed = known.filter(([k, v]) => !fileSet.has(k) && !shownFromFile.has(`${humanize(k)}|${statDisplay(k, v).text}`));
  const figCore = kind === "core" ? g.id : undefined;
  const borrowedCore = kind === "core" && g.id === factValue("borrowed_core");
  const desc = groupDesc(g);
  const merged = mergedInto(g);
  const parent = kind === "sub" && g.core_id ? g.core_id : null;
  const showConfidence = kind === "core" || g.confidence !== undefined || subsHaveConfidence;
  const conf = confidenceOf(g);
  const { c250, c1000 } = confidenceShares(g);
  const active = shareActive7d(g);
  const borrowed = borrowedCount(g);
  const related = kind === "core" ? relatedCores(g) : [];
  const baseline = kind === "core" && relatedHasBaseline(ds);
  const relHasMean = related.some((r) => r.shuffledMean !== null);
  const absorbed = kind === "core" ? absorbedIds(g) : [];
  const former = kind === "sub" && g.former_core_id !== null && g.former_core_id !== undefined ? Number(g.former_core_id) : null;

  return (
    <section>
      <h2>{groupName(g, kind)}</h2>
      {parent ? (
        <p className="parent-line">
          Sub-core of{" "}
          <button className="link kicker-link" onClick={() => onSelectCore(parent)}>
            {groupName(undefined, "core", parent)}
          </button>
        </p>
      ) : null}
      {desc && <p className="desc">{desc}</p>}
      {absorbed.length > 0 && (
        <p className="merged">
          Includes former{" "}
          {absorbed.map((a, k) => {
            const s = subFromFormerCore(ds, a);
            return (
              <span key={a}>
                {k > 0 ? ", " : ""}
                {groupName(undefined, "core", a)}
                {s && onSelectSub ? (
                  <>
                    {" "}
                    (now{" "}
                    <button className="link" onClick={() => onSelectSub(s.id)}>
                      {groupName(s, "sub")}
                    </button>
                    )
                  </>
                ) : null}
              </span>
            );
          })}
          .
        </p>
      )}
      {former !== null && Number.isFinite(former) && <p className="merged">Was {groupName(undefined, "core", former)} before it joined this core.</p>}
      {merged !== null && (
        <p className="merged">
          Merged into{" "}
          <button className="link" onClick={() => onSelectCore(merged)}>
            {groupName(undefined, "core", merged)}
          </button>
          ; its tokens are shown there.
        </p>
      )}
      {showConfidence && (
        <div className="conf-block">
          <div className="conf-line">
            <span className="dim">Confidence</span> <ConfidenceBadge g={g} />{" "}
            {conf && (c250 !== null || c1000 !== null) ? (
              <span>
                {pct(c250)} together at cutoff {HUB_CUTOFF_LOW}, {pct(c1000)} at {int(HUB_CUTOFF_HIGH)}
              </span>
            ) : !conf ? (
              <span className="dim">not in the data yet</span>
            ) : null}
          </div>
          <div className="dim small">{CONFIDENCE_HELP}</div>
        </div>
      )}
      <div className="row-actions">
        <button className={selected ? "on" : ""} onClick={onToggle} disabled={g.points === 0}>
          {g.points === 0 ? "No tokens on the map" : selected ? "Highlighted on map (click to clear)" : "Highlight on map"}
        </button>
      </div>
      <div className="big-stats">
        <div>
          <b data-fig={kind === "core" ? "tokens" : undefined} data-core={figCore}>
            {int(g.tokens)}
          </b>
          <span>tokens</span>
        </div>
        {active !== null && (
          <div>
            <b>{pct(active, 0)}</b>
            <span>with a $1+ day in the 7 days before the pull</span>
          </div>
        )}
        {borrowed !== null && (
          <div>
            <b>{int(borrowed)}</b>
            <span>borrowed names</span>
          </div>
        )}
      </div>
      {ageKeep && (
        <p className="age-note dim small">
          Stats cover all ages. In view: {int(inView)} of {int(g.points)} tokens ({RECENT_DAYS} days old or less).{" "}
          <button className="link" onClick={onShowAllAges}>
            Show all ages
          </button>
        </p>
      )}
      {borrowedCore && <BorrowedCoreLiquidity />}
      {kind === "core" && <LaunchSection ds={ds} g={g} onSelectCore={onSelectCore} />}
      {kind === "core" && onSelectFamily && (
        <FamilySection ds={ds} g={g} onSelectCore={onSelectCore} family={family} onSelectFamily={onSelectFamily} />
      )}
      {kind === "core" && (related.length > 0 || baseline) && (
        <>
          <div className="sub-title">Related cores ({related.length})</div>
          {related.length === 0 ? (
            <p className="dim small rel-none">None above the shuffle baseline.</p>
          ) : (
            <table className="kv rel">
              <thead>
                <tr>
                  <th>core</th>
                  <th className="num">shared names</th>
                  {relHasMean && <th className="num">shuffled avg</th>}
                  <th className="num">shared devs</th>
                </tr>
              </thead>
              <tbody>
                {related.slice(0, 25).map((r) => (
                  <tr key={r.id}>
                    <td>
                      <button className="link" onClick={() => onSelectCore(r.id)}>
                        {groupName(undefined, "core", r.id)}
                      </button>
                    </td>
                    {r.sharedNames === null && r.sharedDevs === null && r.shuffledMean === null && r.note ? (
                      <td colSpan={relHasMean ? 3 : 2} className="dim">
                        {r.note}
                      </td>
                    ) : (
                      <>
                        <td className="num">{int(r.sharedNames)}</td>
                        {relHasMean && (
                          <td
                            className="num dim"
                            title={r.shuffledP99 !== null ? `99th percentile of the 200 shuffles: ${+r.shuffledP99.toFixed(1)}` : undefined}
                          >
                            {r.shuffledMean !== null ? fixedPy(r.shuffledMean, 1) : "n/a"}
                          </td>
                        )}
                        <td className="num">{int(r.sharedDevs)}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {related.length > 25 && <div className="dim small">and {related.length - 25} more</div>}
          <p className="dim small rel-note">
            {baseline ? RELATED_NOTE : "This data has no shuffle baseline, so these pairs are not tested against chance."}
          </p>
        </>
      )}
      {fromFile.length > 0 && (
        <table className="kv">
          <tbody>
            {fromFile.map(([k, v]) => (
              <StatRow key={k} k={k} v={v} core={figCore} />
            ))}
          </tbody>
        </table>
      )}
      <div className="sub-title">
        Computed from the points{ageKeep ? ", all ages" : ""}
        {fileCols.length ? "" : " (no stats file yet)"}
      </div>
      <table className="kv">
        <tbody>
          {computed.map(([k, v]) => (
            <StatRow key={k} k={k} v={v} core={figCore} />
          ))}
        </tbody>
      </table>
      {other.length > 0 && (
        <details className="other-fields">
          <summary>Other fields ({other.length})</summary>
          <table className="kv">
            <tbody>
              {other.map(([k, v]) => (
                <StatRow key={k} k={k} v={v} />
              ))}
            </tbody>
          </table>
        </details>
      )}
      {subs.length > 0 && onSelectSub && (
        <>
          <div className="sub-title">Sub-cores ({subs.length})</div>
          <ul className="mini-list">
            {subs.slice(0, 40).map((s) => (
              <li key={s.id} title={groupDesc(s) ?? undefined}>
                <button className="link" onClick={() => onSelectSub(s.id)}>
                  {groupName(s, "sub")}
                </button>
                <span className="dim">
                  {subsHaveConfidence && <ConfidenceBadge g={s} />} {int(s.tokens)} tokens
                  {shareActive7d(s) !== null ? ` · ${pct(shareActive7d(s), 0)} active 7d` : ""}
                  {ageKeep ? ` · ${int(view.sub.get(s.id) ?? 0)} in view` : ""}
                </span>
              </li>
            ))}
            {subs.length > 40 && <li className="dim">and {subs.length - 40} more</li>}
          </ul>
        </>
      )}
      <div className="sub-title">Top tokens {ageKeep ? "in view " : ""}by 24h volume</div>
      <ul className="mini-list">
        {top.map((i) => (
          <li key={i}>
            <button className="link" onClick={() => onSelectToken(i)} data-name="">
              {ds.name(i) || "…"}
            </button>
            <span className="dim">{usd(ds.num("vol24_usd", i))}</span>
          </li>
        ))}
        {top.length === 0 &&
          (ageKeep && g.points > 0 ? (
            <li className="dim">None of this group&apos;s tokens is {RECENT_DAYS} days old or less.</li>
          ) : (
            <li className="dim">No tokens of this group on the map.</li>
          ))}
      </ul>
    </section>
  );
}
