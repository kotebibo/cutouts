"""REFINE2 item 2: stable sub-cores inside v2 core 1 at resolution 8.0 (no API calls).

The 10 runs at resolution 8 were not saved by r2 (only the chosen best run was), so they are re-run here with
the same graph and seeds (Python `random` seeded 0-9, igraph community_multilevel, resolution 8.0) and the
best run is checked against the saved sub_core_id (subcores_v2.npz). Two tokens are stably together if they
share a sub-core in 8+ of 10 runs; stable sub-cores = connected components of those pairs, computed exactly
with the 45 eight-run subsets (r1c.stable_groups). Kept: size 5+, numbered by size.
Writes data/derived/stable_subcores.npz, data/derived/r8.json.
"""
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
from r1c_rebuild import ari, stable_groups  # noqa: E402

RES = 8.0


def main():
    with C.Step("r8_stable_subcores"):
        t0 = time.time()
        L = np.load(C.DER / "links_v2.npz")
        I, J, S = L["i"].astype(np.int64), L["j"].astype(np.int64), L["strength"].astype(np.float64)
        core = np.load(C.DER / "communities_v2.npz")["core_id"]
        saved = np.load(C.DER / "subcores_v2.npz")
        N = len(core)
        nodes = np.flatnonzero(core == 1)
        assert np.array_equal(nodes, saved["core_tokens"])
        n = len(nodes)
        nmap = np.full(N, -1, dtype=np.int64)
        nmap[nodes] = np.arange(n)
        m = (nmap[I] >= 0) & (nmap[J] >= 0)
        g = ig.Graph(n=n, edges=np.column_stack([nmap[I[m]], nmap[J[m]]]).tolist())
        g.es["weight"] = S[m].tolist()
        mem, qs = [], []
        for s in C.SEEDS:
            random.seed(s)
            lab = np.array(g.community_multilevel(weights="weight", return_levels=False, resolution=RES).membership, dtype=np.int32)
            mem.append(lab)
            qs.append(g.modularity(lab.tolist(), weights="weight", resolution=RES))
        M = np.vstack(mem)
        best = int(np.argmax(qs))
        reproduced = ari(M[best], saved["sub_core_id"][nodes])
        comp, csize, sid, sizes = stable_groups(M, n)
        sizes = np.array(sizes)
        in5 = sid > 0
        in20 = in5 & (np.array([0] + sizes.tolist())[np.maximum(sid, 0)] >= 20)
        stable = np.full(N, -1, dtype=np.int32)
        stable[nodes] = sid
        tmp = C.DER / "stable_subcores.tmp.npz"
        np.savez_compressed(tmp, stable_sub_id=stable, memberships=M, nodes=nodes, best_run=best, resolution=RES)
        os.replace(tmp, C.DER / "stable_subcores.npz")
        out = {"core_1_tokens": int(n), "resolution": RES, "runs_rerun": True, "best_run_seed": C.SEEDS[best],
               "best_run_matches_saved_sub_core_id_ari": round(reproduced, 6),
               "stable_groups_2plus": int((csize >= 2).sum()), "stable_singletons": int((csize == 1).sum()),
               "stable_subcores_5plus": int(len(sizes)), "stable_subcores_20plus": int((sizes >= 20).sum()),
               "sizes": sizes.tolist(),
               "tokens_in_5plus": int(in5.sum()), "share_in_5plus": round(float(in5.mean()), 4),
               "tokens_in_20plus": int(in20.sum()), "share_in_20plus": round(float(in20.mean()), 4),
               "tokens_in_none": int((~in5).sum()), "seconds": round(time.time() - t0, 1)}
        C.save_json("r8.json", out)
        print(json.dumps({k: v for k, v in out.items() if k != "sizes"}, indent=1))
        print("sizes", out["sizes"][:60])


if __name__ == "__main__":
    main()
