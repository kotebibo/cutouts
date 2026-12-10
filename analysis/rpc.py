"""Solana JSON-RPC client for the proof round (research/mapproof.md).

- URL from D:\\gecko\\.env.local as SOLANA_RPC_URL; never printed, logged or written. Exceptions are recorded by
  class name only (request exceptions can carry the URL).
- One rate limiter per process (RATE calls/second, under the Helius free tier of 10/s).
- 429 and 5xx, timeouts and connection errors are retried with backoff (up to 5 tries); every HTTP attempt counts.
- Stops (raises Stop) when the ledger total reaches CAP (150,000) or when rate-limited repeatedly
  (8 consecutive 429 answers, or 60 in the last 600 attempts).
- Ledger: data/derived/rpc_calls.json (calls, by method, statuses, retries, rate_limited), saved atomically.
"""
import collections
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

CAP = 150_000
LEDGER = C.DER / "rpc_calls.json"


class Stop(Exception):
    pass


class Err:
    """Returned (not raised) when the RPC answers with an error or gives up; test with isinstance(x, Err)."""
    def __init__(self, code, message=""):
        self.code, self.message = code, message

    def __repr__(self):
        return f"Err({self.code}, {self.message[:80]})"


def _url():
    for line in (C.ROOT / ".env.local").read_text(encoding="utf-8").splitlines():
        s = line.strip()
        if s.startswith("SOLANA_RPC_URL="):
            return s.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("SOLANA_RPC_URL missing in .env.local")


class RPC:
    def __init__(self, rate_per_s=6.0, cap=CAP, ledger=None, min_rate=None, max_rate=None):
        """min_rate/max_rate turn on an adaptive rate: each 429 slows the rate by 20% (not below min_rate); every 2,000
        answers without a 429 raise it by 10% (not above max_rate). ledger: a separate ledger file for jobs that run at the
        same time as another (their totals add up; each file counts only its own process)."""
        self._u = _url()
        self.gap, self.cap = 1.0 / rate_per_s, cap
        self.min_gap = 1.0 / min_rate if min_rate else None
        self.max_gap = 1.0 / max_rate if max_rate else None
        self.clean = 0
        self.ledger = ledger or LEDGER
        old = json.loads(self.ledger.read_text(encoding="utf-8")) if self.ledger.exists() else {}
        self.calls = old.get("calls", 0)
        self.by_method = collections.Counter(old.get("by_method", {}))
        self.statuses = collections.Counter(old.get("statuses", {}))
        self.retries = old.get("retries", 0)
        self.rate_limited = old.get("rate_limited", 0)
        self.lock = threading.Lock()
        self._save_lock = threading.Lock()   # one ledger write at a time: threads used to race on the same temp file
        self.next_t = 0.0
        self.recent = collections.deque(maxlen=600)
        self.consec429 = 0
        self.s = requests.Session()
        self._n = 0

    def save(self):
        with self.lock:
            obj = {"cap": self.cap, "calls": self.calls, "by_method": dict(self.by_method), "statuses": dict(self.statuses),
                   "retries": self.retries, "rate_limited": self.rate_limited, "rate_per_s_now": round(1.0 / self.gap, 2),
                   "updated_at": dt.datetime.now(dt.timezone.utc).isoformat()}
        with self._save_lock:
            tmp = self.ledger.with_suffix(f".{os.getpid()}.tmp")
            tmp.write_text(json.dumps(obj, indent=1), encoding="utf-8")
            for i in range(5):   # Windows refuses the rename while another process has the ledger open: retry briefly
                try:
                    os.replace(tmp, self.ledger)
                    break
                except PermissionError:
                    if i == 4:
                        raise
                    time.sleep(0.2 * (i + 1))

    def _slot(self):
        with self.lock:
            t = max(time.time(), self.next_t)
            self.next_t = t + self.gap
        time.sleep(max(0.0, t - time.time()))

    def call(self, method, params):
        body = {"jsonrpc": "2.0", "id": 1, "method": method, "params": params}
        for attempt in range(5):
            with self.lock:
                at_cap = self.calls >= self.cap
            if at_cap:
                self.save()
                raise Stop(f"RPC call cap {self.cap:,} reached")
            with self.lock:
                self.calls += 1
                self.by_method[method] += 1
                if attempt:
                    self.retries += 1
                self._n += 1
                n = self._n
            self._slot()
            try:
                r = self.s.post(self._u, json=body, timeout=60)
                st = str(r.status_code)
            except requests.RequestException as e:   # message may contain the URL: keep the class name only
                st = "exc:" + type(e).__name__
                r = None
            with self.lock:
                self.statuses[st] += 1
                is429 = st == "429"
                self.recent.append(is429)
                if is429:
                    self.rate_limited += 1
                    self.consec429 += 1
                    self.clean = 0
                    if self.min_gap:
                        self.gap = min(self.min_gap, self.gap * 1.25)
                else:
                    self.consec429 = 0
                    self.clean += 1
                    if self.max_gap and self.clean >= 2000:
                        self.clean = 0
                        self.gap = max(self.max_gap, self.gap / 1.1)
                stop = self.consec429 >= 8 or sum(self.recent) >= 60
            if stop:
                self.save()
                raise Stop("rate-limited repeatedly")
            if n % 25 == 0:
                self.save()
            if r is not None and r.status_code == 200:
                j = r.json()
                if "error" in j:
                    code = j["error"].get("code")
                    if code in (-32429, 429, -32005):   # provider-side rate limit inside a 200
                        with self.lock:
                            self.rate_limited += 1
                            self.consec429 += 1
                        time.sleep(2 ** attempt)
                        continue
                    return Err(code, str(j["error"].get("message", ""))[:200])
                return j.get("result")
            time.sleep(min(30, 2 ** attempt * (2 if st == "429" else 1)))
        return Err("gave_up", "no answer after 5 tries")
