"""Fix round, part B: quote-side liquidity per token (part 'B', 45 calls/min, runs next to part A).

Endpoint: /onchain/networks/solana/pools/multi/{up to 50 pools}?include_composition=true (tested: returns
base_token_balance, base_token_liquidity_usd, quote_token_balance, quote_token_liquidity_usd per pool).
Main pool per token: the launchpad's migrated_destination_pool_address when the launch completed and it differs from the
listing pool; otherwise the listing pool (tokens_base.parquet).
quote_liquidity_usd = the USD liquidity of the side that is SOL (wSOL), USDC or USDT; null when neither side is one of
those, or the pool was not returned. liquidity_flag: null when quote_liquidity_usd is set; otherwise
"no SOL/USDC/USDT side" or "pool not returned".
Raw: data/raw/pools_multi_composition/b<NNNN>.json (one file per 50-pool call), skipped when saved.
Writes data/derived/liquidity.parquet and data/derived/f2.json.
"""
import datetime as dt
import json
import os
import pathlib
import sys
import time

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import fixapi as F  # noqa: E402

RATE = 45
CAP = 1_100
BATCH = 50
QUOTES = {"So11111111111111111111111111111111111111112": "SOL",
          "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v": "USDC",
          "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB": "USDT"}


def main_pools():
    tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address", "pool_address", "launchpad"])
    rows = []
    for a, pool, lp in tb.itertuples(index=False):
        main, src = pool, "listing"
        if isinstance(lp, str):
            x = json.loads(lp)
            d = x.get("migrated_destination_pool_address")
            if x.get("completed") and d and d != pool:
                main, src = d, "migrated_destination"
        rows.append((a, main, src))
    return pd.DataFrame(rows, columns=["token_address", "main_pool", "main_pool_source"])


def f(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return np.nan


def main():
    with C.Step("f2_liquidity"):
        t0 = time.time()
        mp = main_pools()
        pools = sorted(set(mp["main_pool"]))
        batches = [pools[i:i + BATCH] for i in range(0, len(pools), BATCH)]
        cl = F.Client("B", cap=CAP, rate_per_min=RATE)
        st = {}
        for k, b in enumerate(batches):
            key = f"b{k:04d}"
            if F.raw_path("pools_multi_composition", key).exists():
                continue
            s, body = cl.get(f"/onchain/networks/solana/pools/multi/{','.join(b)}", {"include_composition": "true"})
            st[str(s)] = st.get(str(s), 0) + 1
            if s is None:
                continue
            F.save_raw("pools_multi_composition", key, {"pools": b, "status": s, "fetched_at": dt.datetime.now(dt.timezone.utc).isoformat(), "body": body})
            if k % 100 == 0:
                cl.save()
        cl.save()
        info = {}
        for k in range(len(batches)):
            d = F.load_raw("pools_multi_composition", f"b{k:04d}")
            if not d or d.get("status") != 200 or not isinstance(d.get("body"), dict):
                continue
            for it in d["body"].get("data") or []:
                a = it.get("attributes") or {}
                rel = it.get("relationships") or {}
                bt = (((rel.get("base_token") or {}).get("data") or {}).get("id") or "").replace("solana_", "")
                qt = (((rel.get("quote_token") or {}).get("data") or {}).get("id") or "").replace("solana_", "")
                info[a.get("address")] = {"base": bt, "quote": qt, "base_liq": f(a.get("base_token_liquidity_usd")),
                                          "quote_liq": f(a.get("quote_token_liquidity_usd")), "reserve_now": f(a.get("reserve_in_usd")),
                                          "fdv_now": f(a.get("fdv_usd"))}
        rows = []
        for tok, pool, src in mp.itertuples(index=False):
            p = info.get(pool)
            r = {"token_address": tok, "main_pool": pool, "main_pool_source": src, "quote_side_token": None,
                 "quote_liquidity_usd": np.nan, "liquidity_flag": None, "reserve_now_usd": np.nan, "fdv_now_usd": np.nan,
                 "other_side_liquidity_usd": np.nan}
            if p is None:
                r["liquidity_flag"] = "pool not returned"
            else:
                r["reserve_now_usd"], r["fdv_now_usd"] = p["reserve_now"], p["fdv_now"]
                if p["quote"] in QUOTES and p["quote"] != tok:
                    r["quote_side_token"], r["quote_liquidity_usd"], r["other_side_liquidity_usd"] = QUOTES[p["quote"]], p["quote_liq"], p["base_liq"]
                elif p["base"] in QUOTES and p["base"] != tok:
                    r["quote_side_token"], r["quote_liquidity_usd"], r["other_side_liquidity_usd"] = QUOTES[p["base"]], p["base_liq"], p["quote_liq"]
                else:
                    r["liquidity_flag"] = "no SOL/USDC/USDT side"
            if r["quote_side_token"] and not (r["quote_liquidity_usd"] == r["quote_liquidity_usd"]):
                r["liquidity_flag"] = "quote side value missing"
            rows.append(r)
        df = pd.DataFrame(rows)
        tmp = C.DER / "liquidity.parquet.tmp"
        df.to_parquet(tmp, index=False)
        os.replace(tmp, C.DER / "liquidity.parquet")
        q = df["quote_liquidity_usd"]
        out = {"pools": len(pools), "calls_this_run": st, "batches": len(batches), "pools_returned": len(info),
               "main_pool_source": df["main_pool_source"].value_counts().to_dict(),
               "flags": df["liquidity_flag"].value_counts(dropna=False).to_dict(),
               "quote_side_token": df["quote_side_token"].value_counts(dropna=False).to_dict(),
               "quote_liquidity_usd": {"n": int(q.notna().sum()), "zero": int((q == 0).sum()), "lt_100": int((q < 100).sum()),
                                       "lt_1000": int((q < 1000).sum()), "median": float(q.median()), "p90": float(q.quantile(0.9))},
               "seconds": round(time.time() - t0, 1)}
        C.save_json("f2.json", out)
        print(json.dumps(out, indent=1, default=str))


if __name__ == "__main__":
    main()
