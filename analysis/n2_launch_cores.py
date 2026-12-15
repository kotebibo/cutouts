"""Night task 2 (and framing change part A): launch findings per core, wallet pools, per-buy tables (no API or RPC calls).

Sample per core: the tokens picked in night task 1 (data/derived/night1_sample.json) when that core has been read
tonight, or by n22_launch_rest.py on 15 Dec (data/derived/rest1_sample.json, every other core, same rules), otherwise
the tokens picked in the proof round (data/derived/proof1_sample.json, groups old/mid/core1).
First-minute buys: launch_parse.first_minute (same rules as research/mapproof.md, task 1), with the creator
corrected by analysis/n13_creator_fix.py (fee payer of the mint's initializing transaction) when that has run.

Per core (launch_cores.parquet):
  tokens_read                  tokens read from the chain (2,000 or fewer transactions in mint + pools)
  skipped_over_2000            candidates skipped for more than 2,000 transactions
  median_first_minute_buyers   median over the core's read tokens of distinct first-minute buyers (creator excluded)
  median_buy_usd, median_buy_sol, p25/p75_buy_usd
  share_buys_under_1usd        share of first-minute buys under $1
  share_sub_cent_buys          share of first-minute buys under $0.01
  share_buyers_recurring       first-minute buyers seen on 2+ read tokens of the same core / distinct first-minute buyers
  linking_wallets              kept (not flagged), non-hub wallets on 2+ of the core's tokens in the saved trader/holder
                               lists (all tokens of the core)
  launch_badge                 "confirmed" when share_buyers_recurring >= 0.25 and median_buy_usd < 1;
                               "not confirmed" otherwise; "not checked" when no token was read
  pool_wallets                 confirmed cores only: the wallet pool = the core's linking wallets
  pool_wallets_seen_at_launch  pool wallets seen buying in the first minute of any token read from the chain
  pool_launches_seen           tokens read from the chain (any core) with 5+ of the pool's wallets among first-minute buyers
Other outputs: launch_buyers.parquet (core_id, wallet, tokens), launch_buys.parquet (one row per first-minute buy:
token, core_id, wallet, t_offset_s, sol, usd), launch_tokens.parquet (token, core_id, t0, creator, creator_sell_delay_s,
first_minute_buyers, buys), wallet_pools.parquet / wallet_pools.csv / wallet_pools_dictionary.md, launch_hist.json, n2.json.
With --check, recomputes the proof-round groups and compares them with data/derived/proof1.json.
"""
import collections
import json
import math
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import launch_parse as L  # noqa: E402

RECUR, MEDIAN_CUT, SUB_CENT, POOL_LAUNCH_MIN = 0.25, 1.0, 0.01, 5
EDGES = [-6 + 0.5 * i for i in range(23)]   # log10 USD bin edges, $0.000001 to $100,000


def jload(p):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None


def samples():
    """core -> {"picked": [...], "skipped": n, "tried": n, "source": "night"|"rest"|"proof"}"""
    out = {}
    for v in (jload(C.DER / "proof1_sample.json") or {}).values():
        c = int(v["core"])
        o = out.setdefault(c, {"picked": [], "skipped": 0, "tried": 0, "source": "proof"})
        o["picked"] += v["picked"]
        o["skipped"] += len(v["skipped_over_2000"])
        o["tried"] += v["candidates_tried"]
    for v in (jload(C.DER / "night1_sample.json") or {}).values():
        out[int(v["core"])] = {"picked": v["picked"], "skipped": len(v["skipped_over_2000"]), "tried": v["candidates_tried"],
                               "source": "night"}
    # 15 Dec (n22_launch_rest.py): every other group read to the same standard (up to 30, the proof round's tokens first)
    for v in (jload(C.DER / "rest1_sample.json") or {}).values():
        out[int(v["core"])] = {"picked": v["picked"], "skipped": len(v["skipped_over_2000"]), "tried": v["candidates_tried"],
                               "source": "rest"}
    return out


def q(x, p):
    x = np.asarray([v for v in x if v is not None and v == v], dtype=float)
    return float(np.quantile(x, p)) if len(x) else None


