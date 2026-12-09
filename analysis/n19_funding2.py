"""Funding follow-up (research/funding2.md): the funders of groups 16, 17 and 22, a wider trace, the creator link.
Numbers only, no interpretation. Writes data/derived/funding2.json. RPC ledger data/derived/rpc_calls_funding2.json,
cap 40,000. Cache: wallets' first transactions in data/raw/rpc/funding/ (shared with n16_funding), the rest in
data/raw/rpc/funding2/.

Rules, fixed before this run's results were read:
- Funder and the 25-transaction window: as n16_funding (q1_parse.first_incoming_sol over the wallet's first 25
  transactions; getTransactionsForAddress ascending, full, one call per wallet).
- Step 1 funders: the 18 distinct funders of n16's samples of groups 16, 17 and 22 (seed 16), plus any funder among the
  three most common of a step 2 sample that is not one of them. Per funder:
  - transactions: getSignaturesForAddress, 1,000 per page, at most 20 pages (20,000 means 20,000 or more);
  - first transaction: getTransactionsForAddress ascending, limit 1; age in days at this run;
  - a sample of its history: its first 300 transactions, the 100 from its first funding of a sampled regular, and its
    latest 300 (full, deduplicated by signature). In the sample, direct transfers only (top-level instructions, so swaps
    and other program calls do not count): SOL sent (system transfer or createAccount, source = funder) and tokens sent
    (spl-token transfer or transferChecked, authority = funder; recipient = the owner of the destination token account).
    Counted: distinct wallets sent SOL; of those, wallets whose balance was 0 before the transfer (a first SOL transfer);
    token mints sent; distinct wallets sent SOL or tokens; how many of those are regulars of any confirmed group or
    first-minute buyers of a read launch; the most common SOL amount and its share of the SOL transfers.
  - labels: a hub of the map (hubs_v2.npy) or a CoinGecko address label or flag in the saved trader and holder lists
    (wallets.parquet). Solscan's public pages and API answered 403 to a script on 9 Dec, so no Solscan label was read.
  - judged an exchange or service wallet when (A) it carries such a label, or (B) it has 10,000 or more transactions,
    sends SOL or tokens to 100 or more distinct wallets in the sample, and under 25% of those wallets are regulars or
    first-minute buyers in the dataset.
- Step 2: every regular of groups 16, 17 and 22, or 400 at random (seed 19) when a group has more. Distinct funders and
  the share of wallets covered by the three most common, with and without the funders judged exchange or service.
- Step 3: creators of a group's tokens as n16 (corrected creators of its tokens read from the chain, plus developer
  addresses in saved token info). A token was created by a wallet when that wallet is its corrected creator or its
  developer address. Traced regulars = n16's sample plus step 2's sample. For each creator that sent SOL to a traced
  regular (first SOL, or any SOL in the regular's first 25 transactions): regulars it sent first SOL / any SOL; the
  group's tokens it created; for those tokens, their first-minute buyers (saved chain reads, else read now with the
  token check's reader, analysis/lookup.py, same buyer rules) traced the same way, and the share of buyers whose first
  SOL came from that creator, or who received any SOL from it in their first 25 transactions.
"""
import collections
import concurrent.futures as cf
import datetime as dt
import json
import pathlib
import random
import sys
import time

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import rpc as R  # noqa: E402
import q1_parse as P  # noqa: E402
import r3_core_outcomes as R3  # noqa: E402
import n16_funding as F16  # noqa: E402

RAW2 = C.RAW / "rpc" / "funding2"
RAW2.mkdir(parents=True, exist_ok=True)
GROUPS = (16, 17, 22)
N2, SEED2 = 400, 19
SIG_PAGES = 20
SAMPLE_FIRST, SAMPLE_AT, SAMPLE_LAST = 300, 100, 300
BUSY_TXS, MANY_RECIPIENTS, DATASET_SHARE = 10_000, 100, 0.25
NOW = int(time.time())


def short(a):
    return f"{a[:4]}...{a[-4:]}"


def cached(name, fn):
    p = RAW2 / name
    d = F16.jload(p)
    if d is not None:
        return d
    d = fn()
    if isinstance(d, dict) and "error" not in d:
        tmp = p.with_suffix(".tmp")
        tmp.write_text(json.dumps(d), encoding="utf-8")
        tmp.replace(p)
    return d


