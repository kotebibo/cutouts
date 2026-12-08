"""Task 3, part 2: match test tokens to training cores, compare outcomes, developer baseline, report (no API calls).

Matching: wallets = kept (NON_PERSON filter), not a training hub (two-part rule from p3_build), traders and holders
(incidence.npz, both roles). A wallet counts for a training core when it is on at least one training token of that core.
For each test token: count of its wallets that count for each core; best core = highest count (ties: lower core id,
i.e. the larger core); matched = best count >= 3 (common.MIN_SHARED).
Outcomes are recomputed from the raw daily candles (data/raw/ohlcv_day/<token>.json and <token>__second.json, summed per
UTC day), days up to and including 2026-12-01; the 2026-11-25 day is dropped when its summed volume is under $1:
  days_1usd     days with $1+ of volume
  late_day      has a $1+ day whose UTC start is at least 72 h after creation_time
  vol_first_24h creation UTC day + next UTC day (as f1b)
  vol_lifetime  all days
  liq_gt_100    quote_liquidity_usd > 100 (tokens.parquet; no SOL/USDC/USDT side counts as not above $100)
Medians for volumes and days, shares for the rest; 95% ranges = 2.5/97.5 percentiles of 2,000 bootstrap resamples of
tokens within each group (and age bin), seed 42 with fixed stratum keys; difference = matched - unmatched (or repeat -
new developer) per resample. Age bins: 5-day bins of age at T0 = 2026-12-02 00:19:41 UTC. Age-adjusted difference = bin
differences weighted by the number of test tokens per bin.
Developer baseline: developer_address from saved token info (data/raw/token_info/, then
research/maptest/raw/step5_token_info/, as r3_core_outcomes.dev_of); repeat = the address is the developer of at least one
training token with saved info.
Writes data/derived/oot/test_tokens.parquet, proof3.json, mapproof_s3.md.
"""
import json
import os
import pathlib
import sys

import numpy as np
import pandas as pd
from scipy import sparse

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import p3_common as P  # noqa: E402

OHLCV = C.RAW / "ohlcv_day"
INFO_DIRS = (C.RAW / "token_info", C.OLD / "step5_token_info")
DAY = 86400
PULL_DAY = int(pd.Timestamp("2026-12-02", tz="UTC").timestamp()) // DAY
D25 = int(pd.Timestamp("2026-11-25", tz="UTC").timestamp()) // DAY
BIN_EDGES = [5, 10, 15, 20, 25]          # last bin open above (oldest test token is 30.01 days)
BIN_LABELS = ["7-10", "10-15", "15-20", "20-25", "25-30"]
MEASURES = [("days_1usd", "median", "Days with $1+ of trading (median)"),
            ("late_day", "share", "Share with a $1+ day starting 72 h or more after creation"),
            ("vol_first_24h", "median", "First-24h volume, USD (median)"),
            ("vol_lifetime", "median", "Lifetime volume, USD (median)"),
            ("liq_gt_100", "share", "Share with quote-side liquidity above $100")]


# ---------------------------------------------------------------- inputs
def read_json(p):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def candles(d):
    if not d or d.get("status") != 200 or not isinstance(d.get("body"), dict):
        return None
    return ((d["body"].get("data") or {}).get("attributes") or {}).get("ohlcv_list") or []


def outcomes(addr, created_s):
    c1 = candles(read_json(OHLCV / f"{addr}.json"))
    c2 = candles(read_json(OHLCV / f"{addr}__second.json"))
    vol = {}
    for c in (c1 or []) + (c2 or []):
        d = int(c[0]) // DAY
        vol[d] = vol.get(d, 0.0) + float(c[5] or 0)
    vol = {d: v for d, v in vol.items() if d < PULL_DAY}
    dropped = D25 in vol and vol[D25] < 1.0
    if dropped:
        del vol[D25]
    cday = int(created_s) // DAY
    late_from = created_s + 72 * 3600
    return {"has_candles": c1 is not None or c2 is not None, "dropped_nov25": dropped,
            "days_1usd": sum(1 for v in vol.values() if v >= 1.0),
            "late_day": any(v >= 1.0 and d * DAY >= late_from for d, v in vol.items()),
            "vol_first_24h": vol.get(cday, 0.0) + vol.get(cday + 1, 0.0),
            "vol_lifetime": float(sum(vol.values()))}


def dev_of(addr):
    """As r3_core_outcomes.dev_of: first cache file found decides; -> (info_ok, developer_address or None)."""
    for d in INFO_DIRS:
        p = d / f"{addr}.json"
        if p.exists():
            j = read_json(p)
            if j and j.get("status") == 200 and isinstance(j.get("body"), dict):
                return True, (((j["body"].get("data") or {}).get("attributes")) or {}).get("developer_address") or None
            return False, None
    return False, None


# ---------------------------------------------------------------- matching
def core_wallets(tok, wal, use, core_of_tok, ncores, W):
    sel = use[wal] & (core_of_tok[tok] > 0)
    keys = np.unique(core_of_tok[tok[sel]].astype(np.int64) * W + wal[sel])
    cc, cw = keys // W, keys % W
    return sparse.csr_matrix((np.ones(len(keys), dtype=np.float64), (cc - 1, cw)), shape=(ncores, W))


def match(tok, wal, use, is_test, test_pos, n_test, CW, W):
    sel = use[wal] & is_test[tok]
    Bt = sparse.csr_matrix((np.ones(int(sel.sum())), (test_pos[tok[sel]], wal[sel])), shape=(n_test, W))
    Bt.sum_duplicates()
    S = (Bt @ CW.T).tocsr()
    best = np.zeros(n_test, dtype=np.int32)
    cnt = np.zeros(n_test, dtype=np.int32)
    for r in range(n_test):
        a, b = S.indptr[r], S.indptr[r + 1]
        if a == b:
            continue
        v, c = S.data[a:b], S.indices[a:b]
        m = v.max()
        best[r] = int(c[v == m].min()) + 1           # lowest core id among ties
        cnt[r] = int(m)
    n_cores_3plus = np.asarray((S >= C.MIN_SHARED).sum(axis=1)).ravel()
    wallets_per_token = np.diff(Bt.indptr)
    return best, cnt, n_cores_3plus, wallets_per_token


