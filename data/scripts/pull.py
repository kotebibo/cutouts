"""Full token-map pull. Resumable: re-running skips everything already saved.

Phases (each resumes from what is on disk):
  A  exclusion list: reused from research/maptest/raw/step1 (wSOL + CoinGecko `stablecoins` Solana addresses)
  B  enumerate every Solana pool created 7-90 days before T0 with /onchain/pools/megafilter,
     1-hour absolute windows (fractional pool_created_hour_min/max computed at call time), all pages.
  C  candidate token per pool (base, or quote if base excluded); first-pool check for every candidate
     with /onchain/networks/solana/tokens/multi/{50}?include=top_pools.
  D  allocation: 50,000 tokens incl. the 2,000 from the first test; equal quota per 1-hour window,
     capped by what the window has (water-filling), random choice inside each window (seed 42).
     Saves the listing pool record of every sampled token.
  E  top_traders (50) and top_holders (40) for every sampled token, random order.
Rate: <= 400 calls/min (170 until 2026-12-02 17:30 UTC; raised on request, plan allows 500). 429 and timeouts/connection errors retried up to 3 times; other failures recorded.
Progress and problems are appended to research/mappull.md. Stops if /key remaining < 300,000.
The API key is read from D:\\gecko\\.env.local and never printed or written.
"""
import collections
import concurrent.futures as cf
import datetime as dt
import json
import pathlib
import random
import shutil
import sys
import threading
import time

import requests

ROOT = pathlib.Path(__file__).resolve().parents[2]   # repository root (was a fixed D:\gecko path)
RAW = ROOT / "data" / "raw"
REPORT = ROOT / "research" / "mappull.md"
OLD = ROOT / "research" / "maptest" / "raw"
ENV = ROOT / ".env.local"
BASE = "https://pro-api.coingecko.com/api/v3"
RATE_PER_MIN = 400  # was 170; raised on request 2026-12-02 (plan limit 500/min)
TARGET = 50_000
H_MIN, H_MAX = 168, 2160
QUOTA_FLOOR = 300_000
WSOL = "So11111111111111111111111111111111111111112"
WORKERS = 40  # was 4, then 16; 40 so slow top_traders calls (up to ~13 s) do not cap the rate

_lock = threading.Lock()
_next = [0.0]
stats = collections.Counter()
_key = [None]
stop_flag = threading.Event()
consec_fail = [0]


# ---------------------------------------------------------------- helpers
def key():
    if _key[0] is None:
        for line in ENV.read_text(encoding="utf-8").splitlines():
            if line.strip().startswith("COINGECKO_API_KEY="):
                _key[0] = line.split("=", 1)[1].strip().strip('"').strip("'")
        if not _key[0]:
            raise SystemExit("COINGECKO_API_KEY missing in .env.local")
    return _key[0]


def now():
    return dt.datetime.now(dt.timezone.utc)


def report(line):
    with _lock:
        if not REPORT.exists():
            REPORT.write_text("# Token map full pull\n\nProgress and problems only. Raw responses: `data/raw/`. "
                              "Script: `data/scripts/pull.py` (re-run the same command to resume).\n\n"
                              "## Log\n\n", encoding="utf-8")
        with REPORT.open("a", encoding="utf-8") as f:
            f.write(f"- {now().strftime('%Y-%m-%d %H:%M')} UTC: {line}\n")
    print(line, flush=True)


def save(rel, obj):
    p = RAW / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(json.dumps(obj), encoding="utf-8")
    tmp.replace(p)


def load(rel):
    p = RAW / rel
    if not p.exists():
        return None
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except ValueError:
        return None


def _slot():
    gap = 60.0 / RATE_PER_MIN
    with _lock:
        t = max(time.monotonic(), _next[0])
        _next[0] = t + gap
    d = t - time.monotonic()
    if d > 0:
        time.sleep(d)


