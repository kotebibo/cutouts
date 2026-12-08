"""STEP 2: top traders (50) and top holders (40) for every sampled token.

/onchain/networks/solana/tokens/{a}/top_traders?traders=50&include_address_label=true
/onchain/networks/solana/tokens/{a}/top_holders?holders=40
Global limit 180 calls/min (cg.RATE_PER_MIN). Raw responses saved to raw/traders/ and raw/holders/;
a token whose file already exists with HTTP 200 is not fetched again. 429 -> wait and retry (cg.get);
other errors recorded. /key before and after.
"""
import concurrent.futures as cf
import json
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import cg  # noqa: E402


def key_usage(tag):
    s, b = cg.get("/key")
    safe = {k: v for k, v in b.items() if "key" not in k.lower() or "rate_limit" in k.lower()} \
        if isinstance(b, dict) else b
    cg.save(f"step2/key_{tag}.json", {"status": s, "body": safe})
    return safe


def fetch(kind, addr):
    rel = f"{kind}/{addr}.json"
    old = cg.load(rel)
    if old and old.get("status") == 200:
        return kind, addr, 200, "cached"
    if kind == "traders":
        path, params = f"/onchain/networks/solana/tokens/{addr}/top_traders", {"traders": 50,
                                                                              "include_address_label": "true"}
    else:
        path, params = f"/onchain/networks/solana/tokens/{addr}/top_holders", {"holders": 40}
    s, b = cg.get(path, params)
    cg.save(rel, {"status": s, "params": params, "body": b})
    return kind, addr, s, None


def main():
    sample = cg.load("sample.json")
    before = key_usage("before")
    t0 = time.time()
    results = []
    jobs = [(k, r["address"]) for r in sample for k in ("traders", "holders")]
    with cf.ThreadPoolExecutor(max_workers=4) as ex:
        futs = [ex.submit(fetch, k, a) for k, a in jobs]
        for i, f in enumerate(cf.as_completed(futs), 1):
            results.append(f.result())
            if i % 250 == 0:
                print(f"{i}/{len(jobs)} done, {time.time() - t0:.0f}s", flush=True)
    elapsed = time.time() - t0
    after = key_usage("after")
    fails = [{"kind": k, "address": a, "status": s} for k, a, s, _ in results if s != 200]
    out = {"tokens": len(sample), "jobs": len(jobs), "elapsed_seconds": round(elapsed, 1),
           "calls_made_this_run": cg.calls, "key_before": before, "key_after": after,
           "non_200": fails}
    cg.save("step2/log.json", out)
    print(json.dumps({k: v for k, v in out.items() if k != "non_200"}, indent=1))
    print("non-200 responses:", len(fails))


if __name__ == "__main__":
    main()
