"""REFINE 1a (options): sampled link-count estimates for variants of the spread hub rule.

Nothing is materialised: same estimator as s2 (5,000 random tokens, seed 7, exact partner counts per
sampled token, total = N/2 x mean, 95% CI with finite-population correction).
Writes data/derived/r1a_options.json.
"""
import json
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import s2_links as S2  # noqa: E402


def main():
    with C.Step("r1a_options"):
        inc = np.load(C.DER / "incidence.npz")
        tok, wal = inc["tok"].astype(np.int64), inc["wal"].astype(np.int64)
        wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["flagged", "k", "hub"])
        kept = ~wdf["flagged"].to_numpy()
        k = wdf["k"].to_numpy().astype(np.int64)
        old = wdf["hub"].to_numpy()
        sp = pd.read_parquet(C.DER / "wallets_spread.parquet", columns=["wallet_idx", "new_hub"])
        new = np.zeros(len(k), dtype=bool)
        new[sp.loc[sp["new_hub"], "wallet_idx"].to_numpy()] = True
        N = int(tok.max()) + 1
        rng = np.random.default_rng(7)
        samp = np.sort(rng.choice(N, S2.SAMPLE_N, replace=False))
        variants = [
            ("spread rule, 3+ shared (as asked)", new, 3),
            ("spread rule, 4+ shared", new, 4),
            ("spread rule, 5+ shared", new, 5),
            ("spread rule OR on more than 2,000 tokens, 3+ shared", new | (k > 2000), 3),
            ("spread rule OR on more than 1,000 tokens, 3+ shared", new | (k > 1000), 3),
            ("spread rule OR old rule (on more than 500 tokens), 3+ shared", new | old, 3),
        ]
        out = []
        for name, hub, thr in variants:
            use = kept & ~hub & (k >= 2)
            B, _ = S2.incidence(tok, wal, use, N)
            deg = S2.partners_ge(B, samp, thr)
            e = S2.estimate(deg.astype(float), N)
            out.append({"variant": name, "hubs": int((hub & kept).sum()), "min_shared": thr,
                        "largest_link_forming_k": int(k[use].max()), **e})
            print(name, int((hub & kept).sum()), e["estimate"], flush=True)
        C.save_json("r1a_options.json", out)


if __name__ == "__main__":
    main()
