"""Launch read for every group not read to the standard of night task 1 (owner, 15 Dec: "go with a").

Night task 1 (n1_fetch.py) read 30 launches for each of the 20 largest groups other than group 1, and 120 for group 1.
Of the other 115 groups, 97 had no token read at all ("not checked") and 18 had 2 to 10 tokens read in the proof round
only. This reads those 115 to the same standard: up to 30 tokens each, with n1_fetch's own reading rules and walk:
tokens tried in the proof round first, then the group's other tokens in a seeded random order
(random.Random(7000 + core_id)); a token whose history (mint + listing pool + migrated pool) has more than 2,000
transactions is skipped and counted; the walk goes on until the group has 30 or runs out of tokens. The creator's
first sell is left to n13_creator_fix.py, as in night task 1 after 02:20.

Order: the 97 unread groups first (most tokens first), then the 18 proof-round groups.
RPC: analysis/rpc.py, adaptive rate (start 5/s, 3 to 6/s), 6 workers, own ledger data/derived/rpc_calls_rest.json,
stop at 60,000 calls in that ledger. Resumable: token records and signature lists are cached in data/raw/rpc/; state in
data/derived/rest1_sample.json (same shape as night1_sample.json); progress in data/derived/rest1_fetch.log.
A file data/derived/rest1.stop stops the run between groups.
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
import q1_fetch as Q  # noqa: E402
import n1_fetch as N1  # noqa: E402
from f2_liquidity import main_pools  # noqa: E402

LOG = C.DER / "rest1_fetch.log"
STATE = C.DER / "rest1_sample.json"
STOP = C.DER / "rest1.stop"
LEDGER = C.DER / "rpc_calls_rest.json"
QUOTA = 30
WORKERS = 6
CAP = 60_000


def log(msg):
    line = f"{dt.datetime.now(dt.timezone.utc):%Y-%m-%d %H:%M:%S} UTC  {msg}"
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(line + "\n")
    print(line, flush=True)


def plan():
    tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "stable_core_id"])
    cores = pd.read_parquet(C.DER / "cores.parquet", columns=["core_id", "tokens"])
    night = {int(k) for k in (Q.jload(C.DER / "night1_sample.json") or {})}
    prev = Q.jload(C.DER / "proof1_sample.json") or {}
    proof = {int(v["core"]) for v in prev.values()}
    todo = cores[~cores["core_id"].isin(night)].sort_values(["tokens", "core_id"], ascending=[False, True])
    unread = [int(c) for c in todo["core_id"] if int(c) not in proof]
    topup = [int(c) for c in todo["core_id"] if int(c) in proof]
    out = []
    for c in unread + topup:
        members = tok.loc[tok["stable_core_id"] == c, "token_address"].tolist()
        tried, picked = [], []
        for v in prev.values():
            if int(v["core"]) == c:
                picked += v["picked"]
                tried += v["picked"] + v["skipped_over_2000"] + v["errors"]
        rest = sorted(set(members) - set(tried))
        random.Random(7000 + c).shuffle(rest)
        order = list(dict.fromkeys(picked + tried + rest))
        out.append({"core": c, "quota": QUOTA, "order": order, "members": len(members), "from_proof_round": len(picked),
                    "kind": "unread" if c not in proof else "proof_topup"})
    return out


def run():
    t_start = time.monotonic()
    cl = R.RPC(rate_per_s=5.0, cap=CAP, ledger=LEDGER, min_rate=3.0, max_rate=6.0)
    mp = main_pools().set_index("token_address")["main_pool"]
    tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address", "pool_address"]).set_index("address")["pool_address"]
    pools = lambda a: [tb[a]] + ([mp[a]] if isinstance(mp.get(a), str) and mp[a] != tb[a] else [])  # noqa: E731
    cores = plan()
    n_unread = sum(1 for x in cores if x["kind"] == "unread")
    log(f"start; ledger {cl.calls:,}; {len(cores)} groups ({n_unread} unread, {len(cores) - n_unread} proof top-up)")
    state = Q.jload(STATE) or {}
    with cf.ThreadPoolExecutor(WORKERS) as ex:
        for i, cp in enumerate(cores, 1):
            if STOP.exists():
                log("stop file found; stopping between groups")
                break
            c, q, cand = cp["core"], cp["quota"], cp["order"]
            done = state.get(str(c))
            if done and done.get("complete"):
                continue
            calls0 = cl.calls
            pos, acc, skipped, errors = 0, [], [], []
            while len(acc) < q and pos < len(cand):
                batch = cand[pos:pos + max(q - len(acc), 1)]
                pos += len(batch)
                for rec in ex.map(lambda a: N1.process_token(cl, a, pools(a)), batch):
                    if rec["status"] == "ok" and len(acc) < q:
                        acc.append(rec["token"])
                    elif rec["status"] == "skipped_over_2000":
                        skipped.append(rec["token"])
                    elif rec["status"] == "error":
                        errors.append(rec["token"])
            state[str(c)] = {"core": c, "quota": q, "picked": acc, "skipped_over_2000": skipped, "errors": errors,
                             "candidates_tried": pos, "members": cp["members"], "from_proof_round": cp["from_proof_round"],
                             "kind": cp["kind"], "complete": True}
            Q.jsave(STATE, state)
            cl.save()
            log(f"[{i}/{len(cores)}] group {c} ({cp['kind']}): picked {len(acc)}/{q}, skipped {len(skipped)}, "
                f"errors {len(errors)}, tried {pos}/{cp['members']}; calls {cl.calls - calls0:,}; ledger {cl.calls:,}; "
                f"rate {1 / cl.gap:.2f}/s; {(time.monotonic() - t_start) / 60:.1f} min")
    cl.save()
    log(f"finished; ledger {cl.calls:,}; statuses {dict(cl.statuses)}; rate-limited {cl.rate_limited}; "
        f"{(time.monotonic() - t_start) / 60:.1f} min")


if __name__ == "__main__":
    if "--plan" in sys.argv:
        ps = plan()
        print(f"{len(ps)} groups: {sum(1 for p in ps if p['kind'] == 'unread')} unread, "
              f"{sum(1 for p in ps if p['kind'] != 'unread')} proof top-up; candidates {sum(len(p['order']) for p in ps):,}; "
              f"up to {sum(min(30, p['members']) for p in ps):,} reads")
        sys.exit(0)
    try:
        run()
    except R.Stop as e:
        log(f"STOPPED: {e}")
