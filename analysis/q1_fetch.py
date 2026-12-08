"""Proof round, task 1 fetch: who bought at launch, who traded on 2026-11-25 (Solana RPC; 2 CoinGecko calls).

Detached and resumable; progress in data/derived/proof1_fetch.log. RPC client: analysis/rpc.py (cap 150,000 calls,
stops when rate-limited repeatedly). URL never printed or written.

Sample (seed 42; cores.parquet after the core 2 merge; cores with 20+ tokens):
  old  : the 12 largest cores with median age over 80 days, 10 tokens each
  mid  : cores with median age 25-35 days, core 1 excluded, 60 tokens spread evenly (water-filling as in f4_launch)
  core1: 60 tokens of core 1, simple random
Candidates are tried in a seeded random order; a token whose history has more than 2,000 transactions is skipped and
the next candidate of the same core is tried, until the core's quota is met or candidates run out.

History of a token = signatures of the mint address, the listing pool and the migrated pool (when the launch
completed and it differs), de-duplicated. The mint is read because pump.fun launches happen on the bonding curve,
which is not among the saved pools (it is in every bonding-curve trade as an account).
  creation t0  = earliest blockTime in that history; creator = fee payer of the earliest successful transaction
  first 60 s   = successful transactions with blockTime <= t0 + 60
  2026-11-25   = successful transactions with blockTime on that UTC day
  creator sell = the creator's signatures since t0 (up to 5 pages of 1,000) intersected with the token history,
                 read oldest first until a sell by the creator (q1_parse); if the creator's list is longer than 5 pages,
                 up to 100 more transactions of the token history are read oldest first.
Funding: per core with sampled tokens, 5 first-60-second buyers (creator excluded), seeded random order; a wallet
whose history has more than 10,000 signatures is replaced by the next one (up to 40 tries; 15 in the first pass). The first incoming SOL
is read from the wallet's 3 oldest transactions; each funder's history size is checked with one page (1,000).
Raw: data/raw/rpc/{sigs,tx,token,wallet}/, data/raw/proof_cg/. Ledgers: data/derived/rpc_calls.json,
data/derived/api_calls_proof.json.
"""
import concurrent.futures as cf
import datetime as dt
import json
import os
import pathlib
import random
import sys
import time

import pandas as pd
import requests

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import rpc as R  # noqa: E402
import q1_parse as P  # noqa: E402
from f2_liquidity import main_pools  # noqa: E402
from f4_launch import waterfill  # noqa: E402

RAW = C.RAW / "rpc"
for d in ("sigs", "tx", "token", "wallet"):
    (RAW / d).mkdir(parents=True, exist_ok=True)
CG_RAW = C.RAW / "proof_cg"
CG_RAW.mkdir(parents=True, exist_ok=True)
LOG = C.DER / "proof1_fetch.log"
CG_LEDGER = C.DER / "api_calls_proof.json"
MAXTX = 2000
D25 = int(dt.datetime(2026, 11, 25, tzinfo=dt.timezone.utc).timestamp())
WORKERS = 4
RATE = 4.0
FUND_TRIES = 40   # raised from 15 after the first funding pass: in cores 3, 8 and 11, 14 of the first 15 buyers had over 10,000 signatures


def log(msg):
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(f"{dt.datetime.now(dt.timezone.utc):%Y-%m-%d %H:%M:%S} UTC  {msg}\n")


def jload(p):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def jsave(p, obj):
    tmp = p.with_suffix(p.suffix + f".{os.getpid()}.tmp")
    tmp.write_text(json.dumps(obj), encoding="utf-8")
    os.replace(tmp, p)


def sig_list(cl, addr, cache_key, max_total=MAXTX, max_pages=3, until=None):
    p = RAW / "sigs" / f"{cache_key}.json"
    d = jload(p)
    if d is not None:
        return d
    out, before, complete, over, pages = [], None, False, False, 0
    while True:
        prm = {"limit": 1000}
        if before:
            prm["before"] = before
        if until:
            prm["until"] = until
        res = cl.call("getSignaturesForAddress", [addr, prm])
        if isinstance(res, R.Err) or res is None:
            return {"error": repr(res)}
        out.extend({"s": x["signature"], "t": x.get("blockTime"), "e": x.get("err") is not None} for x in res)
        pages += 1
        if len(res) < 1000:
            complete = True
            break
        if len(out) > max_total:
            over = True
            break
        if pages >= max_pages:
            break
        before = res[-1]["signature"]
    d = {"addr": addr, "sigs": out, "complete": complete, "over": over, "pages": pages}
    jsave(p, d)
    return d


def get_tx(cl, sig):
    p = RAW / "tx" / f"{sig}.json"
    d = jload(p)
    if d is not None:
        return d.get("tx")
    res = cl.call("getTransaction", [sig, {"encoding": "jsonParsed", "maxSupportedTransactionVersion": 1, "commitment": "confirmed"}])
    if isinstance(res, R.Err):
        return None
    jsave(p, {"tx": res})
    return res


