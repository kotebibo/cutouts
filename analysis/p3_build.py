"""Task 3, part 1: rebuild hubs, links, communities and stable cores from TRAINING tokens only (no API calls).

Training = tokens created before 2026-11-02 00:00 UTC (tokens.parquet creation_time); test = the rest.
Same rules as the full run (s1 -> s2 -> r1b -> r1c), with every count taken over training tokens only:
  wallets      kept wallets (common.NON_PERSON label filter, wallets.parquet 'flagged'), traders and holders
               (incidence.npz, both roles), k = number of TRAINING tokens the wallet is on
  first pass   hub = kept wallet with k > 1% of training tokens (s1 rule); links (kept non-hub wallets on 2+ tokens,
               weight 1/ln(1+k), 3+ shared, exact sparse row blocks); Louvain x10 (igraph community_multilevel,
               resolution 1, Python `random` seeded 0-9); best run = highest modularity
  hub rule     two-part rule of r1b, applied once with the first-pass best run (unlinked tokens = one-token
               communities): part 1 k > 1% of training tokens unless 50%+ of its tokens sit in one community holding
               under 5% of training tokens; part 2 20 <= k <= 1% of training tokens, top-community share < 50% and
               10+ communities touched. Top community = lowest community id among ties (as r1b).
  final        links, Louvain x10, stable cores (together in 8+ of 10 runs, 5+ tokens) as r1c
Link counts are estimated by sampling (5,000 tokens, seed 7, as s2) before each build; the script stops above 8 million.
Writes data/derived/oot/split.npz, hubs_train.npz, links_train.npz, communities_train.npz, build.json.
"""
import itertools
import json
import pathlib
import random
import sys
import time

import igraph as ig
import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import p3_common as P  # noqa: E402
import r1c_rebuild as R1C  # noqa: E402  (stable_groups, ari: pure functions)
import s2_links as S2  # noqa: E402      (incidence, blocks, partners_ge, estimate: pure functions)


def estimate_links(tt, ww, use, N):
    B, _ = S2.incidence(tt, ww, use, N)
    rng = np.random.default_rng(P.SAMPLE_SEED)
    samp = np.sort(rng.choice(N, S2.SAMPLE_N, replace=False))
    return S2.estimate(S2.partners_ge(B, samp, C.MIN_SHARED).astype(float), N)


def build_links(tt, ww, use, k, N):
    B, cols = S2.incidence(tt, ww, use, N)
    w = 1.0 / np.log1p(k[cols])
    Bc = B.astype(np.complex128)
    Bc.data = 1.0 + 1j * w[Bc.indices]
    BcT = Bc.T.tocsr()
    row_cost = np.asarray(B @ k[cols].astype(np.float64)).ravel()
    I, J, CNT, STR = [], [], [], []
    for r0, r1 in S2.blocks(row_cost, S2.BLOCK_BUDGET):
        Pm = (B[r0:r1] @ BcT).tocoo()
        rr = Pm.row.astype(np.int64) + r0
        cnt = np.rint(Pm.data.real).astype(np.int64)
        m = (Pm.col > rr) & (cnt >= C.MIN_SHARED)
        I.append(rr[m].astype(np.int32)); J.append(Pm.col[m].astype(np.int32))
        CNT.append(cnt[m].astype(np.int16)); STR.append(Pm.data.imag[m].astype(np.float32))
        del Pm, rr, cnt, m
    I, J, CNT, STR = (np.concatenate(x) for x in (I, J, CNT, STR))
    return I, J, CNT, STR, int(len(cols))


def louvain10(I, J, STR, N, tag):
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
        runs.append({"seed": s, "modularity": round(q, 5), "modularity_full": q, "communities_total": int(len(sizes)),
                     "communities_5plus": int((sizes >= 5).sum()), "largest_5": sizes[:5].tolist(),
                     "share_tokens_in_5plus": round(float(sizes[sizes >= 5].sum()) / N, 4)})
        print(f"  [{tag}] louvain seed {s}: Q={q:.5f} 5+={runs[-1]['communities_5plus']} peak {C.peak_mb()} MB", flush=True)
    del g
    M = np.vstack(mem)
    best = int(np.argmax([r["modularity_full"] for r in runs]))
    return M, best, runs


