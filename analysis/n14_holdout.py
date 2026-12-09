"""Held-out check of the wallet pools (judge round 1, weakness 3). No CoinGecko calls for tokens in the saved price range.

The pools were defined from linking wallets and checked on the tokens read from the chain. This test uses tokens that were
NOT read from the chain:
  A: tokens whose saved top-trader/top-holder lists hold 5 or more wallets of one pool (seeded random 100)
  B: tokens whose saved lists hold no pool wallet, one per A token, the nearest in creation time (seeded)
For each token its first minute is read live from the chain with the token check's reader (analysis/lookup.py
chain_first_minute: ascending-order method on the mint, same buyer rules). Compared: pool wallets among first-minute
buyers, share of first-minute buyers that are pool wallets, share of first-minute buys under $1 and under $0.01.
RPC ledger: data/derived/rpc_calls_lookup.json (the check's ledger, cap 20,000). Cached per token in
data/raw/rpc/holdout/. Writes data/derived/holdout.json.
"""
import json
import pathlib
import random
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import lookup as LK  # noqa: E402

HO = C.RAW / "rpc" / "holdout"
HO.mkdir(parents=True, exist_ok=True)
N = int(sys.argv[1]) if len(sys.argv) > 1 else 100
MIN_POOL = 5


def jload(p):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def read(a, cg):
    p = HO / f"{a}.json"
    d = jload(p)
    if d is None:
        d = LK.chain_first_minute(a, LK.now_s() + 60, cg)
        tmp = p.with_suffix(".tmp")
        tmp.write_text(json.dumps(d), encoding="utf-8")
        tmp.replace(p)
    return d


def summary(rows):
    ok = [r for r in rows if r.get("buyers") is not None]
    if not ok:
        return {"tokens": len(rows), "read": 0}
    pw = np.array([r["pool_buyers"] for r in ok])
    sh = np.array([r["pool_share"] for r in ok if r["buyers"]])
    u1 = np.array([r["under_1"] for r in ok if r["buys"]])
    sc = np.array([r["sub_cent"] for r in ok if r["buys"]])
    return {"tokens": len(rows), "read": len(ok), "with_buyers": int(sum(1 for r in ok if r["buyers"])),
            "median_buyers": float(np.median([r["buyers"] for r in ok])),
            "median_pool_buyers": float(np.median(pw)), "share_tokens_5plus_pool_buyers": round(float((pw >= 5).mean()), 4),
            "median_pool_share_of_buyers": float(np.median(sh)) if len(sh) else None,
            "median_share_buys_under_1usd": float(np.median(u1)) if len(u1) else None,
            "median_share_sub_cent": float(np.median(sc)) if len(sc) else None,
            "not_read": {k: sum(1 for r in rows if r.get("status") == k) for k in {r.get("status") for r in rows if r.get("status")}}}


def main():
    with C.Step("n14_holdout"):
        pools = pd.read_parquet(C.DER / "wallet_pools.parquet")
        pool_w = set(pools["wallet"])
        pool_of = pools.groupby("wallet")["core_id"].apply(set).to_dict()
        read_tokens = set(pd.read_parquet(C.DER / "launch_tokens.parquet")["token"])
        tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "creation_time", "stable_core_id"])
        inc = np.load(C.DER / "incidence.npz")
        addr = pd.read_parquet(C.DER / "wallets.parquet", columns=["address"])["address"].to_numpy()
        df = pd.DataFrame({"t": inc["tok"], "w": addr[inc["wal"]]})
        df = df[df["w"].isin(pool_w)].drop_duplicates()
        df["core"] = df["w"].map(lambda w: sorted(pool_of[w]))
        df = df.explode("core")
        per = df.groupby(["t", "core"]).size().reset_index(name="n")
        best = per.sort_values("n", ascending=False).drop_duplicates("t").set_index("t")
        tok["best_pool"] = tok.index.map(best["core"])
        tok["best_pool_wallets"] = tok.index.map(best["n"]).fillna(0).astype(int)
        cand = tok[~tok["token_address"].isin(read_tokens)]
        A = cand[cand["best_pool_wallets"] >= MIN_POOL]
        Bpool = cand[cand["best_pool_wallets"] == 0].copy()
        rng = random.Random(14)
        a_pick = A.loc[rng.sample(list(A.index), min(N, len(A)))]
        Bpool["ct"] = pd.to_datetime(Bpool["creation_time"], utc=True).astype("int64") // 10 ** 9
        used, b_rows = set(), []
        for r in a_pick.itertuples():
            ct = pd.Timestamp(r.creation_time).value // 10 ** 9 if not isinstance(r.creation_time, (int, float)) else r.creation_time
            near = Bpool.loc[~Bpool.index.isin(used)].iloc[(Bpool.loc[~Bpool.index.isin(used), "ct"] - ct).abs().argsort()[:1]]
            used |= set(near.index)
            b_rows.append(near.index[0])
        b_pick = Bpool.loc[b_rows]
        cg = LK.CG()
        out = {"rule": {"group_A_min_pool_wallets_in_top_lists": MIN_POOL, "n": N}, "candidates_A": int(len(A))}
        for name, pick in (("A", a_pick), ("B", b_pick)):
            rows = []
            for a, bp in zip(pick["token_address"], pick["best_pool"]):
                d = read(a, cg)
                if "buys" not in d:
                    rows.append({"token": a, "status": d.get("status")})
                    continue
                buys = d["buys"]
                buyers = {b["wallet"] for b in buys}
                pb = buyers & pool_w
                usd = [b["usd"] for b in buys if b.get("usd") is not None]
                rows.append({"token": a, "best_pool_in_lists": None if bp != bp else int(bp), "buyers": len(buyers),
                             "buys": len(buys), "pool_buyers": len(pb), "pool_share": len(pb) / len(buyers) if buyers else 0.0,
                             "under_1": float(np.mean([u < 1 for u in usd])) if usd else 0.0,
                             "sub_cent": float(np.mean([u < 0.01 for u in usd])) if usd else 0.0})
            out[name] = summary(rows)
            out[name + "_rows"] = rows
        core_of = dict(zip(tok["token_address"], tok["stable_core_id"]))
        ra = [r for r in out["A_rows"] if r.get("best_pool_in_lists") is not None]
        out["A"]["same_core_as_pool"] = sum(1 for r in ra if core_of.get(r["token"]) == r["best_pool_in_lists"])
        out["rpc_ledger_lookup"] = LK.read_ledger(LK.RPC_LEDGER).get("calls")
        C.save_json("holdout.json", out)
        print(json.dumps({k: v for k, v in out.items() if not k.endswith("_rows")}, indent=1))


if __name__ == "__main__":
    main()
