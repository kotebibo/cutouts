"""Number registry for the site: every number the site states in text comes from web/lib/facts.json.

Each fact is recomputed from data/derived (parquet tables where possible, otherwise the summary JSON a step saved in
data/derived), formatted once, and located in the report it comes from (file:line where that exact text appears).
  python -I analysis/n7_facts.py           rebuild web/lib/facts.json
  python -I analysis/n7_facts.py --check   recompute every fact and compare with web/lib/facts.json and its report line;
                                           exit 1 on any mismatch (used by `npm run verify`)
No API or RPC calls.
"""
import json
import math
import pathlib
import re
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

ROOT = C.ROOT
OUT = ROOT / "web" / "lib" / "facts.json"
D = C.DER
CUTOFF_30D = pd.Timestamp("2026-11-02", tz="UTC")


def J(name):
    return json.loads((D / name).read_text(encoding="utf-8"))


# ---------- formatting (one rule for the whole site; see the number-formatting notes in web/README.md)
def fint(x):
    return "n/a" if x is None else f"{int(round(x)):,}"


def fpct(x, d=1):
    return "n/a" if x is None else f"{100 * x:.{d}f}%"


def fusd(x):
    if x == 0:
        return "$0"
    if abs(x) >= 1000:
        return f"${x:,.0f}"
    if abs(x) >= 1:
        return f"${x:,.2f}"
    d = max(2, -math.floor(math.log10(abs(x))) + 1)
    return f"${x:.{d}f}"


def fsigned_usd(x):
    return ("-" if x < 0 else "+") + fusd(abs(x))


def fdec(x, d=2):
    return f"{x:.{d}f}"


def fsol(x):
    return f"{x:.2g} SOL" if x < 0.01 else f"{x:.3f} SOL"


def fdays(x):
    return f"{x:.1f} days"


def B(*path):
    d = J("bots.json")
    for k in path:
        d = d[k]
    return d


def matched(flag):
    return "matched" if flag else "did not match"


# ---------- recompute helpers (cached)
_c = {}


def tokens():
    if "t" not in _c:
        _c["t"] = pd.read_parquet(D / "tokens.parquet", columns=["token_address", "linked", "stable_core_id", "creation_time",
                                                                 "vol24_usd", "borrowed_name"])
    return _c["t"]


def cores():
    if "c" not in _c:
        _c["c"] = pd.read_parquet(D / "cores.parquet", columns=["core_id", "tokens", "merged_into", "borrowed_name_count"])
    return _c["c"]


def activity():
    if "a" not in _c:
        _c["a"] = pd.read_parquet(D / "activity.parquet", columns=["token_address", "last_trade_day", "last_trade_day_volume_usd"])
    return _c["a"]


def in30():
    return pd.to_datetime(tokens()["creation_time"], utc=True) >= CUTOFF_30D


def nov25():
    a = activity()
    return a[a["last_trade_day"].astype(str).str[:10] == "2026-11-25"]


def _core_liq(c):
    if "liq" not in _c:
        _c["liq"] = pd.read_parquet(D / "tokens.parquet", columns=["stable_core_id", "reserve_usd", "quote_liquidity_usd"])
    t = _c["liq"]
    return t[t["stable_core_id"] == c]


def _regular_top():
    lb = pd.read_parquet(D / "launch_buys.parquet")
    pw = set(pd.read_parquet(D / "wallet_pools.parquet")["wallet"])
    per = lb.groupby("wallet").agg(launches=("token", "nunique"), med=("usd", "median"))
    return per[per.index.isin(pw)].sort_values(["launches", "med"], ascending=[False, True]).iloc[0]


def oot():
    if "o" not in _c:
        _c["o"] = pd.read_parquet(D / "oot" / "test_tokens.parquet")
    return _c["o"]


def launch():
    if "l" not in _c:
        _c["l"] = pd.read_parquet(D / "launch_cores.parquet")
    return _c["l"]


def lrow(c):
    l = launch()
    return l[l["core_id"] == c].iloc[0]


