"""Drafts (text files only, nothing is sent): docs/drafts/*.md from templates below.

Every number comes from web/lib/facts.json ({key} placeholders, the fact's display text), so the drafts use only numbers
that pass `npm run verify`. A placeholder whose fact is missing is written as [missing: key] and listed on stdout.
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
FACTS = json.loads((ROOT / "web" / "lib" / "facts.json").read_text(encoding="utf-8"))
OUT = ROOT / "docs" / "drafts"

SUBMISSION = """# Submission draft: Cutouts

**One sentence.** The first-minute crowd is the same crowd: one wallet bought {regular_top_median_buy} in the first minute of
{regular_top_launches} launches. See who bought a token's first minute, and where they have shown up before: Cutouts reads
a Solana token's first minute and places its buyers on a map of {dataset_tokens} tokens linked by shared wallets.

**Who it is for.** Anyone looking at a new Solana token's holder and buy counts and wanting to know what stands behind
them: researchers, journalists, listing reviewers, and traders doing their own checks. The check shows what was
observed for one token, with the evidence one click away.

**What you can do.**
- Paste a token address. The check returns its first-minute buyers, how many of them are regulars and which pool
  (with how many read launches that pool was seen on), the share of its first-minute buys under $1 next to core 1's,
  how many buys were under one cent, how many of its top traders and holders
  are regulars, a name check against CoinGecko's listed coins, liquidity on the SOL, USDC or USDT side next to the
  reported figure, and its last day with $1 or more of trading. A launch timeline shows every first-minute buy, pool
  wallets in colour, next to a typical core 1 launch.
- Open the map: {cores} cores (groups of tokens tied together by the same wallets) over {dataset_tokens} tokens. Each
  core shows its launch badge ("launch pattern confirmed", "not confirmed", "not checked"), the numbers behind it, its
  regulars and its family.
- Download the regulars ({pool_wallets_distinct} distinct wallets) with a data dictionary.
- Read the methods page: how the map, the pools and the badge were made, and what did and did not hold up.

**How CoinGecko is used.** The pool listing (megafilter) gave the sample of {dataset_tokens} Solana pools; top traders
and top holders gave the wallet lists the map is built from; daily candles, pool composition (liquidity by side),
token info, the coins list and markets gave outcomes, sellable liquidity, developer addresses and borrowed names; the
trades endpoint is the live check's fallback for the first minute of a token under 24 hours old. CoinGecko's own fields also
turned up a finding: of {vol24_positive} tokens with a positive saved 24-hour volume, {vol24_stale} had no trading in
the 1 Dec daily candle.

**How Solana is used.** CoinGecko's trades cover only the last 24 hours, so launches were read from the chain: every
transaction of {launch_tokens_read} sampled tokens' mints and pools, the first 60 seconds of each, the creator's first
sell, and where buyers got their first SOL ({rpc_calls} RPC calls). With the local server, the live check reads a
token's first minute in a few calls with an ascending-order RPC method (up to 1,000 successful first-minute
transactions); the hosted copy answers the dataset's tokens from the 2 Dec snapshot.

**Method and limits.** Tokens are linked when 3 or more of the same wallets appear in both tokens' top-trader or
top-holder lists, after removing {hubs} hub wallets; cores are groups that stay together in 8 of 10 community-detection
runs. A core's launch badge reads "launch pattern confirmed" when at least 25% of its first-minute buyers return across
its read launches and its median first-minute buy is under $1 ({launch_confirmed} cores). An out-of-sample check on
tokens never read before: tokens whose top lists hold 5 or more regulars had a median of {holdout_A_pool_buyers}
regulars among {holdout_A_buyers} first-minute buyers; tokens created at the same time with no regular in their
lists had {holdout_B_pool_buyers}. {holdout_A_same_core} of the 100 tokens in the first group belong to the core whose
pool they matched, so this shows that regulars in top lists go with regulars at launch, not that the pools
predict other groups' tokens.{CENSUS_SENTENCE} Limits: the listing returns
only pools that traded recently, so long-dead tokens are missing; wallet lists are top lists at the pull, not every
wallet; launches were read only for tokens with 2,000 or fewer transactions. An out-of-time test found that belonging
to a group does not predict how a token ends: {oot_matched_share_round} of newer tokens matched an older group and
matched tokens did not end worse; among tokens with similar wallet counts they had more trading days ({oot_band_days})
but lower volume ({oot_band_vol24} in the first 24 hours). That test covers any group, not only confirmed pools. Past
patterns, not a prediction or a recommendation.
"""

VIDEO = """# 3-minute video script

