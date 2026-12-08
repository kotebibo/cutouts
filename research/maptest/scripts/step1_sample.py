"""STEP 1: sample 2,000 distinct Solana tokens whose first pool is 7-90 days old.

1. Exclusion list: wSOL mint + Solana addresses of every coin in CoinGecko's `stablecoins` category
   (/coins/categories/list, /coins/markets?category=stablecoins, /coins/list?include_platform=true).
2. /onchain/pools/megafilter?networks=solana&pool_created_hour_min=h&pool_created_hour_max=h+6
   &sort=pool_created_at_desc&include=base_token,quote_token,dex  for h = 168, 174, ..., 2154
   (332 six-hour age windows, no volume/liquidity filters). Page 1 first; page 2 only if short.
   Candidate token = base token, or the quote token if the base is excluded.
3. Up to PER_WINDOW random candidates per window (seed 42), skipping tokens already taken.
4. First-pool check: /onchain/networks/solana/tokens/multi/{<=50}?include=top_pools.
   first_pool_created_at = earliest of the sampled pool and the returned top pools.
   Keep tokens with first-pool age in [168 h, 2160 h].
5. Random 2,000 of the survivors (seed 42).
"""
import collections
import datetime as dt
import json
import random
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import cg  # noqa: E402

WSOL = "So11111111111111111111111111111111111111112"
H_MIN, H_MAX, STEP = 168, 2160, 6
PER_WINDOW = 8
TARGET = 2000
RUN_AT = dt.datetime.now(dt.timezone.utc)
log = {"run_at_utc": RUN_AT.isoformat(), "calls": [], "failures": []}


def call(tag, path, params=None):
    s, b = cg.get(path, params)
    log["calls"].append({"tag": tag, "path": path, "params": params, "status": s})
    if s != 200:
        log["failures"].append({"tag": tag, "path": path, "params": params, "status": s,
                                "error": b if isinstance(b, str) else json.dumps(b)[:300]})
    return s, b


def exclusion_list():
    s, cats = call("categories", "/coins/categories/list")
    cg.save("step1/categories_list.json", {"status": s, "body": cats})
    cat_ids = [c["category_id"] for c in cats if c.get("category_id") == "stablecoins"] if s == 200 else []
    ids = set()
    for cid in cat_ids:
        page = 1
        while True:
            s, m = call("stable_markets", "/coins/markets",
                        {"vs_currency": "usd", "category": cid, "per_page": 250, "page": page})
            cg.save(f"step1/stable_markets_p{page}.json", {"status": s, "body": m})
            if s != 200 or not m:
                break
            ids.update(x["id"] for x in m)
            if len(m) < 250:
                break
            page += 1
    s, lst = call("coins_list", "/coins/list", {"include_platform": "true"})
    cg.save("step1/coins_list_platforms.json", {"status": s, "body": lst})
    addrs = {WSOL}
    if s == 200:
        for c in lst:
            if c["id"] in ids:
                a = (c.get("platforms") or {}).get("solana")
                if a:
                    addrs.add(a)
    return addrs, len(ids)


def tok(rel):
    return rel["data"]["id"].split("_", 1)[1] if rel and rel.get("data") else None


def fetch_windows(page):
    out = {}
    for h in range(H_MIN, H_MAX, STEP):
        params = {"networks": "solana", "pool_created_hour_min": h, "pool_created_hour_max": h + STEP,
                  "sort": "pool_created_at_desc", "include": "base_token,quote_token,dex", "page": page}
        s, b = call("megafilter", "/onchain/pools/megafilter", params)
        cg.save(f"step1/megafilter/h{h:04d}_p{page}.json", {"status": s, "params": params, "body": b})
        out[h] = b.get("data", []) if s == 200 and isinstance(b, dict) else []
    return out


