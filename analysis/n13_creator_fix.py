"""Creator fix: the saved creator (fee payer of the earliest successful transaction, ties in the same second broken by
signature text) is wrong when several transactions share the launch second. Here the creator is the fee payer of the
transaction that initializes the token's mint (initializeMint/initializeMint2 for that mint, outer or inner
instruction), found in the saved first-minute transactions; the saved creator is kept when no such transaction is there.

The creator's first sell is then searched for the corrected creator: first in the saved first-minute transactions;
otherwise in the creator's own history after launch with one ascending-order call (getTransactionsForAddress,
transactionDetails "signatures", sortOrder "asc", filters blockTime >= t0, limit 1000), intersected with the token's
saved history, reading those transactions in order until a sell (at most 40). Tokens whose saved creator was already
right keep their saved result; tokens read after 02:20 (creator_sell_path "deferred_to_creator_fix") are
always searched here.
RPC ledger data/derived/rpc_calls_creator.json (cap 6,000; 40,000 from 15 Dec for the n22 reads), 5 calls/s (2 while the night read ran). Cached per token in data/raw/rpc/creator_fix/.
Writes data/derived/creator_fix.json: token -> {creator, saved_creator, changed, sell_delay_s, sell_path}.
"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import rpc as R  # noqa: E402
import q1_parse as P  # noqa: E402
import q1_fetch as Q  # noqa: E402
import launch_parse as L  # noqa: E402

CF = C.RAW / "rpc" / "creator_fix"
CF.mkdir(parents=True, exist_ok=True)


def init_payer(a, rec):
    for s in rec.get("first60") or []:
        t = L.tx(s)
        if not t:
            continue
        ixs = list(((t.get("transaction") or {}).get("message") or {}).get("instructions") or [])
        for g in (t.get("meta") or {}).get("innerInstructions") or []:
            ixs += g.get("instructions") or []
        for ix in ixs:
            pr = ix.get("parsed")
            if isinstance(pr, dict) and pr.get("type") in ("initializeMint", "initializeMint2") and (pr.get("info") or {}).get("mint") == a:
                return P.fee_payer(t)
    return None


def first_sell(cl, a, rec, creator):
    t0 = rec["t0"]
    for s in rec.get("first60") or []:
        t = L.tx(s)
        for tr in P.trades(t, a):
            if tr["wallet"] == creator and tr["side"] == "sell":
                return (t.get("blockTime") or t0) - t0, "first_minute"
    res = cl.call("getTransactionsForAddress", [creator, {"transactionDetails": "signatures", "sortOrder": "asc", "limit": 1000,
                                                          "filters": {"blockTime": {"gte": t0}, "status": "succeeded"}}])
    if isinstance(res, R.Err) or not isinstance(res, dict):
        return None, "error"
    hist = {x["s"] for x in (Q.jload(Q.RAW / "sigs" / f"{a}.json") or {}).get("sigs") or []}
    for p in (rec.get("counts") or {}):
        if p != a:
            hist |= {x["s"] for x in (Q.jload(Q.RAW / "sigs" / f"{p}.json") or {}).get("sigs") or []}
    mine = [x for x in res.get("data") or [] if x.get("signature") in hist]
    for x in mine[:40]:
        t = Q.get_tx(cl, x["signature"])
        for tr in P.trades(t, a):
            if tr["wallet"] == creator and tr["side"] == "sell":
                return (x.get("blockTime") or t0) - t0, "creator_history_asc"
    return None, "not_found" if len(res.get("data") or []) < 1000 else "not_found_capped"


def main():
    cl = R.RPC(rate_per_s=5.0, cap=40000, ledger=C.DER / "rpc_calls_creator.json")  # 6,000 until 15 Dec; raised for the n22 reads
    out, changed = {}, 0
    for p in sorted((C.RAW / "rpc" / "token").glob("*.json")):
        rec = Q.jload(p)
        if not rec or rec.get("status") != "ok" or not rec.get("t0"):
            continue
        a = rec["token"]
        c = Q.jload(CF / f"{a}.json")
        if c is None:
            true = init_payer(a, rec) or rec.get("creator")
            if true == rec.get("creator") and rec.get("creator_sell_path") != "deferred_to_creator_fix":
                s = rec.get("creator_sell")
                c = {"creator": true, "saved_creator": rec.get("creator"), "changed": False,
                     "sell_delay_s": s["delay_s"] if s else None, "sell_path": rec.get("creator_sell_path")}
            else:
                d, path = first_sell(cl, a, rec, true)
                c = {"creator": true, "saved_creator": rec.get("creator"), "changed": true != rec.get("creator"), "sell_delay_s": d,
                     "sell_path": path}
            Q.jsave(CF / f"{a}.json", c)
        out[a] = c
        changed += c["changed"]
    cl.save()
    C.save_json("creator_fix.json", out)
    print(f"tokens {len(out)}, creator changed {changed}, rpc ledger {cl.calls}")


if __name__ == "__main__":
    main()
