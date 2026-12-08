"""REFINE2 item 3 (and the final writes for items 1-3): core confidence, core 2 -> sub-core of core 1,
stable sub-cores in the data contract, pictures (no API calls). Run after r7 and r8.

Confidence per core (cutoff-500 cores): still together at C = 250 / 1,000 = the largest number of the core's
tokens in one single 5+ core at that cutoff / the core's size (data/derived/sensitivity_cores.parquet).
high: both >= 95%; medium: the lower of the two is 80% to under 95%; low: otherwise.
Core 2 (1,707 tokens) is merged into core 1: its tokens get stable_core_id = 1 and one sub-core of their own.
Core 1's stats, label, centre and confidence are recomputed on the merged token set (20,063 + 1,707 tokens)
with the same functions as before (r3_core_outcomes.stats / label; still-together on the merged set). Core ids
are not renumbered; core 2's row is removed from cores.parquet.
sub_core_id = stable sub-core (r8, 5+ tokens) or the former core 2, numbered by size (1 = largest); null outside;
sub_core_id_v1 = the previous best-run sub-core id.
Sub-core confidence is not computed: sub-cores were only built at cutoff 500.
Writes tokens.parquet, cores.parquet, subcores.parquet (atomic), research/map_by_subcore.png (and re-renders
map_by_core.png / map_by_crowd.png so core 2 no longer appears separately), data/derived/r9.json.
"""
import json
import os
import pathlib
import sys
import time

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import r3_core_outcomes as R3  # noqa: E402
import s5_render as R  # noqa: E402
from r7_lookups import wallet_ctx  # noqa: E402

MERGE_FROM, MERGE_INTO = 2, 1


def atomic_parquet(df, name):
    tmp = C.DER / (name + ".tmp")
    df.to_parquet(tmp, index=False)
    os.replace(tmp, C.DER / name)


def level(a, b):
    lo = min(a, b)
    return "high" if lo >= 0.95 else ("medium" if lo >= 0.80 else "low")