def band_overall(measure):
    return J("oot/proof3.json")["wallet_count_bands"]["overall_band_and_age_adjusted"][measure]["diff"]


# key: (recompute, formatter, source report, regex the source line must also match[, formatter of the report form])
FACTS = {
    "dataset_tokens": (lambda: len(tokens()), fint, "research/mapproof.md", r"Solana pools created 7 to 90 days"),
    "tokens_30d": (lambda: int(in30().sum()), fint, "research/mapproof.md", r"tokens in view"),
    "cores": (lambda: int(cores()["merged_into"].isna().sum()), fint, "research/mapproof.md", r"cores with 0 tokens in view"),
    "cores_zero_30d": (lambda: int((~cores().loc[cores()["merged_into"].isna(), "core_id"].isin(
        tokens()[in30()]["stable_core_id"].dropna().astype(int))).sum()), fint, "research/mapproof.md", r"cores with 0 tokens in view"),
    "linked_tokens": (lambda: int(tokens()["linked"].sum()), fint, "research/mapproof.md", r"linked tokens"),
    "hubs": (lambda: int(np.load(D / "hubs_v2.npy").sum()), fint, "research/maprefine.md", r"Hubs \(v2\)"),
    "links": (lambda: int(len(np.load(D / "links_v2.npz")["i"])), fint, "research/maprefine.md", r"^\| 500 \|"),
    "ari_500_250": (lambda: [p for p in J("sens.json")["pairs"] if (p["a"], p["b"]) == (500, 250)][0]["ari_on_those"],
                    lambda x: fdec(x, 4), "research/maprefine.md", r"500 vs 250"),
    "ari_500_1000": (lambda: [p for p in J("sens.json")["pairs"] if (p["a"], p["b"]) == (500, 1000)][0]["ari_on_those"],
                     lambda x: fdec(x, 4), "research/maprefine.md", r"500 vs 1000"),
    "nov25_tokens": (lambda: len(nov25()), fint, "research/mapfix.md", r"last trading day"),
    "nov25_median_usd": (lambda: float(nov25()["last_trade_day_volume_usd"].median()), lambda x: f"${x:.2f}", "research/mapfix.md", r"last trading day"),
    "vol24_positive": (lambda: int((tokens()["vol24_usd"] > 0).sum()), fint, "research/mapfix.md", r"vol24|24h"),
    "vol24_stale": (lambda: J("f1b.json")["vol24_vs_dec1_candle"]["vol24_gt0_and_dec1_eq0"], fint, "research/mapfix.md", r"no volume on 2026-12-01"),
    "borrowed_tokens": (lambda: int(tokens()["borrowed_name"].fillna(False).astype(bool).sum()), fint, "research/mapfix.md", r"Flagged"),
    "borrowed_core": (lambda: int(cores().sort_values(["borrowed_name_count", "core_id"], ascending=[False, True])
                                  .query("core_id != 1")["core_id"].iloc[0]), fint, "research/mapfix.md", r"Per core \(cores with 20\+"),
    "borrowed_core_count": (lambda: int(cores().set_index("core_id").loc[12, "borrowed_name_count"]), fint, "research/mapfix.md", r"Per core"),
    "related_pairs": (lambda: J("proof2.json")["pairs_above_p99"], fint, "research/mapproof.md", r"above their own shuffled 99th"),
    "related_pairs_chance": (lambda: J("proof2.json")["shuffled_pairs_above_p99_mean"], lambda x: f"{x:.1f}", "research/mapproof.md", r"above their own shuffled 99th"),
    "oot_test_tokens": (lambda: int(len(oot())), fint, "research/mapproof.md", r"^\| Test tokens"),
    "oot_matched": (lambda: int((oot()["matched"] == "matched").sum()), fint, "research/mapproof.md", r"Matched"),
    "oot_matched_share": (lambda: float((oot()["matched"] == "matched").mean()), fpct, "research/mapproof.md", r"Matched"),
    "oot_matched_share_round": (lambda: float((oot()["matched"] == "matched").mean()), lambda x: fpct(x, 0), "research/mapproof.md", r"Matched", fpct),
    "oot_band_days": (lambda: band_overall("days_1usd"), lambda x: ("+" if x >= 0 else "") + f"{x:.2f}", "research/mapproof.md", r"all bands"),
    "oot_band_vol24": (lambda: band_overall("vol_first_24h"), fsigned_usd, "research/mapproof.md", r"all bands"),
    "oot_band_lifetime": (lambda: band_overall("vol_lifetime"), fsigned_usd, "research/mapproof.md", r"all bands"),
    "nov25_chain_wallets": (lambda: J("proof1.json")["totals"]["nov25_distinct_wallets_total"], fint, "research/mapproof.md", r"Distinct wallets with 2026-11-25"),
    "nov25_chain_trades": (lambda: J("proof1.json")["totals"]["nov25_trades_total"], fint, "research/mapproof.md", r"Distinct wallets with 2026-11-25"),
    "age_80_90_tokens": (lambda: int(((pd.Timestamp("2026-12-02 00:19:41", tz="UTC") - pd.to_datetime(tokens()["creation_time"], utc=True))
                                      .dt.total_seconds() / 86400).between(80, 90, inclusive="left").sum()), fint,
                         "research/review-2026-12-05-fix-round.md", r"80 to 90 days old"),
    "pool_wallets_total": (lambda: J("n2.json")["pool_wallets_total"], fint, "research/launchmap.md", r"^Pool wallets"),
    "pool_wallets_distinct": (lambda: J("n2.json")["pool_wallets_distinct"], fint, "research/launchmap.md", r"^Pool wallets"),
    "pool_wallets_seen_at_launch": (lambda: J("n2.json")["pool_wallets_seen_at_launch"], fint, "research/launchmap.md", r"^Pool wallets"),
    "related_pairs_raw": (lambda: J("proof2.json")["pairs_ge5_real"], fint, "research/mapproof.md", r"pairs sharing 5\+ names"),
    "related_pairs_shuffled": (lambda: J("proof2.json")["pairs_ge5_shuffled_mean"], lambda x: f"{x:,.1f}", "research/mapproof.md", r"pairs sharing 5\+ names"),
    "bots_top5_share": (lambda: B("amounts", "confirmed_pooled", "top5_share"), fpct, "research/launchmap.md", r"5 most common exact amounts"),
    "bots_core1_top5_share": (lambda: B("amounts", "core1", "top5_share"), fpct, "research/launchmap.md", r"5 most common exact amounts"),
    "bots_median_sol": (lambda: B("amounts", "confirmed_pooled", "median_sol"), fsol, "research/launchmap.md", r"median first-minute buy"),
    "bots_core1_median_sol": (lambda: B("amounts", "core1", "median_sol"), fsol, "research/launchmap.md", r"median first-minute buy"),
    "bots_under_0001_sol": (lambda: B("amounts", "confirmed_pooled", "share_under_0_001_sol"), fpct, "research/launchmap.md", r"under 0.001 SOL"),
    "bots_core1_under_0001_sol": (lambda: B("amounts", "core1", "share_under_0_001_sol"), fpct, "research/launchmap.md", r"under 0.001 SOL"),
    "bots_age_median": (lambda: B("ages", "pool_wallets_seen_at_launch", "median_days"), fdays, "research/launchmap.md", r"median wallet age"),
    "bots_core1_age_median": (lambda: B("ages", "core1_buyers_not_in_a_pool", "median_days"), fdays, "research/launchmap.md", r"median wallet age"),
    "bots_age_p25": (lambda: B("ages", "pool_wallets_seen_at_launch", "p25_days"), lambda x: f"{x:.1f}", "research/launchmap.md", r"25th to 75th"),
    "bots_age_p75": (lambda: B("ages", "pool_wallets_seen_at_launch", "p75_days"), fdays, "research/launchmap.md", r"25th to 75th"),
    "bots_age_under_1d": (lambda: B("ages", "pool_wallets_seen_at_launch", "share_under_1d"), fpct, "research/launchmap.md", r"under 1 day old"),
    "bots_sold_share": (lambda: B("sold", "pool_wallets", "share_ever_sold"), fpct, "research/launchmap.md", r"ever sold"),
    "bots_core1_sold_share": (lambda: B("sold", "core1_first_minute_buyers", "share_ever_sold"), fpct, "research/launchmap.md", r"ever sold"),
    "bots_match_amounts": (lambda: B("matched", "fixed_tiny_amounts"), matched, "research/launchmap.md", r"fixed tiny amounts"),
    "bots_match_fresh": (lambda: B("matched", "fresh_wallets"), matched, "research/launchmap.md", r"fresh wallets"),
    "bots_match_sells": (lambda: B("matched", "never_selling"), matched, "research/launchmap.md", r"never selling"),
    "holdout_A_same_core": (lambda: J("holdout.json")["A"]["same_core_as_pool"], fint, "research/launchmap.md", r"belong to the core whose pool they matched"),
    "holdout_read_A": (lambda: J("holdout.json")["A"]["read"], fint, "research/launchmap.md", r"^\| tokens read \|"),
    "holdout_read_B": (lambda: J("holdout.json")["B"]["read"], fint, "research/launchmap.md", r"^\| tokens read \|"),
    "holdout_A_buyers": (lambda: J("holdout.json")["A"]["median_buyers"], lambda x: f"{x:,.1f}", "research/launchmap.md", r"median first-minute buyers \|"),
    "holdout_B_buyers": (lambda: J("holdout.json")["B"]["median_buyers"], lambda x: f"{x:,.1f}", "research/launchmap.md", r"median first-minute buyers \|"),
    "holdout_A_pool_buyers": (lambda: J("holdout.json")["A"]["median_pool_buyers"], lambda x: f"{x:,.1f}", "research/launchmap.md", r"median pool wallets among"),
    "holdout_B_pool_buyers": (lambda: J("holdout.json")["B"]["median_pool_buyers"], lambda x: f"{x:,.1f}", "research/launchmap.md", r"median pool wallets among"),
    "holdout_A_5plus": (lambda: J("holdout.json")["A"]["share_tokens_5plus_pool_buyers"], fpct, "research/launchmap.md", r"tokens with 5\+ pool wallets"),
    "holdout_B_5plus": (lambda: J("holdout.json")["B"]["share_tokens_5plus_pool_buyers"], fpct, "research/launchmap.md", r"tokens with 5\+ pool wallets"),
    "holdout_A_pool_share": (lambda: J("holdout.json")["A"]["median_pool_share_of_buyers"], fpct, "research/launchmap.md", r"median share of first-minute buyers that are pool"),
    "holdout_B_pool_share": (lambda: J("holdout.json")["B"]["median_pool_share_of_buyers"], fpct, "research/launchmap.md", r"median share of first-minute buyers that are pool"),
    "core12_reported_reserve": (lambda: float(_core_liq(12)["reserve_usd"].median()), fusd, "research/launchmap.md", r"^\| 12 \|"),
    "core12_sellable": (lambda: float(_core_liq(12)["quote_liquidity_usd"].fillna(0).median()), fusd, "research/launchmap.md", r"^\| 12 \|"),
    "core12_sellable_under_100": (lambda: float((_core_liq(12)["quote_liquidity_usd"].fillna(0) < 100).mean()), fpct, "research/launchmap.md", r"^\| 12 \|"),
    "regular_top_launches": (lambda: int(_regular_top()["launches"]), fint, "research/launchmap.md", r"^Regulars"),
    "regular_top_median_buy": (lambda: float(_regular_top()["med"]), fusd, "research/launchmap.md", r"^Regulars"),
    "hero_buys": (lambda: J("hero_helicorder.json")["buys"], fint, "research/launchmap.md", r"^Those launches"),
    "hero_regular_share": (lambda: J("hero_helicorder.json")["share_buys_by_regulars"], fpct, "research/launchmap.md", r"^Those launches"),
    "hero_wallet_second": (lambda: J("hero_helicorder.json")["wallet_median_second"], lambda x: f"{x:.0f}", "research/launchmap.md", r"^Those launches"),
    "launch_cores_read": (lambda: int((launch()["tokens_read"] > 0).sum()), fint, "research/launchmap.md", r"Cores with tokens read"),
    "launch_tokens_read": (lambda: int(launch()["tokens_read"].sum()), fint, "research/launchmap.md", r"Tokens read"),
    "launch_skipped": (lambda: int(launch()["skipped_over_2000"].fillna(0).sum()), fint, "research/launchmap.md", r"skipped"),
    "launch_confirmed": (lambda: int((launch()["launch_badge"] == "confirmed").sum()), fint, "research/launchmap.md", r"Confirmed:"),
    "launch_not_confirmed": (lambda: int((launch()["launch_badge"] == "not confirmed").sum()), fint, "research/launchmap.md", r"not confirmed:"),
    "launch_not_checked": (lambda: int((launch()["launch_badge"] == "not checked").sum()), fint, "research/launchmap.md", r"not checked:"),
    "launch_confirmed_median_buy": (lambda: J("n2.json")["confirmed_pooled_median_buy_usd"], fusd, "research/launchmap.md", r"pooled"),
    "core1_median_buy": (lambda: float(lrow(1)["median_buy_usd"]), fusd, "research/launchmap.md", r"^\| 1 \|"),
    "core1_share_under_1usd": (lambda: float(lrow(1)["share_buys_under_1usd"]), fpct, "research/launchmap.md", r"^\| 1 \|"),
    "core1_share_recurring": (lambda: float(lrow(1)["share_buyers_recurring"]), fpct, "research/launchmap.md", r"^\| 1 \|"),
    "core1_tokens_read": (lambda: int(lrow(1)["tokens_read"]), fint, "research/launchmap.md", r"^\| 1 \|"),
    # 15 Dec: both launch-read ledgers (night task 1 and analysis/n22_launch_rest.py)
    "rpc_calls": (lambda: J("rpc_calls.json")["calls"] + (J("rpc_calls_rest.json") or {"calls": 0})["calls"], fint,
                  "research/launchmap.md", r"Solana RPC ledger"),
    "families": (lambda: J("n3.json")["families"], fint, "research/launchmap.md", r"^Families:"),
    "families_cores": (lambda: J("n3.json")["cores_in_families"], fint, "research/launchmap.md", r"^Families:"),
    "families_tokens": (lambda: J("n3.json")["tokens_in_families"], fint, "research/launchmap.md", r"^Families:"),
}


