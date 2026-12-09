import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import SiteHeader from "@/components/SiteHeader";
import { fact, factText } from "@/lib/facts";
import { ATTRIBUTION, COINGECKO_URL, DISCLAIMER } from "@/lib/dataset";
import { BADGE_LABEL, POOLS_CSV, POOLS_DICT } from "@/lib/launch";
import {
  ARI_IDENTICAL,
  BADGE_MEDIAN_BUY_MAX_USD,
  BADGE_RECURRING_MIN_PCT,
  BOT_FRESH_DAYS,
  BOT_SOLD_MAX_PCT,
  BOT_TINY_SOL,
  BOT_TOP_AMOUNTS,
  BOT_TOP_SHARE_MIN_PCT,
  CANDLE_CHECK_DATE_TEXT,
  CORE_MIN_RUNS,
  CORE_MIN_TOKENS,
  FAMILY_BUYER_MIN_SHARED,
  FAMILY_BUYER_OVERLAP_MIN_PCT,
  HUB_CUTOFF_HIGH,
  HUB_CUTOFF_LOW,
  HUB_CUTOFF_TOKENS,
  HUB_MID_MIN_TOKENS,
  HUB_MIN_COMMUNITIES,
  HUB_SMALL_COMMUNITY_PCT,
  ACTIVE_MIN_USD,
  LAUNCH_MAX_TXS,
  LAUNCH_WINDOW_S,
  LINK_MIN_SHARED_WALLETS,
  LINK_WEIGHT_FORMULA,
  LOUVAIN_RUNS,
  NOV25_DATE_TEXT,
  NO_SIDE_SELLABLE_USD,
  POOL_LAUNCH_MIN_WALLETS,
  CENSUS_HOURS,
  CENSUS_MIN_SUB_CENT_BUYS,
  POOL_MIN_TOKENS,
  PULL_DATE_TEXT,
  RECENT_DAYS,
  RECENT_FROM_TEXT,
  RECUR_MIN_TOKENS,
  SAMPLE_MAX_DAYS,
  SAMPLE_MIN_DAYS,
  SELLABLE_LOW_USD,
  SHUFFLE_PERCENTILE,
  SHUFFLES,
  SKEW_AGE_FROM_DAYS,
  SUB_CENT_USD,
  TOP_LIST_POOL_MIN_WALLETS,
  VOL_WINDOW_HOURS,
} from "@/lib/rules";

export const metadata: Metadata = {
  title: "Methods",
  description:
    "How Cutouts is built: what a dot is, how links, hubs, cores, the launch badge, regulars and families are made, the out-of-sample check, reported and sellable liquidity, and the limits of the sample.",
};

/** Fact text, or a placeholder when the fact is not in this build (rows whose verdict is missing are left out). */
const ft = (k: string) => factText(k) ?? "n/a";

/** The three bot traces: what was checked, the numbers (all from facts.json), and the verdict fact. */
const BOT_ROWS: { key: string; trace: string; rule: string; verdict: string; body: () => string }[] = [
  {
    key: "amounts",
    trace: "Fixed tiny amounts",
    rule: `trace if the ${BOT_TOP_AMOUNTS} most common exact SOL amounts hold ${BOT_TOP_SHARE_MIN_PCT}% or more of buys`,
    verdict: "bots_match_amounts",
    body: () =>
      `${ft("bots_top5_share")} of the confirmed cores' first-minute buys are at the ${BOT_TOP_AMOUNTS} most common exact SOL amounts (core 1: ${ft("bots_core1_top5_share")}). Buys are tiny but not fixed: ${ft("bots_under_0001_sol")} are under ${BOT_TINY_SOL} SOL (core 1: ${ft("bots_core1_under_0001_sol")}), with a median of ${ft("bots_median_sol")} (core 1: ${ft("bots_core1_median_sol")}).`,
  },
  {
    key: "fresh",
    trace: "Fresh wallets",
    rule: `trace if the median wallet is under ${BOT_FRESH_DAYS} day old at its first observed launch buy`,
    verdict: "bots_match_fresh",
    body: () =>
      `Pool wallets were a median ${ft("bots_age_median")} old at their first observed launch buy (middle half ${ft("bots_age_p25")} to ${ft("bots_age_p75")}); ${ft("bots_age_under_1d")} were under ${BOT_FRESH_DAYS} day old. Core 1 buyers not in a pool: a median ${ft("bots_core1_age_median")}.`,
  },
  {
    key: "sells",
    trace: "Never selling",
    rule: `trace if under ${BOT_SOLD_MAX_PCT}% of pool wallets ever sold`,
    verdict: "bots_match_sells",
    body: () =>
      `${ft("bots_sold_share")} of pool wallets with a saved top-trader record ever sold (core 1: ${ft("bots_core1_sold_share")}).`,
  },
];

