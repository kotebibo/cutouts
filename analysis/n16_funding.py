"""Who funds the pools (reframe item 5). Numbers only, no interpretation. Report section in research/reframe.md.

Samples (seed 16): for each of the nine confirmed cores, 50 of its regulars (pool wallets, data/derived/wallet_pools.parquet)
at random; baseline: 50 random first-minute buyers of core 1's read launches (data/derived/launch_buys.parquet).
Funder: the sender of the wallet's first incoming SOL (q1_parse.first_incoming_sol: a parsed system transfer into the
wallet, else the account with the largest lamport decrease when the wallet's lamports rose), searched in the wallet's
first 25 transactions (getTransactionsForAddress, ascending, full, one call per wallet).
Known exchange or hub wallet: the funder is a hub of the map (data/derived/hubs_v2.npy) or carries a CoinGecko address
label in the saved trader and holder lists (wallets.parquet labels / flagged). Per core: wallets with a funder found,
distinct funders, share of those wallets covered by the three most common funders, funders that are known exchange or
hub wallets; then the same with those wallets left out.
Creator check: creators of the core's tokens = corrected creators of its tokens read from the chain
(data/derived/creator_fix.json) plus developer addresses in saved token info (r3_core_outcomes.dev_of). Checked: a
funder that is such a creator; a sampled wallet whose first 25 transactions include SOL from such a creator; a funder
whose first 25 transactions include SOL from such a creator (funders read with the same call).
RPC ledger data/derived/rpc_calls_funding.json, cap 60,000. Cached per address in data/raw/rpc/funding/.
Writes data/derived/funding.json.
"""
import collections
import concurrent.futures as cf
import json
import pathlib
import random
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import rpc as R  # noqa: E402
import q1_parse as P  # noqa: E402
import r3_core_outcomes as R3  # noqa: E402

RAW = C.RAW / "rpc" / "funding"
RAW.mkdir(parents=True, exist_ok=True)
N, FIRST_TXS = 50, 25


def jload(p):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def early(cl, addr):
    """First FIRST_TXS transactions of addr, oldest first: [(blockTime, tx)]. Cached as SOL-in events only."""
    p = RAW / f"{addr}.json"
    d = jload(p)
    if d is not None:
        return d
    r = cl.call("getTransactionsForAddress", [addr, {"transactionDetails": "full", "sortOrder": "asc", "limit": FIRST_TXS,
                                                     "encoding": "jsonParsed", "maxSupportedTransactionVersion": 1}])
    if isinstance(r, R.Err) or not isinstance(r, dict):
        return {"error": repr(r)[:120]}
    ins = []
    for t in r.get("data") or []:
        if (t.get("meta") or {}).get("err") is not None:
            continue
        src, sol = P.first_incoming_sol(t, addr)
        if src:
            # every SOL sender into addr in this transaction (system transfers), for the creator check
            senders = set()
            ixs = list(t["transaction"]["message"].get("instructions") or [])
            for g in (t.get("meta") or {}).get("innerInstructions") or []:
                ixs += g.get("instructions") or []
            for x in ixs:
                pr = x.get("parsed") if isinstance(x, dict) else None
                if isinstance(pr, dict) and x.get("program") == "system" and pr.get("type") in ("transfer", "transferWithSeed", "createAccount"):
                    info = pr.get("info") or {}
                    if (info.get("destination") or info.get("newAccount")) == addr and info.get("source"):
                        senders.add(info["source"])
            senders.add(src)
            ins.append({"t": t.get("blockTime"), "src": src, "sol": sol, "senders": sorted(senders)})
    d = {"addr": addr, "txs": len(r.get("data") or []), "sol_in": ins}
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(d), encoding="utf-8")
    tmp.replace(p)
    return d


def summarize(rows, known):
    have = [r for r in rows if r.get("funder")]
    def block(rs):
        cnt = collections.Counter(r["funder"] for r in rs)
        top3 = sum(n for _, n in cnt.most_common(3))
        return {"wallets_with_funder": len(rs), "distinct_funders": len(cnt),
                "top3_share": round(top3 / len(rs), 4) if rs else None,
                "top3": [{"funder": f"{a[:4]}...{a[-4:]}", "wallets": n} for a, n in cnt.most_common(3)]}
    allb = block(have)
    kn = sorted({r["funder"] for r in have if r["funder"] in known})
    out = {"sampled": len(rows), "read_errors": sum(1 for r in rows if r.get("error")),
           "no_sol_in_first_txs": sum(1 for r in rows if not r.get("error") and not r.get("funder")),
           "all": allb, "known_exchange_or_hub_funders": len(kn),
           "wallets_funded_by_known": sum(1 for r in have if r["funder"] in known),
           "without_known": block([r for r in have if r["funder"] not in known])}
    return out


