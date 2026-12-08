"""maptest2 STEPS 1-2: weighted token graph + Louvain communities (no API calls).

Wallets: traders U holders from the saved Step 2 responses, minus label-dropped addresses
(same rule as step3_6_analyze.NON_PERSON). k(w) = number of sampled tokens the wallet is on.
Weight(w) = 1 / ln(1 + k(w)). Link between two tokens if they share >= 3 wallets; link strength =
sum of the weights of the shared wallets.
Louvain: networkx.community.louvain_communities(weight='weight', resolution=1, seed=s), s = 0..9.
Run A = all non-label-dropped wallets (main). Run B = same but hubs (k > 20) removed.
Stability: pairwise adjusted Rand index and normalized mutual information over the 10 partitions.
Writes raw/m2/graph_<cond>.json, raw/m2/louvain_<cond>.json.
"""
import itertools
import json
import math
import pathlib
import sys

import networkx as nx
import numpy as np
from networkx.algorithms.community import louvain_communities, modularity
from scipy import sparse

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import cg  # noqa: E402
import step3_6_analyze as an  # noqa: E402

MIN_SHARED = 3
SEEDS = list(range(10))


def ari(a, b):
    a, b = np.asarray(a), np.asarray(b)
    _, ai = np.unique(a, return_inverse=True)
    _, bi = np.unique(b, return_inverse=True)
    ct = sparse.coo_matrix((np.ones(len(a)), (ai, bi))).toarray()
    comb = lambda x: x * (x - 1) / 2  # noqa: E731
    s_ij = comb(ct).sum()
    s_a = comb(ct.sum(1)).sum()
    s_b = comb(ct.sum(0)).sum()
    n = comb(len(a))
    exp = s_a * s_b / n
    mx = (s_a + s_b) / 2
    return float((s_ij - exp) / (mx - exp)) if mx != exp else 1.0


def nmi(a, b):
    a, b = np.asarray(a), np.asarray(b)
    _, ai = np.unique(a, return_inverse=True)
    _, bi = np.unique(b, return_inverse=True)
    ct = sparse.coo_matrix((np.ones(len(a)), (ai, bi))).toarray() / len(a)
    pa, pb = ct.sum(1), ct.sum(0)
    nz = ct > 0
    mi = (ct[nz] * np.log(ct[nz] / np.outer(pa, pb)[nz])).sum()
    ha = -(pa[pa > 0] * np.log(pa[pa > 0])).sum()
    hb = -(pb[pb > 0] * np.log(pb[pb > 0])).sum()
    return float(2 * mi / (ha + hb)) if (ha + hb) > 0 else 1.0


def build(cond):
    sample, tokens, edges, labels, status, per_token, pool_addrs = an.load()
    all_w = set(edges["traders"]) | set(edges["holders"])
    comb = {w: edges["traders"].get(w, set()) | edges["holders"].get(w, set()) for w in all_w}
    drop = {w for w in all_w if any(an.NON_PERSON.search(l.split("=", 1)[1]) for l in labels.get(w, ()))}
    wt = {w: t for w, t in comb.items() if w not in drop}
    if cond == "hubs_removed":
        wt = {w: t for w, t in wt.items() if len(t) <= 0.01 * len(tokens)}
    tok_index = {t: i for i, t in enumerate(tokens)}
    wallets = sorted(wt)
    weight = np.array([1.0 / math.log(1 + len(wt[w])) for w in wallets])
    r, c = [], []
    for j, w in enumerate(wallets):
        for t in wt[w]:
            r.append(tok_index[t])
            c.append(j)
    B = sparse.csr_matrix((np.ones(len(r)), (r, c)), shape=(len(tokens), len(wallets)))
    C = (B @ B.T).tocoo()
    S = (B @ sparse.diags(weight) @ B.T).tocsr()
    m = (C.row < C.col) & (C.data >= MIN_SHARED)
    links = [(int(i), int(j), int(cnt), float(S[i, j])) for i, j, cnt in zip(C.row[m], C.col[m], C.data[m])]
    return sample, tokens, wt, wallets, weight, links