# ---------------------------------------------------------------- step 1: one funder
def count_txs(cl, a):
    def run():
        n, before, newest = 0, None, None
        for _ in range(SIG_PAGES):
            o = {"limit": 1000}
            if before:
                o["before"] = before
            r = cl.call("getSignaturesForAddress", [a, o])
            if isinstance(r, R.Err) or not isinstance(r, list):
                return {"error": repr(r)[:120]}
            if newest is None and r:
                newest = r[0].get("blockTime")
            n += len(r)
            if len(r) < 1000:
                return {"txs": n, "capped": False, "newest": newest}
            before = r[-1]["signature"]
        return {"txs": n, "capped": True, "newest": newest}
    return cached(f"count_{a}.json", run)


def first_tx(cl, a):
    def run():
        r = cl.call("getTransactionsForAddress", [a, {"transactionDetails": "signatures", "sortOrder": "asc", "limit": 1}])
        if isinstance(r, R.Err) or not isinstance(r, dict):
            return {"error": repr(r)[:120]}
        d = r.get("data") or []
        return {"first": d[0].get("blockTime") if d else None}
    return cached(f"first_{a}.json", run)


def page_full(cl, a, order, limit, flt=None):
    """Up to `limit` full transactions of a, in `order`, 100 per call."""
    out, token = [], None
    while len(out) < limit:
        o = {"transactionDetails": "full", "sortOrder": order, "limit": min(100, limit - len(out)), "encoding": "jsonParsed",
             "maxSupportedTransactionVersion": 1}
        if flt:
            o["filters"] = flt
        if token:
            o["paginationToken"] = token
        r = cl.call("getTransactionsForAddress", [a, o])
        if isinstance(r, R.Err) or not isinstance(r, dict):
            return None
        data = r.get("data") or []
        out += data
        token = r.get("paginationToken")
        if not token or len(data) < o["limit"]:
            break
    return out


def direct_out(tx, a):
    """Direct (top-level) transfers out of a in tx: [(kind, recipient, lamports_or_None, mint_or_None, recipient_was_empty)]."""
    keys = [k for k, _ in P._keys(tx)]
    meta = tx.get("meta") or {}
    pre = meta.get("preBalances") or []
    owner_of = {}
    for b in (meta.get("postTokenBalances") or []) + (meta.get("preTokenBalances") or []):
        i = b.get("accountIndex")
        if i is not None and i < len(keys) and b.get("owner"):
            owner_of[keys[i]] = (b["owner"], b.get("mint"))
    out = []
    for x in tx["transaction"]["message"].get("instructions") or []:
        pr = x.get("parsed") if isinstance(x, dict) else None
        if not isinstance(pr, dict):
            continue
        info = pr.get("info") or {}
        if x.get("program") == "system" and pr.get("type") in ("transfer", "transferWithSeed", "createAccount", "createAccountWithSeed"):
            src, dst = info.get("source"), info.get("destination") or info.get("newAccount")
            if src == a and dst and dst != a and info.get("lamports"):
                i = keys.index(dst) if dst in keys else None
                empty = (pre[i] == 0) if i is not None and i < len(pre) else None
                out.append(("sol", dst, int(info["lamports"]), None, empty))
        elif x.get("program") in ("spl-token", "spl-token-2022") and pr.get("type") in ("transfer", "transferChecked"):
            auth = info.get("authority") or info.get("multisigAuthority")
            dst = info.get("destination")
            if auth == a and dst:
                own, mint = owner_of.get(dst, (dst, None))
                if own != a:
                    out.append(("token", own, None, info.get("mint") or mint, None))
    return out


