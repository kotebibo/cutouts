"""Night task 4 probe, part 2: first-minute buyers from the mint address alone with the provider's ascending-order method.

getTransactionsForAddress(mint, {transactionDetails: "full", sortOrder: "asc", limit: 100, encoding: "jsonParsed",
maxSupportedTransactionVersion: 1}) returns the earliest transactions first, so a lookup never pages through the whole
history: t0 = blockTime of the first transaction; the call is repeated with the returned paginationToken only while the
last transaction is still inside t0 + 60 s. Buyers follow launch_parse.first_minute (creator excluded, small buys kept).
Checks, on the same tokens as n5_probe.py: calls, seconds, and agreement with the buyers found from the full read
(mint + listing pool + migrated pool, data/raw/rpc/token/) where that read exists.
Ledger: data/derived/rpc_calls_probe.json (same as part 1), 2.5 calls/s. Writes data/derived/n5b_probe.json.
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

OPTS = {"transactionDetails": "full", "sortOrder": "asc", "limit": 100, "encoding": "jsonParsed",
        "maxSupportedTransactionVersion": 1}


def first_minute_asc(cl, mint, price):
    t_start, calls0 = time.monotonic(), cl.calls
    txs, token, t0 = [], None, None
    for _ in range(20):
        o = dict(OPTS)
        if token:
            o["paginationToken"] = token
        res = cl.call("getTransactionsForAddress", [mint, o])
        if isinstance(res, R.Err) or not isinstance(res, dict):
            return {"error": repr(res)[:200], "calls": cl.calls - calls0}
        data = res.get("data") or []
        if not data:
            break
        if t0 is None:
            t0 = min(x.get("blockTime") or 1e18 for x in data)
        txs += data
        token = res.get("paginationToken")
        if not token or (data[-1].get("blockTime") or 0) > t0 + 60:
            break
    first = [x for x in txs if (x.get("blockTime") or 1e18) <= t0 + 60 and ((x.get("meta") or {}).get("err") is None)]
    creator = P.fee_payer(first[0]) if first else None
    buyers, buys = set(), []
    for t in first:
        trs = P.trades(t, mint)
        pf = P.pool_flows(t, mint)
        px = price(t.get("blockTime") or t0)
        b = [x for x in trs if x["side"] == "buy"]
        if pf and pf["pool_side"] == "buy":
            b += [x for x in trs if x["side"] is None and x["d_token"] > 0]
        for x in b:
            if x["wallet"] == creator:
                continue
            if len(b) == 1 and pf and (pf["quote_sol"] > 0 or pf["quote_stable"] > 0):
                usd = pf["quote_stable"] if pf["quote_stable"] > 0 else pf["quote_sol"] * px
            else:
                usd = (x["stable"] if x["stable"] > 0 else x["sol"] * px) if x["side"] == "buy" else 0.0
            buyers.add(x["wallet"])
            buys.append(usd)
    return {"calls": cl.calls - calls0, "seconds": round(time.monotonic() - t_start, 2), "first_minute_txs": len(first),
            "buyers": buyers, "buys": buys, "t0": t0}


def main():
    price = L.Price()
    probe = json.loads((C.DER / "n5_probe.json").read_text(encoding="utf-8"))
    cl = R.RPC(rate_per_s=2.5, cap=6000, ledger=C.DER / "rpc_calls_probe.json")
    out = []
    for p in probe["picks"]:
        a = p["token"]
        r = first_minute_asc(cl, a, price)
        row = {"token": a, "known_history_union": p["known_history"], "known_status": p["status"]}
        if "error" in r:
            row.update(r)
        else:
            row.update({k: r[k] for k in ("calls", "seconds", "first_minute_txs", "t0")})
            row["buyers"] = len(r["buyers"])
            rec = L.token_record(a)
            if rec and rec.get("status") == "ok" and rec.get("t0"):
                ref = L.first_minute(a, rec, price)["buyers"]
                inter = len(ref & r["buyers"])
                row.update({"full_read_buyers": len(ref), "shared_with_full_read": inter,
                            "recall_vs_full_read": round(inter / len(ref), 4) if ref else None,
                            "t0_same": rec["t0"] == r["t0"]})
        out.append(row)
        print(json.dumps(row), flush=True)
    cl.save()
    C.save_json("n5b_probe.json", {"rows": out, "probe_ledger_calls": cl.calls})


if __name__ == "__main__":
    main()
