"""Shared API client for the fix round (research/mapfix.md).

- Key from D:\\gecko\\.env.local via common.api_key(); never printed or written.
- One rate limiter per process (calls/min given by the caller); all processes together are kept <= 400/min by the
  rates chosen in the part scripts (part A 350/min; the small parts share the rest and run one after another).
- 429 / 408 / timeouts / connection errors retried up to 3 times; every HTTP attempt is counted.
- Ledger: each part counts its calls in data/derived/api_calls_fix_parts/<part>.json (only that part's process writes
  it, atomically); data/derived/api_calls_fix.json is the aggregate across parts (rewritten from the part files).
  A part stops making calls at its own cap; the caps add up to <= 60,000.
- Raw responses: data/raw/<endpoint>/<key>.json (atomic), skipped when already saved.
"""
import datetime as dt
import json
import os
import pathlib
import sys
import threading
import time

import requests

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

BASE = "https://pro-api.coingecko.com/api/v3"
PARTS_DIR = C.DER / "api_calls_fix_parts"
PARTS_DIR.mkdir(parents=True, exist_ok=True)
TOTAL_CAP = 60_000


def _atomic_json(path, obj):
    tmp = path.with_suffix(path.suffix + f".{os.getpid()}.tmp")
    tmp.write_text(json.dumps(obj, indent=1, default=str), encoding="utf-8")
    os.replace(tmp, path)


def aggregate():
    parts = {}
    for p in sorted(PARTS_DIR.glob("*.json")):
        try:
            parts[p.stem] = json.loads(p.read_text(encoding="utf-8"))
        except ValueError:
            continue
    total = sum(v.get("calls", 0) for v in parts.values())
    out = {"cap_total": TOTAL_CAP, "calls_total": total,
           "parts": {k: {"calls": v.get("calls", 0), "cap": v.get("cap"), "statuses": v.get("statuses", {}),
                         "retries": v.get("retries", 0)} for k, v in parts.items()},
           "updated_at": dt.datetime.now(dt.timezone.utc).isoformat()}
    try:
        _atomic_json(C.DER / "api_calls_fix.json", out)
    except OSError:
        pass
    return out


class Client:
    def __init__(self, part, cap, rate_per_min):
        self.part, self.cap, self.gap = part, cap, 60.0 / rate_per_min
        self.path = PARTS_DIR / f"{part}.json"
        old = json.loads(self.path.read_text(encoding="utf-8")) if self.path.exists() else {}
        self.calls = old.get("calls", 0)
        self.statuses = old.get("statuses", {})
        self.retries = old.get("retries", 0)
        self.lock = threading.Lock()
        self.next_t = 0.0
        self.key = C.api_key()
        self._since_save = 0

    def save(self):
        with self.lock:
            obj = {"part": self.part, "cap": self.cap, "calls": self.calls, "statuses": self.statuses, "retries": self.retries,
                   "updated_at": dt.datetime.now(dt.timezone.utc).isoformat()}
        _atomic_json(self.path, obj)
        aggregate()

    def _slot(self):
        with self.lock:
            t = max(time.time(), self.next_t)
            self.next_t = t + self.gap
        time.sleep(max(0.0, t - time.time()))

    def get(self, path, params=None):
        """-> (status, body). status None = cap reached / no response after retries."""
        last = (None, "no response")
        for attempt in range(4):
            with self.lock:
                if self.calls >= self.cap:
                    return None, "cap reached"
                self.calls += 1
                self._since_save += 1
                if attempt:
                    self.retries += 1
                save_now = self._since_save >= 50
                if save_now:
                    self._since_save = 0
            if save_now:
                self.save()
            self._slot()
            try:
                r = requests.get(BASE + path, params=params or {}, timeout=60,
                                 headers={"accept": "application/json", "x-cg-pro-api-key": self.key})
            except (requests.Timeout, requests.ConnectionError) as e:
                last = (None, f"network error {type(e).__name__}")
                time.sleep(5 * 2 ** attempt)
                continue
            except requests.RequestException as e:
                return None, f"request error {type(e).__name__}"
            with self.lock:
                self.statuses[str(r.status_code)] = self.statuses.get(str(r.status_code), 0) + 1
            if r.status_code in (408, 429):
                last = (r.status_code, f"HTTP {r.status_code}")
                time.sleep((15 if r.status_code == 429 else 5) * 2 ** attempt)
                continue
            try:
                body = r.json()
            except ValueError:
                body = r.text[:500]
            return r.status_code, body
        return last


def raw_path(endpoint, key):
    d = C.RAW / endpoint
    d.mkdir(parents=True, exist_ok=True)
    return d / f"{key}.json"


def load_raw(endpoint, key):
    p = raw_path(endpoint, key)
    if p.exists():
        try:
            return json.loads(p.read_text(encoding="utf-8"))
        except ValueError:
            return None
    return None


def save_raw(endpoint, key, obj):
    _atomic_json(raw_path(endpoint, key), obj)
