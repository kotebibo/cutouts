"""REFINE 3: outcomes and creators per v2 core (and per sub-core of core 1).

API calls: /onchain/networks/solana/tokens/{a}/info only, at most 6,000 HTTP calls in total for this
refinement (retries included; ledger data/derived/token_info_calls_refine.json, survives reruns).
Full lookups = EVERY token of each core with 20 <= tokens < 600. Cores are taken in ascending size order;
a core whose uncached tokens do not fit in the remaining budget is skipped whole (never sampled). Cores of
600+ tokens and sub-cores use cached responses only (coverage reported). Caches: data/raw/token_info/ (new
responses written here), research/maptest/raw/step5_token_info/.

Per core: tokens; share with zero 24h volume and share with 24h volume > 0 (saved pool record); median reserve
(USD); median age in days at T0 = 2026-12-02T00:19:41Z (sample time); DEX mix; share of tokens whose
normalised name occurs 2+ times in the core; token-info coverage; distinct developer addresses; share of
covered tokens launched by the 3 developers with most tokens; top-20 wallets (kept non-hub v2 wallets on 2+
core tokens, ranked by weight x tokens inside, weight 1/ln(1+k)): their tokens inside / all their tokens.
Label (cores and sub-cores with 20+ tokens): built only from those numbers.
Writes data/derived/cores.parquet, data/derived/subcores.parquet, data/derived/r3.json.
"""
import collections
import concurrent.futures as cf
import datetime as dt
import json
import os
import pathlib
import re
import sys
import threading
import time

import numpy as np
import pandas as pd
import requests

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

MAX_CALLS = 6000
RESERVE = 40                 # kept back for retries
RATE_PER_MIN = 380
FULL_MAX = 600
LABEL_MIN = 20
BASE = "https://pro-api.coingecko.com/api/v3"
CACHE = C.RAW / "token_info"
OLD_CACHE = C.OLD / "step5_token_info"
LEDGER = "token_info_calls_refine.json"
T0 = pd.Timestamp("2026-12-02T00:19:41Z")
_lock = threading.Lock()
_next = [0.0]


def _slot():
    with _lock:
        t = max(time.time(), _next[0])
        _next[0] = t + 60.0 / RATE_PER_MIN
    time.sleep(max(0.0, t - time.time()))


def cached(a):
    for d in (CACHE, OLD_CACHE):
        p = d / f"{a}.json"
        if p.exists():
            try:
                return json.loads(p.read_text(encoding="utf-8"))
            except ValueError:
                return None
    return None


def fetch(a, key, ledger):
    for attempt in range(4):
        with _lock:
            if ledger["calls"] >= MAX_CALLS:
                return None
            ledger["calls"] += 1
            if ledger["calls"] % 100 == 0:
                C.save_json(LEDGER, ledger)
        _slot()
        try:
            r = requests.get(f"{BASE}/onchain/networks/solana/tokens/{a}/info", timeout=60,
                             headers={"accept": "application/json", "x-cg-pro-api-key": key})
        except (requests.Timeout, requests.ConnectionError):
            time.sleep(5 * 2 ** attempt)
            continue
        if r.status_code in (408, 429):
            time.sleep((15 if r.status_code == 429 else 5) * 2 ** attempt)
            continue
        try:
            body = r.json()
        except ValueError:
            body = r.text[:300]
        d = {"status": r.status_code, "fetched_at": dt.datetime.now(dt.timezone.utc).isoformat(), "body": body}
        tmp = CACHE / f"{a}.json.tmp"
        tmp.write_text(json.dumps(d), encoding="utf-8")
        os.replace(tmp, CACHE / f"{a}.json")
        return d
    return None


def norm(name):
    return re.sub(r"[^0-9a-z]", "", (name or "").casefold())


def dev_of(a):
    d = cached(a)
    if d and d.get("status") == 200 and isinstance(d.get("body"), dict):
        return True, (((d["body"].get("data") or {}).get("attributes")) or {}).get("developer_address")
    return False, None


def pct(x):
    return f"{100 * x:.0f}%"


