"""Writes research/mapfix.md (numbers only) from the fix-round outputs."""
import collections
import json
import pathlib
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

OUT = C.ROOT / "research" / "mapfix.md"


def n(x):
    return f"{x:,}" if isinstance(x, int) and not isinstance(x, bool) else str(x)


def pct(x):
    return "" if x is None or x != x else f"{100 * x:.1f}%"


def usd(x):
    if x is None or x != x:
        return ""
    return f"${x:,.0f}" if abs(x) >= 100 else (f"${x:.2f}" if abs(x) >= 0.01 else f"${x:.2g}")


def main():
    J = {k: C.load_json(f"{k}.json") for k in ("f1b", "f2", "f3", "f4", "f4b", "f5", "f6", "f7")}
    led = C.load_json("api_calls_fix.json")
    rl = C.load_json("runlog.json")
    tok = pd.read_parquet(C.DER / "tokens.parquet")
    cores = pd.read_parquet(C.DER / "cores.parquet")
    subs = pd.read_parquet(C.DER / "subcores.parquet")
    ls = pd.read_parquet(C.DER / "launch_sample.parquet")
    alog = (C.DER / "fix_A.log").read_text(encoding="utf-8").strip().splitlines()
    L = []
    w = L.append
    w("# Token map: fix round")
    w("")
    w("Scripts: analysis/fixapi.py, f0_probe*.py, f1_ohlcv.py, f1b_activity.py, f2_liquidity.py, f3_borrowed.py, f4_launch.py, f4b_linking.py, "
      "f5_sample.py, f6_related.py, f7_final.py, f8_report.py. Numbers only.")
    w("")
    w(f"API calls (ledger data/derived/api_calls_fix.json): **{n(led['calls_total'])}** of 60,000, retries included. Per part: "
      + "; ".join(f"{k} {n(v['calls'])} (statuses {v['statuses']}, retries {v['retries']})" for k, v in led["parts"].items()) + ".")
    w("")
    w("Rates: part A 350 calls/min (detached Windows process); parts B and D 45/min; parts C and E 5/min; probes 30/min; "
      "the small parts ran one after another next to part A, so all processes together stayed at or under 400/min.")
    w("")

    # ---------------- A
    a = J["f1b"]
    w("## A. Real activity (daily OHLCV)")
    w("")
    w("Endpoint test on 3 tokens that moved from the pump-fun bonding curve to pumpswap (data/raw/probe/a_*):")
    w("")
    w("| token | token-level endpoint | bonding-curve pool | pumpswap pool |")
    w("|---|---|---|---|")
    w("| 5Bqnv7Wt...pump | 3 days, 12-01 to 12-03, $172,546 | 1 day, 12-01, $54,454 | 3 days, 12-01 to 12-03, $172,546 |")
    w("| CaJY5b6N...pump | 2 days, 10-17 and 12-01, $6,741 | 2 days, 10-17 and 12-01, $6,741 | 2 days, 12-01 and 12-03, $7,081 |")
    w("| HSjStsku...pump | 3 days, 12-01 to 12-03, $224,728 | 15 days, 10-26 to 12-01, $74,518 | 3 days, 12-01 to 12-03, $224,728 |")
    w("")
    w("The token-level endpoint returned exactly one pool's candles (the pumpswap pool for two tokens, the curve pool for one), so it does not "
      "cover a token across graduation. Used instead: the pool-level endpoint /onchain/networks/solana/pools/{pool}/ohlcv/day?limit=1000&currency=usd "
      "on the listing pool of every token, plus the launchpad's migrated destination pool where the launch completed and that pool differs "
      "from the listing pool; the two are summed per day.")
    w("")
    w(f"Part A run: {alog[0][25:] if alog else ''}  ")
    w(f"{alog[-1][25:] if alog else ''}")
    w("")
    w(f"Listing-pool OHLCV statuses: {a['listing_ohlcv_status']}; tokens with second-pool candles: {n(a['tokens_with_second_pool_candles'])}.")
    w("")
    w("Definitions (daily candles, UTC days; 'as of the pull' = days up to 2026-12-01, since the listing was fetched 2026-12-02 00:20-01:00 UTC):")
    w("")
    w("- first_trade_day / last_trade_day / active_days: first, last and number of days with volume > 0")
    w("- vol_first_24h_usd: volume of the creation UTC day plus the next UTC day (daily candles cannot cut at 24 hours; this covers the first 24 hours and up to 24 hours more)")
    w("- vol_lifetime_usd: all volume up to 2026-12-01; vol_7d_before_pull_usd: 2026-11-25 to 2026-12-01")
    w("- 24 hours before the pull: approximated by the 2026-12-01 candle (00:00-24:00 UTC; the listing fetch was 20-60 minutes later)")
    w("- activity_status: within_7d (last trade 2026-11-25 or later), within_30d (2026-11-02 to 2026-11-24), older, no_trades, no_data")
    w("- *_1usd columns: the same, counting only days with at least $1 of volume")
    w("")
    w("| activity_status | any volume | $1+ days only |")
    w("|---|---|---|")
    for k in ("within_7d", "within_30d", "older", "no_trades", "no_data"):
        w(f"| {k} | {n(a['activity_status'].get(k, 0))} | {n(a['activity_status_1usd'].get(k, 0))} |")
    w("")
    w(f"Tokens whose last trading day had under $1 of volume: {n(a['last_trade_day_volume_lt_1usd'])}. Most common last trading days: "
      + ", ".join(f"{k} ({n(v)})" for k, v in a["last_trade_day_top"].items()) + ".")
    w("")
    act = pd.read_parquet(C.DER / "activity.parquet", columns=["last_trade_day", "last_trade_day_volume_usd", "activity_status_1usd"])
    top_day = max(a["last_trade_day_top"], key=a["last_trade_day_top"].get)
    m = act["last_trade_day"].astype(str).str[:10] == top_day
    v = act.loc[m, "last_trade_day_volume_usd"]
    s1 = act.loc[m, "activity_status_1usd"].value_counts()
    w(f"{top_day} is the last trading day of {n(int(m.sum()))} tokens; their volume that day: median {usd(v.median())}, p90 {usd(v.quantile(.9))}, "
      f"under $1 for {n(int((v < 1).sum()))}. The same tokens on the $1 basis: "
      + ", ".join(f"{k} {n(int(s1.get(k, 0)))}" for k in ("within_7d", "within_30d", "older", "no_trades")) + ".")
    w("")
    vv = a["vol24_vs_dec1_candle"]
    w("Saved vol24 (pool record at the listing) against the 2026-12-01 candle:")
    w("")
    w("| | tokens |")
    w("|---|---|")
    w(f"| compared (OHLCV available) | {n(vv['tokens_compared'])} |")
    w(f"| saved vol24 > 0 | {n(vv['vol24_gt0'])} |")
    w(f"| **saved vol24 > 0 and no volume on 2026-12-01** | **{n(vv['vol24_gt0_and_dec1_eq0'])}** |")
    w(f"| saved vol24 = 0 and volume on 2026-12-01 | {n(vv['vol24_eq0_and_dec1_gt0'])} |")
    w(f"| both > 0 / both 0 | {n(vv['both_gt0'])} / {n(vv['both_eq0'])} |")
    w("")
    w(f"Active days median {a['active_days']['median']} (p90 {a['active_days']['p90']}), tokens with one active day {n(a['active_days']['one_day_only'])}; "
      f"life (last - first trade day) median {a['life_days']['median']} days, 0 days for {n(a['life_days']['zero'])}; lifetime volume median "
      f"{usd(a['vol_lifetime_usd']['median'])} (p90 {usd(a['vol_lifetime_usd']['p90'])}); first-24h volume median {usd(a['vol_first_24h_usd']['median'])}; "
      f"tokens with volume in the 7 days before the pull {n(a['vol_7d_before_pull_usd']['gt0'])}.")
    w("")

    # ---------------- B
    b = J["f2"]
    w("## B. Real liquidity")
    w("")
    w("Test (data/raw/probe/b_*): /onchain/networks/solana/pools/{pool} has only reserve_in_usd; with include_composition=true it adds "
      "base_token_balance, base_token_liquidity_usd, quote_token_balance and quote_token_liquidity_usd. /pools/multi/{50 pools}?include_composition=true "
      "returns the same per pool (50 pools per call tested). So the two sides are available and the reserve-vs-FDV fallback was not needed.")
    w("")
    w(f"Main pool per token: {b['main_pool_source']}. {n(b['pools'])} pools in {n(b['batches'])} calls; pools returned {n(b['pools_returned'])}.")
    w("")
    w(f"quote_liquidity_usd = USD liquidity of the SOL, USDC or USDT side. Side found: {b['quote_side_token']}. liquidity_flag: {b['flags']}.")
    q = b["quote_liquidity_usd"]
    w("")
    w(f"Among {n(q['n'])} tokens with a value: zero {n(q['zero'])}, under $100 {n(q['lt_100'])}, under $1,000 {n(q['lt_1000'])}, median {usd(q['median'])}, p90 {usd(q['p90'])}. "
      "Values are as of the part B run (2026-12-03/04), not the pull.")
    w("")

    # ---------------- C
    c = J["f3"]
    w("## C. Borrowed names")
    w("")
    w(f"Top 1,000 coins by market cap (/coins/markets, 4 pages of 250) and /coins/list?include_platform=true: {c['coins_with_solana_address']} of the 1,000 have a "
      f"Solana address; {c['real_coin_tokens_in_sample']} of those addresses are in the sample (not flagged).")
    w("")
    w(f"**Flagged: {n(c['flagged'])} tokens** (normalised name or symbol equal to one of the 1,000 coins, different address). By field: {c['by_field']}.")
    w(f"Symbol-only matches: {n(c['symbol_only_matches'])}; of these the coin symbol has 1-2 characters in {n(c['symbol_only_symbol_len_le_2'])} and 3 characters in "
      f"{n(c['symbol_only_symbol_len_3'])}. Flagged tokens whose matched coin is matched by 100+ sampled tokens: {n(c['flagged_where_coin_matched_by_100plus_tokens'])}.")
    w("")
    w("Most matched coins: " + ", ".join(f"{k} ({v})" for k, v in c["top_matched_coins"][:20]) + ".")
    w("")
    big = cores[cores["tokens"] >= 20]
    w("Per core (cores with 20+ tokens): " + ", ".join(f"{int(r.core_id)}: {int(r.borrowed_name_count)}" for r in big.itertuples()) + ".")
    w("")

    # ---------------- D
    f4, f4b = J["f4"], J["f4b"]
    w("## D. Launch pattern and small trades")
    w("")
    w("Checked first (data/raw/probe/d_*): the trades endpoint (/pools/{pool}/trades) returned only trades from the last 24 hours (at most 300) "
      "with tx_from_address, volume_in_usd, kind and block_timestamp; minute OHLCV is still returned for the launch day of 90-day-old pools but "
      "has no trade counts and no wallets.")
    w("")
    meas = {"launch minutes found": int((ls["launch_minutes_with_volume"] > 0).sum()), "tokens with trades in the last 24 hours": int((ls["recent_trades"] > 0).sum())}
    w(f"Sample: {dict(f4['picked'])} tokens (old cores {f4['groups']['old_cores']}; mid cores {f4['groups']['mid_cores']}; core 1 sub-cores: {len(f4['groups']['core1_subcores'])}).")
    w("")
    w("| measure | measurable? | tokens with data (of 600) |")
    w("|---|---|---|")
    w(f"| seconds between first and last trade on launch day | yes, at minute resolution (minute candles) | {n(meas['launch minutes found'])} |")
    w("| trades in the first 60 seconds | no (minute candles carry volume only; trades cover the last 24 hours) | 0 |")
    w("| distinct wallets in the first 60 seconds | no (same reason) | 0 |")
    w("| share of first-minute buys under $1 | no (same reason) | 0 |")
    w(f"| most recent trades under $1, their dates and wallets | yes, last 24 hours at fetch time (2026-12-04), up to 300 trades | {n(meas['tokens with trades in the last 24 hours'])} |")
    w("")
    w("| group | tokens | launch data | launch-day span median (p25 / p75) | span 0 (one minute) | first-minute volume median | with trades last 24 h | trades last 24 h | of those under $1 | dates of under-$1 trades | wallets making under-$1 trades |")
    w("|---|---|---|---|---|---|---|---|---|---|---|")
    for g in ("old", "mid", "core1"):
        s = ls[ls["group"] == g]
        sp = s["launch_span_seconds"].dropna()
        dates = collections.Counter(d for x in s["recent_small_dates"] for d in json.loads(x))
        wal = set(wv for x in s["recent_small_wallets"] for wv in json.loads(x))
        tr = int(s["recent_trades"].sum())
        w(f"| {g} | {len(s)} | {int(sp.size)} | {sp.median() / 60:.1f} min ({sp.quantile(.25) / 60:.1f} / {sp.quantile(.75) / 60:.1f}) | {int((sp == 0).sum())} | "
          f"{usd(s['launch_first_minute_volume_usd'].median())} | {int((s['recent_trades'] > 0).sum())} | {n(tr)} | "
          f"{n(int(s['recent_under_1usd'].sum()))} ({pct(s['recent_under_1usd'].sum() / tr) if tr else ''}) | "
          f"{', '.join(f'{k} ({v})' for k, v in sorted(dates.items()))} | {n(len(wal))} |")
    w("")
    w("Linking wallets of the old-cohort cores (kept non-hub wallets on 2+ of the core's tokens) against the wallets making the recent under-$1 trades "
      "on the core's sampled tokens. First-minute wallets cannot be measured (see above).")
    w("")
    w("| core | tokens | sampled | sampled with trades last 24 h | linking wallets | under-$1 trade wallets | in both | share of linking wallets among under-$1 traders | share of under-$1 traders that are linking wallets |")
    w("|---|---|---|---|---|---|---|---|---|")
    for r in f4b["cores"]:
        w(f"| {r['core']} | {n(r['core_tokens'])} | {r['sampled_tokens']} | {r['sampled_with_recent_trades']} | {n(r['linking_wallets'])} | {n(r['recent_small_trade_wallets'])} | "
          f"{n(r['overlap'])} | {pct(r['share_of_linking_in_recent_small'])} | {pct(r['share_of_recent_small_that_link'])} |")
    t = f4b["totals"]
    w(f"| all | | | | {n(t['linking_wallets'])} | {n(t['recent_small_trade_wallets'])} | {n(t['overlap'])} | | |")
    w("")

    # ---------------- E
    e = J["f5"]
    w("## E. How the sample was drawn")
    w("")
    w(f"Listing call in the pull (data/scripts/pull.py): `{e['listing_call']}`; 20 pools per page; one-hour absolute windows from 7 to 90 days before "
      "T0 = 2026-12-02 00:19:41 UTC (1,992 windows); a window was listed in full when page 1 held under 20 pools or the estimated total was 100 or fewer, "
      "otherwise random non-overlapping slices were listed (up to 3 pages per slice, until 100 pools or 12 slices). No volume, liquidity or activity filter. "
      "Then /onchain/networks/solana/tokens/multi/{50}?include=top_pools for the first-pool check, the 7-90-day age filter, wSOL and 65 stablecoins excluded, "
      "an even per-window cap (68) and a seeded random draw.")
    w("")
    for l in e["mappull_phase_lines"]:
        w(f"- {l[2:] if l.startswith('- ') else l}")
    w("")
    w("Re-test of the listing call on 3 past windows (page 1, same absolute hour):")
    w("")
    w("| window | start (UTC) | age at T0 (days) | pools now | pools at the pull | same pools | returned pools in the sample | of those with no volume in the 30 days before the re-test |")
    w("|---|---|---|---|---|---|---|---|")
    for r in e["retest"]:
        w(f"| {r['window']} | {r['interval_start'][:16]} | {r['age_at_T0_days']} | {r['pools_returned_now']} | {r['pools_returned_at_pull']} | {r['same_pools']} | "
          f"{r['returned_pools_in_sample']} | {r['returned_sample_pools_without_volume_in_last_30_days']} |")
    w("")
    w("Age at T0, 5-day bins (days): " + ", ".join(f"{k} {n(v)}" for k, v in e["age_bins_5d"].items()) + f" (min {e['age_min_days']}, max {e['age_max_days']}).")
    w("")

    # ---------------- F
    f = J["f6"]
    w("## F. Related cores")
    w("")
    w(f"{f['cores']} cores with 20+ tokens, {n(f['pairs'])} pairs; pairs sharing at least one name or developer: {n(f['pairs_with_any'])}; 5+ shared names: "
      f"{n(f['pairs_names_ge5'])}; 5+ shared developers: {n(f['pairs_devs_ge5'])}. Developer coverage under 50% (token info saved for under half of the tokens): cores "
      f"{f['cores_dev_coverage_lt_50pct']}; all other cores with 20+ tokens have full coverage.")
    w("")
    w(f"<details><summary>All {n(f['pairs_either_ge5'])} pairs with 5+ shared names or developers</summary>")
    w("")
    w("| core | core | shared names | shared developers |")
    w("|---|---|---|---|")
    for r in f["strong_pairs"]:
        w(f"| {r['core_id']} | {r['related_core_id']} | {r['shared_names']} | {r['shared_devs']} |")
    w("")
    w("</details>")
    w("")

    # ---------------- labels
    w("## Labels (rebuilt from parts A-D)")
    w("")
    for r in big.itertuples():
        w(f"- core {r.core_id} ({n(int(r.tokens))}): {r.label}")
    w("")
    w(f"Sub-cores of core 1 with labels: {int((subs['label'] != '').sum())} (in subcores.parquet).")
    w("")

    # ---------------- contract
    f7 = J["f7"]
    w("## Data contract")
    w("")
    w("- tokens.parquet: " + ", ".join(f7["tokens_columns"]))
    w("- cores.parquet: " + ", ".join(f7["cores_columns"]))
    w("- subcores.parquet: " + ", ".join(f7["subcores_columns"]))
    w("- new: data/derived/activity.parquet, liquidity.parquet, borrowed.parquet, launch_sample.parquet, related_cores.parquet")
    w("")

    # ---------------- decisions
    w("## Decisions")
    w("")
    for d in DECISIONS:
        w(f"1. {d}")
    w("")
    w("## Problems")
    w("")
    for p in PROBLEMS:
        w(f"- {p}")
    w("")
    w("Runtime and peak memory (peak working set of the step's main process; part A ran detached, see fix_A.log):")
    w("")
    w("| step | seconds | peak MB | finished (UTC) |")
    w("|---|---|---|---|")
    fr = C.load_json("f2_fetch_runlog.json")
    if fr:
        w(f"| f2_liquidity (fetch run) | {fr['seconds']} | {fr['peak_mb']} | {fr['finished_at']} |")
    for s in ("f1b_activity", "f2_liquidity", "f3_borrowed", "f4_launch", "f4b_linking", "f5_sample", "f6_related", "f7_final"):
        if s in rl:
            w(f"| {s}{' (re-parse, no calls)' if s == 'f2_liquidity' and fr else ''} | {rl[s]['seconds']} | {rl[s]['peak_mb']} | {rl[s]['finished_at']} |")
    tmp = OUT.with_suffix(".md.tmp")
    tmp.write_text("\n".join(L) + "\n", encoding="utf-8")
    tmp.replace(OUT)
    print(f"wrote {OUT} ({len(L)} lines)")


