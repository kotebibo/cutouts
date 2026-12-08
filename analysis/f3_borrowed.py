"""Fix round, part C: borrowed names (part 'C', 5 calls at 5/min).

Calls: /coins/markets?vs_currency=usd&order=market_cap_desc&per_page=250&page=1..4 (top 1,000 by market cap) and
/coins/list?include_platform=true (Solana addresses). Raw: data/raw/coins_markets/page_<n>.json,
data/raw/coins_list/include_platform.json.
Normalisation: lower case, letters and digits only (same as the duplicate-name rule).
A sampled token is flagged when its normalised name or symbol equals the normalised name or symbol of one of the
1,000 coins (name to name, symbol to symbol) and its address is not that coin's Solana address.
borrowed_name_match = the matched coin id (a coin matched on both fields first, then the best market-cap rank);
borrowed_name_field = name / symbol / both (fields matched for that coin).
Writes data/derived/borrowed.parquet, data/derived/f3.json.
"""
import collections
import json
import os
import pathlib
import re
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import fixapi as F  # noqa: E402


def norm(x):
    return re.sub(r"[^0-9a-z]", "", (x or "").casefold())


def main():
    with C.Step("f3_borrowed"):
        cl = F.Client("C", cap=20, rate_per_min=5)
        coins = []
        for page in range(1, 5):
            d = F.load_raw("coins_markets", f"page_{page}")
            if not d:
                s, b = cl.get("/coins/markets", {"vs_currency": "usd", "order": "market_cap_desc", "per_page": 250, "page": page})
                d = {"status": s, "body": b}
                if s == 200:
                    F.save_raw("coins_markets", f"page_{page}", d)
            if d.get("status") == 200:
                coins.extend(d["body"])
        lst = F.load_raw("coins_list", "include_platform")
        if not lst:
            s, b = cl.get("/coins/list", {"include_platform": "true"})
            lst = {"status": s, "body": b}
            if s == 200:
                F.save_raw("coins_list", "include_platform", lst)
        cl.save()
        plat = {c["id"]: (c.get("platforms") or {}).get("solana") for c in lst["body"]} if lst.get("status") == 200 else {}
        top = [{"id": c["id"], "symbol": c.get("symbol"), "name": c.get("name"), "rank": c.get("market_cap_rank") or 10**6,
                "sol": plat.get(c["id"]) or None} for c in coins]
        by_name, by_sym = collections.defaultdict(list), collections.defaultdict(list)
        for c in top:
            if norm(c["name"]):
                by_name[norm(c["name"])].append(c)
            if norm(c["symbol"]):
                by_sym[norm(c["symbol"])].append(c)
        tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["address", "name", "symbol"])
        rows = []
        for a, nm, sy in tb.itertuples(index=False):
            hits = {}
            for c in by_name.get(norm(nm), []):
                if c["sol"] != a:
                    hits.setdefault(c["id"], {"c": c, "f": set()})["f"].add("name")
            for c in by_sym.get(norm(sy), []):
                if c["sol"] != a:
                    hits.setdefault(c["id"], {"c": c, "f": set()})["f"].add("symbol")
            if hits:
                best = sorted(hits.values(), key=lambda h: (-len(h["f"]), h["c"]["rank"], h["c"]["id"]))[0]
                fld = "both" if len(best["f"]) == 2 else next(iter(best["f"]))
                rows.append({"token_address": a, "borrowed_name": True, "borrowed_name_match": best["c"]["id"],
                             "borrowed_name_field": fld, "match_rank": int(best["c"]["rank"]),
                             "match_symbol_len": len(norm(best["c"]["symbol"])), "coins_matched": len(hits)})
            else:
                rows.append({"token_address": a, "borrowed_name": False, "borrowed_name_match": None, "borrowed_name_field": None,
                             "match_rank": None, "match_symbol_len": None, "coins_matched": 0})
        df = pd.DataFrame(rows)
        df["match_rank"] = df["match_rank"].astype("Int32")
        df["match_symbol_len"] = df["match_symbol_len"].astype("Int32")
        tmp = C.DER / "borrowed.parquet.tmp"
        df.to_parquet(tmp, index=False)
        os.replace(tmp, C.DER / "borrowed.parquet")
        fl = df[df["borrowed_name"]]
        sym_only = fl[fl["borrowed_name_field"] == "symbol"]
        per_coin = fl["borrowed_name_match"].value_counts()
        out = {"coins_top": len(top), "coins_with_solana_address": sum(1 for c in top if c["sol"]),
               "real_coin_tokens_in_sample": int(sum(1 for c in top if c["sol"] in set(tb["address"]))),
               "flagged": int(len(fl)), "by_field": fl["borrowed_name_field"].value_counts().to_dict(),
               "symbol_only_matches": int(len(sym_only)),
               "symbol_only_symbol_len_le_2": int((sym_only["match_symbol_len"] <= 2).sum()),
               "symbol_only_symbol_len_3": int((sym_only["match_symbol_len"] == 3).sum()),
               "flagged_where_coin_matched_by_100plus_tokens": int(fl["borrowed_name_match"].map(per_coin).ge(100).sum()),
               "top_matched_coins": [(k, int(v)) for k, v in per_coin.head(30).items()],
               "calls": cl.calls}
        C.save_json("f3.json", out)
        print(json.dumps(out, indent=1, default=str)[:3000])


if __name__ == "__main__":
    main()
