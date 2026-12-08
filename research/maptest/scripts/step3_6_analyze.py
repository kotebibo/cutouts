"""STEPS 3-6: clean wallets, measure overlap, show groups, cost to scale.

Inputs: raw/sample.json, raw/traders/*.json, raw/holders/*.json, raw/step1/*, raw/step2/log.json
Outputs: raw/analysis.json (everything), raw/step5_token_info/*.json (token info for group tokens)
"""
import collections
import json
import pathlib
import random
import re
import sys

import numpy as np
from scipy import sparse
from scipy.sparse.csgraph import connected_components

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import cg  # noqa: E402

# Generic pool / exchange / contract words only. Brand names are NOT used, because labels such as
# '"ansemconzimp" on Pump.fun' are user handles. In this data set the rule drops exactly the labels
# 'LP' and 'Pool Authority' (see step3.label_values_dropped in analysis.json).
NON_PERSON = re.compile(r"\b(lp|pool|amm|liquidity|vault|authority|program|contract|router|exchange|cex)\b", re.I)
NS = (2, 3, 5)
SHUFFLES = 20
CURVEBALL_TRADES = 50_000
rng = random.Random(42)


def rows(kind, addr):
    d = cg.load(f"{kind}/{addr}.json")
    if not d:
        return None, "missing"
    if d.get("status") != 200:
        return None, f"http_{d.get('status')}"
    data = d["body"].get("data") if isinstance(d["body"], dict) else None
    if not isinstance(data, dict):
        return [], "empty"
    lst = data.get("attributes", {}).get(kind) or []
    return lst, ("ok" if lst else "empty")


def load():
    sample = cg.load("sample.json")
    tokens = [r["address"] for r in sample]
    pool_addrs = set()
    for r in cg.load("step1/candidates_all.json"):
        if r.get("sampled_pool"):
            pool_addrs.add(r["sampled_pool"])
    for f in (cg.RAW / "step1" / "tokens_multi").glob("*.json"):
        b = json.loads(f.read_text(encoding="utf-8"))["body"]
        for p in (b.get("included") or []) if isinstance(b, dict) else []:
            if p.get("type") == "pool":
                pool_addrs.add(p["attributes"]["address"])
    edges = {"traders": collections.defaultdict(set), "holders": collections.defaultdict(set)}
    labels = collections.defaultdict(set)
    status = {"traders": collections.Counter(), "holders": collections.Counter()}
    per_token = {}
    for t in tokens:
        got = {}
        for kind in ("traders", "holders"):
            lst, st = rows(kind, t)
            status[kind][st] += 1
            got[kind] = st == "ok"
            for x in lst or []:
                a = x.get("address")
                if not a:
                    continue
                edges[kind][a].add(t)
                for fld in ("name", "label", "type"):
                    v = x.get(fld)
                    if v:
                        labels[a].add(f"{kind}.{fld}={v}")
        per_token[t] = got
    return sample, tokens, edges, labels, status, per_token, pool_addrs


def incidence(wallet_tokens, tok_index):
    wallets = sorted(wallet_tokens)
    r, c = [], []
    for j, w in enumerate(wallets):
        for t in wallet_tokens[w]:
            r.append(tok_index[t])
            c.append(j)
    B = sparse.csr_matrix((np.ones(len(r), dtype=np.int32), (r, c)), shape=(len(tok_index), len(wallets)))
    return B, wallets


def cooc(B):
    C = (B @ B.T).tocoo()
    m = C.row < C.col
    return C.row[m], C.col[m], C.data[m]


def link_metrics(B, n_tokens, N):
    i, j, v = cooc(B)
    sel = v >= N
    i, j = i[sel], j[sel]
    A = sparse.csr_matrix((np.ones(len(i)), (i, j)), shape=(n_tokens, n_tokens))
    ncomp, lab = connected_components(A, directed=False)
    sizes = np.bincount(lab)
    groups = sorted([int(s) for s in sizes if s >= 2], reverse=True)
    linked_tokens = len(set(i.tolist()) | set(j.tolist()))
    return {"N": N, "linked_pairs": int(len(i)),
            "tokens_with_link": linked_tokens, "share_tokens_with_link": round(linked_tokens / n_tokens, 4),
            "groups_size_ge2": len(groups), "largest_10_group_sizes": groups[:10],
            "share_all_tokens_in_largest_group": round((groups[0] if groups else 0) / n_tokens, 4)}, lab


