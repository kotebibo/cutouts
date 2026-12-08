"""Fix round, part D: launch pattern and recent small trades for 600 sampled tokens (part 'D', 45 calls/min).

Sample (seed 42), cores from cores.parquet (after the core 2 merge), cores with 20+ tokens only:
  old  : 300 tokens spread evenly over cores with median age > 80 days
  mid  : 150 tokens spread evenly over cores with median age 25-35 days, core 1 excluded
  core1: 150 tokens of core 1 spread evenly over its sub-cores of 20+ tokens
("spread evenly" = water-filling: every core gets the same number, capped by its size, leftover to the larger ones).
Per token:
  launch: /pools/{listing pool}/ohlcv/minute?aggregate=1&limit=1000&before_timestamp=<creation + 1000 min> (and a second
          call up to the end of the creation UTC day when that is later) -> first and last minute with volume on the
          launch day (minute resolution), volume in the first minute, minutes with trades.
  recent: /pools/{main pool}/trades (the API returns the last 24 hours, at most 300 trades) -> trades, share under $1,
          their dates, the wallets (tx_from_address) making them.
Main pool = migrated destination pool when the launch completed, else the listing pool (same as part B).
Not measurable with this API (checked in the probes): trades and wallets in the first 60 seconds and the share of
first-minute buys under $1 (minute candles have no trade counts or wallets; trades only cover the last 24 hours).
Raw: data/raw/ohlcv_minute_launch/<token>.json (+ <token>__2.json), data/raw/trades/<token>.json.
Writes data/derived/launch_sample.parquet, data/derived/f4.json.
"""
import collections
import datetime as dt
import json
import os
import pathlib
import random
import sys
import time

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import fixapi as F  # noqa: E402
from f2_liquidity import main_pools  # noqa: E402

RATE = 45
CAP = 1_500


def waterfill(groups, total, rng):
    """groups: {gid: [token idx]}; returns {gid: picked list}."""
    sizes = {g: len(v) for g, v in groups.items()}
    L = 0
    while sum(min(s, L + 1) for s in sizes.values()) <= total and L < max(sizes.values()):
        L += 1
    left = total - sum(min(s, L) for s in sizes.values())
    out = {}
    for g in sorted(groups, key=lambda g: (-sizes[g], g)):
        n = min(sizes[g], L)
        if left > 0 and sizes[g] > L:
            n += 1
            left -= 1
        out[g] = rng.sample(groups[g], n)
    return out


def candles(b):
    return (((b or {}).get("data") or {}).get("attributes") or {}).get("ohlcv_list") or [] if isinstance(b, dict) else []


