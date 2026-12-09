"""Home example candidates for the funding follow-up (research/funding2.md, proposal only; the site is not changed).
For a few saved first-minute reads of groups 17 and 22: the site's own first-minute summary (lookup.summarize over the
saved read) and the first funder of every first-minute buyer (n16_funding.early: first SOL in the first 25 transactions).
Writes data/derived/funding2_examples.json. RPC ledger data/derived/rpc_calls_funding2.json (cap 40,000)."""
import collections
import json
import pathlib
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import rpc as R  # noqa: E402
import lookup as LK  # noqa: E402
import n19_funding2 as N  # noqa: E402

TOKENS = {"61bf6EKDCEZ7ZStTpPo5vaB49qcUPmGJSXHnWX538zUt": 17, "7EmR1tB3me6XigxgS6e2fBurbEahnvnvjYnVotAcUuDV": 17,
          "MZGMQoqgkYDWUTdkj8DtDPMsXv8vpVQJ8ZcYqXN3tzk": 22}


def main():
    with C.Step("n19b_examples"):
        cl = R.RPC(rate_per_s=3.0, cap=40_000, ledger=C.DER / "rpc_calls_funding2.json", min_rate=1.5, max_rate=4.0)
        nm = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "name"]).set_index("token_address")["name"]
        f2 = json.loads((C.DER / "funding2.json").read_text(encoding="utf-8"))
        creators = {r["creator"] for g in f2["step3"].values() for r in g["creators_that_sent_sol_to_traced_regulars"]}
        pools = LK.Pools()
        out = []
        for t, c in TOKENS.items():
            row, buys = LK.saved_launch(t)
            s = LK.summarize(buys, row.get("creator"), row.get("t0"), "saved_chain_read", pools, own_core=c, token=t)
            bw = sorted({b["wallet"] for b in buys})
            reads = N.trace(cl, bw)
            ff = collections.Counter(N.funder_of(reads[w]) for w in bw if N.funder_of(reads[w]))
            top = ff.most_common(1)[0] if ff else (None, 0)
            out.append({"token": t, "group": c, "name": nm.get(t), "t0": s["t0"], "buyers": s["buyers"], "buys": s["buys"],
                        "regulars": s["pool_wallets"], "share_buys_under_1usd": s["share_buys_under_1usd"],
                        "median_buy_usd": s["median_buy_usd"], "buyers_with_funder": sum(ff.values()),
                        "distinct_first_funders": len(ff), "top_funder": top[0], "top_funder_buyers": top[1],
                        "top3_funder_buyers": sum(n for _, n in ff.most_common(3)),
                        "creator": row.get("creator"),
                        "buyers_any_sol_from_creator": sum(1 for w in bw if row.get("creator") in N.senders_of(reads[w])),
                        "buyers_any_sol_from_a_group_creator_listed_in_step3": sum(1 for w in bw if N.senders_of(reads[w]) & creators),
                        "read_errors": sum(1 for w in bw if "error" in reads[w])})
            print({k: (N.short(v) if k in ("token", "top_funder", "creator") and v else v) for k, v in out[-1].items() if k != "name"}, flush=True)
        cl.save()
        C.save_json("funding2_examples.json", {"candidates": out, "rpc_calls_ledger": cl.calls})


if __name__ == "__main__":
    main()
