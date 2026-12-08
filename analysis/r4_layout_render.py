"""REFINE 4: new layout from the v2 links, the v2 data contract, and the pictures (no API calls).

Layout: igraph DrL on tokens with a v2 link, links thinned for the layout only to those among the 15 strongest of
either endpoint (as s5), Python `random` seeded 0; unlinked tokens in a band below, ordered by creation time.
x/y in tokens.parquet are REPLACED by this layout.
tokens.parquet: every s5 column with v2 values, plus stable_core_id_v1, hub_group_v1, best_run_community_id_v1
(previous values) and sub_core_id (null outside core 1). cores.parquet / subcores.parquet get centre_x, centre_y
(median position of their tokens). All writes atomic.
Pictures: research/map_by_core.png (v2 cores), research/map_by_crowd.png (v2 hub groups),
research/map_by_subcore.png (core 1 area, coloured by sub-core).
"""
import json
import math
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
import s5_render as R  # noqa: E402
from s5_layout import TOPK, topk_mask  # noqa: E402


def atomic_parquet(df, name):
    tmp = C.DER / (name + ".tmp")
    df.to_parquet(tmp, index=False)
    os.replace(tmp, C.DER / name)


def main():
    with C.Step("r4_layout_render"):
        t0 = time.time()
        tb = pd.read_parquet(C.DER / "tokens_base.parquet")
        N = len(tb)
        L = np.load(C.DER / "links_v2.npz")
        I, J, S = L["i"].astype(np.int64), L["j"].astype(np.int64), L["strength"].astype(np.float64)
        com = np.load(C.DER / "communities_v2.npz")
        cr = np.load(C.DER / "crowds_v2.npz")
        sub = np.load(C.DER / "subcores_v2.npz")["sub_core_id"]
        old = pd.read_parquet(C.DER / "tokens.parquet")
        assert (old["token_address"].to_numpy() == tb["address"].to_numpy()).all()

        linked = np.zeros(N, dtype=bool)
        linked[I] = True
        linked[J] = True
        keep = topk_mask(I, J, S, N, TOPK)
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
        un = np.flatnonzero(~linked)
        xmin, xmax, ymin, ymax = lay[:, 0].min(), lay[:, 0].max(), lay[:, 1].min(), lay[:, 1].max()
        Wd, Hd = xmax - xmin, ymax - ymin
        band_h = 0.06 * Hd
        if len(un):
            cols = max(1, math.ceil(math.sqrt(len(un) * Wd / band_h)))
            rows = math.ceil(len(un) / cols)
            o = un[np.argsort(tb["created"].to_numpy()[un], kind="stable")]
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
            "token_address": tb["address"], "name": tb["name"], "x": x, "y": y, "linked": linked,
            "stable_core_id": pd.array(np.where(core > 0, core, 0), dtype="Int32"),
            "stable_group_size": com["stable_group_size"],
            "best_run_community_id": rank[bl].astype(np.int32), "best_run_community_size": sizes[bl].astype(np.int32),
            "hub_group": pd.array(np.where(hg > 0, hg, 0), dtype="Int32"),
            "creation_time": pd.to_datetime(tb["created"], utc=True), "dex": tb["dex"],
            "vol24_usd": tb["vol24_usd"], "reserve_usd": tb["reserve_usd"],
            "stable_core_id_v1": old["stable_core_id"].astype("Int32"), "hub_group_v1": old["hub_group"].astype("Int32"),
            "best_run_community_id_v1": old["best_run_community_id"].astype(np.int32),
            "sub_core_id": pd.array(np.where(sub > 0, sub, 0), dtype="Int32")})
        for c in ("stable_core_id", "hub_group", "sub_core_id"):
            out.loc[out[c] == 0, c] = pd.NA
        atomic_parquet(out, "tokens.parquet")

        for fname, key in (("cores.parquet", "stable_core_id"), ("subcores.parquet", "sub_core_id")):
            df = pd.read_parquet(C.DER / fname)
            idcol = "core_id" if key == "stable_core_id" else "sub_core_id"
            cen = out.dropna(subset=[key]).groupby(key)[["x", "y"]].median()
            df = df.drop(columns=[c for c in ("centre_x", "centre_y") if c in df.columns])
            df["centre_x"] = df[idcol].map(cen["x"]).astype(float)
            df["centre_y"] = df[idcol].map(cen["y"]).astype(float)
            atomic_parquet(df, fname)

        # pictures
        t_r = time.time()
        R.main()   # core and crowd maps from tokens.parquet (v2 columns)
        d = pd.read_parquet(C.DER / "tokens.parquet")
        sid = d["sub_core_id"].fillna(0).astype(int).to_numpy()
        m1 = sid > 0
        x0, x1 = np.percentile(d.loc[m1, "x"], [0.5, 99.5])
        y0, y1 = np.percentile(d.loc[m1, "y"], [0.5, 99.5])
        pad_x, pad_y = 0.03 * (x1 - x0), 0.03 * (y1 - y0)
        box = d[(d["x"].between(x0 - pad_x, x1 + pad_x)) & (d["y"].between(y0 - pad_y, y1 + pad_y))].copy()
        bs = box["sub_core_id"].fillna(0).astype(int).to_numpy()
        box["c_sub"] = R.colours(bs)
        ns = int(sid.max())
        leg = [(R.SLOTS[i], f"sub-core {i + 1} ({int((sid == i + 1).sum()):,})") for i in range(min(8, ns))]
        if ns > 8:
            leg.append((R.OTHER, f"sub-cores 9-{ns} ({int((sid > 8).sum()):,})"))
        leg.append((R.NONE, "tokens outside core 1"))
        R.render(box, "c_sub", pd.Series(bs, index=box.index), leg, C.ROOT / "research" / "map_by_subcore.png",
                 f"Core 1 ({int(m1.sum()):,} tokens) split into sub-cores (numbers = 30 largest); area around core 1 only")
        t_render = time.time() - t_r
        res = {"tokens_laid_out": int(len(nodes)), "unlinked_in_band": int(len(un)), "links_total": int(len(I)),
               "layout_edges_used": int(keep.sum()), "layout_thinned_to_topk": TOPK,
               "layout": f"igraph {ig.__version__} layout_drl, weights=strength, random.seed(0); x/y in tokens.parquet replaced",
               "seconds": {"layout": round(t_layout, 1), "render": round(t_render, 1), "total": round(time.time() - t0, 1)},
               "tokens_parquet_columns": list(out.columns)}
        C.save_json("r4.json", res)
        print(json.dumps(res, indent=1))


if __name__ == "__main__":
    main()