# census facts exist only once analysis/n12_census.py has run
if (D / "census.json").exists():
    _cz = J("census.json")
    FACTS.update({
        "census_probe_pools": (lambda: J("census.json")["probe"]["pools"], fint, "research/launchmap.md", r"^Probe:"),
        "census_probe_recovered": (lambda: J("census.json")["probe"]["recovered"], fint, "research/launchmap.md", r"^Probe:"),
        "census_probe_share": (lambda: J("census.json")["probe"]["share_recovered"], fpct, "research/launchmap.md", r"^Probe:"),
    })
    if not _cz.get("stopped"):
        FACTS.update({
            "census_recovered": (lambda: J("census.json")["census"]["recovered"], fint, "research/launchmap.md", r"^Census:"),
            "census_flagged": (lambda: J("census.json")["census"]["with_20plus_sub_cent_first_minute_buys"], fint, "research/launchmap.md", r"^Census:"),
            "census_flagged_share": (lambda: J("census.json")["census"]["share_of_recovered"], fpct, "research/launchmap.md", r"^Census:"),
            "census_overlap": (lambda: J("census.json")["census"]["of_those_overlapping_a_pool_5plus"], fint, "research/launchmap.md", r"^Census:"),
            "census_overlap_share": (lambda: J("census.json")["census"]["share_of_flagged"], fpct, "research/launchmap.md", r"^Census:"),
        })


