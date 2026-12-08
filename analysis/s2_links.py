"""STEP 2: links and communities (no API calls).

Links: non-hub kept wallets only (hub = kept wallet on > 500 tokens). Weight per wallet = 1 / ln(1 + k),
k = tokens the wallet is on. Link between two tokens if they share >= 3 such wallets; strength = sum of
the shared wallets' weights. Computed exactly with sparse row-block products (count and strength in one
complex-valued product: data 1 + i*weight); never a dense matrix. Only links passing the filter are kept.

Hubs-included link count: estimated by SAMPLING (5,000 random tokens; each sampled token's exact number of
partners with >= 3 shared wallets counting hubs too; total = N/2 * mean, 95% CI with finite-population
correction). The same estimator is applied to the non-hub graph and compared with its exact count.

Louvain: igraph community_multilevel (Louvain), weights = strength, resolution 1, 10 runs; igraph draws from
Python's `random`, seeded 0..9 before each run. Best run = highest modularity.
Stable cores: tokens together in >= 8 of 10 runs. Exact via pigeonhole: two tokens agree in >= 8 runs iff
their labels match on all runs of some 8-run subset; tokens are grouped by label for each of the 45
subsets and groups are joined (connected components). Core = such a group with >= 5 tokens.
Writes data/derived/links.npz, data/derived/communities.npz, data/derived/s2.json.
"""
import itertools
import json
import math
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

BLOCK_BUDGET = 12_000_000   # max partner incidences per row block
SAMPLE_N = 5_000


def incidence(tok, wal, use, N):
    cols = np.flatnonzero(use)
    cmap = np.full(len(use), -1, dtype=np.int64)
    cmap[cols] = np.arange(len(cols))
    sel = use[wal]
    B = sparse.csr_matrix((np.ones(int(sel.sum()), dtype=np.float64), (tok[sel], cmap[wal[sel]])), shape=(N, len(cols)))
    B.sum_duplicates()
    return B, cols


def blocks(row_cost, budget):
    out, start, acc = [], 0, 0
    for i, c in enumerate(row_cost):
        if acc and acc + c > budget:
            out.append((start, i))
            start, acc = i, 0
        acc += c
    out.append((start, len(row_cost)))
    return out


def partners_ge(B, rows, thr, bs=100):
    """For each row in `rows`: number of other tokens sharing >= thr wallets (exact, row-block products)."""
    BT = B.T.tocsr()
    res = np.zeros(len(rows), dtype=np.int64)
    for s in range(0, len(rows), bs):
        r = rows[s:s + bs]
        P = (B[r] @ BT).tocsr()
        for q in range(len(r)):
            v = P.data[P.indptr[q]:P.indptr[q + 1]]
            c = P.indices[P.indptr[q]:P.indptr[q + 1]]
            res[s + q] = int(((v >= thr) & (c != r[q])).sum())
    return res


def estimate(deg, N):
    n = len(deg)
    m, sd = deg.mean(), deg.std(ddof=1)
    fpc = math.sqrt((N - n) / (N - 1))
    half = 1.96 * sd / math.sqrt(n) * fpc * N / 2
    return {"estimate": round(m * N / 2), "ci95_low": round(m * N / 2 - half), "ci95_high": round(m * N / 2 + half),
            "sampled_tokens": n, "mean_partners": round(float(m), 3), "sd_partners": round(float(sd), 3)}


