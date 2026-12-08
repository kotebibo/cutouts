"""Night task 3: families of cores (no API or RPC calls).

Two cores are joined when
  (a) they are one of the pairs whose shared-name count is above the 99th percentile of 200 shuffles
      (data/derived/related_cores.parquet; research/mapproof.md, task 2), or
  (b) their first-minute buyer pools overlap by 10% or more: wallets that bought in the first 60 seconds of read tokens
      of both cores / the smaller of the two pools, with at least 3 shared wallets (launch_buyers.parquet, from
      n2_launch_cores.py).
Joined pairs chain most cores into one connected group, so a family is a Louvain community of the pair graph (python-igraph
community_multilevel, resolution 1; each qualifying reason adds 1 to a pair's weight; seeds 0-9, highest modularity
kept), with 2 or more cores. Family ids rank families by token count (family 1 holds the most tokens). Cores in no pair
have no family.
Writes data/derived/families.parquet (core_id, family_id, family_cores, family_tokens), family_pairs.parquet, n3.json.
"""
import itertools
import json
import pathlib
import random
import sys

import igraph as ig
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

OVERLAP, MIN_SHARED = 0.10, 3


def main():
    with C.Step("n3_families"):
        cores = pd.read_parquet(C.DER / "cores.parquet", columns=["core_id", "tokens"])
        size = dict(zip(cores["core_id"].astype(int), cores["tokens"].astype(int)))
        rel = pd.read_parquet(C.DER / "related_cores.parquet")
        name_pairs = {tuple(sorted((int(a), int(b)))) for a, b in zip(rel["core_id"], rel["related_core_id"])}
        lb = pd.read_parquet(C.DER / "launch_buyers.parquet")
        pools = {int(c): set(g["wallet"]) for c, g in lb.groupby("core_id")}
        buyer_pairs, below_floor = {}, 0
        for a, b in itertools.combinations(sorted(pools), 2):
            A, B = pools[a], pools[b]
            if not A or not B:
                continue
            sh = len(A & B)
            ov = sh / min(len(A), len(B))
            if ov >= OVERLAP:
                if sh >= MIN_SHARED:
                    buyer_pairs[(a, b)] = {"shared_buyers": sh, "overlap": round(ov, 4)}
                else:
                    below_floor += 1
        pairs = []
        for k in sorted(name_pairs | set(buyer_pairs)):
            why = "names+buyers" if k in name_pairs and k in buyer_pairs else ("names" if k in name_pairs else "buyers")
            pairs.append({"core_a": k[0], "core_b": k[1], "reason": why, **buyer_pairs.get(k, {"shared_buyers": None, "overlap": None})})
        # connected groups (union-find)
        parent = {c: c for c in size}

        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x
        for p in pairs:
            ra, rb = find(p["core_a"]), find(p["core_b"])
            if ra != rb:
                parent[ra] = rb
        groups = {}
        for c in size:
            groups.setdefault(find(c), []).append(c)
        comps = sorted((g for g in groups.values() if len(g) >= 2), key=lambda g: (-sum(size[c] for c in g), min(g)))
        # Joined pairs chain most cores into one connected group, so families are the Louvain communities of the pair
        # graph (each qualifying reason adds 1 to a pair's weight; 10 seeds; highest modularity kept).
        ids = sorted(size)
        ix = {c: i for i, c in enumerate(ids)}
        g = ig.Graph(n=len(ids), edges=[(ix[p["core_a"]], ix[p["core_b"]]) for p in pairs])
        g.es["weight"] = [2.0 if p["reason"] == "names+buyers" else 1.0 for p in pairs]
        runs = []
        for s in range(10):
            random.seed(s)
            cl = g.community_multilevel(weights="weight", return_levels=False)
            runs.append((g.modularity(cl.membership, weights="weight"), s, cl.membership))
        best = max(runs, key=lambda r: (r[0], -r[1]))
        ari = [ig.compare_communities(best[2], r[2], method="ari") for r in runs if r[1] != best[1]]
        comm = {}
        for c in ids:
            if g.degree(ix[c]) > 0:
                comm.setdefault(best[2][ix[c]], []).append(c)
        fams = sorted((v for v in comm.values() if len(v) >= 2), key=lambda v: (-sum(size[c] for c in v), min(v)))
        rows = []
        for i, g in enumerate(fams, 1):
            for c in sorted(g):
                rows.append({"core_id": c, "family_id": i, "family_cores": len(g), "family_tokens": sum(size[x] for x in g)})
        fam = pd.DataFrame(rows)
        fam.to_parquet(C.DER / "families.parquet", index=False)
        pd.DataFrame(pairs).to_parquet(C.DER / "family_pairs.parquet", index=False)
        summ = {
            "rule": {"name_pairs": "above 99th percentile of 200 shuffles", "buyer_overlap_min": OVERLAP,
                     "buyer_shared_min": MIN_SHARED, "overlap_base": "smaller pool"},
            "cores": len(size), "cores_with_buyer_pool": len(pools),
            "name_pairs": len(name_pairs), "buyer_pairs": len(buyer_pairs), "buyer_pairs_also_name_pairs": len(name_pairs & set(buyer_pairs)),
            "buyer_pairs_10pct_but_under_3_shared": below_floor, "pairs_total": len(pairs),
            "connected_groups": len(comps), "largest_connected_group": {"cores": len(comps[0]), "tokens": sum(size[c] for c in comps[0])} if comps else None,
            "louvain": {"engine": f"python-igraph {ig.__version__} community_multilevel", "seeds": "0-9", "best_seed": best[1],
                        "modularity": round(best[0], 4), "ari_best_vs_other_runs_mean": round(sum(ari) / len(ari), 4) if ari else None,
                        "ari_min": round(min(ari), 4) if ari else None},
            "families": len(fams), "cores_in_families": int(len(fam)), "tokens_in_families": int(fam.drop_duplicates("family_id")["family_tokens"].sum()) if len(fam) else 0,
            "cores_without_family": len(size) - int(len(fam)),
            "family_list": [{"family_id": i, "cores": sorted(g), "n_cores": len(g), "tokens": sum(size[c] for c in g)} for i, g in enumerate(fams, 1)],
        }
        C.save_json("n3.json", summ)
        print(json.dumps({k: v for k, v in summ.items() if k != "family_list"}, indent=1))
        for f in summ["family_list"][:15]:
            print(f"family {f['family_id']}: {f['n_cores']} cores, {f['tokens']:,} tokens: {f['cores'][:20]}")


if __name__ == "__main__":
    main()