def funder_check(cl, a, first_funding_t, regs, fmb, labels):
    cnt, ft = count_txs(cl, a), first_tx(cl, a)

    def run():
        s1 = page_full(cl, a, "asc", SAMPLE_FIRST)
        s2 = page_full(cl, a, "asc", SAMPLE_AT, {"blockTime": {"gte": int(first_funding_t)}}) if first_funding_t else []
        s3 = page_full(cl, a, "desc", SAMPLE_LAST)
        if s1 is None or s2 is None or s3 is None:
            return {"error": "sample read failed"}
        txs = {}
        for t in s1 + s2 + s3:
            s = ((t.get("transaction") or {}).get("signatures") or [None])[0]
            if s and (t.get("meta") or {}).get("err") is None:
                txs[s] = t
        sol_to, new_to, tok_to, mints, amounts, signed = set(), set(), set(), set(), collections.Counter(), 0
        for t in txs.values():
            if P.fee_payer(t) == a:
                signed += 1
            for kind, rcp, lam, mint, empty in direct_out(t, a):
                if kind == "sol":
                    sol_to.add(rcp)
                    amounts[lam] += 1
                    if empty:
                        new_to.add(rcp)
                else:
                    tok_to.add(rcp)
                    if mint:
                        mints.add(mint)
        rcp_all = sol_to | tok_to
        top_amt = amounts.most_common(1)
        return {"sample_txs": len(txs), "signed_by_it": signed, "sol_transfers": sum(amounts.values()),
                "wallets_sent_sol": len(sol_to), "wallets_sent_first_sol": len(new_to), "token_mints_sent": len(mints),
                "wallets_sent_sol_or_tokens": len(rcp_all),
                "recipients_regulars": len(rcp_all & regs), "recipients_dataset": len(rcp_all & (regs | fmb)),
                "most_common_sol": top_amt[0][0] / 1e9 if top_amt else None,
                "most_common_sol_share": round(top_amt[0][1] / sum(amounts.values()), 4) if top_amt else None}
    smp = cached(f"sample_{a}.json", run)
    lab = labels.get(a, [])
    busy = (cnt.get("txs") or 0) >= BUSY_TXS
    many = (smp.get("wallets_sent_sol_or_tokens") or 0) >= MANY_RECIPIENTS
    ds = (smp["recipients_dataset"] / smp["wallets_sent_sol_or_tokens"]) if smp.get("wallets_sent_sol_or_tokens") else None
    unrelated = ds is not None and ds < DATASET_SHARE
    judged = bool(lab) or (busy and many and unrelated)
    reason = ("label: " + ", ".join(lab)) if lab else (
        "busy, many recipients, mostly outside the dataset" if judged else
        ", ".join(x for x, ok in (("under 10,000 transactions", not busy), ("under 100 recipients in the sample", not many),
                                  ("25% or more of recipients are in the dataset", not unrelated and ds is not None)) if ok)
        or "no direct transfers in the sample")
    first = ft.get("first")
    return {"address": a, "transactions": cnt.get("txs"), "transactions_capped": cnt.get("capped"),
            "first_tx": first, "first_tx_day": dt.datetime.fromtimestamp(first, dt.timezone.utc).strftime("%Y-%m-%d") if first else None,
            "age_days": round((NOW - first) / 86400, 1) if first else None,
            "latest_tx_day": dt.datetime.fromtimestamp(cnt["newest"], dt.timezone.utc).strftime("%Y-%m-%d") if cnt.get("newest") else None,
            "labels": lab, "sample": smp, "recipients_dataset_share": round(ds, 4) if ds is not None else None,
            "exchange_or_service": judged, "why": reason,
            "errors": [x for x in (cnt.get("error"), ft.get("error"), smp.get("error")) if x]}


# ---------------------------------------------------------------- helpers over traced wallets
def trace(cl, wallets):
    with cf.ThreadPoolExecutor(5) as ex:
        return dict(zip(wallets, ex.map(lambda w: F16.early(cl, w), wallets)))


def funder_of(d):
    return d["sol_in"][0]["src"] if d and "error" not in d and d.get("sol_in") else None


def senders_of(d):
    return {s for e in (d or {}).get("sol_in", []) for s in e["senders"]} if d and "error" not in d else set()


def cover(rows, drop=frozenset()):
    have = [f for f in rows if f and f not in drop]
    cnt = collections.Counter(have)
    top3 = sum(n for _, n in cnt.most_common(3))
    return {"wallets_with_funder": len(have), "distinct_funders": len(cnt),
            "top3_share": round(top3 / len(have), 4) if have else None,
            "top5": [{"funder": a, "wallets": n} for a, n in cnt.most_common(5)]}


