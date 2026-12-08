"""Shared paths and helpers for the full token-map analysis (research/mapfull.md).

Memory rule: no dense token x token or token x wallet matrices anywhere; only scipy.sparse
structures and index arrays. Every step records its runtime and the process peak working set.
"""
import json
import os
import pathlib
import re
import time

import psutil

ROOT = pathlib.Path(__file__).resolve().parents[1]   # repository root (was a fixed D:\gecko path)
RAW = ROOT / "data" / "raw"
DER = ROOT / "data" / "derived"
REPORT = ROOT / "research" / "mapfull.md"
OLD = ROOT / "research" / "maptest" / "raw"          # first test (2,000 tokens)
ENV = ROOT / ".env.local"
DER.mkdir(parents=True, exist_ok=True)

# Same label rule as research/maptest (step3_6_analyze.NON_PERSON): generic pool / exchange /
# contract words only, matched against every label value a wallet carries.
NON_PERSON = re.compile(r"\b(lp|pool|amm|liquidity|vault|authority|program|contract|router|exchange|cex)\b", re.I)
HUB_SHARE = 0.01          # hub = wallet on more than 1% of tokens
MIN_SHARED = 3            # link needs >= 3 shared non-hub wallets
SEEDS = list(range(10))   # Louvain seeds
STABLE_MIN_RUNS = 8       # "stably together" = same community in >= 8 of 10 runs
CORE_MIN = 5              # stable cores reported / coloured: 5+ tokens


def save_json(name, obj):
    p = DER / name
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(json.dumps(obj, indent=1, default=str), encoding="utf-8")
    os.replace(tmp, p)


def load_json(name):
    p = DER / name
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None


def peak_mb():
    mi = psutil.Process().memory_info()
    return round(getattr(mi, "peak_wset", getattr(mi, "rss", 0)) / 2**20, 1)


class Step:
    """Context manager: records wall time and peak memory of one step into data/derived/runlog.json."""

    def __init__(self, name):
        self.name = name

    def __enter__(self):
        self.t0 = time.time()
        print(f"[{self.name}] start", flush=True)
        return self

    def __exit__(self, *exc):
        log = load_json("runlog.json") or {}
        log[self.name] = {"seconds": round(time.time() - self.t0, 1), "peak_mb": peak_mb(),
                          "finished_at": time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime()) + " UTC",
                          "ok": exc[0] is None}
        save_json("runlog.json", log)
        print(f"[{self.name}] done in {log[self.name]['seconds']} s, peak {log[self.name]['peak_mb']} MB", flush=True)
        return False


def api_key():
    for line in ENV.read_text(encoding="utf-8").splitlines():
        if line.strip().startswith("COINGECKO_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise SystemExit("COINGECKO_API_KEY not found in .env.local")
