"""STEP 4: profile the 30 largest stable cores.

Only API calls in the whole analysis: /onchain/networks/solana/tokens/{a}/info, hard cap 1,500 HTTP calls in
total across all runs of this script (retries included; ledger in data/derived/token_info_calls.json).
Cached responses are reused from data/raw/token_info/ (this analysis) and research/maptest/raw/step5_token_info/
(first test). Allocation when the 30 cores hold more uncached tokens than the budget: water-filling (every core
gets up to L uncached tokens, L as large as the budget allows, leftover one each to the largest cores), random
tokens per core (seed 42). Coverage is reported per core.
Wallet ranking inside a core: kept non-hub wallets (the ones that form links), weight = 1/ln(1+k);
total weight inside = weight x tokens inside the core; wallets on 2+ core tokens only.
Writes data/derived/s4.json, raw responses to data/raw/token_info/.
"""
import collections
import datetime as dt
import json
import os
import pathlib
import random
import re
import sys
import threading
import time

import numpy as np
import pandas as pd
import requests

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

TOP = 30
MAX_CALLS = 1500
RATE_PER_MIN = 250
BASE = "https://pro-api.coingecko.com/api/v3"
CACHE = C.RAW / "token_info"
OLD_CACHE = C.OLD / "step5_token_info"
LEDGER = "token_info_calls.json"
_lock = threading.Lock()
_next = [0.0]


def _slot():
    with _lock:
        now = time.time()
        t = max(now, _next[0])
        _next[0] = t + 60.0 / RATE_PER_MIN
    time.sleep(max(0.0, t - time.time()))


def cached(t):
    for d in (CACHE, OLD_CACHE):
        p = d / f"{t}.json"
        if p.exists():
            return json.loads(p.read_text(encoding="utf-8"))
    return None


def fetch(t, key, ledger):
    """At most 4 attempts (429 / 408 / timeouts retried), each counted against the 1,500 cap."""
    for attempt in range(4):
        with _lock:
            if ledger["calls"] >= MAX_CALLS:
                return None
            ledger["calls"] += 1
        _slot()
        try:
            r = requests.get(f"{BASE}/onchain/networks/solana/tokens/{t}/info", timeout=60,
                             headers={"accept": "application/json", "x-cg-pro-api-key": key})
        except (requests.Timeout, requests.ConnectionError):
            time.sleep(5 * 2 ** attempt)
            continue
        if r.status_code in (408, 429):
            time.sleep((15 if r.status_code == 429 else 5) * 2 ** attempt)
            continue
        try:
            body = r.json()
        except ValueError:
            body = r.text[:300]
        d = {"status": r.status_code, "fetched_at": dt.datetime.now(dt.timezone.utc).isoformat(), "body": body}
        tmp = CACHE / f"{t}.json.tmp"
        tmp.write_text(json.dumps(d), encoding="utf-8")
        os.replace(tmp, CACHE / f"{t}.json")
        return d
    return None


def norm(name):
    return re.sub(r"[^0-9a-z]", "", (name or "").casefold())


