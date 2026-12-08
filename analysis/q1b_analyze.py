"""Proof round, task 1 analysis (no calls): first-60-second buyers, creator sells, 2026-11-25 traders, funding.

Reads the raw RPC data saved by q1_fetch.py and q1_parse.py rules.
  first-60-second buyers: signers with side 'buy' in successful transactions with blockTime <= t0 + 60, the token's
      creator excluded (the creator's own buys in that window are counted separately).
  buy size (USD): the pool-side quote amount of the transaction (q1_parse.pool_flows) when exactly one signer bought in
      it; otherwise the signer's own quote change. SOL at the hourly CoinGecko price of that hour. The signer's total
      spend (tips and fees included) is reported next to it.
  2026-11-25 traders: fee payers of successful transactions on that UTC day that moved the token through a pool
      (pool_flows with at least one pool-side owner); amount = pool-side quote amount of the transaction.
  linking wallets of a core: kept (not flagged), non-hub (hubs_v2) wallets on 2+ of its tokens in the saved
      trader/holder lists (incidence.npz), as in f4b_linking.py.
  creators of a core's tokens: on-chain creators of its sampled tokens plus developer addresses in saved token info.
Writes data/derived/proof1.json and data/derived/proof1_tokens.parquet.
"""
import collections
import json
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import q1_parse as P  # noqa: E402
import r3_core_outcomes as R3  # noqa: E402

RAW = C.RAW / "rpc"


def jload(p):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def tx(sig):
    d = jload(RAW / "tx" / f"{sig}.json")
    return d.get("tx") if d else None


class Price:
    def __init__(self):
        pts = []
        for p in sorted((C.RAW / "proof_cg").glob("sol_usd_*.json")):
            pts.extend((jload(p).get("body") or {}).get("prices") or [])
        pts = sorted({int(t): v for t, v in pts}.items())
        self.t = np.array([t / 1000 for t, _ in pts])
        self.v = np.array([v for _, v in pts])

    def __call__(self, ts):
        i = np.clip(np.searchsorted(self.t, ts), 1, len(self.t) - 1)
        return float(self.v[i - 1] if abs(self.t[i - 1] - ts) <= abs(self.t[i] - ts) else self.v[i])


def q(x, p):
    return float(np.quantile(x, p)) if len(x) else None


