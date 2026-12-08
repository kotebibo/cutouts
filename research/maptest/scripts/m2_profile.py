"""maptest2 STEPS 3-4: profile the 30 largest communities of the main run; timing control.

Only API calls: /onchain/networks/solana/tokens/{a}/info, hard cap MAX_INFO_CALLS new calls
(responses cached in raw/step5_token_info/, shared with the first analysis).
Allocation when the communities hold more tokens than the cap allows:
  all tokens of communities ranked 5..30 first; the remaining budget split evenly across the
  4 largest communities, random tokens (seed 42). Coverage is reported per community.
Writes raw/m2/profile.json.
"""
import collections
import datetime as dt
import difflib
import itertools
import json
import pathlib
import random
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import cg  # noqa: E402

MAX_INFO_CALLS = 400
TOP = 30
NEAR = 0.8
info_calls = {"new": 0, "cached": 0, "non_200": []}


def ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def norm(name):
    return re.sub(r"[^0-9a-z]", "", (name or "").casefold())


def token_info(t, allow_new):
    rel = f"step5_token_info/{t}.json"
    d = cg.load(rel)
    if d:
        info_calls["cached"] += 1
        return d
    if not allow_new or info_calls["new"] >= MAX_INFO_CALLS:
        return None
    s, b = cg.get(f"/onchain/networks/solana/tokens/{t}/info")
    info_calls["new"] += 1
    d = {"status": s, "body": b}
    cg.save(rel, d)
    if s != 200:
        info_calls["non_200"].append({"token": t, "status": s})
    return d


def suffix(addr):
    for sfx in ("pump", "bonk", "BAGS", "moon", "daos"):
        if addr.endswith(sfx):
            return sfx
    return "other"


