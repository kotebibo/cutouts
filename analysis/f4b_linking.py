"""Fix round, part D (second half): linking wallets vs the wallets in the launch minute and in recent small trades
(no API calls). Run after f4_launch.py.

Linking wallets of a core = kept non-hub (v2) wallets on 2+ of its tokens (traders or holders).
First-minute wallets: not available (minute candles carry no wallets; the trades endpoint covers only the last 24 hours).
Recent small-trade wallets of a core = tx_from_address of trades under $1 on the core's sampled tokens (last 24 hours
at fetch time). Reported per old-cohort core: linking wallets, recent small-trade wallets, overlap, and both shares.
Writes data/derived/f4b.json.
"""
import json
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402


def main():
    with C.Step("f4b_linking"):
        ls = pd.read_parquet(C.DER / "launch_sample.parquet")
        tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "stable_core_id"])
        inc = np.load(C.DER / "incidence.npz")
        t_, w_ = inc["tok"], inc["wal"]
        wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["address", "flagged"])
        hub = np.load(C.DER / "hubs_v2.npy")
        ok = (~wdf["flagged"].to_numpy()) & ~hub
        addr = wdf["address"].to_numpy()
        core = tok["stable_core_id"].fillna(0).astype(int).to_numpy()
        sel = ok[w_]
        tt, ww = t_[sel], w_[sel]
        cc = core[tt]
        rows = []
        for c in sorted(ls.loc[ls["group"] == "old", "core_or_subcore"].unique()):
            m = cc == c
            u, n = np.unique(ww[m], return_counts=True)
            link = set(addr[u[n >= 2]])
            sub = ls[(ls["group"] == "old") & (ls["core_or_subcore"] == c)]
            small = set()
            for s in sub["recent_small_wallets"]:
                small.update(json.loads(s))
            ov = link & small
            rows.append({"core": int(c), "core_tokens": int((core == c).sum()), "sampled_tokens": int(len(sub)),
                         "sampled_with_recent_trades": int((sub["recent_trades"] > 0).sum()),
                         "linking_wallets": len(link), "recent_small_trade_wallets": len(small), "overlap": len(ov),
                         "share_of_linking_in_recent_small": round(len(ov) / len(link), 4) if link else None,
                         "share_of_recent_small_that_link": round(len(ov) / len(small), 4) if small else None,
                         "first_minute_wallets": None})
        out = {"cores": rows, "first_minute_wallets": "not measurable: minute OHLCV has no wallets; trades cover only the last 24 hours",
               "totals": {"linking_wallets": sum(r["linking_wallets"] for r in rows),
                          "recent_small_trade_wallets": sum(r["recent_small_trade_wallets"] for r in rows),
                          "overlap": sum(r["overlap"] for r in rows)}}
        C.save_json("f4b.json", out)
        print(json.dumps(out, indent=1)[:3000])


if __name__ == "__main__":
    main()
