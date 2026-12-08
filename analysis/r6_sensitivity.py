"""REFINE 6: sensitivity of the v2 hub rule to its cutoff C (no API calls).

Reading of the rule with cutoff C (replaces 500):
  part 1: kept wallet with k > C is a hub, UNLESS >= 50% of its tokens sit in one community holding < 2,500
          tokens (5% of 50,000);
  part 2: kept wallet with 20 <= k <= C is a hub if its top community holds < 50% of its tokens and it touches
          >= 10 communities.
Communities defining hubs = the previous best run (communities.npz, seed 8) for every cutoff; unlinked tokens
are one-token communities. Per cutoff: sampled link estimate (s2 estimator) first; C = 1,000 is skipped if the
estimate is above 8 million. Then links, Louvain x10 and stable cores exactly as in r1c. C = 500 is taken from
communities_v2.npz (r1c) after checking that this function reproduces its hub set.
Cutoffs run one after another.
Writes data/derived/sens_c250.npz, sens_c1000.npz, sensitivity_cores.parquet, sens.json.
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

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import s2_links as S2  # noqa: E402
from r1c_rebuild import ari, stable_groups  # noqa: E402

ISLAND_MAX = 2500
LIMIT = 8_000_000
CUTOFFS = [250, 1000]


def wallet_spread(tok, wal, kept, k, lab, csize):
    cand = kept & (k >= 20)
    sel = cand[wal]
    L = lab.max() + 1
    uk, cnt = np.unique(wal[sel] * L + lab[tok[sel]], return_counts=True)
    uw, ul = uk // L, uk % L
    starts = np.r_[0, np.flatnonzero(uw[1:] != uw[:-1]) + 1]
    seg = np.repeat(np.arange(len(starts)), np.diff(np.r_[starts, len(uw)]))
    top = np.maximum.reduceat(cnt, starts)
    idx = np.flatnonzero(cnt == top[seg])
    first_top = np.full(len(starts), -1, dtype=np.int64)
    first_top[seg[idx[::-1]]] = ul[idx[::-1]]
    wallets = uw[starts]
    return wallets, top / k[wallets], np.diff(np.r_[starts, len(uw)]), csize[first_top]


def hub_rule(cut, wallets, share, ncomm, top_size, k, n_wallets):
    kk = k[wallets]
    p1c = kk > cut
    rescued = p1c & (share >= 0.5) & (top_size < ISLAND_MAX)
    part1 = p1c & ~rescued
    part2 = (kk >= 20) & (kk <= cut) & (share < 0.5) & (ncomm >= 10)
    hub = np.zeros(n_wallets, dtype=bool)
    hub[wallets[part1 | part2]] = True
    return hub, {"part1_hubs": int(part1.sum()), "part1_rescued": int(rescued.sum()), "part2_hubs": int(part2.sum()),
                 "hubs": int(hub.sum())}


def build(tok, wal, kept, k, hub, N):
    use = kept & ~hub & (k >= 2)
    B, cols = S2.incidence(tok, wal, use, N)
    w = 1.0 / np.log1p(k[cols])
    Bc = B.astype(np.complex128)
    Bc.data = 1.0 + 1j * w[Bc.indices]
    BcT = Bc.T.tocsr()
    row_cost = np.asarray(B @ k[cols].astype(np.float64)).ravel()
    I, J, STR = [], [], []
    for r0, r1 in S2.blocks(row_cost, S2.BLOCK_BUDGET):
        P = (B[r0:r1] @ BcT).tocoo()
        rr = P.row.astype(np.int64) + r0
        cnt = np.rint(P.data.real).astype(np.int64)
        m = (P.col > rr) & (cnt >= C.MIN_SHARED)
        I.append(rr[m].astype(np.int32)); J.append(P.col[m].astype(np.int32)); STR.append(P.data.imag[m].astype(np.float32))
        del P, rr, cnt, m
    return np.concatenate(I), np.concatenate(J), np.concatenate(STR)


def louvain10(I, J, STR, N):
    g = ig.Graph(n=N)
    for s in range(0, len(I), 2_000_000):
        g.add_edges(np.column_stack([I[s:s + 2_000_000], J[s:s + 2_000_000]]).tolist())
    g.es["weight"] = STR.astype(np.float64).tolist()
    mem, qs = [], []
    for s in C.SEEDS:
        random.seed(s)
        lab = np.array(g.community_multilevel(weights="weight", return_levels=False).membership, dtype=np.int32)
        mem.append(lab)
        qs.append(g.modularity(lab.tolist(), weights="weight"))
    return np.vstack(mem), qs


def main():
    with C.Step("r6_sensitivity"):
        t0 = time.time()
        inc = np.load(C.DER / "incidence.npz")
        tok, wal = inc["tok"].astype(np.int64), inc["wal"].astype(np.int64)
        wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["flagged", "k"])
        kept = ~wdf["flagged"].to_numpy()
        k = wdf["k"].to_numpy().astype(np.int64)
        com = np.load(C.DER / "communities.npz")
        lab = com["memberships"][int(com["best_run"])].astype(np.int64)
        N = len(lab)
        csize = np.bincount(lab)
        wallets, share, ncomm, top_size = wallet_spread(tok, wal, kept, k, lab, csize)

        h500, info500 = hub_rule(500, wallets, share, ncomm, top_size, k, len(k))
        check = bool(np.array_equal(h500, np.load(C.DER / "hubs_v2.npy")))
        v2 = np.load(C.DER / "communities_v2.npz")
        cores = {500: v2["core_id"]}
        res = {500: {**info500, "reproduces_r1b_hub_set": check, "links": int(len(np.load(C.DER / "links_v2.npz")["i"])),
                     "estimate": (C.load_json("r1b.json") or {}).get("estimated_links"),
                     "core_sizes": (C.load_json("r1c.json") or {})["stable"]["core_sizes"]}}
        rng = np.random.default_rng(7)
        samp = np.sort(rng.choice(N, S2.SAMPLE_N, replace=False))
        for cut in CUTOFFS:
            t1 = time.time()
            hub, info = hub_rule(cut, wallets, share, ncomm, top_size, k, len(k))
            use = kept & ~hub & (k >= 2)
            B, _ = S2.incidence(tok, wal, use, N)
            est = S2.estimate(S2.partners_ge(B, samp, C.MIN_SHARED).astype(float), N)
            del B
            r = {**info, "estimate": est, "largest_link_forming_k": int(k[use].max())}
            if cut == 1000 and est["estimate"] > LIMIT:
                r["skipped"] = f"estimate {est['estimate']:,} above {LIMIT:,}"
                res[cut] = r
                print(f"  C={cut}: skipped, estimate {est['estimate']:,}", flush=True)
                continue
            I, J, STR = build(tok, wal, kept, k, hub, N)
            r["links"] = int(len(I))
            print(f"  C={cut}: hubs {info['hubs']}, links {len(I):,} (est {est['estimate']:,}) peak {C.peak_mb()} MB", flush=True)
            M, qs = louvain10(I, J, STR, N)
            del I, J, STR
            comp, cs, core_id, core_sizes = stable_groups(M, N)
            best = int(np.argmax(qs))
            tmp = C.DER / f"sens_c{cut}.tmp.npz"
            np.savez_compressed(tmp, memberships=M, best_run=best, core_id=core_id, hub=hub)
            os.replace(tmp, C.DER / f"sens_c{cut}.npz")
            cores[cut] = core_id
            r.update({"modularity_min": round(min(qs), 5), "modularity_max": round(max(qs), 5), "core_sizes": core_sizes,
                      "seconds": round(time.time() - t1, 1)})
            res[cut] = r
            print(f"  C={cut}: cores {len(core_sizes)} largest {core_sizes[:5]} peak {C.peak_mb()} MB", flush=True)

        cuts = sorted(cores)
        summary = {c: {"cores_5plus": int(cores[c].max()), "largest_30": res[c]["core_sizes"][:30],
                       "tokens_in_cores": int((cores[c] > 0).sum()), "share_in_cores": round(float((cores[c] > 0).mean()), 4)} for c in cuts}
        pairs = []
        for a, b in [(500, 250), (500, 1000), (250, 1000)]:
            if a not in cores or b not in cores:
                pairs.append({"a": a, "b": b, "skipped": True})
                continue
            both = (cores[a] > 0) & (cores[b] > 0)
            pairs.append({"a": a, "b": b, "tokens_in_core_both": int(both.sum()),
                          "ari_on_those": round(ari(cores[a][both], cores[b][both]), 4)})
        # still together: 30 largest cores at 500
        together = []
        for cid in range(1, 31):
            m = cores[500] == cid
            row = {"core_500": cid, "tokens": int(m.sum())}
            for other in (250, 1000):
                if other not in cores:
                    continue
                o = cores[other][m]
                if (o > 0).any():
                    bc = np.bincount(o[o > 0])
                    t = int(bc.argmax())
                    row[f"c{other}"] = {"share": round(bc.max() / m.sum(), 4), "core": t, "core_size": int((cores[other] == t).sum())}
                else:
                    row[f"c{other}"] = {"share": 0.0, "core": None, "core_size": 0}
            together.append(row)
        # disappear / merge, every ordered pair
        changes = []
        for a, b in itertools.permutations(cuts, 2):
            targets = {}
            dis = []
            for cid in range(1, int(cores[a].max()) + 1):
                m = cores[a] == cid
                o = cores[b][m]
                inany = float((o > 0).mean())
                if inany < 0.5:
                    dis.append({"core": cid, "tokens": int(m.sum()), "share_in_any_core_at_other": round(inany, 4)})
                if (o > 0).any():
                    targets.setdefault(int(np.bincount(o[o > 0]).argmax()), []).append(cid)
            merges = [{"into_core": t, "into_size": int((cores[b] == t).sum()),
                       "cores": [{"core": c, "tokens": int((cores[a] == c).sum())} for c in cs_]}
                      for t, cs_ in sorted(targets.items()) if len(cs_) >= 2]
            changes.append({"from": a, "to": b, "disappears": dis, "merges": merges})

        tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address"])
        df = pd.DataFrame({"token_address": tb["address"]})
        for c in (250, 500, 1000):
            col = f"stable_core_id_c{c}"
            df[col] = pd.array(cores[c], dtype="Int32") if c in cores else pd.array([pd.NA] * N, dtype="Int32")
            df.loc[df[col] <= 0, col] = pd.NA
        tmp = C.DER / "sensitivity_cores.parquet.tmp"
        df.to_parquet(tmp, index=False)
        os.replace(tmp, C.DER / "sensitivity_cores.parquet")
        out = {"reading": "C replaces 500: part 1 k > C (same island exception), part 2 20 <= k <= C; communities = previous best run (seed 8) for every cutoff",
               "per_cutoff": {str(c): {kk: v for kk, v in res[c].items() if kk != "core_sizes"} for c in sorted(res)},
               "summary": {str(c): v for c, v in summary.items()}, "pairs": pairs, "still_together_top30_at_500": together,
               "changes": changes, "seconds": round(time.time() - t0, 1)}
        C.save_json("sens.json", out)
        print(json.dumps({"summary": out["summary"], "pairs": pairs}, indent=1)[:3000])


if __name__ == "__main__":
    main()
