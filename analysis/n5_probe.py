"""Night task 4 probe: can a token address alone give its first-minute buyers in about 10 seconds on the free RPC plan?

Route 1 (generic RPC): page getSignaturesForAddress on the mint from the newest signature back to the first (1,000 per
  call), then getTransaction for every successful transaction in the first 60 seconds. Calls = pages + first-minute txs.
Route 2 (provider method, if the plan allows it): getTransactionsForAddress with sortOrder "asc" returns the earliest
  transactions first, so no paging. Availability is tested with one call.
No cache: every call goes to the RPC, so call counts and times are what a live lookup would pay. Paging stops at 30
pages (30,000 signatures) and the token counts as too large to read.
Projected time at the free plan's clean rate (5 calls/s, measured in the proof round and tonight) = calls / 5, plus the
measured latency of one call per sequential step. RPC ledger: data/derived/rpc_calls_probe.json (cap 6,000 calls);
rate 2.5/s so that this probe and the night chain read stay under 8 calls/s together.
Writes data/derived/n5_probe.json.
"""
import json
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import rpc as R  # noqa: E402
import q1_parse as P  # noqa: E402
import launch_parse as L  # noqa: E402

MAX_PAGES = 30
CLEAN_RATE = 5.0


def pick_tokens():
    """10 tokens of different sizes from tokens already read (their sizes are known), plus 2 known to be large."""
    recs = []
    for p in (C.RAW / "rpc" / "token").glob("*.json"):
        r = L.jload(p)
        if r and r.get("union") is not None:
            recs.append((r["union"], r["status"], r["token"]))
    recs.sort()
    ok = [x for x in recs if x[1] == "ok" and x[0] > 0]
    big = [x for x in recs if x[1] == "skipped_over_2000"]
    picks = []
    for lo, hi, k in [(1, 100, 2), (100, 500, 2), (500, 1000, 2), (1000, 2001, 2)]:
        band = [x for x in ok if lo <= x[0] < hi]
        step = max(1, len(band) // (k + 1))
        picks += band[step::step][:k]
    picks += big[-2:]   # the largest skipped records (history over 2,000; true size unknown)
    return picks


def route1(cl, mint):
    t_start = time.monotonic()
    calls0 = cl.calls
    sigs, before, pages, complete = [], None, 0, False
    while pages < MAX_PAGES:
        prm = {"limit": 1000}
        if before:
            prm["before"] = before
        res = cl.call("getSignaturesForAddress", [mint, prm])
        if isinstance(res, R.Err) or res is None:
            return {"error": repr(res)}
        pages += 1
        sigs += res
        if len(res) < 1000:
            complete = True
            break
        before = res[-1]["signature"]
    t_pages = time.monotonic() - t_start
    if not complete:
        return {"too_large": True, "pages": pages, "signatures_seen": len(sigs), "calls": cl.calls - calls0,
                "seconds": round(t_pages, 2)}
    ok = sorted((x for x in sigs if x.get("blockTime") and x.get("err") is None), key=lambda x: (x["blockTime"], x["signature"]))
    t0 = min(x["blockTime"] for x in sigs if x.get("blockTime"))
    first = [x["signature"] for x in ok if x["blockTime"] <= t0 + 60]
    buyers = set()
    for s in first:
        tx = cl.call("getTransaction", [s, {"encoding": "jsonParsed", "maxSupportedTransactionVersion": 1, "commitment": "confirmed"}])
        if isinstance(tx, R.Err) or tx is None:
            continue
        for tr in P.trades(tx, mint):
            if tr["side"] == "buy":
                buyers.add(tr["wallet"])
    calls = cl.calls - calls0
    secs = time.monotonic() - t_start
    return {"too_large": False, "pages": pages, "history": len(sigs), "first_minute_txs": len(first), "buyers": len(buyers),
            "calls": calls, "seconds": round(secs, 2), "seconds_paging": round(t_pages, 2),
            "projected_seconds_at_5_per_s": round(calls / CLEAN_RATE, 1)}


def route2_available(cl, mint):
    res = cl.call("getTransactionsForAddress", [mint, {"transactionDetails": "signatures", "sortOrder": "asc", "limit": 10}])
    if isinstance(res, R.Err):
        return {"available": False, "code": res.code, "message": res.message[:160]}
    return {"available": True, "sample": str(res)[:200]}


def main():
    cl = R.RPC(rate_per_s=2.5, cap=6000, ledger=C.DER / "rpc_calls_probe.json")
    picks = pick_tokens()
    out = {"picks": [{"known_history": u, "status": s, "token": a} for u, s, a in picks], "route2": None, "route1": []}
    out["route2"] = route2_available(cl, picks[0][2])
    print("route 2:", out["route2"], flush=True)
    for u, s, a in picks:
        r = route1(cl, a)
        r.update({"token": a, "known_history_union": u, "known_status": s})
        out["route1"].append(r)
        print(json.dumps(r), flush=True)
        C.save_json("n5_probe.json", out)
    cl.save()
    out["probe_calls"] = cl.calls
    C.save_json("n5_probe.json", out)


if __name__ == "__main__":
    main()
