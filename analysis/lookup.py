"""Token lookup (night task 4, build step): what was observed for one Solana token, as one JSON object.

Usage: python -I analysis/lookup.py <token address>      prints one JSON line (no secrets, no URLs, errors as codes)
       python -I analysis/lookup.py <address> --no-cache   ignores the saved result (still writes a new one)
       python -I analysis/lookup.py <address> --chain      reads the first minute live from the chain (tests)

Every valid address returns a result with five lines; a line that cannot be read says so (status + plain message):
 1 first_minute  first-minute buyers (creator left out), how many bought under $0.01 (sub-cent buys), how many are pool
                 wallets, which pool, how many launches that pool was seen on, and the buys as a timeline.
                 Source, in this order: the saved chain read (data/derived/launch_tokens.parquet + launch_buys.parquet);
                 otherwise the chain (a-c below); when the chain read fails for a token under 24 hours old, CoinGecko's
                 trades of its launch pool (only when they reach back to the pool's creation; the creator from one RPC
                 call). The chain comes first because CoinGecko's trade list shows one side of a transaction that buys
                 and sells at once (tested on one token: 3 buyers and 38 buys against the chain's 2 and 5).
                   a. getTransactionsForAddress(mint, signatures, ascending, limit 1,000): t0 = earliest blockTime; the
                      successful signatures with blockTime <= t0 + 60. When the list ends inside the first minute (failed
                      transactions fill it), a second light call lists the rest: filters slot >= last listed slot,
                      blockTime <= t0 + 60, status succeeded.
                   b. successful first-minute signatures cut into slot ranges of at most 100 transactions, fetched with
                      transactionDetails full (jsonParsed), at most 5 at once; the last range has no slot upper bound
                      and reaches to blockTime t0 + 60; a range that returns a full page is followed page by page.
                   c. buyers and sizes: launch_parse.first_minute (tested rules, run once per transaction for the times);
                      creator = fee payer of the earliest successful transaction.
                 More than 1,000 successful first-minute transactions: status too_large (nothing guessed).
 2 top_lists     how many of the token's top traders (up to 50) and top holders (up to 40) are pool wallets.
 3 name_check    name and symbol against CoinGecko's top 1,000 coins and their listed Solana addresses (f3_borrowed rule).
 4 liquidity     SOL/USDC/USDT side of the main pool next to its reported liquidity.
 5 last_day      last UTC day with $1 or more of trading.
 Lines 2-5 for dataset tokens come from the snapshot (data/derived/lookup_tokens.parquet, made by lookup_index.py from the
 2 Dec pull); for other tokens from CoinGecko (key server side, ledger data/derived/api_calls_lookup.json, cap 2,000,
 responses cached in data/derived/lookup_cg_cache/).
Pool wallets: data/derived/wallet_pools.parquet rows of cores whose launch_cores.launch_badge is "confirmed".
RPC: analysis/rpc.py's RPC with a rate of 5 calls/s shared by every lookup process (lock file), ledger
data/derived/rpc_calls_lookup.json (cap 20,000; each process adds its own calls). The RPC URL is read inside rpc.py only.
Result cache: data/derived/lookup_cache/<address>.json = {"response", "raw_first_minute", "data_version", "cache_until"}.
The first minute never changes once it is over, so its raw buys are kept without expiry; the response is served while
cache_until is null (snapshot-only results) or in the future (6 hours for CoinGecko lines) and data_version matches.
Evidence (SCHEMA 3, added fields only): first_minute.first_sig (earliest transaction of the read), creator_sell_sig (the
creator's first sell), median_buy_sigs (the buy or two buys at the median first-minute buy) and, for live reads
(source chain / coingecko_trades), buyer_list: one row per first-minute buyer with its first buy's signature, second and
size, its buys, sub-cent buys, k (dataset tokens whose saved top lists hold it), in_lists (it is on this token's own
lists), its CoinGecko label and its wallet pools. Saved reads take signatures from data/derived/launch_buy_sigs.parquet and
launch_token_sigs.parquet (analysis/wallet_index.py); their buyer rows ship in web/public/data/token_static/ instead, so
lookup_examples.json stays small. Raw first minutes cached before SCHEMA 3 hold no signatures and are read again.
"""
import concurrent.futures as cf
import contextlib
import datetime as dt
import hashlib
import json
import math
import os
import pathlib
import sys
import threading
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

SCHEMA = 3
WINDOW_S = 60
MAX_TXS = 1000
SUB_CENT = 0.01
RPC_RATE, RPC_CAP = 5.0, 20_000
RPC_REQUEST_TIMEOUT_S = 15
CG_CAP, CG_GAP_S, CG_TIMEOUT_S = 2_000, 0.25, 15
CG_BASE = "https://pro-api.coingecko.com/api/v3"
CG_TTL_S = 6 * 3600
DEADLINE_S = 25.0
SNAPSHOT_DATE = "2026-12-02"
RPC_LEDGER = C.DER / "rpc_calls_lookup.json"
CG_LEDGER = C.DER / "api_calls_lookup.json"
CACHE_DIR = C.DER / "lookup_cache"
CG_CACHE_DIR = C.DER / "lookup_cg_cache"
LOCK_FILE = C.DER / "lookup.lock"
RATE_STATE = C.DER / "lookup_rate.json"
TOKENS_TABLE = C.DER / "lookup_tokens.parquet"
VERSION_FILES = ("wallet_pools.parquet", "launch_cores.parquet", "launch_buys.parquet", "launch_tokens.parquet",
                 "lookup_tokens.parquet", "launch_buy_sigs.parquet")
BUY_SIGS = C.DER / "launch_buy_sigs.parquet"
TOKEN_SIGS = C.DER / "launch_token_sigs.parquet"
B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"
WSOL = "So11111111111111111111111111111111111111112"
QUOTES = {WSOL: "SOL", "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v": "USDC",
          "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB": "USDT"}
TOKEN_PROGRAMS = {"TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"}

MSG = {
    "invalid_address": "This is not a Solana address (base58, 32 to 44 characters, 32 bytes).",
    "too_large": "This token's first minute holds more than 1,000 transactions; the lookup reads at most 1,000.",
    "no_transactions": "The chain shows no transactions for this address.",
    "not_a_mint": "This address is a Solana account but not a token mint, so it has no launch to read.",
    "first_call_failed": "The chain read could not list this token's first transactions (the RPC provider returned an "
                         "error). This can happen for addresses with very long histories.",
    "rpc_error": "The chain read stopped part way (the RPC provider returned errors), so the first minute is not shown.",
    "rpc_rate_limited": "The RPC provider is rate-limiting requests right now; try again in a few minutes.",
    "rpc_cap": "The lookup's RPC call budget is used up.",
    "timeout": "The chain read took too long and was stopped.",
    "too_recent": "This token is less than 90 seconds old, so its first minute is not over (or not final) yet. "
                  "Try again in a minute.",
    "not_read_static": "This token's first minute was not read from the chain in the saved sample.",
    "cg_not_listed": "CoinGecko lists no pools for this token.",
    "cg_failed": "CoinGecko data could not be fetched right now.",
    "cg_cap": "The lookup's CoinGecko call budget is used up.",
    "no_list": "No saved list for this token.",
}


def now_s():
    return time.time()


