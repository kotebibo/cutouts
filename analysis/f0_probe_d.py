"""Fix round probes for parts B (multi size) and D (trades span/fields, launch-minute OHLCV on old tokens). Part 'probe', 30/min."""
import datetime as dt
import json
import pathlib
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import fixapi as F  # noqa: E402


def ts(x):
    return dt.datetime.fromtimestamp(x, dt.timezone.utc).strftime("%Y-%m-%d %H:%M")


def main():
    cl = F.Client("probe", cap=400, rate_per_min=30)
    tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address", "pool_address", "created", "dex", "vol24_usd"])
    # B: 50 pools in one multi call
    pools50 = tb["pool_address"].iloc[:50].tolist()
    s, b = cl.get(f"/onchain/networks/solana/pools/multi/{','.join(pools50)}", {"include_composition": "true"})
    n = len(b.get("data") or []) if isinstance(b, dict) else 0
    print("B multi with 50 pools: status", s, "pools returned", n, str(b)[:200] if s != 200 else "")
    F.save_raw("probe", "b_multi_50", {"status": s, "n": n})
    # D: one old token (created ~85 d before T0) with nonzero vol24, one ~30 d, one with zero vol24
    tb["created_ts"] = pd.to_datetime(tb["created"], utc=True)
    T0 = pd.Timestamp("2026-12-02T00:19:41Z")
    tb["age"] = (T0 - tb["created_ts"]).dt.days
    picks = [tb[(tb.age >= 84) & (tb.vol24_usd > 100)].iloc[0], tb[(tb.age.between(29, 31)) & (tb.vol24_usd > 100)].iloc[0],
             tb[(tb.age >= 80) & (tb.vol24_usd == 0)].iloc[0]]
    for r in picks:
        pool = r.pool_address
        s, b = cl.get(f"/onchain/networks/solana/pools/{pool}/trades", {})
        tr = (b.get("data") or []) if isinstance(b, dict) else []
        print(f"\nD token {r.address[:10]} age {r.age} d dex {r.dex} vol24 {r.vol24_usd:.2f}: trades status {s}, {len(tr)} trades")
        if tr:
            a0 = tr[0]["attributes"]
            print("  trade fields:", sorted(a0.keys()))
            times = sorted(x["attributes"]["block_timestamp"] for x in tr)
            print("  span:", times[0], "->", times[-1], "| under $1:", sum(1 for x in tr if float(x["attributes"].get("volume_in_usd") or 0) < 1))
        F.save_raw("probe", f"d_trades_{r.address[:10]}", {"status": s, "body": b})
        c0 = int(r.created_ts.timestamp())
        s, b = cl.get(f"/onchain/networks/solana/pools/{pool}/ohlcv/minute",
                      {"aggregate": 1, "before_timestamp": c0 + 1000 * 60, "limit": 1000, "currency": "usd"})
        lst = (((b or {}).get("data") or {}).get("attributes") or {}).get("ohlcv_list") if isinstance(b, dict) else None
        F.save_raw("probe", f"d_minute_{r.address[:10]}", {"status": s, "body": b})
        if lst:
            t = sorted(c[0] for c in lst)
            print(f"  minute OHLCV at launch: status {s}, {len(lst)} candles, first {ts(t[0])}, last {ts(t[-1])}, created {r.created_ts:%Y-%m-%d %H:%M}, "
                  f"candle fields {len(lst[0])}")
        else:
            print(f"  minute OHLCV at launch: status {s}, no candles: {str(b)[:200]}")
    cl.save()


if __name__ == "__main__":
    main()