def two_part_rule(tt, ww, kept, k, lab, cut, island_max):
    """r1b logic with training-relative cutoffs. Returns hub (bool over all wallets), part (0/1/2), rescued, details."""
    W = len(k)
    csize = np.bincount(lab)
    cand = kept & (k >= P.PART2_MIN_K)
    sel = cand[ww]
    L = int(lab.max()) + 1
    keys = ww[sel] * L + lab[tt[sel]]
    uk, cnt = np.unique(keys, return_counts=True)
    uw, ul = uk // L, uk % L
    starts = np.r_[0, np.flatnonzero(uw[1:] != uw[:-1]) + 1]
    wallets = uw[starts]
    seg = np.repeat(np.arange(len(starts)), np.diff(np.r_[starts, len(uw)]))
    top = np.maximum.reduceat(cnt, starts)
    is_top = cnt == top[seg]
    first_top = np.full(len(starts), -1, dtype=np.int64)
    idx = np.flatnonzero(is_top)
    first_top[seg[idx[::-1]]] = ul[idx[::-1]]          # lowest community id among ties
    ncomm = np.diff(np.r_[starts, len(uw)])
    kk = k[wallets]
    share = top / kk
    top_size = csize[first_top]
    p1_cand = kk > cut
    rescued = p1_cand & (share >= P.TOP_SHARE_MAX) & (top_size < island_max)
    part1 = p1_cand & ~rescued
    part2 = (kk >= P.PART2_MIN_K) & (kk <= cut) & (share < P.TOP_SHARE_MAX) & (ncomm >= P.MIN_COMM)
    hub = np.zeros(W, dtype=bool)
    hub[wallets[part1 | part2]] = True
    part = np.zeros(W, dtype=np.int8)
    part[wallets[part1]] = 1
    part[wallets[part2]] = 2
    resc = np.zeros(W, dtype=bool)
    resc[wallets[rescued]] = True
    det = {"kept_wallets_k_ge_20": int(len(wallets)), "part1_candidates_k_gt_cut": int(p1_cand.sum()),
           "part1_hubs": int(part1.sum()), "part1_rescued": int(rescued.sum()),
           "part1_rescued_k": sorted(kk[rescued].tolist(), reverse=True),
           "part1_rescued_top_share": sorted([round(float(x), 3) for x in share[rescued]], reverse=True),
           "part1_rescued_community_sizes": sorted(top_size[rescued].tolist(), reverse=True),
           "part2_candidates_k_20_to_cut": int(((kk >= P.PART2_MIN_K) & (kk <= cut)).sum()),
           "part2_hubs": int(part2.sum()), "hubs": int(hub.sum())}
    return hub, part, resc, det


