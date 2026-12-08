"""CoinGecko Pro API helper for the token-map test.

- Key is read from D:\\gecko\\.env.local (COINGECKO_API_KEY=...), sent only as the x-cg-pro-api-key
  header, never printed or written anywhere.
- Thread-safe global rate limit: at most RATE_PER_MIN requests per minute (default 180 < 200).
- HTTP 429: wait and retry. Other errors are returned to the caller to record.
"""
import json
import pathlib
import threading
import time

import requests

ROOT = pathlib.Path(__file__).resolve().parent.parent            # research/maptest
RAW = ROOT / "raw"
BASE = "https://pro-api.coingecko.com/api/v3"
ENV = pathlib.Path(r"D:\gecko\.env.local")
RATE_PER_MIN = 180

_lock = threading.Lock()
_next_slot = [0.0]
_key = [None]
calls = {"total": 0, "http_429": 0}


def _load_key():
    for line in ENV.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line.startswith("COINGECKO_API_KEY="):
            v = line.split("=", 1)[1].strip().strip('"').strip("'")
            if v:
                return v
    raise SystemExit("COINGECKO_API_KEY not found in .env.local")


def key():
    if _key[0] is None:
        _key[0] = _load_key()
    return _key[0]


def _wait_slot():
    gap = 60.0 / RATE_PER_MIN
    with _lock:
        now = time.monotonic()
        slot = max(now, _next_slot[0])
        _next_slot[0] = slot + gap
    delay = slot - time.monotonic()
    if delay > 0:
        time.sleep(delay)


def get(path, params=None, max_429_retries=6):
    """Returns (status, body). status -1 = network error. Never exposes the key."""
    k = key()
    for attempt in range(max_429_retries + 1):
        _wait_slot()
        with _lock:
            calls["total"] += 1
        try:
            r = requests.get(BASE + path, params=params or {},
                             headers={"accept": "application/json", "x-cg-pro-api-key": k}, timeout=60)
        except requests.RequestException as e:
            return -1, f"network error: {type(e).__name__}"
        if r.status_code == 429:
            with _lock:
                calls["http_429"] += 1
            time.sleep(min(60, 10 * (attempt + 1)))
            continue
        try:
            return r.status_code, r.json()
        except ValueError:
            return r.status_code, r.text[:500]
    return 429, "HTTP 429 retries exhausted"


def save(rel, obj):
    p = RAW / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj), encoding="utf-8")
    return p


def load(rel):
    p = RAW / rel
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None
