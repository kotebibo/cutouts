"""Fix round: merge parts A-D and F into the site's data contract, rebuild labels (no API calls).

tokens.parquet gains (exact names): first_trade_day, last_trade_day, active_days, vol_first_24h_usd, vol_lifetime_usd,
vol_7d_before_pull_usd, activity_status, quote_liquidity_usd, liquidity_flag, borrowed_name, borrowed_name_match,
borrowed_name_field; plus extras: activity_status_1usd, last_trade_day_1usd, active_days_1usd, life_days, life_days_1usd,
vol_24h_before_pull_approx_usd, last_trade_day_any, main_pool, quote_side_token. vol24_usd is kept.
cores.parquet / subcores.parquet gain: label (rebuilt from parts A-D only), share_active_7d, share_active_30d, share_older,
share_no_trades, median_life_days, borrowed_name_count, related_cores (cores only) and extras (the same shares on the $1
basis, median launch span from the part D sample, median quote liquidity).
Shares are over all tokens of the core. share_active_30d = last trade within 30 days (includes the 7-day group).
Label wording: top DEX and its share, median life in days ($1+ days), share whose last $1+ day is more than 30 days before
the pull, share of names reused, share of borrowed names, median launch-day span (part D sample) where sampled.
All writes atomic.
"""
import json
import os
import pathlib
import re
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

TOK_NEW = ["first_trade_day", "last_trade_day", "active_days", "vol_first_24h_usd", "vol_lifetime_usd", "vol_7d_before_pull_usd",
           "activity_status", "quote_liquidity_usd", "liquidity_flag", "borrowed_name", "borrowed_name_match", "borrowed_name_field"]
TOK_EXTRA = ["activity_status_1usd", "last_trade_day_1usd", "active_days_1usd", "life_days", "life_days_1usd",
             "vol_24h_before_pull_approx_usd", "last_trade_day_any", "main_pool", "quote_side_token"]


def atomic_parquet(df, name):
    tmp = C.DER / (name + ".tmp")
    df.to_parquet(tmp, index=False)
    os.replace(tmp, C.DER / name)


def norm(x):
    return re.sub(r"[^0-9a-z]", "", (x or "").casefold())


def pct(x):
    return f"{100 * x:.0f}%"


def group_stats(sub, launch):
    n = len(sub)
    st, st1 = sub["activity_status"], sub["activity_status_1usd"]
    life1 = sub["life_days_1usd"].dropna()
    q = sub["quote_liquidity_usd"]
    names = [norm(x) for x in sub["name"]]
    cnt = pd.Series([x for x in names if x]).value_counts()
    rep = sum(1 for x in names if x and cnt.get(x, 0) >= 2)
    dex = sub["dex"].fillna("unknown").value_counts()
    ls = launch
    return {
        "share_active_7d": round(float((st == "within_7d").mean()), 4),
        "share_active_30d": round(float(st.isin(["within_7d", "within_30d"]).mean()), 4),
        "share_older": round(float((st == "older").mean()), 4),
        "share_no_trades": round(float((st == "no_trades").mean()), 4),
        "share_no_ohlcv": round(float((st == "no_data").mean()), 4),
        "share_active_7d_1usd": round(float((st1 == "within_7d").mean()), 4),
        "share_active_30d_1usd": round(float(st1.isin(["within_7d", "within_30d"]).mean()), 4),
        "share_older_1usd": round(float((st1 == "older").mean()), 4),
        "share_no_trades_1usd": round(float((st1 == "no_trades").mean()), 4),
        "median_life_days": float(life1.median()) if len(life1) else None,
        "median_active_days_1usd": float(sub["active_days_1usd"].dropna().median()) if sub["active_days_1usd"].notna().any() else None,
        "median_vol_lifetime_usd": float(sub["vol_lifetime_usd"].median()) if sub["vol_lifetime_usd"].notna().any() else None,
        "median_quote_liquidity_usd": float(q.median()) if q.notna().any() else None,
        "share_quote_liquidity_lt_100usd": round(float((q < 100).sum() / n), 4),
        "borrowed_name_count": int(sub["borrowed_name"].fillna(False).sum()),
        "share_borrowed_name": round(float(sub["borrowed_name"].fillna(False).mean()), 4),
        "share_name_reused": round(rep / n, 4),
        "top_dex_name": dex.index[0], "top_dex_share_now": round(float(dex.iloc[0] / n), 4),
        "launch_sample_tokens": int(len(ls)),
        "median_launch_span_minutes": round(float(ls["launch_span_seconds"].dropna().median()) / 60, 1) if len(ls) and ls["launch_span_seconds"].notna().any() else None,
        "share_recent_trades_under_1usd": round(float(ls["recent_under_1usd"].sum() / ls["recent_trades"].sum()), 4) if len(ls) and ls["recent_trades"].sum() else None,
    }