def main():
    L = cg.load("m2/louvain_all_wallets.json")
    G = cg.load("m2/graph_all_wallets.json")
    sample = {r["address"]: r for r in cg.load("sample.json")}
    tokens = L["tokens"]
    lab = L["main_run_labels"]
    comm = collections.defaultdict(list)
    for t, k in zip(tokens, lab):
        comm[k].append(t)
    ranked = sorted(comm.values(), key=lambda c: (-len(c), min(c)))[:TOP]

    # --- token info allocation
    rng = random.Random(42)
    cached = {p.stem for p in (cg.RAW / "step5_token_info").glob("*.json")}
    want_all = [t for c in ranked[4:] if len(c) >= 2 for t in c if t not in cached]
    budget = MAX_INFO_CALLS - len(want_all)
    big = [c for c in ranked[:4]]
    per_big = max(budget // max(len(big), 1), 0)
    want_big = []
    for c in big:
        unc = [t for t in c if t not in cached]
        want_big.extend(rng.sample(unc, min(per_big, len(unc))))
    plan = want_all + want_big
    # Guard: once raw/m2/profile.json exists (the first run spent the 400-call budget), never call again.
    allow_new = not (cg.RAW / "m2" / "profile.json").exists()
    for t in plan:
        token_info(t, allow_new=allow_new)

    weight = G["wallet_weight"]
    wtok = {w: set(ts_) for w, ts_ in G["wallet_tokens"].items()}
    tok_w = collections.defaultdict(set)
    for w, ts_ in wtok.items():
        for t in ts_:
            tok_w[t].add(w)

    profiles = []
    for rank, c in enumerate(ranked, 1):
        cset = set(c)
        n = len(c)
        p = {"rank": rank, "tokens": n}
        # developer addresses (only tokens with token info available)
        devs, covered, no_dev = collections.Counter(), 0, 0
        for t in c:
            d = token_info(t, allow_new=False)
            if d and d["status"] == 200 and isinstance(d["body"], dict):
                covered += 1
                dev = ((d["body"].get("data") or {}).get("attributes") or {}).get("developer_address")
                if dev:
                    devs[dev] += 1
                else:
                    no_dev += 1
        p["dev"] = {"tokens_with_token_info": covered, "with_dev_address": sum(devs.values()),
                    "without_dev_address": no_dev, "distinct_dev_addresses": len(devs),
                    "dev_addresses_on_2plus_tokens": sum(1 for v in devs.values() if v >= 2),
                    "max_tokens_one_dev": max(devs.values()) if devs else 0}
        # timing
        times = sorted(ts(sample[t]["first_pool_created_at"]) for t in c)
        p["created_earliest"] = times[0].isoformat()[:16]
        p["created_latest"] = times[-1].isoformat()[:16]
        if n >= 2:
            far = sum(1 for a, b in itertools.combinations(times, 2) if abs((b - a).total_seconds()) > 86400)
            p["pairs"] = n * (n - 1) // 2
            p["share_pairs_gt_24h_apart"] = round(far / p["pairs"], 4)
        # DEX / launchpad
        p["dex_mix"] = collections.Counter(sample[t]["sampled_pool_dex"] for t in c).most_common()
        p["mint_suffix_mix"] = collections.Counter(suffix(t) for t in c).most_common()
        lp = [sample[t].get("launchpad_details") for t in c]
        p["launchpad_details_present"] = sum(1 for x in lp if x)
        p["launchpad_graduated_100"] = sum(1 for x in lp if x and x.get("graduation_percentage") == 100)
        # names
        names = {t: norm(sample[t].get("name")) for t in c}
        groups = collections.defaultdict(list)
        for t, nm in names.items():
            if nm:
                groups[nm].append(t)
        dup_sets = {nm: ts_ for nm, ts_ in groups.items() if len(ts_) >= 2}
        p["exact_duplicate_names"] = {"distinct_names_repeated": len(dup_sets),
                                      "tokens_with_repeated_name": sum(len(v) for v in dup_sets.values()),
                                      "examples": sorted(((sample[v[0]].get('name'), len(v)) for v in dup_sets.values()),
                                                         key=lambda x: -x[1])[:5]}
        uniq = sorted(groups)
        near_tokens, near_pairs = set(), 0
        for a, b in itertools.combinations(uniq, 2):
            if abs(len(a) - len(b)) > max(len(a), len(b)) * (1 - NEAR):
                continue
            if difflib.SequenceMatcher(None, a, b).ratio() >= NEAR:
                near_pairs += 1
                near_tokens.update(groups[a])
                near_tokens.update(groups[b])
        p["near_duplicate_names"] = {"name_pairs_ratio_ge_0.8": near_pairs, "tokens_involved": len(near_tokens)}
        # top wallets by total weight inside the community
        inside = collections.Counter(w for t in c for w in tok_w.get(t, ()))
        tw = sorted(((w, weight[w] * k, k) for w, k in inside.items() if k >= 2), key=lambda x: (-x[1], x[0]))[:10]
        p["top_wallets"] = [{"wallet": w, "weight": round(weight[w], 4), "total_weight": round(x, 3),
                             "tokens_inside": k, "tokens_outside": len(wtok[w]) - k} for w, x, k in tw]
        profiles.append(p)

    # --- STEP 4: timing control
    first = [ts(sample[t]["first_pool_created_at"]) for t in tokens]

    def shares(pairs):
        n = h1 = h24 = d7 = 0
        for i, j in pairs:
            dtm = abs((first[i] - first[j]).total_seconds())
            n += 1
            h1 += dtm <= 3600
            h24 += dtm <= 86400
            d7 += dtm > 7 * 86400
        return {"pairs": n, "within_1h": round(h1 / n, 4), "within_24h": round(h24 / n, 4),
                "more_than_7d": round(d7 / n, 4)} if n else None

    timing = {"links_all_wallets": shares((l[0], l[1]) for l in G["links"])}
    Gh = cg.load("m2/graph_hubs_removed.json")
    timing["links_hubs_removed"] = shares((l[0], l[1]) for l in Gh["links"])
    timing["all_token_pairs_baseline"] = shares(itertools.combinations(range(len(tokens)), 2))
    comm_sizes = [len(c) for c in ranked]
    out = {"main_run_seed": L["main_run_seed"], "top30_sizes": comm_sizes, "profiles": profiles,
           "timing": timing, "token_info_plan": {"planned_new": len(plan), "budget": MAX_INFO_CALLS,
                                                  "per_big_community": per_big},
           "token_info_calls": info_calls, "api_calls_total": cg.calls}
    cg.save("m2/profile.json", out)
    print(json.dumps({"sizes": comm_sizes, "timing": timing, "info": info_calls, "plan": out["token_info_plan"]},
                     indent=1))
    for p in profiles[:21]:
        print(p["rank"], p["tokens"], p["dev"], p.get("share_pairs_gt_24h_apart"), p["dex_mix"][:3],
              p["exact_duplicate_names"]["tokens_with_repeated_name"], p["near_duplicate_names"])


if __name__ == "__main__":
    main()
