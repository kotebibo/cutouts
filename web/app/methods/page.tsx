import type { Metadata } from "next";
import type { ReactNode } from "react";
import { existsSync } from "node:fs";
import { join } from "node:path";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Icon from "@/components/Icon";
import Helicorder from "@/components/observatory/Helicorder";
import { Fold } from "@/components/ui/ui";
import { factText } from "@/lib/facts";
import { F, Tagged } from "@/lib/Fact";
import { DATASET_CAVEAT, DATASET_DESC } from "@/lib/dataset";
import { BADGE_LABEL } from "@/lib/launch";
import { concentratedFundingGroups } from "@/lib/profiles";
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
  LOOKUP_MAX_TXS,
  LOUVAIN_RUNS,
  NOV25_DATE_TEXT,
  NO_SIDE_SELLABLE_USD,
  POOL_LAUNCH_MIN_WALLETS,
  CENSUS_HOURS,
  CENSUS_MIN_SUB_CENT_BUYS,
  FEE_AFTER_TEXT,
  FEE_BEFORE_TEXT,
  FEE_RANGE_PCT,
  FUNDING_BUSY_TXS,
  FUNDING_DATASET_SHARE_PCT,
  FUNDING_FIRST_TXS,
  FUNDING_MANY_RECIPIENTS,
  FUNDING_SAMPLE,
  FUNDING_WIDE_SAMPLE,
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
import BuySizes from "./BuySizes";
import StartGroups from "./StartGroups";
import s from "./methods.module.css";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "How Cutouts is built: what a dot is, how links, hubs, groups, the launch badge, regulars and families are made, the out-of-sample check, reported and sellable liquidity, the limits of the sample, and the downloads.",
};


/** The three bot traces: what was checked, the numbers (all from facts.json), and the verdict fact. */
const BOT_ROWS: { key: string; trace: string; rule: string; verdict: string; body: () => ReactNode }[] = [
  {
    key: "amounts",
    trace: "Fixed tiny amounts",
    rule: `trace if the ${BOT_TOP_AMOUNTS} most common exact SOL amounts hold ${BOT_TOP_SHARE_MIN_PCT}% or more of buys`,
    verdict: "bots_match_amounts",
    body: () => (
      <>
        <F k="bots_top5_share" /> of the confirmed groups&apos; first-minute buys are at the {BOT_TOP_AMOUNTS} most common exact SOL amounts (group 1: <F k="bots_core1_top5_share" />). Buys are tiny but not fixed: <F k="bots_under_0001_sol" /> are under {BOT_TINY_SOL} SOL (group 1: <F k="bots_core1_under_0001_sol" />), with a median of <F k="bots_median_sol" /> (group 1: <F k="bots_core1_median_sol" />).
      </>
    ),
  },
  {
    key: "fresh",
    trace: "Fresh wallets",
    rule: `trace if the median wallet is under ${BOT_FRESH_DAYS} day old at its first observed launch buy`,
    verdict: "bots_match_fresh",
    body: () => (
      <>
        Pool wallets were a median <F k="bots_age_median" /> old at their first observed launch buy (middle half <F k="bots_age_p25" /> to <F k="bots_age_p75" />); <F k="bots_age_under_1d" /> were under {BOT_FRESH_DAYS} day old. Group 1 buyers not in a pool: a median <F k="bots_core1_age_median" />.
      </>
    ),
  },
  {
    key: "sells",
    trace: "Never selling",
    rule: `trace if under ${BOT_SOLD_MAX_PCT}% of pool wallets ever sold`,
    verdict: "bots_match_sells",
    body: () => (
      <>
        <F k="bots_sold_share" /> of pool wallets with a saved top-trader record ever sold (group 1: <F k="bots_core1_sold_share" />).
      </>
    ),
  },
];

/** The two downloads (copied into public/data/downloads/ by analysis/n17_profiles.py). Each is linked only when this
 *  build has it. */
const DL = {
  groups: "/data/downloads/groups_per_token.csv",
  groupsNotes: "/data/downloads/groups_per_token_notes.md",
  pools: "/data/downloads/wallet_pools.csv",
  poolsDict: "/data/downloads/wallet_pools_dictionary.md",
};
const shipped = (href: string) => existsSync(join(process.cwd(), "public", ...href.split("/").filter(Boolean)));

const n = (v: number) => v.toLocaleString("en-US");

const hasCensus = () => !!factText("census_probe_share");
const hasFee = () => !!factText("fee_pump_before_sub_cent_share");
const hasFunding = () => !!factText("funding_g16_funders");

/** One fee-study cell: the share with its range, e.g. "0.3% (0.0% to 1.2%)". */
function FeeCell({ g, m }: { g: string; m: string }) {
  return (
    <>
      <F k={`fee_${g}_${m}_share`} /> (<F k={`fee_${g}_${m}_lo`} /> to <F k={`fee_${g}_${m}_hi`} />)
    </>
  );
}
const FEE_ROWS: [string, string, string][] = [
  ["pump_before", "Pump.fun", FEE_BEFORE_TEXT],
  ["pump_after", "Pump.fun", FEE_AFTER_TEXT],
  ["other_before", "Meteora DBC", FEE_BEFORE_TEXT],
  ["other_after", "Meteora DBC", FEE_AFTER_TEXT],
];

