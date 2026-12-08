"""REFINE 1c: rebuild links, Louvain x10, stable cores and hub groups with the v2 hubs (no API calls).

Same methods as s2/s3 (links: kept non-hub wallets on 2+ tokens, weight 1/ln(1+k), 3+ shared, exact sparse
row-block products; Louvain = igraph community_multilevel, resolution 1, Python `random` seeded 0-9;
best run = highest modularity at full precision; stable cores = connected components of pairs together in 8+
of 10 runs, exact via the 45 eight-run subsets; cores = 5+ tokens; hub groups = Louvain on the hub-hub
shared-token graph, best of 10 seeds, token -> group with most of its hubs, ties to the larger group).
Writes data/derived/links_v2.npz, communities_v2.npz, crowds_v2.npz, hubs_v2.parquet, r1c.json.
"""
import itertools
import json
import os
import pathlib
import random
import sys
import time

import igraph as ig
import numpy as np
import pandas as pd
from scipy import sparse
from scipy.sparse.csgraph import connected_components

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import s2_links as S2  # noqa: E402


def savez(name, **arrs):
    tmp = C.DER / (name + ".tmp.npz")
    np.savez_compressed(tmp, **arrs)
    os.replace(tmp, C.DER / name)


def ari(a, b):
    _, ai = np.unique(a, return_inverse=True)
    _, bi = np.unique(b, return_inverse=True)
    ct = sparse.coo_matrix((np.ones(len(a)), (ai.ravel(), bi.ravel()))).tocsr()
    comb = lambda x: x * (x - 1) / 2  # noqa: E731
    s_ij = comb(ct.data).sum()
    s_a = comb(np.asarray(ct.sum(1)).ravel()).sum()
    s_b = comb(np.asarray(ct.sum(0)).ravel()).sum()
    n = comb(len(a))
    exp = s_a * s_b / n
    mx = (s_a + s_b) / 2
    return float((s_ij - exp) / (mx - exp)) if mx != exp else 1.0


def nmi(a, b):
    _, ai = np.unique(a, return_inverse=True)
    _, bi = np.unique(b, return_inverse=True)
    ct = sparse.coo_matrix((np.ones(len(a)), (ai.ravel(), bi.ravel()))).tocsr()
    ct.sum_duplicates()
    n = len(a)
    pa = np.asarray(ct.sum(1)).ravel() / n
    pb = np.asarray(ct.sum(0)).ravel() / n
    coo = ct.tocoo()
    pij = coo.data / n
    mi = (pij * np.log(pij / (pa[coo.row] * pb[coo.col]))).sum()
    ha = -(pa[pa > 0] * np.log(pa[pa > 0])).sum()
    hb = -(pb[pb > 0] * np.log(pb[pb > 0])).sum()
    return float(2 * mi / (ha + hb)) if (ha + hb) > 0 else 1.0


def stable_groups(M, N):
    ei, ej = [], []
    for S in itertools.combinations(range(M.shape[0]), C.STABLE_MIN_RUNS):
        _, inv = np.unique(M[list(S)].T, axis=0, return_inverse=True)
        inv = inv.ravel()
        o = np.argsort(inv, kind="stable")
        same = inv[o][1:] == inv[o][:-1]
        ei.append(o[:-1][same]); ej.append(o[1:][same])
    ei, ej = np.concatenate(ei), np.concatenate(ej)
    A = sparse.csr_matrix((np.ones(len(ei), dtype=np.int8), (ei, ej)), shape=(N, N))
    _, comp = connected_components(A, directed=False)
    csize = np.bincount(comp)
    big = [c for c in np.argsort(-csize, kind="stable") if csize[c] >= C.CORE_MIN]
    core_id = np.full(N, -1, dtype=np.int32)
    for r, c in enumerate(big, 1):
        core_id[comp == c] = r
    return comp, csize, core_id, [int(csize[c]) for c in big]


