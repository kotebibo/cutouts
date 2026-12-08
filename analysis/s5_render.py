"""STEP 5 (pictures): renders research/map_by_core.png and research/map_by_crowd.png from data/derived/tokens.parquet.

4000 px wide, dark surface. Colours: reference dark-mode categorical palette, 8 slots in fixed order, for the 8 largest
cores / hub groups; all other cores / groups share one neutral; tokens in no core / with no hub are grey. The 30 largest
cores carry their number at their median position. The unlinked band is labelled.
"""
import pathlib
import sys
import time

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib.lines import Line2D  # noqa: E402
import numpy as np  # noqa: E402
import pandas as pd  # noqa: E402

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

SURFACE = "#1a1a19"
TEXT1, TEXT2 = "#f0efec", "#c3c2b7"
SLOTS = ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181", "#0ca30c", "#9085e9", "#e66767"]
OTHER = "#8a8983"
NONE = "#5a5954"
WIDTH_PX = 4000
DPI = 200


def colours(ids):
    ids = np.asarray(ids)
    out = np.full(len(ids), NONE, dtype=object)
    out[ids > 8] = OTHER
    for s in range(1, 9):
        out[ids == s] = SLOTS[s - 1]
    return out


def render(df, col, label_ids, legend, path, title):
    xr = df["x"].max() - df["x"].min()
    yr = df["y"].max() - df["y"].min()
    w_in = WIDTH_PX / DPI
    head = 1.6
    h_in = w_in * yr / xr + head
    fig = plt.figure(figsize=(w_in, h_in), dpi=DPI, facecolor=SURFACE)
    ax = fig.add_axes([0.01, 0.01, 0.98, 1 - (head + 0.1) / h_in])
    ax.set_facecolor(SURFACE)
    ax.set_axis_off()
    for c in [NONE, OTHER] + SLOTS[::-1]:
        m = df[col] == c
        if m.any():
            ax.scatter(df.loc[m, "x"], df.loc[m, "y"], s=0.6 if c in (NONE, OTHER) else 0.9, c=c, linewidths=0, rasterized=True)
    if label_ids is not None:
        for cid, g in df[label_ids.between(1, 30)].groupby(label_ids[label_ids.between(1, 30)]):
            ax.text(g["x"].median(), g["y"].median(), str(int(cid)), color=TEXT1, fontsize=7, ha="center", va="center",
                    bbox=dict(boxstyle="round,pad=0.15", fc=SURFACE, ec="none", alpha=0.75))
    band = df[~df["linked"]]
    if len(band):
        ax.text(band["x"].min(), band["y"].max() + 0.012 * yr,
                f"no link: {len(band):,} tokens, ordered by creation time (left to right, then down)",
                color=TEXT2, fontsize=9, ha="left", va="bottom")
    ax.set_xlim(df["x"].min() - 0.01 * xr, df["x"].max() + 0.01 * xr)
    ax.set_ylim(df["y"].min() - 0.01 * yr, df["y"].max() + 0.03 * yr)
    fig.text(0.01, 1 - 0.4 / h_in, title, color=TEXT1, fontsize=16, ha="left", va="center")
    handles = [Line2D([], [], marker="o", linestyle="", markersize=7, markerfacecolor=c, markeredgewidth=0, label=l) for c, l in legend]
    fig.legend(handles=handles, loc="upper left", bbox_to_anchor=(0.005, 1 - 0.7 / h_in), ncol=5, frameon=False,
               labelcolor=TEXT2, fontsize=10, handletextpad=0.3, columnspacing=1.6)
    fig.savefig(path, dpi=DPI, facecolor=SURFACE)
    plt.close(fig)


def main():
    t0 = time.time()
    df = pd.read_parquet(C.DER / "tokens.parquet")
    N = len(df)
    cid = df["stable_core_id"].fillna(0).astype(int).to_numpy()
    gid = df["hub_group"].fillna(0).astype(int).to_numpy()
    df["c_core"] = colours(cid)
    df["c_crowd"] = colours(gid)
    nc, ng = int(cid.max()), int(gid.max())
    leg_core = [(SLOTS[i], f"core {i + 1} ({int((cid == i + 1).sum()):,})") for i in range(min(8, nc)) if (cid == i + 1).any()]
    if nc > 8:
        leg_core.append((OTHER, f"cores 9-{nc} ({int((cid > 8).sum()):,})"))
    leg_core.append((NONE, f"no stable core ({int((cid == 0).sum()):,})"))
    leg_crowd = [(SLOTS[i], f"hub group {i + 1} ({int((gid == i + 1).sum()):,})") for i in range(min(8, ng)) if (gid == i + 1).any()]
    if ng > 8:
        leg_crowd.append((OTHER, f"hub groups 9-{ng} ({int((gid > 8).sum()):,})"))
    leg_crowd.append((NONE, f"no hub ({int((gid == 0).sum()):,})"))
    render(df, "c_core", pd.Series(cid, index=df.index), leg_core, C.ROOT / "research" / "map_by_core.png",
           f"Token map: {N:,} Solana tokens coloured by stable core (5+ tokens, numbers = 30 largest)")
    render(df, "c_crowd", None, leg_crowd, C.ROOT / "research" / "map_by_crowd.png",
           f"Token map: {N:,} Solana tokens coloured by hub group (the group with the most hubs on the token)")
    return round(time.time() - t0, 1)


if __name__ == "__main__":
    print("render seconds", main())
