"""Example tokens for the lookup box and the typical core 1 launch strip (no API or RPC calls: saved data only).

Picks (from tokens read on chain, data/derived/launch_tokens.parquet):
  1. a token of a confirmed core with the most pool wallets among its first-minute buyers (ties: more buyers, then
     address);
  2. a read token of core 12 (the borrowed-names core) if there is one, otherwise the same pick from another confirmed
     core than example 1;
  3. a core 1 token: the read token whose median first-minute buy is closest to core 1's median buy (the typical-launch
     token below is left out so the two strips differ).
Typical core 1 launch: the core 1 read token whose first-minute buyer count is closest to core 1's median
(launch_cores.median_first_minute_buyers); ties by buys, then address.
Each example's full lookup result comes from analysis/lookup.py (saved launch read + snapshot lines).
Writes web/public/data/lookup_examples.json (needs lookup_index.py to have run first).
"""
import json
import os
import pathlib
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import lookup as LK  # noqa: E402

OUT = C.ROOT / "web" / "public" / "data" / "lookup_examples.json"
BORROWED_CORE = 12


def main():
    pools = LK.Pools()
    lt = pd.read_parquet(C.DER / "launch_tokens.parquet")
    lb = pd.read_parquet(C.DER / "launch_buys.parquet")
    pw = {}
    for t, g in lb.groupby("token"):
        pw[t] = pools.count(set(g["wallet"]))["pool_wallets"]
    lt["pool_wallets"] = lt["token"].map(pw).fillna(0).astype(int)
    conf = lt[lt["core_id"].isin(pools.confirmed)].sort_values(["pool_wallets", "first_minute_buyers", "token"],
                                                               ascending=[False, False, True])
    ex1 = conf.iloc[0]
    c12 = lt[lt["core_id"] == BORROWED_CORE].sort_values(["pool_wallets", "first_minute_buyers", "token"],
                                                         ascending=[False, False, True])
    if len(c12):
        ex2, why2 = c12.iloc[0], f"core {BORROWED_CORE} (the core of borrowed names)"
    else:
        rest = conf[conf["core_id"] != ex1["core_id"]]
        ex2, why2 = rest.iloc[0], f"no read token in core {BORROWED_CORE}; another confirmed core instead"
    c1 = lt[lt["core_id"] == 1].copy()
    med_b = pools.core1["median_first_minute_buyers"]
    c1["d_buyers"] = (c1["first_minute_buyers"] - med_b).abs()
    c1["d_buys"] = (c1["buys"] - c1["buys"].median()).abs()
    typ = c1.sort_values(["d_buyers", "d_buys", "token"]).iloc[0]
    med_usd = lb[lb["core_id"] == 1].groupby("token")["usd"].median()
    c1["d_usd"] = (c1["token"].map(med_usd) - pools.core1["median_buy_usd"]).abs()
    ex3 = c1[c1["token"] != typ["token"]].sort_values(["d_usd", "token"]).iloc[0]

    def result(tok):
        r = LK.lookup(tok, use_cache=False)
        r.pop("seconds", None)
        r["origin"] = "example"
        return r

    tb = lb[lb["token"] == typ["token"]]
    typ_raw = LK.raw_from_saved(typ.to_dict(), [{"wallet": w, "t": int(o), "usd": LK.fnum(u), "sol": LK.fnum(s)}
                                                for w, o, u, s in zip(tb["wallet"], tb["t_offset_s"], tb["usd"], tb["sol"])])
    typ_b = LK.summarize(typ_raw["buys"], typ_raw["creator"], typ_raw["t0"], typ_raw["source"], pools, 1, typ_raw["extra"])
    doc = {"schema": LK.SCHEMA, "generated_at": LK.iso(LK.now_s()),
           "core1_typical": {"token": typ["token"], "core_id": 1, "t0_epoch": typ_b["t0_epoch"], "buyers": typ_b["buyers"],
                             "buys": typ_b["buys"], "median_buy_usd": typ_b["median_buy_usd"],
                             "sub_cent_buys": typ_b["sub_cent_buys"], "pool_wallets": typ_b["pool_wallets"],
                             "creator_sell_s": typ_b["creator_sell_s"], "timeline": typ_b["timeline"],
                             "picked_by": f"core 1 read token with first-minute buyers closest to core 1's median "
                                          f"({med_b:g})"},
           "examples": [
               {"label": f"Core {int(ex1['core_id'])} launch", "token": ex1["token"],
                "picked_by": "confirmed core, most pool wallets among first-minute buyers", "result": result(ex1["token"])},
               {"label": f"Core {int(ex2['core_id'])} launch", "token": ex2["token"], "picked_by": why2,
                "result": result(ex2["token"])},
               {"label": "Core 1 launch", "token": ex3["token"],
                "picked_by": "core 1 read token with median first-minute buy closest to core 1's", "result": result(ex3["token"])},
           ]}
    for e in doc["examples"]:      # names stay out of shipped files (the map masks names at build time)
        e["result"]["token_info"]["name"] = None
        e["result"]["token_info"]["symbol"] = None
    OUT.parent.mkdir(parents=True, exist_ok=True)
    tmp = OUT.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(doc, separators=(",", ":"), allow_nan=False), encoding="utf-8")
    os.replace(tmp, OUT)
    print(json.dumps({"examples": [(e["label"], e["token"], e["result"]["first_minute"].get("buyers"),
                                    e["result"]["first_minute"].get("pool_wallets")) for e in doc["examples"]],
                      "core1_typical": (typ["token"], typ_b["buyers"], typ_b["buys"]), "bytes": OUT.stat().st_size}, indent=1))


if __name__ == "__main__":
    main()
