"""Fix round, part A analysis: real activity per token from the daily OHLCV saved by f1_ohlcv.py (no API calls).

Candles: [day start (UTC), open, high, low, close, volume USD]; listing-pool and second-pool candles are summed per day.
The pull listing was fetched 2026-12-02 00:20-01:00 UTC, so "as of the pull" uses days up to and including 2026-12-01.
  first_trade_day   first day with volume > 0 (up to 2026-12-01)
  last_trade_day    last day with volume > 0 (up to 2026-12-01)
  active_days       days with volume > 0 (up to 2026-12-01)
  vol_first_24h_usd volume of the UTC day of the first pool's creation plus the next UTC day (this covers the first 24 hours
                    and up to 24 hours more: daily candles cannot cut at 24 hours)
  vol_lifetime_usd  all volume up to 2026-12-01
  vol_7d_before_pull_usd  2026-11-25 to 2026-12-01
  vol_24h_before_pull_approx_usd  the 2026-12-01 candle (approximates the 24 hours before the listing fetch)
  activity_status   within_7d (last trade 2026-11-25 or later), within_30d (2026-11-02 to 2026-11-24), older (before 2026-11-02),
                    no_trades (no candle with volume), no_data (OHLCV call not 200 / not fetched)
  life_days         last_trade_day - first_trade_day in days
  last_trade_day_any  last day with volume including 2026-12-02 onwards (fetched 2026-12-03/04), for reference
  *_1usd variants      the same, counting only days with at least $1 of volume (many tokens show one day of a few
                       cents long after launch; the literal columns count any volume)
  last_trade_day_volume_usd  volume on last_trade_day
Writes data/derived/activity.parquet, data/derived/f1b.json.
"""
import json
import os
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import fixapi as F  # noqa: E402

PULL_DAY = pd.Timestamp("2026-12-02", tz="UTC")
D7 = pd.Timestamp("2026-11-25", tz="UTC")
D30 = pd.Timestamp("2026-11-02", tz="UTC")
D1 = pd.Timestamp("2026-12-01", tz="UTC")


def candles(d):
    if not d or d.get("status") != 200 or not isinstance(d.get("body"), dict):
        return None
    return ((d["body"].get("data") or {}).get("attributes") or {}).get("ohlcv_list") or []


