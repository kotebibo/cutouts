"""Landing hero data (redesign): the first minutes of every read launch in which the regular seen on the most read launches
bought (research/launchmap.md "Regulars"). One row per launch, oldest first; every first-minute buy as [second after
the first transaction, buy in USD, kind] with kind 2 = that wallet, 1 = another regular (any core's pool), 0 = other.
Writes data/derived/hero_helicorder.json and web/public/data/hero_helicorder.json. No API or RPC calls.
"""
import json
import pathlib
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402


def main():
    b = pd.read_parquet(C.DER / "launch_buys.parquet")
    lt = pd.read_parquet(C.DER / "launch_tokens.parquet")
    pools = pd.read_parquet(C.DER / "wallet_pools.parquet")
    reg = set(pools["wallet"])
    per = b.groupby("wallet").agg(launches=("token", "nunique"), med=("usd", "median"))
    top = per[per.index.isin(reg)].sort_values(["launches", "med"], ascending=[False, True])
    w = top.index[0]
    toks = b.loc[b["wallet"] == w, "token"].unique()
    x = b[b["token"].isin(toks)].merge(lt[["token", "t0"]], on="token")
    rows = []
    for tok, g in x.groupby("token"):
        g = g.sort_values("t_offset_s")
        kinds = [2 if a == w else (1 if a in reg else 0) for a in g["wallet"]]
        rows.append({"token": tok, "core": int(g["core_id"].iloc[0]), "t0": int(g["t0"].iloc[0]),
                     "buys": [[int(t), round(float(u), 6), k] for t, u, k in zip(g["t_offset_s"], g["usd"].fillna(0), kinds)]})
    rows.sort(key=lambda r: r["t0"])
    out = {"wallet": w, "launches": len(rows), "buys": int(len(x)),
           "share_buys_by_regulars": round(float(x["wallet"].isin(reg).mean()), 4),
           "wallet_median_buy_usd": float(per.loc[w, "med"]), "wallet_median_second": float(x.loc[x["wallet"] == w, "t_offset_s"].median()),
           "rows": rows}
    s = json.dumps(out, separators=(",", ":"))
    (C.DER / "hero_helicorder.json").write_text(s, encoding="utf-8")
    (C.ROOT / "web" / "public" / "data" / "hero_helicorder.json").write_text(s, encoding="utf-8")
    print({k: v for k, v in out.items() if k != "rows"}, "bytes", len(s))


if __name__ == "__main__":
    main()
