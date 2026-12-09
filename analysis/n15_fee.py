"""Before and after the Pump.fun first-block fee (reframe item 4). Numbers only; report section in research/reframe.md.

Groups: Pump.fun launches created 20-30 Nov 2026 (300) and 6-8 Dec 2026 (300); the largest other launchpad over the same
dates (150 and 150). Dates are UTC days, inclusive.
Sampling (the same for both periods): one-minute windows drawn at random (uniform over the period, without repeats, seed
per group); every token creation in a drawn minute goes into a pool; minutes are drawn until the pool holds at least 3
times the group's count and at least 100 minutes were drawn (at most 1,500); then a simple random sample of the group's
count is taken from the pool. Every launch in a period has the same chance of selection, and the sample is spread over
many minutes. (A first run took every creation of each drawn minute until the count was reached: 300 Pump.fun launches
came from 9 minutes, so it was replaced.) Creations are found on the chain:
  Pump.fun: transactions of its mint-authority account (TSLvdd1p...), which appears only in Pump.fun creations (checked:
            every such transaction initialised a mint through the Pump.fun program).
  other launchpad: all transactions of the launchpad's program in the minute (no creation-only account), keeping those
            that initialise a mint. Which launchpad: the one of Meteora DBC and Raydium LaunchLab with more creations in
            20 random minutes per period (phase 0).
First minute: read with the token check's reader (analysis/lookup.py chain_first_minute: ascending-order method on the
mint, first 60 seconds after the first transaction, creator excluded, same buyer and size rules as the rest of the
project), for every token. A launch whose first minute holds more than 1,000 successful transactions is "too large".
Measures per group: share of launches with 20 or more first-minute buys under $0.01, and with 20 or more under $1;
95% ranges from 2,000 bootstrap resamples of the drawn minutes (cluster bootstrap, seed 15).
RPC: sampling calls in data/derived/rpc_calls_fee.json (cap 120,000 with the reads); first-minute reads in the token
check's ledger data/derived/rpc_calls_lookup.json. Cached: data/raw/rpc/fee/. Writes data/derived/fee.json.
"""
import concurrent.futures as cf
import datetime as dt
import json
import pathlib
import random
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import rpc as R  # noqa: E402
import lookup as LK  # noqa: E402

RAW = C.RAW / "rpc" / "fee"
RAW.mkdir(parents=True, exist_ok=True)
PUMP_AUTH = "TSLvdd1pWpHVjahSpsvCXUbgwsL3JAcvokwaKt1eokM"
PUMP = "6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P"
OTHERS = {"meteora-dbc": "dbcij3LWUppWqq96dh6gJWwBifmcGfLSB5D4DuSMaqN",
          "raydium-launchlab": "LanMV9sAd7wArD4vJFi2qDdfnVhFxYSUg6eADduJ3uj"}
PERIODS = {"before": ("2026-11-20", "2026-11-30"), "after": ("2026-12-06", "2026-12-08")}
TARGET = {"pump": 300, "other": 150}
SUB_CENT, UNDER_1, MIN_BUYS = 0.01, 1.0, 20


def day0(s):
    return int(dt.datetime.fromisoformat(s).replace(tzinfo=dt.timezone.utc).timestamp())


def period_minutes(p):
    a, b = PERIODS[p]
    return day0(a), day0(b) + 86400   # [start, end)


def jload(p):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def jsave(p, obj):
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(obj), encoding="utf-8")
    tmp.replace(p)


def created_mints(t, program):
    """Mints initialised by this transaction through `program` (the program must appear among its instructions)."""
    msg = (t.get("transaction") or {}).get("message") or {}
    ixs = list(msg.get("instructions") or [])
    for g in (t.get("meta") or {}).get("innerInstructions") or []:
        ixs += g.get("instructions") or []
    if program not in {ix.get("programId") for ix in ixs}:
        return []
    return [ix["parsed"]["info"]["mint"] for ix in ixs if isinstance(ix.get("parsed"), dict)
            and ix["parsed"].get("type") in ("initializeMint", "initializeMint2") and (ix["parsed"].get("info") or {}).get("mint")]