def curveball(token_sets, trades, r):
    """Degree-preserving shuffle of a bipartite graph (token -> set of wallets)."""
    sets = [set(s) for s in token_sets]
    idx = [k for k, s in enumerate(sets) if s]
    for _ in range(trades):
        a, b = r.sample(idx, 2)
        A, Bs = sets[a], sets[b]
        a_only, b_only = list(A - Bs), list(Bs - A)
        if not a_only or not b_only:
            continue
        pool = a_only + b_only
        r.shuffle(pool)
        na = len(a_only)
        shared = A & Bs
        sets[a] = shared | set(pool[:na])
        sets[b] = shared | set(pool[na:])
    return sets


def pairs_at(token_sets, n_tokens, N):
    w_index, r, c = {}, [], []
    for t, s in enumerate(token_sets):
        for w in s:
            r.append(t)
            c.append(w_index.setdefault(w, len(w_index)))
    B = sparse.csr_matrix((np.ones(len(r), dtype=np.int32), (r, c)), shape=(n_tokens, max(len(w_index), 1)))
    _, _, v = cooc(B)
    return int((v >= N).sum())


def run_condition(name, wallet_tokens, traders_wt, holders_wt, tokens, tok_index):
    n = len(tokens)
    counts = [len(v) for v in wallet_tokens.values()]
    res = {"condition": name,
           "a_wallets": {"distinct": len(counts), "on_2plus": sum(c >= 2 for c in counts),
                         "on_5plus": sum(c >= 5 for c in counts), "on_20plus": sum(c >= 20 for c in counts)}}
    B, _ = incidence(wallet_tokens, tok_index)
    res["b_links"], labels_by_N = [], {}
    for N in NS:
        m, lab = link_metrics(B, n, N)
        res["b_links"].append(m)
        labels_by_N[N] = lab
    real3 = next(m["linked_pairs"] for m in res["b_links"] if m["N"] == 3)
    token_sets = [set() for _ in tokens]
    for w, ts in wallet_tokens.items():
        for t in ts:
            token_sets[tok_index[t]].add(w)
    shuffled = []
    for k in range(SHUFFLES):
        s = curveball(token_sets, CURVEBALL_TRADES, random.Random(1000 + k))
        shuffled.append(pairs_at(s, n, 3))
    res["c_chance_N3"] = {"real_linked_pairs": real3, "shuffled_mean": round(float(np.mean(shuffled)), 1),
                          "shuffled_min": int(min(shuffled)), "shuffled_max": int(max(shuffled)),
                          "shuffled_runs": shuffled}
    res["d_traders_only_N3"], _ = link_metrics(incidence(traders_wt, tok_index)[0], n, 3)
    res["d_holders_only_N3"], _ = link_metrics(incidence(holders_wt, tok_index)[0], n, 3)
    return res, labels_by_N