def main():
    with C.Step("f1b_activity"):
        tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address", "created", "vol24_usd"])
        tb["created_ts"] = pd.to_datetime(tb["created"], utc=True)
        rows = []
        status_listing, has_second = {}, 0
        for a, created, v24, cts in tb[["address", "created", "vol24_usd", "created_ts"]].itertuples(index=False):
            d1 = F.load_raw("ohlcv_day", a)
            d2 = F.load_raw("ohlcv_day", f"{a}__second")
            s1 = str(d1.get("status")) if d1 else "not_fetched"
            status_listing[s1] = status_listing.get(s1, 0) + 1
            c1, c2 = candles(d1), candles(d2)
            has_second += c2 is not None
            r = {"token_address": a}
            if c1 is None and c2 is None:
                r.update({"activity_status": "no_data"})
                rows.append(r)
                continue
            vol = {}
            for c in (c1 or []) + (c2 or []):
                day = pd.Timestamp(c[0], unit="s", tz="UTC").normalize()
                vol[day] = vol.get(day, 0.0) + float(c[5] or 0)
            pre = {k: v for k, v in vol.items() if k < PULL_DAY and v > 0}
            anyd = [k for k, v in vol.items() if v > 0]
            cday = cts.normalize()
            if pre:
                first, last = min(pre), max(pre)
                st = "within_7d" if last >= D7 else ("within_30d" if last >= D30 else "older")
            else:
                first = last = None
                st = "no_trades"
            pre1 = {k: v for k, v in pre.items() if v >= 1.0}
            if pre1:
                last1 = max(pre1)
                st1 = "within_7d" if last1 >= D7 else ("within_30d" if last1 >= D30 else "older")
            else:
                last1, st1 = None, "no_trades"
            r.update({"first_trade_day": first, "last_trade_day": last, "active_days": len(pre),
                      "vol_first_24h_usd": vol.get(cday, 0.0) + vol.get(cday + pd.Timedelta(days=1), 0.0),
                      "vol_lifetime_usd": float(sum(pre.values())),
                      "vol_7d_before_pull_usd": float(sum(v for k, v in pre.items() if k >= D7)),
                      "vol_24h_before_pull_approx_usd": float(vol.get(D1, 0.0)),
                      "activity_status": st, "life_days": (last - first).days if pre else None,
                      "last_trade_day_any": max(anyd) if anyd else None, "used_second_pool": c2 is not None,
                      "last_trade_day_volume_usd": float(pre[last]) if pre else None,
                      "first_trade_day_1usd": min(pre1) if pre1 else None, "last_trade_day_1usd": last1, "active_days_1usd": len(pre1),
                      "activity_status_1usd": st1, "life_days_1usd": (last1 - min(pre1)).days if pre1 else None})
            rows.append(r)
        df = pd.DataFrame(rows)
        for c in ("first_trade_day", "last_trade_day", "last_trade_day_any", "first_trade_day_1usd", "last_trade_day_1usd"):
            df[c] = pd.to_datetime(df[c], utc=True)
        df["active_days"] = df["active_days"].astype("Int32")
        df["life_days"] = df["life_days"].astype("Int32")
        df["active_days_1usd"] = df["active_days_1usd"].astype("Int32")
        df["life_days_1usd"] = df["life_days_1usd"].astype("Int32")
        df = df.merge(tb[["address", "vol24_usd"]].rename(columns={"address": "token_address"}), on="token_address", how="left")
        tmp = C.DER / "activity.parquet.tmp"
        df.drop(columns=["vol24_usd"]).to_parquet(tmp, index=False)
        os.replace(tmp, C.DER / "activity.parquet")
        ok = df[df["activity_status"] != "no_data"]
        v24 = ok["vol24_usd"]
        d1v = ok["vol_24h_before_pull_approx_usd"]
        out = {"tokens": len(df), "listing_ohlcv_status": status_listing, "tokens_with_second_pool_candles": int(has_second),
               "activity_status": df["activity_status"].value_counts().to_dict(),
               "activity_status_1usd": df["activity_status_1usd"].value_counts().to_dict(),
               "last_trade_day_volume_lt_1usd": int((ok["last_trade_day_volume_usd"] < 1).sum()),
               "last_trade_day_top": {str(k)[:10]: int(v) for k, v in ok["last_trade_day"].value_counts().head(10).items()},
               "vol24_vs_dec1_candle": {"tokens_compared": int(len(ok)),
                                        "vol24_gt0_and_dec1_eq0": int(((v24 > 0) & (d1v == 0)).sum()),
                                        "vol24_gt0": int((v24 > 0).sum()),
                                        "vol24_eq0_and_dec1_gt0": int(((v24 == 0) & (d1v > 0)).sum()),
                                        "both_gt0": int(((v24 > 0) & (d1v > 0)).sum()), "both_eq0": int(((v24 == 0) & (d1v == 0)).sum())},
               "active_days": {"median": float(ok["active_days"].median()), "p90": float(ok["active_days"].quantile(0.9)),
                               "one_day_only": int((ok["active_days"] == 1).sum())},
               "life_days": {"median": float(ok["life_days"].median()), "zero": int((ok["life_days"] == 0).sum())},
               "vol_lifetime_usd": {"median": float(ok["vol_lifetime_usd"].median()), "p90": float(ok["vol_lifetime_usd"].quantile(0.9))},
               "vol_first_24h_usd": {"median": float(ok["vol_first_24h_usd"].median())},
               "vol_7d_before_pull_usd": {"gt0": int((ok["vol_7d_before_pull_usd"] > 0).sum())}}
        C.save_json("f1b.json", out)
        print(json.dumps(out, indent=1, default=str))


if __name__ == "__main__":
    main()