def window(cl, address, program, t0):
    """All creations (mint, blockTime, signature) in [t0, t0+60) found through `address`'s transactions. Cached."""
    key = f"{address[:8]}_{t0}"
    p = RAW / f"win_{key}.json"
    d = jload(p)
    if d is not None:
        return d
    out, token, pages, txs = [], None, 0, 0
    while True:
        o = {"transactionDetails": "full", "sortOrder": "asc", "limit": 100, "encoding": "jsonParsed",
             "maxSupportedTransactionVersion": 1, "filters": {"blockTime": {"gte": t0, "lt": t0 + 60}, "status": "succeeded"}}
        if token:
            o["paginationToken"] = token
        r = cl.call("getTransactionsForAddress", [address, o])
        if isinstance(r, R.Err) or not isinstance(r, dict):
            return {"error": repr(r)[:120]}
        pages += 1
        data = r.get("data") or []
        txs += len(data)
        for t in data:
            for m in created_mints(t, program):
                out.append({"mint": m, "t": t.get("blockTime"), "sig": ((t.get("transaction") or {}).get("signatures") or [None])[0]})
        token = r.get("paginationToken")
        if not token or pages >= 60:
            break
    d = {"t0": t0, "creations": out, "pages": pages, "txs": txs, "complete": not token}
    jsave(p, d)
    return d


POOL_FACTOR, MIN_MINUTES, MAX_MINUTES = 3, 100, 1500


def draw(cl, address, program, period, n, seed):
    """Random minutes (uniform, without repeats) until the pooled creations reach POOL_FACTOR x n and at least MIN_MINUTES
    minutes are drawn (at most MAX_MINUTES); then a simple random sample of n from the pool. Every creation in the period has
    the same chance of selection, and the sample is spread over many minutes. Returns (rows, windows drawn)."""
    lo, hi = period_minutes(period)
    minutes = list(range(lo, hi, 60))
    rng = random.Random(seed)
    rng.shuffle(minutes)
    pool, wins = [], []
    i = 0
    with cf.ThreadPoolExecutor(4) as ex:   # windows fetched 4 at a time, consumed in the drawn order
        while (len(pool) < POOL_FACTOR * n or len(wins) < MIN_MINUTES) and i < min(len(minutes), MAX_MINUTES):
            batch = minutes[i:i + 4]
            i += len(batch)
            for t0, d in zip(batch, ex.map(lambda m: window(cl, address, program, m), batch)):
                if "error" in d:
                    continue
                pool += [dict(c, window=t0) for c in d["creations"]]
                wins.append({"t0": t0, "creations": len(d["creations"]), "pages": d["pages"], "txs": d["txs"], "complete": d["complete"]})
    rows = rng.sample(pool, min(n, len(pool)))
    used = {}
    for r in rows:
        used[r["window"]] = used.get(r["window"], 0) + 1
    for w in wins:
        w["used"] = used.get(w["t0"], 0)
    return rows, wins


def read_first_minute(mint, cg):
    p = RAW / f"fm_{mint}.json"
    d = jload(p)
    if d is None:
        d = LK.chain_first_minute(mint, LK.now_s() + 60, cg)
        jsave(p, d)
    return d


def boot(rows, key, n_boot=2000, seed=15):
    """Share of rows with key True and a 95% range from resampling the drawn minutes."""
    ok = [r for r in rows if r.get(key) is not None]
    if not ok:
        return None
    by = {}
    for r in ok:
        by.setdefault(r["window"], []).append(1.0 if r[key] else 0.0)
    clusters = list(by.values())
    point = float(np.mean([v for c in clusters for v in c]))
    rng = np.random.default_rng(seed)
    stats = []
    for _ in range(n_boot):
        pick = rng.integers(0, len(clusters), len(clusters))
        vals = [v for i in pick for v in clusters[i]]
        stats.append(np.mean(vals))
    return {"share": round(point, 4), "lo": round(float(np.quantile(stats, 0.025)), 4), "hi": round(float(np.quantile(stats, 0.975)), 4),
            "n": len(ok), "minutes": len(clusters)}