def process_token(cl, a, pools):
    p = RAW / "token" / f"{a}.json"
    rec = jload(p)
    if rec is not None and rec.get("status") in ("ok", "skipped_over_2000"):
        return rec
    lists = {}
    for addr in [a] + pools:
        d = sig_list(cl, addr, addr)
        if "error" in d:
            return {"token": a, "status": "error", "error": d["error"]}
        lists[addr] = d
    counts = {k: len(v["sigs"]) for k, v in lists.items()}
    union = {}
    for v in lists.values():
        for x in v["sigs"]:
            union[x["s"]] = x
    if any(v["over"] for v in lists.values()) or len(union) > MAXTX:
        rec = {"token": a, "status": "skipped_over_2000", "counts": counts, "union": len(union)}
        jsave(p, rec)
        return rec
    allx = sorted((x for x in union.values() if x["t"]), key=lambda x: (x["t"], x["s"]))
    ok = [x for x in allx if not x["e"]]
    if not ok:
        rec = {"token": a, "status": "ok", "counts": counts, "union": len(union), "t0": None, "creator": None, "note": "no successful tx"}
        jsave(p, rec)
        return rec
    t0 = allx[0]["t"]
    first60 = [x["s"] for x in ok if x["t"] <= t0 + 60]
    nov25 = [x["s"] for x in ok if D25 <= x["t"] < D25 + 86400]
    for s in first60 + nov25:
        get_tx(cl, s)
    creator = P.fee_payer(get_tx(cl, ok[0]["s"]))
    # creator's first sell
    sell, path, read = None, None, 0
    okset = {x["s"]: x["t"] for x in ok}
    if creator:
        cs = sig_list(cl, creator, f"creator_{a}", max_total=5000, max_pages=5, until=allx[0]["s"])
        if "error" not in cs:
            inter = sorted((x for x in cs["sigs"] if x["s"] in okset and not x["e"]), key=lambda x: (x["t"], x["s"]))
            path = "creator_history" if cs["complete"] else "creator_history_capped"
            for x in [ok[0]] + inter[:40]:
                read += 1
                for tr in P.trades(get_tx(cl, x["s"]), a):
                    if tr["wallet"] == creator and tr["side"] == "sell":
                        sell = {"sig": x["s"], "t": x["t"], "delay_s": x["t"] - t0, "sol": tr["sol"], "stable": tr["stable"]}
                        break
                if sell:
                    break
            if not sell and not cs["complete"]:
                path = "creator_history_capped+scan"
                for x in ok[:100]:
                    read += 1
                    for tr in P.trades(get_tx(cl, x["s"]), a):
                        if tr["wallet"] == creator and tr["side"] == "sell":
                            sell = {"sig": x["s"], "t": x["t"], "delay_s": x["t"] - t0, "sol": tr["sol"], "stable": tr["stable"]}
                            break
                    if sell:
                        break
    rec = {"token": a, "status": "ok", "counts": counts, "union": len(union), "n_ok": len(ok), "t0": t0,
           "first_sig": allx[0]["s"], "creator": creator, "first60": first60, "nov25": nov25,
           "creator_sell": sell, "creator_sell_path": path, "creator_txs_read": read}
    jsave(p, rec)
    return rec


def sol_prices():
    """Hourly SOL/USD from CoinGecko (2 calls, ranges under 90 days each)."""
    led = jload(CG_LEDGER) or {"cap": 1000, "calls": 0, "statuses": {}}
    rows = []
    for i, (a, b) in enumerate([("2026-08-25", "2026-10-20"), ("2026-10-20", "2026-12-06")]):
        p = CG_RAW / f"sol_usd_{i}.json"
        d = jload(p)
        if d is None:
            if led["calls"] >= led["cap"]:
                raise R.Stop("CoinGecko cap")
            fr = int(dt.datetime.fromisoformat(a).replace(tzinfo=dt.timezone.utc).timestamp())
            to = int(dt.datetime.fromisoformat(b).replace(tzinfo=dt.timezone.utc).timestamp())
            r = requests.get("https://pro-api.coingecko.com/api/v3/coins/solana/market_chart/range",
                             params={"vs_currency": "usd", "from": fr, "to": to}, headers={"x-cg-pro-api-key": C.api_key()}, timeout=60)
            led["calls"] += 1
            led["statuses"][str(r.status_code)] = led["statuses"].get(str(r.status_code), 0) + 1
            jsave(CG_LEDGER, led)
            d = {"status": r.status_code, "body": r.json() if r.status_code == 200 else None}
            jsave(p, d)
        rows.extend((d.get("body") or {}).get("prices") or [])
    return len(rows)