def main():
    with C.Step("r9_confidence"):
        t0 = time.time()
        tb = pd.read_parquet(C.DER / "tokens_base.parquet")
        tb["created_ts"] = pd.to_datetime(tb["created"], utc=True)
        N = len(tb)
        core2 = np.load(C.DER / "communities_v2.npz")["core_id"].astype(np.int64)
        core = core2.copy()
        core[core2 == MERGE_FROM] = MERGE_INTO
        sens = pd.read_parquet(C.DER / "sensitivity_cores.parquet")
        assert (sens["token_address"].to_numpy() == tb["address"].to_numpy()).all()
        other = {c: sens[f"stable_core_id_c{c}"].fillna(0).astype(int).to_numpy() for c in (250, 1000)}
        tok = pd.read_parquet(C.DER / "tokens.parquet")
        assert (tok["token_address"].to_numpy() == tb["address"].to_numpy()).all()
        cores = pd.read_parquet(C.DER / "cores.parquet")

        # ---- confidence for every core (cutoff 500, after the merge)
        conf_rows = []
        for c in sorted(set(core[core > 0].tolist())):
            m = core == c
            r = {"core": c, "tokens": int(m.sum())}
            for oc in (250, 1000):
                o = other[oc][m]
                if (o > 0).any():
                    bc = np.bincount(o[o > 0])
                    t = int(bc.argmax())
                    r[f"share_c{oc}"] = round(float(bc.max() / m.sum()), 4)
                    r[f"core_c{oc}"], r[f"core_c{oc}_size"] = t, int((other[oc] == t).sum())
                else:
                    r[f"share_c{oc}"], r[f"core_c{oc}"], r[f"core_c{oc}_size"] = 0.0, None, 0
            r["confidence"] = level(r["share_c250"], r["share_c1000"])
            conf_rows.append(r)
        conf = pd.DataFrame(conf_rows).set_index("core")
        # check against sens.json for unchanged top-30 cores
        sj = C.load_json("sens.json")
        mism = [x["core_500"] for x in sj["still_together_top30_at_500"] if x["core_500"] not in (MERGE_FROM, MERGE_INTO)
                and (abs(x["c250"]["share"] - conf.at[x["core_500"], "share_c250"]) > 1e-4 or abs(x["c1000"]["share"] - conf.at[x["core_500"], "share_c1000"]) > 1e-4)]

        # ---- sub-cores: stable sub-cores of core 1 (5+) + former core 2
        st = np.load(C.DER / "stable_subcores.npz")["stable_sub_id"].astype(np.int64)
        groups = [(int((st == s).sum()), 0, s) for s in range(1, int(st.max()) + 1)]
        groups.append((int((core2 == MERGE_FROM).sum()), 1, -2))
        groups.sort(key=lambda x: (-x[0], x[1], x[2]))
        sub = np.zeros(N, dtype=np.int64)
        former = {}
        for new_id, (_, _, s) in enumerate(groups, 1):
            if s == -2:
                sub[core2 == MERGE_FROM] = new_id
                former[new_id] = MERGE_FROM
            else:
                sub[st == s] = new_id

        # ---- tokens.parquet
        tok["stable_core_id"] = pd.array(np.where(core > 0, core, 0), dtype="Int32")
        tok.loc[tok["stable_core_id"] == 0, "stable_core_id"] = pd.NA
        prev_sub = (tok["sub_core_id_v1"] if "sub_core_id_v1" in tok.columns else tok["sub_core_id"]).astype("Int32")   # rerun-safe
        tok = tok.drop(columns=["sub_core_id"] + [c for c in ("sub_core_id_v1",) if c in tok.columns])
        tok["sub_core_id"] = pd.array(np.where(sub > 0, sub, 0), dtype="Int32")
        tok.loc[tok["sub_core_id"] == 0, "sub_core_id"] = pd.NA
        tok["sub_core_id_v1"] = prev_sub
        atomic_parquet(tok, "tokens.parquet")

        # ---- cores.parquet
        ctx = wallet_ctx(N)
        v1 = np.load(C.DER / "communities.npz")["core_id"]
        m1 = np.flatnonzero(core == MERGE_INTO)
        s1 = R3.stats(m1, tb, ctx, full=False)
        i1 = cores.index[cores["core_id"] == MERGE_INTO][0]
        before_core1 = cores.loc[i1].to_dict()
        for drop in ("confidence", "confidence_share_c250", "confidence_share_c1000", "merged_into", "absorbed_core_ids"):
            if drop in cores.columns:
                cores = cores.drop(columns=[drop])
        for k_, v in s1.items():
            cores.at[i1, k_] = v
        cores.at[i1, "label"] = R3.label(s1)
        ov = v1[m1]
        cores.at[i1, "main_v1_core"] = int(np.bincount(ov[ov > 0]).argmax())
        cores.at[i1, "has_sub_cores"] = True
        cores.at[i1, "centre_x"] = float(tok.loc[m1, "x"].median())
        cores.at[i1, "centre_y"] = float(tok.loc[m1, "y"].median())
        cores = cores[cores["core_id"] != MERGE_FROM].reset_index(drop=True)
        cores["confidence"] = cores["core_id"].map(conf["confidence"])
        cores["confidence_share_c250"] = cores["core_id"].map(conf["share_c250"]).astype(float)
        cores["confidence_share_c1000"] = cores["core_id"].map(conf["share_c1000"]).astype(float)
        cores["merged_into"] = pd.array([pd.NA] * len(cores), dtype="Int32")
        cores["absorbed_core_ids"] = pd.array([str(MERGE_FROM) if c == MERGE_INTO else None for c in cores["core_id"]], dtype="string")
        atomic_parquet(cores, "cores.parquet")

        # ---- subcores.parquet
        rows = []
        for sid in range(1, int(sub.max()) + 1):
            m = np.flatnonzero(sub == sid)
            s = R3.stats(m, tb, ctx, full=False)
            rows.append({"sub_core_id": sid, "parent_core_id": MERGE_INTO, "label": R3.label(s) if len(m) >= R3.LABEL_MIN else "", **s,
                         "former_core_id": former.get(sid), "centre_x": float(tok.loc[m, "x"].median()), "centre_y": float(tok.loc[m, "y"].median())})
        subs = pd.DataFrame(rows)
        subs["former_core_id"] = subs["former_core_id"].astype("Int32")
        atomic_parquet(subs, "subcores.parquet")

        # ---- pictures
        t_r = time.time()
        R.main()
        d = pd.read_parquet(C.DER / "tokens.parquet")
        sid = d["sub_core_id"].fillna(0).astype(int).to_numpy()
        in1 = (d["stable_core_id"] == MERGE_INTO).fillna(False).to_numpy()
        x0, x1 = np.percentile(d.loc[in1, "x"], [0.5, 99.5])
        y0, y1 = np.percentile(d.loc[in1, "y"], [0.5, 99.5])
        px, py = 0.03 * (x1 - x0), 0.03 * (y1 - y0)
        box = d[d["x"].between(x0 - px, x1 + px) & d["y"].between(y0 - py, y1 + py)].copy()
        bs = box["sub_core_id"].fillna(0).astype(int).to_numpy()
        b1 = (box["stable_core_id"] == MERGE_INTO).fillna(False).to_numpy()
        col = R.colours(bs)
        col[(bs == 0) & b1] = "#77766f"       # core 1 tokens in no stable sub-core
        box["c_sub"] = col
        ns = int(sid.max())
        fc = {k_: v for k_, v in former.items()}
        leg = [(R.SLOTS[i], f"sub-core {i + 1}{' (former core 2)' if (i + 1) in fc else ''} ({int((sid == i + 1).sum()):,})") for i in range(min(8, ns))]
        if ns > 8:
            leg.append((R.OTHER, f"sub-cores 9-{ns} ({int((sid > 8).sum()):,})"))
        leg.append(("#77766f", f"core 1, no stable sub-core ({int((in1 & (sid == 0)).sum()):,})"))
        leg.append((R.NONE, "tokens outside core 1"))
        # render() draws NONE, OTHER and the 8 slots; draw the extra grey via OTHER-like handling
        _render_with_extra(R, box, leg, len(m1))
        t_render = time.time() - t_r

        out = {"merge": {"from": MERGE_FROM, "into": MERGE_INTO, "tokens_moved": int((core2 == MERGE_FROM).sum()),
                         "core1_tokens_after": int(len(m1)), "core1_before": {k_: (v.item() if hasattr(v, "item") else v) for k_, v in before_core1.items()},
                         "core1_after": cores.loc[cores["core_id"] == MERGE_INTO].iloc[0].to_dict()},
               "confidence_counts": conf["confidence"].value_counts().to_dict(),
               "confidence_counts_cores_20plus": conf.loc[conf["tokens"] >= 20, "confidence"].value_counts().to_dict(),
               "confidence_table": conf.reset_index().to_dict(orient="records"),
               "check_vs_sens_json_top30_mismatches": mism,
               "subcores": {"count": int(sub.max()), "sizes": [g[0] for g in groups], "former_core_2_sub_core_id": [k_ for k_, v in former.items()],
                            "tokens_core1_in_a_sub_core": int(((sub > 0) & (core == MERGE_INTO)).sum()),
                            "tokens_core1": int((core == MERGE_INTO).sum()), "with_20plus": int(sum(1 for g in groups if g[0] >= 20)),
                            "labelled": int((subs["label"] != "").sum())},
               "columns": {"tokens": list(tok.columns), "cores": list(cores.columns), "subcores": list(subs.columns)},
               "seconds": {"render": round(t_render, 1), "total": round(time.time() - t0, 1)}}
        C.save_json("r9.json", out)
        print(json.dumps({k_: v for k_, v in out.items() if k_ not in ("confidence_table", "merge")}, indent=1, default=str)[:3000])


def _render_with_extra(R, box, leg, n1):
    """s5_render.render draws only NONE/OTHER/SLOTS colours; draw the 'core 1, no stable sub-core' grey on top of NONE."""
    import matplotlib.pyplot as plt  # noqa: F401
    extra = "#77766f"
    orig_slots = list(R.SLOTS)
    R.SLOTS = orig_slots + [extra]          # render() iterates [NONE, OTHER] + SLOTS[::-1]; extra is drawn first after OTHER
    try:
        R.render(box, "c_sub", pd.Series(box["sub_core_id"].fillna(0).astype(int).to_numpy(), index=box.index), leg,
                 C.ROOT / "research" / "map_by_subcore.png",
                 f"Core 1 ({int(n1):,} tokens incl. former core 2) by stable sub-core (5+ tokens, numbers = 30 largest); area around core 1 only")
    finally:
        R.SLOTS = orig_slots


if __name__ == "__main__":
    main()