# ---------------------------------------------------------------- bootstrap
def point(v, kind):
    return float(np.median(v)) if kind == "median" else float(np.mean(v))


def boot(df, key):
    """-> {measure: replicate array (BOOT_N,)} for one stratum."""
    n = len(df)
    rng = np.random.default_rng([P.BOOT_SEED, *key])
    vals = {m: df[m].to_numpy(dtype=np.float64) for m, _, _ in MEASURES}
    reps = {m: np.empty(P.BOOT_N) for m, _, _ in MEASURES}
    step = max(1, min(P.BOOT_N, 4_000_000 // max(n, 1)))
    for s in range(0, P.BOOT_N, step):
        c = min(step, P.BOOT_N - s)
        idx = rng.integers(0, n, size=(c, n))
        for m, kind, _ in MEASURES:
            x = vals[m][idx]
            reps[m][s:s + c] = np.median(x, axis=1) if kind == "median" else x.mean(axis=1)
    return reps


def rng95(x):
    return [float(np.percentile(x, 2.5)), float(np.percentile(x, 97.5))]


def compare(test, gcol, ga, gb, fam, weights):
    """Group ga vs gb (values of column gcol) within age bins, pooled, and age-adjusted."""
    out = {"bins": [], "pooled": None, "age_adjusted": None}
    bin_reps = []
    for bi, lab in enumerate(BIN_LABELS):
        sub = test[test["age_bin"] == lab]
        A, B = sub[sub[gcol] == ga], sub[sub[gcol] == gb]
        row = {"bin": lab, "n_" + str(ga): int(len(A)), "n_" + str(gb): int(len(B)), "weight_test_tokens": int(weights[lab])}
        if len(A) and len(B):
            ra, rb = boot(A, (fam, bi, 0)), boot(B, (fam, bi, 1))
            for m, kind, _ in MEASURES:
                pa, pb = point(A[m], kind), point(B[m], kind)
                row[m] = {"a": pa, "a_95": rng95(ra[m]), "b": pb, "b_95": rng95(rb[m]),
                          "diff": pa - pb, "diff_95": rng95(ra[m] - rb[m])}
            bin_reps.append((lab, ra, rb, row))
        else:
            for m, kind, _ in MEASURES:
                row[m] = {"a": point(A[m], kind) if len(A) else None, "b": point(B[m], kind) if len(B) else None}
        out["bins"].append(row)
    A, B = test[test[gcol] == ga], test[test[gcol] == gb]
    ra, rb = boot(A, (fam, 9, 0)), boot(B, (fam, 9, 1))
    pooled = {"n_" + str(ga): int(len(A)), "n_" + str(gb): int(len(B))}
    for m, kind, _ in MEASURES:
        pa, pb = point(A[m], kind), point(B[m], kind)
        pooled[m] = {"a": pa, "a_95": rng95(ra[m]), "b": pb, "b_95": rng95(rb[m]), "diff": pa - pb, "diff_95": rng95(ra[m] - rb[m])}
    out["pooled"] = pooled
    wsum = sum(weights[lab] for lab, *_ in bin_reps)
    adj = {"bins_used": [lab for lab, *_ in bin_reps], "weights": {lab: int(weights[lab]) for lab, *_ in bin_reps}}
    for m, kind, _ in MEASURES:
        pt = sum(weights[lab] * row[m]["diff"] for lab, _, _, row in bin_reps) / wsum
        rep = sum(weights[lab] * (ra_[m] - rb_[m]) for lab, ra_, rb_, _ in bin_reps) / wsum
        adj[m] = {"diff": float(pt), "diff_95": rng95(rep)}
    out["age_adjusted"] = adj
    return out


# ---------------------------------------------------------------- formatting
def f_num(x):
    return f"{x:.2f}".rstrip("0").rstrip(".")


def f_val(x, m):
    if x is None:
        return "-"
    if m in ("late_day", "liq_gt_100"):
        return f"{100 * x:.1f}%"
    if m == "days_1usd":
        return f_num(x)
    return f"${x:,.0f}" if abs(x) >= 100 else f"${x:,.2f}"


def f_diff(x, m):
    if x is None:
        return "-"
    s = "+" if x >= 0 else "-"
    if m in ("late_day", "liq_gt_100"):
        return f"{s}{abs(100 * x):.1f} pp"
    if m == "days_1usd":
        return f"{s}{f_num(abs(x))}"
    return f"{s}${abs(x):,.0f}" if abs(x) >= 100 else f"{s}${abs(x):,.2f}"


def f_rng(r, m, diff=False):
    f = f_diff if diff else f_val
    return f"{f(r[0], m)} to {f(r[1], m)}"


def measure_table(res, ga, gb, name_a, name_b, m):
    L = [f"| age (days) | {name_a} n | {name_b} n | {name_a} (95% range) | {name_b} (95% range) | difference (95% range) |",
         "|---|---|---|---|---|---|"]
    for row in res["bins"]:
        x = row[m]
        if "diff" in x:
            L.append(f"| {row['bin']} | {row['n_' + str(ga)]:,} | {row['n_' + str(gb)]:,} | {f_val(x['a'], m)} ({f_rng(x['a_95'], m)}) | "
                     f"{f_val(x['b'], m)} ({f_rng(x['b_95'], m)}) | {f_diff(x['diff'], m)} ({f_rng(x['diff_95'], m, True)}) |")
        else:
            L.append(f"| {row['bin']} | {row['n_' + str(ga)]:,} | {row['n_' + str(gb)]:,} | {f_val(x['a'], m)} | {f_val(x['b'], m)} | - |")
    p = res["pooled"]
    x = p[m]
    L.append(f"| all (pooled) | {p['n_' + str(ga)]:,} | {p['n_' + str(gb)]:,} | {f_val(x['a'], m)} ({f_rng(x['a_95'], m)}) | "
             f"{f_val(x['b'], m)} ({f_rng(x['b_95'], m)}) | {f_diff(x['diff'], m)} ({f_rng(x['diff_95'], m, True)}) |")
    a = res["age_adjusted"][m]
    L.append(f"| all (age-adjusted) | | | | | {f_diff(a['diff'], m)} ({f_rng(a['diff_95'], m, True)}) |")
    return L


def summary_table(res, name_a, name_b):
    L = [f"| measure | {name_a} (95% range) | {name_b} (95% range) | pooled difference (95% range) | age-adjusted difference (95% range) |",
         "|---|---|---|---|---|"]
    for m, _, title in MEASURES:
        x, a = res["pooled"][m], res["age_adjusted"][m]
        L.append(f"| {title} | {f_val(x['a'], m)} ({f_rng(x['a_95'], m)}) | {f_val(x['b'], m)} ({f_rng(x['b_95'], m)}) | "
                 f"{f_diff(x['diff'], m)} ({f_rng(x['diff_95'], m, True)}) | {f_diff(a['diff'], m)} ({f_rng(a['diff_95'], m, True)}) |")
    return L


# ---------------------------------------------------------------- main
def main():
    with P.Step("p3_compare"):
        build = P.load_json("build.json")
        if not build or build.get("stopped"):
            raise SystemExit("p3_build did not finish")
        sp = np.load(P.OUT / "split.npz")
        train_idx, test_idx = sp["train_idx"].astype(np.int64), sp["test_idx"].astype(np.int64)
        hz = np.load(P.OUT / "hubs_train.npz")
        hub = hz["hub"]
        com = np.load(P.OUT / "communities_train.npz")
        core_tr = com["core_id"]
        ncores = int(core_tr.max())
        tokdf = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "creation_time", "quote_liquidity_usd"])
        N = len(tokdf)
        is_test = np.zeros(N, dtype=bool); is_test[test_idx] = True
        test_pos = np.full(N, -1, dtype=np.int64); test_pos[test_idx] = np.arange(len(test_idx))
        core_of_tok = np.zeros(N, dtype=np.int64); core_of_tok[train_idx] = np.where(core_tr > 0, core_tr, 0)

        inc = np.load(C.DER / "incidence.npz")
        tok, wal = inc["tok"].astype(np.int64), inc["wal"].astype(np.int64)
        kept = ~pd.read_parquet(C.DER / "wallets.parquet", columns=["flagged"])["flagged"].to_numpy()
        W = len(kept)
        use = kept & ~hub
        n_test = len(test_idx)

        # ---- matching
        CW = core_wallets(tok, wal, use, core_of_tok, ncores, W)
        best, cnt, n3, nw = match(tok, wal, use, is_test, test_pos, n_test, CW, W)
        matched = cnt >= C.MIN_SHARED
        on_train = np.zeros(W, dtype=bool); on_train[wal[~is_test[tok]]] = True
        sel_t = use[wal] & is_test[tok]
        # sensitivity: also drop the full-run v2 hubs (uses information from after the split; reference only)
        hv2 = np.load(C.DER / "hubs_v2.npy")
        use2 = use & ~hv2
        CW2 = core_wallets(tok, wal, use2, core_of_tok, ncores, W)
        best2, cnt2, _, _ = match(tok, wal, use2, is_test, test_pos, n_test, CW2, W)
        matched2 = cnt2 >= C.MIN_SHARED
        core_sizes = np.bincount(core_tr[core_tr > 0], minlength=ncores + 1)
        print(f"  matched {int(matched.sum()):,} / {n_test:,}; with v2 hubs also removed {int(matched2.sum()):,}  peak {C.peak_mb()} MB", flush=True)

        # ---- outcomes from raw candles, developer addresses
        sub = tokdf.iloc[test_idx].reset_index(drop=True)
        created_s = (sub["creation_time"] - pd.Timestamp("1970-01-01", tz="UTC")).dt.total_seconds().to_numpy()
        rows = [outcomes(a, cs) for a, cs in zip(sub["token_address"], created_s)]
        test = pd.concat([sub, pd.DataFrame(rows)], axis=1)
        test["token_idx"] = test_idx
        test["age_days"] = (P.T0 - test["creation_time"]).dt.total_seconds() / DAY
        test["age_bin"] = pd.cut(test["age_days"], bins=BIN_EDGES + [np.inf], right=False, labels=BIN_LABELS).astype(str)
        test["liq_gt_100"] = (test["quote_liquidity_usd"] > 100).astype(float)
        test["late_day"] = test["late_day"].astype(float)
        test["days_1usd"] = test["days_1usd"].astype(float)
        test["best_core"] = best
        test["best_core_wallets"] = cnt
        test["cores_with_3plus"] = n3
        test["kept_nonhub_wallets"] = nw
        test["matched"] = np.where(matched, "matched", "unmatched")
        test["matched_excl_full_run_v2_hubs"] = matched2

        info = [dev_of(a) for a in tokdf["token_address"]]
        info_ok = np.array([x[0] for x in info]); dev = np.array([x[1] for x in info], dtype=object)
        train_devs = {d for d in dev[train_idx] if d}
        t_ok, t_dev = info_ok[test_idx], dev[test_idx]
        dev_status = np.where(~t_ok, "no_info", np.where(pd.isna(t_dev), "info_no_dev",
                              np.where([d in train_devs if d else False for d in t_dev], "repeat_dev", "new_dev")))
        test["dev_status"] = dev_status
        test["developer_address"] = t_dev

        # check against activity.parquet (any day count at $1 is unaffected by the 25 Nov rule)
        act = pd.read_parquet(C.DER / "activity.parquet", columns=["token_address", "active_days_1usd", "vol_lifetime_usd", "vol_first_24h_usd"])
        chk = test.merge(act, on="token_address", how="left")
        nd = ~chk["dropped_nov25"]
        check = {"days_1usd_equal_to_activity_parquet": int((chk["days_1usd"] == chk["active_days_1usd"].astype(float)).sum()),
                 "lifetime_equal_where_nothing_dropped": int(np.isclose(chk.loc[nd, "vol_lifetime"], chk.loc[nd, "vol_lifetime_usd"], rtol=1e-9, atol=1e-9).sum()),
                 "tokens_nothing_dropped": int(nd.sum()),
                 "first24h_equal_where_nothing_dropped": int(np.isclose(chk.loc[nd, "vol_first_24h"], chk.loc[nd, "vol_first_24h_usd"], rtol=1e-9, atol=1e-9).sum())}
        print("  check vs activity.parquet", check, flush=True)

        keep_cols = ["token_idx", "token_address", "creation_time", "age_days", "age_bin", "matched", "best_core", "best_core_wallets",
                     "cores_with_3plus", "kept_nonhub_wallets", "matched_excl_full_run_v2_hubs", "has_candles", "dropped_nov25",
                     "days_1usd", "late_day", "vol_first_24h", "vol_lifetime", "quote_liquidity_usd", "liq_gt_100",
                     "dev_status", "developer_address"]
        tmp = P.OUT / "test_tokens.parquet.tmp"
        test[keep_cols].to_parquet(tmp, index=False)
        os.replace(tmp, P.OUT / "test_tokens.parquet")

        # ---- comparisons
        weights = test["age_bin"].value_counts().to_dict()
        res_m = compare(test, "matched", "matched", "unmatched", 1, weights)
        known = test[test["dev_status"].isin(["repeat_dev", "new_dev"])]
        res_d = compare(known, "dev_status", "repeat_dev", "new_dev", 2, weights)

        # ---- numbers
        bins = []
        for lab in BIN_LABELS:
            s = test[test["age_bin"] == lab]
            bins.append({"bin": lab, "test_tokens": int(len(s)), "matched": int((s["matched"] == "matched").sum()),
                         "unmatched": int((s["matched"] == "unmatched").sum()),
                         "share_matched": round(float((s["matched"] == "matched").mean()), 4),
                         "known_dev": int(s["dev_status"].isin(["repeat_dev", "new_dev"]).sum()),
                         "repeat_dev": int((s["dev_status"] == "repeat_dev").sum()), "new_dev": int((s["dev_status"] == "new_dev").sum())})
        mb = pd.Series(best[matched]).value_counts()
        top_cores = [{"core": int(c), "training_tokens": int(core_sizes[c]), "matched_test_tokens": int(v)} for c, v in mb.head(10).items()]
        ct = pd.crosstab(test["matched"], test["dev_status"])
        tr_ok = info_ok[train_idx]

        def q3(s):
            return {"p25": float(s.quantile(0.25)), "median": float(s.median()), "p75": float(s.quantile(0.75))}
        wcount = {g: dict(q3(test.loc[test["matched"] == g, "kept_nonhub_wallets"]),
                          under_10=int(((test["matched"] == g) & (test["kept_nonhub_wallets"] < 10)).sum())) for g in ("matched", "unmatched")}
        by_bin_cores = {}
        for lab in BIN_LABELS:
            s = test[(test["age_bin"] == lab) & (test["matched"] == "matched")]["best_core"].value_counts().head(3)
            by_bin_cores[lab] = [{"core": int(c), "training_tokens": int(core_sizes[c]), "matched_test_tokens": int(v)} for c, v in s.items()]
        cday = test["creation_time"].dt.floor("D")
        last_bin = test["age_bin"] == BIN_LABELS[-1]
        burst = int((last_bin & (cday <= pd.Timestamp("2026-11-04", tz="UTC"))).sum())
        rep = test[test["dev_status"] == "repeat_dev"]
        rep_counts = rep["developer_address"].value_counts()
        out = {
            "seeds": {"bootstrap": P.BOOT_SEED, "bootstrap_resamples": P.BOOT_N, "stratum_keys": "[42, family (1 matched, 2 developer), bin (0-4, 9 pooled), group (0, 1)]",
                      "link_sampling": P.SAMPLE_SEED, "louvain": C.SEEDS},
            "split": build["split"],
            "training_map": {"hubs": build["hubs"]["hubs"], "hubs_part1": build["hubs"]["part1_hubs"], "hubs_part2": build["hubs"]["part2_hubs"],
                             "part1_exception_not_hubs": build["hubs"]["part1_rescued"], "first_pass_hubs": build["first_pass"]["hubs"],
                             "first_pass_links": build["first_pass"]["links"], "estimated_links": build["estimated_links"],
                             "links": build["links"], "tokens_without_link": build["tokens_without_link"],
                             "cores_5plus": build["stable"]["cores_5plus"], "tokens_in_cores": build["stable"]["tokens_in_cores_5plus"],
                             "share_training_tokens_in_cores": build["stable"]["share_training_tokens_in_cores"],
                             "largest_cores": build["stable"]["core_sizes_top30"][:10], "best_run_seed": build["best_run_seed"],
                             "pairwise_ari_10_runs": build["pairwise_ari_10_runs"],
                             "ari_vs_full_run_cores_on_training_tokens": build["vs_full_run_cores_on_training_tokens"]["ari_core_assignment_tokens_in_a_core_either"]},
            "matching": {"test_tokens": n_test, "matched": int(matched.sum()), "unmatched": int((~matched).sum()),
                         "share_matched": round(float(matched.mean()), 4),
                         "test_tokens_with_kept_nonhub_wallet": int((nw > 0).sum()),
                         "kept_nonhub_wallet_incidences_on_test_tokens": int(sel_t.sum()),
                         "of_those_wallet_also_on_a_training_token": int((sel_t & on_train[wal]).sum()),
                         "core_wallet_pairs": int(CW.nnz),
                         "best_core_wallets": {"matched_median": float(np.median(cnt[matched])) if matched.any() else None,
                                               "matched_max": int(cnt.max()), "unmatched_with_1_or_2": int(((cnt >= 1) & (cnt < 3)).sum()),
                                               "unmatched_with_0": int((cnt == 0).sum())},
                         "matched_tokens_with_3plus_in_2plus_cores": int((n3 >= 2).sum()),
                         "distinct_best_cores": int(len(mb)), "top_best_cores": top_cores,
                         "matched_best_core_1": int((best[matched] == 1).sum()),
                         "kept_nonhub_wallets_per_test_token": wcount,
                         "best_cores_by_bin_top3": by_bin_cores,
                         "bin_25_30_created_2_to_4_nov": burst,
                         "max_age_days": round(float(test["age_days"].max()), 4),
                         "tokens_aged_30_or_more": int((test["age_days"] >= 30).sum()),
                         "sensitivity_full_run_v2_hubs_also_removed": {"matched": int(matched2.sum()),
                                                                     "matched_in_both": int((matched & matched2).sum()),
                                                                     "same_best_core_where_both_matched": int((matched & matched2 & (best == best2)).sum())},
                         "by_bin": bins},
            "nov25_rule": {"test_tokens_with_nov25_candle_dropped": int(test["dropped_nov25"].sum()),
                           "test_tokens_without_candles": int((~test["has_candles"]).sum())},
            "check_vs_activity_parquet": check,
            "liquidity": {"test_tokens_without_quote_value": int(test["quote_liquidity_usd"].isna().sum())},
            "matched_vs_unmatched": res_m,
            "developer": {
                "training_tokens_with_info": int(tr_ok.sum()), "training_tokens": int(len(train_idx)),
                "training_tokens_with_dev": int(sum(1 for d in dev[train_idx] if d)), "training_distinct_devs": len(train_devs),
                "test_tokens_with_info": int(t_ok.sum()),
                "test_status": test["dev_status"].value_counts().to_dict(),
                "test_known_dev": int(len(known)), "test_distinct_devs": int(known["developer_address"].nunique()),
                "coverage_test_known_dev": round(len(known) / n_test, 4),
                "coverage_by_group": {g: {"tokens": int((test["matched"] == g).sum()),
                                          "known_dev": int(((test["matched"] == g) & test["dev_status"].isin(["repeat_dev", "new_dev"])).sum())}
                                      for g in ("matched", "unmatched")},
                "matched_x_dev_status": {r: {c: int(ct.loc[r, c]) for c in ct.columns} for r in ct.index},
                "repeat_dev_distinct_addresses": int(len(rep_counts)),
                "repeat_dev_tokens_from_top5_addresses": int(rep_counts.head(5).sum()),
                "repeat_dev_tokens_in_25_30_bin": int((rep["age_bin"] == BIN_LABELS[-1]).sum()),
                "age_weight_share_bins_under_25_days": round(float(sum(weights[b] for b in BIN_LABELS[:-1]) / n_test), 4),
                "repeat_vs_new": res_d},
        }
        P.save_json("proof3.json", out)
        print(json.dumps({k: out[k] for k in ("matching", "nov25_rule")}, indent=1, default=str)[:3000])
    # written after the step closes, so runlog.json already holds this step's runtime and peak memory
    write_md(P.load_json("proof3.json"), P.load_json("runlog.json") or {})


