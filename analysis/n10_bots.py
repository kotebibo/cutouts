"""Framing part D: does the launch pattern match holder and buy bots? Numbers only.

Holder bots and buy bots (services that sell holder counts and buy counts) leave three traces this checks:
  1. Fixed tiny amounts: first-minute buys in SOL cluster at a few exact values (data/derived/launch_buys.parquet, no calls).
  2. Fresh wallets: wallets created shortly before their first launch buy. Age = time from the wallet's first transaction
     (getTransactionsForAddress, ascending, limit 1; one RPC call per wallet, cached in data/raw/rpc/wallet_first/) to
     its first observed first-minute buy. Seeded samples of 500 pool wallets seen buying at launch and 500 core 1
     first-minute buyers that are in no pool (baseline).
  3. Never selling: share of pool wallets that ever sold, from CoinGecko's saved top-trader records of the core's tokens
     (total_sell_count > 0 on any of them; data/raw/traders/, read only). Baseline: core 1 linking wallets with records.
"Matched" rules (fixed here, before looking at the numbers):
  amounts  : the 5 most common exact SOL amounts hold 50% or more of the pool's first-minute buys
  fresh    : median age at first buy under 1 day
  no sells : under 25% of pool wallets with trader records ever sold
RPC ledger data/derived/rpc_calls_bots.json (cap 3,000 calls), 5 calls/s (2 while the night read ran). Writes data/derived/bots.json.
"""
import collections
import json
import pathlib
import random
import sys
import time

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import rpc as R  # noqa: E402

WF = C.RAW / "rpc" / "wallet_first"
WF.mkdir(parents=True, exist_ok=True)
SAMPLE = 500
RULES = {"top5_amount_share_min": 0.5, "median_age_days_max": 1.0, "ever_sold_share_max": 0.25}


def jload(p):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def amounts(b):
    sol = b["sol"].dropna()
    sol = sol[sol > 0]
    lam = (sol * 1e9).round().astype("int64")
    vc = lam.value_counts()
    top = [{"sol": round(int(v) / 1e9, 9), "buys": int(n), "share": round(n / len(lam), 4)} for v, n in vc.head(10).items()]
    edges = np.arange(-9, 3.5, 0.5)
    h, _ = np.histogram(np.log10(sol.clip(lower=1e-9)), bins=edges)
    return {"buys_with_sol": int(len(lam)), "distinct_amounts": int(vc.size), "top10": top,
            "top5_share": round(float(vc.head(5).sum() / len(lam)), 4) if len(lam) else None,
            "median_sol": float(sol.median()) if len(sol) else None,
            "share_under_0_001_sol": round(float((sol < 0.001).mean()), 4) if len(sol) else None,
            "hist_log10_sol": {"edges": edges.tolist(), "counts": h.tolist()}}


def first_tx_time(cl, w):
    p = WF / f"{w}.json"
    d = jload(p)
    if d is not None:
        return d.get("t")
    res = cl.call("getTransactionsForAddress", [w, {"transactionDetails": "signatures", "sortOrder": "asc", "limit": 1}])
    if isinstance(res, R.Err) or not isinstance(res, dict):
        return None
    data = res.get("data") or []
    t = data[0].get("blockTime") if data else None
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps({"t": t, "at": time.time()}), encoding="utf-8")
    tmp.replace(p)
    return t


def ages(cl, wallets, first_buy):
    out = []
    for w in wallets:
        t = first_tx_time(cl, w)
        if t is not None:
            out.append((first_buy[w] - t) / 86400)
    a = np.array(out)
    return {"wallets": len(wallets), "with_first_tx": int(len(a)),
            "median_days": float(np.median(a)) if len(a) else None,
            "p25_days": float(np.quantile(a, .25)) if len(a) else None, "p75_days": float(np.quantile(a, .75)) if len(a) else None,
            "share_under_1h": round(float((a < 1 / 24).mean()), 4) if len(a) else None,
            "share_under_1d": round(float((a < 1).mean()), 4) if len(a) else None,
            "share_under_7d": round(float((a < 7).mean()), 4) if len(a) else None,
            "share_first_tx_is_launch_minute": round(float((a <= 60 / 86400).mean()), 4) if len(a) else None}