def main():
    with C.Step("r1c_rebuild"):
        t0 = time.time()
        inc = np.load(C.DER / "incidence.npz")
        tok, wal = inc["tok"].astype(np.int64), inc["wal"].astype(np.int64)
        wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["address", "flagged", "k", "k_as_trader", "k_as_holder"])
        kept = ~wdf["flagged"].to_numpy()
        k = wdf["k"].to_numpy().astype(np.int64)
        hub = np.load(C.DER / "hubs_v2.npy")
        N = int(pd.read_parquet(C.DER / "tokens_base.parquet", columns=["token_idx"]).shape[0])

        # ---- links
        use = kept & ~hub & (k >= 2)
        B, cols = S2.incidence(tok, wal, use, N)
        w = 1.0 / np.log1p(k[cols])
        Bc = B.astype(np.complex128)
        Bc.data = 1.0 + 1j * w[Bc.indices]
        BcT = Bc.T.tocsr()
        row_cost = np.asarray(B @ k[cols].astype(np.float64)).ravel()
        I, J, CNT, STR = [], [], [], []
        bl = S2.blocks(row_cost, S2.BLOCK_BUDGET)
        for r0, r1 in bl:
            P = (B[r0:r1] @ BcT).tocoo()
            rr = P.row.astype(np.int64) + r0
            cnt = np.rint(P.data.real).astype(np.int64)
            m = (P.col > rr) & (cnt >= C.MIN_SHARED)
            I.append(rr[m].astype(np.int32)); J.append(P.col[m].astype(np.int32))
            CNT.append(cnt[m].astype(np.int16)); STR.append(P.data.imag[m].astype(np.float32))
            del P, rr, cnt, m
        I, J, CNT, STR = (np.concatenate(x) for x in (I, J, CNT, STR))
        del Bc, BcT
        savez("links_v2.npz", i=I, j=J, shared=CNT, strength=STR)
        linked = np.zeros(N, dtype=bool)
        linked[I] = True
        linked[J] = True
        t_links = time.time() - t0
        print(f"  links {len(I):,} peak {C.peak_mb()} MB", flush=True)

        # ---- Louvain x10
        t1 = time.time()
        g = ig.Graph(n=N)
        for s in range(0, len(I), 2_000_000):
            g.add_edges(np.column_stack([I[s:s + 2_000_000], J[s:s + 2_000_000]]).tolist())
        g.es["weight"] = STR.astype(np.float64).tolist()
        runs, mem = [], []
        for s in C.SEEDS:
            random.seed(s)
            lab = np.array(g.community_multilevel(weights="weight", return_levels=False).membership, dtype=np.int32)
            q = g.modularity(lab.tolist(), weights="weight")
            sizes = np.sort(np.bincount(lab))[::-1]
            mem.append(lab)
            runs.append({"seed": s, "modularity": round(q, 4), "modularity_full": q, "communities_total": int(len(sizes)),
                         "communities_2plus": int((sizes >= 2).sum()), "communities_5plus": int((sizes >= 5).sum()),
                         "largest_30": sizes[:30].tolist(), "share_tokens_in_5plus": round(float(sizes[sizes >= 5].sum()) / N, 4)})
            print(f"  louvain seed {s}: Q={q:.5f} peak {C.peak_mb()} MB", flush=True)
        del g
        M = np.vstack(mem)
        best = int(np.argmax([r["modularity_full"] for r in runs]))
        aris = [ari(M[a], M[b]) for a, b in itertools.combinations(range(10), 2)]
        t_louvain = time.time() - t1

        # ---- stable cores
        comp, csize, core_id, core_sizes = stable_groups(M, N)
        gsize = csize[comp]
        best_sizes = np.bincount(M[best])
        in_best5 = best_sizes[M[best]] >= C.CORE_MIN
        savez("communities_v2.npz", memberships=M, best_run=best, seeds=np.array(C.SEEDS), stable_group=comp.astype(np.int32),
              stable_group_size=gsize.astype(np.int32), core_id=core_id)

        # ---- comparison with v1
        v1 = np.load(C.DER / "communities.npz")
        c1 = v1["core_id"]
        cmp30 = []
        for cid in range(1, min(30, len(core_sizes)) + 1):
            m = core_id == cid
            o = c1[m]
            oc = np.bincount(o[o > 0]) if (o > 0).any() else np.array([0])
            top_old = int(oc.argmax()) if (o > 0).any() else None
            cmp30.append({"core_v2": cid, "tokens": int(m.sum()), "main_v1_core": top_old,
                          "tokens_from_main_v1_core": int(oc.max()) if top_old else 0,
                          "tokens_in_no_v1_core": int((o <= 0).sum()),
                          "v1_cores_contributing": int(len(np.unique(o[o > 0])))})
        both = (c1 > 0) | (core_id > 0)
        comparison = {
            "cores_5plus_v1": int(c1.max()), "cores_5plus_v2": len(core_sizes),
            "tokens_in_cores_v1": int((c1 > 0).sum()), "tokens_in_cores_v2": int((core_id > 0).sum()),
            "share_in_cores_v1": round(float((c1 > 0).mean()), 4), "share_in_cores_v2": round(float((core_id > 0).mean()), 4),
            "largest_30_v1": np.sort(np.bincount(c1[c1 > 0]))[::-1][:30].tolist(),
            "largest_30_v2": core_sizes[:30],
            "ari_core_assignment_v1_v2_tokens_in_a_core_either": round(ari(np.where(c1 > 0, c1, -np.arange(1, N + 1))[both],
                                                                         np.where(core_id > 0, core_id, -np.arange(1, N + 1))[both]), 4),
            "ari_best_run_v1_v2": round(ari(v1["memberships"][int(v1["best_run"])], M[best]), 4),
            "v2_top30_vs_v1": cmp30,
        }

        # ---- hub groups v2 (same as s3)
        hub_idx = np.flatnonzero(hub)
        H = len(hub_idx)
        hmap = np.full(len(k), -1, dtype=np.int64)
        hmap[hub_idx] = np.arange(H)
        sel = hmap[wal] >= 0
        Bh = sparse.csr_matrix((np.ones(int(sel.sum())), (tok[sel], hmap[wal[sel]])), shape=(N, H))
        Bh.sum_duplicates()
        Bh.data[:] = 1.0
        HH = (Bh.T @ Bh).tocsr()
        HH.setdiag(0)
        HH.eliminate_zeros()
        HH = sparse.triu(HH, k=1).tocoo()
        gh = ig.Graph(n=H, edges=np.column_stack([HH.row, HH.col]).tolist())
        gh.es["weight"] = HH.data.astype(float).tolist()
        hruns, hm = [], []
        for s in C.SEEDS:
            random.seed(s)
            lab = np.array(gh.community_multilevel(weights="weight", return_levels=False).membership)
            q = gh.modularity(lab.tolist(), weights="weight")
            hm.append(lab)
            hruns.append({"seed": s, "modularity": round(q, 4), "modularity_full": q, "groups": int(lab.max() + 1),
                          "sizes": sorted(np.bincount(lab).tolist(), reverse=True)})
        hb = int(np.argmax([r["modularity_full"] for r in hruns]))
        lab = hm[hb]
        order = sorted(range(lab.max() + 1), key=lambda c: (-int((lab == c).sum()), int(np.flatnonzero(lab == c).min())))
        remap = {c: i + 1 for i, c in enumerate(order)}
        hub_group = np.array([remap[c] for c in lab], dtype=np.int32)
        G = len(order)
        Gm = sparse.csr_matrix((np.ones(H), (np.arange(H), hub_group - 1)), shape=(H, G))
        TG = (Bh @ Gm).tocsr()
        touched = np.asarray((TG > 0).sum(axis=0)).ravel()
        token_group = np.full(N, -1, dtype=np.int32)
        ties = 0
        for t in range(N):
            a, b = TG.indptr[t], TG.indptr[t + 1]
            if a == b:
                continue
            v, c = TG.data[a:b], TG.indices[a:b]
            win = np.sort(c[v == v.max()])
            ties += len(win) > 1
            token_group[t] = win[0] + 1
        savez("crowds_v2.npz", token_group=token_group, hub_wallet_idx=hub_idx, hub_group=hub_group,
              token_hub_indptr=Bh.indptr, token_hub_indices=Bh.indices)
        sp = pd.read_parquet(C.DER / "wallets_spread.parquet", columns=["wallet_idx", "hub_v2_part", "top_share", "n_comm"])
        hdf = wdf.iloc[hub_idx][["address", "k", "k_as_trader", "k_as_holder"]].copy()
        hdf.insert(0, "wallet_idx", hub_idx)
        hdf["hub_group"] = hub_group
        hdf = hdf.merge(sp, on="wallet_idx", how="left")
        tmp = C.DER / "hubs_v2.parquet.tmp"
        hdf.to_parquet(tmp, index=False)
        os.replace(tmp, C.DER / "hubs_v2.parquet")
        assigned = np.bincount(token_group[token_group > 0], minlength=G + 1)
        groups = [{"group": gi, "hubs": int((hub_group == gi).sum()),
                   "hubs_part1": int(((hub_group == gi) & (hdf["hub_v2_part"].to_numpy() == 1)).sum()),
                   "hubs_part2": int(((hub_group == gi) & (hdf["hub_v2_part"].to_numpy() == 2)).sum()),
                   "hub_k_median": float(np.median(k[hub_idx[hub_group == gi]])), "hub_k_max": int(k[hub_idx[hub_group == gi]].max()),
                   "tokens_touched": int(touched[gi - 1]), "tokens_assigned": int(assigned[gi])} for gi in range(1, G + 1)]

        est = (C.load_json("r1b.json") or {}).get("estimated_links")
        out = {
            "wallets_used_for_links": int(len(cols)), "links": int(len(I)), "links_v1": int(len(np.load(C.DER / "links.npz")["i"])),
            "estimated_links": est,
            "tokens_with_link": int(linked.sum()), "tokens_without_link": int(N - linked.sum()),
            "shared_wallets": {"min": int(CNT.min()), "median": float(np.median(CNT)), "p99": float(np.percentile(CNT, 99)), "max": int(CNT.max())},
            "strength": {"min": round(float(STR.min()), 4), "median": round(float(np.median(STR)), 4), "p99": round(float(np.percentile(STR, 99)), 4), "max": round(float(STR.max()), 4)},
            "runs": runs, "best_run_seed": C.SEEDS[best],
            "pairwise_ari_10_runs": {"mean": round(float(np.mean(aris)), 4), "min": round(min(aris), 4)},
            "stable": {"groups_2plus": int((csize >= 2).sum()), "groups_2_to_4": int(((csize >= 2) & (csize < 5)).sum()),
                       "cores_5plus": len(core_sizes), "core_sizes": core_sizes,
                       "tokens_in_cores_5plus": int((core_id > 0).sum()), "share_all_tokens_in_cores_5plus": round(float((core_id > 0).mean()), 4),
                       "best_run_tokens_in_5plus_community": int(in_best5.sum()),
                       "of_those_in_core_5plus": int((in_best5 & (core_id > 0)).sum()),
                       "share_in_core_5plus": round(float((in_best5 & (core_id > 0)).sum() / max(in_best5.sum(), 1)), 4)},
            "comparison": comparison,
            "hub_groups": {"hubs": H, "hub_hub_edges": int(len(HH.data)), "density": round(len(HH.data) / max(H * (H - 1) / 2, 1), 4),
                           "runs": hruns, "best_run_seed": C.SEEDS[hb], "groups": groups, "tokens_none": int((token_group == -1).sum()),
                           "ties_broken_to_larger_group": int(ties)},
            "seconds": {"links": round(t_links, 1), "louvain_10_runs": round(t_louvain, 1), "total": round(time.time() - t0, 1)},
        }
        C.save_json("r1c.json", out)
        print(json.dumps({x: out[x] for x in ("links", "links_v1", "tokens_without_link", "best_run_seed", "pairwise_ari_10_runs")}, indent=1))
        print("stable", {x: v for x, v in out["stable"].items() if x != "core_sizes"}, out["stable"]["core_sizes"][:30])
        print("comparison", {x: v for x, v in comparison.items() if x != "v2_top30_vs_v1"})
        print("hub groups", [(g_["group"], g_["hubs"], g_["tokens_touched"], g_["tokens_assigned"]) for g_ in groups], "none", out["hub_groups"]["tokens_none"])


if __name__ == "__main__":
    main()