# fee study (analysis/n15_fee.py; research/reframe.md section 4)
def _fee_facts():
    rows = {"pump_before": r"^\| Pump\.fun, 20-30 Nov", "pump_after": r"^\| Pump\.fun, 6-8 Dec",
            "other_before": r"^\| Meteora DBC, 20-30 Nov", "other_after": r"^\| Meteora DBC, 6-8 Dec"}
    out = {}
    for g, pat in rows.items():
        out[f"fee_{g}_sampled"] = (lambda g=g: J("fee.json")["groups"][g]["sampled"], fint, "research/reframe.md", pat)
        out[f"fee_{g}_read"] = (lambda g=g: J("fee.json")["groups"][g]["status"]["read"], fint, "research/reframe.md", pat)
        for m, k in (("sub_cent", "share_20plus_sub_cent"), ("under_1usd", "share_20plus_under_1usd")):
            for part in ("share", "lo", "hi"):
                out[f"fee_{g}_{m}_{part}"] = (lambda g=g, k=k, part=part: J("fee.json")["groups"][g][k][part], fpct,
                                              "research/reframe.md", pat)
    return out


# funding studies (analysis/n16_funding.py, n19_funding2.py; research/funding2.md, written by analysis/n19c_report.py)
def _f2(c, k):
    return J("funding2.json")["step2"][str(c)]["all"][k]