/** The wallet-pool download is linked only when build-data copied it into the site data. */
const hasPools = () => existsSync(join(process.cwd(), "public", "data", "wallet_pools.csv"));
const hasDict = () => existsSync(join(process.cwd(), "public", "data", "wallet_pools_dictionary.md"));

const n = (v: number) => v.toLocaleString("en-US");

const SECTIONS: [string, string][] = [
  ["dot", "What a dot is"],
  ["links", "How links are made"],
  ["hubs", "How hubs are removed"],
  ["cores", "How cores are found"],
  ["cutoffs", "The three cutoffs tested"],
  ["sample", "How the sample was drawn, and its skew"],
  ["nov25", `The ${NOV25_DATE_TEXT.replace(/ \d{4}$/, "")} trades`],
  ["launch", "How launch transactions were read"],
  ["vol24", `The stale ${VOL_WINDOW_HOURS}-hour volume field`],
  ["liquidity", "Reported and sellable liquidity"],
  ["badge", "How the launch badge is decided"],
  ["pools", "Regulars, launches seen and sub-cent buys"],
  ["holdout", "Out-of-sample check (tokens not read before, same cores)"],
  ["census", "One-day census of new pools"],
  ["families", "How families are made"],
  ["bots", "Does the pattern match holder and buy bots?"],
  ["outcomes", "What the groups do not predict"],
];

function H({ id }: { id: string }) {
  const title = SECTIONS.find(([k]) => k === id)?.[1] ?? id;
  return (
    <h2 id={id}>
      <a href={`#${id}`} className="anchor">
        {title}
      </a>
    </h2>
  );
}