def main():
    with C.Step("s2_links"):
        t0 = time.time()
        inc = np.load(C.DER / "incidence.npz")
        tok, wal = inc["tok"].astype(np.int64), inc["wal"].astype(np.int64)
        wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["flagged", "k", "hub"])
        kept = ~wdf["flagged"].to_numpy()
        k = wdf["k"].to_numpy()
        hub = wdf["hub"].to_numpy()
        N = int(pd.read_parquet(C.DER / "tokens_base.parquet", columns=["token_idx"]).shape[0])

        # ---- exact links, non-hub wallets
        use = kept & ~hub & (k >= 2)
        B, cols = incidence(tok, wal, use, N)
        w = 1.0 / np.log1p(k[cols])
        Bc = B.astype(np.complex128)
        Bc.data = 1.0 + 1j * w[Bc.indices]
        BcT = Bc.T.tocsr()
        row_cost = np.asarray(B @ k[cols].astype(np.float64)).ravel()
        I, J, CNT, STR = [], [], [], []
        bl = blocks(row_cost, BLOCK_BUDGET)
        for bi, (r0, r1) in enumerate(bl):
            P = (B[r0:r1] @ BcT).tocoo()
            rr = P.row.astype(np.int64) + r0
            cnt = np.rint(P.data.real).astype(np.int64)
            m = (P.col > rr) & (cnt >= C.MIN_SHARED)
            I.append(rr[m].astype(np.int32)); J.append(P.col[m].astype(np.int32))
            CNT.append(cnt[m].astype(np.int16)); STR.append(P.data.imag[m].astype(np.float32))
            if bi % 10 == 0:
                print(f"  block {bi + 1}/{len(bl)} rows {r1:,}/{N:,} links so far {sum(len(x) for x in I):,} peak {C.peak_mb()} MB", flush=True)
            del P, rr, cnt, m
        I, J, CNT, STR = (np.concatenate(x) for x in (I, J, CNT, STR))
        np.savez_compressed(C.DER / "links.npz", i=I, j=J, shared=CNT, strength=STR)
        t_links = time.time() - t0
        linked = np.zeros(N, dtype=bool)
        linked[I] = True
        linked[J] = True

        # ---- hubs-included link count by sampling (validated on the non-hub graph)
        t1 = time.time()
        rng = np.random.default_rng(7)
        samp = np.sort(rng.choice(N, SAMPLE_N, replace=False))
        use_all = kept & (k >= 2)
        Ball, _ = incidence(tok, wal, use_all, N)
        deg_all = partners_ge(Ball, samp, C.MIN_SHARED)
        del Ball
        deg_nh = partners_ge(B, samp, C.MIN_SHARED)
        est_all = estimate(deg_all.astype(float), N)
        est_nh = estimate(deg_nh.astype(float), N)
        t_sample = time.time() - t1

        # ---- Louvain x10
        t2 = time.time()
        g = ig.Graph(n=N)
        for s in range(0, len(I), 2_000_000):
            g.add_edges(np.column_stack([I[s:s + 2_000_000], J[s:s + 2_000_000]]).tolist())
        g.es["weight"] = STR.astype(np.float64).tolist()
        runs, mem = [], []
        for s in C.SEEDS:
            random.seed(s)
            cl = g.community_multilevel(weights="weight", return_levels=False)
            lab = np.array(cl.membership, dtype=np.int32)
            q = g.modularity(lab.tolist(), weights="weight")
            sizes = np.sort(np.bincount(lab))[::-1]
            mem.append(lab)
            runs.append({"seed": s, "modularity": round(q, 4), "modularity_full": q, "communities_total": int(len(sizes)),
                         "communities_2plus": int((sizes >= 2).sum()), "communities_5plus": int((sizes >= 5).sum()),
                         "largest_30": sizes[:30].tolist(),
                         "share_tokens_in_5plus": round(float(sizes[sizes >= 5].sum()) / N, 4)})
            print(f"  louvain seed {s}: Q={q:.4f} 5+={runs[-1]['communities_5plus']} peak {C.peak_mb()} MB", flush=True)
        random.seed(0)
        rep = np.array(g.community_multilevel(weights="weight", return_levels=False).membership)
        reproducible = bool(np.array_equal(rep, mem[0]))
        M = np.vstack(mem)
        best = int(np.argmax([r["modularity_full"] for r in runs]))  # full precision
        t_louvain = time.time() - t2

        # ---- stable cores (>= 8 of 10 runs)
        t3 = time.time()
        ei, ej = [], []
        subsets = list(itertools.combinations(range(len(C.SEEDS)), C.STABLE_MIN_RUNS))
        for S in subsets:
            _, inv = np.unique(M[list(S)].T, axis=0, return_inverse=True)
            inv = inv.ravel()
            o = np.argsort(inv, kind="stable")
            same = inv[o][1:] == inv[o][:-1]
            ei.append(o[:-1][same]); ej.append(o[1:][same])
        ei, ej = np.concatenate(ei), np.concatenate(ej)
        A = sparse.csr_matrix((np.ones(len(ei), dtype=np.int8), (ei, ej)), shape=(N, N))
        _, comp = connected_components(A, directed=False)
        csize = np.bincount(comp)
        gsize = csize[comp]
        big = [c for c in np.argsort(-csize, kind="stable") if csize[c] >= C.CORE_MIN]
        core_id = np.full(N, -1, dtype=np.int32)
        for r, c in enumerate(big, 1):
            core_id[comp == c] = r
        core_sizes = [int(csize[c]) for c in big]
        best_sizes = np.bincount(M[best])
        in_best5 = best_sizes[M[best]] >= C.CORE_MIN
        t_stable = time.time() - t3
        np.savez_compressed(C.DER / "communities.npz", memberships=M, best_run=best, seeds=np.array(C.SEEDS),
                            stable_group=comp.astype(np.int32), stable_group_size=gsize.astype(np.int32), core_id=core_id)

        out = {
            "wallets_used_for_links": int(len(cols)), "rule": "kept, non-hub (k <= 500), on 2+ tokens",
            "weight_min": round(float(w.min()), 4), "weight_max": round(float(w.max()), 4),
            "row_blocks": len(bl),
            "links": int(len(I)), "tokens_with_link": int(linked.sum()), "tokens_without_link": int(N - linked.sum()),
            "shared_wallets": {"min": int(CNT.min()), "median": float(np.median(CNT)), "p99": float(np.percentile(CNT, 99)), "max": int(CNT.max())},
            "strength": {"min": round(float(STR.min()), 4), "median": round(float(np.median(STR)), 4),
                         "p99": round(float(np.percentile(STR, 99)), 4), "max": round(float(STR.max()), 4)},
            "hubs_included_links_by_sampling": est_all,
            "same_estimator_on_nonhub_graph": est_nh, "nonhub_exact_for_comparison": int(len(I)),
            "louvain_engine": f"python-igraph {ig.__version__} community_multilevel, resolution 1",
            "louvain_seed_reproducible": reproducible,
            "runs": runs, "best_run_seed": C.SEEDS[best],
            "modularity_mean": round(float(np.mean([r["modularity"] for r in runs])), 4),
            "modularity_min": min(r["modularity"] for r in runs), "modularity_max": max(r["modularity"] for r in runs),
            "stable": {"rule": f"same community in >= {C.STABLE_MIN_RUNS} of {len(C.SEEDS)} runs; groups = connected components",
                       "groups_2plus": int((csize >= 2).sum()), "groups_2_to_4": int(((csize >= 2) & (csize < 5)).sum()),
                       "cores_5plus": len(core_sizes), "core_sizes": core_sizes,
                       "tokens_in_cores_5plus": int((core_id > 0).sum()),
                       "share_all_tokens_in_cores_5plus": round(float((core_id > 0).mean()), 4),
                       "best_run_tokens_in_5plus_community": int(in_best5.sum()),
                       "of_those_in_core_5plus": int((in_best5 & (core_id > 0)).sum()),
                       "share_in_core_5plus": round(float((in_best5 & (core_id > 0)).sum() / max(in_best5.sum(), 1)), 4),
                       "of_those_in_stable_group_2plus": int((in_best5 & (gsize >= 2)).sum()),
                       "share_in_stable_group_2plus": round(float((in_best5 & (gsize >= 2)).sum() / max(in_best5.sum(), 1)), 4)},
            "seconds": {"links": round(t_links, 1), "hub_sampling": round(t_sample, 1), "louvain_10_runs": round(t_louvain, 1),
                        "stable_cores": round(t_stable, 1)},
        }
        C.save_json("s2.json", out)
        print(json.dumps({k_: v for k_, v in out.items() if k_ != "runs"}, indent=1, default=str)[:4000])


if __name__ == "__main__":
    main()