def first_pool_check(cands):
    info = {}
    addrs = list(cands)
    for i in range(0, len(addrs), 50):
        chunk = addrs[i:i + 50]
        s, b = call("tokens_multi", "/onchain/networks/solana/tokens/multi/" + ",".join(chunk),
                    {"include": "top_pools"})
        cg.save(f"step1/tokens_multi/{i // 50:03d}.json", {"status": s, "body": b})
        if s != 200:
            continue
        pools = {p["id"]: p for p in b.get("included", []) if p.get("type") == "pool"}
        for d in b.get("data", []):
            a = d["attributes"]
            tp = [pools[r["id"]] for r in (d.get("relationships", {}).get("top_pools", {}).get("data") or [])
                  if r["id"] in pools]
            created = [p["attributes"].get("pool_created_at") for p in tp if p["attributes"].get("pool_created_at")]
            info[a["address"]] = {
                "name": a.get("name"), "symbol": a.get("symbol"),
                "volume_usd_h24": a.get("volume_usd", {}).get("h24"),
                "launchpad_details": a.get("launchpad_details"),
                "top_pool_created": created,
                "top_pool_dexes": [((p.get("relationships") or {}).get("dex") or {}).get("data", {}).get("id")
                                   for p in tp],
            }
    return info


def main():
    rng = random.Random(42)
    excl, n_stable_ids = exclusion_list()
    log["excluded_addresses"] = len(excl)
    log["stablecoin_category_coin_ids"] = n_stable_ids
    taken = {}
    pages_used = []
    for page in (1, 2, 3):
        pages_used.append(page)
        windows = fetch_windows(page)
        new = {}
        for h, pools in windows.items():
            cands = []
            for p in pools:
                rel = p.get("relationships", {})
                base, quote = tok(rel.get("base_token")), tok(rel.get("quote_token"))
                t = base if base and base not in excl else (quote if quote and quote not in excl else None)
                if not t or t in taken or t in new or t in [c[0] for c in cands]:
                    continue
                cands.append((t, p))
            want = PER_WINDOW - sum(1 for v in taken.values() if v["window_h"] == h and v["keep"])
            for t, p in rng.sample(cands, min(len(cands), max(want, 0))):
                a = p["attributes"]
                new[t] = {"address": t, "window_h": h, "sampled_pool": a.get("address"),
                          "sampled_pool_name": a.get("name"),
                          "sampled_pool_created_at": a.get("pool_created_at"),
                          "sampled_pool_dex": ((p["relationships"].get("dex") or {}).get("data") or {}).get("id"),
                          "megafilter_page": page}
        info = first_pool_check(new)
        for t, rec in new.items():
            i = info.get(t)
            rec["in_tokens_multi"] = i is not None
            dates = [rec["sampled_pool_created_at"]] + (i["top_pool_created"] if i else [])
            first = min(d for d in dates if d)
            rec["first_pool_created_at"] = first
            age_h = (RUN_AT - dt.datetime.fromisoformat(first.replace("Z", "+00:00"))).total_seconds() / 3600
            rec["first_pool_age_days"] = round(age_h / 24, 2)
            if i:
                rec.update({k: i[k] for k in ("name", "symbol", "volume_usd_h24", "launchpad_details",
                                              "top_pool_dexes")})
            rec["keep"] = H_MIN <= age_h <= H_MAX
            taken[t] = rec
        kept = [r for r in taken.values() if r["keep"]]
        print(f"page {page}: candidates {len(taken)}, kept {len(kept)}", flush=True)
        if len(kept) >= TARGET:
            break
    kept = [r for r in taken.values() if r["keep"]]
    sample = rng.sample(kept, min(TARGET, len(kept)))
    sample.sort(key=lambda r: r["first_pool_created_at"])
    cg.save("step1/candidates_all.json", list(taken.values()))
    cg.save("sample.json", sample)
    log["pages_used"] = pages_used
    log["candidates"] = len(taken)
    log["candidates_kept_age_7_90"] = len(kept)
    log["sample_size"] = len(sample)
    log["api_calls"] = cg.calls
    cg.save("step1/log.json", log)
    print(json.dumps({k: v for k, v in log.items() if k not in ("calls",)}, indent=1)[:3000])


if __name__ == "__main__":
    main()