export default function Methods() {
  return (
    <div className="page page-doc">
      <SiteHeader current="methods" />
      <main className="doc doc-report">
        <h1>Methods</h1>
        <p className="doc-lede">
          Cutouts shows who bought a token&apos;s first minute, and where they have shown up before: among a core&apos;s
          regulars, the wallets seen together across launches of the same core (defined below), and on the map. This page
          explains how, in plain words. Numbers measured from the data come from the analysis files; rules and dates are given as they were applied.
        </p>
        <nav aria-label="On this page" className="toc">
          <ol>
            {SECTIONS.map(([id, title]) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <section>
          <H id="dot" />
          <p>
            Each dot is one <dfn>token</dfn>: a coin created on Solana. The dot stands for the token&apos;s main <dfn>pool</dfn>, the
            trading pair where most of its trading happens. The map holds {fact("dataset_tokens")} tokens.
          </p>
          <p>
            A dot&apos;s position comes from a <dfn>force-directed layout</dfn> (igraph&apos;s DrL method) of the link graph: links
            (next section) pull tokens together while all tokens push each other apart, so tokens that share wallets end up
            close. Tokens with no link sit in a band below the map, ordered by creation time; tick &quot;Show unlinked
            tokens&quot; on the map to see them.
          </p>
        </section>

        <section>
          <H id="links" />
          <p>
            A <dfn>wallet</dfn> is a Solana address that trades or holds tokens. For each token, CoinGecko&apos;s API gave its{" "}
            <dfn>top traders</dfn> and its <dfn>top holders</dfn>: two lists of wallets.
          </p>
          <p>
            Two tokens are <dfn>linked</dfn> when at least {LINK_MIN_SHARED_WALLETS} of the same wallets appear in both
            tokens&apos; lists, after hubs (next section) and <dfn>flagged addresses</dfn> (addresses labelled as exchanges or
            pools) are removed. Each shared wallet adds <code>{LINK_WEIGHT_FORMULA}</code> to the link&apos;s weight, where{" "}
            <var>k</var> is the number of tokens the wallet appears on, so a wallet seen on few tokens counts more than one seen on
            many. The map has {fact("links")} links.
          </p>
        </section>

        <section>
          <H id="hubs" />
          <p>
            A <dfn>hub</dfn> is a wallet that appears on so many tokens that it would link almost everything: a trading bot, or
            a router (a program that passes trades between pools). Hubs are left out before links are made, by a rule in two
            parts:
          </p>
          <ul>
            <li>
              A wallet on more than {n(HUB_CUTOFF_TOKENS)} tokens is a hub, unless half or more of its tokens sit in one small
              community (one holding under {HUB_SMALL_COMMUNITY_PCT}% of all tokens).
            </li>
            <li>
              A wallet on {HUB_MID_MIN_TOKENS} to {n(HUB_CUTOFF_TOKENS)} tokens is a hub when under half of its tokens sit in its
              main community and it touches {HUB_MIN_COMMUNITIES} or more communities.
            </li>
          </ul>
          <p>
            A <dfn>community</dfn> is a group of tokens that link more to each other than to the rest, found by community
            detection (next section). The rule marks {fact("hubs")} wallets as hubs.
          </p>
        </section>

        <section>
          <H id="cores" />
          <p>
            <dfn>Community detection</dfn> splits the link graph into groups of tokens that link more to each other than to the
            rest. The Louvain method was run {LOUVAIN_RUNS} times, each from a different <dfn>seed</dfn> (the random starting
            point). Runs can split the tokens a little differently, so only what repeats is kept: a <dfn>core</dfn> is a set of
            at least {CORE_MIN_TOKENS} tokens that land in the same group in at least {CORE_MIN_RUNS} of the {LOUVAIN_RUNS} runs.
            There are {fact("cores")} cores.
          </p>
        </section>

        <section>
          <H id="cutoffs" />
          <p>
            The {n(HUB_CUTOFF_TOKENS)}-token cutoff in the first hub rule is a choice. To see how much the cores depend on it,
            the whole pipeline was also run with the cutoff at {n(HUB_CUTOFF_LOW)} and at {n(HUB_CUTOFF_HIGH)} tokens. The cores
            were compared with the <dfn>adjusted Rand index</dfn>, a score of how alike two groupings of the same tokens are (
            {ARI_IDENTICAL} means identical): {fact("ari_500_250")} for {n(HUB_CUTOFF_TOKENS)} against {n(HUB_CUTOFF_LOW)}, and{" "}
            {fact("ari_500_1000")} for {n(HUB_CUTOFF_TOKENS)} against {n(HUB_CUTOFF_HIGH)}.
          </p>
          <p>
            Each core&apos;s <dfn>confidence</dfn> badge on the map (high, medium or low) says how many of its tokens stay together
            at the other two cutoffs.
          </p>
        </section>

        <section>
          <H id="sample" />
          <p>
            The tokens come from CoinGecko&apos;s on-chain pool listing for Solana: pools created {SAMPLE_MIN_DAYS} to{" "}
            {SAMPLE_MAX_DAYS} days before {PULL_DATE_TEXT}, the day the pool records were fetched (&quot;the pull&quot;). That
            gave {fact("dataset_tokens")} tokens.
          </p>
          <p>
            The sample is skewed. Pools with no recent trades drop out of the listing, so tokens that stopped trading long ago
            are under-represented and those aged {SKEW_AGE_FROM_DAYS} to {SAMPLE_MAX_DAYS} days are over-represented:{" "}
            {fact("age_80_90_tokens")} tokens are {SKEW_AGE_FROM_DAYS} to {SAMPLE_MAX_DAYS} days old. The map opens on tokens{" "}
            {RECENT_DAYS} days old or less ({fact("tokens_30d")} tokens); the &quot;All ages&quot; switch shows the rest.
          </p>
        </section>

        <section>
          <H id="nov25" />
          <p>
            For {fact("nov25_tokens")} tokens the last day with any trade is {NOV25_DATE_TEXT}, and the median amount traded that
            day was {fact("nov25_median_usd")}. Reading a sample of those trades directly from the chain found{" "}
            {fact("nov25_chain_trades")} trades on that day, coming from {fact("nov25_chain_wallets")} wallets.
          </p>
          <p>
            Trades this small would make many tokens look recently active, so activity on the map (the activity colours and the
            shares in each core&apos;s panel) counts only days with at least ${ACTIVE_MIN_USD} of trading.
          </p>
        </section>

        <section>
          <H id="launch" />
          <p>
            A token&apos;s <dfn>launch</dfn> was read directly from the Solana chain through an <dfn>RPC provider</dfn>&apos;s free
            plan (a service that answers requests about the chain, such as &quot;list this address&apos;s transactions&quot;). For
            each sampled token, every transaction of its <dfn>mint</dfn> (the token&apos;s own address), its{" "}
            <dfn>listing pool</dfn> (the pool in CoinGecko&apos;s listing) and its <dfn>migrated pool</dfn> (the pool it moved to
            when it left its launchpad) was fetched, and the first {LAUNCH_WINDOW_S} seconds after the token&apos;s first
            transaction were kept.
          </p>
          <p>
            A <dfn>first-minute buyer</dfn> is a wallet, other than the token&apos;s creator, that bought the token in those{" "}
            {LAUNCH_WINDOW_S} seconds; a <dfn>first-minute buy</dfn> is one such purchase, valued in USD. Tokens with more than{" "}
            {n(LAUNCH_MAX_TXS)} transactions were skipped. In all, {fact("launch_tokens_read")} tokens were read in{" "}
            {fact("launch_cores_read")} cores and {fact("launch_skipped")} were skipped, using {fact("rpc_calls")} calls.
          </p>
        </section>

        <section>
          <H id="vol24" />
          <p>
            Each pool record carries a saved <dfn>{VOL_WINDOW_HOURS}-hour volume</dfn>: the amount traded in the{" "}
            {VOL_WINDOW_HOURS} hours before the record was made. It is often out of date. Of {fact("vol24_positive")} tokens
            whose saved {VOL_WINDOW_HOURS}-hour volume was above zero, {fact("vol24_stale")} had no trading at all in the{" "}
            {CANDLE_CHECK_DATE_TEXT} <dfn>daily candle</dfn> (the day&apos;s trading summary). The map shows the field as saved,
            marked with its date ({PULL_DATE_TEXT}); activity uses the daily candles instead.
          </p>
        </section>

        <section>
          <H id="liquidity" />
          <p>
            CoinGecko reports each pool&apos;s liquidity, its <dfn>reported reserve</dfn>, in USD over both sides of the pool:
            the token itself and what it trades against. A seller of the token is paid out of the other side only. The
            check and the core panels therefore show <dfn>sellable liquidity</dfn>: the SOL, USDC or USDT side of the
            token&apos;s pools, from CoinGecko&apos;s pool composition; a token without such a side counts as $
            {NO_SIDE_SELLABLE_USD}.
          </p>
          <p>
            The two can be far apart. Core {fact("borrowed_core")}, the core of borrowed names, has a median reported reserve
            of {ft("core12_reported_reserve")} and a median sellable liquidity of {ft("core12_sellable")};{" "}
            {ft("core12_sellable_under_100")} of its tokens have under ${SELLABLE_LOW_USD} on the SOL, USDC or USDT side, and{" "}
            {fact("borrowed_core_count")} of them use the name or symbol of an established coin listed on CoinGecko, at a
            different address.
          </p>
        </section>

        <section>
          <H id="badge" />
          <p>
            Each core with at least one token read from the chain gets a <dfn>launch badge</dfn>. &quot;{BADGE_LABEL.confirmed}
            &quot; marks wallets that repeatedly buy at launch: at least {BADGE_RECURRING_MIN_PCT}% of the core&apos;s
            first-minute buyers appear on {RECUR_MIN_TOKENS} or more of its read tokens, and the core&apos;s median first-minute
            buy is under ${BADGE_MEDIAN_BUY_MAX_USD}. A core that misses either test is &quot;{BADGE_LABEL["not confirmed"]}
            &quot;; a core with no token read is &quot;{BADGE_LABEL["not checked"]}&quot;. In this build:{" "}
            {fact("launch_confirmed")} confirmed, {fact("launch_not_confirmed")} not confirmed, {fact("launch_not_checked")} not
            checked.
          </p>
          <p>
            A core&apos;s panel shows both numbers against the rule, next to the same numbers for the largest core.
          </p>
          <p>
            The groups are defined by shared wallets, so some recurrence of the same wallets within a group is built in: a
            wallet that trades or holds several of a group&apos;s tokens is what ties them together. The first-minute read is
            separate: it came from the Solana chain, not from the wallet lists the groups were built from.
          </p>
        </section>

        <section>
          <H id="pools" />
          <p>
            A core&apos;s <dfn>linking wallets</dfn> are the wallets that appear in the top-trader or top-holder lists of{" "}
            {POOL_MIN_TOKENS} or more of its tokens, hubs and flagged addresses left out: the wallets that tie the core
            together on the map. For a core with the &quot;{BADGE_LABEL.confirmed}&quot; badge, these wallets are its{" "}
            <dfn>regulars</dfn> (the data files call the set its wallet pool). Other cores show their linking wallets, not
            regulars.
          </p>
          <p>
            A regular was <dfn>seen buying at launch</dfn> when it is among the first-minute buyers of at least one token read
            from the chain, in any core. Only a sample of launches was read, so a wallet not seen there may still have bought at
            other launches. A core&apos;s <dfn>launches seen</dfn> counts the tokens read from the chain that had{" "}
            {POOL_LAUNCH_MIN_WALLETS} or more of its regulars among their first-minute buyers.
          </p>
          <p>
            <dfn>Sub-cent buys</dfn> are first-minute buys under ${SUB_CENT_USD}; each read core&apos;s panel shows their share
            of its first-minute buys.
          </p>
          {factText("pool_wallets_total") && (
            <p>
              Across the {fact("launch_confirmed")} confirmed cores there are {factText("pool_wallets_total")} regulars (
              {factText("pool_wallets_distinct") ?? "n/a"} distinct wallets, as a wallet can be a regular of more than one
              core);{" "}
              {factText("pool_wallets_seen_at_launch") ?? "n/a"} of the distinct wallets were seen buying at launch.
            </p>
          )}
          <p>
            These numbers describe what was observed on the chain and in CoinGecko&apos;s wallet lists. They do not say who
            controls a wallet.
          </p>
          {hasPools() && (
            <p>
              <a href={POOLS_CSV} download>
                Download the regulars (CSV)
              </a>
              {hasDict() && (
                <>
                  {" · "}
                  <a href={POOLS_DICT} target="_blank" rel="noopener noreferrer">
                    what the columns mean
                  </a>
                </>
              )}
            </p>
          )}
        </section>

        <section>
          <H id="holdout" />
          <p>
            The regulars come from the top lists of their own cores&apos; tokens and were confirmed on launches read from the
            chain. This check uses tokens whose first minute had never been read. <dfn>Group A</dfn>: tokens whose saved
            top-trader and top-holder lists hold {TOP_LIST_POOL_MIN_WALLETS} or more regulars of one core, picked at random.{" "}
            <dfn>Group B</dfn>: tokens whose lists hold no regular, each the one nearest in creation time to an A token.
            The first minute of every token was then read live from the chain, with the token check&apos;s reader.
          </p>
          <div className="doc-table-wrap">
            <table className="doc-table">
              <caption>Tokens not read before: first minutes read live from the chain</caption>
              <thead>
                <tr>
                  <th scope="col" />
                  <th scope="col">A: {TOP_LIST_POOL_MIN_WALLETS}+ regulars in top lists</th>
                  <th scope="col">B: no regular in top lists</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">tokens read</th>
                  <td>{ft("holdout_read_A")}</td>
                  <td>{ft("holdout_read_B")}</td>
                </tr>
                <tr>
                  <th scope="row">median first-minute buyers</th>
                  <td>{ft("holdout_A_buyers")}</td>
                  <td>{ft("holdout_B_buyers")}</td>
                </tr>
                <tr>
                  <th scope="row">median regulars among first-minute buyers</th>
                  <td>{ft("holdout_A_pool_buyers")}</td>
                  <td>{ft("holdout_B_pool_buyers")}</td>
                </tr>
                <tr>
                  <th scope="row">tokens with {POOL_LAUNCH_MIN_WALLETS}+ regulars among first-minute buyers</th>
                  <td>{ft("holdout_A_5plus")}</td>
                  <td>{ft("holdout_B_5plus")}</td>
                </tr>
                <tr>
                  <th scope="row">median share of first-minute buyers that are regulars</th>
                  <td>{ft("holdout_A_pool_share")}</td>
                  <td>{ft("holdout_B_pool_share")}</td>
                </tr>
              </tbody>
            </table>
          </div>
          {factText("holdout_A_same_core") && factText("holdout_read_A") && (
            <p>
              Of the {ft("holdout_read_A")} tokens in group A, {ft("holdout_A_same_core")} belong to the core whose regulars
              they matched, so their own wallet lists helped define those regulars; the check shows that regulars in a
              token&apos;s top lists go with regulars in its first minute, not that the regulars predict tokens from other
              groups.
            </p>
          )}
          <p>
            The check compares wallets on a token&apos;s saved top lists with the wallets that bought in its first minute. It
            does not say who controls them.
          </p>
        </section>

        {factText("census_probe_share") && (
          <section>
            <H id="census" />
            <p>
              To see whether the pattern shows up in new launches, random Solana pools created in the {CENSUS_HOURS} hours before the run
              were drawn from CoinGecko&apos;s pool listing, and their first minute was taken from CoinGecko&apos;s trades
              endpoint (the last {VOL_WINDOW_HOURS} hours of trades). A probe of {ft("census_probe_pools")} pools came first: the first minute
              was recovered for {ft("census_probe_recovered")} ({ft("census_probe_share")}), enough to go on.
            </p>
            {factText("census_recovered") && (
              <p>
                Of {ft("census_recovered")} launches whose first minute was recovered, {ft("census_flagged")} (
                {ft("census_flagged_share")}) had {CENSUS_MIN_SUB_CENT_BUYS} or more first-minute buys under one cent. Pool
                wallets were counted only in those {ft("census_flagged")}:{" "}
                {factText("census_overlap") === "0" ? "none of them" : `${ft("census_overlap")} of them`} had{" "}
                {POOL_LAUNCH_MIN_WALLETS} or more first-minute buyers from one known wallet pool.
              </p>
            )}
          </section>
        )}

        <section>
          <H id="families" />
          <p>
            A <dfn>family</dfn> is a set of cores tied together by two kinds of pair:
          </p>
          <ul>
            <li>
              <strong>Name pairs.</strong> Two cores share more token names than chance would give. Chance is measured by
              shuffling which core each token belongs to, {SHUFFLES} times, keeping core sizes; a pair counts when its real
              shared-name count is above the {SHUFFLE_PERCENTILE}th percentile of its shuffled counts. That gives{" "}
              {fact("related_pairs")} pairs, where about {fact("related_pairs_chance")} would pass by chance.
            </li>
            <li>
              <strong>Buyer pairs.</strong> The two cores&apos; first-minute buyers overlap by {FAMILY_BUYER_OVERLAP_MIN_PCT}% or
              more of the smaller group, with at least {FAMILY_BUYER_MIN_SHARED} wallets in common.
            </li>
          </ul>
          <p>
            These pairs chain most cores into one connected group, so families are found with Louvain community detection run
            on the graph of core pairs. There are {fact("families")} families, holding {fact("families_cores")} cores and{" "}
            {fact("families_tokens")} tokens. Family numbers rank families by tokens; a core in no pair has no family and is
            drawn grey when the map is coloured by family.
          </p>
        </section>

        <section>
          <H id="bots" />
          <p>
            Holder and buy bots leave three traces: buys at a few fixed tiny amounts, wallets created just before they buy,
            and wallets that never sell. The rules were fixed before the numbers were seen. Results: see below.
          </p>
          <div className="bots-results">
            {BOT_ROWS.some((r) => factText(r.verdict)) ? (
              <ol className="bot-rows">
                {BOT_ROWS.filter((r) => factText(r.verdict)).map((r) => (
                  <li key={r.key}>
                    <div className="bot-head">
                      <strong>{r.trace}</strong>
                      <span className={`bot-verdict${factText(r.verdict) === "matched" ? " bot-hit" : ""}`}>{factText(r.verdict)}</span>
                    </div>
                    <p>{r.body()}</p>
                    <p className="bot-rule">Rule: {r.rule}.</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="dim">No results in this build yet.</p>
            )}
          </div>
          {factText("bots_age_p25") && factText("bots_age_p75") && (
            <p>
              Wallet ages: at their first observed launch buy, the middle half of pool wallets were {ft("bots_age_p25")} to{" "}
              {ft("bots_age_p75")} old; core 1 buyers not in a pool had a median age of {ft("bots_core1_age_median")}.
            </p>
          )}
        </section>

        <section>
          <H id="outcomes" />
          <p>
            To test whether the groups say anything about the future, the cores were rebuilt from the older tokens only (created
            before {RECENT_FROM_TEXT}), and each newer token was <dfn>matched</dfn> to one of those cores when it shared at least{" "}
            {LINK_MIN_SHARED_WALLETS} wallets with it.
          </p>
          <p>
            We tested whether belonging to a group predicts how a token ends. It did not: {fact("oot_matched_share_round")} of
            newer tokens matched an older group and matched tokens did not end worse. Comparing medians among tokens with
            similar wallet counts and ages, matched tokens had more days with ${ACTIVE_MIN_USD}+ of trading (
            {fact("oot_band_days")} days) but lower volume ({fact("oot_band_vol24")} in the first {VOL_WINDOW_HOURS} hours,{" "}
            {fact("oot_band_lifetime")} over their life).
          </p>
        </section>

        <footer className="doc-foot">
          <p>{DISCLAIMER}</p>
          <p>
            <a href={COINGECKO_URL} target="_blank" rel="noopener noreferrer">
              {ATTRIBUTION}
            </a>{" "}
            · <a href="/map/">Open the map</a>
          </p>
        </footer>
      </main>
    </div>
  );
}