def main():
    with C.Step("n15_fee"):
        cl = R.RPC(rate_per_s=3.0, cap=120_000, ledger=C.DER / "rpc_calls_fee.json", min_rate=1.5, max_rate=4.0)
        out = {"periods": PERIODS, "targets": TARGET, "rules": {"sub_cent_usd": SUB_CENT, "under_usd": UNDER_1, "min_buys": MIN_BUYS}}
        # phase 0: which other launchpad creates more tokens (20 random minutes per period each)
        rate = {}
        for name, prog in OTHERS.items():
            tot, mins = 0, 0
            for per in PERIODS:
                lo, hi = period_minutes(per)
                ms = list(range(lo, hi, 60))
                random.Random(f"rate-{name}-{per}").shuffle(ms)
                for t0 in ms[:20]:
                    d = window(cl, prog, prog, t0)
                    if "error" not in d:
                        tot += len(d["creations"])
                        mins += 1
            rate[name] = {"creations": tot, "minutes": mins}
        other = max(rate, key=lambda k: rate[k]["creations"] / max(1, rate[k]["minutes"]))
        out["phase0_other_launchpads"] = rate
        out["other_launchpad"] = other
        cg = LK.CG()
        groups = {}
        for lp, address, program in (("pump", PUMP_AUTH, PUMP), ("other", OTHERS[other], OTHERS[other])):
            for per in PERIODS:
                key = f"{lp}_{per}"
                rows, wins = draw(cl, address, program, per, TARGET[lp], seed=f"{key}-15")
                with cf.ThreadPoolExecutor(2) as ex:   # each read has its own rate limiter (lookup.make_rpc)
                    reads = list(ex.map(lambda r: read_first_minute(r["mint"], cg), rows))
                for r, d in zip(rows, reads):
                    if "buys" in d:
                        usd = [b["usd"] for b in d["buys"] if b.get("usd") is not None]
                        r.update({"status": "read", "buys": len(d["buys"]), "buyers": len({b["wallet"] for b in d["buys"]}),
                                  "sub_cent": sum(u < SUB_CENT for u in usd), "under_1": sum(u < UNDER_1 for u in usd)})
                        r["20_sub_cent"] = r["sub_cent"] >= MIN_BUYS
                        r["20_under_1"] = r["under_1"] >= MIN_BUYS
                    else:
                        r.update({"status": d.get("status", "error"), "20_sub_cent": None, "20_under_1": None})
                st = {}
                for r in rows:
                    st[r["status"]] = st.get(r["status"], 0) + 1
                groups[key] = {
                    "launchpad": "pump.fun" if lp == "pump" else other, "period": PERIODS[per], "sampled": len(rows),
                    "minutes_drawn": len(wins), "minutes_in_period": (period_minutes(per)[1] - period_minutes(per)[0]) // 60,
                    "creations_per_drawn_minute": round(sum(w["creations"] for w in wins) / max(1, len(wins)), 2),
                    "windows_incomplete": sum(1 for w in wins if not w["complete"]), "status": st,
                    "share_20plus_sub_cent": boot(rows, "20_sub_cent"), "share_20plus_under_1usd": boot(rows, "20_under_1"),
                    "median_first_minute_buys": float(np.median([r["buys"] for r in rows if r.get("status") == "read"])) if st.get("read") else None,
                }
                jsave(RAW / f"rows_{key}.json", rows)
                print(key, json.dumps({k: v for k, v in groups[key].items() if k != "period"}), flush=True)
        out["groups"] = groups
        cl.save()
        out["rpc_calls_sampling_ledger"] = cl.calls
        out["rpc_calls_lookup_ledger"] = LK.read_ledger(LK.RPC_LEDGER).get("calls")
        C.save_json("fee.json", out)


if __name__ == "__main__":
    main()