def main():
    with C.Step("n19_funding2"):
        cl = R.RPC(rate_per_s=3.0, cap=40_000, ledger=C.DER / "rpc_calls_funding2.json", min_rate=1.5, max_rate=4.0)
        lc = pd.read_parquet(C.DER / "launch_cores.parquet")
        conf = lc.loc[lc["launch_badge"] == "confirmed", "core_id"].astype(int).tolist()
        pools = pd.read_parquet(C.DER / "wallet_pools.parquet")
        buys = pd.read_parquet(C.DER / "launch_buys.parquet")
        lt = pd.read_parquet(C.DER / "launch_tokens.parquet")
        tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "stable_core_id"])
        wl = pd.read_parquet(C.DER / "wallets.parquet", columns=["address", "flagged", "labels"])
        hub = np.load(C.DER / "hubs_v2.npy")
        cfix = F16.jload(C.DER / "creator_fix.json") or {}
        labels = collections.defaultdict(list)
        for a in wl["address"][hub]:
            labels[a].append("map hub")
        for a in wl["address"][wl["flagged"].to_numpy()]:
            labels[a].append("flagged in CoinGecko lists")
        for a, v in zip(wl["address"][wl["labels"].notna().to_numpy()], wl["labels"][wl["labels"].notna()]):
            labels[a].append("CoinGecko label: " + (", ".join(map(str, v)) if isinstance(v, (list, tuple, np.ndarray)) else str(v)))
        regs = set(pools["wallet"])
        fmb = set(buys["wallet"])

        # n16's samples (same seed and order), then step 2's
        rng = random.Random(16)
        s16 = {}
        for c in conf:
            ws = sorted(set(pools.loc[pools["core_id"] == c, "wallet"]))
            s16[c] = rng.sample(ws, min(F16.N, len(ws)))
        rng2 = random.Random(SEED2)
        s2 = {}
        for c in GROUPS:
            ws = sorted(set(pools.loc[pools["core_id"] == c, "wallet"]))
            s2[c] = rng2.sample(ws, N2) if len(ws) > N2 else ws
        reads = {}
        for c in GROUPS:
            reads.update(trace(cl, sorted(set(s16[c]) | set(s2[c]))))
            print(f"group {c}: traced {len(set(s16[c]) | set(s2[c]))}, ledger {cl.calls}", flush=True)
        cl.save()

        # step 1: the 18 funders, plus new top-3 funders of the step 2 samples
        f18 = []
        for c in GROUPS:
            for w in s16[c]:
                f = funder_of(reads[w])
                if f and f not in f18:
                    f18.append(f)
        extra = []
        for c in GROUPS:
            for a, _ in collections.Counter(funder_of(reads[w]) for w in s2[c] if funder_of(reads[w])).most_common(3):
                if a not in f18 and a not in extra:
                    extra.append(a)
        first_fund = {}
        for c in GROUPS:
            for w in set(s16[c]) | set(s2[c]):
                d = reads[w]
                f = funder_of(d)
                if f and d["sol_in"][0].get("t"):
                    first_fund[f] = min(first_fund.get(f, 1e18), d["sol_in"][0]["t"])
        checks = {}
        with cf.ThreadPoolExecutor(3) as ex:
            for a, r in zip(f18 + extra, ex.map(lambda a: funder_check(cl, a, first_fund.get(a), regs, fmb, labels), f18 + extra)):
                checks[a] = r
        cl.save()
        for a in f18 + extra:
            r = checks[a]
            r["in_n16_sample"] = a in f18
            r["regulars_funded"] = {str(c): {"n16_sample": sum(1 for w in s16[c] if funder_of(reads[w]) == a),
                                             "step2_sample": sum(1 for w in s2[c] if funder_of(reads[w]) == a)} for c in GROUPS}
            print(short(a), r["transactions"], r["age_days"], r["sample"].get("wallets_sent_sol_or_tokens"),
                  r["recipients_dataset_share"], r["exchange_or_service"], flush=True)
        judged = {a for a, r in checks.items() if r["exchange_or_service"]}

        # step 2
        step2 = {}
        for c in GROUPS:
            ws = s2[c]
            fs = [funder_of(reads[w]) for w in ws]
            step2[str(c)] = {"regulars_in_group": int(pools.loc[pools["core_id"] == c, "wallet"].nunique()), "sampled": len(ws),
                             "read_errors": sum(1 for w in ws if "error" in reads[w]),
                             "no_sol_in_first_txs": sum(1 for w in ws if "error" not in reads[w] and not reads[w].get("sol_in")),
                             "all": cover(fs), "without_exchange_or_service": cover(fs, frozenset(judged)),
                             "wallets_funded_by_exchange_or_service": sum(1 for f in fs if f in judged),
                             "wallets_funded_by_n16_funders": sum(1 for f in fs if f in set(f18))}

        # step 3
        step3 = {}
        for c in GROUPS:
            core_tokens = tok.loc[tok["stable_core_id"] == c, "token_address"].tolist()
            read_tokens = set(lt.loc[lt["core_id"] == c, "token"])
            made = collections.defaultdict(set)
            for a in core_tokens:
                if a in cfix and cfix[a].get("creator"):
                    made[cfix[a]["creator"]].add(a)
                ok, dev = R3.dev_of(a)
                if dev:
                    made[dev].add(a)
            traced = sorted(set(s16[c]) | set(s2[c]))
            greg = set(pools.loc[pools["core_id"] == c, "wallet"])
            first_from, any_from = collections.Counter(), collections.Counter()
            for w in traced:
                f = funder_of(reads[w])
                if f in made:
                    first_from[f] += 1
                for s in senders_of(reads[w]):
                    if s in made:
                        any_from[s] += 1
            rows = []
            for cr in sorted(set(first_from) | set(any_from), key=lambda x: (-any_from[x], x)):
                trows = []
                for t in sorted(made[cr]):
                    if t in read_tokens:
                        bw = sorted(set(buys.loc[buys["token"] == t, "wallet"]))
                        src = "saved read"
                    else:
                        fm = cached(f"fm_{t}.json", lambda t=t: read_first_minute(cl, t))
                        if fm.get("status") or "error" in fm:
                            trows.append({"token": t, "source": "read now", "status": fm.get("status") or fm.get("error")})
                            continue
                        bw = sorted({b["wallet"] for b in fm.get("buys") or []})
                        src = "read now"
                    br = trace(cl, bw)
                    trows.append({"token": t, "source": src, "first_minute_buyers": len(bw),
                                  "buyers_first_sol_from_creator": sum(1 for w in bw if funder_of(br[w]) == cr),
                                  "buyers_any_sol_from_creator": sum(1 for w in bw if cr in senders_of(br[w])),
                                  "buyers_regulars_of_group": sum(1 for w in bw if w in greg),
                                  "buyer_read_errors": sum(1 for w in bw if "error" in br[w])})
                rows.append({"creator": cr, "regulars_first_sol": first_from[cr], "regulars_any_sol": any_from[cr],
                             "tokens_created_in_group": len(made[cr]), "tokens": trows})
                print(f"group {c} creator {short(cr)}: first {first_from[cr]} any {any_from[cr]} tokens {len(made[cr])}",
                      [(x.get('first_minute_buyers'), x.get('buyers_first_sol_from_creator'), x.get('buyers_any_sol_from_creator'), x.get('status')) for x in trows],
                      f"ledger {cl.calls}", flush=True)
            step3[str(c)] = {"traced_regulars": len(traced), "creators_of_group": len(made),
                             "tokens_in_group": len(core_tokens), "creators_that_sent_sol_to_traced_regulars": rows}
            cl.save()

        cl.save()
        out = {"rule": {"groups": list(GROUPS), "step2_sample": N2, "step2_seed": SEED2, "first_transactions_scanned": F16.FIRST_TXS,
                        "signature_pages": SIG_PAGES, "sample_first": SAMPLE_FIRST, "sample_at_first_funding": SAMPLE_AT,
                        "sample_latest": SAMPLE_LAST, "busy_txs": BUSY_TXS, "many_recipients": MANY_RECIPIENTS,
                        "dataset_share_under": DATASET_SHARE, "run_at": dt.datetime.fromtimestamp(NOW, dt.timezone.utc).isoformat()},
               "step1_funders": [checks[a] for a in f18 + extra], "step2": step2, "step3": step3,
               "rpc_calls_ledger": cl.calls}
        C.save_json("funding2.json", out)
        print("done, ledger", cl.calls)


def read_first_minute(cl, mint):
    import launch_parse as L
    import lookup as LK
    try:
        return LK._chain_read(cl, R, L, P, mint, time.monotonic() + 180, LK.CG())
    except R.Stop:
        raise
    except Exception as e:   # keep the class name only
        return {"error": type(e).__name__}


if __name__ == "__main__":
    main()
