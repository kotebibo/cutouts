"""Task 3 (out-of-time test): shared paths and helpers. No API calls anywhere in p3_*.

Every output goes to data/derived/oot/; nothing in data/derived/ itself is written (common.Step and common.save_json
write to data/derived/, so they are not used here).
"""
import json
import os
import pathlib
import sys
import time

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

OUT = C.DER / "oot"
OUT.mkdir(parents=True, exist_ok=True)

SPLIT = pd.Timestamp("2026-11-02T00:00:00Z")     # training = created before, test = created on or after
T0 = pd.Timestamp("2026-12-02T00:19:41Z")        # pull time
HUB_SHARE = C.HUB_SHARE                         # part 1 cutoff = 1% of tokens (500 of 50,000 in the full run)
ISLAND_SHARE = 0.05                             # part 1 exception: community under 5% of tokens (2,500 of 50,000)
PART2_MIN_K = 20
TOP_SHARE_MAX = 0.5
MIN_COMM = 10
LIMIT = 8_000_000                               # stop if a sampled link estimate is above this
SAMPLE_SEED = 7                                 # link-count sampling seed (as s2/r1b)
BOOT_SEED = 42                                  # bootstrap seed
BOOT_N = 2000


def save_json(name, obj):
    p = OUT / name
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(json.dumps(obj, indent=1, default=str), encoding="utf-8")
    os.replace(tmp, p)


def load_json(name):
    p = OUT / name
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None


def savez(name, **arrs):
    tmp = OUT / (name + ".tmp.npz")
    np.savez_compressed(tmp, **arrs)
    os.replace(tmp, OUT / name)


class Step:
    """Wall time and process peak working set of one step -> data/derived/oot/runlog.json."""

    def __init__(self, name):
        self.name = name

    def __enter__(self):
        self.t0 = time.time()
        print(f"[{self.name}] start", flush=True)
        return self

    def __exit__(self, *exc):
        log = load_json("runlog.json") or {}
        log[self.name] = {"seconds": round(time.time() - self.t0, 1), "peak_mb": C.peak_mb(),
                          "finished_at": time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()) + " UTC", "ok": exc[0] is None}
        save_json("runlog.json", log)
        print(f"[{self.name}] done in {log[self.name]['seconds']} s, peak {log[self.name]['peak_mb']} MB", flush=True)
        return False
