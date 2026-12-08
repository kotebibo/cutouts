"""Checks on the sample's timing (no API calls). Writes raw/extra_checks.json.

1. Minutes between each sampled pool's creation and the newest edge of its 6-hour age window
   (edge = run time - h hours; megafilter page 1 sorted pool_created_at_desc returns the newest pools).
2. Spread (max - min creation time) of the sampled tokens inside each window.
3. For linked pairs at N = 3 (hubs kept / removed): share whose two tokens came from the same window,
   and share whose first pools were created within 60 minutes of each other.
"""
import collections
import datetime as dt
import json
import pathlib
import statistics
import sys

import numpy as np
from scipy import sparse

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import cg  # noqa: E402
import step3_6_analyze as an  # noqa: E402


def ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def pct(xs, p):
    xs = sorted(xs)
    return xs[min(len(xs) - 1, int(round(p / 100 * (len(xs) - 1))))]


log = cg.load("step1/log.json")
run_at = ts(log["run_at_utc"])
sample, tokens, edges, labels, status, per_token, pool_addrs = an.load()
by = {r["address"]: r for r in sample}

offsets = []
for r in sample:
    edge = run_at - dt.timedelta(hours=r["window_h"])
    offsets.append((edge - ts(r["sampled_pool_created_at"])).total_seconds() / 60)
spread = []
win = collections.defaultdict(list)
for r in sample:
    win[r["window_h"]].append(ts(r["sampled_pool_created_at"]))
for h, lst in win.items():
    if len(lst) >= 2:
        spread.append((max(lst) - min(lst)).total_seconds() / 60)

all_w = set(edges["traders"]) | set(edges["holders"])
combined = {w: edges["traders"].get(w, set()) | edges["holders"].get(w, set()) for w in all_w}
drop = {w for w in all_w if any(an.NON_PERSON.search(l.split("=", 1)[1]) for l in labels.get(w, ()))}
kept = {w: t for w, t in combined.items() if w not in drop}
hubs = {w for w, t in kept.items() if len(t) > 0.01 * len(tokens)}
tok_index = {t: k for k, t in enumerate(tokens)}
out = {"offset_minutes_from_window_edge": {"median": round(statistics.median(offsets), 1),
                                           "p90": round(pct(offsets, 90), 1), "max": round(max(offsets), 1),
                                           "min": round(min(offsets), 1)},
       "within_window_creation_spread_minutes": {"median": round(statistics.median(spread), 1),
                                                 "p90": round(pct(spread, 90), 1), "max": round(max(spread), 1)},
       "first_pool_differs_from_sampled_pool": sum(1 for r in sample
                                                   if r["first_pool_created_at"] != r["sampled_pool_created_at"])}
for name, excl in (("hubs_kept", drop), ("hubs_removed", drop | hubs)):
    wt = {w: t for w, t in combined.items() if w not in excl and t}
    B, _ = an.incidence(wt, tok_index)
    i, j, v = an.cooc(B)
    sel = v >= 3
    i, j = i[sel], j[sel]
    same = sum(1 for a, b in zip(i, j) if by[tokens[a]]["window_h"] == by[tokens[b]]["window_h"])
    near = sum(1 for a, b in zip(i, j)
               if abs((ts(by[tokens[a]]["first_pool_created_at"]) - ts(by[tokens[b]]["first_pool_created_at"]))
                      .total_seconds()) <= 3600)
    n = len(i)
    out[f"N3_{name}"] = {"linked_pairs": int(n), "same_window_pairs": same,
                         "same_window_share": round(same / n, 4) if n else None,
                         "first_pools_within_60min_pairs": near,
                         "first_pools_within_60min_share": round(near / n, 4) if n else None}
total_pairs = len(tokens) * (len(tokens) - 1) // 2
same_window_possible = sum(len(v) * (len(v) - 1) // 2 for v in collections.Counter(
    r["window_h"] for r in sample).values() for v in [range(v)])
out["all_token_pairs"] = total_pairs
out["all_token_pairs_same_window"] = same_window_possible
out["all_token_pairs_same_window_share"] = round(same_window_possible / total_pairs, 5)
cg.save("extra_checks.json", out)
print(json.dumps(out, indent=1))