def build_sample():
    rng = random.Random(42)
    tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "stable_core_id"])
    cores = pd.read_parquet(C.DER / "cores.parquet", columns=["core_id", "tokens", "median_age_days"])
    big = cores[cores["tokens"] >= 20]
    old_c = big[big["median_age_days"] > 80].sort_values(["tokens", "core_id"], ascending=[False, True])["core_id"].head(12).tolist()
    mid_c = big[big["median_age_days"].between(25, 35) & (big["core_id"] != 1)]["core_id"].tolist()
    members = {int(c): tok.loc[tok["stable_core_id"] == c, "token_address"].tolist() for c in old_c + mid_c + [1]}
    for c in members:
        rng.shuffle(members[c])
    quotas = {("old", int(c)): 10 for c in old_c}
    for c, lst in waterfill({int(c): members[int(c)] for c in mid_c}, 60, random.Random(42)).items():
        quotas[("mid", int(c))] = len(lst)
    quotas[("core1", 1)] = 60
    return quotas, members


def run():
    t_start = time.time()
    cl = R.RPC(rate_per_s=RATE)
    log(f"start; RPC calls so far {cl.calls:,}; SOL price points {sol_prices()}")
    quotas, members = build_sample()
    mp = main_pools().set_index("token_address")["main_pool"]
    tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address", "pool_address"]).set_index("address")["pool_address"]
    pools = lambda a: [tb[a]] + ([mp[a]] if isinstance(mp.get(a), str) and mp[a] != tb[a] else [])  # noqa: E731
    state = {}
    done_tokens = 0
    with cf.ThreadPoolExecutor(WORKERS) as ex:
        for (grp, c), q in quotas.items():
            cand, pos, acc, skipped, errors = members[c], 0, [], [], []
            while len(acc) < q and pos < len(cand):
                batch = cand[pos:pos + max(q - len(acc), 1)]
                pos += len(batch)
                for rec in ex.map(lambda a: process_token(cl, a, pools(a)), batch):
                    done_tokens += 1
                    if rec["status"] == "ok" and len(acc) < q:
                        acc.append(rec["token"])
                    elif rec["status"] == "skipped_over_2000":
                        skipped.append(rec["token"])
                    elif rec["status"] == "error":
                        errors.append(rec["token"])
            state[f"{grp}:{c}"] = {"group": grp, "core": c, "quota": q, "picked": acc, "skipped_over_2000": skipped,
                                   "errors": errors, "candidates_tried": pos, "candidates": len(cand)}
            jsave(C.DER / "proof1_sample.json", state)
            cl.save()
            log(f"{grp} core {c}: picked {len(acc)}/{q}, skipped {len(skipped)}, errors {len(errors)}; RPC calls {cl.calls:,}; "
                f"{(time.time() - t_start) / 60:.1f} min")
    # funding
    fund = {}
    for key, st in state.items():
        buyers = []
        for a in st["picked"]:
            rec = jload(RAW / "token" / f"{a}.json")
            for s in rec.get("first60") or []:
                for tr in P.trades(get_tx(cl, s), a):
                    if tr["side"] == "buy" and tr["wallet"] != rec["creator"] and tr["wallet"] not in buyers:
                        buyers.append(tr["wallet"])
        random.Random(42).shuffle(buyers)
        got, tried, over = [], 0, 0
        for w in buyers:
            if len(got) >= 5 or tried >= FUND_TRIES:
                break
            tried += 1
            p = RAW / "wallet" / f"{w}.json"
            r = jload(p)
            if r is None:
                sl = sig_list(cl, w, f"wallet_{w}", max_total=10_000, max_pages=10)
                if "error" in sl:
                    continue
                if not sl["complete"]:
                    r = {"wallet": w, "status": "history_over_10000"}
                else:
                    oldest = sorted((x for x in sl["sigs"] if x["t"]), key=lambda x: (x["t"], x["s"]))[:3]
                    src, amt, when = None, 0.0, None
                    for x in oldest:
                        src, amt = P.first_incoming_sol(get_tx(cl, x["s"]), w)
                        if src:
                            when = x["t"]
                            break
                    r = {"wallet": w, "status": "ok", "history": len(sl["sigs"]), "funder": src, "first_sol": amt, "funded_at": when}
                    if src:
                        fl = sig_list(cl, src, f"funder_{src}", max_total=1000, max_pages=1)
                        r["funder_history_page1"] = len(fl.get("sigs") or [])
                        r["funder_history_complete"] = fl.get("complete")
                jsave(p, r)
            if r["status"] == "ok":
                got.append(w)
            else:
                over += 1
        fund[key] = {"buyers": len(buyers), "picked": got, "tried": tried, "history_over_10000": over}
        jsave(C.DER / "proof1_funding.json", fund)
    cl.save()
    log(f"finished; RPC calls {cl.calls:,}; statuses {dict(cl.statuses)}; rate-limited {cl.rate_limited}; "
        f"{(time.time() - t_start) / 60:.1f} min")


if __name__ == "__main__":
    try:
        run()
    except R.Stop as e:
        log(f"STOPPED: {e}")
    except Exception as e:  # noqa: BLE001  (message could hold a URL only from requests; rpc.py never raises those)
        log(f"FAILED: {type(e).__name__}: {str(e)[:300]}")
        raise