def write_md(o, runlog):
    tm, mt, dv = o["training_map"], o["matching"], o["developer"]
    wc = mt["kept_nonhub_wallets_per_test_token"]
    b = P.load_json("build.json")
    h = b["hubs"]
    est = tm["estimated_links"]
    L = ["## 3. Out-of-time test", "",
         "Scripts: analysis/p3_common.py, p3_build.py, p3_compare.py. Outputs: data/derived/oot/ (split.npz, hubs_train.npz, links_train.npz, "
         "communities_train.npz, test_tokens.parquet, build.json, proof3.json, runlog.json). No API calls. "
         f"Seeds: link-count sampling {o['seeds']['link_sampling']}; Louvain 0-9; bootstrap {o['seeds']['bootstrap']} "
         f"({o['seeds']['bootstrap_resamples']:,} resamples).", "",
         "### Split", "",
         "| | tokens | created (UTC) |", "|---|---|---|",
         f"| training (created before 2026-11-02 00:00 UTC) | {o['split']['training_tokens']:,} | {o['split']['training_created_min'][:16]} to {o['split']['training_created_max'][:16]} |",
         f"| test (created on or after it; age at T0 7.0 to 30.0 days) | {o['split']['test_tokens']:,} | {o['split']['test_created_min'][:16]} to {o['split']['test_created_max'][:16]} |", "",
         "### Training-only map", "",
         f"Cutoffs scaled to training tokens: part 1 = more than {b['cutoffs']['part1_k_gt']:,} tokens (1%), part 1 exception community under "
         f"{b['cutoffs']['island_community_under_tokens']:,} tokens (5%), part 2 = 20 to {b['cutoffs']['part2_k_range'][1]:,} tokens. "
         f"k = training tokens per wallet. Kept wallets on more than 500 training tokens: {b['kept_wallets_k_gt_500']}.", "",
         "| | value |", "|---|---|",
         f"| First pass: hubs (kept wallets on more than 1% of training tokens) | {tm['first_pass_hubs']} |",
         f"| First pass: links (estimated beforehand {b['first_pass']['estimated_links']['estimate']:,}, 95% CI {b['first_pass']['estimated_links']['ci95_low']:,} to {b['first_pass']['estimated_links']['ci95_high']:,}) | {tm['first_pass_links']:,} |",
         f"| First pass: best run seed (communities for the hub rule) | {b['first_pass']['best_run_seed']} |",
         f"| Part 1 hubs | {tm['hubs_part1']} |",
         f"| Part 1 exception (not hubs) | {tm['part1_exception_not_hubs']} |",
         f"| Part 2 hubs | {tm['hubs_part2']} |",
         f"| **Hubs** | **{tm['hubs']}** |",
         f"| Hubs that are also full-run v2 hubs | {h['also_full_run_v2_hub']} (full-run v2 hubs on training tokens: {h['full_run_v2_hubs_on_training_tokens']}) |",
         f"| Estimated links (5,000 sampled tokens) | {est['estimate']:,} (95% CI {est['ci95_low']:,} to {est['ci95_high']:,}); stop line 8,000,000 |",
         f"| **Links** | **{tm['links']:,}** |",
         f"| Training tokens with no link | {tm['tokens_without_link']:,} |",
         f"| Best run seed / pairwise ARI over 10 runs (mean, min) | {tm['best_run_seed']} / {tm['pairwise_ari_10_runs']['mean']}, {tm['pairwise_ari_10_runs']['min']} |",
         f"| **Stable cores (5+ tokens)** | **{tm['cores_5plus']}** ({b['stable']['cores_20plus']} with 20+) |",
         f"| **Training tokens in cores** | **{tm['tokens_in_cores']:,}** ({100 * tm['share_training_tokens_in_cores']:.1f}%) |",
         f"| 10 largest cores | {', '.join(f'{x:,}' for x in tm['largest_cores'])} |",
         f"| ARI with the full-run cores on the same training tokens (tokens in a core in either) | {tm['ari_vs_full_run_cores_on_training_tokens']} |", "",
         "### Matching test tokens to training cores", "",
         "| | tokens |", "|---|---|",
         f"| Test tokens | {mt['test_tokens']:,} |",
         f"| with at least one kept non-hub wallet | {mt['test_tokens_with_kept_nonhub_wallet']:,} |",
         f"| **Matched** (3+ wallets shared with one training core) | **{mt['matched']:,}** ({100 * mt['share_matched']:.1f}%) |",
         f"| **Unmatched** | **{mt['unmatched']:,}** |",
         f"| unmatched with 1-2 wallets shared with their best core / with 0 | {mt['best_core_wallets']['unmatched_with_1_or_2']:,} / {mt['best_core_wallets']['unmatched_with_0']:,} |",
         f"| matched: median / max wallets shared with the best core | {mt['best_core_wallets']['matched_median']:g} / {mt['best_core_wallets']['matched_max']:,} |",
         f"| matched with 3+ wallets in 2 or more cores | {mt['matched_tokens_with_3plus_in_2plus_cores']:,} |",
         f"| matched whose best core is core 1 ({tm['largest_cores'][0]:,} training tokens) | {mt['matched_best_core_1']:,} |",
         f"| distinct best cores among matched | {mt['distinct_best_cores']} |",
         f"| matched if the full-run v2 hubs are also removed (reference) | {mt['sensitivity_full_run_v2_hubs_also_removed']['matched']:,} (matched both ways {mt['sensitivity_full_run_v2_hubs_also_removed']['matched_in_both']:,}; same best core {mt['sensitivity_full_run_v2_hubs_also_removed']['same_best_core_where_both_matched']:,}) |",
         f"| kept non-hub wallet entries on test tokens / of those, wallet also on a training token | {mt['kept_nonhub_wallet_incidences_on_test_tokens']:,} / {mt['of_those_wallet_also_on_a_training_token']:,} |",
         f"| kept non-hub wallets per test token, matched: p25 / median / p75 | {f_num(wc['matched']['p25'])} / {f_num(wc['matched']['median'])} / {f_num(wc['matched']['p75'])} (under 10: {wc['matched']['under_10']:,}) |",
         f"| kept non-hub wallets per test token, unmatched: p25 / median / p75 | {f_num(wc['unmatched']['p25'])} / {f_num(wc['unmatched']['median'])} / {f_num(wc['unmatched']['p75'])} (under 10: {wc['unmatched']['under_10']:,}) |", "",
         "Best cores of matched tokens (10 most common): " + ", ".join(f"core {x['core']} ({x['training_tokens']:,} training tokens): {x['matched_test_tokens']:,}" for x in mt["top_best_cores"]) + ".", "",
         "Three most common best cores per age bin: " + "; ".join(f"{b_}: " + ", ".join(f"core {x['core']} {x['matched_test_tokens']:,}" for x in v)
                                                                  for b_, v in mt["best_cores_by_bin_top3"].items()) + ".", "",
         "| age at T0 (days) | test tokens | matched | unmatched | share matched |", "|---|---|---|---|---|"]
    for r in mt["by_bin"]:
        L.append(f"| {r['bin']} | {r['test_tokens']:,} | {r['matched']:,} | {r['unmatched']:,} | {100 * r['share_matched']:.1f}% |")
    tot = mt["test_tokens"]
    L.append(f"| all | {tot:,} | {mt['matched']:,} | {mt['unmatched']:,} | {100 * mt['share_matched']:.1f}% |")
    L += ["", "### Matched vs unmatched: outcomes", "",
          f"Raw daily candles, listing + second pool summed per UTC day, days up to and including 2026-12-01; the 2026-11-25 day dropped when under $1 "
          f"({o['nov25_rule']['test_tokens_with_nov25_candle_dropped']:,} test tokens). Medians for days and volumes, shares for the rest; 95% ranges from "
          f"2,000 resamples of tokens within each group and bin. Age-adjusted difference = bin differences weighted by test tokens per bin "
          f"({', '.join(f'{k}: {v:,}' for k, v in o['matched_vs_unmatched']['age_adjusted']['weights'].items())}). "
          f"Test tokens with no SOL/USDC/USDT-side liquidity value (counted as not above $100): {o['liquidity']['test_tokens_without_quote_value']:,}.", "",
          "Overall:", ""]
    L += summary_table(o["matched_vs_unmatched"], "matched", "unmatched")
    for m, _, title in MEASURES:
        L += ["", f"{title}:", ""]
        L += measure_table(o["matched_vs_unmatched"], "matched", "unmatched", "matched", "unmatched", m)
    st = dv["test_status"]
    L += ["", "### Developer baseline", "",
          "Developer address from saved token info. Repeat developer = the address is the developer of at least one training token with saved info.", "",
          "| | tokens |", "|---|---|",
          f"| Training tokens with saved token info | {dv['training_tokens_with_info']:,} of {dv['training_tokens']:,} ({100 * dv['training_tokens_with_info'] / dv['training_tokens']:.1f}%) |",
          f"| Training tokens with a developer address / distinct addresses | {dv['training_tokens_with_dev']:,} / {dv['training_distinct_devs']:,} |",
          f"| Test tokens with saved token info | {dv['test_tokens_with_info']:,} of {tot:,} ({100 * dv['test_tokens_with_info'] / tot:.1f}%) |",
          f"| Test tokens with a known developer address | {dv['test_known_dev']:,} ({100 * dv['coverage_test_known_dev']:.1f}%); distinct addresses {dv['test_distinct_devs']:,} |",
          f"| repeat developer | {st.get('repeat_dev', 0):,} |",
          f"| new developer | {st.get('new_dev', 0):,} |",
          f"| token info saved, no developer address | {st.get('info_no_dev', 0):,} |",
          f"| no token info saved | {st.get('no_info', 0):,} |",
          f"| known developer address: matched / unmatched tokens | {dv['coverage_by_group']['matched']['known_dev']:,} of {dv['coverage_by_group']['matched']['tokens']:,} / {dv['coverage_by_group']['unmatched']['known_dev']:,} of {dv['coverage_by_group']['unmatched']['tokens']:,} |",
          f"| repeat developer addresses (distinct) / repeat-developer tokens from the 5 most common | {dv['repeat_dev_distinct_addresses']:,} / {dv['repeat_dev_tokens_from_top5_addresses']:,} |",
          f"| repeat-developer tokens in the 25-30 bin | {dv['repeat_dev_tokens_in_25_30_bin']:,} of {st.get('repeat_dev', 0):,} |", "",
          "| age at T0 (days) | test tokens | known developer | repeat | new |", "|---|---|---|---|---|"]
    for r in mt["by_bin"]:
        L.append(f"| {r['bin']} | {r['test_tokens']:,} | {r['known_dev']:,} | {r['repeat_dev']:,} | {r['new_dev']:,} |")
    L += ["", "Overall (repeat developer vs new developer; age weights = all test tokens per bin):", ""]
    L += summary_table(dv["repeat_vs_new"], "repeat developer", "new developer")
    for m, _, title in MEASURES:
        L += ["", f"{title}:", ""]
        L += measure_table(dv["repeat_vs_new"], "repeat_dev", "new_dev", "repeat", "new", m)
    x = dv["matched_x_dev_status"]
    cols = ["repeat_dev", "new_dev", "info_no_dev", "no_info"]
    L += ["", "Matched status by developer status:", "",
          "| | repeat developer | new developer | info, no developer address | no token info |", "|---|---|---|---|---|"]
    for g in ("matched", "unmatched"):
        L.append(f"| {g} | " + " | ".join(f"{x.get(g, {}).get(c, 0):,}" for c in cols) + " |")
    mm = x.get("matched", {})
    L += ["", f"Matched tokens with a new developer address: **{mm.get('new_dev', 0):,}**; with a repeat developer address: {mm.get('repeat_dev', 0):,}; "
              f"none known: {mm.get('info_no_dev', 0) + mm.get('no_info', 0):,} (token info without a developer address {mm.get('info_no_dev', 0):,}, no token info {mm.get('no_info', 0):,}).", ""]
    rl = [f"{k} {v['seconds']} s, peak {v['peak_mb']:,} MB" for k, v in runlog.items()]
    L += [f"Runtime and peak memory (process peak working set): {'; '.join(rl)}{RUN_NOTE}." if rl else "", "",
          "Check: recomputed $1+ day counts equal activity.parquet active_days_1usd for "
          f"{o['check_vs_activity_parquet']['days_1usd_equal_to_activity_parquet']:,} of {tot:,} test tokens; lifetime and first-24h volume equal "
          f"activity.parquet for {o['check_vs_activity_parquet']['lifetime_equal_where_nothing_dropped']:,} and {o['check_vs_activity_parquet']['first24h_equal_where_nothing_dropped']:,} "
          f"of the {o['check_vs_activity_parquet']['tokens_nothing_dropped']:,} tokens with no 25 Nov candle dropped.", ""]
    cut = b["cutoffs"]
    old = mt["tokens_aged_30_or_more"]
    dec = [x.replace("{CUT}", f"{cut['part1_k_gt']:,}").replace("{ISL}", f"{cut['island_community_under_tokens']:,}")
            .replace("{OLD}", f"{old:,}") for x in DECISIONS]
    sv = mt["sensitivity_full_run_v2_hubs_also_removed"]
    l30 = next(r for r in mt["by_bin"] if r["bin"] == BIN_LABELS[-1])
    c30 = mt["best_cores_by_bin_top3"][BIN_LABELS[-1]]
    rb = [r["repeat_dev"] for r in mt["by_bin"][:-1]]
    prob = PROBLEMS[:4] + [
        f"- The hub set comes from training tokens only. A wallet that became active across many tokens only after 2 Nov is not a hub and can count toward a core if it is on one training token of it. With the full-run v2 hubs also removed, {sv['matched']:,} of the {mt['matched']:,} matched tokens stay matched.",
        f"- Larger cores pool more wallets, so a test token reaches 3 shared wallets with a large core more easily: {mt['matched_best_core_1']:,} of {mt['matched']:,} matched tokens have core 1 ({tm['largest_cores'][0]:,} training tokens) as best core, and {mt['matched_tokens_with_3plus_in_2plus_cores']:,} have 3+ wallets in two or more cores.",
        f"- Matched and unmatched tokens differ in how many wallets the pull listed: median {f_num(wc['matched']['median'])} kept non-hub wallets for matched tokens, {f_num(wc['unmatched']['median'])} for unmatched ({wc['unmatched']['under_10']:,} of {mt['unmatched']:,} unmatched tokens have under 10; {mt['best_core_wallets']['unmatched_with_0']:,} share no wallet with any core). The comparison does not hold wallet count fixed.",
        f"- The 25-30 bin is mostly a burst: {mt['bin_25_30_created_2_to_4_nov']:,} of its {l30['test_tokens']:,} test tokens were created 2-4 Nov; {c30[0]['matched_test_tokens']:,} of its matched tokens have core {c30[0]['core']} as best core and {c30[1]['matched_test_tokens']:,} core {c30[1]['core']} ({c30[1]['training_tokens']:,} training tokens). This is the bin where the days and the 72 h measures change sign.",
        f"- Developer baseline: the bins under 25 days hold {', '.join(str(x) for x in rb)} repeat-developer tokens ({sum(rb)} in all) and carry {100 * dv['age_weight_share_bins_under_25_days']:.1f}% of the age weights, so the age-adjusted developer differences rest on those few tokens; {dv['repeat_dev_tokens_in_25_30_bin']:,} of {st.get('repeat_dev', 0):,} repeat-developer tokens are in the 25-30 bin, and the 5 most common of the {dv['repeat_dev_distinct_addresses']} repeat addresses account for {dv['repeat_dev_tokens_from_top5_addresses']:,} of the {st.get('repeat_dev', 0):,} repeat-developer tokens.",
    ] + PROBLEMS[4:]
    L += dec + [""] + prob
    (P.OUT / "mapproof_s3.md").write_text("\n".join(L) + "\n", encoding="utf-8")