const SECTIONS: [string, string][] = [
  ["regular", "The regular seen most"],
  ["sizes", "First-minute buy sizes"],
  ["start", "Three groups to start from"],
  ["dot", "What a dot is"],
  ["links", "How links are made"],
  ["hubs", "How hubs are removed"],
  ["cores", "How groups are found"],
  ["cutoffs", "The three cutoffs tested"],
  ["sample", "How the sample was drawn, and its skew"],
  ["nov25", `The ${NOV25_DATE_TEXT.replace(/ \d{4}$/, "")} trades`],
  ["launch", "How launch transactions were read"],
  ["vol24", `The stale ${VOL_WINDOW_HOURS}-hour volume field`],
  ["liquidity", "Reported and sellable liquidity"],
  ["badge", "How the launch badge is decided"],
  ["pools", "Regulars, launches seen and sub-cent buys"],
  ["holdout", "Out-of-sample check (tokens not read before, same groups)"],
  ["census", "One-day census of new pools"],
  ["fee", "Before and after Pump.fun's first-block fee"],
  ["families", "How families are made"],
  ["bots", "Does the pattern match holder and buy bots?"],
  ["funding", "Who funded the regulars"],
  ["outcomes", "What the groups do not predict"],
  ["downloads", "Downloads"],
];

function H({ id }: { id: string }) {
  const title = SECTIONS.find(([k]) => k === id)?.[1] ?? id;
  return (
    <h2 id={id} className={s.h2}>
      <a href={`#${id}`}>{title}</a>
    </h2>
  );
}

function TocList({ items }: { items: [string, string][] }) {
  return (
    <ol className={s.tocList}>
      {items.map(([id, title]) => (
        <li key={id}>
          <a href={`#${id}`}>{title}</a>
        </li>
      ))}
    </ol>
  );
}

