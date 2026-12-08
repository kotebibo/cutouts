"""Night task 2: launch findings per core, from the tokens read on chain (no API or RPC calls).

Sample per core: the tokens picked in night task 1 (data/derived/night1_sample.json) when that core has been read
tonight, otherwise the tokens picked in the proof round (data/derived/proof1_sample.json, groups old/mid/core1).
First-minute buys: launch_parse.first_minute (same rules as research/mapproof.md, task 1).

Per core:
  tokens_read                  tokens read from the chain (2,000 or fewer transactions in mint + pools)
  skipped_over_2000            candidates skipped for more than 2,000 transactions
  median_first_minute_buyers   median over the core's read tokens of distinct first-minute buyers (creator excluded)
  median_buy_usd               median first-minute buy, all buys of the core's read tokens
  share_buys_under_1usd        share of those buys under $1
  share_buyers_recurring       first-minute buyers seen on 2+ read tokens of the same core / distinct first-minute buyers
  wallet_pool                  distinct kept (not flagged), non-hub wallets in the saved trader/holder lists of all the
                               core's tokens (the wallets the map uses to link the core)
  launch_badge                 "confirmed" when share_buyers_recurring >= 0.25 and median_buy_usd < 1;
                               "not confirmed" otherwise; "not checked" when no token was read
Writes data/derived/launch_cores.parquet, launch_buyers.parquet (core_id, wallet, tokens), launch_hist.json, n2.json.
With --check, recomputes the proof-round groups and compares them with data/derived/proof1.json.
"""
import collections
import json
import math
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import launch_parse as L  # noqa: E402

RECUR, MEDIAN_CUT = 0.25, 1.0
EDGES = [-6 + 0.5 * i for i in range(23)]   # log10 USD bin edges, $0.000001 to $100,000


def jload(p):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None


def samples():
    """core -> {"picked": [...], "skipped": n, "tried": n, "source": "night"|"proof"}"""
    out = {}
    for v in (jload(C.DER / "proof1_sample.json") or {}).values():
        c = int(v["core"])
        o = out.setdefault(c, {"picked": [], "skipped": 0, "tried": 0, "source": "proof"})
        o["picked"] += v["picked"]
        o["skipped"] += len(v["skipped_over_2000"])
        o["tried"] += v["candidates_tried"]
    for v in (jload(C.DER / "night1_sample.json") or {}).values():
        out[int(v["core"])] = {"picked": v["picked"], "skipped": len(v["skipped_over_2000"]), "tried": v["candidates_tried"],
                               "source": "night"}
    return out


def q(x, p):
    return float(np.quantile(x, p)) if len(x) else None


def hist(vals):
    h = [0] * (len(EDGES) - 1)
    zero = 0
    for v in vals:
        if v <= 0:
            zero += 1
            continue
        lv = min(max(math.log10(v), EDGES[0]), EDGES[-1] - 1e-9)
        h[int((lv - EDGES[0]) // 0.5)] += 1
    return {"edges_log10_usd": EDGES, "counts": h, "zero": zero, "n": len(vals)}


def core_stats(c, picks, price):
    buyers_per_tok, all_buys, counter, sells, recs = [], [], collections.Counter(), [], 0
    small = poolonly = 0
    for a in picks:
        rec = L.token_record(a)
        if not rec or rec.get("status") != "ok":
            continue
        recs += 1
        if not rec.get("t0"):
            buyers_per_tok.append(0)
            continue
        fm = L.first_minute(a, rec, price)
        buyers_per_tok.append(len(fm["buyers"]))
        all_buys += fm["buys"]
        small += fm["small"]
        poolonly += fm["poolonly"]
        for w in fm["buyers"]:
            counter[w] += 1
        s = rec.get("creator_sell")
        if s:
            sells.append(s["delay_s"])
    usd = np.array([b[1] for b in all_buys])
    distinct = len(counter)
    recurring = sum(1 for n in counter.values() if n >= 2)
    return {
        "tokens_read": recs, "first_minute_buyers": distinct,
        "median_first_minute_buyers": float(np.median(buyers_per_tok)) if buyers_per_tok else None,
        "buys": int(len(usd)), "median_buy_usd": q(usd, .5), "p25_buy_usd": q(usd, .25), "p75_buy_usd": q(usd, .75),
        "share_buys_under_1usd": float((usd < 1).mean()) if len(usd) else None,
        "buyers_recurring": recurring, "share_buyers_recurring": recurring / distinct if distinct else None,
        "creator_sell_found": len(sells), "creator_sell_median_s": q(np.array(sells), .5),
        "small_buys_side_from_pool": small, "pool_outflow_no_buyer_txs": poolonly,
    }, counter, usd


def badge(s):
    if not s or not s["tokens_read"]:
        return "not checked"
    ok = (s["share_buyers_recurring"] or 0) >= RECUR and s["median_buy_usd"] is not None and s["median_buy_usd"] < MEDIAN_CUT
    return "confirmed" if ok else "not confirmed"


def wallet_pools(core_ids):
    tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["stable_core_id"])
    inc = np.load(C.DER / "incidence.npz")
    t_, w_ = inc["tok"], inc["wal"]
    wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["flagged"])
    hub = np.load(C.DER / "hubs_v2.npy")
    keep = (~wdf["flagged"].to_numpy()) & ~hub
    sel = keep[w_]
    core_arr = tok["stable_core_id"].fillna(0).astype(int).to_numpy()
    df = pd.DataFrame({"c": core_arr[t_[sel]], "w": w_[sel]})
    df = df[df["c"].isin(core_ids)]
    return df.groupby("c")["w"].nunique().to_dict()


