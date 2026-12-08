"""Fix round, part A fetch: daily OHLCV per token (detached, resumable, 350 calls/min, part 'A').

Endpoint: /onchain/networks/solana/pools/{pool}/ohlcv/day?limit=1000&currency=usd (pool level). The token-level
endpoint was tested on 3 graduated pump-fun tokens and follows only the token's current top pool (bonding-curve
history missing), so it is not used.
Pools per token: the listing pool in tokens_base.parquet (role 'listing'); plus, where it differs from the listing
pool, the launchpad's migrated_destination_pool_address (completed launches) (role 'second'). A different saved top pool
from tokens/multi (332 tokens) is not fetched (budget). Daily candles of both are summed per day later (f1b_activity.py).
Raw: data/raw/ohlcv_day/<token>.json (listing) and data/raw/ohlcv_day/<token>__second.json; existing files are skipped.
429/408/timeouts retried up to 3 times (fixapi); a task with no response is not saved and is retried on the next run.
Progress: data/derived/fix_A.log.
"""
import concurrent.futures as cf
import datetime as dt
import json
import pathlib
import sys
import time

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import fixapi as F  # noqa: E402

RATE = 350
CAP = 56_900          # 50,000 listing + 6,807 second pools + retries; caps of all parts add up to <= 60,000
LOG = C.DER / "fix_A.log"


def log(msg):
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(f"{dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%d %H:%M:%S')} UTC  {msg}\n")


def tasks():
    tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address", "pool_address", "launchpad"])
    tops = {}
    for p in sorted((C.RAW / "tokens_multi").glob("*.json")):
        b = json.loads(p.read_text(encoding="utf-8")).get("body")
        if not isinstance(b, dict):
            continue
        inc = {x["id"]: x for x in b.get("included") or [] if x.get("type") == "pool"}
        for t in b.get("data") or []:
            ids = [r["id"] for r in ((t.get("relationships") or {}).get("top_pools") or {}).get("data") or []]
            tops[t["attributes"]["address"]] = [inc[i]["attributes"]["address"] for i in ids if i in inc]
    out = []
    for a, pool, lp in tb.itertuples(index=False):
        out.append((a, pool, "listing", None))
        second, src = None, None
        if isinstance(lp, str):
            x = json.loads(lp)
            d = x.get("migrated_destination_pool_address")
            if x.get("completed") and d and d != pool:
                second, src = d, "migrated_destination_pool_address"
        # a different saved top pool (332 tokens) is NOT fetched: budget (mapfix.md Decisions)
        if second:
            out.append((a, second, "second", src))
    return out


def run_one(cl, a, pool, role, src):
    key = a if role == "listing" else f"{a}__second"
    if F.raw_path("ohlcv_day", key).exists():
        return "skipped"
    params = {"limit": 1000, "currency": "usd"}
    s, b = cl.get(f"/onchain/networks/solana/pools/{pool}/ohlcv/day", params)
    if s is None:
        return "no_response"
    F.save_raw("ohlcv_day", key, {"token": a, "pool": pool, "role": role, "second_source": src, "status": s,
                                  "fetched_at": dt.datetime.now(dt.timezone.utc).isoformat(), "params": params, "body": b})
    return str(s)


def main():
    t0 = time.time()
    T = tasks()
    n2 = sum(1 for x in T if x[2] == "second")
    cl = F.Client("A", cap=CAP, rate_per_min=RATE)
    log(f"start: {len(T):,} tasks ({len(T) - n2:,} listing pools, {n2:,} second pools); calls so far {cl.calls:,}; rate {RATE}/min")
    res = {}
    done = 0
    with cf.ThreadPoolExecutor(10) as ex:
        futs = [ex.submit(run_one, cl, *x) for x in T]
        for f in cf.as_completed(futs):
            r = f.result()
            res[r] = res.get(r, 0) + 1
            done += 1
            if done % 2000 == 0:
                cl.save()
                log(f"{done:,}/{len(T):,} tasks; results {res}; calls {cl.calls:,}; retries {cl.retries}; {round((time.time() - t0) / 60, 1)} min")
    cl.save()
    log(f"finished: {done:,}/{len(T):,} tasks; results {res}; calls {cl.calls:,}; retries {cl.retries}; {round((time.time() - t0) / 60, 1)} min")


if __name__ == "__main__":
    main()