def get(path, params=None):
    """(status, body). Retries 429 and timeouts/connection errors up to 3 times. status -1 = network error."""
    last = None
    for attempt in range(4):
        _slot()
        with _lock:
            stats["calls"] += 1
        try:
            r = requests.get(BASE + path, params=params or {}, timeout=60,
                             headers={"accept": "application/json", "x-cg-pro-api-key": key()})
        except (requests.Timeout, requests.ConnectionError) as e:
            last = (-1, f"network error: {type(e).__name__}")
            with _lock:
                stats["retry_timeout"] += 1
            time.sleep(5 * 2 ** attempt)
            continue
        except requests.RequestException as e:
            return -1, f"request error: {type(e).__name__}"
        if r.status_code == 429:
            last = (429, "HTTP 429")
            with _lock:
                stats["retry_429"] += 1
            time.sleep(15 * 2 ** attempt)
            continue
        if r.status_code == 408:  # server-side timeout: retried like a client timeout
            last = (408, "HTTP 408")
            with _lock:
                stats["retry_timeout"] += 1
            time.sleep(5 * 2 ** attempt)
            continue
        try:
            body = r.json()
        except ValueError:
            body = r.text[:300]
        return r.status_code, body
    return last


def remaining_quota():
    s, b = get("/key")
    if s == 200 and isinstance(b, dict):
        return b.get("current_remaining_monthly_calls")
    return None


def check_quota(context):
    rem = remaining_quota()
    if rem is not None and rem < QUOTA_FLOOR:
        report(f"STOP: remaining quota {rem:,} < {QUOTA_FLOOR:,} ({context}). Re-run to resume when quota allows.")
        stop_flag.set()
    return rem


def failure(kind, ident, status, body):
    with _lock:
        stats[f"fail_{kind}"] += 1
        with (RAW / "failures.jsonl").open("a", encoding="utf-8") as f:
            f.write(json.dumps({"at": now().isoformat(), "kind": kind, "id": ident, "status": status,
                                "error": body if isinstance(body, str) else json.dumps(body)[:300]}) + "\n")
        consec_fail[0] += 1


def ok():
    with _lock:
        consec_fail[0] = 0


_breaker_lock = threading.Lock()


def breaker():
    """Pause if many consecutive failures (network down); exit after 30 min of failures."""
    if consec_fail[0] < 20:
        return
    if not _breaker_lock.acquire(blocking=False):
        time.sleep(60)          # another thread is already handling the pause
        return
    try:
        _breaker_body()
    finally:
        _breaker_lock.release()


def _breaker_body():
    if consec_fail[0] >= 20:
        report(f"PROBLEM: {consec_fail[0]} consecutive failed calls; pausing 5 min.")
        for _ in range(6):
            time.sleep(300)
            s, _ = get("/ping")
            if s == 200:
                with _lock:
                    consec_fail[0] = 0
                report("Calls succeed again; continuing.")
                return
        report("STOP: calls kept failing for 30 min. Re-run to resume.")
        stop_flag.set()


# ---------------------------------------------------------------- state
def state():
    st = load("state.json")
    if not st:
        st = {"T0": now().replace(microsecond=0).isoformat(), "created": now().isoformat()}
        save("state.json", st)
    return st


def T0():
    return dt.datetime.fromisoformat(state()["T0"])


# ---------------------------------------------------------------- phase A
def exclusions():
    excl = {WSOL}
    cats_dir = OLD / "step1"
    for name in ["categories_list.json", "coins_list_platforms.json"] + \
                [p.name for p in cats_dir.glob("stable_markets_p*.json")]:
        dst = RAW / "sampling" / name
        if not dst.exists():
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(cats_dir / name, dst)
    ids = set()
    for p in (RAW / "sampling").glob("stable_markets_p*.json"):
        b = json.loads(p.read_text(encoding="utf-8"))["body"]
        ids.update(x["id"] for x in b or [])
    lst = json.loads((RAW / "sampling" / "coins_list_platforms.json").read_text(encoding="utf-8"))["body"]
    for c in lst:
        if c["id"] in ids and (c.get("platforms") or {}).get("solana"):
            excl.add(c["platforms"]["solana"])
    return excl


# ---------------------------------------------------------------- phase B
N_WIN = H_MAX - H_MIN


def window_bounds(i):
    end = T0() - dt.timedelta(hours=H_MIN + i)          # newest edge
    return end - dt.timedelta(hours=1), end


FULL_LIST_MAX = 100     # list a window completely if it is estimated to hold <= this many pools
POOLS_PER_DENSE = 100   # otherwise collect about this many pools from random slices of the hour
MAX_SLICES = 12