def main():
    sample, tokens, edges, labels, status, per_token, pool_addrs = load()
    n = len(tokens)
    tok_index = {t: k for k, t in enumerate(tokens)}
    sample_by = {r["address"]: r for r in sample}

    # STEP 2 summary
    s2 = cg.load("step2/log.json")
    step2 = {"tokens": n,
             "returned_traders": sum(1 for v in per_token.values() if v["traders"]),
             "returned_holders": sum(1 for v in per_token.values() if v["holders"]),
             "returned_both": sum(1 for v in per_token.values() if v["traders"] and v["holders"]),
             "returned_neither": sum(1 for v in per_token.values() if not v["traders"] and not v["holders"]),
             "traders_status": dict(status["traders"]), "holders_status": dict(status["holders"]),
             "step2_log": {k: v for k, v in s2.items() if k != "non_200"} if s2 else None}

    # STEP 3
    all_wallets = set(edges["traders"]) | set(edges["holders"])
    combined_all = {w: edges["traders"].get(w, set()) | edges["holders"].get(w, set()) for w in all_wallets}
    label_drop = {w for w in all_wallets if any(NON_PERSON.search(l.split("=", 1)[1]) for l in labels.get(w, ()))}
    pool_drop = (all_wallets & pool_addrs) - label_drop
    drop = label_drop | pool_drop
    label_values = collections.Counter(l for w in all_wallets for l in labels.get(w, ()))
    dropped_label_values = collections.Counter(l for w in label_drop for l in labels.get(w, ()))
    kept = {w: ts for w, ts in combined_all.items() if w not in drop}
    hub_cut = 0.01 * n
    hubs = {w for w, ts in kept.items() if len(ts) > hub_cut}
    top30 = sorted(combined_all.items(), key=lambda kv: (-len(kv[1]), kv[0]))[:30]
    step3 = {"distinct_addresses_before_drop": len(all_wallets),
             "dropped_by_label": len(label_drop), "dropped_as_api_pool_address": len(pool_drop),
             "label_values_seen": label_values.most_common(),
             "label_values_dropped": dropped_label_values.most_common(),
             "hub_threshold_tokens_gt": hub_cut, "hubs": len(hubs),
             "top30": [{"wallet": w, "tokens": len(ts), "as_trader": len(edges["traders"].get(w, ())),
                        "as_holder": len(edges["holders"].get(w, ())),
                        "labels": sorted(labels.get(w, ())), "dropped": w in drop, "hub": w in hubs}
                       for w, ts in top30]}

    def filt(d, exclude):
        return {w: ts for w, ts in d.items() if w not in exclude and ts}

    conds = {}
    for name, excl in (("hubs_kept", drop), ("hubs_removed", drop | hubs)):
        res, labs = run_condition(name, filt(combined_all, excl), filt(edges["traders"], excl),
                                  filt(edges["holders"], excl), tokens, tok_index)
        conds[name] = (res, labs)
        print(name, json.dumps(res["b_links"]), res["c_chance_N3"]["real_linked_pairs"],
              res["c_chance_N3"]["shuffled_mean"], flush=True)

    # STEP 5
    hr = filt(combined_all, drop | hubs)
    lab3 = conds["hubs_removed"][1][3]
    comp = collections.defaultdict(list)
    for t, k in zip(tokens, lab3):
        comp[int(k)].append(t)
    groups = sorted([g for g in comp.values() if 2 <= len(g) <= n / 2], key=len, reverse=True)[:5]
    excluded_big = [len(g) for g in comp.values() if len(g) > n / 2]
    tok_wallets = collections.defaultdict(set)
    for w, ts in hr.items():
        for t in ts:
            tok_wallets[t].add(w)
    step5 = {"excluded_groups_over_half": excluded_big, "groups": []}
    for gi, g in enumerate(groups, 1):
        gset = set(g)
        within = collections.Counter(w for t in g for w in tok_wallets[t])
        shared = [(w, c) for w, c in within.items() if c >= 2]
        shared.sort(key=lambda x: (-x[1], x[0]))
        trows, devs = [], collections.Counter()
        for t in sorted(g, key=lambda a: sample_by[a]["first_pool_created_at"]):
            info = cg.load(f"step5_token_info/{t}.json")
            if not info:
                s, b = cg.get(f"/onchain/networks/solana/tokens/{t}/info")
                info = {"status": s, "body": b}
                cg.save(f"step5_token_info/{t}.json", info)
            a = (info["body"].get("data") or {}).get("attributes", {}) if info["status"] == 200 and isinstance(
                info["body"], dict) else {}
            lp = a.get("launchpad_details") or sample_by[t].get("launchpad_details")
            dev = a.get("developer_address")
            if dev:
                devs[dev] += 1
            trows.append({"address": t, "name": a.get("name") or sample_by[t].get("name"),
                          "symbol": a.get("symbol") or sample_by[t].get("symbol"),
                          "first_pool_created_at": sample_by[t]["first_pool_created_at"],
                          "sampled_pool_dex": sample_by[t]["sampled_pool_dex"],
                          "launchpad_details": lp, "developer_address": dev,
                          "token_info_status": info["status"]})
        step5["groups"].append({
            "group": gi, "size": len(g), "tokens": trows,
            "shared_wallets": [{"wallet": w, "tokens_in_group": c, "tokens_in_sample": len(hr[w])}
                               for w, c in shared],
            "developer_addresses": {"tokens_with_dev_address": sum(devs.values()),
                                    "distinct_dev_addresses": len(devs), "most_common": devs.most_common(3)}})

    # STEP 6
    s1 = cg.load("step1/log.json")
    secs = s2["elapsed_seconds"] if s2 else None
    s1_calls = s1["api_calls"]["total"] if s1 else None
    per_tok = secs / n if secs else None
    step6 = {"step2_elapsed_seconds": secs, "seconds_per_token_step2": round(per_tok, 3) if per_tok else None,
             "step1_calls": s1_calls, "step1_calls_per_token": round(s1_calls / n, 3) if s1_calls else None,
             "step2_calls_per_token": 2,
             "hours_for_50000_tokens_step2": round(50000 * per_tok / 3600, 2) if per_tok else None,
             "calls_for_50000_tokens_step2": 100000,
             "calls_for_50000_tokens_step1_scaled": round(50000 * s1_calls / n) if s1_calls else None}

    out = {"step2": step2, "step3": step3,
           "step4": {k: v[0] for k, v in conds.items()}, "step5": step5, "step6": step6,
           "extra_calls_this_script": cg.calls}
    cg.save("analysis.json", out)
    print(json.dumps(step2, indent=1))
    print(json.dumps({k: v for k, v in step3.items() if k not in ("top30", "label_values_seen")}, indent=1)[:3000])
    print(json.dumps(step6, indent=1))


if __name__ == "__main__":
    main()
