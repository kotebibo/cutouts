"""REFINE 2: split the largest v2 stable core (no API calls).

Subgraph = v2 links with both ends in core 1 (data/derived/links_v2.npz, communities_v2.npz). Louvain
(igraph community_multilevel) at three resolutions above 1 (RESOLUTIONS), 10 seeds each (Python `random`
seeded 0-9). Stability per resolution = pairwise adjusted Rand index (and NMI) over the 45 seed pairs, on the
core's tokens. Chosen resolution = highest mean ARI (ties: higher mean NMI). Sub-core ids come from the
highest-modularity run (modularity at that resolution) of the chosen setting, numbered by size (1 = largest);
every core-1 token gets one. Also reported: tokens in that run's 5+ sub-groups that are together with their
sub-group in 8+ of 10 seeds (stable sub-groups, same exact method as the stable cores).
Writes data/derived/subcores_v2.npz, data/derived/r2.json.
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

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
from r1c_rebuild import ari, nmi, stable_groups  # noqa: E402

RESOLUTIONS = [2.0, 4.0, 8.0]


def main():
    with C.Step("r2_split_core"):
        t0 = time.time()
        L = np.load(C.DER / "links_v2.npz")
        I, J, S = L["i"].astype(np.int64), L["j"].astype(np.int64), L["strength"].astype(np.float64)
        core = np.load(C.DER / "communities_v2.npz")["core_id"]
        N = len(core)
        nodes = np.flatnonzero(core == 1)
        n = len(nodes)
        nmap = np.full(N, -1, dtype=np.int64)
        nmap[nodes] = np.arange(n)
        m = (nmap[I] >= 0) & (nmap[J] >= 0)
        g = ig.Graph(n=n, edges=np.column_stack([nmap[I[m]], nmap[J[m]]]).tolist())
        g.es["weight"] = S[m].tolist()
        deg = np.array(g.degree())
        res = []
        parts = {}
        for gamma in RESOLUTIONS:
            mem, runs = [], []
            for s in C.SEEDS:
                random.seed(s)
                lab = np.array(g.community_multilevel(weights="weight", return_levels=False, resolution=gamma).membership, dtype=np.int32)
                q = g.modularity(lab.tolist(), weights="weight", resolution=gamma)
                sz = np.sort(np.bincount(lab))[::-1]
                mem.append(lab)
                runs.append({"seed": s, "modularity": q, "groups": int(len(sz)), "groups_2plus": int((sz >= 2).sum()),
                             "groups_5plus": int((sz >= 5).sum()), "groups_20plus": int((sz >= 20).sum()), "largest_30": sz[:30].tolist()})
            M = np.vstack(mem)
            pairs = list(itertools.combinations(range(len(C.SEEDS)), 2))
            aris = [ari(M[a], M[b]) for a, b in pairs]
            nmis = [nmi(M[a], M[b]) for a, b in pairs]
            best = int(np.argmax([r["modularity"] for r in runs]))
            comp, csize, sid, ssizes = stable_groups(M, n)
            bl = M[best]
            bsz = np.bincount(bl)
            in5 = bsz[bl] >= 5
            res.append({"resolution": gamma, "runs": runs, "best_run_seed": C.SEEDS[best],
                        "ari_mean": round(float(np.mean(aris)), 4), "ari_min": round(min(aris), 4), "ari_max": round(max(aris), 4),
                        "nmi_mean": round(float(np.mean(nmis)), 4), "nmi_min": round(min(nmis), 4),
                        "groups_5plus_per_run": [r["groups_5plus"] for r in runs],
                        "best_run": {k: v for k, v in runs[best].items() if k != "seed"},
                        "stable_subgroups_5plus": len(ssizes), "stable_subgroup_sizes_top30": ssizes[:30],
                        "best_run_tokens_in_5plus": int(in5.sum()),
                        "of_those_in_stable_subgroup_5plus": int((in5 & (sid > 0)).sum())})
            parts[gamma] = M[best]
            print(f"  resolution {gamma}: 5+ groups {runs[best]['groups_5plus']}, ARI mean {res[-1]['ari_mean']}, NMI mean {res[-1]['nmi_mean']}", flush=True)
        pick = max(res, key=lambda r: (r["ari_mean"], r["nmi_mean"]))
        gamma = pick["resolution"]
        lab = parts[gamma]
        sz = np.bincount(lab)
        rank = np.empty(len(sz), dtype=np.int64)
        rank[np.lexsort((np.arange(len(sz)), -sz))] = np.arange(1, len(sz) + 1)
        sub = np.full(N, -1, dtype=np.int32)
        sub[nodes] = rank[lab]
        tmp = C.DER / "subcores_v2.tmp.npz"
        np.savez_compressed(tmp, sub_core_id=sub, resolution=gamma, core_tokens=nodes)
        os.replace(tmp, C.DER / "subcores_v2.npz")
        out = {"core": 1, "core_tokens": int(n), "links_inside_core": int(m.sum()),
               "core_tokens_without_link_inside_core": int((deg == 0).sum()),
               "resolutions": res, "chosen_resolution": gamma, "rule": "highest mean pairwise ARI over 10 seeds (ties: NMI)",
               "sub_cores": int(len(sz)), "sub_cores_5plus": int((sz >= 5).sum()), "sub_cores_20plus": int((sz >= 20).sum()),
               "sub_core_sizes": sorted(sz.tolist(), reverse=True), "seconds": round(time.time() - t0, 1)}
        C.save_json("r2.json", out)
        print(json.dumps({k: v for k, v in out.items() if k not in ("resolutions", "sub_core_sizes")}, indent=1))
        print("sizes", out["sub_core_sizes"][:40])


if __name__ == "__main__":
    main()
