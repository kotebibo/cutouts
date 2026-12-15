"""The map's dots for the video's opening (the map forming): every token's position from the site's layout
(data/derived/tokens.parquet, as the map shows them) and its colour by the site's rule (web/lib/colors.ts: groups ranked
by tokens on the map; the largest drawn dim, the next seven in the eight-slot palette, the rest in muted tones; no group
in grey), plus the nine confirmed groups' label positions (web/public/data/cores.json).

Writes public/data/map-points.bin (per point: x, y as float32, then a uint16 colour index) and public/data/map-meta.json.
Run with the analysis environment: ../../../analysis/.venv/Scripts/python -I scripts/map-data.py
"""
import json
import math
import pathlib

import numpy as np
import pandas as pd

HERE = pathlib.Path(__file__).resolve().parent
PROJECT = HERE.parent
ROOT = PROJECT.parent.parent.parent
SLOTS = ["#406bce", "#b3329d", "#8c9510", "#137c5d", "#a970fc", "#c87993", "#cc2631", "#17a4ca"]
LARGEST = "#404a73"
NONE = "#5d6573"


def oklch_hex(l, c, h):
    """OKLCH to sRGB hex (as lib/colors.ts oklch())."""
    a, b = c * math.cos(math.radians(h)), c * math.sin(math.radians(h))
    l_ = l + 0.3963377774 * a + 0.2158037573 * b
    m_ = l - 0.1055613458 * a - 0.0638541728 * b
    s_ = l - 0.0894841775 * a - 1.2914855480 * b
    L, M, S = l_ ** 3, m_ ** 3, s_ ** 3
    rgb = (4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
           -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
           -0.0041960863 * L - 0.7034186147 * M + 1.7076147010 * S)
    enc = lambda v: 12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055
    return "#" + "".join(f"{max(0, min(255, round(enc(max(0.0, v)) * 255))):02x}" for v in rgb)


def main():
    t = pd.read_parquet(ROOT / "data" / "derived" / "tokens.parquet", columns=["x", "y", "linked", "stable_core_id"])
    t = t[np.isfinite(t["x"]) & np.isfinite(t["y"])].copy()
    # the unlinked tokens first (drawn underneath, in grey: the band under the map that the site shows on request)
    t = t.sort_values("linked", kind="stable")
    linked = t["linked"].astype(int) == 1
    core = t["stable_core_id"].fillna(0).astype(int).where(linked, 0)
    cores = json.loads((ROOT / "web" / "public" / "data" / "cores.json").read_text(encoding="utf-8"))
    rows = cores if isinstance(cores, list) else cores["rows"]
    present = {r["core_id"] for r in rows if r.get("merged_into") in (None, 0)}
    counts = core[core.isin(present)].value_counts()
    ranked = sorted(counts.index, key=lambda g: (-counts[g], g))
    rank = {g: i for i, g in enumerate(ranked)}
    palette = [NONE]
    index = {}
    for g in ranked:
        r = rank[g]
        colour = LARGEST if r == 0 else SLOTS[r] if r < len(SLOTS) else oklch_hex(0.58, 0.055, (110 + (r * 137.508) % 285) % 360)
        index[g] = len(palette)
        palette.append(colour)
    ci = np.array([index.get(g, 0) for g in core], dtype=np.uint16)
    xy = t[["x", "y"]].to_numpy(dtype=np.float32)
    buf = bytearray()
    buf += xy.tobytes()
    buf += ci.tobytes()
    (PROJECT / "public" / "data" / "map-points.bin").write_bytes(bytes(buf))
    confirmed = sorted(r["core_id"] for r in rows if (r.get("launch") or {}).get("launch_badge") == "confirmed")
    labels = [{"id": r["core_id"], "x": r["cx"], "y": r["cy"]} for r in rows if r["core_id"] in confirmed]
    # the frame the site opens on: linked tokens between the 3% and 97% quantiles of x and of y (components/map/view.ts)
    L, U = t[linked], t[~linked]
    q = lambda col, f: float(np.quantile(L[col], f))
    frame = [q("x", 0.03), q("y", 0.03), q("x", 0.97), q("y", 0.97)]
    # every token: the linked frame widened to take in the band of unlinked tokens under it
    every = [min(frame[0], float(U["x"].min())), float(U["y"].min()), max(frame[2], float(U["x"].max())), frame[3]] if len(U) else frame
    meta = {"count": int(len(t)), "linked": int(len(L)), "palette": palette, "labels": labels, "largest": int(ranked[0]),
            "frame": frame, "every": every,
            "source": "data/derived/tokens.parquet (every token with a position), web/public/data/cores.json"}
    (PROJECT / "public" / "data" / "map-meta.json").write_text(json.dumps(meta), encoding="utf-8")
    print(f"[map-data] {len(t)} points ({len(L)} linked), {len(palette)} colours, {len(labels)} confirmed labels, {len(buf) / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
