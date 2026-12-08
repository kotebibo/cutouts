"""Spread of the Step 1 sample by first-pool age and by DEX / launchpad. Writes raw/step1/spread.json."""
import collections
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import cg  # noqa: E402

sample = cg.load("sample.json")
cands = cg.load("step1/candidates_all.json")
log = cg.load("step1/log.json")

age_buckets = [(7, 14), (14, 21), (21, 30), (30, 45), (45, 60), (60, 75), (75, 90.01)]
age = collections.Counter()
for r in sample:
    d = r["first_pool_age_days"]
    for lo, hi in age_buckets:
        if lo <= d < hi:
            age[f"{lo}-{int(hi)} days"] += 1
            break
    else:
        age["outside"] += 1

dex = collections.Counter(r.get("sampled_pool_dex") for r in sample)
lp_present = sum(1 for r in sample if r.get("launchpad_details"))
lp_grad = collections.Counter(
    (r.get("launchpad_details") or {}).get("graduation_percentage") == 100 for r in sample if r.get("launchpad_details"))
vol = [float(r["volume_usd_h24"]) for r in sample if r.get("volume_usd_h24") not in (None, "")]
vol_buckets = collections.Counter()
for v in vol:
    k = ("0" if v == 0 else "<100" if v < 100 else "100-1k" if v < 1e3 else "1k-10k" if v < 1e4
         else "10k-100k" if v < 1e5 else ">=100k")
    vol_buckets[k] += 1
megafilter_calls = sum(1 for c in log["calls"] if c["tag"] == "megafilter")
pools_returned = 0
for f in (cg.RAW / "step1" / "megafilter").glob("*.json"):
    b = json.loads(f.read_text(encoding="utf-8"))["body"]
    pools_returned += len(b.get("data", [])) if isinstance(b, dict) else 0
windows_full = sum(1 for f in (cg.RAW / "step1" / "megafilter").glob("*.json")
                   if len((json.loads(f.read_text(encoding="utf-8"))["body"] or {}).get("data", [])) == 20)
per_window = collections.Counter(r["window_h"] for r in sample)
out = {
    "megafilter_calls": megafilter_calls, "megafilter_pools_returned": pools_returned,
    "windows_returning_full_page_20": windows_full,
    "candidates": len(cands), "candidates_dropped_first_pool_outside_7_90d": sum(1 for r in cands if not r["keep"]),
    "candidates_not_found_in_tokens_multi": sum(1 for r in cands if not r.get("in_tokens_multi")),
    "sample": len(sample),
    "sample_first_pool_age_min_days": min(r["first_pool_age_days"] for r in sample),
    "sample_first_pool_age_max_days": max(r["first_pool_age_days"] for r in sample),
    "sample_by_age": {f"{lo}-{int(hi)} days": age.get(f"{lo}-{int(hi)} days", 0) for lo, hi in age_buckets},
    "sample_first_pool_differs_from_sampled_pool": sum(
        1 for r in sample if r["first_pool_created_at"] != r["sampled_pool_created_at"]),
    "sample_by_sampled_pool_dex": dex.most_common(),
    "sample_with_launchpad_details_in_tokens_multi": lp_present,
    "launchpad_details_graduated_100pct": lp_grad.get(True, 0),
    "sample_by_volume_usd_h24": vol_buckets.most_common(), "sample_volume_missing": len(sample) - len(vol),
    "sample_tokens_per_window_min": min(per_window.values()), "sample_tokens_per_window_max": max(per_window.values()),
    "windows_with_sampled_tokens": len(per_window),
}
cg.save("step1/spread.json", out)
print(json.dumps(out, indent=1))
