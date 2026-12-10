"""Who funded them (research/bubbles.md): trace the first-SOL funder of every first-minute buyer of 100 tokens with a
saved first minute. Writes data/derived/bubbles_trace.json. RPC ledger data/derived/rpc_calls_bubbles.json, cap 30,000.
Wallet reads are shared with the funding studies (data/raw/rpc/funding/, n16_funding.early: first 25 transactions,
ascending, one call per wallet), so wallets already read cost nothing.

Selection (fixed before any trace, seed 21; tokens with 2 or more first-minute buyers in data/derived/launch_buys.parquet):
- group 17: every token (30; the brief asked for 40, and group 17 has 30 tokens with a saved first minute);
- group 16: 30 (every token);
- group 22: 30 (the brief's 20 plus the 10 group 17 could not supply; every token);
- groups with spread funding (3, 5, 9, 15, 39, 56 in research/funding2.md): 10 = Goku plus 9 at random.
Port, Rob (group 17) and MarsCoin (group 22) are in by the rules above.

Per token: every first-minute buyer (wallet, total first-minute buy in USD, buys, regular = a regular of any confirmed
group, wallet_pools.parquet), its funder (n16 rule), whether the buyer received SOL from the token's creator in its first
25 transactions, and whether its funder did (the funder's own first 25 transactions, read the same way). The creator is
launch_tokens.creator (the corrected creator the site shows).
"""
import concurrent.futures as cf
import json
import pathlib
import random
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import rpc as R  # noqa: E402
import n16_funding as F16  # noqa: E402
import n19_funding2 as N  # noqa: E402

GOKU = "EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N"
MUST = {"61bf6EKDCEZ7ZStTpPo5vaB49qcUPmGJSXHnWX538zUt": "Port", "7EmR1tB3me6XigxgS6e2fBurbEahnvnvjYnVotAcUuDV": "Rob",
        "MZGMQoqgkYDWUTdkj8DtDPMsXv8vpVQJ8ZcYqXN3tzk": "MarsCoin", GOKU: "Goku"}
SPREAD = (3, 5, 9, 15, 39, 56)
PLAN = [(17, 30), (16, 30), (22, 30)]
SPREAD_N = 10


def pick(lt):
    rng = random.Random(21)
    chosen = []
    for c, n in PLAN:
        toks = sorted(lt.loc[lt["core_id"] == c, "token"])
        chosen += [(t, c) for t in (toks if len(toks) <= n else rng.sample(toks, n))]
    sp = sorted(lt.loc[lt["core_id"].isin(SPREAD) & (lt["token"] != GOKU), "token"])
    chosen.append((GOKU, 3))
    core_of = dict(zip(lt["token"], lt["core_id"]))
    chosen += [(t, int(core_of[t])) for t in rng.sample(sp, SPREAD_N - 1)]
    return chosen


def main():
    with C.Step("n21_bubbles_trace"):
        cl = R.RPC(rate_per_s=3.0, cap=30_000, ledger=C.DER / "rpc_calls_bubbles.json", min_rate=1.5, max_rate=4.0)
        lt = pd.read_parquet(C.DER / "launch_tokens.parquet")
        lb = pd.read_parquet(C.DER / "launch_buys.parquet")
        nb = lb.groupby("token")["wallet"].nunique()
        lt = lt[lt["token"].map(nb).fillna(0) >= 2].copy()
        regs = set(pd.read_parquet(C.DER / "wallet_pools.parquet")["wallet"])
        chosen = pick(lt)
        assert len(chosen) == 100 and all(t in {x for x, _ in chosen} for t in MUST), "selection"
        creator = dict(zip(lt["token"], lt["creator"]))
        buys = lb[lb["token"].isin({t for t, _ in chosen})]
        wallets = sorted(set(buys["wallet"]))
        cached = sum(1 for w in wallets if (F16.RAW / f"{w}.json").exists())
        print(f"tokens {len(chosen)}, buyers {len(wallets)} distinct, already read {cached}", flush=True)
        with cf.ThreadPoolExecutor(5) as ex:
            reads = dict(zip(wallets, ex.map(lambda w: F16.early(cl, w), wallets)))
        cl.save()
        print(f"buyers read, ledger {cl.calls}", flush=True)
        funders = sorted({N.funder_of(d) for d in reads.values() if N.funder_of(d)})
        print(f"funders {len(funders)} distinct, already read {sum(1 for f in funders if (F16.RAW / f'{f}.json').exists())}", flush=True)
        with cf.ThreadPoolExecutor(5) as ex:
            freads = dict(zip(funders, ex.map(lambda f: F16.early(cl, f), funders)))
        cl.save()
        print(f"funders read, ledger {cl.calls}", flush=True)
        out = []
        for t, c in chosen:
            g = buys[buys["token"] == t]
            cr = creator.get(t) if isinstance(creator.get(t), str) else None
            rows = []
            for w, gw in g.groupby("wallet"):
                d = reads[w]
                f = N.funder_of(d)
                usd = gw["usd"].dropna()
                rows.append({"wallet": w, "usd": round(float(usd.sum()), 6) if len(usd) else None, "buys": int(len(gw)),
                             "regular": w in regs, "funder": f, "read_error": "error" in d,
                             "buyer_sol_from_creator": bool(cr and cr in N.senders_of(d)),
                             "funder_sol_from_creator": bool(cr and f and f in freads and cr in N.senders_of(freads[f]))})
            out.append({"token": t, "core_id": c, "creator": cr, "buyers": len(rows),
                        "traced": sum(1 for r in rows if not r["read_error"]),
                        "with_funder": sum(1 for r in rows if r["funder"]), "rows": rows})
        cl.save()
        doc = {"rule": {"selection": "17: 30, 16: 30, 22: 30, spread groups: Goku + 9 at random (seed 21); tokens with 2+ "
                                     "first-minute buyers", "first_transactions": F16.FIRST_TXS},
               "tokens": out, "funder_read_errors": sum(1 for d in freads.values() if "error" in d),
               "rpc_calls_ledger": cl.calls}
        C.save_json("bubbles_trace.json", doc)
        print("done, ledger", cl.calls, "; buyers traced", sum(x["traced"] for x in out), "of", sum(x["buyers"] for x in out))


if __name__ == "__main__":
    main()