def main():
    with P.Step("p3_build"):
        t0 = time.time()
        tokdf = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "creation_time"])
        base = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address", "created"])
        assert (tokdf["token_address"].to_numpy() == base["address"].to_numpy()).all()
        assert (pd.to_datetime(base["created"], utc=True).to_numpy() == tokdf["creation_time"].to_numpy()).all()
        N_all = len(tokdf)
        is_train = (tokdf["creation_time"] < P.SPLIT).to_numpy()
        train_idx = np.flatnonzero(is_train)
        test_idx = np.flatnonzero(~is_train)
        Ntr = len(train_idx)
        newidx = np.full(N_all, -1, dtype=np.int64)
        newidx[train_idx] = np.arange(Ntr)
        P.savez("split.npz", train_idx=train_idx.astype(np.int32), test_idx=test_idx.astype(np.int32))
        print(f"  training {Ntr:,}  test {len(test_idx):,}", flush=True)

        inc = np.load(C.DER / "incidence.npz")
        tok, wal = inc["tok"].astype(np.int64), inc["wal"].astype(np.int64)
        wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["flagged"])
        kept = ~wdf["flagged"].to_numpy()
        W = len(kept)
        sel = is_train[tok]
        tt, ww = newidx[tok[sel]], wal[sel]
        del tok, wal, sel
        k = np.bincount(ww, minlength=W).astype(np.int64)        # training tokens per wallet
        cut = P.HUB_SHARE * Ntr
        island_max = P.ISLAND_SHARE * Ntr
        out = {"split": {"rule": "training = creation_time < 2026-11-02 00:00 UTC; test = on or after",
                         "training_tokens": int(Ntr), "test_tokens": int(len(test_idx)),
                         "training_created_min": str(tokdf["creation_time"][is_train].min()),
                         "training_created_max": str(tokdf["creation_time"][is_train].max()),
                         "test_created_min": str(tokdf["creation_time"][~is_train].min()),
                         "test_created_max": str(tokdf["creation_time"][~is_train].max())},
               "training_incidences": int(len(tt)), "training_incidences_kept": int(kept[ww].sum()),
               "kept_wallets_on_training_tokens": int((kept & (k > 0)).sum()),
               "kept_wallets_on_2plus_training_tokens": int((kept & (k >= 2)).sum()),
               "cutoffs": {"part1_k_gt": round(cut, 2), "island_community_under_tokens": round(island_max, 2),
                           "part2_k_range": [P.PART2_MIN_K, round(cut, 2)], "top_share_lt": P.TOP_SHARE_MAX, "min_communities": P.MIN_COMM,
                           "note": "1% and 5% of training tokens (full run: 500 and 2,500 = 1% and 5% of 50,000)"},
               "kept_wallets_k_gt_cut": int((kept & (k > cut)).sum()), "kept_wallets_k_gt_500": int((kept & (k > 500)).sum()),
               "kept_k_max": int(k[kept].max()),
               "seeds": {"link_sampling": P.SAMPLE_SEED, "louvain": C.SEEDS}, "limit": P.LIMIT}

        # ---- first pass (s1 hub rule on training tokens)
        hub1 = kept & (k > cut)
        use1 = kept & ~hub1 & (k >= 2)
        est1 = estimate_links(tt, ww, use1, Ntr)
        out["first_pass"] = {"hubs": int(hub1.sum()), "estimated_links": est1}
        print(f"  first pass: hubs {int(hub1.sum())}, estimated links {est1['estimate']:,} (CI {est1['ci95_low']:,}-{est1['ci95_high']:,})", flush=True)
        if est1["estimate"] > P.LIMIT:
            out["stopped"] = "first-pass link estimate above 8 million"
            P.save_json("build.json", out)
            print("STOP: first-pass estimate above limit", flush=True)
            return
        I1, J1, CNT1, STR1, nw1 = build_links(tt, ww, use1, k, Ntr)
        print(f"  first pass links {len(I1):,} peak {C.peak_mb()} MB", flush=True)
        M1, best1, runs1 = louvain10(I1, J1, STR1, Ntr, "pass1")
        linked1 = np.zeros(Ntr, dtype=bool); linked1[I1] = True; linked1[J1] = True
        out["first_pass"].update({"link_forming_wallets": nw1, "links": int(len(I1)), "tokens_without_link": int(Ntr - linked1.sum()),
                                  "best_run_seed": C.SEEDS[best1], "runs": [{x: r[x] for x in r if x != "modularity_full"} for r in runs1]})
        del I1, J1, CNT1, STR1
        lab1 = M1[best1].astype(np.int64)

        # ---- two-part hub rule, applied once with the first-pass best run
        hub, part, resc, det = two_part_rule(tt, ww, kept, k, lab1, cut, island_max)
        det.update({"hubs_first_pass_rule": int(hub1.sum()), "hubs_both": int((hub & hub1).sum()),
                    "first_pass_only": int((hub1 & ~hub).sum()), "two_part_only": int((hub & ~hub1).sum()),
                    "hub_k": {"min": int(k[hub].min()), "median": float(np.median(k[hub])), "max": int(k[hub].max())},
                    "training_tokens_with_hub": int(np.unique(tt[hub[ww]]).size),
                    "partition": f"first-pass best run (seed {C.SEEDS[best1]}); unlinked tokens = one-token communities"})
        # full-run v2 hubs restricted to these wallets, for reference only
        hv2 = np.load(C.DER / "hubs_v2.npy")
        det["also_full_run_v2_hub"] = int((hub & hv2).sum())
        det["full_run_v2_hubs_on_training_tokens"] = int((hv2 & (k > 0)).sum())
        out["hubs"] = det
        P.savez("hubs_train.npz", hub=hub, part=part, rescued=resc, hub_first_pass=hub1, k_train=k.astype(np.int32))
        print(f"  two-part hubs {det['hubs']} (part 1 {det['part1_hubs']}, part 2 {det['part2_hubs']}, rescued {det['part1_rescued']})", flush=True)

        use = kept & ~hub & (k >= 2)
        est = estimate_links(tt, ww, use, Ntr)
        out["estimated_links"] = est
        print(f"  estimated links {est['estimate']:,} (CI {est['ci95_low']:,}-{est['ci95_high']:,})", flush=True)
        if est["estimate"] > P.LIMIT:
            out["stopped"] = "link estimate above 8 million"
            P.save_json("build.json", out)
            print("STOP: estimate above limit", flush=True)
            return

        # ---- final links, Louvain x10, stable cores
        t1 = time.time()
        I, J, CNT, STR, nw = build_links(tt, ww, use, k, Ntr)
        P.savez("links_train.npz", i=I, j=J, shared=CNT, strength=STR)
        linked = np.zeros(Ntr, dtype=bool); linked[I] = True; linked[J] = True
        print(f"  links {len(I):,} peak {C.peak_mb()} MB", flush=True)
        t_links = time.time() - t1
        M, best, runs = louvain10(I, J, STR, Ntr, "final")
        aris = [R1C.ari(M[a], M[b]) for a, b in itertools.combinations(range(len(C.SEEDS)), 2)]
        comp, csize, core_id, core_sizes = R1C.stable_groups(M, Ntr)
        P.savez("communities_train.npz", memberships=M, best_run=best, seeds=np.array(C.SEEDS), stable_group=comp.astype(np.int32),
                stable_group_size=csize[comp].astype(np.int32), core_id=core_id, train_idx=train_idx.astype(np.int32),
                first_pass_memberships=M1, first_pass_best_run=best1)

        # agreement with the full-run (v2, before the core 2 merge) cores on the training tokens
        full = np.load(C.DER / "communities_v2.npz")["core_id"][train_idx]
        both = (full > 0) | (core_id > 0)
        a_full = np.where(full > 0, full, -np.arange(1, Ntr + 1))[both]
        a_tr = np.where(core_id > 0, core_id, -np.arange(1, Ntr + 1))[both]
        out.update({
            "link_forming_wallets": nw, "links": int(len(I)), "tokens_with_link": int(linked.sum()), "tokens_without_link": int(Ntr - linked.sum()),
            "shared_wallets": {"min": int(CNT.min()), "median": float(np.median(CNT)), "max": int(CNT.max())},
            "runs": [{x: r[x] for x in r if x != "modularity_full"} for r in runs], "best_run_seed": C.SEEDS[best],
            "pairwise_ari_10_runs": {"mean": round(float(np.mean(aris)), 4), "min": round(min(aris), 4)},
            "stable": {"cores_5plus": len(core_sizes), "core_sizes_top30": core_sizes[:30], "core_sizes_all": core_sizes,
                       "tokens_in_cores_5plus": int((core_id > 0).sum()), "share_training_tokens_in_cores": round(float((core_id > 0).mean()), 4),
                       "cores_20plus": int(sum(1 for s in core_sizes if s >= 20)),
                       "groups_2_to_4": int(((csize >= 2) & (csize < 5)).sum())},
            "vs_full_run_cores_on_training_tokens": {
                "full_run_cores_with_training_tokens": int(len(np.unique(full[full > 0]))),
                "training_tokens_in_a_full_run_core": int((full > 0).sum()),
                "ari_core_assignment_tokens_in_a_core_either": round(R1C.ari(a_full, a_tr), 4)},
            "seconds": {"final_links": round(t_links, 1), "total": round(time.time() - t0, 1)}})
        P.save_json("build.json", out)
        print(json.dumps({x: out[x] for x in ("links", "tokens_without_link", "best_run_seed", "pairwise_ari_10_runs")}, indent=1))
        print("stable", {x: v for x, v in out["stable"].items() if x != "core_sizes_all"})
        print("vs full", out["vs_full_run_cores_on_training_tokens"])


if __name__ == "__main__":
    main()
