"""Shared CoinGecko Pro API helper for the kill tests.

The key is read from D:\\gecko\\.env (COINGECKO_API_KEY=...) and only ever sent as the
x-cg-pro-api-key header. It is never printed, logged or written to disk.
"""
import json
import pathlib
import time

import requests

ROOT = pathlib.Path(__file__).resolve().parent.parent          # research/killtests
PROJECT = ROOT.parent.parent                                    # D:\gecko
BASE = "https://pro-api.coingecko.com/api/v3"
MIN_GAP = 0.25                                                  # <= 4 req/s, well under Analyst 500 RPM
_last = [0.0]


def load_key():
    for p in (PROJECT / ".env", PROJECT / ".env.local", PROJECT / "research" / ".env"):
        if p.exists():
            for line in p.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if line.startswith("COINGECKO_API_KEY="):
                    v = line.split("=", 1)[1].strip().strip('"').strip("'")
                    if v:
                        return v
    raise SystemExit("COINGECKO_API_KEY not found in D:\\gecko\\.env")


_KEY = None


def cg_get(path, params=None, retries=3):
    """GET a Pro API path. Returns (status, json_or_text). Never exposes the key."""
    global _KEY
    if _KEY is None:
        _KEY = load_key()
    for attempt in range(retries):
        wait = MIN_GAP - (time.time() - _last[0])
        if wait > 0:
            time.sleep(wait)
        _last[0] = time.time()
        try:
            r = requests.get(BASE + path, params=params or {},
                             headers={"accept": "application/json", "x-cg-pro-api-key": _KEY},
                             timeout=60)
        except requests.RequestException as e:
            err = type(e).__name__
            if attempt == retries - 1:
                return -1, f"network error: {err}"
            time.sleep(2)
            continue
        if r.status_code == 429 and attempt < retries - 1:
            time.sleep(10)
            continue
        try:
            body = r.json()
        except ValueError:
            body = r.text[:500]
        return r.status_code, body
    return -1, "retries exhausted"


def save(rel, obj):
    p = ROOT / "raw" / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj, indent=1), encoding="utf-8")
    return p