RUN_NOTE = " (the first p3_compare run, with a cold file cache for the candle files of the 22,166 test tokens, took 292.0 s, peak 316.4 MB; same numbers)"

DECISIONS = [
    "### Decisions (task 3)", "",
    "- Split on tokens.parquet creation_time (first pool creation): training before 2026-11-02 00:00 UTC, test on or after.",
    "- Hub cutoffs scaled to the training set: part 1 at more than 1% of training tokens ({CUT}) and the part 1 exception at a community under 5% of training tokens ({ISL}), because the full run's 500 and 2,500 are 1% and 5% of 50,000 (common.HUB_SHARE; r1b comment). The 20-token floor, the 50% top share and the 10-community count are kept as absolute numbers.",
    "- k (tokens per wallet) counts training tokens only, for the hub rule and for the link weight 1/ln(1+k).",
    "- First pass = the s1 rule on training tokens (kept wallets on more than 1% of training tokens), links and Louvain x10; its best run (highest modularity) supplies the communities for the two-part rule, applied once; the top community of a wallet is the lowest community id among ties, as in r1b.",
    "- The NON_PERSON filter uses wallets.parquet 'flagged', i.e. labels seen on any of the 50,000 tokens (a label describes the address, not the token).",
    "- Link counts estimated by sampling 5,000 training tokens (seed 7) before both builds; both were under 8 million, so both were built.",
    "- 'Shares 3+ non-hub wallets with one training core' read as: distinct kept non-hub wallets of the test token (traders and holders) that are on at least one training token of that core, counted per core; matched when the highest per-core count is 3 or more. Not read as 3+ wallets shared with a single training token. Wallets are pooled within a core, never across cores.",
    "- Best core = highest count; ties go to the lower core id (the larger core).",
    "- The 25 Nov rule is applied to the day total (listing + second pool summed) before every measure.",
    "- 'Starts 3 or more days after creation' = a UTC day with $1+ of volume whose 00:00 start is at least 72 h after creation_time.",
    "- Quote-side liquidity: tokens with no SOL/USDC/USDT-side value count as not above $100 (same denominator as share_quote_liquidity_lt_100usd in f7).",
    "- Age bins: 5-day bins of age at T0; the youngest test token is 7.0 days, so the first bin is 7-10; the 25-30 bin includes {OLD} tokens aged 30.00-30.01 days (created 2026-11-02 00:00-00:19 UTC).",
    "- Bootstrap: tokens resampled with replacement within each group (and bin), 2,000 times; one generator per stratum seeded [42, family, bin, group], and the same resampled tokens are used for all five measures; ranges are 2.5th-97.5th percentiles. Group differences use independent resamples of the two groups.",
    "- Age-adjusted difference weights each bin by all test tokens in it, for both comparisons (so the developer baseline is standardised to the same age mix as the matched comparison).",
    "- Developer address: first saved token-info file found (data/raw/token_info/, then research/maptest/raw/step5_token_info/), as r3_core_outcomes.dev_of. 'Known' = status 200 with a non-empty developer_address. Repeat = the address appears as developer of at least one training token with saved info.",
    "- A reference count of matches with the full-run v2 hubs also removed is reported; it uses information from after the split and is not the test.",
]

PROBLEMS = [
    "### Problems (task 3)", "",
    "- Wallet lists are as of 2 Dec 2026, not as of launch: the training side includes trading and holding after 2 Nov, so the wallets that define a training core are not the wallets known on 2 Nov.",
    "- The training set contains only pools the listing still returned at the pull (pools with no recent trades drop out of the listing), so training cores are built from survivors.",
    "- Developer coverage is partial and not random: token info was looked up for whole cores of 20-599 tokens of the full run (which itself used the test tokens' wallets), plus files saved in the first test (research/maptest/raw/step5_token_info/). Training developers without saved info are missing, so some 'new' developer addresses may be repeats.",
    "- Liquidity is as of the fix round (2026-12-03/04), not the pull.",
    "- Daily candles cannot cut at 24 hours: first-24h volume covers the creation UTC day and the next day (24 to 48 hours).",
    "- Test tokens are 7 to 30 days old and training tokens 30 to 90 days old, so the test is 30 days forward at most.",
]


if __name__ == "__main__":
    main()