def hist(vals):
    h = [0] * (len(EDGES) - 1)
    zero = 0
    for v in vals:
        if v <= 0:
            zero += 1
            continue
        lv = min(max(math.log10(v), EDGES[0]), EDGES[-1] - 1e-9)
        h[int((lv - EDGES[0]) // 0.5)] += 1
    return {"edges_log10_usd": EDGES, "counts": h, "zero": zero, "n": len(vals)}


CREATOR_FIX = None


def creator_fix():
    """Corrected creators and their first sells (analysis/n13_creator_fix.py); empty when not run."""
    global CREATOR_FIX
    if CREATOR_FIX is None:
        CREATOR_FIX = jload(C.DER / "creator_fix.json") or {}
    return CREATOR_FIX


def read_tokens(c, picks, price, fixed=True):
    """Per read token of core c: first-minute result plus its record. Returns list of (token, rec, fm or None).
    fixed: use the corrected creator and its first sell (rec gets creator / creator_sell replaced in a copy)."""
    out = []
    for a in picks:
        rec = L.token_record(a)
        if not rec or rec.get("status") != "ok":
            continue
        cf = creator_fix().get(a) if fixed else None
        if cf:
            rec = dict(rec, creator=cf["creator"],
                       creator_sell={"delay_s": cf["sell_delay_s"]} if cf["sell_delay_s"] is not None else None)
        fm = L.first_minute(a, rec, price) if rec.get("t0") else None
        out.append((a, rec, fm))
    return out


def core_stats(toks):
    buyers_per_tok, usd, sol, counter, sells = [], [], [], collections.Counter(), []
    small = poolonly = 0
    for a, rec, fm in toks:
        if fm is None:
            buyers_per_tok.append(0)
            continue
        buyers_per_tok.append(len(fm["buyers"]))
        usd += [r["usd"] for r in fm["rows"]]
        sol += [r["sol"] for r in fm["rows"]]
        small += fm["small"]
        poolonly += fm["poolonly"]
        for w in fm["buyers"]:
            counter[w] += 1
        s = rec.get("creator_sell")
        if s:
            sells.append(s["delay_s"])
    u = np.array(usd)
    distinct = len(counter)
    recurring = sum(1 for n in counter.values() if n >= 2)
    return {
        "tokens_read": len(toks), "first_minute_buyers": distinct,
        "median_first_minute_buyers": float(np.median(buyers_per_tok)) if buyers_per_tok else None,
        "buys": int(len(u)), "median_buy_usd": q(u, .5), "p25_buy_usd": q(u, .25), "p75_buy_usd": q(u, .75),
        "median_buy_sol": q(sol, .5),
        "share_buys_under_1usd": float((u < 1).mean()) if len(u) else None,
        "share_sub_cent_buys": float((u < SUB_CENT).mean()) if len(u) else None,
        "buyers_recurring": recurring, "share_buyers_recurring": recurring / distinct if distinct else None,
        "creator_sell_found": len(sells), "creator_sell_median_s": q(sells, .5),
        "small_buys_side_from_pool": small, "pool_outflow_no_buyer_txs": poolonly,
    }, counter, u


def badge(s):
    if not s or not s["tokens_read"]:
        return "not checked"
    ok = (s["share_buyers_recurring"] or 0) >= RECUR and s["median_buy_usd"] is not None and s["median_buy_usd"] < MEDIAN_CUT
    return "confirmed" if ok else "not confirmed"


def linking_wallets(core_ids):
    """core -> DataFrame(wallet address, tokens listed) of kept non-hub wallets on 2+ of the core's tokens."""
    tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["stable_core_id"])
    inc = np.load(C.DER / "incidence.npz")
    t_, w_ = inc["tok"], inc["wal"]
    wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["address", "flagged"])
    hub = np.load(C.DER / "hubs_v2.npy")
    keep = (~wdf["flagged"].to_numpy()) & ~hub
    sel = keep[w_]
    core_arr = tok["stable_core_id"].fillna(0).astype(int).to_numpy()
    df = pd.DataFrame({"c": core_arr[t_[sel]], "w": w_[sel], "t": t_[sel]}).drop_duplicates()
    df = df[df["c"].isin(core_ids)]
    n = df.groupby(["c", "w"]).size().rename("tokens_listed").reset_index()
    n = n[n["tokens_listed"] >= 2]
    n["wallet"] = wdf["address"].to_numpy()[n["w"].to_numpy()]
    return {int(c): g[["wallet", "tokens_listed"]] for c, g in n.groupby("c")}