def ever_sold(core_tokens, wallets):
    """Share of wallets with a saved top-trader record (on the given tokens) that have total_sell_count > 0 on any."""
    rec = collections.defaultdict(lambda: [0, 0])   # wallet -> [records, records with a sell]
    for a in core_tokens:
        d = jload(C.RAW / "traders" / f"{a}.json")
        for t in (((d or {}).get("body") or {}).get("data") or {}).get("attributes", {}).get("traders") or []:
            w = t.get("address")
            if w in wallets:
                rec[w][0] += 1
                rec[w][1] += 1 if (t.get("total_sell_count") or 0) > 0 else 0
    n = len(rec)
    sold = sum(1 for v in rec.values() if v[1] > 0)
    return {"wallets": len(wallets), "with_trader_record": n, "ever_sold": sold,
            "share_ever_sold": round(sold / n, 4) if n else None}


def main():
    with C.Step("n10_bots"):
        lc = pd.read_parquet(C.DER / "launch_cores.parquet")
        conf = lc.loc[lc["launch_badge"] == "confirmed", "core_id"].astype(int).tolist()
        buys = pd.read_parquet(C.DER / "launch_buys.parquet")
        lt = pd.read_parquet(C.DER / "launch_tokens.parquet")
        pools = pd.read_parquet(C.DER / "wallet_pools.parquet")
        tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "stable_core_id"])
        pool_w = set(pools["wallet"])
        out = {"rules": RULES, "confirmed_cores": conf}
        # 1. amounts
        bp = buys[buys["core_id"].isin(conf)]
        b1 = buys[buys["core_id"] == 1]
        out["amounts"] = {"confirmed_pooled": amounts(bp), "core1": amounts(b1)}
        per_wallet = bp.groupby("wallet")["sol"].agg(lambda s: s.dropna().round(9).nunique())
        multi = bp.groupby("wallet").size()
        same = per_wallet[(multi >= 2)]
        out["amounts"]["pool_buyers_with_2plus_buys_all_same_amount"] = {
            "wallets": int(len(same)), "same_amount": int((same == 1).sum()),
            "share": round(float((same == 1).mean()), 4) if len(same) else None}
        # 2. ages at first observed launch buy
        buys = buys.merge(lt[["token", "t0"]], on="token")
        buys["t_abs"] = buys["t0"] + buys["t_offset_s"]
        first_buy = buys.groupby("wallet")["t_abs"].min().to_dict()
        seen = sorted(set(pools.loc[pools["seen_buying_at_launch"], "wallet"]) & set(first_buy))
        base = sorted(set(b1["wallet"]) - pool_w)
        rng = random.Random(11)
        s_pool = rng.sample(seen, min(SAMPLE, len(seen)))
        s_base = rng.sample(base, min(SAMPLE, len(base)))
        cl = R.RPC(rate_per_s=5.0, cap=3000, ledger=C.DER / "rpc_calls_bots.json")
        out["ages"] = {"pool_wallets_seen_at_launch": ages(cl, s_pool, first_buy), "core1_buyers_not_in_a_pool": ages(cl, s_base, first_buy)}
        cl.save()
        out["rpc_calls_bots_ledger"] = cl.calls
        # 3. ever sold
        tok_conf = tok[tok["stable_core_id"].isin(conf)]["token_address"].tolist()
        out["sold"] = {"pool_wallets": ever_sold(tok_conf, pool_w)}
        c1_tokens = tok[tok["stable_core_id"] == 1]["token_address"].tolist()
        c1_lw = set(pd.read_parquet(C.DER / "launch_buyers.parquet").query("core_id == 1")["wallet"])
        out["sold"]["core1_first_minute_buyers"] = ever_sold(c1_tokens, c1_lw - pool_w)
        # matched / not matched
        a, g, so = out["amounts"]["confirmed_pooled"], out["ages"]["pool_wallets_seen_at_launch"], out["sold"]["pool_wallets"]
        out["matched"] = {
            "fixed_tiny_amounts": a["top5_share"] is not None and a["top5_share"] >= RULES["top5_amount_share_min"],
            "fresh_wallets": g["median_days"] is not None and g["median_days"] < RULES["median_age_days_max"],
            "never_selling": so["share_ever_sold"] is not None and so["share_ever_sold"] < RULES["ever_sold_share_max"]}
        C.save_json("bots.json", out)
        print(json.dumps({k: v for k, v in out.items() if k != "amounts"}, indent=1))
        print(json.dumps({k: {kk: vv for kk, vv in v.items() if kk != "hist_log10_sol"} if isinstance(v, dict) else v
                          for k, v in out["amounts"].items()}, indent=1)[:2500])


if __name__ == "__main__":
    main()