def stats(idx, tb, ctx, full):
    n = len(idx)
    sub = tb.iloc[idx]
    vol = sub["vol24_usd"]
    zero = int((vol == 0).sum())
    traded = int((vol > 0).sum())
    age = ((T0 - sub["created_ts"]).dt.total_seconds() / 86400.0)
    dex = collections.Counter(sub["dex"].fillna("unknown"))
    dm = dex.most_common()
    mix = ", ".join(f"{d} {100 * c / n:.1f}%" for d, c in dm[:4]) + (f", +{len(dm) - 4} more" if len(dm) > 4 else "")
    names = [norm(x) for x in sub["name"]]
    nc = collections.Counter(x for x in names if x)
    rep = sum(1 for x in names if x and nc[x] >= 2)
    covered, devs = 0, collections.Counter()
    for a in sub["address"]:
        ok, dev = dev_of(a)
        if ok:
            covered += 1
            if dev:
                devs[dev] += 1
    top3 = sum(c for _, c in devs.most_common(3))
    # top-20 wallets inside
    inside = collections.Counter()
    for i in idx:
        inside.update(ctx["wal_s"][ctx["starts"][i]:ctx["starts"][i + 1]].tolist())
    rows = [(w, ctx["weight"][w] * m, m) for w, m in inside.items() if m >= 2]
    rows.sort(key=lambda x: (-x[1], ctx["addr"][x[0]]))
    top20 = rows[:20]
    t20_in = sum(m for _, _, m in top20)
    t20_all = sum(int(ctx["k"][w]) for w, _, _ in top20)
    s = {"tokens": n, "share_zero_vol24": round(zero / n, 4), "share_traded_24h": round(traded / n, 4),
         "vol24_missing": int(vol.isna().sum()), "median_reserve_usd": float(np.nanmedian(sub["reserve_usd"])) if sub["reserve_usd"].notna().any() else None,
         "median_age_days": round(float(np.median(age)), 2), "created_earliest": str(sub["created_ts"].min())[:16],
         "created_latest": str(sub["created_ts"].max())[:16],
         "dex_mix": mix, "top_dex": dm[0][0], "top_dex_share": round(dm[0][1] / n, 4), "n_dex": len(dm),
         "share_name_repeated": round(rep / n, 4),
         "token_info_tokens": covered, "token_info_coverage": round(covered / n, 4), "dev_lookup_full": bool(full and covered == n),
         "distinct_dev_addresses": len(devs), "share_with_dev_address": round(sum(devs.values()) / covered, 4) if covered else None,
         "top3_dev_share": round(top3 / covered, 4) if covered else None,
         "top_dev_tokens": int(devs.most_common(1)[0][1]) if devs else 0,
         "top20_wallets": len(top20), "top20_wallet_inside_share": round(t20_in / t20_all, 4) if t20_all else None}
    return s


def label(s):
    parts = [f"{s['top_dex']} {pct(s['top_dex_share'])}", f"{pct(s['share_traded_24h'])} still trading",
             f"{pct(s['share_name_repeated'])} names reused", f"median age {s['median_age_days']:.0f} d"]
    if s["dev_lookup_full"]:
        parts.append(f"{s['distinct_dev_addresses']} devs, top 3 launched {pct(s['top3_dev_share'])}")
    else:
        parts.append(f"dev data for {pct(s['token_info_coverage'])}")
    if s["top20_wallet_inside_share"] is not None:
        parts.append(f"top-20 wallets {pct(s['top20_wallet_inside_share'])} inside")
    return ", ".join(parts)


def atomic_parquet(df, name):
    tmp = C.DER / (name + ".tmp")
    df.to_parquet(tmp, index=False)
    os.replace(tmp, C.DER / name)