def label(s):
    parts = [f"{s['top_dex_name']} {pct(s['top_dex_share_now'])}"]
    if s["median_life_days"] is not None:
        parts.append("median life under 1 d" if s["median_life_days"] < 1 else f"median life {s['median_life_days']:.0f} d")
    # no share of tokens whose last $1+ day is long before the pull (proof round: the listing drops such pools)
    parts.append(f"{pct(s['share_name_reused'])} names reused")
    parts.append(f"{pct(s['share_borrowed_name'])} borrowed names")
    if s["median_launch_span_minutes"] is not None:
        parts.append(f"launch-day trading span median {s['median_launch_span_minutes']:.0f} min ({s['launch_sample_tokens']} sampled)")
    return ", ".join(parts)


def main():
    with C.Step("f7_final"):
        tok = pd.read_parquet(C.DER / "tokens.parquet")
        tok = tok.drop(columns=[c for c in TOK_NEW + TOK_EXTRA if c in tok.columns])
        act = pd.read_parquet(C.DER / "activity.parquet")
        liq = pd.read_parquet(C.DER / "liquidity.parquet", columns=["token_address", "main_pool", "quote_side_token", "quote_liquidity_usd", "liquidity_flag"])
        bor = pd.read_parquet(C.DER / "borrowed.parquet", columns=["token_address", "borrowed_name", "borrowed_name_match", "borrowed_name_field"])
        n0 = len(tok)
        tok = tok.merge(act[["token_address"] + [c for c in TOK_NEW + TOK_EXTRA if c in act.columns]], on="token_address", how="left")
        tok = tok.merge(liq, on="token_address", how="left").merge(bor, on="token_address", how="left")
        assert len(tok) == n0
        for c in ("active_days", "active_days_1usd", "life_days", "life_days_1usd"):
            tok[c] = tok[c].astype("Int32")
        tok["borrowed_name"] = tok["borrowed_name"].astype("boolean")
        missing = [c for c in TOK_NEW if c not in tok.columns]
        assert not missing, missing
        atomic_parquet(tok, "tokens.parquet")

        ls = pd.read_parquet(C.DER / "launch_sample.parquet") if (C.DER / "launch_sample.parquet").exists() else pd.DataFrame()
        tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address", "dex"]).rename(columns={"address": "token_address"})
        full = tok if "dex" in tok.columns else tok.merge(tb, on="token_address", how="left")  # tokens.parquet carries dex from tokens_base
        ls_core = ls.merge(full[["token_address", "stable_core_id", "sub_core_id"]], on="token_address", how="left") if len(ls) else ls

        rel = pd.read_parquet(C.DER / "related_cores.parquet")
        if "shuffled_mean_names" in rel.columns:   # proof round (q2_names_baseline.py): only pairs above the shuffle p99
            rel_str = {c: "; ".join(f"{int(r.related_core_id)} (names {int(r.shared_names)}, shuffled avg {r.shuffled_mean_names:.1f}, devs {int(r.shared_devs)})"
                                    for r in g.sort_values(["shared_names", "related_core_id"], ascending=[False, True]).itertuples())
                       for c, g in rel.groupby("core_id")}
        else:
            strong = rel[(rel["shared_names"] >= 5) | (rel["shared_devs"] >= 5)].copy()
            strong["tot"] = strong["shared_names"] + strong["shared_devs"]
            rel_str = {c: "; ".join(f"{int(r.related_core_id)} (names {int(r.shared_names)}, devs {int(r.shared_devs)})"
                                    for r in g.sort_values(["tot", "related_core_id"], ascending=[False, True]).itertuples())
                       for c, g in strong.groupby("core_id")}

        new_cols = None
        for fname, key, idcol in (("cores.parquet", "stable_core_id", "core_id"), ("subcores.parquet", "sub_core_id", "sub_core_id")):
            df = pd.read_parquet(C.DER / fname)
            rows = []
            for cid in df[idcol]:
                sub = full[full[key] == cid]
                lsub = ls_core[ls_core[key] == cid] if len(ls_core) else ls_core
                s = group_stats(sub, lsub)
                s["label"] = label(s) if len(sub) >= 20 else ""
                rows.append(s)
            st = pd.DataFrame(rows)
            df = df.drop(columns=[c for c in st.columns if c in df.columns])
            df = pd.concat([df.reset_index(drop=True), st], axis=1)
            if fname == "cores.parquet":
                df["related_cores"] = pd.array([rel_str.get(c) for c in df["core_id"]], dtype="string")
            atomic_parquet(df, fname)
            new_cols = list(st.columns)
        out = {"tokens_columns": list(tok.columns), "cores_columns": list(pd.read_parquet(C.DER / "cores.parquet").columns),
               "subcores_columns": list(pd.read_parquet(C.DER / "subcores.parquet").columns), "added_core_stats": new_cols,
               "cores_with_related": len(rel_str)}
        C.save_json("f7.json", out)
        print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