| time | on screen | voice |
|---|---|---|
| 0:00-0:15 | Landing page: the check box with three example tokens | "A token shows hundreds of buyers in its first minute. Cutouts checks who they were: for the {dataset_tokens} tokens on the map here, and for any Solana token with the local server." |
| 0:15-0:50 | Click the first example: the result card fills in; the launch timeline with regulars in colour; core 1's typical launch beside it | "First minute: who bought, how many are regulars, wallets seen together across launches of the same group, and how many buys were under a dollar. Here is a typical launch from the general crowd for comparison." |
| 0:50-1:10 | Same card: top traders and holders line, name check, sellable liquidity next to the reported figure, last $1 day | "The same regulars in its top lists, whether its name belongs to a different listed coin, how much liquidity sits on the SOL side, and when it last traded for a dollar or more." |
| 1:10-1:40 | Click the pool link: the map zooms to the core; the panel shows the badge and the numbers behind it, core 1's numbers beside them | "This is the evidence: {dataset_tokens} tokens, placed by shared wallets. In this core at least a quarter of the first-minute buyers return on two or more read launches and the median first-minute buy is under a dollar, so it carries the badge." |
| 1:40-2:05 | Colour by family; zoom out over the islands; open the downloadable pools file | "{families} families of cores. The pools are a download, with a data dictionary." |
| 2:05-2:35 | Methods page: the bot check and the 84% sentence | "Does it match holder and buy bots? Here is what matched and what did not. And belonging to a group does not predict how a token ends: {oot_matched_share_round} of newer tokens matched an older group and did not end worse, though among tokens with similar wallet counts they traded less." |
| 2:35-3:00 | README: CoinGecko endpoints table, Solana section; "Data provided by CoinGecko" | "Built on CoinGecko's on-chain API and the Solana chain. Past patterns, not a prediction or a recommendation." |
"""

POSTS = """# Four short posts (drafts; nothing posted)

## 1. First look
I mapped {dataset_tokens} Solana tokens by the wallets that trade and hold them. Tokens sharing wallets sit together,
and the map breaks into {cores} islands. In some of them the same wallets keep turning up in the first minute of
launch after launch. Cutouts checks a token against them. Data provided by CoinGecko.

## 2. The finding that turned out wrong
Early on: "{related_pairs_raw} pairs of islands share 5 or more token names." It looked like copycat launches. Then
the baseline: shuffle tokens between islands at random, keeping sizes, 200 times. Random islands shared names more
often ({related_pairs_shuffled} pairs on average). The list now keeps only the {related_pairs} pairs above their own
99th percentile; about {related_pairs_chance} would pass by chance.

## 3. The launch pattern
In {launch_confirmed} islands, at least a quarter of the first-minute buyers return on two or more read launches,
and the buys are small: median first-minute buy {launch_confirmed_median_buy}, against {core1_median_buy} in the
general crowd. Those wallets
form each island's regulars. Out of sample (same islands): on tokens never read before whose top lists hold 5 or more regulars,
the median first minute had {holdout_A_pool_buyers} regulars among {holdout_A_buyers} buyers; tokens created at the
same time without them had {holdout_B_pool_buyers}. The check tells you how many regulars a token's first minute holds.

## 4. Submission day
Cutouts is in for CoinGecko's Long Tail hackathon: see who bought a token's first minute, and where they have shown
up before, on a map of {dataset_tokens} Solana tokens. Paste a token, see what was observed. Past patterns, not a prediction or a
recommendation.
"""

NOTE = """# Note to CoinGecko about the 24h volume field (draft; not sent)

Hello CoinGecko team,

While building a map of Solana tokens with the on-chain API (Analyst plan), we compared the saved 24-hour volume
field of the token records (/onchain/networks/solana/tokens/multi, pulled 2 Dec 2026) with the daily candles of the
same tokens' pools (/onchain/networks/solana/pools/{{pool}}/ohlcv/day).

Of {vol24_positive} tokens whose saved 24-hour volume was above zero, {vol24_stale} had no trading at all in the 1 Dec
daily candle of their listing pool or migrated pool. The 24h figure seems to keep a last non-zero value for pools that
have stopped trading. Details and scripts: research/mapfix.md (section A) in our repository.

If that is expected behaviour, a note in the docs would help; if not, we hope the numbers are useful. Thank you for the
API: it made the project possible.
"""


def census_sentence():
    if "census_flagged_share" in FACTS:
        return (" A one-day census of new pools: " + FACTS["census_flagged_share"]["text"] + " of launches whose first minute"
                " could be read had 20 or more first-minute buys under one cent, and " + FACTS["census_overlap_share"]["text"]
                + " of those had 5 or more first-minute buyers from one known core's regulars.")
    return ""


def fill(t, missing):
    t = t.replace("{CENSUS_SENTENCE}", census_sentence())
    def rep(m):
        k = m.group(1)
        if k in FACTS:
            return FACTS[k]["text"]
        missing.add(k)
        return f"[missing: {k}]"
    return re.sub(r"(?<!\{)\{([A-Za-z0-9_]+)\}(?!\})", rep, t).replace("{{", "{").replace("}}", "}")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    missing = set()
    for name, t in [("submission.md", SUBMISSION), ("video-script.md", VIDEO), ("posts.md", POSTS),
                    ("note-to-coingecko.md", NOTE)]:
        (OUT / name).write_text(fill(t, missing), encoding="utf-8")
    print(f"wrote {OUT}: 4 drafts; missing facts: {sorted(missing)}")
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