def main():
    with C.Step("n16_funding"):
        cl = R.RPC(rate_per_s=3.0, cap=60_000, ledger=C.DER / "rpc_calls_funding.json", min_rate=1.5, max_rate=4.0)
        lc = pd.read_parquet(C.DER / "launch_cores.parquet")
        conf = lc.loc[lc["launch_badge"] == "confirmed", "core_id"].astype(int).tolist()
        pools = pd.read_parquet(C.DER / "wallet_pools.parquet")
        buys = pd.read_parquet(C.DER / "launch_buys.parquet")
        wl = pd.read_parquet(C.DER / "wallets.parquet", columns=["address", "flagged", "labels"])
        hub = np.load(C.DER / "hubs_v2.npy")
        known = set(wl["address"][hub]) | set(wl["address"][wl["flagged"].to_numpy()]) | set(wl["address"][wl["labels"].notna().to_numpy()])
        tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "stable_core_id"])
        cfix = jload(C.DER / "creator_fix.json") or {}
        lt = pd.read_parquet(C.DER / "launch_tokens.parquet")
        rng = random.Random(16)
        samples = {}
        for c in conf:
            ws = sorted(set(pools.loc[pools["core_id"] == c, "wallet"]))
            samples[str(c)] = rng.sample(ws, min(N, len(ws)))
        c1 = sorted(set(buys.loc[buys["core_id"] == 1, "wallet"]))
        samples["core1_baseline"] = rng.sample(c1, min(N, len(c1)))
        out = {"rule": {"sample_per_core": N, "first_transactions_scanned": FIRST_TXS, "seed": 16}, "cores": {}}
        for key, ws in samples.items():
            c = 1 if key == "core1_baseline" else int(key)
            core_tokens = tok.loc[tok["stable_core_id"] == c, "token_address"].tolist()
            creators = {cfix[a]["creator"] for a in lt.loc[lt["core_id"] == c, "token"] if a in cfix and cfix[a].get("creator")}
            devs = set()
            for a in core_tokens:
                ok, d = R3.dev_of(a)
                if d:
                    devs.add(d)
            creators |= devs
            with cf.ThreadPoolExecutor(5) as ex:
                reads = list(ex.map(lambda w: early(cl, w), ws))
            rows = []
            for w, d in zip(ws, reads):
                if "error" in d:
                    rows.append({"wallet": w, "error": d["error"]})
                    continue
                first = d["sol_in"][0] if d["sol_in"] else None
                rows.append({"wallet": w, "funder": first["src"] if first else None, "first_sol": first["sol"] if first else None,
                             "wallet_sol_from_creator": any(s in creators for e in d["sol_in"] for s in e["senders"])})
            funders = sorted({r["funder"] for r in rows if r.get("funder")})
            with cf.ThreadPoolExecutor(5) as ex:
                freads = dict(zip(funders, ex.map(lambda f: early(cl, f), funders)))
            s = summarize(rows, known)
            s["creators_of_core"] = len(creators)
            s["funders_that_are_creators"] = sum(1 for f in funders if f in creators)
            s["wallets_with_sol_from_a_creator_in_first_txs"] = sum(1 for r in rows if r.get("wallet_sol_from_creator"))
            s["funders_with_sol_from_a_creator_in_first_txs"] = sum(
                1 for f, d in freads.items() if "error" not in d and any(x in creators for e in d["sol_in"] for x in e["senders"]))
            s["funders_read_errors"] = sum(1 for d in freads.values() if "error" in d)
            out["cores"][key] = s
            print(key, json.dumps({k: v for k, v in s.items() if k not in ("all", "without_known")}),
                  "| all:", s["all"]["distinct_funders"], s["all"]["top3_share"], "| without known:", s["without_known"]["distinct_funders"],
                  s["without_known"]["top3_share"], flush=True)
        cl.save()
        out["rpc_calls_ledger"] = cl.calls
        C.save_json("funding.json", out)


if __name__ == "__main__":
    main()
