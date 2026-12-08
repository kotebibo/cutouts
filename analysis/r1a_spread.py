"""REFINE 1a: hubs by spread (no API calls, no link building).

For every kept wallet on 20+ tokens: distribution of its tokens over the best-run communities of the
current partition (data/derived/communities.npz, best_run). top_share = tokens in its most common community
/ its tokens; n_comm = number of distinct communities touched. Unlinked tokens are singleton communities in
that partition and count as communities (literal rule); n_comm_2plus (communities of 2+ tokens only) is
reported alongside.
New hub = top_share < 0.5 AND n_comm >= 10.
Then the number of 3+-shared links the new rule would give is ESTIMATED by sampling (same estimator as s2,
5,000 tokens, seed 7) before anything is built.
Writes data/derived/wallets_spread.parquet, data/derived/r1a.json.
"""
import json
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import s2_links as S2  # noqa: E402

MIN_K = 20
TOP_SHARE_MAX = 0.5
MIN_COMM = 10


def atomic_parquet(df, path):
    tmp = path.with_suffix(path.suffix + ".tmp")
    df.to_parquet(tmp, index=False)
    import os
    os.replace(tmp, path)


def main():
    with C.Step("r1a_spread"):
        inc = np.load(C.DER / "incidence.npz")
        tok, wal = inc["tok"].astype(np.int64), inc["wal"].astype(np.int64)
        wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["address", "flagged", "k", "hub"])
        kept = ~wdf["flagged"].to_numpy()
        k = wdf["k"].to_numpy().astype(np.int64)
        old_hub = wdf["hub"].to_numpy()
        com = np.load(C.DER / "communities.npz")
        best = int(com["best_run"])
        lab = com["memberships"][best].astype(np.int64)
        N = len(lab)
        csize = np.bincount(lab)

        cand = kept & (k >= MIN_K)
        sel = cand[wal]
        w_s, l_s = wal[sel], lab[tok[sel]]
        keys = w_s * (lab.max() + 1) + l_s
        uk, cnt = np.unique(keys, return_counts=True)
        uw = uk // (lab.max() + 1)
        ul = uk % (lab.max() + 1)
        starts = np.r_[0, np.flatnonzero(uw[1:] != uw[:-1]) + 1]
        wallets = uw[starts]
        top = np.maximum.reduceat(cnt, starts)
        ncomm = np.diff(np.r_[starts, len(uw)])
        big = (csize[ul] >= 2).astype(np.int64)
        ncomm2 = np.add.reduceat(big, starts)
        kk = k[wallets]
        top_share = top / kk
        new_hub_w = (top_share < TOP_SHARE_MAX) & (ncomm >= MIN_COMM)

        new_hub = np.zeros(len(k), dtype=bool)
        new_hub[wallets[new_hub_w]] = True
        sp = pd.DataFrame({"wallet_idx": wallets.astype(np.int32), "address": wdf["address"].to_numpy()[wallets],
                           "k": kk.astype(np.int32), "top_share": top_share.astype(np.float32),
                           "n_comm": ncomm.astype(np.int32), "n_comm_2plus": ncomm2.astype(np.int32),
                           "old_hub": old_hub[wallets], "new_hub": new_hub_w})
        atomic_parquet(sp, C.DER / "wallets_spread.parquet")

        # alternative rule counting only communities with 2+ tokens (reported, not used)
        alt = (top_share < TOP_SHARE_MAX) & (ncomm2 >= MIN_COMM)

        # tokens with a new hub
        hub_inc = new_hub[wal]
        tok_with_hub = np.unique(tok[hub_inc]).size

        # ---- estimate the new link count (sampling, nothing materialised)
        use_new = kept & ~new_hub & (k >= 2)
        B, cols = S2.incidence(tok, wal, use_new, N)
        rng = np.random.default_rng(7)
        samp = np.sort(rng.choice(N, S2.SAMPLE_N, replace=False))
        deg = S2.partners_ge(B, samp, C.MIN_SHARED)
        est = S2.estimate(deg.astype(float), N)
        # largest single-wallet pair counts among link-forming wallets (k(k-1)/2)
        kl = np.sort(k[use_new])[::-1]
        out = {
            "rule": f"kept wallet on {MIN_K}+ tokens with top-community share < {TOP_SHARE_MAX} and {MIN_COMM}+ best-run communities touched",
            "partition": f"communities.npz best run (seed {int(com['seeds'][best])}); unlinked tokens are singleton communities",
            "wallets_on_20plus": int(cand.sum()),
            "top_share": {"p10": float(np.percentile(top_share, 10)), "median": float(np.median(top_share)), "p90": float(np.percentile(top_share, 90))},
            "n_comm": {"median": float(np.median(ncomm)), "p90": float(np.percentile(ncomm, 90)), "max": int(ncomm.max())},
            "wallets_top_share_lt_0_5": int((top_share < TOP_SHARE_MAX).sum()),
            "wallets_n_comm_ge_10": int((ncomm >= MIN_COMM).sum()),
            "new_hubs": int(new_hub.sum()),
            "new_hubs_if_only_2plus_communities_counted": int(alt.sum()),
            "old_hubs": int(old_hub.sum()),
            "both_old_and_new": int((old_hub & new_hub).sum()),
            "old_only": int((old_hub & ~new_hub).sum()),
            "new_only": int((new_hub & ~old_hub).sum()),
            "new_hub_k": {"min": int(k[new_hub].min()), "median": float(np.median(k[new_hub])), "max": int(k[new_hub].max())} if new_hub.any() else None,
            "old_only_k": {"min": int(k[old_hub & ~new_hub].min()), "median": float(np.median(k[old_hub & ~new_hub])), "max": int(k[old_hub & ~new_hub].max())} if (old_hub & ~new_hub).any() else None,
            "tokens_with_new_hub": int(tok_with_hub),
            "link_forming_wallets_new_rule": int(use_new.sum()),
            "largest_link_forming_k": kl[:10].tolist(),
            "pairs_from_largest_wallet": int(kl[0] * (kl[0] - 1) // 2) if len(kl) else 0,
            "estimated_links_new_rule": est,
        }
        C.save_json("r1a.json", out)
        print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
