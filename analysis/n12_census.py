"""Framing part E: one-day census (run last). CoinGecko only; ledger data/derived/api_calls_night.json, cap 10,000.

Sample: random pools created in the last 20 hours from /onchain/pools/megafilter (network solana, sort
pool_created_at_desc): random 3-minute slices of the 20 hours (seeded), page 1 of each, until the target count;
duplicates dropped; pools then shuffled (seed 12).
First minute from /onchain/networks/solana/pools/{pool}/trades (the last 24 hours, at most 300 trades): a pool's first
minute counts as recovered when the response holds fewer than 300 trades (so it covers the pool's whole life, the pool
being under 24 hours old), or when its earliest trade is within 60 seconds of pool_created_at.
Probe: 50 pools first. If the first minute is recovered for under half, the census stops there and reports.
Census: up to 3,000 pools. First-minute buy = kind "buy" with block_timestamp <= pool_created_at + 60 s; sub-cent =
volume_in_usd under $0.01; buyer = tx_from_address. Reports the share of recovered launches with 20 or more sub-cent
first-minute buys, and the share of those whose first-minute buyers include 5 or more wallets of one known wallet pool
(data/derived/wallet_pools.parquet).
Resumable: raw responses in data/raw/census/. Writes data/derived/census.json.
"""
import datetime as dt
import json
import os
import pathlib
import random
import sys
import threading
import time

import pandas as pd
import requests

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

BASE = "https://pro-api.coingecko.com/api/v3"
RAW = C.RAW / "census"
RAW.mkdir(parents=True, exist_ok=True)
LEDGER = C.DER / "api_calls_night.json"
CAP, RATE_PER_MIN = 10_000, 300
PROBE_N, TARGET, SUB_CENT, MIN_SUB, MIN_OVERLAP = 50, 3000, 0.01, 20, 5


class CG:
    def __init__(self):
        old = json.loads(LEDGER.read_text(encoding="utf-8")) if LEDGER.exists() else {}
        self.calls, self.statuses = old.get("calls", 0), old.get("statuses", {})
        self.key, self.gap, self.next_t, self.lock = C.api_key(), 60.0 / RATE_PER_MIN, 0.0, threading.Lock()

    def save(self):
        tmp = LEDGER.with_suffix(".tmp")
        tmp.write_text(json.dumps({"cap": CAP, "calls": self.calls, "statuses": self.statuses,
                                   "updated_at": dt.datetime.now(dt.timezone.utc).isoformat()}, indent=1), encoding="utf-8")
        os.replace(tmp, LEDGER)

    def get(self, path, params=None):
        for attempt in range(4):
            if self.calls >= CAP:
                raise RuntimeError("CoinGecko cap reached")
            with self.lock:
                t = max(time.time(), self.next_t)
                self.next_t = t + self.gap
                self.calls += 1
            time.sleep(max(0.0, t - time.time()))
            try:
                r = requests.get(BASE + path, params=params or {}, timeout=60,
                                 headers={"accept": "application/json", "x-cg-pro-api-key": self.key})
                st = str(r.status_code)
            except requests.RequestException as e:   # class name only (messages can hold request details)
                st, r = "exc:" + type(e).__name__, None
            self.statuses[st] = self.statuses.get(st, 0) + 1
            if self.calls % 25 == 0:
                self.save()
            if r is not None and r.status_code == 200:
                return r.json()
            if r is not None and r.status_code not in (408, 429, 500, 502, 503, 504):
                return None
            time.sleep(5 * 2 ** attempt)
        return None


def cached(name, fn):
    p = RAW / f"{name}.json"
    if p.exists():
        return json.loads(p.read_text(encoding="utf-8"))
    d = fn()
    if d is not None:
        tmp = p.with_suffix(".tmp")
        tmp.write_text(json.dumps(d), encoding="utf-8")
        os.replace(tmp, p)
    return d


def ts(x):
    return dt.datetime.fromisoformat(x.replace("Z", "+00:00")).timestamp()