def _site_groups():
    return json.loads((ROOT / "web" / "public" / "data" / "funding.json").read_text(encoding="utf-8"))["groups"]


def _spread(full=True):
    """Top-three shares of the first-study groups whose funding is not concentrated (web/public/data/funding.json, the
    rule of analysis/n19c_report.py); full: only those with the whole sample traced (15 Dec: group 115 has 4 regulars)."""
    cores_ = J("funding.json")["cores"]
    g = _site_groups()
    return [v["all"]["top3_share"] for k, v in cores_.items() if k not in ("16", "17", "22", "core1_baseline")
            and not g[k]["concentrated"] and (not full or v["sampled"] >= J("funding.json")["rule"]["sample_per_core"])]


def _conc_first():
    """First-study groups (not 16, 17, 22) whose funding is concentrated."""
    return [int(k) for k, v in _site_groups().items() if k not in ("16", "17", "22") and v["concentrated"]]


def _site(c, k):
    return json.loads((ROOT / "web" / "public" / "data" / "funding.json").read_text(encoding="utf-8"))["groups"][str(c)][k]


def _tok22(creator_prefix, k):
    rows = J("funding2.json")["step3"]["22"]["creators_that_sent_sol_to_traced_regulars"]
    return [r for r in rows if r["creator"].startswith(creator_prefix)][0]["tokens"][0][k]