def run(cond):
    sample, tokens, wt, wallets, weight, links = build(cond)
    G = nx.Graph()
    G.add_nodes_from(range(len(tokens)))
    for i, j, cnt, s in links:
        G.add_edge(i, j, weight=s, shared=cnt)
    runs, labels_list = [], []
    for s in SEEDS:
        comms = louvain_communities(G, weight="weight", resolution=1, seed=s)
        q = modularity(G, comms, weight="weight")
        sizes = sorted((len(c) for c in comms), reverse=True)
        lab = np.empty(len(tokens), dtype=int)
        for k, cset in enumerate(sorted(comms, key=lambda x: (-len(x), min(x)))):
            for node in cset:
                lab[node] = k
        labels_list.append(lab)
        runs.append({"seed": s, "modularity": round(q, 4), "communities_total": len(comms),
                     "communities_size_ge2": sum(1 for x in sizes if x >= 2),
                     "communities_size_ge5": sum(1 for x in sizes if x >= 5),
                     "largest_30_sizes": sizes[:30],
                     "share_tokens_in_size_ge5": round(sum(x for x in sizes if x >= 5) / len(tokens), 4)})
    pairs = list(itertools.combinations(range(len(SEEDS)), 2))
    aris = [ari(labels_list[a], labels_list[b]) for a, b in pairs]
    nmis = [nmi(labels_list[a], labels_list[b]) for a, b in pairs]
    # restricted to tokens that have at least one link (isolated tokens are always singletons)
    linked = sorted({i for i, j, _, _ in links} | {j for i, j, _, _ in links})
    aris_l = [ari(labels_list[a][linked], labels_list[b][linked]) for a, b in pairs]
    best = max(range(len(SEEDS)), key=lambda k: runs[k]["modularity"])
    qs = [x["modularity"] for x in runs]
    out = {"condition": cond, "wallets_used": len(wallets),
           "wallets_on_2plus": int(sum(1 for w in wallets if len(wt[w]) >= 2)),
           "links_min_shared_3": len(links), "tokens_with_link": len(linked),
           "link_strength": {"min": round(min(l[3] for l in links), 4), "median": round(float(np.median([l[3] for l in links])), 4),
                             "max": round(max(l[3] for l in links), 4)} if links else None,
           "modularity_mean": round(float(np.mean(qs)), 4), "modularity_min": min(qs), "modularity_max": max(qs),
           "runs": runs,
           "stability": {"ari_mean": round(float(np.mean(aris)), 4), "ari_min": round(min(aris), 4),
                         "ari_max": round(max(aris), 4),
                         "nmi_mean": round(float(np.mean(nmis)), 4), "nmi_min": round(min(nmis), 4),
                         "ari_linked_tokens_mean": round(float(np.mean(aris_l)), 4),
                         "ari_linked_tokens_min": round(min(aris_l), 4)},
           "main_run_seed": SEEDS[best],
           "main_run_labels": labels_list[best].tolist(), "tokens": tokens}
    cg.save(f"m2/louvain_{cond}.json", out)
    cg.save(f"m2/graph_{cond}.json", {"tokens": tokens, "links": links,
                                       "wallet_weight": {w: float(x) for w, x in zip(wallets, weight)},
                                       "wallet_tokens": {w: sorted(wt[w]) for w in wallets if len(wt[w]) >= 2}})
    return out


if __name__ == "__main__":
    for cond in ("all_wallets", "hubs_removed"):
        o = run(cond)
        print(cond, {k: o[k] for k in ("wallets_used", "links_min_shared_3", "tokens_with_link", "link_strength",
                                        "modularity_mean", "modularity_min", "modularity_max", "main_run_seed")})
        print("  stability", o["stability"])
        best = next(r for r in o["runs"] if r["seed"] == o["main_run_seed"])
        print("  main run", best)
        print("  per-run: comms/ge5/share", [(r["communities_size_ge2"], r["communities_size_ge5"],
                                              r["share_tokens_in_size_ge5"]) for r in o["runs"]])