DECISIONS = [
    "Part A endpoint: pool-level daily OHLCV (/onchain/networks/solana/pools/{pool}/ohlcv/day?limit=1000&currency=usd), not the token-level endpoint, because the token-level endpoint returned one pool only and missed bonding-curve history in the 3-token test.",
    "Part A pools: the listing pool of every token (50,000 calls) plus the launchpad's migrated_destination_pool_address where the launch completed and it differs from the listing pool (6,807 calls); a different saved top pool (332 tokens) was not fetched, to stay inside 60,000 calls.",
    "Volumes of the listing and second pool are summed per UTC day.",
    "'As of the pull' = UTC days up to and including 2026-12-01; the 2026-12-02 candle is excluded because most of that day is after the listing fetch.",
    "vol_first_24h_usd = volume of the creation UTC day plus the next UTC day (upper bound for the first 24 hours with daily candles).",
    "24 hours before the pull = the 2026-12-01 candle.",
    "activity_status: within_7d = last trade on or after 2026-11-25; within_30d = 2026-11-02 to 2026-11-24; older = before 2026-11-02; no_trades; no_data. share_active_30d counts within_7d and within_30d together.",
    "A second, $1 basis (days with at least $1 of volume) is kept next to the literal any-volume columns (activity_status_1usd etc.), because many tokens show one day of a few cents long after launch; labels use the $1 basis.",
    "Part B: /pools/multi/{50}?include_composition=true; main pool = migrated destination pool when the launch completed and it differs from the listing pool, else the listing pool; quote_liquidity_usd = the SOL (wSOL), USDC or USDT side; liquidity_flag = 'no SOL/USDC/USDT side' or 'pool not returned' when no value.",
    "Part C: names and symbols normalised to lower-case letters and digits; name matched to name and symbol to symbol; the token's own address equal to the coin's Solana address is not flagged; the reported coin is the one matched on both fields first, then by market-cap rank. 'Very short' = coin symbol of 1-2 characters (3-character symbols reported separately); 'generic' approximated by coins matched by 100+ sampled tokens.",
    "Part D sample: cores with 20+ tokens only; old = median age over 80 days (300 tokens), mid = 25-35 days without core 1 (150), core 1 = its sub-cores of 20+ tokens (150); equal numbers per core (water-filling), seed 42.",
    "Part D launch day = the creation UTC day; minute candles of the listing pool from creation to the end of that day (1-2 calls); span = last minus first minute with volume (minute resolution).",
    "Part D recent trades from the main pool (as in part B); 'small' = volume_in_usd under $1; wallets = tx_from_address.",
    "Linking wallets of a core = kept non-hub (v2 rule) wallets on 2+ of its tokens.",
    "Part E re-test windows: pull windows about 85, 60 and 35 days before T0 that were listed in full with 5-20 pools; inactivity measured on the part A candles of the returned pools that are in the sample, against the re-test date.",
    "Part F: shared names = distinct normalised names in both cores; shared developers from saved token info only; pairs saved in both directions when at least one is shared; related_cores lists pairs with 5+ of either as 'core (names n, devs m)'.",
    "Ledger: one file per part in data/derived/api_calls_fix_parts/ (written only by that part's process) and the aggregate data/derived/api_calls_fix.json; per-part caps add up to under 60,000.",
    "Labels: top DEX and share, median life ($1 basis), share whose last $1+ day is over 30 days before the pull, names reused, borrowed names, launch-day span where sampled. No wording about intent.",
    "cores.parquet carries median_life_days (first to last $1+ day) instead of median_life_minutes: daily candles resolve days only; minute-level launch timing is median_launch_span_minutes from the part D sample.",
    "The site uses the $1 basis (activity_status_1usd for token colours, share_active_7d_1usd in the core list and core panel) and keeps the any-volume columns in the details, because on any volume 49,514 of 50,000 tokens fall in within_7d.",
]
PROBLEMS = [
    "Six probe calls returned 404 because Git Bash rewrote the leading '/' of the API path into a Windows path; they are counted in the ledger. Paths were passed from Python afterwards.",
    "Graduated pools are only known from launchpad_details saved at the pull; tokens without launchpad_details that moved to another pool use the listing pool alone.",
    "Liquidity and recent trades are as of the fix round (2026-12-03/04), not the pull.",
    "The trades endpoint covers only the last 24 hours: launch-minute trades, wallets and buy sizes are not available for any sampled token.",
    "Part A paused for about 8 hours because the PC went into standby: the log line at 52,000 tasks is 2026-12-04 01:33:38 UTC, the next (54,000) is 10:20:20 UTC. "
    "It was stopped at 10:21 UTC with 54,356 of 56,807 files saved and restarted at 21:48 UTC; the restart skipped those 54,356 and fetched 2,451 "
    "(finished 21:56:24 UTC, all 56,807 tokens status 200). No data was lost.",
    "f7_final.py failed on its first run (KeyError 'dex': tokens.parquet already carries dex, and the merge with tokens_base produced dex_x / dex_y); "
    "it now uses the existing column and was rerun.",
]

if __name__ == "__main__":
    main()