def main():
    with C.Step("s4_profile"):
        CACHE.mkdir(parents=True, exist_ok=True)
        com = np.load(C.DER / "communities.npz")
        core_id = com["core_id"]
        tdf = pd.read_parquet(C.DER / "tokens_base.parquet")
        addr = tdf["address"].tolist()
        cores = [np.flatnonzero(core_id == c) for c in range(1, TOP + 1) if (core_id == c).any()]

        # ---- token info plan + calls
        ledger = C.load_json(LEDGER) or {"calls": 0, "runs": []}
        unc = [[i for i in c if cached(addr[i]) is None] for c in cores]
        budget = max(MAX_CALLS - ledger["calls"] - 20, 0)     # 20 calls kept back for retries
        L = 0
        while sum(min(len(u), L + 1) for u in unc) <= budget and L < max((len(u) for u in unc), default=0):
            L += 1
        left = budget - sum(min(len(u), L) for u in unc)
        rng = random.Random(42)
        plan, per_core_new = [], []
        for ci, u in enumerate(unc):
            n = min(len(u), L)
            if left > 0 and len(u) > L:
                n += 1
                left -= 1
            pick = rng.sample(u, n)
            plan.extend(pick)
            per_core_new.append(n)
        key = C.api_key() if plan else None
        statuses = collections.Counter()
        t_api = time.time()
        import concurrent.futures as cf
        with cf.ThreadPoolExecutor(8) as ex:
            for d in ex.map(lambda i: fetch(addr[i], key, ledger), plan):
                statuses[d["status"] if d else "no_response_or_cap"] += 1
        t_api = time.time() - t_api
        ledger["runs"].append({"at": dt.datetime.now(dt.timezone.utc).isoformat(), "planned": len(plan),
                               "calls_total_after": ledger["calls"], "statuses": dict(statuses)})
        C.save_json(LEDGER, ledger)

        # ---- wallet weights (kept non-hub wallets)
        inc = np.load(C.DER / "incidence.npz")
        tok, wal = inc["tok"], inc["wal"]
        wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["address", "flagged", "k", "hub"])
        k = wdf["k"].to_numpy()
        ok_w = (~wdf["flagged"].to_numpy()) & (~wdf["hub"].to_numpy())
        sel = ok_w[wal]
        tok_s, wal_s = tok[sel], wal[sel]
        order = np.argsort(tok_s, kind="stable")
        tok_s, wal_s = tok_s[order], wal_s[order]
        starts = np.searchsorted(tok_s, np.arange(len(tdf) + 1))
        waddr = wdf["address"].to_numpy()

        profiles = []
        for rank, c in enumerate(cores, 1):
            n = len(c)
            sub = tdf.iloc[c]
            p = {"core": rank, "tokens": n, "token_info_new_calls_planned": per_core_new[rank - 1]}
            devs, covered, no_dev, no_info = collections.Counter(), 0, 0, 0
            for i in c:
                d = cached(addr[i])
                if d and d.get("status") == 200 and isinstance(d.get("body"), dict):
                    covered += 1
                    dev = (((d["body"].get("data") or {}).get("attributes")) or {}).get("developer_address")
                    if dev:
                        devs[dev] += 1
                    else:
                        no_dev += 1
                else:
                    no_info += 1
            p["dev"] = {"tokens_with_token_info": covered, "tokens_without_token_info": no_info,
                        "with_developer_address": sum(devs.values()), "without_developer_address": no_dev,
                        "distinct_developer_addresses": len(devs),
                        "developer_addresses_on_2plus_tokens": sum(1 for v in devs.values() if v >= 2),
                        "max_tokens_one_developer": max(devs.values()) if devs else 0}
            cr = sorted(sub["created"])
            p["created_earliest"], p["created_latest"] = cr[0][:16], cr[-1][:16]
            p["dex_mix"] = collections.Counter(sub["dex"].fillna("unknown")).most_common()
            groups = collections.defaultdict(list)
            for i, nm in zip(c, sub["name"]):
                if norm(nm):
                    groups[norm(nm)].append(i)
            dup = {g: v for g, v in groups.items() if len(v) >= 2}
            p["duplicate_names"] = {"distinct_names_repeated": len(dup), "tokens_with_repeated_name": sum(len(v) for v in dup.values()),
                                    "tokens_without_name": int(n - sum(len(v) for v in groups.values())),
                                    "examples": sorted(((tdf.at[v[0], "name"], len(v)) for v in dup.values()), key=lambda x: (-x[1], str(x[0])))[:5]}
            vol = sub["vol24_usd"]
            p["zero_vol24"] = {"tokens_zero": int((vol == 0).sum()), "tokens_missing": int(vol.isna().sum()),
                               "share_zero": round(float((vol == 0).sum()) / n, 4)}
            inside = collections.Counter()
            for i in c:
                inside.update(wal_s[starts[i]:starts[i + 1]].tolist())
            rows = [(w, (1.0 / np.log1p(k[w])) * m, m) for w, m in inside.items() if m >= 2]
            rows.sort(key=lambda x: (-x[1], waddr[x[0]]))
            p["top_wallets"] = [{"wallet": waddr[w], "weight": round(float(1.0 / np.log1p(k[w])), 4), "total_weight_inside": round(float(x), 3),
                                 "tokens_inside": int(m), "tokens_outside": int(k[w] - m)} for w, x, m in rows[:10]]
            profiles.append(p)

        out = {"cores_profiled": len(cores), "token_info": {"cap": MAX_CALLS, "calls_ledger_total": ledger["calls"],
                                                            "planned_this_run": len(plan), "per_core_level_L": L,
                                                            "statuses_this_run": dict(statuses), "api_seconds": round(t_api, 1),
                                                            "uncached_before_plan": [len(u) for u in unc]},
               "profiles": profiles}
        C.save_json("s4.json", out)
        print(json.dumps(out["token_info"], indent=1, default=str))
        for p in profiles:
            print(p["core"], p["tokens"], p["dev"]["distinct_developer_addresses"], p["dev"]["tokens_with_token_info"],
                  p["created_earliest"], p["created_latest"], p["dex_mix"][:2], p["zero_vol24"]["share_zero"])


if __name__ == "__main__":
    main()
