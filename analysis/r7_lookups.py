"""REFINE2 item 1: finish developer lookups for v2 cores 9-28 (the 20 partly covered cores with 226-521 tokens).

API calls: /onchain/networks/solana/tokens/{a}/info only, at most 8,000 HTTP calls (retries included), ledger
data/derived/token_info_calls_refine2.json. Cache reused (data/raw/token_info/, research/maptest/raw/step5_token_info/).
Whole cores only, ascending size; a core that does not fit the remaining budget is skipped whole.
Then the dev columns (token_info_tokens, token_info_coverage, dev_lookup_full, distinct_dev_addresses,
share_with_dev_address, top3_dev_share, top_dev_tokens) and the label of those cores are recomputed with the
r3 functions and written to cores.parquet (atomic). Before/after values go to data/derived/r7.json.
"""
import collections
import concurrent.futures as cf
import datetime as dt
import json
import pathlib
import sys
import time

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import r3_core_outcomes as R3  # noqa: E402

R3.MAX_CALLS = 8000
R3.LEDGER = "token_info_calls_refine2.json"
CORES = list(range(9, 29))
DEV_COLS = ["token_info_tokens", "token_info_coverage", "dev_lookup_full", "distinct_dev_addresses",
            "share_with_dev_address", "top3_dev_share", "top_dev_tokens"]


def wallet_ctx(n_tokens):
    inc = np.load(C.DER / "incidence.npz")
    tok, wal = inc["tok"], inc["wal"]
    wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["address", "flagged", "k"])
    hub = np.load(C.DER / "hubs_v2.npy")
    k = wdf["k"].to_numpy()
    ok = (~wdf["flagged"].to_numpy()) & ~hub
    sel = ok[wal]
    ts, ws = tok[sel], wal[sel]
    o = np.argsort(ts, kind="stable")
    return {"wal_s": ws[o], "starts": np.searchsorted(ts[o], np.arange(n_tokens + 1)), "k": k,
            "weight": 1.0 / np.log1p(np.maximum(k, 1)), "addr": wdf["address"].to_numpy()}


def main():
    with C.Step("r7_lookups"):
        tb = pd.read_parquet(C.DER / "tokens_base.parquet")
        tb["created_ts"] = pd.to_datetime(tb["created"], utc=True)
        core = np.load(C.DER / "communities_v2.npz")["core_id"]
        cores = pd.read_parquet(C.DER / "cores.parquet")
        addr = tb["address"].to_numpy()
        members = {c: np.flatnonzero(core == c) for c in CORES}
        ledger = C.load_json(R3.LEDGER) or {"calls": 0, "runs": []}
        budget = R3.MAX_CALLS - ledger["calls"] - R3.RESERVE
        plan, planned_cores, skipped, unc_before = [], [], [], {}
        for c in sorted(CORES, key=lambda c: (len(members[c]), c)):
            unc = [a for a in addr[members[c]] if R3.cached(a) is None]
            unc_before[c] = len(unc)
            if len(unc) <= budget:
                plan.extend(unc)
                budget -= len(unc)
                planned_cores.append(c)
            else:
                skipped.append(c)
        key = C.api_key() if plan else None
        st = collections.Counter()
        t_api = time.time()
        with cf.ThreadPoolExecutor(10) as ex:
            for d in ex.map(lambda a: R3.fetch(a, key, ledger), plan):
                st[d["status"] if d else "no_response_or_cap"] += 1
        t_api = time.time() - t_api
        ledger["runs"].append({"at": dt.datetime.now(dt.timezone.utc).isoformat(), "planned": len(plan), "statuses": dict(st),
                               "calls_total_after": ledger["calls"]})
        C.save_json(R3.LEDGER, ledger)

        ctx = wallet_ctx(len(tb))
        rows = []
        for c in CORES:
            m = members[c]
            before = cores.loc[cores["core_id"] == c].iloc[0]
            s = R3.stats(m, tb, ctx, full=True)
            new_label = R3.label(s)
            i = cores.index[cores["core_id"] == c][0]
            for col in DEV_COLS:
                cores.at[i, col] = s[col]
            cores.at[i, "label"] = new_label
            rows.append({"core": c, "tokens": int(len(m)), "uncached_before": unc_before[c],
                         "before": {col: (before[col].item() if hasattr(before[col], "item") else before[col]) for col in DEV_COLS} | {"label": before["label"]},
                         "after": {col: s[col] for col in DEV_COLS} | {"label": new_label}})
        tmp = C.DER / "cores.parquet.tmp"
        cores.to_parquet(tmp, index=False)
        import os
        os.replace(tmp, C.DER / "cores.parquet")
        out = {"cap": R3.MAX_CALLS, "ledger": R3.LEDGER, "calls_ledger_total": ledger["calls"], "planned": len(plan),
               "statuses": dict(st), "api_seconds": round(t_api, 1), "order": "ascending core size; whole cores only",
               "planned_cores": planned_cores, "skipped_cores": skipped, "cores": rows}
        C.save_json("r7.json", out)
        print(json.dumps({k: v for k, v in out.items() if k != "cores"}, indent=1))
        for r in rows:
            print(r["core"], r["tokens"], r["before"]["token_info_coverage"], "->", r["after"]["token_info_coverage"],
                  r["after"]["distinct_dev_addresses"], r["after"]["top3_dev_share"])


if __name__ == "__main__":
    main()