def _funding_facts():
    out = {}
    for c in (16, 17, 22):
        out[f"funding_g{c}_funders"] = (lambda c=c: _f2(c, "distinct_funders"), fint, "research/funding2.md", rf"^\| group {c}, 400 traced")
        out[f"funding_g{c}_top3"] = (lambda c=c: _f2(c, "top3_share"), fpct, "research/funding2.md", rf"^\| group {c}, 400 traced")
        out[f"funding_g{c}_creator_any"] = (lambda c=c: _site(c, "creator_any"), fint, "research/funding2.md",
                                            rf"^Creator link, 400 traced, group {c}:")
    out.update({
        "funding_spread_top3_lo": (lambda: min(_spread()), fpct, "research/funding2.md", r"^Spread groups"),
        "funding_spread_top3_hi": (lambda: max(_spread()), fpct, "research/funding2.md", r"^Spread groups"),
        "funding_spread_groups": (lambda: len(_spread(full=False)), fint, "research/funding2.md", r"^Spread groups"),
        "funding_conc_first_groups": (lambda: len(_conc_first()), fint, "research/funding2.md", r"^Concentrated in the first study"),
        "funding_c1_funders": (lambda: J("funding.json")["cores"]["core1_baseline"]["all"]["distinct_funders"], fint,
                               "research/funding2.md", r"^\| group 1 first-minute buyers"),
        "funding_c1_with_funder": (lambda: J("funding.json")["cores"]["core1_baseline"]["all"]["wallets_with_funder"], fint,
                                   "research/funding2.md", r"^\| group 1 first-minute buyers"),
        "funding_checked": (lambda: len(J("funding2.json")["step1_funders"]), fint, "research/funding2.md", r"^Exchange or service check"),
        "funding_judged": (lambda: sum(1 for f in J("funding2.json")["step1_funders"] if f["exchange_or_service"]), fint,
                           "research/funding2.md", r"^Exchange or service check"),
        "funding_g22_creator_first": (lambda: _site(22, "creator_first"), fint, "research/funding2.md", r"^Creator link, 400 traced, group 22:"),
        "funding_g22_creator_token_buyers": (lambda: _tok22("cYCW", "first_minute_buyers"), fint, "research/funding2.md", r"^\| cYCW"),
        "funding_g22_creator_token_first": (lambda: _tok22("cYCW", "buyers_first_sol_from_creator"), fint, "research/funding2.md", r"^\| cYCW"),
    })
    return out