def check():
    """Recompute the proof-round groups with launch_parse and compare with proof1.json."""
    price = L.Price()
    p1 = jload(C.DER / "proof1.json")
    sample = jload(C.DER / "proof1_sample.json")
    bad = 0
    for g in p1["groups"]:
        s, _, _ = core_stats(read_tokens(g["core"], sample[g["key"]]["picked"], price, fixed=False))
        pairs = [("median_first60_buyers_per_token", s["median_first_minute_buyers"]), ("buys", s["buys"]),
                 ("median_buy_usd", s["median_buy_usd"]), ("share_buys_under_1usd", s["share_buys_under_1usd"]),
                 ("first60_buyers", s["first_minute_buyers"]), ("first60_on_2plus_sampled_same_core", s["buyers_recurring"])]
        for k, v in pairs:
            ref = g[k]
            same = (ref is None and v is None) or (ref is not None and v is not None and abs(ref - v) <= 1e-4 * max(1, abs(ref)))
            if not same:
                bad += 1
                print(f"MISMATCH {g['key']} {k}: proof1 {ref} vs now {v}")
    print(f"check: {len(p1['groups'])} groups, {bad} mismatches")
    return bad


def main():
    with C.Step("n2_launch_cores"):
        price = L.Price()
        smp = samples()
        cores = pd.read_parquet(C.DER / "cores.parquet", columns=["core_id", "tokens"])
        ids = cores["core_id"].astype(int).tolist()
        links = linking_wallets(ids)
        rows, buyer_rows, buy_rows, tok_rows, hists = [], [], [], [], {}
        token_buyers = {}   # token -> set of first-minute buyers (all read tokens)
        for c in ids:
            sp = smp.get(c)
            if sp:
                toks = read_tokens(c, sp["picked"], price)
                s, counter, usd = core_stats(toks)
                s.update({"skipped_over_2000": sp["skipped"], "candidates_tried": sp["tried"], "sample_source": sp["source"]})
                buyer_rows += [(c, w, n) for w, n in counter.items()]
                hists[str(c)] = hist(usd)
                for a, rec, fm in toks:
                    sell = rec.get("creator_sell")
                    tok_rows.append({"token": a, "core_id": c, "t0": rec.get("t0"), "creator": rec.get("creator"),
                                     "creator_sell_delay_s": sell["delay_s"] if sell else None,
                                     "first_minute_buyers": len(fm["buyers"]) if fm else 0, "buys": len(fm["rows"]) if fm else 0})
                    if fm:
                        token_buyers[a] = fm["buyers"]
                        buy_rows += [{"token": a, "core_id": c, **{k: r[k] for k in ("wallet", "t_offset_s", "sol", "usd")}}
                                     for r in fm["rows"]]
            else:
                s = {"tokens_read": 0}
            s["core_id"] = c
            s["linking_wallets"] = int(len(links.get(c, [])))
            s["launch_badge"] = badge(s)
            rows.append(s)
        df = pd.DataFrame(rows)
        # wallet pools of confirmed cores
        launches_any = collections.Counter(w for b in token_buyers.values() for w in b)
        tok_core = {t["token"]: t["core_id"] for t in tok_rows}
        launches_core = collections.Counter((tok_core[a], w) for a, b in token_buyers.items() for w in b)
        pool_rows = []
        conf = df.loc[df["launch_badge"] == "confirmed", "core_id"].astype(int).tolist()
        for c in conf:
            lw = links.get(c)
            if lw is None or not len(lw):
                continue
            pool = set(lw["wallet"])
            seen = sum(1 for w in pool if launches_any[w] > 0)
            pl = sum(1 for b in token_buyers.values() if len(b & pool) >= POOL_LAUNCH_MIN)
            i = df.index[df["core_id"] == c][0]
            df.loc[i, "pool_wallets"] = len(pool)
            df.loc[i, "pool_wallets_seen_at_launch"] = seen
            df.loc[i, "pool_launches_seen"] = pl
            for w, nl in zip(lw["wallet"], lw["tokens_listed"]):
                pool_rows.append({"core_id": c, "wallet": w, "core_tokens_listed": int(nl),
                                  "launches_seen_this_core": int(launches_core[(c, w)]), "launches_seen_any": int(launches_any[w]),
                                  "seen_buying_at_launch": launches_any[w] > 0})
        for col in ("pool_wallets", "pool_wallets_seen_at_launch", "pool_launches_seen"):
            if col not in df:
                df[col] = np.nan
        df.to_parquet(C.DER / "launch_cores.parquet", index=False)
        pd.DataFrame(buyer_rows, columns=["core_id", "wallet", "tokens"]).to_parquet(C.DER / "launch_buyers.parquet", index=False)
        pd.DataFrame(buy_rows, columns=["token", "core_id", "wallet", "t_offset_s", "sol", "usd"]).to_parquet(C.DER / "launch_buys.parquet", index=False)
        pd.DataFrame(tok_rows).to_parquet(C.DER / "launch_tokens.parquet", index=False)
        wp = pd.DataFrame(pool_rows, columns=["core_id", "wallet", "core_tokens_listed", "launches_seen_this_core",
                                              "launches_seen_any", "seen_buying_at_launch"])
        wp.to_parquet(C.DER / "wallet_pools.parquet", index=False)
        wp.assign(seen_buying_at_launch=wp["seen_buying_at_launch"].map({True: "yes", False: "not yet"})).to_csv(
            C.DER / "wallet_pools.csv", index=False)
        (C.DER / "wallet_pools_dictionary.md").write_text(DICTIONARY.format(
            rows=f"{len(wp):,}", cores=", ".join(str(c) for c in conf) or "none",
            tokens_read=f"{int(df['tokens_read'].sum()):,}"), encoding="utf-8")
        pooled = [r["usd"] for r in buy_rows if r["core_id"] in conf]
        hists["confirmed_pooled"] = hist(pooled)
        hists["confirmed_cores"] = conf
        (C.DER / "launch_hist.json").write_text(json.dumps(hists), encoding="utf-8")
        summ = {"cores_read": int((df["tokens_read"] > 0).sum()), "tokens_read": int(df["tokens_read"].sum()),
                "skipped_over_2000": int(df.get("skipped_over_2000", pd.Series(dtype=float)).fillna(0).sum()),
                "badges": df["launch_badge"].value_counts().to_dict(), "confirmed_cores": conf,
                "confirmed_pooled_buys": len(pooled), "confirmed_pooled_median_buy_usd": q(pooled, .5),
                "pool_wallets_total": int(len(wp)), "pool_wallets_distinct": int(wp["wallet"].nunique()) if len(wp) else 0,
                "pool_wallets_seen_at_launch": int(wp.drop_duplicates("wallet")["seen_buying_at_launch"].sum()) if len(wp) else 0,
                "rule": {"share_buyers_recurring_min": RECUR, "median_buy_usd_below": MEDIAN_CUT, "sub_cent_usd": SUB_CENT,
                         "pool_launch_min_wallets": POOL_LAUNCH_MIN}}
        C.save_json("n2.json", summ)
        print(json.dumps(summ, indent=1))


