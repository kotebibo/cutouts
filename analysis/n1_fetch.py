"""Night task 1: launch transactions for the 20 largest cores other than core 1 (30 tokens each) and 60 more tokens of
core 1 (120 in all), reusing every token already read in the proof round (research/mapproof.md, task 1).

Per core, candidates are walked in this order: tokens tried in the proof round (picked first, then the others, in their
earlier order), then the core's untried tokens in a seeded random order (random.Random(7000 + core_id)). A token whose
history (mint + listing pool + migrated pool) has more than 2,000 transactions is skipped and counted; the walk goes on
until the core has its quota or runs out of tokens. Reading rules are those of q1_fetch.process_token (first 60 seconds,
creator = fee payer of the earliest successful transaction, creator's first sell), except that 2026-11-25 transactions
are not read (this task does not use them; nov25_read = false in the token record).

RPC: analysis/rpc.py with an adaptive rate (start 5/s, between 3/s and 6/s; the night rule allows 8/s, 6/s drew 429s in
the proof round), 6 workers, ledger data/derived/rpc_calls.json, stop at 440,000 calls in that ledger (night budget
500,000 in all; the rest is kept for the lookup probe). Resumable: token records and signature lists are cached in
data/raw/rpc/; state in data/derived/night1_sample.json; progress in data/derived/night1_fetch.log.
"""
import concurrent.futures as cf
import datetime as dt
import json
import pathlib
import random
import sys
import time

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import rpc as R  # noqa: E402
import q1_parse as P  # noqa: E402
import q1_fetch as Q  # noqa: E402  (sig_list, get_tx, jload, jsave, RAW, MAXTX)
from f2_liquidity import main_pools  # noqa: E402

LOG = C.DER / "night1_fetch.log"
STATE = C.DER / "night1_sample.json"
TOP_N, QUOTA, CORE1_TOTAL = 20, 30, 120
WORKERS = 6
CAP = 440_000


def log(msg):
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(f"{dt.datetime.now(dt.timezone.utc):%Y-%m-%d %H:%M:%S} UTC  {msg}\n")


DEFER_CREATOR_SELL = True   # from 02:20: the creator's first sell is found by n13_creator_fix.py (corrected creator)


def prefetch(cl, mint, first60, t0):
    """Fetch the first-minute transactions in batches of up to 100 with the ascending-order method on the mint, saving
    exactly those in first60 (same jsonParsed transactions as getTransaction). Signatures not returned (transactions that
    do not reference the mint) are left for getTransaction. Added at 02:20 to cut calls; the transaction set is unchanged."""
    need = {s for s in first60 if not (Q.RAW / "tx" / f"{s}.json").exists()}
    if len(need) < 4:
        return
    token = None
    for _ in range(25):
        o = {"transactionDetails": "full", "sortOrder": "asc", "limit": 100, "encoding": "jsonParsed",
             "maxSupportedTransactionVersion": 1, "filters": {"blockTime": {"gte": t0, "lte": t0 + 60}, "status": "succeeded"}}
        if token:
            o["paginationToken"] = token
        res = cl.call("getTransactionsForAddress", [mint, o])
        if isinstance(res, R.Err) or not isinstance(res, dict):
            return
        data = res.get("data") or []
        for t in data:
            sig = (((t.get("transaction") or {}).get("signatures")) or [None])[0]
            if sig in need:
                Q.jsave(Q.RAW / "tx" / f"{sig}.json", {"tx": t})
                need.discard(sig)
        token = res.get("paginationToken")
        if not token or not data or not need:
            return


def process_token(cl, a, pools):
    """q1_fetch.process_token without reading 2026-11-25 transactions."""
    p = Q.RAW / "token" / f"{a}.json"
    rec = Q.jload(p)
    if rec is not None and rec.get("status") in ("ok", "skipped_over_2000"):
        return rec
    lists = {}
    for addr in [a] + pools:
        d = Q.sig_list(cl, addr, addr)
        if "error" in d:
            return {"token": a, "status": "error", "error": d["error"]}
        lists[addr] = d
    counts = {k: len(v["sigs"]) for k, v in lists.items()}
    union = {}
    for v in lists.values():
        for x in v["sigs"]:
            union[x["s"]] = x
    if any(v["over"] for v in lists.values()) or len(union) > Q.MAXTX:
        rec = {"token": a, "status": "skipped_over_2000", "counts": counts, "union": len(union)}
        Q.jsave(p, rec)
        return rec
    allx = sorted((x for x in union.values() if x["t"]), key=lambda x: (x["t"], x["s"]))
    ok = [x for x in allx if not x["e"]]
    if not ok:
        rec = {"token": a, "status": "ok", "counts": counts, "union": len(union), "t0": None, "creator": None,
               "note": "no successful tx", "nov25_read": False}
        Q.jsave(p, rec)
        return rec
    t0 = allx[0]["t"]
    first60 = [x["s"] for x in ok if x["t"] <= t0 + 60]
    nov25 = [x["s"] for x in ok if Q.D25 <= x["t"] < Q.D25 + 86400]
    prefetch(cl, a, first60, t0)
    for s in first60:
        Q.get_tx(cl, s)
    creator = P.fee_payer(Q.get_tx(cl, ok[0]["s"]))
    sell, path, read = None, None, 0
    okset = {x["s"]: x["t"] for x in ok}
    if creator and not DEFER_CREATOR_SELL:
        cs = Q.sig_list(cl, creator, f"creator_{a}", max_total=5000, max_pages=5, until=allx[0]["s"])
        if "error" not in cs:
            inter = sorted((x for x in cs["sigs"] if x["s"] in okset and not x["e"]), key=lambda x: (x["t"], x["s"]))
            path = "creator_history" if cs["complete"] else "creator_history_capped"
            for x in [ok[0]] + inter[:40]:
                read += 1
                for tr in P.trades(Q.get_tx(cl, x["s"]), a):
                    if tr["wallet"] == creator and tr["side"] == "sell":
                        sell = {"sig": x["s"], "t": x["t"], "delay_s": x["t"] - t0, "sol": tr["sol"], "stable": tr["stable"]}
                        break
                if sell:
                    break
            if not sell and not cs["complete"]:
                path = "creator_history_capped+scan"
                for x in ok[:100]:
                    read += 1
                    for tr in P.trades(Q.get_tx(cl, x["s"]), a):
                        if tr["wallet"] == creator and tr["side"] == "sell":
                            sell = {"sig": x["s"], "t": x["t"], "delay_s": x["t"] - t0, "sol": tr["sol"], "stable": tr["stable"]}
                            break
                    if sell:
                        break
    if DEFER_CREATOR_SELL:
        path = "deferred_to_creator_fix"
    rec = {"token": a, "status": "ok", "counts": counts, "union": len(union), "n_ok": len(ok), "t0": t0,
           "first_sig": allx[0]["s"], "creator": creator, "first60": first60, "nov25": nov25, "nov25_read": False,
           "creator_sell": sell, "creator_sell_path": path, "creator_txs_read": read}
    Q.jsave(p, rec)
    return rec


