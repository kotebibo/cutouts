"""STEP 5: layout and a rough picture (no API calls).

Layout: igraph DrL (layout_drl), 2D, on the tokens that have at least one link, edge weights = link strength,
Python `random` seeded 0. If the link set is larger than LAYOUT_MAX_EDGES, the layout uses only links that are
among the TOPK strongest of at least one endpoint (communities and cores are NOT affected; they use all links).
Unlinked tokens: a separate band under the layout, in a grid ordered by creation time.
Writes data/derived/tokens.parquet, research/map_by_core.png, research/map_by_crowd.png, data/derived/s5.json.
Colours: reference dark-mode categorical palette (8 slots, fixed order) for the 8 largest cores / hub groups;
the remaining cores / groups share one neutral; tokens in none are dim grey. The 30 largest cores are labelled
with their number at their centroid.
"""
import json
import math
import pathlib
import random
import sys
import time

import igraph as ig
import numpy as np  # noqa: E402
import pandas as pd  # noqa: E402

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

LAYOUT_MAX_EDGES = 2_000_000
TOPK = 15


def topk_mask(I, J, S, N, k):
    keep = np.zeros(len(I), dtype=bool)
    for a in (I, J):
        o = np.lexsort((-S, a))               # by node, strongest first
        a_s = a[o]
        start = np.r_[0, np.flatnonzero(a_s[1:] != a_s[:-1]) + 1]
        rank = np.arange(len(a_s)) - np.repeat(start, np.diff(np.r_[start, len(a_s)]))
        keep[o[rank < k]] = True
    return keep


def main():
    with C.Step("s5_layout"):
        t0 = time.time()
        tdf = pd.read_parquet(C.DER / "tokens_base.parquet")
        N = len(tdf)
        L = np.load(C.DER / "links.npz")
        I, J, S = L["i"].astype(np.int64), L["j"].astype(np.int64), L["strength"].astype(np.float64)
        com = np.load(C.DER / "communities.npz")
        cr = np.load(C.DER / "crowds.npz")
        linked = np.zeros(N, dtype=bool)
        linked[I] = True
        linked[J] = True

        thinned = len(I) > LAYOUT_MAX_EDGES
        keep = topk_mask(I, J, S, N, TOPK) if thinned else np.ones(len(I), dtype=bool)
        nodes = np.flatnonzero(linked)
        nmap = np.full(N, -1, dtype=np.int64)
        nmap[nodes] = np.arange(len(nodes))
        g = ig.Graph(n=len(nodes))
        Ik, Jk = nmap[I[keep]], nmap[J[keep]]
        for s in range(0, len(Ik), 2_000_000):
            g.add_edges(np.column_stack([Ik[s:s + 2_000_000], Jk[s:s + 2_000_000]]).tolist())
        g.es["weight"] = S[keep].tolist()
        random.seed(0)
        t_l = time.time()
        lay = np.array(g.layout_drl(weights="weight").coords)
        t_layout = time.time() - t_l
        x = np.full(N, np.nan)
        y = np.full(N, np.nan)
        x[nodes], y[nodes] = lay[:, 0], lay[:, 1]
        # unlinked band below the layout, ordered by creation time
        un = np.flatnonzero(~linked)
        xmin, xmax, ymin, ymax = lay[:, 0].min(), lay[:, 0].max(), lay[:, 1].min(), lay[:, 1].max()
        Wd, Hd = xmax - xmin, ymax - ymin
        band_h = 0.06 * Hd
        if len(un):
            cols = max(1, math.ceil(math.sqrt(len(un) * Wd / band_h)))
            rows = math.ceil(len(un) / cols)
            o = un[np.argsort(tdf["created"].to_numpy()[un], kind="stable")]
            pos = np.arange(len(o))
            x[o] = xmin + (pos % cols + 0.5) / cols * Wd
            y[o] = ymin - 0.05 * Hd - (pos // cols + 0.5) / rows * band_h

        best = int(com["best_run"])
        bl = com["memberships"][best]
        sizes = np.bincount(bl)
        rank = np.empty(len(sizes), dtype=np.int64)
        rank[np.lexsort((np.arange(len(sizes)), -sizes))] = np.arange(1, len(sizes) + 1)
        core = com["core_id"]
        hg = cr["token_group"]
        out = pd.DataFrame({
            "token_address": tdf["address"], "name": tdf["name"], "x": x, "y": y, "linked": linked,
            "stable_core_id": pd.array(np.where(core > 0, core, 0), dtype="Int32"),
            "stable_group_size": com["stable_group_size"],
            "best_run_community_id": rank[bl].astype(np.int32), "best_run_community_size": sizes[bl].astype(np.int32),
            "hub_group": pd.array(np.where(hg > 0, hg, 0), dtype="Int32"),
            "creation_time": pd.to_datetime(tdf["created"], utc=True), "dex": tdf["dex"],
            "vol24_usd": tdf["vol24_usd"], "reserve_usd": tdf["reserve_usd"]})
        out.loc[out["stable_core_id"] == 0, "stable_core_id"] = pd.NA
        out.loc[out["hub_group"] == 0, "hub_group"] = pd.NA
        out.to_parquet(C.DER / "tokens.parquet", index=False)

        # pictures: analysis/s5_render.py (also runnable on its own from tokens.parquet)
        import s5_render
        t_render = s5_render.main()
        res = {"tokens_laid_out": int(len(nodes)), "unlinked_in_band": int(len(un)), "links_total": int(len(I)),
               "layout_edges_used": int(keep.sum()), "layout_thinned_to_topk": TOPK if thinned else None,
               "layout": f"igraph {ig.__version__} layout_drl, weights=strength, random.seed(0)",
               "seconds": {"layout": round(t_layout, 1), "render_two_pngs": t_render, "total": round(time.time() - t0, 1)},
               "png": {"map_by_core": "research/map_by_core.png", "map_by_crowd": "research/map_by_crowd.png", "width_px": 4000},
               "colour_rule": "8 largest cores / hub groups in fixed categorical order, rest one neutral, none grey (analysis/s5_render.py)"}
        C.save_json("s5.json", res)
        print(json.dumps(res, indent=1))


if __name__ == "__main__":
    main()