DICTIONARY = """# Wallet pools: data dictionary

File: wallet_pools.csv ({rows} rows). One row per wallet per core, for the cores whose launch badge is "launch pattern
confirmed" (cores {cores}). Made by analysis/n2_launch_cores.py from data/derived (no API calls).

A core's wallet pool is its linking wallets: wallets that appear in the saved top-trader or top-holder lists
(CoinGecko, pulled 2 Dec 2026) of 2 or more of the core's tokens, after removing hubs (wallets on so many tokens that
they would link everything) and addresses CoinGecko labels (exchanges, pools). A wallet can be in more than one pool.

| column | meaning |
|---|---|
| core_id | the core (group of tokens on the map) whose pool this wallet is in |
| wallet | Solana wallet address |
| core_tokens_listed | how many of the core's tokens list this wallet as a top trader or holder |
| launches_seen_this_core | how many of the core's tokens read from the chain had this wallet among their first-minute buyers |
| launches_seen_any | the same, over every token read from the chain ({tokens_read} tokens, any core) |
| seen_buying_at_launch | "yes" if launches_seen_any is 1 or more; "not yet" otherwise (only a sample of launches was read) |

First-minute buyer: a wallet that bought the token in the first 60 seconds after its first transaction, the token's
creator excepted. Only tokens with 2,000 or fewer transactions were read. This file describes what was observed; it
does not say who controls a wallet.
"""


if __name__ == "__main__":
    sys.exit(check() and 1 if "--check" in sys.argv else main())