def check():
    """Recompute the proof-round groups with launch_parse and compare with proof1.json."""
    price = L.Price()
    p1 = jload(C.DER / "proof1.json")
    sample = jload(C.DER / "proof1_sample.json")
    bad = 0
    for g in p1["groups"]:
        s, counter, usd = core_stats(g["core"], sample[g["key"]]["picked"], price)
        pairs = [("median_first60_buyers_per_token", s["median_first_minute_buyers"]), ("buys", s["buys"]),
                 ("median_buy_usd", s["median_buy_usd"]), ("share_buys_under_1usd", s["share_buys_under_1usd"]),
                 ("first60_buyers", s["first_minute_buyers"]), ("first60_on_2plus_sampled_same_core", s["buyers_recurring"])]
        for k, v in pairs:
            ref = g[k]
            same = (ref is None and v is None) or (ref is not None and v is not None and abs(ref - v) <= 1e-4 * max(1, abs(ref)))
            if not same:
                bad += 1
                print(f"MISMATCH {g['key']} {k}: proof1 {ref} vs now {v}")
    print(f"check: {len(p1['groups'])} groups, {bad} mismatches")
    return bad


def main():
    with C.Step("n2_launch_cores"):
        price = L.Price()
        smp = samples()
        cores = pd.read_parquet(C.DER / "cores.parquet", columns=["core_id", "tokens"])
        pools = wallet_pools(cores["core_id"].tolist())
        rows, buyer_rows, hists = [], [], {}
        for c in cores["core_id"].astype(int):
            sp = smp.get(c)
            if sp:
                s, counter, usd = core_stats(c, sp["picked"], price)
                s.update({"skipped_over_2000": sp["skipped"], "candidates_tried": sp["tried"], "sample_source": sp["source"]})
                buyer_rows += [(c, w, n) for w, n in counter.items()]
                hists[str(c)] = hist(usd)
            else:
                s = {"tokens_read": 0}
            s["core_id"] = c
            s["wallet_pool"] = int(pools.get(c, 0))
            s["launch_badge"] = badge(s)
            rows.append(s)
        df = pd.DataFrame(rows)
        df.to_parquet(C.DER / "launch_cores.parquet", index=False)
        pd.DataFrame(buyer_rows, columns=["core_id", "wallet", "tokens"]).to_parquet(C.DER / "launch_buyers.parquet", index=False)
        conf = df.loc[df["launch_badge"] == "confirmed", "core_id"].astype(int).tolist()
        # pooled buy sizes of confirmed cores, for the landing-page chart
        pooled = []
        for c in conf:
            for a in smp[c]["picked"]:
                rec = L.token_record(a)
                if rec and rec.get("status") == "ok" and rec.get("t0"):
                    pooled += [b[1] for b in L.first_minute(a, rec, price)["buys"]]
        hists["confirmed_pooled"] = hist(pooled)
        hists["confirmed_cores"] = conf
        (C.DER / "launch_hist.json").write_text(json.dumps(hists), encoding="utf-8")
        summ = {"cores_read": int((df["tokens_read"] > 0).sum()), "tokens_read": int(df["tokens_read"].sum()),
                "skipped_over_2000": int(df.get("skipped_over_2000", pd.Series(dtype=float)).fillna(0).sum()),
                "badges": df["launch_badge"].value_counts().to_dict(), "confirmed_cores": conf,
                "confirmed_pooled_buys": len(pooled), "confirmed_pooled_median_buy_usd": q(np.array(pooled), .5),
                "rule": {"share_buyers_recurring_min": RECUR, "median_buy_usd_below": MEDIAN_CUT}}
        C.save_json("n2.json", summ)
        print(json.dumps(summ, indent=1))


if __name__ == "__main__":
    sys.exit(check() and 1 if "--check" in sys.argv else main())