def list_pools(cg, run_tag, need):
    rng = random.Random(12)
    slices = list(range(400))   # 400 slices of 3 minutes = 20 hours
    rng.shuffle(slices)
    pools = {}
    for i in slices:
        if len(pools) >= need:
            break
        lo, hi = i * 0.05, (i + 1) * 0.05
        d = cached(f"{run_tag}_list_{i:03d}", lambda: cg.get("/onchain/pools/megafilter", {
            "networks": "solana", "sort": "pool_created_at_desc", "page": 1,
            "pool_created_hour_min": round(lo, 4), "pool_created_hour_max": round(hi, 4)}))
        for p in (d or {}).get("data") or []:
            a = p.get("attributes") or {}
            if a.get("address") and a.get("pool_created_at"):
                pools[a["address"]] = a["pool_created_at"]
    out = sorted(pools.items())
    random.Random(12).shuffle(out)
    return out


def first_minute(cg, run_tag, pool, created):
    d = cached(f"{run_tag}_trades_{pool}", lambda: cg.get(f"/onchain/networks/solana/pools/{pool}/trades"))
    trades = [t.get("attributes") or {} for t in (d or {}).get("data") or []]
    if d is None:
        return None
    t0 = ts(created)
    times = [ts(t["block_timestamp"]) for t in trades if t.get("block_timestamp")]
    recovered = len(trades) < 300 or (times and min(times) <= t0 + 60)
    fm = [t for t in trades if t.get("block_timestamp") and ts(t["block_timestamp"]) <= t0 + 60 and t.get("kind") == "buy"]
    sub = [t for t in fm if float(t.get("volume_in_usd") or 0) < SUB_CENT]
    return {"pool": pool, "trades": len(trades), "recovered": bool(recovered), "first_minute_buys": len(fm),
            "sub_cent_buys": len(sub), "buyers": sorted({t.get("tx_from_address") for t in fm if t.get("tx_from_address")})}


def main():
    run_tag = sys.argv[1] if len(sys.argv) > 1 else dt.datetime.now(dt.timezone.utc).strftime("%Y%m%d%H")
    cg = CG()
    pools = pd.read_parquet(C.DER / "wallet_pools.parquet")
    pool_of = pools.groupby("wallet")["core_id"].apply(set).to_dict()
    listed = list_pools(cg, run_tag, PROBE_N)
    probe = [r for r in (first_minute(cg, run_tag, p, c) for p, c in listed[:PROBE_N]) if r]
    rec = sum(r["recovered"] for r in probe)
    out = {"run_tag": run_tag, "probe": {"pools": len(probe), "recovered": rec,
                                         "share_recovered": round(rec / len(probe), 4) if probe else None}}
    if not probe or rec / len(probe) < 0.5:
        out["stopped"] = "first minute recovered for under half of the probe pools"
    else:
        listed = list_pools(cg, run_tag, TARGET)
        rows = [r for r in (first_minute(cg, run_tag, p, c) for p, c in listed[:TARGET]) if r]
        rr = [r for r in rows if r["recovered"]]
        flagged = [r for r in rr if r["sub_cent_buys"] >= MIN_SUB]
        for r in flagged:
            cnt = {}
            for w in r["buyers"]:
                for c in pool_of.get(w, ()):
                    cnt[c] = cnt.get(c, 0) + 1
            r["best_pool"], r["best_pool_wallets"] = max(cnt.items(), key=lambda kv: kv[1]) if cnt else (None, 0)
        over = [r for r in flagged if r["best_pool_wallets"] >= MIN_OVERLAP]
        out["census"] = {"pools_listed": len(listed), "pools_read": len(rows), "recovered": len(rr),
                         "with_20plus_sub_cent_first_minute_buys": len(flagged),
                         "share_of_recovered": round(len(flagged) / len(rr), 4) if rr else None,
                         "of_those_overlapping_a_pool_5plus": len(over),
                         "share_of_flagged": round(len(over) / len(flagged), 4) if flagged else None,
                         "pools_seen": {str(k): int(v) for k, v in pd.Series([r["best_pool"] for r in over]).value_counts().items()}}
    cg.save()
    out["coingecko_calls_ledger"] = cg.calls
    C.save_json("census.json", out)
    print(json.dumps(out, indent=1, default=str))


if __name__ == "__main__":
    main()
