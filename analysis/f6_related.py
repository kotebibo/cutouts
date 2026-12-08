"""Fix round, part F: related cores (no API calls).

For every pair of cores with 20+ tokens (cores.parquet after the core 2 merge): shared_names = number of distinct
normalised token names (lower case, letters and digits) present in both cores; shared_devs = number of distinct
developer addresses present in both, from saved token info (data/raw/token_info/, research/maptest/raw/step5_token_info/);
developer coverage per core = share of its tokens with token info.
Writes data/derived/related_cores.parquet (core_id, related_core_id, shared_names, shared_devs; both directions, pairs
with at least one shared name or developer), data/derived/f6.json.
"""
import itertools
import json
import os
import pathlib
import re
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import r3_core_outcomes as R3  # noqa: E402


def norm(x):
    return re.sub(r"[^0-9a-z]", "", (x or "").casefold())


def main():
    with C.Step("f6_related"):
        tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "name", "stable_core_id"])
        cores = pd.read_parquet(C.DER / "cores.parquet", columns=["core_id", "tokens"])
        ids = cores[cores["tokens"] >= 20]["core_id"].tolist()
        names, devs, cov = {}, {}, {}
        for c in ids:
            sub = tok[tok["stable_core_id"] == c]
            names[c] = {norm(x) for x in sub["name"] if norm(x)}
            ds, n_info = set(), 0
            for a in sub["token_address"]:
                ok, dev = R3.dev_of(a)
                n_info += ok
                if dev:
                    ds.add(dev)
            devs[c], cov[c] = ds, n_info / len(sub)
        rows = []
        for a, b in itertools.combinations(ids, 2):
            sn, sd = len(names[a] & names[b]), len(devs[a] & devs[b])
            if sn or sd:
                rows.append((a, b, sn, sd))
                rows.append((b, a, sn, sd))
        df = pd.DataFrame(rows, columns=["core_id", "related_core_id", "shared_names", "shared_devs"]).sort_values(["core_id", "related_core_id"])
        tmp = C.DER / "related_cores.parquet.tmp"
        df.to_parquet(tmp, index=False)
        os.replace(tmp, C.DER / "related_cores.parquet")
        one = df[df["core_id"] < df["related_core_id"]]
        strong = one[(one["shared_names"] >= 5) | (one["shared_devs"] >= 5)].sort_values(["shared_names", "shared_devs"], ascending=False)
        out = {"cores": len(ids), "pairs": len(ids) * (len(ids) - 1) // 2, "pairs_with_any": int(len(one)),
               "pairs_names_ge5": int((one["shared_names"] >= 5).sum()), "pairs_devs_ge5": int((one["shared_devs"] >= 5).sum()),
               "pairs_either_ge5": int(len(strong)), "strong_pairs": strong.to_dict(orient="records"),
               "dev_coverage": {int(c): round(v, 4) for c, v in cov.items()},
               "cores_dev_coverage_lt_50pct": [int(c) for c, v in cov.items() if v < 0.5]}
        C.save_json("f6.json", out)
        print(json.dumps({k: v for k, v in out.items() if k not in ("strong_pairs", "dev_coverage")}, indent=1))
        print(strong.head(30).to_string())


if __name__ == "__main__":
    main()