if (D / "fee.json").exists():
    FACTS.update(_fee_facts())
if (D / "funding2.json").exists():
    FACTS.update(_funding_facts())


# who funded them (analysis/n21_bubbles_trace.py; research/bubbles.md, written by analysis/n21b_bubbles_site.py)
def _bubbles():
    d = J("bubbles_trace.json")
    return len(d["tokens"]), sum(t["buyers"] for t in d["tokens"]), sum(t["traced"] for t in d["tokens"])


if (D / "bubbles_trace.json").exists() and (ROOT / "research" / "bubbles.md").exists():
    FACTS.update({
        "bubbles_tokens": (lambda: _bubbles()[0], fint, "research/bubbles.md", r"^Tokens: "),
        "bubbles_buyers": (lambda: _bubbles()[1], fint, "research/bubbles.md", r"^Tokens: "),
        "bubbles_traced": (lambda: _bubbles()[2], fint, "research/bubbles.md", r"^Tokens: "),
    })


def locate(path, text, pattern):
    lines = (ROOT / path).read_text(encoding="utf-8").splitlines()
    for i, line in enumerate(lines, 1):
        if text in line and (not pattern or re.search(pattern, line)):
            return f"{path}:{i}"
    return None


def build():
    out = {}
    for k, spec in FACTS.items():
        fn, fmt, src, pat = spec[:4]
        src_fmt = spec[4] if len(spec) > 4 else fmt   # a rounded display can be located by its report form
        v = fn()
        v = v.item() if hasattr(v, "item") else v
        t = fmt(v)
        out[k] = {"value": v, "text": t, "source": locate(src, src_fmt(v), pat) or f"{src}:NOT FOUND"}
    return out


def main():
    new = build()
    if "--check" in sys.argv:
        old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
        bad = 0
        for k, v in new.items():
            o = old.get(k)
            problems = []
            if o is None:
                problems.append("missing from facts.json")
            elif o["text"] != v["text"]:
                problems.append(f"facts.json says {o['text']}, data gives {v['text']}")
            if v["source"].endswith("NOT FOUND"):
                problems.append(f"text {v['text']} not found in {v['source'].split(':')[0]}")
            if problems:
                bad += 1
                print(f"FAIL {k}: " + "; ".join(problems))
        for k in set(old) - set(new):
            bad += 1
            print(f"FAIL {k}: in facts.json but no longer computed")
        print(f"facts check: {len(new)} facts, {bad} failing")
        return 1 if bad else 0
    OUT.write_text(json.dumps(new, indent=1) + "\n", encoding="utf-8")
    nf = [k for k, v in new.items() if v["source"].endswith("NOT FOUND")]
    print(f"wrote {OUT}: {len(new)} facts; source not found for {len(nf)}: {nf}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
