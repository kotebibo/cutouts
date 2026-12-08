"""STEP 3: crowds (no API calls).

Hubs = kept wallets on > 500 tokens (from step 1). For each token, the hubs among its traders or holders
(saved as a sparse token x hub incidence). Hub-hub graph: weight = number of tokens two hubs share
(sparse hub x hub product, diagonal removed). Louvain (igraph community_multilevel) 10 runs, Python
`random` seeded 0..9; the run with the highest modularity defines the hub groups, numbered by size.
Token assignment: the hub group with the most hubs on the token; ties go to the lower group number
(= larger group) and are counted; tokens with no hub get "none" (-1).
Writes data/derived/crowds.npz, data/derived/hubs.parquet, data/derived/s3.json.
"""
import collections
import json
import pathlib
import random
import sys

import igraph as ig
import numpy as np
import pandas as pd
from scipy import sparse

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402


def main():
    with C.Step("s3_crowds"):
        inc = np.load(C.DER / "incidence.npz")
        tok, wal, role = inc["tok"].astype(np.int64), inc["wal"].astype(np.int64), inc["role"]
        wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["address", "k", "k_as_trader", "k_as_holder", "hub"])
        N = int(pd.read_parquet(C.DER / "tokens_base.parquet", columns=["token_idx"]).shape[0])
        hub_idx = np.flatnonzero(wdf["hub"].to_numpy())
        H = len(hub_idx)
        hmap = np.full(len(wdf), -1, dtype=np.int64)
        hmap[hub_idx] = np.arange(H)
        sel = hmap[wal] >= 0
        Bh = sparse.csr_matrix((np.ones(int(sel.sum())), (tok[sel], hmap[wal[sel]])), shape=(N, H))
        Bh.sum_duplicates()
        Bh.data[:] = 1.0
        HH = (Bh.T @ Bh).tocsr()
        HH.setdiag(0)
        HH.eliminate_zeros()
        HH = sparse.triu(HH, k=1).tocoo()
        g = ig.Graph(n=H, edges=np.column_stack([HH.row, HH.col]).tolist())
        g.es["weight"] = HH.data.astype(float).tolist()

        runs, mems = [], []
        for s in C.SEEDS:
            random.seed(s)
            lab = np.array(g.community_multilevel(weights="weight", return_levels=False).membership)
            q = g.modularity(lab.tolist(), weights="weight")
            mems.append(lab)
            runs.append({"seed": s, "modularity": round(q, 4), "modularity_full": q, "groups": int(lab.max() + 1),
                         "sizes": sorted(np.bincount(lab).tolist(), reverse=True)})
        best = int(np.argmax([r["modularity_full"] for r in runs]))  # full precision
        lab = mems[best]
        order = sorted(range(lab.max() + 1), key=lambda c: (-int((lab == c).sum()), int(np.flatnonzero(lab == c).min())))
        remap = {c: i + 1 for i, c in enumerate(order)}
        hub_group = np.array([remap[c] for c in lab], dtype=np.int32)
        G = len(order)

        # tokens touched per group, token assignment
        Gm = sparse.csr_matrix((np.ones(H), (np.arange(H), hub_group - 1)), shape=(H, G))
        TG = (Bh @ Gm).tocsr()          # tokens x groups: number of the group's hubs on the token (sparse)
        touched = np.asarray((TG > 0).sum(axis=0)).ravel()
        token_group = np.full(N, -1, dtype=np.int32)
        ties = 0
        for t in range(N):
            a, b = TG.indptr[t], TG.indptr[t + 1]
            if a == b:
                continue
            v = TG.data[a:b]
            c = TG.indices[a:b]
            top = v.max()
            winners = np.sort(c[v == top])
            ties += len(winners) > 1
            token_group[t] = winners[0] + 1
        assigned = collections.Counter(token_group.tolist())
        hubs_per_token = np.diff(Bh.indptr)

        np.savez_compressed(C.DER / "crowds.npz", token_group=token_group, hub_wallet_idx=hub_idx, hub_group=hub_group,
                            token_hub_indptr=Bh.indptr, token_hub_indices=Bh.indices)
        hdf = wdf.iloc[hub_idx][["address", "k", "k_as_trader", "k_as_holder"]].copy()
        hdf.insert(0, "wallet_idx", hub_idx)
        hdf["hub_group"] = hub_group
        hdf.to_parquet(C.DER / "hubs.parquet", index=False)

        groups = []
        for gi in range(1, G + 1):
            m = hub_group == gi
            ks = wdf["k"].to_numpy()[hub_idx[m]]
            groups.append({"group": gi, "hubs": int(m.sum()), "hub_k_median": float(np.median(ks)), "hub_k_max": int(ks.max()),
                           "tokens_touched": int(touched[gi - 1]), "tokens_assigned": int(assigned.get(gi, 0))})
        out = {"hubs": H, "hub_hub_edges": int(len(HH.data)), "hub_hub_possible_pairs": H * (H - 1) // 2,
               "hub_hub_density": round(len(HH.data) / max(H * (H - 1) / 2, 1), 4),
               "shared_tokens_per_hub_pair": {"median": float(np.median(HH.data)), "max": int(HH.data.max())} if len(HH.data) else None,
               "louvain_runs": runs, "best_run_seed": C.SEEDS[best], "hub_groups": G, "groups": groups,
               "tokens_with_any_hub": int((hubs_per_token > 0).sum()), "tokens_none": int((token_group == -1).sum()),
               "hubs_per_token": {"median_among_tokens_with_hub": float(np.median(hubs_per_token[hubs_per_token > 0])) if (hubs_per_token > 0).any() else 0,
                                  "max": int(hubs_per_token.max())},
               "assignment_ties_broken_to_larger_group": int(ties)}
        C.save_json("s3.json", out)
        print(json.dumps(out, indent=1, default=str)[:3000])


if __name__ == "__main__":
    main()
