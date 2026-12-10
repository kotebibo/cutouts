"""Funding figures for the result page (research/token-funding.md; web/public/data/token_funding.json). No API or RPC
calls: only the wallet reads already saved by the funding studies (data/raw/rpc/funding/, analysis/n16_funding.py,
n19_funding2.py, n19b_examples.py).

A read token counts as traced when every one of its first-minute buyers (data/derived/launch_buys.parquet, the same
buyers the site shows) has a saved read of its first 25 transactions with no read error. For each traced token:
- the most common funder among its buyers (funder = sender of a wallet's first incoming SOL, as n16_funding) and how
  many buyers got their first SOL from it (ties: the funder with the smallest address);
- the token's creator (launch_tokens.creator, the corrected creator the site shows) and how many buyers were sent SOL by
  it in their first 25 transactions (any SOL), and how many got their first SOL from it.
Tokens with any buyer not traced get no entry: the page shows nothing extra for them.
"""
import collections
import json
import pathlib
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import n16_funding as F16  # noqa: E402
import n19_funding2 as N  # noqa: E402
from n7_facts import fint, fpct  # noqa: E402

SITE = C.ROOT / "web" / "public" / "data" / "token_funding.json"
REPORT = C.ROOT / "research" / "token-funding.md"


def main():
    with C.Step("n20_token_funding"):
        lt = pd.read_parquet(C.DER / "launch_tokens.parquet")
        lb = pd.read_parquet(C.DER / "launch_buys.parquet")
        names = dict(zip(*pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "name"]).T.values))
        buyers = lb.groupby("token")["wallet"].apply(lambda s: sorted(set(s))).to_dict()
        out, partial = {}, 0
        for row in lt.itertuples():
            ws = buyers.get(row.token) or []
            if not ws:
                continue
            reads = {w: F16.jload(F16.RAW / f"{w}.json") for w in ws}
            if any(d is None or "error" in d for d in reads.values()):
                if any(d is not None for d in reads.values()):
                    partial += 1
                continue
            ff = collections.Counter(N.funder_of(reads[w]) for w in ws if N.funder_of(reads[w]))
            top = sorted(ff.items(), key=lambda kv: (-kv[1], kv[0]))[0] if ff else (None, 0)
            cr = row.creator if isinstance(row.creator, str) and row.creator else None
            out[row.token] = {"core_id": int(row.core_id), "buyers": len(ws), "with_funder": sum(ff.values()),
                              "distinct_funders": len(ff), "top_funder": top[0], "top_funder_buyers": top[1],
                              "creator": cr,
                              "creator_any": sum(1 for w in ws if cr and cr in N.senders_of(reads[w])),
                              "creator_first": sum(1 for w in ws if cr and N.funder_of(reads[w]) == cr)}
        doc = {"source": "analysis/n20_token_funding.py from saved wallet reads; report research/token-funding.md",
               "first_transactions": F16.FIRST_TXS, "tokens": dict(sorted(out.items()))}
        SITE.write_text(json.dumps(doc, separators=(",", ":")) + "\n", encoding="utf-8")
        C.save_json("token_funding.json", doc)

        L = ["# First-minute buyers traced to their funders, per token (10 Dec 2026)", "",
             "Script: analysis/n20_token_funding.py (no API or RPC calls; saved wallet reads of the funding studies,",
             "research/reframe.md section 5 and research/funding2.md). Output: web/public/data/token_funding.json, shown on the",
             "result page as a fourth number. Numbers only.", "",
             f"Traced = every first-minute buyer has a saved read of its first {F16.FIRST_TXS} transactions. Read tokens with "
             f"first-minute buyers: {fint(sum(1 for t in lt['token'] if buyers.get(t)))}; traced: {fint(len(out))}; "
             f"partly traced (left out): {fint(partial)}.", "",
             "| token | group | first-minute buyers | first SOL from the most common funder | most common funder | distinct "
             "funders | sent SOL by the token's creator | first SOL from the creator |",
             "|---|---|---|---|---|---|---|---|"]
        for t, v in sorted(out.items(), key=lambda kv: (kv[1]["core_id"], -kv[1]["buyers"], kv[0])):
            b = v["buyers"]
            L.append(f"| {names.get(t) or ''} ({N.short(t)}) | {v['core_id']} | {fint(b)} | {fint(v['top_funder_buyers'])} "
                     f"({fpct(v['top_funder_buyers'] / b)}) | {N.short(v['top_funder']) if v['top_funder'] else 'none'} | "
                     f"{fint(v['distinct_funders'])} | {fint(v['creator_any'])} | {fint(v['creator_first'])} |")
        by_core = collections.Counter(v["core_id"] for v in out.values())
        L += ["", "Traced tokens per group: " + ", ".join(f"group {c}: {n}" for c, n in sorted(by_core.items())) + ".", ""]
        REPORT.write_text("\n".join(L) + "\n", encoding="utf-8")
        print(f"traced {len(out)}, partly traced {partial}; by group {dict(sorted(by_core.items()))}")


if __name__ == "__main__":
    main()