def main():
    with C.Step("f4_launch"):
        t0 = time.time()
        rng = random.Random(42)
        tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "stable_core_id", "sub_core_id", "creation_time"])
        cores = pd.read_parquet(C.DER / "cores.parquet", columns=["core_id", "tokens", "median_age_days"])
        mp = main_pools().set_index("token_address")
        tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address", "pool_address"]).set_index("address")
        big = cores[cores["tokens"] >= 20]
        old_c = big[big["median_age_days"] > 80]["core_id"].tolist()
        mid_c = big[big["median_age_days"].between(25, 35) & (big["core_id"] != 1)]["core_id"].tolist()
        sc = tok[tok["stable_core_id"] == 1]["sub_core_id"].value_counts()
        sub_c = sc[sc >= 20].index.tolist()
        idx = lambda m: tok.index[m].tolist()  # noqa: E731
        picks = []
        for grp, gdict, n in (("old", {c: idx(tok["stable_core_id"] == c) for c in old_c}, 300),
                              ("mid", {c: idx(tok["stable_core_id"] == c) for c in mid_c}, 150),
                              ("core1", {s: idx((tok["stable_core_id"] == 1) & (tok["sub_core_id"] == s)) for s in sub_c}, 150)):
            for g, lst in waterfill(gdict, n, rng).items():
                for i in lst:
                    picks.append((grp, int(g), i))
        cl = F.Client("D", cap=CAP, rate_per_min=RATE)
        rows = []
        for grp, g, i in picks:
            a = tok.at[i, "token_address"]
            created = tok.at[i, "creation_time"]
            c0 = int(created.timestamp())
            day_end = int((created.normalize() + pd.Timedelta(days=1)).timestamp())
            lpool, mpool = tb.at[a, "pool_address"], mp.at[a, "main_pool"]
            # launch minutes
            parts = []
            for k, before in enumerate([min(c0 + 1000 * 60, day_end)] + ([day_end] if day_end > c0 + 1000 * 60 else [])):
                key = a if k == 0 else f"{a}__2"
                d = F.load_raw("ohlcv_minute_launch", key)
                if not d:
                    params = {"aggregate": 1, "limit": 1000, "before_timestamp": before, "currency": "usd"}
                    s, b = cl.get(f"/onchain/networks/solana/pools/{lpool}/ohlcv/minute", params)
                    if s is None:
                        continue
                    d = {"token": a, "pool": lpool, "status": s, "params": params, "fetched_at": dt.datetime.now(dt.timezone.utc).isoformat(), "body": b}
                    F.save_raw("ohlcv_minute_launch", key, d)
                parts.extend(candles(d.get("body")) if d.get("status") == 200 else [])
            launch = sorted({c[0]: c for c in parts if c0 - 60 <= c[0] < day_end and (c[5] or 0) > 0}.values())
            # recent trades
            d = F.load_raw("trades", a)
            if not d:
                s, b = cl.get(f"/onchain/networks/solana/pools/{mpool}/trades", {})
                if s is not None:
                    d = {"token": a, "pool": mpool, "status": s, "fetched_at": dt.datetime.now(dt.timezone.utc).isoformat(), "body": b}
                    F.save_raw("trades", a, d)
            tr = [x["attributes"] for x in ((d or {}).get("body") or {}).get("data") or []] if d and d.get("status") == 200 else []
            small = [x for x in tr if float(x.get("volume_in_usd") or 0) < 1]
            rows.append({"group": grp, "core_or_subcore": g, "token_address": a, "listing_pool": lpool, "main_pool": mpool,
                         "launch_minutes_with_volume": len(launch),
                         "launch_first_minute": dt.datetime.fromtimestamp(launch[0][0], dt.timezone.utc) if launch else None,
                         "launch_last_minute": dt.datetime.fromtimestamp(launch[-1][0], dt.timezone.utc) if launch else None,
                         "launch_span_seconds": int(launch[-1][0] - launch[0][0]) if launch else None,
                         "launch_first_minute_volume_usd": float(launch[0][5]) if launch else None,
                         "launch_day_volume_usd": float(sum(c[5] for c in launch)) if launch else 0.0,
                         "recent_status": d.get("status") if d else None, "recent_trades": len(tr), "recent_under_1usd": len(small),
                         "recent_first": min((x["block_timestamp"] for x in tr), default=None),
                         "recent_last": max((x["block_timestamp"] for x in tr), default=None),
                         "recent_small_wallets": json.dumps(sorted({x.get("tx_from_address") for x in small if x.get("tx_from_address")})),
                         "recent_small_dates": json.dumps(sorted({x["block_timestamp"][:10] for x in small})),
                         "recent_anomalous": sum(1 for x in tr if x.get("is_anomalous")),
                         "recent_buys": sum(1 for x in tr if x.get("kind") == "buy")})
            if len(rows) % 50 == 0:
                cl.save()
                print(f"  {len(rows)}/{len(picks)} tokens, calls {cl.calls}", flush=True)
        cl.save()
        df = pd.DataFrame(rows)
        tmp = C.DER / "launch_sample.parquet.tmp"
        df.to_parquet(tmp, index=False)
        os.replace(tmp, C.DER / "launch_sample.parquet")
        out = {"groups": {"old_cores": old_c, "mid_cores": mid_c, "core1_subcores": sub_c},
               "picked": collections.Counter(p[0] for p in picks), "calls": cl.calls, "statuses": cl.statuses,
               "seconds": round(time.time() - t0, 1)}
        C.save_json("f4.json", out)
        print(json.dumps(out, indent=1, default=str)[:2000])


if __name__ == "__main__":
    main()