def mf_page(rel, i, start, end, page, kind):
    """Fetch (or load) one megafilter page for the absolute interval [start, end]. Returns data list or None."""
    old = load(rel)
    if old and old.get("status") == 200:
        return old["body"].get("data", [])
    t = now()
    params = {"networks": "solana", "sort": "pool_created_at_desc", "page": page,
              "pool_created_hour_min": round((t - end).total_seconds() / 3600, 6),
              "pool_created_hour_max": round((t - start).total_seconds() / 3600, 6)}
    s, b = get("/onchain/pools/megafilter", params)
    if s != 200:
        failure("megafilter", rel, s, b)
        breaker()
        return None
    ok()
    save(rel, {"status": s, "fetched_at": t.isoformat(), "window": i, "kind": kind,
               "interval_start": start.isoformat(), "interval_end": end.isoformat(), "params": params, "body": b})
    return b.get("data", []) if isinstance(b, dict) else []


def enum_window(i):
    """Sparse window (<= FULL_LIST_MAX pools est.): list every page. Dense window: page 1 of the full hour is only a
    density probe (kind=probe, not used as candidates); then random non-overlapping slices of the hour, all pages of
    each slice (max 3), until POOLS_PER_DENSE pools or MAX_SLICES slices."""
    if stop_flag.is_set() or (RAW / "megafilter" / f"w{i:04d}.done").exists():
        return
    start, end = window_bounds(i)
    first = mf_page(f"megafilter/w{i:04d}_p001.json", i, start, end, 1, "full")
    if first is None:
        return
    if len(first) < 20:
        save(f"megafilter/w{i:04d}.done", {"method": "full", "pages": 1, "pools": len(first), "est_total": len(first)})
        return
    oldest = min(dt.datetime.fromisoformat(p["attributes"]["pool_created_at"].replace("Z", "+00:00")) for p in first)
    span_min = max((end - oldest).total_seconds() / 60, 0.05)
    per_min = 20 / span_min
    est_total = per_min * 60
    if est_total <= FULL_LIST_MAX:
        page, n = 1, len(first)
        data = first
        while len(data) == 20 and page < 50 and not stop_flag.is_set():
            page += 1
            data = mf_page(f"megafilter/w{i:04d}_p{page:03d}.json", i, start, end, page, "full")
            if data is None:
                return
            n += len(data)
        if stop_flag.is_set():
            return
        save(f"megafilter/w{i:04d}.done", {"method": "full", "pages": page, "pools": n, "est_total": round(est_total, 1)})
        return
    # dense: mark page 1 as probe
    d = load(f"megafilter/w{i:04d}_p001.json")
    if d and d.get("kind") != "probe":
        d["kind"] = "probe"
        save(f"megafilter/w{i:04d}_p001.json", d)
    width = min(max(16 / per_min, 0.25), 15.0)                       # minutes, aims at ~16 pools per slice
    slots = int(60 // width)
    order = list(range(slots))
    random.Random(100_000 + i).shuffle(order)
    n, used = 0, 0
    for k, slot in enumerate(order[:MAX_SLICES]):
        if n >= POOLS_PER_DENSE or stop_flag.is_set():
            break
        s0 = start + dt.timedelta(minutes=slot * width)
        s1 = s0 + dt.timedelta(minutes=width)
        page = 1
        while True:
            data = mf_page(f"megafilter/w{i:04d}_s{k:02d}_p{page}.json", i, s0, s1, page, "slice")
            if data is None:
                return
            n += len(data)
            if len(data) < 20 or page >= 3:
                break
            page += 1
        used += 1
    if stop_flag.is_set():
        return
    save(f"megafilter/w{i:04d}.done", {"method": "slices", "slices": used, "slice_minutes": round(width, 3),
                                       "pools": n, "est_total": round(est_total, 1)})


def phase_b():
    todo = [i for i in range(N_WIN) if not (RAW / "megafilter" / f"w{i:04d}.done").exists()]
    if not todo:
        return True
    report(f"Phase B (pool listing): {len(todo):,} of {N_WIN:,} one-hour windows to list.")
    c0 = stats["calls"]
    with cf.ThreadPoolExecutor(WORKERS) as ex:
        list(ex.map(enum_window, todo))
    dones = [load(f"megafilter/w{i:04d}.done") for i in range(N_WIN)
             if (RAW / "megafilter" / f"w{i:04d}.done").exists()]
    full = [x for x in dones if x["method"] == "full"]
    sl = [x for x in dones if x["method"] == "slices"]
    report(f"Phase B: {len(dones):,}/{N_WIN:,} windows listed ({len(full):,} listed completely, {len(sl):,} sampled "
           f"by random slices); {sum(x['pools'] for x in dones):,} pool rows collected; estimated pools in range "
           f"{int(sum(x['est_total'] for x in dones)):,}; {stats['calls'] - c0:,} calls this run.")
    return len(dones) == N_WIN


# ---------------------------------------------------------------- phase C
def rel_id(rel):
    d = (rel or {}).get("data") or {}
    return d.get("id", "").split("_", 1)[1] if d.get("id") else None


def candidates(excl):
    """Candidate tokens from all saved listing pages except dense-window probes (kind == 'probe')."""
    cand, seen_pools = {}, set()
    for i in range(N_WIN):
        for f in sorted((RAW / "megafilter").glob(f"w{i:04d}_*.json")):
            d = json.loads(f.read_text(encoding="utf-8"))
            if d.get("kind") == "probe" or d.get("status") != 200:
                continue
            for p in d["body"].get("data", []):
                if p["id"] in seen_pools:
                    continue
                seen_pools.add(p["id"])
                rel = p.get("relationships", {})
                base, quote = rel_id(rel.get("base_token")), rel_id(rel.get("quote_token"))
                t = base if base and base not in excl else (quote if quote and quote not in excl else None)
                if not t:
                    continue
                created = p["attributes"].get("pool_created_at")
                cur = cand.get(t)
                if cur is None or created < cur["pool"]["attributes"]["pool_created_at"]:
                    cand[t] = {"pool": p, "window": i, "fetched_at": d["fetched_at"]}
    return cand


def multi_batch(args):
    k, addrs = args
    rel = f"tokens_multi/b{k:05d}.json"
    old = load(rel)
    if (old and old.get("status") == 200) or stop_flag.is_set():
        return
    s, b = get("/onchain/networks/solana/tokens/multi/" + ",".join(addrs), {"include": "top_pools"})
    if s != 200:
        failure("tokens_multi", f"b{k}", s, b)
        breaker()
        return
    ok()
    save(rel, {"status": s, "fetched_at": now().isoformat(), "addresses": addrs, "body": b})


def phase_c(cand):
    toks = sorted(cand)
    batches = [(k, toks[k * 50:(k + 1) * 50]) for k in range((len(toks) + 49) // 50)]
    todo = [b for b in batches if not ((load(f"tokens_multi/b{b[0]:05d}.json") or {}).get("status") == 200)]
    if todo:
        report(f"Phase C (first-pool check): {len(cand):,} candidate tokens, {len(todo):,} of {len(batches):,} "
               f"tokens/multi batches to fetch.")
        with cf.ThreadPoolExecutor(WORKERS) as ex:
            list(ex.map(multi_batch, todo))
    missing = [b[0] for b in batches if not ((load(f"tokens_multi/b{b[0]:05d}.json") or {}).get("status") == 200)]
    info = {}
    for k, _ in batches:
        d = load(f"tokens_multi/b{k:05d}.json")
        if not d or d.get("status") != 200:
            continue
        b = d["body"]
        pools = {p["id"]: p for p in b.get("included", []) if p.get("type") == "pool"}
        for x in b.get("data", []):
            a = x["attributes"]
            tp = [pools[r["id"]] for r in (x.get("relationships", {}).get("top_pools", {}).get("data") or [])
                  if r["id"] in pools]
            info[a["address"]] = {"top_pool_created": [p["attributes"].get("pool_created_at") for p in tp
                                                       if p["attributes"].get("pool_created_at")],
                                  "launchpad_details": a.get("launchpad_details")}
    return info, missing


# ---------------------------------------------------------------- phase D
def phase_d(cand, info):
    t0 = T0()
    lo, hi = t0 - dt.timedelta(hours=H_MAX), t0 - dt.timedelta(hours=H_MIN)
    old_sample = json.loads((OLD / "sample.json").read_text(encoding="utf-8"))
    reused = {r["address"] for r in old_sample}
    elig = {}
    dropped = collections.Counter()
    for t, c in cand.items():
        dates = [c["pool"]["attributes"]["pool_created_at"]] + (info.get(t, {}).get("top_pool_created") or [])
        first = min(dates)
        fdt = dt.datetime.fromisoformat(first.replace("Z", "+00:00"))
        if t not in info:
            dropped["not_in_tokens_multi_kept"] += 1
        if not (lo <= fdt <= hi):
            dropped["first_pool_outside_7_90d"] += 1
            if t not in reused:
                continue
        w = min(max(int((hi - fdt).total_seconds() // 3600), 0), N_WIN - 1)
        elig[t] = {"window": w, "first_pool_created_at": first}
    for r in old_sample:
        if r["address"] not in elig:
            fdt = dt.datetime.fromisoformat(r["first_pool_created_at"].replace("Z", "+00:00"))
            w = min(max(int((hi - fdt).total_seconds() // 3600), 0), N_WIN - 1)
            elig[r["address"]] = {"window": w, "first_pool_created_at": r["first_pool_created_at"],
                                  "not_in_new_listing": True}
            dropped["reused_not_in_new_listing"] += 1
    by_w = collections.defaultdict(list)
    reused_w = collections.Counter()
    for t, e in elig.items():
        if t in reused:
            reused_w[e["window"]] += 1
        else:
            by_w[e["window"]].append(t)
    rng = random.Random(42)
    for w in range(N_WIN):
        by_w[w].sort()
        rng.shuffle(by_w[w])

    def total(L):
        return sum(max(reused_w[w], min(reused_w[w] + len(by_w[w]), L)) for w in range(N_WIN))

    top = max(reused_w[w] + len(by_w[w]) for w in range(N_WIN))
    lo_L, hi_L = 0, top
    while lo_L < hi_L:
        mid = (lo_L + hi_L) // 2
        if total(mid) >= TARGET:
            hi_L = mid
        else:
            lo_L = mid + 1
    L = lo_L
    sel = {w: max(reused_w[w], min(reused_w[w] + len(by_w[w]), L)) for w in range(N_WIN)}
    excess = sum(sel.values()) - TARGET
    capped = [w for w in range(N_WIN) if sel[w] == L and sel[w] > reused_w[w]]
    rng.shuffle(capped)
    for w in capped[:max(excess, 0)]:
        sel[w] -= 1
    sample = [t for t in elig if t in reused]
    for w in range(N_WIN):
        sample += by_w[w][:sel[w] - reused_w[w]]
    below = sum(1 for w in range(N_WIN) if reused_w[w] + len(by_w[w]) < L)
    per_day = collections.Counter(elig[t]["window"] // 24 for t in sample)
    days = [per_day.get(d, 0) for d in range(N_WIN // 24)]
    recs = []
    for t in sorted(sample, key=lambda a: elig[a]["first_pool_created_at"]):
        c = cand.get(t)
        recs.append({"address": t, "window": elig[t]["window"], "first_pool_created_at": elig[t]["first_pool_created_at"],
                     "reused_from_first_test": t in reused, "listing_fetched_at": c["fetched_at"] if c else None,
                     "listing_pool": c["pool"] if c else None,
                     "launchpad_details": info.get(t, {}).get("launchpad_details")})
    save("sample/sample.json", {"T0": state()["T0"], "level_per_window": L, "tokens": recs})
    report(f"Phase D (allocation): {len(cand):,} candidates, {len(elig):,} eligible, sample {len(sample):,} "
           f"(reused {len(reused):,}). Per-window cap {L}; {below:,} of {N_WIN:,} windows had fewer eligible tokens "
           f"than the cap. Tokens per day: min {min(days):,}, median {sorted(days)[len(days) // 2]:,}, max {max(days):,}. "
           f"Counters: {dict(dropped)}.")
    if len(sample) < TARGET:
        report(f"PROBLEM: only {len(sample):,} eligible tokens exist in the listing; target {TARGET:,} not reached.")
    if below:
        report(f"PROBLEM: spread is not even. {below:,} one-hour windows have fewer eligible tokens than the per-window "
               f"cap of {L}; the shortfall was filled from denser windows. Per-day counts are in data/raw/sample/sample.json.")
    return [r["address"] for r in recs]


# ---------------------------------------------------------------- phase E
def resolved(kind, t):
    d = load(f"{kind}/{t}.json")
    return bool(d) and (d.get("status") == 200 or (isinstance(d.get("status"), int) and 400 <= d["status"] < 500
                                                     and d["status"] not in (408, 429)))


def fetch(kind, t):
    if stop_flag.is_set() or resolved(kind, t):
        return
    if kind == "traders":
        path, params = f"/onchain/networks/solana/tokens/{t}/top_traders", {"traders": 50,
                                                                           "include_address_label": "true"}
    else:
        path, params = f"/onchain/networks/solana/tokens/{t}/top_holders", {"holders": 40}
    s, b = get(path, params)
    if s == 200 or (isinstance(s, int) and 400 <= s < 500 and s not in (408, 429)):
        save(f"{kind}/{t}.json", {"status": s, "fetched_at": now().isoformat(), "params": params, "body": b})
        if s == 200:
            ok()
        else:
            failure(kind, t, s, b)
    else:
        failure(kind, t, s, b)
        breaker()


def phase_e(sample):
    for kind in ("traders", "holders"):
        for t in sample:
            src, dst = OLD / kind / f"{t}.json", RAW / kind / f"{t}.json"
            if src.exists() and not dst.exists():
                dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy(src, dst)
    # Order: first an even core (the same number of random tokens from every creation day = the smallest
    # day count), then all other tokens in random order. Any prefix stays usable if the run is cut short.
    recs = load("sample/sample.json")["tokens"]
    day = {r["address"]: r["window"] // 24 for r in recs}
    by_day = collections.defaultdict(list)
    for t in sorted(sample):
        by_day[day.get(t, -1)].append(t)
    core_n = min(len(v) for v in by_day.values())
    rng = random.Random(7)
    core, rest = [], []
    for d in sorted(by_day):
        v = by_day[d][:]
        rng.shuffle(v)
        core += v[:core_n]
        rest += v[core_n:]
    rng.shuffle(core)
    rng.shuffle(rest)
    order = core + rest
    save("sample/fetch_order.json", {"core_per_day": core_n, "core_size": len(core), "order": order})
    done = [t for t in order if resolved("traders", t) and resolved("holders", t)]
    done_set = set(done)
    todo = [t for t in order if t not in done_set]
    report(f"Phase E (traders/holders): {len(done):,} of {len(order):,} tokens already done, {len(todo):,} to go. "
           f"Order: even core of {core_n} tokens per creation day ({len(core):,} tokens) first, then the rest; "
           f"order saved in data/raw/sample/fetch_order.json.")
    n_done = len(done)
    next_line = (n_done // 5000 + 1) * 5000
    next_quota = (n_done // 1000 + 1) * 1000
    c0 = stats["calls"]
    # One continuous pool (no per-chunk drain, so one slow call no longer holds up the others).
    # n_done advances by one token per two finished calls; fetch() returns at once after a stop.
    pairs = [(k, t) for t in todo for k in ("traders", "holders")]
    with cf.ThreadPoolExecutor(WORKERS) as ex:
        futs = [ex.submit(fetch, k, t) for k, t in pairs]
        for j, f in enumerate(cf.as_completed(futs), 1):
            f.result()
            if j % 2:
                continue
            n_done += 1
            if n_done < next_quota:
                continue
            next_quota += 1000
            rem = check_quota(f"{n_done:,} tokens")
            if n_done >= next_line or n_done >= len(order):
                next_line += 5000
                fails = stats["fail_traders"] + stats["fail_holders"]
                report(f"{n_done:,}/{len(order):,} tokens done; calls this run {stats['calls']:,} "
                       f"(traders/holders {stats['calls'] - c0:,}); traders/holders failures this run {fails:,}; "
                       f"retries 429 {stats['retry_429']:,}, timeout {stats['retry_timeout']:,}; "
                       f"remaining quota {rem if rem is None else f'{rem:,}'}.")
    return n_done


# ---------------------------------------------------------------- main
def main():
    st = state()
    rem = check_quota("start")
    report(f"Run started. T0 = {st['T0']}. Remaining quota {rem if rem is None else f'{rem:,}'}.")
    if stop_flag.is_set():
        return
    excl = exclusions()
    if not phase_b() or stop_flag.is_set():
        report("Stopped during Phase B; re-run to resume.")
        return
    cand = candidates(excl)
    info, missing = phase_c(cand)
    if stop_flag.is_set():
        report("Stopped during Phase C; re-run to resume.")
        return
    if missing:
        report(f"PROBLEM: {len(missing)} tokens/multi batches failed; their tokens use the listing date only.")
    sample_file = load("sample/sample.json")
    sample = [r["address"] for r in sample_file["tokens"]] if sample_file else phase_d(cand, info)
    if "--stop-after-d" in sys.argv:
        report(f"Stopped after Phase D on request (--stop-after-d); sample has {len(sample):,} tokens.")
        return
    n = phase_e(sample)
    rem = remaining_quota()
    status = "STOPPED" if stop_flag.is_set() else "FINISHED"
    report(f"{status}: {n:,}/{len(sample):,} tokens done; calls this run {stats['calls']:,}; failures "
           f"{dict((k, v) for k, v in stats.items() if k.startswith('fail_'))}; remaining quota "
           f"{rem if rem is None else f'{rem:,}'}.")


if __name__ == "__main__":
    main()