export default function Methods() {
  const sections = SECTIONS.filter(([id]) => (id !== "census" || hasCensus()) && (id !== "fee" || hasFee()) && (id !== "funding" || hasFunding()));
  const has = { groups: shipped(DL.groups), groupsNotes: shipped(DL.groupsNotes), pools: shipped(DL.pools), poolsDict: shipped(DL.poolsDict) };
  // confirmed groups other than 16, 17 and 22 whose traced regulars had few funders (public/data/funding.json)
  const moreConc = concentratedFundingGroups([16, 17, 22]);
  return (
    <div className="page">
      <SiteHeader current="methods" />
      <main className={s.main}>
        <header className={s.head}>
          <h1 className={s.title}>How it works</h1>
          <p className={s.lede}>
            Cutouts shows a token&apos;s first-minute buyers, and where they have shown up before: among a group&apos;s regulars,
            the wallets seen together across launches of the same group (defined below), and on the map. This page explains
            how, in plain words. Numbers measured from the data come from the analysis files; rules and dates are given as
            they were applied.
          </p>
        </header>

        <div className={s.layout}>
          <nav aria-label="On this page" className={s.rail}>
            <p className={s.tocHead}>Contents</p>
            <TocList items={sections} />
          </nav>
          <div className={s.tocFold}>
            <Fold title="Contents">
              <nav aria-label="On this page">
                <TocList items={sections} />
              </nav>
            </Fold>
          </div>

          <div className={s.body}>
            <section className={s.section} aria-labelledby="regular">
              <H id="regular" />
              <p>
                One wallet was among the first-minute buyers of <F k="regular_top_launches" /> launches read from the chain, with
                a median first-minute buy of <F k="regular_top_median_buy" />: the regular seen on the most launches. Each row
                below is one of those launches. Regulars are defined in{" "}
                <a href="#pools">Regulars, launches seen and sub-cent buys</a>.
              </p>
              <div className={s.figure}>
                <Helicorder />
              </div>
            </section>

            <section className={s.section} aria-labelledby="sizes">
              <H id="sizes" />
              <p>
                Buys in the first {LAUNCH_WINDOW_S} seconds of tokens read from the chain, by size in USD on a log scale: the
                confirmed groups pooled, in solid yellow, against the largest group, in blue outlines. Each bar is a share
                of its own side&apos;s buys, so the two compare whatever their sizes. The dashed line marks $
                {BADGE_MEDIAN_BUY_MAX_USD}, the <a href="#badge">launch badge</a>&apos;s cut-off for a group&apos;s median buy.
              </p>
              <BuySizes />
            </section>

            <section className={s.section} aria-labelledby="start">
              <H id="start" />
              <p>
                Three groups worth opening first: a group whose launch pattern is confirmed, the group of borrowed names, and the
                largest group, for contrast.
              </p>
              <StartGroups />
            </section>

            <section className={s.section} aria-labelledby="dot">
              <H id="dot" />
              <p>
                Each dot is one <dfn>token</dfn>: a coin created on Solana. The dot stands for the token&apos;s main <dfn>pool</dfn>,
                the trading pair where most of its trading happens. The map holds <F k="dataset_tokens" /> tokens.
              </p>
              <p>
                A dot&apos;s position comes from a <dfn>force-directed layout</dfn> (igraph&apos;s DrL method) of the link graph:
                links (next section) pull tokens together while all tokens push each other apart, so tokens that share wallets end
                up close. Tokens with no link sit in a band below the map, ordered by creation time; tick &quot;Show unlinked
                tokens&quot; on the map to see them.
              </p>
            </section>

            <section className={s.section} aria-labelledby="links">
              <H id="links" />
              <p>
                A <dfn>wallet</dfn> is a Solana address that trades or holds tokens. For each token, CoinGecko&apos;s API gave
                its <dfn>top traders</dfn> and its <dfn>top holders</dfn>: two lists of wallets.
              </p>
              <p>
                Two tokens are <dfn>linked</dfn> when at least {LINK_MIN_SHARED_WALLETS} of the same wallets appear in both
                tokens&apos; lists, after hubs (next section) and <dfn>flagged addresses</dfn> (addresses labelled as exchanges or
                pools) are removed. Each shared wallet adds <code>{LINK_WEIGHT_FORMULA}</code> to the link&apos;s weight, where{" "}
                <var>k</var> is the number of tokens the wallet appears on, so a wallet seen on few tokens counts more than one
                seen on many. The map has <F k="links" /> links.
              </p>
            </section>

            <section className={s.section} aria-labelledby="hubs">
              <H id="hubs" />
              <p>
                A <dfn>hub</dfn> is a wallet that appears on so many tokens that it would link almost everything: a trading bot,
                or a router (a program that passes trades between pools). Hubs are left out before links are made, by a rule in
                two parts:
              </p>
              <ul>
                <li>
                  A wallet on more than {n(HUB_CUTOFF_TOKENS)} tokens is a hub, unless half or more of its tokens sit in one
                  small community (one holding under {HUB_SMALL_COMMUNITY_PCT}% of all tokens).
                </li>
                <li>
                  A wallet on {HUB_MID_MIN_TOKENS} to {n(HUB_CUTOFF_TOKENS)} tokens is a hub when under half of its tokens sit in
                  its main community and it touches {HUB_MIN_COMMUNITIES} or more communities.
                </li>
              </ul>
              <p>
                A <dfn>community</dfn> is a set of tokens that link more to each other than to the rest, found by community
                detection (next section). The rule marks <F k="hubs" /> wallets as hubs.
              </p>
            </section>

            <section className={s.section} aria-labelledby="cores">
              <H id="cores" />
              <p>
                <dfn>Community detection</dfn> splits the link graph into communities: sets of tokens that link more to each other
                than to the rest. The Louvain method was run {LOUVAIN_RUNS} times, each from a different <dfn>seed</dfn> (the
                random starting point). Runs can split the tokens a little differently, so only what repeats is kept: a{" "}
                <dfn>group</dfn> is a set of at least {CORE_MIN_TOKENS} tokens that land in the same community in at least{" "}
                {CORE_MIN_RUNS} of the {LOUVAIN_RUNS} runs. There are <F k="cores" /> groups.
              </p>
            </section>

            <section className={s.section} aria-labelledby="cutoffs">
              <H id="cutoffs" />
              <p>
                The {n(HUB_CUTOFF_TOKENS)}-token cutoff in the first hub rule is a choice. To see how much the groups depend on
                it, the whole pipeline was also run with the cutoff at {n(HUB_CUTOFF_LOW)} and at {n(HUB_CUTOFF_HIGH)} tokens. The
                groups were compared with the <dfn>adjusted Rand index</dfn>, a score of how alike two groupings of the same
                tokens are ({ARI_IDENTICAL} means identical): <F k="ari_500_250" /> for {n(HUB_CUTOFF_TOKENS)} against{" "}
                {n(HUB_CUTOFF_LOW)}, and <F k="ari_500_1000" /> for {n(HUB_CUTOFF_TOKENS)} against {n(HUB_CUTOFF_HIGH)}.
              </p>
              <p>
                Each group&apos;s <dfn>confidence</dfn> badge on the map (high, medium or low) says how many of its tokens stay
                together at the other two cutoffs.
              </p>
            </section>

            <section className={s.section} aria-labelledby="sample">
              <H id="sample" />
              <p>
                The tokens come from CoinGecko&apos;s on-chain pool listing for Solana: pools created {SAMPLE_MIN_DAYS} to{" "}
                {SAMPLE_MAX_DAYS} days before {PULL_DATE_TEXT}, the day the pool records were fetched (&quot;the pull&quot;). That
                gave <F k="dataset_tokens" /> tokens.
              </p>
              <p>
                The sample is skewed. Pools with no recent trades drop out of the listing, so tokens that stopped trading long
                ago are under-represented and those aged {SKEW_AGE_FROM_DAYS} to {SAMPLE_MAX_DAYS} days are over-represented:{" "}
                <F k="age_80_90_tokens" /> tokens are {SKEW_AGE_FROM_DAYS} to {SAMPLE_MAX_DAYS} days old. The map opens on tokens of every age;
                under &quot;More&quot;, the &quot;{RECENT_DAYS} days or less&quot; switch shows only the <F k="tokens_30d" /> tokens
                created on or after {RECENT_FROM_TEXT}.
              </p>
            </section>

            <section className={s.section} aria-labelledby="nov25">
              <H id="nov25" />
              <p>
                For <F k="nov25_tokens" /> tokens the last day with any trade is {NOV25_DATE_TEXT}, and the median amount traded
                that day was <F k="nov25_median_usd" />. Reading a sample of those trades directly from the chain found{" "}
                <F k="nov25_chain_trades" /> trades on that day, coming from <F k="nov25_chain_wallets" /> wallets.
              </p>
              <p>
                Trades this small would make many tokens look recently active, so activity on the map (the activity colours and
                the shares in each group&apos;s panel) counts only days with at least ${ACTIVE_MIN_USD} of trading.
              </p>
            </section>

            <section className={s.section} aria-labelledby="launch">
              <H id="launch" />
              <p>
                A token&apos;s <dfn>launch</dfn> was read directly from the Solana chain through an <dfn>RPC provider</dfn>&apos;s
                free plan (a service that answers requests about the chain, such as &quot;list this address&apos;s
                transactions&quot;). For each sampled token, every transaction of its <dfn>mint</dfn> (the token&apos;s own
                address), its <dfn>listing pool</dfn> (the pool in CoinGecko&apos;s listing) and its <dfn>migrated pool</dfn> (the
                pool it moved to when it left its launchpad) was fetched, and the first {LAUNCH_WINDOW_S} seconds after the
                token&apos;s first transaction were kept.
              </p>
              <p>
                A <dfn>first-minute buyer</dfn> is a wallet, other than the token&apos;s creator, that buys the token in those{" "}
                {LAUNCH_WINDOW_S} seconds; a <dfn>first-minute buy</dfn> is one such purchase, valued in USD. Tokens with more
                than {n(LAUNCH_MAX_TXS)} transactions were skipped. In all, <F k="launch_tokens_read" /> tokens were read in{" "}
                <F k="launch_cores_read" /> groups and <F k="launch_skipped" /> were skipped, using <F k="rpc_calls" /> calls.
              </p>
            </section>

            <section className={s.section} aria-labelledby="vol24">
              <H id="vol24" />
              <p>
                Each pool record carries a saved <dfn>{VOL_WINDOW_HOURS}-hour volume</dfn>: the amount traded in the{" "}
                {VOL_WINDOW_HOURS} hours before the record was made. It is often out of date. Of <F k="vol24_positive" /> tokens
                whose saved {VOL_WINDOW_HOURS}-hour volume was above zero, <F k="vol24_stale" /> had no trading at all in the{" "}
                {CANDLE_CHECK_DATE_TEXT} <dfn>daily candle</dfn> (the day&apos;s trading summary). The map shows the field as
                saved, marked with its date ({PULL_DATE_TEXT}); activity uses the daily candles instead.
              </p>
            </section>

            <section className={s.section} aria-labelledby="liquidity">
              <H id="liquidity" />
              <p>
                CoinGecko reports each pool&apos;s liquidity, its <dfn>reported reserve</dfn>, in USD over both sides of the
                pool: the token itself and what it trades against. A seller of the token is paid out of the other side only. The
                check and the group panels therefore show <dfn>sellable liquidity</dfn>: the SOL, USDC or USDT side of the
                token&apos;s pools, from CoinGecko&apos;s pool composition; a token without such a side counts as $
                {NO_SIDE_SELLABLE_USD}.
              </p>
              <p>
                The two can be far apart. Group <F k="borrowed_core" />, the group of borrowed names, has a median reported
                reserve of <F k="core12_reported_reserve" /> and a median sellable liquidity of <F k="core12_sellable" />;{" "}
                <F k="core12_sellable_under_100" /> of its tokens have under ${SELLABLE_LOW_USD} on the SOL, USDC or USDT side, and{" "}
                <F k="borrowed_core_count" /> of them use the name or symbol of an established coin listed on CoinGecko, at a
                different address.
              </p>
            </section>

            <section className={s.section} aria-labelledby="badge">
              <H id="badge" />
              <p>
                Each group with at least one token read from the chain gets a <dfn>launch badge</dfn>. &quot;
                {BADGE_LABEL.confirmed}&quot; marks wallets that repeatedly buy at launch: at least {BADGE_RECURRING_MIN_PCT}% of
                the group&apos;s first-minute buyers appear on {RECUR_MIN_TOKENS} or more of its read tokens, and the
                group&apos;s median first-minute buy is under ${BADGE_MEDIAN_BUY_MAX_USD}. A group that misses either test is
                &quot;{BADGE_LABEL["not confirmed"]}&quot;; a group with no token read is &quot;{BADGE_LABEL["not checked"]}
                &quot;. In this build: <F k="launch_confirmed" /> confirmed, <F k="launch_not_confirmed" /> not confirmed,{" "}
                <F k="launch_not_checked" /> not checked.
              </p>
              <p>A group&apos;s panel shows both numbers against the rule, next to the same numbers for the largest group.</p>
              <p>
                The groups are defined by shared wallets, so some recurrence of the same wallets within a group is built in: a
                wallet that trades or holds several of a group&apos;s tokens is what ties them together. The first-minute read
                is separate: it came from the Solana chain, not from the wallet lists the groups were built from.
              </p>
            </section>

            <section className={s.section} aria-labelledby="pools">
              <H id="pools" />
              <p>
                A group&apos;s <dfn>linking wallets</dfn> are the wallets that appear in the top-trader or top-holder lists of{" "}
                {POOL_MIN_TOKENS} or more of its tokens, hubs and flagged addresses left out: the wallets that tie the group
                together on the map. For a group with the &quot;{BADGE_LABEL.confirmed}&quot; badge, these wallets are its{" "}
                <dfn>regulars</dfn> (the data files call the set its wallet pool). Other groups show their linking wallets, not
                regulars.
              </p>
              <p>
                A regular was <dfn>seen buying at launch</dfn> when it is among the first-minute buyers of at least one token
                read from the chain, in any group. Only a sample of launches was read, so a wallet not seen there may still have
                been among the first-minute buyers of other launches. A group&apos;s <dfn>launches seen</dfn> counts the tokens
                read from the chain that had {POOL_LAUNCH_MIN_WALLETS} or more of its regulars among their first-minute buyers.
              </p>
              <p>
                <dfn>Sub-cent buys</dfn> are first-minute buys under ${SUB_CENT_USD}; each read group&apos;s panel shows their
                share of its first-minute buys.
              </p>
              {factText("pool_wallets_total") && (
                <p>
                  Across the <F k="launch_confirmed" /> confirmed groups there are <F k="pool_wallets_total" /> regulars (
                  <F k="pool_wallets_distinct" /> distinct wallets, as a wallet can be a regular of more than one
                  group); <F k="pool_wallets_seen_at_launch" /> of the distinct wallets were seen buying at launch.
                </p>
              )}
              <p>
                These numbers describe what was observed on the chain and in CoinGecko&apos;s wallet lists. They do not say who
                controls a wallet.
              </p>
              {has.pools && (
                <p className={s.linkRow}>
                  <a href={DL.pools} download>
                    Download the regulars (CSV)
                  </a>
                  {has.poolsDict && (
                    <a href={DL.poolsDict} target="_blank" rel="noopener noreferrer">
                      What the columns mean
                    </a>
                  )}
                </p>
              )}
            </section>

            <section className={s.section} aria-labelledby="holdout">
              <H id="holdout" />
              <p>
                The regulars come from the top lists of their own groups&apos; tokens and were confirmed on launches read from
                the chain. This check uses tokens whose first minute had never been read. <dfn>Set A</dfn>: tokens whose saved
                top-trader and top-holder lists hold {TOP_LIST_POOL_MIN_WALLETS} or more regulars of one group, picked at random.{" "}
                <dfn>Set B</dfn>: tokens whose lists hold no regular, each the one nearest in creation time to an A token. The
                first minute of every token was then read live from the chain, with the token check&apos;s reader.
              </p>
              <div className={s.tableWrap}>
                <table className={s.table}>
                  <caption>Tokens not read before: first minutes read live from the chain</caption>
                  <thead>
                    <tr>
                      <th scope="col">
                        <span className="sr-only">Measure</span>
                      </th>
                      <th scope="col">A: {TOP_LIST_POOL_MIN_WALLETS}+ regulars in top lists</th>
                      <th scope="col">B: no regular in top lists</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">tokens read</th>
                      <td><F k="holdout_read_A" /></td>
                      <td><F k="holdout_read_B" /></td>
                    </tr>
                    <tr>
                      <th scope="row">median first-minute buyers</th>
                      <td><F k="holdout_A_buyers" /></td>
                      <td><F k="holdout_B_buyers" /></td>
                    </tr>
                    <tr>
                      <th scope="row">median regulars among first-minute buyers</th>
                      <td><F k="holdout_A_pool_buyers" /></td>
                      <td><F k="holdout_B_pool_buyers" /></td>
                    </tr>
                    <tr>
                      <th scope="row">tokens with {POOL_LAUNCH_MIN_WALLETS}+ regulars among first-minute buyers</th>
                      <td><F k="holdout_A_5plus" /></td>
                      <td><F k="holdout_B_5plus" /></td>
                    </tr>
                    <tr>
                      <th scope="row">median share of first-minute buyers that are regulars</th>
                      <td><F k="holdout_A_pool_share" /></td>
                      <td><F k="holdout_B_pool_share" /></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              {factText("holdout_A_same_core") && factText("holdout_read_A") && (
                <p>
                  Of the <F k="holdout_read_A" /> tokens in set A, <F k="holdout_A_same_core" /> belong to the group whose regulars
                  they matched, so their own wallet lists helped define those regulars; the check shows that regulars in a
                  token&apos;s top lists go with regulars in its first minute, not that the regulars predict tokens from other
                  groups.
                </p>
              )}
              <p>
                The check compares wallets on a token&apos;s saved top lists with the wallets among its first-minute buyers. It
                does not say who controls them.
              </p>
            </section>

            {hasCensus() && (
              <section className={s.section} aria-labelledby="census">
                <H id="census" />
                <p>
                  To see whether the pattern shows up in new launches, random Solana pools created in the {CENSUS_HOURS} hours
                  before the run were drawn from CoinGecko&apos;s pool listing, and their first minute was taken from
                  CoinGecko&apos;s trades endpoint (the last {VOL_WINDOW_HOURS} hours of trades). A probe of{" "}
                  <F k="census_probe_pools" /> pools came first: the first minute was recovered for <F k="census_probe_recovered" />{" "}
                  (<F k="census_probe_share" />), enough to go on.
                </p>
                {factText("census_recovered") && (
                  <p>
                    Of <F k="census_recovered" /> launches whose first minute was recovered, <F k="census_flagged" /> (
                    <F k="census_flagged_share" />) had {CENSUS_MIN_SUB_CENT_BUYS} or more first-minute buys under one cent. Pool
                    wallets were counted only in those <F k="census_flagged" />:{" "}
                    {factText("census_overlap") === "0" ? (
                      "none of them"
                    ) : (
                      <>
                        <F k="census_overlap" /> of them
                      </>
                    )}{" "}
                    had{" "}
                    {POOL_LAUNCH_MIN_WALLETS} or more first-minute buyers from one known wallet pool.
                  </p>
                )}
              </section>
            )}

            {hasFee() && (
              <section className={s.section} aria-labelledby="fee">
                <H id="fee" />
                <p>
                  Did Pump.fun&apos;s first-block fee change how many launches draw a crowd of tiny first-minute buys? Launches
                  were drawn at random from the chain in two periods, {FEE_BEFORE_TEXT} (before) and {FEE_AFTER_TEXT}{" "}
                  (after): <F k="fee_pump_before_sampled" /> Pump.fun launches and <F k="fee_other_before_sampled" /> from Meteora
                  DBC, the largest other launchpad, in each period. Every first minute was read from the chain with the token
                  check&apos;s reader.
                </p>
                <div className={s.tableWrap}>
                  <table className={s.table}>
                    <caption>
                      Launches with {CENSUS_MIN_SUB_CENT_BUYS} or more first-minute buys, with {FEE_RANGE_PCT}% ranges
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Launchpad and period</th>
                        <th scope="col">First minute read</th>
                        <th scope="col">{CENSUS_MIN_SUB_CENT_BUYS}+ buys under one cent</th>
                        <th scope="col">
                          {CENSUS_MIN_SUB_CENT_BUYS}+ buys under ${BADGE_MEDIAN_BUY_MAX_USD}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {FEE_ROWS.map(([g, pad, period]) => (
                        <tr key={g}>
                          <th scope="row">
                            {pad}, {period}
                          </th>
                          <td>
                            <F k={`fee_${g}_read`} /> of <F k={`fee_${g}_sampled`} />
                          </td>
                          <td>
                            <FeeCell g={g} m="sub_cent" />
                          </td>
                          <td>
                            <FeeCell g={g} m="under_1usd" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p>
                  The study found no effect: on both launchpads the ranges before and after the fee overlap. Launches whose first
                  minute holds more than {n(LOOKUP_MAX_TXS)} successful transactions are left out of the shares.
                </p>
              </section>
            )}

            <section className={s.section} aria-labelledby="families">
              <H id="families" />
              <p>
                A <dfn>family</dfn> is a set of groups tied together by two kinds of pair:
              </p>
              <ul>
                <li>
                  <strong>Name pairs.</strong> Two groups share more token names than chance would give. Chance is measured by
                  shuffling which group each token belongs to, {SHUFFLES} times, keeping group sizes; a pair counts when its
                  real shared-name count is above the {SHUFFLE_PERCENTILE}th percentile of its shuffled counts. That gives{" "}
                  <F k="related_pairs" /> pairs, where about <F k="related_pairs_chance" /> would pass by chance.
                </li>
                <li>
                  <strong>Buyer pairs.</strong> The two groups&apos; first-minute buyers overlap by{" "}
                  {FAMILY_BUYER_OVERLAP_MIN_PCT}% or more of the smaller of the two sets of buyers, with at least{" "}
                  {FAMILY_BUYER_MIN_SHARED} wallets in common.
                </li>
              </ul>
              <p>
                These pairs chain most groups into one connected whole, so families are found with Louvain community detection
                run on the graph of group pairs. There are <F k="families" /> families, holding <F k="families_cores" /> groups
                and <F k="families_tokens" /> tokens. Family numbers rank families by tokens; a group in no pair has no family
                and is drawn grey when the map is coloured by family.
              </p>
            </section>

            <section className={s.section} aria-labelledby="bots">
              <H id="bots" />
              <p>
                Holder and buy bots leave three traces: buys at a few fixed tiny amounts, wallets created just before they buy,
                and wallets that never sell. The rules were fixed before the numbers were seen. Results: see below.
              </p>
              {BOT_ROWS.some((r) => factText(r.verdict)) ? (
                <ol className={s.bots}>
                  {BOT_ROWS.filter((r) => factText(r.verdict)).map((r) => (
                    <li key={r.key} className={s.bot}>
                      <div className={s.botHead}>
                        <strong>{r.trace}</strong>
                        <span className={`pill pill-quiet${factText(r.verdict) === "matched" ? ` ${s.verdictHit}` : ""}`}>
                          {factText(r.verdict)}
                        </span>
                      </div>
                      <p>{r.body()}</p>
                      <p className={s.botRule}>Rule: {r.rule}.</p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="dim">No results in this build yet.</p>
              )}
              {factText("bots_age_p25") && factText("bots_age_p75") && (
                <p>
                  Wallet ages: at their first observed launch buy, the middle half of pool wallets were <F k="bots_age_p25" /> to{" "}
                  <F k="bots_age_p75" /> old; group 1 buyers not in a pool had a median age of <F k="bots_core1_age_median" />.
                </p>
              )}
            </section>

            {hasFunding() && (
              <section className={s.section} aria-labelledby="funding">
                <H id="funding" />
                <p>
                  A regular&apos;s <dfn>funder</dfn> is the wallet that sent it its first SOL, found in its first{" "}
                  {FUNDING_FIRST_TXS} transactions. For each group with the pattern confirmed, {FUNDING_SAMPLE} regulars picked at
                  random were traced this way; so were {FUNDING_SAMPLE} of group 1&apos;s first-minute buyers, for comparison:{" "}
                  <F k="funding_c1_with_funder" /> of them had a funder found, from <F k="funding_c1_funders" /> different wallets.
                </p>
                <p>
                  In <F k="funding_spread_groups" /> of the groups the regulars were funded by many wallets: where {FUNDING_SAMPLE}{" "}
                  were traced, the three most common funders funded <F k="funding_spread_top3_lo" /> to{" "}
                  <F k="funding_spread_top3_hi" /> of them.
                  {moreConc.length > 0 && (
                    <>
                      {" "}
                      In <F k="funding_conc_first_groups" /> more,{" "}
                      {moreConc.map((g, i) => (
                        <span key={g}>
                          {i > 0 && (i === moreConc.length - 1 ? " and " : ", ")}
                          <a href={`/groups/${g}/`}>group {g}</a>
                        </span>
                      ))}
                      , a few wallets funded most of the traced regulars; each group&apos;s page has its figures.
                    </>
                  )}{" "}
                  In <a href="/groups/16/">group 16</a>, <a href="/groups/17/">group 17</a> and <a href="/groups/22/">group 22</a>,
                  the first groups where a few wallets were seen funding most of the regulars, {FUNDING_WIDE_SAMPLE} regulars of
                  each were traced. Group 16 was funded
                  by <F k="funding_g16_funders" /> wallets, group 17 by <F k="funding_g17_funders" /> and group 22 by{" "}
                  <F k="funding_g22_funders" />; the three most common funders funded <F k="funding_g16_top3" />,{" "}
                  <F k="funding_g17_top3" /> and <F k="funding_g22_top3" /> of the traced regulars.
                </p>
                <p>
                  Of the <F k="funding_checked" /> funders checked for exchange or service activity, <F k="funding_judged" /> was
                  judged one: a hub wallet of the map. A funder counts as one when it is a hub of the map or carries a CoinGecko
                  address label, or when it has {n(FUNDING_BUSY_TXS)} or more transactions and, in a sample of its history, sends
                  SOL or tokens to {FUNDING_MANY_RECIPIENTS} or more wallets, under {FUNDING_DATASET_SHARE_PCT}% of them regulars
                  or first-minute buyers in the dataset. Solscan&apos;s public labels could not be read by a script.
                </p>
                <p>
                  In group 22, <F k="funding_g22_creator_any" /> of the {FUNDING_WIDE_SAMPLE} traced regulars received SOL from a
                  creator of the group&apos;s tokens in their first {FUNDING_FIRST_TXS} transactions, and{" "}
                  <F k="funding_g22_creator_first" /> got their first SOL from the same one. That creator made one token of the group: of
                  its <F k="funding_g22_creator_token_buyers" /> first-minute buyers, <F k="funding_g22_creator_token_first" /> got
                  their first SOL from it. In group 16, <F k="funding_g16_creator_any" /> traced regulars received SOL from a
                  creator of its tokens; in group 17,{" "}
                  {factText("funding_g17_creator_any") === "0" ? (
                    "none did"
                  ) : (
                    <>
                      <F k="funding_g17_creator_any" /> did
                    </>
                  )}
                  .
                </p>
                {factText("bubbles_tokens") && (
                  <p>
                    For <F k="bubbles_tokens" /> tokens with a saved first minute, mostly from group 16, group 17 and group 22, every
                    first-minute buyer was traced the same way: <F k="bubbles_traced" /> of <F k="bubbles_buyers" /> buyers read.
                    Their result pages add a &quot;Who funded them&quot; view: each buyer, each wallet that sent the first SOL to
                    two or more of them, and the token&apos;s creator with the buyers it sent SOL to.
                  </p>
                )}
                <p>
                  Funding says where a wallet&apos;s first SOL came from. It does not say who controls the funder, or the wallets it
                  funded. Each confirmed group&apos;s page shows its own figures.
                </p>
              </section>
            )}

            <section className={s.section} aria-labelledby="outcomes">
              <H id="outcomes" />
              <p>
                To test whether the groups say anything about the future, the groups were rebuilt from the older tokens only
                (created before {RECENT_FROM_TEXT}), and each newer token was <dfn>matched</dfn> to one of those groups when it
                shared at least {LINK_MIN_SHARED_WALLETS} wallets with it.
              </p>
              <p>
                We tested whether belonging to a group predicts how a token ends. It did not: <F k="oot_matched_share_round" /> of
                newer tokens matched an older group and matched tokens did not end worse. Comparing medians among tokens with
                similar wallet counts and ages, matched tokens had more days with ${ACTIVE_MIN_USD}+ of trading (
                <F k="oot_band_days" /> days) but lower volume (<F k="oot_band_vol24" /> in the first {VOL_WINDOW_HOURS} hours,{" "}
                <F k="oot_band_lifetime" /> over their life).
              </p>
            </section>

            <section className={s.section} aria-labelledby="downloads">
              <H id="downloads" />
              <p>
                Two files, each with how it was made and its limits. They cover <Tagged text={DATASET_DESC} keys={["dataset_tokens"]} />. {DATASET_CAVEAT}
              </p>
              <div className={s.files}>
                <section className={s.file} aria-labelledby="dl-groups">
                  <h3 id="dl-groups" className={s.fileTitle}>
                    Groups per token
                  </h3>
                  <p className={s.fileActions}>
                    {has.groups ? (
                      <a className="btn btn-quiet" href={DL.groups} download>
                        <Icon name="download" /> groups_per_token.csv
                      </a>
                    ) : (
                      <span className="dim">Not in this build.</span>
                    )}
                    {has.groupsNotes && <a href={DL.groupsNotes}>Notes and columns</a>}
                  </p>
                  <p>
                    One row per token (<F k="dataset_tokens" />): its group, the group&apos;s size, sub-group, family and the
                    group&apos;s launch badge. How it was made: two tokens are linked when at least {LINK_MIN_SHARED_WALLETS} of
                    the same wallets appear in both tokens&apos; saved top-trader or top-holder lists (CoinGecko, pulled{" "}
                    {PULL_DATE_TEXT}), after removing hub wallets and labelled addresses; a group is a set of {CORE_MIN_TOKENS} or
                    more tokens that land together in at least {CORE_MIN_RUNS} of {LOUVAIN_RUNS} community-detection runs.
                  </p>
                  <p className={s.limits}>
                    <strong>Limits:</strong> only pools the listing still returned; wallet lists are top lists at the pull, not
                    every wallet and not as of launch; groups are defined by shared wallets, so some recurrence within a group is
                    built in.
                  </p>
                </section>

                <section className={s.file} aria-labelledby="dl-regulars">
                  <h3 id="dl-regulars" className={s.fileTitle}>
                    Regulars of the confirmed groups
                  </h3>
                  <p className={s.fileActions}>
                    {has.pools ? (
                      <a className="btn btn-quiet" href={DL.pools} download>
                        <Icon name="download" /> wallet_pools.csv
                      </a>
                    ) : (
                      <span className="dim">Not in this build.</span>
                    )}
                    {has.poolsDict && <a href={DL.poolsDict}>Data dictionary</a>}
                  </p>
                  <p>
                    One row per wallet per group, for the groups whose launch pattern is confirmed: how many of the group&apos;s
                    tokens list the wallet, and on how many launches read from the Solana chain it was among the first-minute
                    buyers.
                  </p>
                  <p className={s.limits}>
                    <strong>Limits:</strong> only a sample of launches was read from the chain (tokens with{" "}
                    {n(LAUNCH_MAX_TXS)} or fewer transactions), so &ldquo;not yet&rdquo; means not seen in that sample. The file
                    describes what was observed; it does not say who controls a wallet.
                  </p>
                </section>
              </div>
              <p className={s.fileNote}>
                The files keep the analysis&apos;s words: a group is a core (<code>core_id</code>, <code>core_size</code>,{" "}
                <code>sub_core_id</code>) and a group&apos;s regulars are its wallet pool.
              </p>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
