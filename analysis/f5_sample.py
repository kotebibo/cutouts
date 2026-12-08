"""Fix round, part E: how the sample was drawn (part 'E', 3 calls). Run after part A (uses its candles).

Pull listing (data/scripts/pull.py, research/mappull.md): /onchain/pools/megafilter with networks=solana,
sort=pool_created_at_desc, page=N, pool_created_hour_min / pool_created_hour_max (fractional hours before the call, for
absolute one-hour windows 7-90 days before T0); no other filter.
Test: 3 windows from the pull (about 85, 60 and 35 days before T0, listed in full with 5-20 pools) are listed again now
(page 1, same absolute interval). For returned pools that are listing or second pools of sampled tokens, the saved daily
candles (part A) show the last day with volume; a returned pool with no volume in the 30 days before the call shows that
such pools can be returned.
Also: age distribution of the 50,000 tokens at T0 in 5-day bins.
Writes data/derived/f5.json; raw data/raw/megafilter_retest/w<NNNN>.json.
"""
import datetime as dt
import json
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import fixapi as F  # noqa: E402

T0 = pd.Timestamp("2026-12-02T00:19:41Z")


def main():
    with C.Step("f5_sample"):
        # candidate windows from the pull
        cand = []
        for p in sorted((C.RAW / "megafilter").glob("w*_p001.json")):
            i = int(p.stem[1:5])
            done = C.RAW / "megafilter" / f"w{i:04d}.done"
            if not done.exists():
                continue
            dd = json.loads(done.read_text(encoding="utf-8"))
            if dd.get("method") != "full" or not (5 <= dd.get("pools", 0) <= 20):
                continue
            d = json.loads(p.read_text(encoding="utf-8"))
            start = pd.Timestamp(d["interval_start"])
            cand.append((i, start, d))
        picks = []
        for target in (85, 60, 35):
            best = min(cand, key=lambda x: abs((T0 - x[1]).total_seconds() / 86400 - target))
            picks.append(best)
        # pool -> token and day volumes from part A
        tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address", "pool_address"])
        pool_tok = dict(zip(tb["pool_address"], tb["address"]))
        act = pd.read_parquet(C.DER / "activity.parquet", columns=["token_address", "last_trade_day_any", "last_trade_day"]).set_index("token_address")
        cl = F.Client("E", cap=10, rate_per_min=5)
        now = pd.Timestamp(dt.datetime.now(dt.timezone.utc))
        res = []
        for i, start, then in picks:
            end = start + pd.Timedelta(hours=1)
            d = F.load_raw("megafilter_retest", f"w{i:04d}")
            if not d:
                t = pd.Timestamp(dt.datetime.now(dt.timezone.utc))
                params = {"networks": "solana", "sort": "pool_created_at_desc", "page": 1,
                          "pool_created_hour_min": round((t - end).total_seconds() / 3600, 6),
                          "pool_created_hour_max": round((t - start).total_seconds() / 3600, 6)}
                s, b = cl.get("/onchain/pools/megafilter", params)
                d = {"window": i, "interval_start": str(start), "interval_end": str(end), "params": params, "status": s,
                     "fetched_at": t.isoformat(), "body": b}
                F.save_raw("megafilter_retest", f"w{i:04d}", d)
            pools_now = [x["attributes"]["address"] for x in (d.get("body") or {}).get("data") or []] if d.get("status") == 200 else []
            pools_then = [x["attributes"]["address"] for x in (then.get("body") or {}).get("data") or []]
            known, inactive30, details = 0, 0, []
            for pl in pools_now:
                tok = pool_tok.get(pl)
                if tok is None or tok not in act.index:
                    continue
                known += 1
                last = act.at[tok, "last_trade_day_any"]
                no30 = pd.isna(last) or last < now.normalize() - pd.Timedelta(days=30)
                inactive30 += bool(no30)
                details.append({"pool": pl, "token": tok, "last_day_with_volume": None if pd.isna(last) else str(last)[:10]})
            res.append({"window": i, "interval_start": str(start), "age_at_T0_days": round((T0 - start).total_seconds() / 86400, 1),
                        "status": d.get("status"), "pools_returned_now": len(pools_now), "pools_returned_at_pull": len(pools_then),
                        "same_pools": len(set(pools_now) & set(pools_then)), "returned_pools_in_sample": known,
                        "returned_sample_pools_without_volume_in_last_30_days": int(inactive30), "examples": details[:5]})
        cl.save()
        created = pd.to_datetime(pd.read_parquet(C.DER / "tokens_base.parquet", columns=["created"])["created"], utc=True)
        age = (T0 - created).dt.total_seconds() / 86400
        bins = list(range(5, 95, 5))
        h = pd.cut(age, bins=bins, right=False).value_counts().sort_index()
        mp = (C.ROOT / "research" / "mappull.md").read_text(encoding="utf-8")
        out = {"listing_call": "/onchain/pools/megafilter?networks=solana&sort=pool_created_at_desc&page=N&pool_created_hour_min=..&pool_created_hour_max=..",
               "retest": res, "age_bins_5d": {str(k): int(v) for k, v in h.items()},
               "age_min_days": round(float(age.min()), 2), "age_max_days": round(float(age.max()), 2),
               "mappull_phase_lines": [l for l in mp.splitlines() if "Phase B" in l or "Phase C" in l or "Phase D" in l][:6],
               "calls": cl.calls}
        C.save_json("f5.json", out)
        print(json.dumps({k: v for k, v in out.items() if k != "mappull_phase_lines"}, indent=1, default=str)[:3500])


if __name__ == "__main__":
    main()