def plan():
    tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "stable_core_id"])
    cores = pd.read_parquet(C.DER / "cores.parquet", columns=["core_id", "tokens"])
    top = cores[cores["core_id"] != 1].sort_values(["tokens", "core_id"], ascending=[False, True])["core_id"].head(TOP_N)
    prev = Q.jload(C.DER / "proof1_sample.json") or {}
    out = []
    for c in [int(x) for x in top] + [1]:
        members = tok.loc[tok["stable_core_id"] == c, "token_address"].tolist()
        tried, picked = [], []
        for v in prev.values():
            if int(v["core"]) == c:
                picked += v["picked"]
                tried += v["picked"] + v["skipped_over_2000"] + v["errors"]
        # tokens read in the proof round beyond a quota (batches can overshoot) are reused too
        # only proof-round overshoot (records with 2026-11-25 reads, i.e. without "nov25_read") goes first; tokens read
        # tonight keep their random position, so a restart replays the same walk with the same skip counts
        extra = []
        for a in members:
            if a in set(tried):
                continue
            r = Q.jload(Q.RAW / "token" / f"{a}.json") or {}
            if r.get("status") == "ok" and "nov25_read" not in r:
                extra.append(a)
        rest = sorted(set(members) - set(tried) - set(extra))
        random.Random(7000 + c).shuffle(rest)
        order = list(dict.fromkeys(picked + tried + extra + rest))
        out.append({"core": c, "quota": CORE1_TOTAL if c == 1 else QUOTA, "order": order, "members": len(members),
                    "from_proof_round": len(picked)})
    return out


def run():
    t_start = time.monotonic()
    cl = R.RPC(rate_per_s=5.0, cap=CAP, min_rate=3.0, max_rate=6.0)
    mp = main_pools().set_index("token_address")["main_pool"]
    tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address", "pool_address"]).set_index("address")["pool_address"]
    pools = lambda a: [tb[a]] + ([mp[a]] if isinstance(mp.get(a), str) and mp[a] != tb[a] else [])  # noqa: E731
    cores = plan()
    log(f"start; RPC ledger {cl.calls:,}; cores {[x['core'] for x in cores]}")
    state = Q.jload(STATE) or {}
    with cf.ThreadPoolExecutor(WORKERS) as ex:
        for cp in cores:
            c, q, cand = cp["core"], cp["quota"], cp["order"]
            calls0 = cl.calls
            pos, acc, skipped, errors = 0, [], [], []
            while len(acc) < q and pos < len(cand):
                batch = cand[pos:pos + max(q - len(acc), 1)]
                pos += len(batch)
                for rec in ex.map(lambda a: process_token(cl, a, pools(a)), batch):
                    if rec["status"] == "ok" and len(acc) < q:
                        acc.append(rec["token"])
                    elif rec["status"] == "skipped_over_2000":
                        skipped.append(rec["token"])
                    elif rec["status"] == "error":
                        errors.append(rec["token"])
            state[str(c)] = {"core": c, "quota": q, "picked": acc, "skipped_over_2000": skipped, "errors": errors,
                             "candidates_tried": pos, "members": cp["members"], "from_proof_round": cp["from_proof_round"]}
            Q.jsave(STATE, state)
            cl.save()
            log(f"core {c}: picked {len(acc)}/{q} (proof round {cp['from_proof_round']}), skipped {len(skipped)}, "
                f"errors {len(errors)}, tried {pos}/{cp['members']}; calls this core {cl.calls - calls0:,}; ledger {cl.calls:,}; "
                f"rate now {1 / cl.gap:.2f}/s; {(time.monotonic() - t_start) / 60:.1f} min")
    cl.save()
    log(f"finished; ledger {cl.calls:,}; statuses {dict(cl.statuses)}; rate-limited {cl.rate_limited}; "
        f"{(time.monotonic() - t_start) / 60:.1f} min")


if __name__ == "__main__":
    try:
        run()
    except R.Stop as e:
        log(f"STOPPED: {e}")
    except Exception as e:  # noqa: BLE001
        log(f"FAILED: {type(e).__name__}")
        raise
