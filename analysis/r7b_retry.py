"""REFINE2 item 1 (retry): fetch any still-uncached token of cores 9-28 once more (same ledger and cap as r7),
recompute those cores' dev columns and labels in cores.parquet, and update the 'after' values in r7.json
(the 'before' values from r7 are kept)."""
import collections
import os
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import r3_core_outcomes as R3  # noqa: E402
import r7_lookups as R7  # noqa: E402  (sets R3.MAX_CALLS = 8000, R3.LEDGER = refine2)


def main():
    with C.Step("r7b_retry"):
        tb = pd.read_parquet(C.DER / "tokens_base.parquet")
        tb["created_ts"] = pd.to_datetime(tb["created"], utc=True)
        core = np.load(C.DER / "communities_v2.npz")["core_id"]
        addr = tb["address"].to_numpy()
        ledger = C.load_json(R3.LEDGER)
        todo = [a for c in R7.CORES for a in addr[core == c] if R3.cached(a) is None]
        key = C.api_key() if todo else None
        st = collections.Counter()
        for a in todo:
            d = R3.fetch(a, key, ledger)
            st[d["status"] if d else "no_response_or_cap"] += 1
        ledger["runs"].append({"retry": True, "planned": len(todo), "statuses": dict(st), "calls_total_after": ledger["calls"]})
        C.save_json(R3.LEDGER, ledger)
        cores = pd.read_parquet(C.DER / "cores.parquet")
        ctx = R7.wallet_ctx(len(tb))
        r7 = C.load_json("r7.json")
        for r in r7["cores"]:
            c = r["core"]
            s = R3.stats(np.flatnonzero(core == c), tb, ctx, full=True)
            i = cores.index[cores["core_id"] == c][0]
            for col in R7.DEV_COLS:
                cores.at[i, col] = s[col]
            cores.at[i, "label"] = R3.label(s)
            r["after"] = {col: s[col] for col in R7.DEV_COLS} | {"label": R3.label(s)}
        tmp = C.DER / "cores.parquet.tmp"
        cores.to_parquet(tmp, index=False)
        os.replace(tmp, C.DER / "cores.parquet")
        r7["retry"] = {"tokens": len(todo), "statuses": dict(st)}
        r7["calls_ledger_total"] = ledger["calls"]
        C.save_json("r7.json", r7)
        print("retried", len(todo), dict(st), "ledger", ledger["calls"])
        print([(r["core"], r["after"]["token_info_coverage"], r["after"]["dev_lookup_full"]) for r in r7["cores"]])


if __name__ == "__main__":
    main()