def main():
    with C.Step("q1b_analyze"):
        price = Price()
        sample = jload(C.DER / "proof1_sample.json")
        fund = jload(C.DER / "proof1_funding.json") or {}
        tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "stable_core_id"])
        core_of = dict(zip(tok["token_address"], tok["stable_core_id"].fillna(0).astype(int)))
        # incidence (non-hub, kept wallets)
        inc = np.load(C.DER / "incidence.npz")
        t_, w_ = inc["tok"], inc["wal"]
        wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["address", "flagged", "labels", "k"])
        hub = np.load(C.DER / "hubs_v2.npy")
        keep = (~wdf["flagged"].to_numpy()) & ~hub
        addr = wdf["address"].to_numpy()
        widx = {a: i for i, a in enumerate(addr)}
        core_arr = tok["stable_core_id"].fillna(0).astype(int).to_numpy()
        sel = keep[w_]
        tt, ww = t_[sel], w_[sel]
        cc = core_arr[tt]
        # wallet -> set of cores in whose saved lists it appears (kept non-hub wallets only)
        wc = pd.DataFrame({"w": ww, "c": cc}).drop_duplicates()
        wallet_cores = wc[wc["c"] > 0].groupby("w")["c"].apply(set).to_dict()

        tokrows, groups = [], {}
        for key, st in sample.items():
            grp, c = st["group"], int(st["core"])
            g = groups.setdefault(key, {"group": grp, "core": c, "quota": st["quota"], "picked": len(st["picked"]),
                                        "skipped_over_2000": len(st["skipped_over_2000"]), "errors": len(st["errors"]),
                                        "candidates_tried": st["candidates_tried"], "buyers": collections.Counter(), "buys": [],
                                        "creators": set(), "nov25": [], "tokens": []})
            for a in st["picked"]:
                rec = jload(RAW / "token" / f"{a}.json")
                creator = rec.get("creator")
                g["creators"].add(creator)
                buyers, creator_buy, n_tx_multi, n_tx_poolonly, n_small = set(), 0.0, 0, 0, 0
                for s in rec.get("first60") or []:
                    t = tx(s)
                    trs = P.trades(t, a)
                    pf = P.pool_flows(t, a)
                    bt = (t or {}).get("blockTime") or rec["t0"]
                    px = price(bt)
                    b = [x for x in trs if x["side"] == "buy"]
                    # a signer that received the token while the pool side only gave tokens is a buyer even when its
                    # own SOL change is lost in the account-rent adjustment (buys of about 0.00002 SOL)
                    if pf and pf["pool_side"] == "buy":
                        small = [x for x in trs if x["side"] is None and x["d_token"] > 0]
                        n_small += len(small)
                        b += small
                    if not b and pf and pf["pool_side"] in ("buy", "both"):
                        n_tx_poolonly += 1
                    if len(b) > 1:
                        n_tx_multi += 1
                    for x in b:
                        signer_usd = (x["stable"] if x["stable"] > 0 else x["sol"] * px) if x["side"] == "buy" else float("nan")
                        if len(b) == 1 and pf and (pf["quote_sol"] > 0 or pf["quote_stable"] > 0):
                            usd = pf["quote_stable"] if pf["quote_stable"] > 0 else pf["quote_sol"] * px
                        else:
                            usd = signer_usd if x["side"] == "buy" else 0.0
                        if x["wallet"] == creator:
                            creator_buy += usd
                            continue
                        buyers.add(x["wallet"])
                        g["buys"].append((a, x["wallet"], usd, signer_usd))
                for w in buyers:
                    g["buyers"][w] += 1
                n25, w25 = 0, set()
                for s in rec.get("nov25") or []:
                    t = tx(s)
                    pf = P.pool_flows(t, a)
                    if not pf or not pf["owners"]:
                        continue
                    payer = P.fee_payer(t)
                    usd = pf["quote_stable"] + pf["quote_sol"] * price((t or {}).get("blockTime") or 0)
                    g["nov25"].append((a, payer, usd))
                    n25 += 1
                    w25.add(payer)
                sell = rec.get("creator_sell")
                tokrows.append({"token": a, "group": grp, "core": c, "history_txs": rec.get("union"), "t0": rec.get("t0"),
                                "creator": creator, "first60_txs": len(rec.get("first60") or []), "first60_buyers": len(buyers),
                                "creator_buy_usd_60s": round(creator_buy, 4), "first60_multi_buyer_txs": n_tx_multi,
                                "first60_pool_buy_without_signer_trade": n_tx_poolonly, "first60_small_buys_side_from_pool": n_small,
                                "creator_sell_delay_s": sell["delay_s"] if sell else None,
                                "creator_sell_path": rec.get("creator_sell_path"), "nov25_trades": n25, "nov25_wallets": len(w25)})
                g["tokens"].append(a)
        T = pd.DataFrame(tokrows)
        T.to_parquet(C.DER / "proof1_tokens.parquet", index=False)

        all_first = collections.defaultdict(set)    # wallet -> cores where it was a first-60 buyer
        for g in groups.values():
            for w in g["buyers"]:
                all_first[w].add(g["core"])
        nov25_all = {w for g in groups.values() for _, w, _ in g["nov25"]}
        flagged = wdf["flagged"].to_numpy()
        labels = wdf["labels"].to_numpy()
        kk = wdf["k"].to_numpy()
        sets = {}
        out_groups = []
        for key, g in groups.items():
            c = g["core"]
            m = cc == c
            u, n = np.unique(ww[m], return_counts=True)
            link = set(addr[u[n >= 2]])
            buyers = set(g["buyers"])
            sub = T[T["core"] == c] if len(T) else T
            sub = sub[sub["group"] == g["group"]] if len(sub) else sub
            usd = np.array([x[2] for x in g["buys"]])
            sp = np.array([x[3] for x in g["buys"]])
            sp = sp[~np.isnan(sp)]   # signer spend only where the signer's own SOL change shows the buy
            devs = set()
            for a in tok.loc[tok["stable_core_id"] == c, "token_address"]:
                ok, d = R3.dev_of(a)
                if d:
                    devs.add(d)
            creators = {x for x in g["creators"] if x} | devs
            w25 = {x[1] for x in g["nov25"]}
            other_lists = sum(1 for w in buyers if w in widx and (wallet_cores.get(widx[w], set()) - {c}))
            delays = sub["creator_sell_delay_s"].dropna().to_numpy() if len(sub) else np.array([])
            f = fund.get(key) or {}
            funders = []
            for w in f.get("picked") or []:
                r = jload(RAW / "wallet" / f"{w}.json") or {}
                src = r.get("funder")
                fi = widx.get(src) if src else None
                lab = labels[fi] if fi is not None else None
                funders.append({"wallet": w, "funder": src, "first_sol": r.get("first_sol"), "funded_at": r.get("funded_at"),
                                "funder_history_page1": r.get("funder_history_page1"), "funder_history_complete": r.get("funder_history_complete"),
                                "funder_in_saved_lists": fi is not None, "funder_flagged": bool(flagged[fi]) if fi is not None else None,
                                "funder_labels": None if lab is None or (isinstance(lab, float) and np.isnan(lab)) else str(lab),
                                "funder_tokens_in_saved_lists": int(kk[fi]) if fi is not None else None})
            sets[key] = {"link": link, "buyers": buyers, "w25": w25, "creators": creators, "usd": usd, "sp": sp}
            out_groups.append({
                "key": key, "group": g["group"], "core": c, "quota": g["quota"], "picked": g["picked"],
                "skipped_over_2000": g["skipped_over_2000"], "errors": g["errors"], "candidates_tried": g["candidates_tried"],
                "linking_wallets": len(link), "linking_that_are_first60_buyers": len(link & buyers),
                "share_linking_first60": round(len(link & buyers) / len(link), 4) if link else None,
                "first60_buyers": len(buyers),
                "first60_on_2plus_sampled_same_core": sum(1 for w in buyers if g["buyers"][w] >= 2),
                "first60_on_sampled_other_cores": sum(1 for w in buyers if all_first[w] - {c}),
                "first60_in_saved_lists_of_other_cores": other_lists,
                "first60_in_saved_lists_any": sum(1 for w in buyers if w in widx),
                "median_first60_buyers_per_token": float(sub["first60_buyers"].median()) if len(sub) else None,
                "buys": int(len(usd)), "median_buy_usd": q(usd, .5), "p25_buy_usd": q(usd, .25), "p75_buy_usd": q(usd, .75),
                "share_buys_under_1usd": round(float((usd < 1).mean()), 4) if len(usd) else None,
                "median_signer_spend_usd": q(sp, .5),
                "tokens_creator_bought_60s": int((sub["creator_buy_usd_60s"] > 0).sum()) if len(sub) else 0,
                "creator_sell_found": int(len(delays)), "creator_sell_delay_median_s": q(delays, .5),
                "creator_sell_delay_p25_s": q(delays, .25), "creator_sell_delay_p75_s": q(delays, .75),
                "creator_sell_within_60s": int((delays <= 60).sum()), "creator_sell_within_1h": int((delays <= 3600).sum()),
                "creator_paths": sub["creator_sell_path"].value_counts().to_dict() if len(sub) else {},
                "nov25_trades": len(g["nov25"]), "nov25_wallets": len(w25),
                "nov25_tokens_with_trades": int((sub["nov25_trades"] > 0).sum()) if len(sub) else 0,
                "nov25_median_usd": q(np.array([x[2] for x in g["nov25"]]), .5),
                "nov25_share_under_1usd": round(float(np.mean([x[2] < 1 for x in g["nov25"]])), 4) if g["nov25"] else None,
                "nov25_wallets_first60_same_core": len(w25 & buyers), "nov25_wallets_creators_same_core": len(w25 & creators),
                "nov25_wallets_first60_any_core": len(w25 & set(all_first)),
                "known_creators_core": len(creators), "funding": funders, "funding_tried": f.get("tried"),
                "funding_history_over_10000": f.get("history_over_10000")})
        # funding sources shared across cores
        fc = collections.defaultdict(set)
        fw = collections.Counter()
        for g in out_groups:
            for x in g["funding"]:
                if x["funder"]:
                    fc[x["funder"]].add(g["key"])
                    fw[x["funder"]] += 1
        shared_f = {k: sorted(v) for k, v in fc.items() if len(v) >= 2}
        # pooled rows per sample group (old / mid / core1): sums over the group's cores, medians over its tokens or buys
        pooled = {}
        for grp in dict.fromkeys(g["group"] for g in groups.values()):
            keys = [k for k, g in groups.items() if g["group"] == grp]
            S = [sets[k] for k in keys]
            sub = T[T["group"] == grp]
            usd = np.concatenate([s["usd"] for s in S])
            sp = np.concatenate([s["sp"] for s in S])
            n25 = [x for k in keys for x in groups[k]["nov25"]]
            w25u = set().union(*[s["w25"] for s in S])
            bu = set().union(*[s["buyers"] for s in S])
            delays = sub["creator_sell_delay_s"].dropna().to_numpy()
            lk = sum(len(s["link"]) for s in S)
            lkf = sum(len(s["link"] & s["buyers"]) for s in S)
            pooled[grp] = {
                "cores": len(keys), "tokens": int(len(sub)),
                "skipped_over_2000": sum(groups[k]["skipped_over_2000"] for k in keys),
                "linking_wallets_sum_over_cores": lk, "linking_first60_sum_over_cores": lkf,
                "share_linking_first60": round(lkf / lk, 4) if lk else None,
                "first60_buyers_distinct": len(bu),
                "first60_on_2plus_sampled_same_core_sum": sum(1 for k in keys for w in groups[k]["buyers"] if groups[k]["buyers"][w] >= 2),
                "first60_buyers_in_2plus_cores": sum(1 for w in bu if len(all_first[w]) >= 2),
                "median_first60_buyers_per_token": float(sub["first60_buyers"].median()) if len(sub) else None,
                "buys": int(len(usd)), "median_buy_usd": q(usd, .5), "p25_buy_usd": q(usd, .25), "p75_buy_usd": q(usd, .75),
                "share_buys_under_1usd": round(float((usd < 1).mean()), 4) if len(usd) else None,
                "median_signer_spend_usd": q(sp, .5),
                "tokens_creator_bought_60s": int((sub["creator_buy_usd_60s"] > 0).sum()),
                "creator_sell_found": int(len(delays)), "creator_sell_delay_median_s": q(delays, .5),
                "creator_sell_delay_p25_s": q(delays, .25), "creator_sell_delay_p75_s": q(delays, .75),
                "creator_sell_within_60s": int((delays <= 60).sum()), "creator_sell_within_1h": int((delays <= 3600).sum()),
                "nov25_trades": len(n25), "nov25_wallets": len(w25u),
                "nov25_tokens_with_trades": int((sub["nov25_trades"] > 0).sum()),
                "nov25_median_usd": q(np.array([x[2] for x in n25]), .5),
                "nov25_share_under_1usd": round(float(np.mean([x[2] < 1 for x in n25])), 4) if n25 else None,
                "nov25_wallets_first60_same_core": len(set().union(*[s["w25"] & s["buyers"] for s in S])),
                "nov25_wallets_creators_same_core": len(set().union(*[s["w25"] & s["creators"] for s in S])),
                "nov25_wallets_first60_any_core": len(w25u & set(all_first)),
                "first60_pool_buy_without_signer_trade": int(sub["first60_pool_buy_without_signer_trade"].sum()),
                "first60_small_buys_side_from_pool": int(sub["first60_small_buys_side_from_pool"].sum()),
                "first60_multi_buyer_txs": int(sub["first60_multi_buyer_txs"].sum()),
                "history_txs_median": float(sub["history_txs"].median()) if len(sub) else None}
        tot = {"tokens_ok": int(len(T)), "skipped_over_2000": sum(g["skipped_over_2000"] for g in out_groups),
               "nov25_distinct_wallets_total": len(nov25_all), "nov25_trades_total": sum(g["nov25_trades"] for g in out_groups),
               "first60_buyers_total": len(all_first), "first60_buyers_in_2plus_cores": sum(1 for v in all_first.values() if len(v) >= 2),
               "funders": len(fc), "funders_shared_by_2plus_cores": len(shared_f),
               "funders_shared": {k: {"cores": v, "wallets": fw[k]} for k, v in shared_f.items()},
               "funded_wallets": sum(fw.values()),
               "funders_with_1000plus_txs": sum(1 for g in out_groups for x in g["funding"] if x["funder_history_page1"] == 1000),
               "funders_with_saved_labels": len({x["funder"] for g in out_groups for x in g["funding"] if x["funder_labels"]}),
               "funders_in_saved_lists": len({x["funder"] for g in out_groups for x in g["funding"] if x["funder_in_saved_lists"]}),
               "rpc_ledger": jload(C.DER / "rpc_calls.json"), "coingecko_ledger": jload(C.DER / "api_calls_proof.json")}
        C.save_json("proof1.json", {"groups": out_groups, "pooled": pooled, "totals": tot})
        print(json.dumps(tot, indent=1, default=str)[:3000])


if __name__ == "__main__":
    main()
