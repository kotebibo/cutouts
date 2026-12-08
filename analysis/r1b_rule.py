"""REFINE 1b: the chosen hub rule (v2) and a sampled link-count estimate (no API calls, nothing materialised).

Communities = previous best run (communities.npz, best_run = seed 8); unlinked tokens are one-token communities.
k = tokens the kept wallet is on. A kept wallet is a hub (v2) if either:
  part 1: k > 500, UNLESS >= 50% of its tokens sit in one community holding < 2,500 tokens (5% of 50,000)
          ("rescued": works a single island, not a hub);
  part 2: 20 <= k <= 500, top-community share < 50%, and it touches >= 10 communities.
Parts 1 and 2 cannot overlap (disjoint k ranges).
The rule is applied once with the previous partition (not iterated).
Writes data/derived/wallets_spread.parquet (adds columns), data/derived/hubs_v2.npy, data/derived/r1b.json.
"""
import json
import os
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import s2_links as S2  # noqa: E402

ISLAND_MAX = 2500       # community "holds under 5% of all tokens"
LIMIT = 8_000_000       # stop if the estimate is above this


def main():
    with C.Step("r1b_rule"):
        inc = np.load(C.DER / "incidence.npz")
        tok, wal = inc["tok"].astype(np.int64), inc["wal"].astype(np.int64)
        wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["address", "flagged", "k", "hub"])
        kept = ~wdf["flagged"].to_numpy()
        k = wdf["k"].to_numpy().astype(np.int64)
        old = wdf["hub"].to_numpy() & kept
        com = np.load(C.DER / "communities.npz")
        best = int(com["best_run"])
        lab = com["memberships"][best].astype(np.int64)
        N = len(lab)
        csize = np.bincount(lab)
        rank = np.empty(len(csize), dtype=np.int64)
        rank[np.lexsort((np.arange(len(csize)), -csize))] = np.arange(1, len(csize) + 1)
        old_core = com["core_id"]

        cand = kept & (k >= 20)
        sel = cand[wal]
        L = lab.max() + 1
        keys = wal[sel] * L + lab[tok[sel]]
        uk, cnt = np.unique(keys, return_counts=True)
        uw, ul = uk // L, uk % L
        starts = np.r_[0, np.flatnonzero(uw[1:] != uw[:-1]) + 1]
        wallets = uw[starts]
        # top community per wallet (first max in community-id order)
        seg = np.repeat(np.arange(len(starts)), np.diff(np.r_[starts, len(uw)]))
        top = np.maximum.reduceat(cnt, starts)
        is_top = cnt == top[seg]
        first_top = np.full(len(starts), -1, dtype=np.int64)
        idx = np.flatnonzero(is_top)
        first_top[seg[idx[::-1]]] = ul[idx[::-1]]      # lowest community id among ties
        ncomm = np.diff(np.r_[starts, len(uw)])
        kk = k[wallets]
        share = top / kk
        top_size = csize[first_top]

        p1_cand = kk > 500
        rescued = p1_cand & (share >= 0.5) & (top_size < ISLAND_MAX)
        part1 = p1_cand & ~rescued
        part2 = (kk >= 20) & (kk <= 500) & (share < 0.5) & (ncomm >= 10)
        hub_w = part1 | part2
        hub = np.zeros(len(k), dtype=bool)
        hub[wallets[hub_w]] = True
        np.save(C.DER / "hubs_v2.npy.tmp.npy", hub)
        os.replace(C.DER / "hubs_v2.npy.tmp.npy", C.DER / "hubs_v2.npy")

        sp = pd.read_parquet(C.DER / "wallets_spread.parquet")
        add = pd.DataFrame({"wallet_idx": wallets.astype(np.int32), "top_comm_rank": rank[first_top].astype(np.int32),
                            "top_comm_size": top_size.astype(np.int32), "rescued_part1": rescued,
                            "hub_v2_part": np.where(part1, 1, np.where(part2, 2, 0)).astype(np.int8)})
        sp = sp.drop(columns=[c for c in add.columns if c in sp.columns and c != "wallet_idx"]).merge(add, on="wallet_idx", how="left")
        tmp = C.DER / "wallets_spread.parquet.tmp"
        sp.to_parquet(tmp, index=False)
        os.replace(tmp, C.DER / "wallets_spread.parquet")

        # rescued wallets by community
        resc_rows = []
        for c in np.unique(first_top[rescued]):
            m = rescued & (first_top == c)
            members = np.flatnonzero(lab == c)
            oc = old_core[members]
            oc = oc[oc > 0]
            resc_rows.append({"community_id_v1": int(rank[c]), "community_size": int(csize[c]), "rescued_wallets": int(m.sum()),
                              "rescued_k": sorted(kk[m].tolist(), reverse=True),
                              "rescued_top_share": sorted([round(float(x), 3) for x in share[m]], reverse=True),
                              "old_stable_core_of_most_tokens": int(np.bincount(oc).argmax()) if len(oc) else None})
        resc_rows.sort(key=lambda r: (-r["rescued_wallets"], r["community_id_v1"]))

        # estimate
        use = kept & ~hub & (k >= 2)
        B, _ = S2.incidence(tok, wal, use, N)
        rng = np.random.default_rng(7)
        samp = np.sort(rng.choice(N, S2.SAMPLE_N, replace=False))
        est = S2.estimate(S2.partners_ge(B, samp, C.MIN_SHARED).astype(float), N)
        hub_inc = hub[wal]
        out = {
            "partition": f"communities.npz best run (seed {int(com['seeds'][best])}); unlinked tokens = one-token communities",
            "island_max_tokens": ISLAND_MAX,
            "kept_wallets_k_gt_500": int(p1_cand.sum()),
            "part1_hubs": int(part1.sum()), "part1_rescued": int(rescued.sum()),
            "part2_candidates_k_20_500": int(((kk >= 20) & (kk <= 500)).sum()),
            "part2_hubs": int(part2.sum()),
            "overlap_part1_part2": int((part1 & part2).sum()),
            "hubs_v2": int(hub.sum()), "hubs_v1": int(old.sum()),
            "v1_and_v2": int((old & hub).sum()), "v1_only": int((old & ~hub).sum()), "v2_only": int((hub & ~old).sum()),
            "hub_v2_k": {"min": int(k[hub].min()), "median": float(np.median(k[hub])), "max": int(k[hub].max())},
            "tokens_with_hub_v2": int(np.unique(tok[hub_inc]).size),
            "rescued_by_community": resc_rows,
            "link_forming_wallets": int(use.sum()), "largest_link_forming_k": np.sort(k[use])[::-1][:10].tolist(),
            "estimated_links": est, "limit": LIMIT, "over_limit": bool(est["estimate"] > LIMIT),
        }
        C.save_json("r1b.json", out)
        print(json.dumps({kk_: v for kk_, v in out.items() if kk_ != "rescued_by_community"}, indent=1))
        print("rescued communities:", json.dumps(resc_rows)[:2000])


if __name__ == "__main__":
    main()
