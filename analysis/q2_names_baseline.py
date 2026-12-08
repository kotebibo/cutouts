"""Proof round, task 2: baseline for shared names between cores (no API calls).

Cores with 20+ tokens (cores.parquet after the core 2 merge). Names normalised as in f6_related.py (lower case, letters
and digits only; empty names ignored). shared_names(a, b) = distinct normalised names present in both cores.
Shuffle: the core labels of the tokens in these cores are permuted 200 times (numpy default_rng seeds 0..199), which keeps
every core's size and the set of names; shared names are recomputed for every pair each time.
A pair is listed when its real count is above the 99th percentile of its 200 shuffled counts (numpy quantile, linear).
Writes: data/derived/related_cores.parquet (replaced; listed pairs only, both directions: core_id, related_core_id,
shared_names, shared_devs, shuffled_mean_names, shuffled_p99_names), data/derived/related_cores_f6.parquet (the previous
file, kept), data/derived/proof2.json.
"""
import json
import os
import pathlib
import re
import shutil
import sys

import numpy as np
import pandas as pd
import scipy.sparse as sp

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

SHUFFLES = 200


def norm(x):
    return re.sub(r"[^0-9a-z]", "", (x or "").casefold())


def shared(labels, name_id, n_cores, n_names):
    m = name_id >= 0
    B = sp.coo_matrix((np.ones(int(m.sum()), dtype=np.int32), (labels[m], name_id[m])), shape=(n_cores, n_names)).tocsr()
    B.sum_duplicates()
    B.data[:] = 1
    return (B @ B.T).toarray()


def main():
    with C.Step("q2_names_baseline"):
        tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "name", "stable_core_id"])
        cores = pd.read_parquet(C.DER / "cores.parquet", columns=["core_id", "tokens"])
        ids = sorted(cores[cores["tokens"] >= 20]["core_id"].astype(int).tolist())
        pos = {c: i for i, c in enumerate(ids)}
        sub = tok[tok["stable_core_id"].isin(ids)].reset_index(drop=True)
        labels = sub["stable_core_id"].astype(int).map(pos).to_numpy()
        nm = sub["name"].map(norm)
        codes, uniq = pd.factorize(nm.where(nm != "", None))
        name_id = codes.astype(np.int64)            # -1 for empty names
        K, V = len(ids), len(uniq)
        iu = np.triu_indices(K, 1)
        real = shared(labels, name_id, K, V)[iu]
        sh = np.empty((SHUFFLES, len(real)), dtype=np.int32)
        for s in range(SHUFFLES):
            sh[s] = shared(np.random.default_rng(s).permutation(labels), name_id, K, V)[iu]
        mean, p99 = sh.mean(0), np.quantile(sh, 0.99, axis=0)
        above = real > p99
        ge5_real = int((real >= 5).sum())
        ge5_sh = (sh >= 5).sum(1)
        old_path = C.DER / "related_cores.parquet"
        keep = C.DER / "related_cores_f6.parquet"
        if not keep.exists():
            shutil.copy2(old_path, keep)
        old = pd.read_parquet(keep)
        devs = {(int(r.core_id), int(r.related_core_id)): int(r.shared_devs) for r in old.itertuples()}
        rows = []
        for k in np.flatnonzero(above):
            a, b = ids[iu[0][k]], ids[iu[1][k]]
            for x, y in ((a, b), (b, a)):
                rows.append({"core_id": x, "related_core_id": y, "shared_names": int(real[k]), "shared_devs": devs.get((x, y), 0),
                             "shuffled_mean_names": round(float(mean[k]), 2), "shuffled_p99_names": round(float(p99[k]), 2)})
        df = pd.DataFrame(rows, columns=["core_id", "related_core_id", "shared_names", "shared_devs", "shuffled_mean_names", "shuffled_p99_names"])
        df = df.sort_values(["core_id", "shared_names", "related_core_id"], ascending=[True, False, True])
        tmp = C.DER / "related_cores.parquet.tmp"
        df.to_parquet(tmp, index=False)
        os.replace(tmp, old_path)
        one = df[df["core_id"] < df["related_core_id"]].copy()
        one["ratio"] = one["shared_names"] / one["shuffled_mean_names"].where(one["shuffled_mean_names"] > 0)
        out = {"cores": K, "pairs": int(len(real)), "tokens_in_these_cores": int(len(sub)), "distinct_names": int(V),
               "tokens_with_empty_name": int((name_id < 0).sum()), "shuffles": SHUFFLES, "seeds": "numpy default_rng 0..199",
               "pairs_ge5_real": ge5_real, "pairs_ge5_shuffled_mean": round(float(ge5_sh.mean()), 1),
               "pairs_ge5_shuffled_range_95": [int(np.quantile(ge5_sh, 0.025)), int(np.quantile(ge5_sh, 0.975))],
               "pairs_any_real": int((real >= 1).sum()), "pairs_any_shuffled_mean": round(float((sh >= 1).sum(1).mean()), 1),
               "pairs_above_p99": int(above.sum()), "shuffled_pairs_above_p99_mean": round(float((sh > p99).sum(1).mean()), 1), "cores_with_listed_pair": int(df["core_id"].nunique()),
               "listed_pairs": one.drop(columns="ratio").to_dict(orient="records"),
               "pairs_ge5_not_listed": int(((real >= 5) & ~above).sum()), "listed_pairs_under5": int((above & (real < 5)).sum())}
        C.save_json("proof2.json", out)
        print(json.dumps({k: v for k, v in out.items() if k != "listed_pairs"}, indent=1))
        print(one.sort_values("shared_names", ascending=False).head(25).to_string(index=False))


if __name__ == "__main__":
    main()
