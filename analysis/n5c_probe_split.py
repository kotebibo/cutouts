"""Night task 4 probe, part 3: ascending-order lookup split into parallel slot ranges.

1. getTransactionsForAddress(mint, {transactionDetails: "signatures", sortOrder: "asc", limit: 1000}): light call; gives
   t0 and every first-minute signature with its slot.
2. Successful first-minute signatures are cut into slot ranges of at most 100 transactions; each range is fetched with
   transactionDetails "full" and filters.slot {gte, lte}, up to 5 calls in parallel.
Same tokens, rules and comparison as n5b_probe_asc.py. Ledger data/derived/rpc_calls_probe.json, 5 calls/s for this part
(the night chain read slows itself on 429s). Writes data/derived/n5c_probe.json.
"""
import concurrent.futures as cf
import json
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import rpc as R  # noqa: E402
import launch_parse as L  # noqa: E402
from n5b_probe_asc import OPTS  # noqa: E402
import q1_parse as P  # noqa: E402


def lookup(cl, ex, mint, price):
    t_start, calls0 = time.monotonic(), cl.calls
    res = cl.call("getTransactionsForAddress", [mint, {"transactionDetails": "signatures", "sortOrder": "asc", "limit": 1000}])
    if isinstance(res, R.Err) or not isinstance(res, dict):
        return {"error": repr(res)[:200]}
    sigs = res.get("data") or []
    if not sigs:
        return {"error": "no transactions"}
    t0 = min(x.get("blockTime") or 1e18 for x in sigs)
    first = [x for x in sigs if (x.get("blockTime") or 1e18) <= t0 + 60 and x.get("err") is None]
    t_sigs = time.monotonic() - t_start
    # slot ranges of at most 100 transactions (a slot is never split)
    ranges, cur, n = [], None, 0
    by_slot = {}
    for x in first:
        by_slot[x["slot"]] = by_slot.get(x["slot"], 0) + 1
    for s in sorted(by_slot):
        if cur is None or n + by_slot[s] > 100:
            if cur:
                ranges.append(cur)
            cur, n = [s, s], 0
        cur[1] = s
        n += by_slot[s]
    if cur:
        ranges.append(cur)

    def fetch(rg):
        o = dict(OPTS)
        o["filters"] = {"slot": {"gte": rg[0], "lte": rg[1]}, "status": "succeeded"}
        r = cl.call("getTransactionsForAddress", [mint, o])
        return [] if isinstance(r, R.Err) or not isinstance(r, dict) else (r.get("data") or [])

    txs = [t for part in ex.map(fetch, ranges) for t in part]
    txs = [t for t in txs if (t.get("blockTime") or 1e18) <= t0 + 60]
    txs.sort(key=lambda t: (t.get("slot") or 0, ((t.get("transaction") or {}).get("signatures") or [""])[0]))
    creator = P.fee_payer(txs[0]) if txs else None
    buyers = set()
    for t in txs:
        trs = P.trades(t, mint)
        pf = P.pool_flows(t, mint)
        b = [x for x in trs if x["side"] == "buy"]
        if pf and pf["pool_side"] == "buy":
            b += [x for x in trs if x["side"] is None and x["d_token"] > 0]
        buyers |= {x["wallet"] for x in b if x["wallet"] != creator}
    return {"calls": cl.calls - calls0, "seconds": round(time.monotonic() - t_start, 2), "seconds_first_call": round(t_sigs, 2),
            "ranges": len(ranges), "first_minute_txs": len(first), "fetched_txs": len(txs), "buyers": buyers, "t0": t0,
            "history_over_1000_in_first_call": len(sigs) == 1000}


def main():
    price = L.Price()
    probe = json.loads((C.DER / "n5_probe.json").read_text(encoding="utf-8"))
    cl = R.RPC(rate_per_s=5.0, cap=6000, ledger=C.DER / "rpc_calls_probe.json")
    out = []
    with cf.ThreadPoolExecutor(5) as ex:
        for p in probe["picks"]:
            a = p["token"]
            r = lookup(cl, ex, a, price)
            row = {"token": a, "known_history_union": p["known_history"]}
            if "error" in r:
                row.update(r)
            else:
                row.update({k: r[k] for k in ("calls", "seconds", "seconds_first_call", "ranges", "first_minute_txs", "fetched_txs", "t0")})
                row["buyers"] = len(r["buyers"])
                rec = L.token_record(a)
                if rec and rec.get("status") == "ok" and rec.get("t0"):
                    ref = L.first_minute(a, rec, price)["buyers"]
                    row["recall_vs_full_read"] = round(len(ref & r["buyers"]) / len(ref), 4) if ref else None
            out.append(row)
            print(json.dumps(row), flush=True)
    cl.save()
    secs = [r["seconds"] for r in out if "seconds" in r]
    summ = {"rows": out, "under_10s": sum(s <= 10 for s in secs), "under_12s": sum(s <= 12 for s in secs), "tested": len(out),
            "statuses": dict(cl.statuses)}
    C.save_json("n5c_probe.json", summ)
    print({k: v for k, v in summ.items() if k != "rows"})


if __name__ == "__main__":
    main()