def main():
    with C.Step("r3_core_outcomes"):
        CACHE.mkdir(parents=True, exist_ok=True)
        tb = pd.read_parquet(C.DER / "tokens_base.parquet")
        tb["created_ts"] = pd.to_datetime(tb["created"], utc=True)
        core = np.load(C.DER / "communities_v2.npz")["core_id"]
        sub = np.load(C.DER / "subcores_v2.npz")["sub_core_id"]
        core_v1 = np.load(C.DER / "communities.npz")["core_id"]
        ncore = int(core.max())
        members = {c: np.flatnonzero(core == c) for c in range(1, ncore + 1)}
        addr = tb["address"].to_numpy()

        # ---- token info plan: whole cores, 20 <= tokens < 600, ascending size
        ledger = C.load_json(LEDGER) or {"calls": 0, "runs": []}
        targets = sorted([c for c, m in members.items() if LABEL_MIN <= len(m) < FULL_MAX], key=lambda c: (len(members[c]), c))
        budget = MAX_CALLS - ledger["calls"] - RESERVE
        plan, covered_cores, skipped = [], [], []
        for c in targets:
            unc = [a for a in addr[members[c]] if cached(a) is None]
            if len(unc) <= budget:
                plan.extend(unc)
                budget -= len(unc)
                covered_cores.append(c)
            else:
                skipped.append({"core": c, "tokens": int(len(members[c])), "uncached": len(unc)})
        key = C.api_key() if plan else None
        st = collections.Counter()
        t_api = time.time()
        with cf.ThreadPoolExecutor(10) as ex:
            for d in ex.map(lambda a: fetch(a, key, ledger), plan):
                st[d["status"] if d else "no_response_or_cap"] += 1
        t_api = time.time() - t_api
        ledger["runs"].append({"at": dt.datetime.now(dt.timezone.utc).isoformat(), "planned": len(plan), "statuses": dict(st),
                               "calls_total_after": ledger["calls"]})
        C.save_json(LEDGER, ledger)

        # ---- wallet context (kept non-hub v2 wallets)
        inc = np.load(C.DER / "incidence.npz")
        tok, wal = inc["tok"], inc["wal"]
        wdf = pd.read_parquet(C.DER / "wallets.parquet", columns=["address", "flagged", "k"])
        hub = np.load(C.DER / "hubs_v2.npy")
        k = wdf["k"].to_numpy()
        ok = (~wdf["flagged"].to_numpy()) & ~hub
        selw = ok[wal]
        ts, ws = tok[selw], wal[selw]
        o = np.argsort(ts, kind="stable")
        ctx = {"wal_s": ws[o], "starts": np.searchsorted(ts[o], np.arange(len(tb) + 1)), "k": k,
               "weight": 1.0 / np.log1p(np.maximum(k, 1)), "addr": wdf["address"].to_numpy()}

        rows = []
        for c in range(1, ncore + 1):
            m = members[c]
            s = stats(m, tb, ctx, full=(c in covered_cores))
            ov = core_v1[m]
            s = {"core_id": c, "label": label(s) if len(m) >= LABEL_MIN else "", **s,
                 "main_v1_core": int(np.bincount(ov[ov > 0]).argmax()) if (ov > 0).any() else None,
                 "has_sub_cores": bool((sub[m] > 0).any())}
            rows.append(s)
        cores = pd.DataFrame(rows)
        cores["main_v1_core"] = cores["main_v1_core"].astype("Int32")
        atomic_parquet(cores, "cores.parquet")

        srows = []
        parent = 1
        for sid in range(1, int(sub.max()) + 1):
            m = np.flatnonzero(sub == sid)
            if len(m) == 0:
                continue
            s = stats(m, tb, ctx, full=False)
            srows.append({"sub_core_id": sid, "parent_core_id": parent, "label": label(s) if len(m) >= LABEL_MIN else "", **s})
        subs = pd.DataFrame(srows)
        atomic_parquet(subs, "subcores.parquet")

        not_full = [c for c in targets if c not in covered_cores]
        out = {"token_info": {"cap": MAX_CALLS, "calls_ledger_total": ledger["calls"], "planned_this_run": len(plan),
                              "statuses_this_run": dict(st), "api_seconds": round(t_api, 1), "order": "cores with 20-599 tokens, ascending size; whole cores only",
                              "target_cores": len(targets), "fully_covered_cores": len([c for c in targets if bool(cores.loc[c - 1, "dev_lookup_full"])]),
                              "cores_skipped_budget": skipped,
                              "target_cores_not_fully_covered": [{"core": c, "tokens": int(len(members[c])),
                                                                   "coverage": float(cores.loc[c - 1, "token_info_coverage"])} for c in targets
                                                                  if not bool(cores.loc[c - 1, "dev_lookup_full"])]},
               "cores_total": ncore, "cores_20plus": int((cores["tokens"] >= LABEL_MIN).sum()),
               "cores_labelled": int((cores["label"] != "").sum()), "sub_cores": len(subs),
               "sub_cores_labelled": int((subs["label"] != "").sum()) if len(subs) else 0,
               "cores_parquet_columns": list(cores.columns), "subcores_parquet_columns": list(subs.columns)}
        C.save_json("r3.json", out)
        print(json.dumps(out["token_info"], indent=1, default=str)[:3000])
        print({kk: v for kk, v in out.items() if kk != "token_info"})


if __name__ == "__main__":
    main()