def iso(ts):
    return dt.datetime.fromtimestamp(ts, dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ") if ts is not None else None


def finite(x):
    try:
        return x is not None and math.isfinite(float(x))
    except (TypeError, ValueError):
        return False


def fnum(x):
    try:
        v = float(x)
        return v if math.isfinite(v) else None
    except (TypeError, ValueError):
        return None


def sig4(x):
    """Round to 4 significant digits (timeline sizes); None stays None."""
    if not finite(x):
        return None
    x = float(x)
    if x == 0:
        return 0.0
    return round(x, max(0, 3 - int(math.floor(math.log10(abs(x))))))


def valid_address(s):
    """Base58, 32-44 characters, decodes to 32 bytes."""
    if not isinstance(s, str) or not 32 <= len(s) <= 44 or any(c not in B58 for c in s):
        return False
    n = 0
    for c in s:
        n = n * 58 + B58.index(c)
    lead = len(s) - len(s.lstrip("1"))
    return lead + (n.bit_length() + 7) // 8 == 32


def shard_of(address):
    """FNV-1a 32-bit of the address, mod 64 (web/components/lookup/static.ts uses the same)."""
    h = 0x811C9DC5
    for b in address.encode("ascii"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h % 64


def data_version():
    parts = []
    for name in VERSION_FILES:
        p = C.DER / name
        parts.append(str(int(p.stat().st_mtime)) if p.exists() else "0")
    return "-".join(parts)


# ---------------------------------------------------------------- shared state across lookup processes
@contextlib.contextmanager
def file_lock(path=LOCK_FILE, wait_s=15.0):
    """Exclusive lock on byte 0 of a lock file (msvcrt on Windows, flock elsewhere)."""
    fd = os.open(str(path), os.O_RDWR | os.O_CREAT, 0o600)
    try:
        end = time.monotonic() + wait_s
        while True:
            try:
                if os.name == "nt":
                    import msvcrt
                    os.lseek(fd, 0, 0)
                    msvcrt.locking(fd, msvcrt.LK_NBLCK, 1)
                else:
                    import fcntl
                    fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except OSError:
                if time.monotonic() > end:
                    raise
                time.sleep(0.01)
        try:
            yield
        finally:
            if os.name == "nt":
                import msvcrt
                os.lseek(fd, 0, 0)
                msvcrt.locking(fd, msvcrt.LK_UNLCK, 1)
            else:
                import fcntl
                fcntl.flock(fd, fcntl.LOCK_UN)
    finally:
        os.close(fd)


def read_json(p, default=None):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


class LedgerUnreadable(Exception):
    pass


def read_ledger(p):
    """A ledger read that fails closed: {} only when the file does not exist yet; a file that cannot be read or parsed
    (Windows sharing violation, partial write) is retried, then raises LedgerUnreadable so a cap is never reset."""
    for _ in range(10):
        try:
            return json.loads(p.read_text(encoding="utf-8"))
        except FileNotFoundError:
            return {}
        except (OSError, ValueError):
            time.sleep(0.05)
    raise LedgerUnreadable(p.name)


def write_json(p, obj):
    tmp = p.with_suffix(p.suffix + f".{os.getpid()}.{threading.get_ident()}.tmp")
    tmp.write_text(json.dumps(obj, separators=(",", ":"), default=str), encoding="utf-8")
    for i in range(10):          # Windows: the target can be open in another process for a moment
        try:
            os.replace(tmp, p)
            return
        except PermissionError:
            if i == 9:
                raise
            time.sleep(0.05)


def make_rpc():
    import rpc as R

    class LookupRPC(R.RPC):
        """rpc.RPC with (1) the call rate shared by every lookup process through a lock file, and (2) a ledger that adds
        this process's own calls to the saved totals, so two lookups running at once do not overwrite each other."""

        def __init__(self):
            super().__init__(rate_per_s=RPC_RATE, cap=RPC_CAP, ledger=RPC_LEDGER)
            self._saved = self._snap()
            post = self.s.post

            def short_post(url, **kw):       # rpc.py waits up to 60 s per request; a lookup has 25 s in all
                kw["timeout"] = min(float(kw.get("timeout") or RPC_REQUEST_TIMEOUT_S), RPC_REQUEST_TIMEOUT_S)
                return post(url, **kw)
            self.s.post = short_post

        def _snap(self):
            return {"calls": self.calls, "by_method": dict(self.by_method), "statuses": dict(self.statuses),
                    "retries": self.retries, "rate_limited": self.rate_limited}

        def _slot(self):
            with self.lock, file_lock():
                st = read_json(RATE_STATE, {}) or {}
                t = max(time.time(), float(st.get("next_t", 0.0)))
                write_json(RATE_STATE, {"next_t": t + self.gap})
            time.sleep(max(0.0, t - time.time()))

        def save(self):
            with self.lock:
                cur = self._snap()
                old = self._saved
            d_calls = cur["calls"] - old["calls"]
            with file_lock():
                led = read_ledger(self.ledger)     # raises rather than reset the totals; the delta is kept for later
                tot = {"cap": self.cap, "calls": led.get("calls", 0) + d_calls,
                       "retries": led.get("retries", 0) + cur["retries"] - old["retries"],
                       "rate_limited": led.get("rate_limited", 0) + cur["rate_limited"] - old["rate_limited"]}
                for k in ("by_method", "statuses"):
                    m = dict(led.get(k, {}))
                    for kk, v in cur[k].items():
                        m[kk] = m.get(kk, 0) + v - old[k].get(kk, 0)
                    tot[k] = m
                tot["updated_at"] = dt.datetime.now(dt.timezone.utc).isoformat()
                write_json(self.ledger, tot)
            with self.lock:   # take in the other processes' calls, so the cap holds across processes
                self._saved = cur
                shift = tot["calls"] - cur["calls"]
                self.calls += shift
                self._saved["calls"] += shift

    return LookupRPC(), R


# ---------------------------------------------------------------- CoinGecko (server side only)
class CG:
    """CoinGecko client for the lookup: key from .env.local (common.api_key), ledger data/derived/api_calls_lookup.json
    (cap 2,000, shared across processes), responses cached on disk. Errors keep the exception class name only."""

    def __init__(self):
        self.calls = 0
        self.lock = threading.Lock()
        self.next_t = 0.0
        self._key = None
        CG_CACHE_DIR.mkdir(parents=True, exist_ok=True)

    def _cache_path(self, path, params):
        k = hashlib.sha1((path + "?" + json.dumps(params or {}, sort_keys=True)).encode()).hexdigest()[:24]
        return CG_CACHE_DIR / f"{k}.json"

    def _ledger(self, status=None, count=False):
        """Counts a call (count=True; False when the cap is reached or the ledger cannot be read) or records a status."""
        with file_lock():
            try:
                led = read_ledger(CG_LEDGER) or {"cap": CG_CAP, "calls": 0, "statuses": {}}
            except LedgerUnreadable:
                return False
            led.setdefault("statuses", {})
            if count:
                if led.get("calls", 0) >= CG_CAP:
                    return False
                led["calls"] = led.get("calls", 0) + 1
            if status is not None:
                led.setdefault("statuses", {})[status] = led["statuses"].get(status, 0) + 1
            led["cap"] = CG_CAP
            led["updated_at"] = dt.datetime.now(dt.timezone.utc).isoformat()
            write_json(CG_LEDGER, led)
            return True

    def get(self, path, params=None, ttl=CG_TTL_S):
        """-> (status, body, from_cache). status None: no answer (body = short code)."""
        p = self._cache_path(path, params)
        d = read_json(p)
        if d and (ttl is None or now_s() - d.get("fetched", 0) < ttl):
            return d.get("status"), d.get("body"), True
        import requests
        if self._key is None:
            try:
                self._key = C.api_key()
            except SystemExit:
                return None, "no_key", False
        last = (None, "no_answer", False)
        for attempt in range(2):
            if not self._ledger(count=True):
                return None, "cap", False
            with self.lock:
                self.calls += 1
                t = max(time.time(), self.next_t)
                self.next_t = t + CG_GAP_S
            time.sleep(max(0.0, t - time.time()))
            try:
                r = requests.get(CG_BASE + path, params=params or {}, timeout=CG_TIMEOUT_S,
                                 headers={"accept": "application/json", "x-cg-pro-api-key": self._key})
                st = r.status_code
            except requests.RequestException as e:      # message may hold the URL: class name only
                self._ledger(status="exc:" + type(e).__name__)
                last = (None, "exc:" + type(e).__name__, False)
                continue
            self._ledger(status=str(st))
            if st in (408, 429) or st >= 500:
                last = (st, None, False)
                time.sleep(2)
                continue
            try:
                body = r.json()
            except ValueError:
                body = None
            if st in (200, 404):
                write_json(p, {"fetched": now_s(), "status": st, "body": body})
            return st, body, False
        return last


# ---------------------------------------------------------------- SOL price
class LookupPrice:
    """SOL/USD for a timestamp: the saved hourly CoinGecko series (launch_parse.Price, data/raw/proof_cg) inside its range;
    otherwise one CoinGecko market_chart/range call per hour bucket (cached on disk)."""

    def __init__(self, cg):
        import launch_parse as L
        self.saved = L.Price()
        self.lo, self.hi = float(self.saved.t[0]) - 3600, float(self.saved.t[-1]) + 3600
        self.cg = cg
        self.buckets = {}
        self.used = set()

    def __call__(self, ts):
        if ts is None:
            return float("nan")
        if self.lo <= ts <= self.hi:
            self.used.add("saved")
            return self.saved(ts)
        b = int(ts // 3600) * 3600
        if b not in self.buckets:
            fr, to = b - 3600, b + 7200
            st, body, _ = self.cg.get("/coins/solana/market_chart/range", {"vs_currency": "usd", "from": fr, "to": to},
                                      ttl=None if to < now_s() - 600 else 1800)
            pts = (body or {}).get("prices") if st == 200 and isinstance(body, dict) else None
            self.buckets[b] = [(t / 1000, v) for t, v in pts or [] if finite(v)]
        pts = self.buckets[b]
        if not pts:
            return float("nan")
        t, v = min(pts, key=lambda x: abs(x[0] - ts))
        if abs(t - ts) > 2 * 3600:
            return float("nan")
        self.used.add("coingecko")
        return float(v)


# ---------------------------------------------------------------- snapshot tables
class Pools:
    """Wallet pools of confirmed cores (wallet_pools.parquet x launch_cores.parquet) and core 1's launch numbers."""

    def __init__(self):
        import pandas as pd
        lc = pd.read_parquet(C.DER / "launch_cores.parquet")
        self.confirmed = set(lc.loc[lc["launch_badge"] == "confirmed", "core_id"].astype(int))
        cols = [c for c in ("pool_wallets", "pool_launches_seen", "tokens_read") if c in lc.columns]
        self.meta = {int(r["core_id"]): {k: (int(r[k]) if finite(r[k]) else None) for k in cols}
                     for _, r in lc[lc["core_id"].isin(self.confirmed)].iterrows()}
        c1 = lc[lc["core_id"] == 1]
        self.core1 = None
        if len(c1):
            r = c1.iloc[0]
            self.core1 = {"core_id": 1, "tokens_read": int(r["tokens_read"]),
                          "median_first_minute_buyers": fnum(r.get("median_first_minute_buyers")),
                          "median_buy_usd": fnum(r.get("median_buy_usd")),
                          "share_buys_under_1usd": fnum(r.get("share_buys_under_1usd")),
                          "share_sub_cent_buys": fnum(r.get("share_sub_cent_buys")), "buys": fnum(r.get("buys"))}
        wp = pd.read_parquet(C.DER / "wallet_pools.parquet", columns=["core_id", "wallet"])
        wp = wp[wp["core_id"].isin(self.confirmed)]
        self.of = {}
        for c, w in zip(wp["core_id"].astype(int), wp["wallet"]):
            self.of.setdefault(w, []).append(c)

    def count(self, wallets, own_core=None):
        """-> {"pool_wallets": distinct wallets in any pool, "pools": [{core_id, wallets, pool_size, launches_seen}],
        "pool": the pool holding the most of them (ties: larger launches_seen, then lower id) or None}."""
        per = {}
        hit = set()
        for w in set(wallets):
            for c in self.of.get(w, ()):
                per[c] = per.get(c, 0) + 1
                hit.add(w)
        rows = [{"core_id": c, "wallets": n, "pool_size": self.meta.get(c, {}).get("pool_wallets"),
                 "launches_seen": self.meta.get(c, {}).get("pool_launches_seen"), "own_core": c == own_core}
                for c, n in per.items()]
        rows.sort(key=lambda r: (-r["wallets"], -(r["launches_seen"] or 0), r["core_id"]))
        return {"pool_wallets": len(hit), "pools": rows, "pool": rows[0] if rows else None}

    def core_of(self, wallet, prefer=None):
        cs = self.of.get(wallet)
        if not cs:
            return 0
        return prefer if prefer in cs else min(cs)


def address_label(flagged, labels):
    """CoinGecko's label of a flagged address ("holders.label=LP" -> "LP"), None when not flagged."""
    if not flagged:
        return None
    if isinstance(labels, str) and "=" in labels:
        return labels.split("=", 1)[1].split(";")[0].strip() or "labelled"
    return "labelled"


def wallet_info(wallets, token=None, confirmed=None):
    """Per wallet: k (dataset tokens whose saved top-trader / top-holder lists hold it; wallets.parquet), its CoinGecko label,
    in_lists (it is on this token's own saved lists; incidence.npz) and its wallet pools (wallet_pools.parquet rows of
    confirmed cores). Wallets missing from wallets.parquet get k 0."""
    import numpy as np
    import pyarrow.parquet as pq
    ws = sorted({w for w in wallets if isinstance(w, str)})
    out = {w: {"k": 0, "label": None, "in_lists": False, "pools": []} for w in ws}
    if not ws:
        return out
    p = C.DER / "wallets.parquet"
    if p.exists():
        t = pq.read_table(p, columns=["wallet_idx", "address", "k", "flagged", "labels"],
                          filters=[("address", "in", ws)]).to_pydict()
        idx = {}
        for i, a, k, f, lab in zip(t["wallet_idx"], t["address"], t["k"], t["flagged"], t["labels"]):
            out[a]["k"] = int(k)
            out[a]["label"] = address_label(f, lab)
            idx[int(i)] = a
        tb = C.DER / "tokens_base.parquet"
        if token and idx and tb.exists() and (C.DER / "incidence.npz").exists():
            ti = pq.read_table(tb, columns=["token_idx"], filters=[("address", "==", token)])
            if ti.num_rows:
                inc = np.load(C.DER / "incidence.npz")
                for wi in inc["wal"][inc["tok"] == int(ti["token_idx"][0].as_py())]:
                    a = idx.get(int(wi))
                    if a:
                        out[a]["in_lists"] = True
    p = C.DER / "wallet_pools.parquet"
    if p.exists():
        t = pq.read_table(p, columns=["core_id", "wallet", "launches_seen_any", "seen_buying_at_launch"],
                          filters=[("wallet", "in", ws)]).to_pydict()
        for c, w, ls, sb in sorted(zip(t["core_id"], t["wallet"], t["launches_seen_any"], t["seen_buying_at_launch"])):
            if confirmed is None or int(c) in confirmed:
                out[w]["pools"].append({"core_id": int(c), "launches_seen_any": int(ls), "seen_buying_at_launch": bool(sb)})
    return out


def buyer_list(buys, token, pools):
    """One row per first-minute buyer: its first buy (second, USD, signature), buys, sub-cent buys and wallet_info, sorted
    by other dataset tokens (k minus this token's own lists) descending, then first second, then address."""
    info = wallet_info([b["wallet"] for b in buys], token, pools.confirmed)
    order = sorted(range(len(buys)), key=lambda j: int(buys[j]["t"]))
    first, nb, nsub = {}, {}, {}
    for j in order:
        w = buys[j]["wallet"]
        nb[w] = nb.get(w, 0) + 1
        if finite(buys[j]["usd"]) and buys[j]["usd"] < SUB_CENT:
            nsub[w] = nsub.get(w, 0) + 1
        first.setdefault(w, j)
    rows = []
    for w, j in first.items():
        i = info.get(w) or {"k": 0, "label": None, "in_lists": False, "pools": []}
        rows.append({"wallet": w, "k": i["k"], "in_lists": i["in_lists"], "first_s": int(buys[j]["t"]),
                     "first_usd": sig4(buys[j]["usd"]), "first_sig": buys[j].get("sig"), "buys": nb[w],
                     "sub_cent_buys": nsub.get(w, 0), "label": i["label"], "pools": i["pools"]})
    rows.sort(key=lambda r: (-(r["k"] - int(r["in_lists"])), r["first_s"], r["wallet"]))
    return rows


def snapshot_row(address):
    """The token's row in lookup_tokens.parquet (made by lookup_index.py), or None when the token is not in the dataset."""
    if not TOKENS_TABLE.exists():
        return None
    import pyarrow.parquet as pq
    t = pq.read_table(TOKENS_TABLE, filters=[("token", "==", address)])
    if t.num_rows == 0:
        return None
    return {k: v[0] for k, v in t.to_pydict().items()}


def saved_launch(address):
    """(launch_tokens row, [buys]) from the saved chain read, or None when the token was not read."""
    import pyarrow.parquet as pq
    p1, p2 = C.DER / "launch_tokens.parquet", C.DER / "launch_buys.parquet"
    if not p1.exists() or not p2.exists():
        return None
    t = pq.read_table(p1, filters=[("token", "==", address)])
    if t.num_rows == 0:
        return None
    row = {k: v[0] for k, v in t.to_pydict().items()}
    b = pq.read_table(p2, filters=[("token", "==", address)]).to_pydict()
    buys = [{"wallet": w, "t": int(o), "usd": fnum(u), "sol": fnum(s)}
            for w, o, u, s in zip(b["wallet"], b["t_offset_s"], b["usd"], b["sol"])]
    # signatures (analysis/wallet_index.py): same rows in the same order as launch_buys.parquet, or none at all
    if BUY_SIGS.exists():
        sg = pq.read_table(BUY_SIGS, columns=["wallet", "t_offset_s", "sig"], filters=[("token", "==", address)]).to_pydict()
        if sg["wallet"] == b["wallet"] and [int(x) for x in sg["t_offset_s"]] == [int(x) for x in b["t_offset_s"]]:
            for x, s in zip(buys, sg["sig"]):
                if isinstance(s, str):
                    x["sig"] = s
    if TOKEN_SIGS.exists():
        ts = pq.read_table(TOKEN_SIGS, filters=[("token", "==", address)]).to_pydict()
        if ts["token"]:
            row["first_sig"], row["creator_sell_sig"] = ts["first_sig"][0], ts["creator_sell_sig"][0]
    return row, buys


# ---------------------------------------------------------------- name check (rule of analysis/f3_borrowed.py)
_COINS = None


def coins():
    """CoinGecko's top 1,000 coins (saved /coins/markets pages) with their listed Solana addresses (saved /coins/list)."""
    global _COINS
    if _COINS is None:
        import collections
        from f3_borrowed import norm
        top = []
        for page in range(1, 5):
            d = read_json(C.RAW / "coins_markets" / f"page_{page}.json") or {}
            if d.get("status") == 200:
                top.extend(d["body"])
        lst = read_json(C.RAW / "coins_list" / "include_platform.json") or {}
        plat = {c["id"]: (c.get("platforms") or {}).get("solana") for c in lst.get("body") or []} if lst.get("status") == 200 else {}
        rows = [{"id": c["id"], "symbol": c.get("symbol"), "name": c.get("name"), "rank": c.get("market_cap_rank") or 10 ** 6,
                 "sol": plat.get(c["id"]) or None} for c in top]
        by_name, by_sym = collections.defaultdict(list), collections.defaultdict(list)
        for c in rows:
            if norm(c["name"]):
                by_name[norm(c["name"])].append(c)
            if norm(c["symbol"]):
                by_sym[norm(c["symbol"])].append(c)
        _COINS = (by_name, by_sym)
    return _COINS


def name_check(address, name, symbol):
    """f3_borrowed's rule: normalised name equals a top-1,000 coin's name, or symbol its symbol, and the token's address is
    not that coin's listed Solana address. -> {"result": "borrowed"|"same_address"|"no_match", "coin": {...}, "field"}."""
    from f3_borrowed import norm
    by_name, by_sym = coins()
    hits, same = {}, None
    for fld, table, val in (("name", by_name, name), ("symbol", by_sym, symbol)):
        for c in table.get(norm(val), []) if norm(val) else []:
            if c["sol"] == address:
                same = c
                continue
            hits.setdefault(c["id"], {"c": c, "f": set()})["f"].add(fld)
    if hits:
        best = sorted(hits.values(), key=lambda h: (-len(h["f"]), h["c"]["rank"], h["c"]["id"]))[0]
        c = best["c"]
        return {"result": "borrowed", "field": "both" if len(best["f"]) == 2 else next(iter(best["f"])),
                "coin": {"id": c["id"], "name": c["name"], "symbol": (c["symbol"] or "").upper(), "solana_address": c["sol"],
                         "rank": c["rank"] if c["rank"] < 10 ** 6 else None}, "coins_matched": len(hits)}
    if same:
        return {"result": "same_address", "field": None,
                "coin": {"id": same["id"], "name": same["name"], "symbol": (same["symbol"] or "").upper(),
                         "solana_address": same["sol"], "rank": same["rank"] if same["rank"] < 10 ** 6 else None},
                "coins_matched": 0}
    return {"result": "no_match", "field": None, "coin": None, "coins_matched": 0}


# ---------------------------------------------------------------- line 1: first minute
def summarize(buys, creator, t0, source, pools, own_core=None, extra=None, token=None):
    """Line 1 from a list of buys {wallet, t (s after t0), usd, sol, sig?} (creator already left out). Evidence fields:
    median_buy_sigs when every buy has a signature; buyer_list for live reads (not saved reads, whose buyer rows ship in
    web/public/data/token_static/)."""
    buyers = {b["wallet"] for b in buys}
    usd = [b["usd"] for b in buys if finite(b["usd"])]
    have_usd = len(usd) == len(buys)
    sub = [b for b in buys if finite(b["usd"]) and b["usd"] < SUB_CENT]
    pc = pools.count(buyers, own_core)
    best = pc["pool"]["core_id"] if pc["pool"] else None
    tl = sorted(([int(b["t"]), sig4(b["usd"]), pools.core_of(b["wallet"], best)] for b in buys), key=lambda x: x[0])
    usd_sorted = sorted(usd)
    med = None
    if have_usd and usd_sorted:
        n = len(usd_sorted)
        med = usd_sorted[n // 2] if n % 2 else (usd_sorted[n // 2 - 1] + usd_sorted[n // 2]) / 2
    out = {"status": "ok", "source": source, "t0": iso(t0), "t0_epoch": int(t0) if t0 is not None else None,
           "buyers": len(buyers), "buys": len(buys),
           "sub_cent_buyers": len({b["wallet"] for b in sub}) if have_usd else None,
           "sub_cent_buys": len(sub) if have_usd else None,
           "median_buy_usd": med, "share_buys_under_1usd": (sum(u < 1 for u in usd) / len(usd)) if have_usd and usd else None,
           "pool_wallets": pc["pool_wallets"], "pool": pc["pool"], "pools": pc["pools"][:5],
           "creator": creator, "timeline": tl}
    out.update(extra or {})
    if buys and not have_usd:
        out["note"] = "SOL price unavailable for this launch time, so USD sizes are not shown."
    if med is not None and all(isinstance(b.get("sig"), str) for b in buys):
        by = sorted(range(len(buys)), key=lambda j: buys[j]["usd"])
        n = len(by)
        out["median_buy_sigs"] = [buys[by[n // 2]]["sig"]] if n % 2 else [buys[by[n // 2 - 1]]["sig"], buys[by[n // 2]]["sig"]]
    if buys and source != "saved_chain_read":
        out["buyer_list"] = buyer_list(buys, token, pools)
    return out


def raw_from_saved(row, buys):
    sell = row.get("creator_sell_delay_s")
    extra = {"creator_sell_s": fnum(sell), "transactions": None}
    for k in ("first_sig", "creator_sell_sig"):
        if isinstance(row.get(k), str):
            extra[k] = row[k]
    return {"source": "saved_chain_read", "t0": int(row["t0"]), "creator": row.get("creator"), "buys": buys,
            "extra": extra, "schema": SCHEMA}


def chain_first_minute(mint, deadline, cg):
    """-> raw dict {source, t0, creator, buys, extra} or {"status": code} (codes in MSG). RPC calls counted in rpc ledger."""
    import launch_parse as L
    import q1_parse as P
    cl, R = make_rpc()
    start = sum(cl.by_method.values())      # by_method counts every HTTP attempt of this process (retries included)
    try:
        res = _chain_read(cl, R, L, P, mint, deadline, cg)
    except R.Stop as e:
        res = {"status": "rpc_cap" if "cap" in str(e) else "rpc_rate_limited"}
    except LedgerUnreadable:
        res = {"status": "rpc_error"}
    finally:
        try:
            cl.save()
        except (OSError, LedgerUnreadable):
            pass
    res["rpc_calls"] = sum(cl.by_method.values()) - start
    return res


def _chain_read(cl, R, L, P, mint, deadline, cg):
    light ={"transactionDetails": "signatures", "sortOrder": "asc", "limit": MAX_TXS}
    with cf.ThreadPoolExecutor(5) as ex:
        f_acc = ex.submit(cl.call, "getAccountInfo", [mint, {"encoding": "jsonParsed"}])
        f_sig = ex.submit(cl.call, "getTransactionsForAddress", [mint, light])
        acc, res = f_acc.result(), f_sig.result()
        val = acc.get("value") if isinstance(acc, dict) else None
        if isinstance(val, dict):
            data = val.get("data")
            parsed = data.get("parsed") if isinstance(data, dict) else None
            if val.get("owner") not in TOKEN_PROGRAMS or not isinstance(parsed, dict) or parsed.get("type") != "mint":
                return {"status": "not_a_mint"}
        if isinstance(res, R.Err) or not isinstance(res, dict):
            return {"status": "first_call_failed"}
        sigs = [x for x in res.get("data") or [] if isinstance(x, dict) and x.get("signature")]
        if not sigs:
            return {"status": "no_transactions"}
        times = [x["blockTime"] for x in sigs if x.get("blockTime")]
        if not times:
            return {"status": "no_transactions"}
        t0 = min(times)
        end = t0 + WINDOW_S
        if now_s() < end + 30:
            return {"status": "too_recent", "t0": t0}
        listed = [x for x in sigs if (x.get("blockTime") or 1e18) <= end]
        last_t = max((x.get("blockTime") or 0) for x in sigs)
        extra_calls = {"light_calls": 1, "gap_call": False}
        if len(sigs) >= MAX_TXS and last_t <= end:
            # the 1,000 listed signatures end inside the first minute (failed transactions fill it): list the rest
            last_slot = max(x["slot"] for x in sigs)
            f2 = dict(light, filters={"slot": {"gte": last_slot}, "blockTime": {"lte": end}, "status": "succeeded"})
            r2 = cl.call("getTransactionsForAddress", [mint, f2])
            extra_calls.update(light_calls=2, gap_call=True)
            if isinstance(r2, R.Err) or not isinstance(r2, dict):
                return {"status": "rpc_error"}
            seen = {x["signature"] for x in listed}
            more = [x for x in r2.get("data") or [] if isinstance(x, dict) and x.get("signature") not in seen]
            listed += more
            if len(r2.get("data") or []) >= MAX_TXS:
                return {"status": "too_large", "t0": t0}
        ok = [x for x in listed if x.get("err") is None and (x.get("blockTime") or 1e18) <= end]
        if len(ok) > MAX_TXS:
            return {"status": "too_large", "t0": t0}
        if not ok:
            return {"source": "chain", "t0": t0, "creator": None, "buys": [], "schema": SCHEMA,
                    "extra": {"transactions": 0, "creator_sell_s": None, **extra_calls}}
        rank = {x["signature"]: i for i, x in enumerate(ok)}
        by_slot = {}
        for x in ok:
            by_slot[x["slot"]] = by_slot.get(x["slot"], 0) + 1
        ranges, cur, n = [], None, 0
        for s in sorted(by_slot):
            if cur is None or n + by_slot[s] > 100:
                if cur:
                    ranges.append(cur)
                cur, n = [s, s], 0
            cur[1] = s
            n += by_slot[s]
        ranges.append(cur)
        full = {"transactionDetails": "full", "sortOrder": "asc", "limit": 100, "encoding": "jsonParsed",
                "maxSupportedTransactionVersion": 1}

        def fetch(i):
            lo, hi = ranges[i]
            last = i == len(ranges) - 1
            flt = {"slot": {"gte": lo}, "blockTime": {"lte": end}, "status": "succeeded"} if last else \
                {"slot": {"gte": lo, "lte": hi}, "status": "succeeded"}
            got, token = [], None
            for _ in range(12):
                if time.monotonic() > deadline:
                    return None, "timeout"
                o = dict(full, filters=flt)
                if token:
                    o["paginationToken"] = token
                r = cl.call("getTransactionsForAddress", [mint, o])
                if isinstance(r, R.Err) or not isinstance(r, dict):
                    return None, "rpc_error"
                data = r.get("data") or []
                got += data
                token = r.get("paginationToken")
                if not token or len(data) < 100:
                    break
            return got, None

        parts = list(ex.map(fetch, range(len(ranges))))
    for got, err in parts:
        if err:
            return {"status": err}
    txs = {}
    for got, _ in parts:
        for t in got:
            s = ((t.get("transaction") or {}).get("signatures") or [None])[0]
            if s and (t.get("meta") or {}).get("err") is None and (t.get("blockTime") or 1e18) <= end:
                txs[s] = t
    if len(txs) > MAX_TXS:
        return {"status": "too_large", "t0": t0}
    order = sorted(txs, key=lambda s: (rank.get(s, 10 ** 9), txs[s].get("slot") or 0, s))
    creator = P.fee_payer(txs[order[0]]) if order else None
    price = LookupPrice(cg)
    buys, creator_buy, sell, sell_sig = [], 0.0, None, None
    real_tx = L.tx
    try:
        L.tx = txs.get          # launch_parse.first_minute reads transactions through L.tx(signature)
        for s in order:
            t = txs[s]
            bt = t.get("blockTime") or t0
            fm = L.first_minute(mint, {"creator": creator, "first60": [s], "t0": t0}, price)
            creator_buy += fm["creator_buy_usd"] if finite(fm["creator_buy_usd"]) else 0.0
            for w, usd, _signer in fm["buys"]:
                buys.append({"wallet": w, "t": int(bt - t0), "usd": fnum(usd), "sol": None, "sig": s})
            if sell is None and creator:
                for tr in P.trades(t, mint):
                    if tr["wallet"] == creator and tr["side"] == "sell":
                        sell, sell_sig = bt - t0, s
                        break
    finally:
        L.tx = real_tx
    return {"source": "chain", "t0": t0, "creator": creator, "buys": buys, "schema": SCHEMA,
            "extra": {"transactions": len(txs), "listed_first_minute": len(ok), "ranges": len(ranges),
                      "creator_sell_s": sell, "creator_buy_usd": creator_buy, "price_source": sorted(price.used),
                      "first_sig": order[0] if order else None, "creator_sell_sig": sell_sig, **extra_calls}}


def chain_creator(mint):
    """(creator, blockTime, rpc calls): fee payer of the mint's earliest successful transaction, one RPC call
    (getTransactionsForAddress full, ascending, limit 1, status succeeded). (None, None, n) when it fails."""
    import q1_parse as P
    cl, R = make_rpc()
    start = sum(cl.by_method.values())
    try:
        r = cl.call("getTransactionsForAddress", [mint, {"transactionDetails": "full", "sortOrder": "asc", "limit": 1,
                                                          "encoding": "jsonParsed", "maxSupportedTransactionVersion": 1,
                                                          "filters": {"status": "succeeded"}}])
    except (R.Stop, LedgerUnreadable):
        r = None
    finally:
        try:
            cl.save()
        except (OSError, LedgerUnreadable):
            pass
    n = sum(cl.by_method.values()) - start
    data = (r.get("data") or []) if isinstance(r, dict) else []
    if not data:
        return None, None, n
    return P.fee_payer(data[0]), data[0].get("blockTime"), n


def cg_first_minute(cg, launch_pool, pool_t0, mint):
    """First minute from CoinGecko's trades of the launch pool (last 24 hours, up to 300 trades, newest first). Used only
    when the returned trades reach back to the pool's creation second, or nothing older exists. CoinGecko's list does not
    always hold the creation trade, so the creator comes from the chain (chain_creator, 1 RPC call).
    -> raw dict (with "rpc_calls") or None."""
    st, body, _ = cg.get(f"/onchain/networks/solana/pools/{launch_pool}/trades", {}, ttl=CG_TTL_S)
    if st != 200 or not isinstance(body, dict):
        return None
    rows = []
    for x in body.get("data") or []:
        a = x.get("attributes") or {}
        ts = a.get("block_timestamp")
        try:
            t = dt.datetime.fromisoformat(ts.replace("Z", "+00:00")).timestamp()
        except (AttributeError, ValueError):
            continue
        rows.append((t, a))
    if not rows:
        return None
    rows.sort(key=lambda r: r[0])
    complete = not (body.get("meta") or {}).get("next_cursor")
    if not (complete or rows[0][0] <= pool_t0):
        return None
    creator, c_t, n_rpc = chain_creator(mint)
    t0 = min(x for x in (pool_t0, rows[0][0], c_t) if x)
    buys, sell, sell_sig = [], None, None
    for t, a in rows:
        w = a.get("tx_from_address")
        tx_hash = a.get("tx_hash") if isinstance(a.get("tx_hash"), str) else None
        if creator and w == creator:
            if sell is None and a.get("kind") == "sell":
                sell, sell_sig = t - t0, tx_hash
            continue
        if a.get("kind") == "buy" and t <= t0 + WINDOW_S and w:
            sol = fnum(a.get("from_token_amount")) if a.get("from_token_address") == WSOL else None
            buys.append({"wallet": w, "t": int(t - t0), "usd": fnum(a.get("volume_in_usd")), "sol": sol, "sig": tx_hash})
    return {"source": "coingecko_trades", "t0": int(t0), "creator": creator, "buys": buys, "rpc_calls": n_rpc,
            "schema": SCHEMA,
            "extra": {"transactions": None, "creator_sell_s": sell, "creator_sell_sig": sell_sig,
                      "note": "The chain read failed, so these buys come from CoinGecko's trade list of the launch pool. "
                              "That list shows one side of a transaction that buys and sells at once, so it can count "
                              "more buyers than the chain read would." + ("" if creator else
                              " The creator could not be identified, so its own buys may be included.")}}


# ---------------------------------------------------------------- lines 2-5 from CoinGecko (tokens outside the dataset)
def epoch_of(s):
    try:
        return dt.datetime.fromisoformat(str(s).replace("Z", "+00:00")).timestamp()
    except ValueError:
        return None


def cg_token_pools(cg, address):
    """-> {"status": "ok"|"not_listed"|"failed"|"cap", name, symbol, pools: [{address, reserve, created, base, quote,
    quote_liq, base_liq, dex}]}"""
    st, body, _ = cg.get(f"/onchain/networks/solana/tokens/{address}/pools",
                         {"include": "base_token,quote_token", "page": 1})
    if st is None:
        return {"status": "cap" if body == "cap" else "failed"}
    if st == 404:
        return {"status": "not_listed"}
    if st != 200 or not isinstance(body, dict):
        return {"status": "failed"}
    toks = {x.get("id"): (x.get("attributes") or {}) for x in body.get("included") or []}
    pools, name, symbol = [], None, None
    for p in body.get("data") or []:
        a = p.get("attributes") or {}
        rel = p.get("relationships") or {}
        bid = ((rel.get("base_token") or {}).get("data") or {}).get("id") or ""
        qid = ((rel.get("quote_token") or {}).get("data") or {}).get("id") or ""
        base, quote = bid.replace("solana_", ""), qid.replace("solana_", "")
        for tid, addr in ((bid, base), (qid, quote)):
            if addr == address and tid in toks and name is None:
                name, symbol = toks[tid].get("name"), toks[tid].get("symbol")
        pools.append({"address": a.get("address"), "reserve": fnum(a.get("reserve_in_usd")),
                      "created": epoch_of(a.get("pool_created_at")) if a.get("pool_created_at") else None,
                      "base": base, "quote": quote, "dex": ((rel.get("dex") or {}).get("data") or {}).get("id"),
                      "quote_liq": fnum(a.get("quote_token_liquidity_usd")), "base_liq": fnum(a.get("base_token_liquidity_usd"))})
    if not pools:
        return {"status": "not_listed"}
    return {"status": "ok", "name": name, "symbol": symbol, "pools": pools}


def cg_liquidity(cg, address, main):
    """SOL/USDC/USDT side of the main pool (pools/multi with include_composition, as in f2_liquidity.py)."""
    q, b = main.get("quote_liq"), main.get("base_liq")
    rep = main.get("reserve")
    if q is None and b is None:
        st, body, _ = cg.get(f"/onchain/networks/solana/pools/multi/{main['address']}", {"include_composition": "true"})
        if st != 200 or not isinstance(body, dict):
            return {"status": "unavailable", "message": MSG["cg_cap" if body == "cap" else "cg_failed"]}
        for p in body.get("data") or []:
            a = p.get("attributes") or {}
            if a.get("address") == main["address"]:
                q, b = fnum(a.get("quote_token_liquidity_usd")), fnum(a.get("base_token_liquidity_usd"))
                rep = fnum(a.get("reserve_in_usd")) if a.get("reserve_in_usd") is not None else rep
    side, val, flag = None, None, None
    if main["quote"] in QUOTES and main["quote"] != address:
        side, val = QUOTES[main["quote"]], q
    elif main["base"] in QUOTES and main["base"] != address:
        side, val = QUOTES[main["base"]], b
    else:
        flag = "no SOL/USDC/USDT side"
    if side and val is None:
        flag = "quote side value missing"
    return {"status": "ok", "source": "coingecko", "as_of": iso(now_s()), "quote_usd": val, "quote_token": side,
            "reported_usd": rep, "flag": flag, "pool": main["address"]}


def last_day_from_candles(lists):
    """Last UTC day with $1 or more of volume, candles of several pools summed per day (f1b_activity rule)."""
    vol = {}
    for cs in lists:
        for c in cs or []:
            try:
                day = int(c[0]) // 86400 * 86400
                vol[day] = vol.get(day, 0.0) + float(c[5] or 0)
            except (TypeError, ValueError, IndexError):
                continue
    days = [d for d, v in vol.items() if v >= 1.0]
    return dt.datetime.fromtimestamp(max(days), dt.timezone.utc).strftime("%Y-%m-%d") if days else None


def cg_last_day(cg, pools_used):
    lists, ok = [], 0
    for p in pools_used:
        st, body, _ = cg.get(f"/onchain/networks/solana/pools/{p}/ohlcv/day", {"limit": 1000, "currency": "usd"})
        if st == 200 and isinstance(body, dict):
            ok += 1
            lists.append((((body.get("data") or {}).get("attributes") or {}).get("ohlcv_list")) or [])
    if not ok:
        return {"status": "unavailable", "message": MSG["cg_failed"]}
    day = last_day_from_candles(lists)
    return {"status": "ok" if day else "no_day", "source": "coingecko", "as_of": iso(now_s()), "day": day,
            "pools": len(pools_used), "pool_addresses": list(pools_used)}


def cg_top_lists(cg, address, pools):
    out = {"status": "ok", "source": "coingecko", "as_of": iso(now_s())}
    for kind, path, params in (("traders", "top_traders", {"traders": 50, "include_address_label": "true"}),
                               ("holders", "top_holders", {"holders": 40})):
        st, body, _ = cg.get(f"/onchain/networks/solana/tokens/{address}/{path}", params)
        if st != 200 or not isinstance(body, dict):
            out[kind] = {"status": "unavailable", "message": MSG["cg_cap" if body == "cap" else "cg_failed"]}
            continue
        lst = (((body.get("data") or {}).get("attributes") or {}).get(kind)) or []
        ws = [x.get("address") for x in lst if isinstance(x, dict) and x.get("address")]
        pc = pools.count(ws)
        out[kind] = {"status": "ok", "listed": len(set(ws)), "pool_wallets": pc["pool_wallets"], "pool": pc["pool"]}
    if all(out[k].get("status") != "ok" for k in ("traders", "holders")):
        out["status"] = "unavailable"
        out["message"] = out["traders"].get("message")
    return out


# ---------------------------------------------------------------- lines 2-5 from the snapshot (dataset tokens)
def snapshot_lines(row, pools):
    core = row.get("core_id")
    tl = {"status": "ok", "source": "snapshot", "as_of": "2026-12-03"}
    for kind in ("traders", "holders"):
        listed = row.get(f"{kind}_listed") or 0
        pc_core = row.get(f"{kind}_pool_core")
        pool = None
        if pc_core is not None and pc_core == pc_core:
            c = int(pc_core)
            pool = {"core_id": c, "wallets": int(row.get(f"{kind}_pool_core_n") or 0),
                    "pool_size": pools.meta.get(c, {}).get("pool_wallets"),
                    "launches_seen": pools.meta.get(c, {}).get("pool_launches_seen"), "own_core": core == c}
        tl[kind] = {"status": "ok" if listed else "unavailable", "listed": int(listed),
                    "pool_wallets": int(row.get(f"{kind}_pool") or 0), "pool": pool}
        if not listed:
            tl[kind]["message"] = MSG["no_list"]
    nc_res = row.get("nc_result") or "no_match"
    nc = {"status": "ok", "source": "snapshot", "result": nc_res, "field": row.get("nc_field"), "coin": None}
    if nc_res != "no_match":
        nc["coin"] = {"id": row.get("nc_coin_id"), "name": row.get("nc_coin_name"), "symbol": row.get("nc_coin_symbol"),
                      "solana_address": row.get("nc_coin_sol"), "rank": row.get("nc_coin_rank")}
    liq = {"status": "ok", "source": "snapshot", "as_of": "2026-12-05", "quote_usd": fnum(row.get("quote_usd")),
           "quote_token": row.get("quote_token"), "reported_usd": fnum(row.get("reported_usd")),
           "flag": row.get("liquidity_flag"), "pool": row.get("main_pool")}
    day = row.get("last_day_1usd")
    ld = {"status": "ok" if day else "no_day", "source": "snapshot", "as_of": "2026-12-01", "day": day}
    return tl, nc, liq, ld


# ---------------------------------------------------------------- the lookup
def first_minute_block(raw, pools, own_core, token=None):
    if raw.get("status"):
        code = raw["status"]
        b = {"status": code, "message": MSG.get(code, MSG["rpc_error"])}
        if raw.get("t0"):
            b["t0"] = iso(raw["t0"])
        return b
    return summarize(raw["buys"], raw.get("creator"), raw["t0"], raw["source"], pools, own_core, raw.get("extra"), token)


CACHEABLE_FM = {"too_large", "not_a_mint"}
CHAIN_FAILED = {"first_call_failed", "rpc_error", "rpc_rate_limited", "rpc_cap", "timeout"}


def lookup(address, use_cache=True, force_chain=False):
    t_start = time.monotonic()
    deadline = t_start + DEADLINE_S
    if not valid_address(address):
        return {"ok": False, "schema": SCHEMA, "error": "invalid_address", "message": MSG["invalid_address"]}
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cpath = CACHE_DIR / f"{address}.json"
    version = data_version()
    stored = read_json(cpath)
    if stored and stored.get("token") != address:   # the Windows file system ignores letter case; addresses do not
        stored = None
    cached = stored if use_cache else None
    if cached and cached.get("data_version") == version and isinstance(cached.get("response"), dict) and (
            cached.get("cache_until") is None or cached["cache_until"] > now_s()):
        r = dict(cached["response"])
        r["cached"] = True
        r["seconds"] = round(time.monotonic() - t_start, 2)
        return r
    old_raw = (stored or {}).get("raw_first_minute")   # first-minute raw buys are kept even when the response expired
    cg = CG()
    pools = Pools()
    row = snapshot_row(address)
    own_core = int(row["core_id"]) if row and row.get("core_id") is not None else None
    res = {"ok": True, "schema": SCHEMA, "token": address, "generated_at": iso(now_s()), "cached": False,
           "dataset": {"in_dataset": row is not None, "core_id": own_core,
                       "sub_core_id": int(row["sub_core_id"]) if row and row.get("sub_core_id") is not None else None,
                       "core_confirmed": own_core in pools.confirmed if own_core else False,
                       "snapshot_date": SNAPSHOT_DATE},
           "token_info": {"name": row.get("name") if row else None, "symbol": row.get("symbol") if row else None,
                          "created": row.get("created") if row else None},
           "core1": pools.core1, "notes": []}
    cg_live = False
    fut = {}
    ex = cf.ThreadPoolExecutor(6)
    try:
        launch_pool, pool_t0 = None, None
        if row:
            tl, nc, liq, ld = snapshot_lines(row, pools)
        else:
            tp = cg_token_pools(cg, address)
            cg_live = True
            nc = {"status": "unavailable", "source": "coingecko"}
            if tp["status"] == "ok":
                res["token_info"].update(name=tp["name"], symbol=tp["symbol"])
                ps = tp["pools"]
                main = max(ps, key=lambda p: (p["reserve"] or 0.0))
                first = min(ps, key=lambda p: (p["created"] or 1e18))
                launch_pool, pool_t0 = first["address"], first["created"]
                if pool_t0:
                    res["token_info"]["created"] = iso(pool_t0)
                fut["liq"] = ex.submit(cg_liquidity, cg, address, main)
                fut["ld"] = ex.submit(cg_last_day, cg, sorted({main["address"], first["address"]}))
                fut["tl"] = ex.submit(cg_top_lists, cg, address, pools)
                if tp["name"] or tp["symbol"]:
                    nc = {"status": "ok", "source": "coingecko", **name_check(address, tp["name"], tp["symbol"])}
                else:
                    nc = {"status": "unavailable", "source": "coingecko", "message": "CoinGecko gives no name for this token."}
                tl = liq = ld = None
            else:
                code = {"not_listed": "cg_not_listed", "cap": "cg_cap"}.get(tp["status"], "cg_failed")
                un = {"status": "unavailable", "source": "coingecko", "message": MSG[code]}
                tl, nc, liq, ld = dict(un), dict(un), dict(un), dict(un)
                if code == "cg_not_listed":
                    nc["message"] = "CoinGecko gives no name for this token."
        # line 1
        raw = None
        # a raw first minute saved before SCHEMA 3 has no signatures: read it again (saved reads cost no calls)
        if old_raw and not force_chain and ((old_raw.get("source") in ("chain", "saved_chain_read") and
                                             old_raw.get("schema") == SCHEMA) or old_raw.get("status") in CACHEABLE_FM):
            raw = old_raw
        if raw is None and not force_chain:
            sv = saved_launch(address)
            if sv:
                raw = raw_from_saved(*sv)
        rpc_calls = 0
        if raw is None:
            raw = chain_first_minute(address, deadline, cg)
            rpc_calls += raw.pop("rpc_calls", 0) or 0
            young = launch_pool and pool_t0 and WINDOW_S + 60 < now_s() - pool_t0 < 86400
            if raw.get("status") in CHAIN_FAILED and not force_chain and young:
                alt = cg_first_minute(cg, launch_pool, pool_t0, address)
                if alt is not None:
                    rpc_calls += alt.pop("rpc_calls", 0) or 0
                    raw = alt
        res["first_minute"] = first_minute_block(raw, pools, own_core, address)
        for k, f in fut.items():
            if f is None:
                continue
            try:
                v = f.result(timeout=max(1.0, deadline - time.monotonic() + 3))
            except Exception as e:  # noqa: BLE001  (class name only)
                v = {"status": "unavailable", "message": MSG["cg_failed"], "error": type(e).__name__}
            if k == "liq":
                liq = v
            elif k == "ld":
                ld = v
            elif k == "tl":
                tl = v
        res["top_lists"], res["name_check"], res["liquidity"], res["last_day"] = tl, nc, liq, ld
        res["rpc_calls"] = rpc_calls
        res["cg_calls"] = cg.calls
        res["seconds"] = round(time.monotonic() - t_start, 2)
        # cache: raw first minute once the minute is over (with a 2-minute margin); response while it stays valid
        fm_done = raw.get("source") in ("chain", "saved_chain_read") and raw["t0"] + WINDOW_S < now_s() - 120
        keep_raw = raw if (fm_done or raw.get("status") in CACHEABLE_FM) else None
        any_failed = any(isinstance(x, dict) and x.get("status") == "unavailable" and x.get("message") in
                         (MSG["cg_failed"], MSG["cg_cap"]) for x in (tl, nc, liq, ld))
        if keep_raw or row:
            until = None if not cg_live else now_s() + CG_TTL_S
            if any_failed or not keep_raw:
                until = now_s()      # keep the raw first minute only; recompute the rest next time
            write_json(cpath, {"token": address, "response": res, "raw_first_minute": keep_raw, "data_version": version,
                               "cache_until": until})
        return res
    finally:
        ex.shutdown(wait=False, cancel_futures=True)


def main(argv):
    args = [a for a in argv[1:] if not a.startswith("--")]
    if len(args) != 1:
        print(json.dumps({"ok": False, "schema": SCHEMA, "error": "usage", "message": "usage: lookup.py <token address>"}))
        return 2
    try:
        r = lookup(args[0].strip(), use_cache="--no-cache" not in argv and "--chain" not in argv,
                   force_chain="--chain" in argv)
    except Exception as e:  # noqa: BLE001  (never print a message: it could hold a URL)
        r = {"ok": False, "schema": SCHEMA, "error": "internal_error", "exception": type(e).__name__,
             "message": "The lookup failed with an internal error."}
    sys.stdout.write(json.dumps(r, separators=(",", ":"), allow_nan=False, default=str) + "\n")
    sys.stdout.flush()
    return 0 if r.get("ok") else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
