"""STEP 1: wallets at scale (no API calls).

Reads data/raw/sample/sample.json, data/raw/traders/*.json, data/raw/holders/*.json, data/raw/tokens_multi/*.json.
Wallet set per token = traders U holders. Label-flagged addresses (common.NON_PERSON on any label value)
are dropped. Hub = kept wallet on more than 1% of the 50,000 tokens (> 500).
Writes data/derived/incidence.npz (token idx, wallet idx, role bits 1=trader 2=holder),
data/derived/wallets.parquet, data/derived/tokens_base.parquet, data/derived/s1.json.
"""
import collections
import concurrent.futures as cf
import json
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402


def parse_chunk(tokens):
    """-> list of (status_traders, status_holders, [(addr, role)], {addr: set(label strings)}) per token."""
    out = []
    for t in tokens:
        roles, labels, st = {}, {}, {}
        for kind, bit in (("traders", 1), ("holders", 2)):
            p = C.RAW / kind / f"{t}.json"
            if not p.exists():
                st[kind] = "missing"
                continue
            d = json.loads(p.read_text(encoding="utf-8"))
            st[kind] = d.get("status")
            body = d.get("body")
            data = body.get("data") if isinstance(body, dict) else None
            lst = ((data or {}).get("attributes") or {}).get(kind) or [] if isinstance(data, dict) else []
            fields = ("name", "label", "type") if kind == "traders" else ("label",)
            for x in lst:
                a = x.get("address")
                if not a:
                    continue
                roles[a] = roles.get(a, 0) | bit
                for f in fields:
                    v = x.get(f)
                    if v:
                        labels.setdefault(a, set()).add(f"{kind}.{f}={v}")
        out.append((st.get("traders"), st.get("holders"), list(roles.items()), labels))
    return out


def f(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return np.nan


def main():
    with C.Step("s1_wallets"):
        sample = json.loads((C.RAW / "sample" / "sample.json").read_text(encoding="utf-8"))["tokens"]
        tokens = [r["address"] for r in sample]
        N = len(tokens)

        # names: tokens/multi (new pull), then first-test sample, then base part of the pool name
        names = {}
        for p in sorted((C.RAW / "tokens_multi").glob("*.json")):
            b = json.loads(p.read_text(encoding="utf-8")).get("body")
            for x in (b.get("data") or []) if isinstance(b, dict) else []:
                a = x.get("attributes") or {}
                if a.get("address"):
                    names[a["address"]] = (a.get("name"), a.get("symbol"), "tokens_multi")
        old = json.loads((C.OLD / "sample.json").read_text(encoding="utf-8"))
        for r in old:
            if r["address"] not in names and r.get("name"):
                names[r["address"]] = (r.get("name"), r.get("symbol"), "first_test_sample")

        pool_addrs = set()
        trows = []
        for i, r in enumerate(sample):
            lp = r.get("listing_pool") or {}
            a = lp.get("attributes") or {}
            rel = lp.get("relationships") or {}
            if a.get("address"):
                pool_addrs.add(a["address"])
            nm = names.get(r["address"])
            if not nm:
                nm = ((a.get("name") or "").split(" / ")[0] or None, None, "pool_name")
            trows.append({"token_idx": i, "address": r["address"], "name": nm[0], "symbol": nm[1], "name_source": nm[2],
                          "created": r["first_pool_created_at"], "dex": ((rel.get("dex") or {}).get("data") or {}).get("id"),
                          "vol24_usd": f((a.get("volume_usd") or {}).get("h24")), "reserve_usd": f(a.get("reserve_in_usd")),
                          "pool_address": a.get("address"), "launchpad": json.dumps(r.get("launchpad_details")) if r.get("launchpad_details") else None})
        for p in sorted((C.RAW / "tokens_multi").glob("*.json")):
            b = json.loads(p.read_text(encoding="utf-8")).get("body")
            for x in (b.get("included") or []) if isinstance(b, dict) else []:
                if x.get("type") == "pool" and (x.get("attributes") or {}).get("address"):
                    pool_addrs.add(x["attributes"]["address"])

        widx, waddr = {}, []
        labels = collections.defaultdict(set)
        tok_a, wal_a, role_a = [], [], []
        st_t, st_h, n_w = [None] * N, [None] * N, [0] * N
        chunks = [tokens[i:i + 250] for i in range(0, N, 250)]
        with cf.ProcessPoolExecutor(6) as ex:
            for ci, res in enumerate(ex.map(parse_chunk, chunks)):
                base = ci * 250
                for k, (s_t, s_h, roles, labs) in enumerate(res):
                    ti = base + k
                    st_t[ti], st_h[ti], n_w[ti] = s_t, s_h, len(roles)
                    ws = np.empty(len(roles), dtype=np.int32)
                    rs = np.empty(len(roles), dtype=np.uint8)
                    for j, (a, bit) in enumerate(roles):
                        w = widx.get(a)
                        if w is None:
                            w = widx[a] = len(waddr)
                            waddr.append(a)
                        ws[j], rs[j] = w, bit
                    tok_a.append(np.full(len(roles), ti, dtype=np.int32))
                    wal_a.append(ws)
                    role_a.append(rs)
                    for a, s in labs.items():
                        labels[widx[a]].update(s)
                if ci % 40 == 0:
                    print(f"  parsed {min(base + 250, N):,}/{N:,} tokens, wallets so far {len(waddr):,}, peak {C.peak_mb()} MB", flush=True)
        tok = np.concatenate(tok_a)
        wal = np.concatenate(wal_a)
        role = np.concatenate(role_a)
        del tok_a, wal_a, role_a
        W = len(waddr)
        np.savez_compressed(C.DER / "incidence.npz", tok=tok, wal=wal, role=role)

        k_all = np.bincount(wal, minlength=W)
        k_tr = np.bincount(wal[(role & 1) > 0], minlength=W)
        k_ho = np.bincount(wal[(role & 2) > 0], minlength=W)
        flagged = np.zeros(W, dtype=bool)
        for w, s in labels.items():
            if any(C.NON_PERSON.search(l.split("=", 1)[1]) for l in s):
                flagged[w] = True
        is_pool = np.array([a in pool_addrs for a in waddr])
        hub_cut = C.HUB_SHARE * N
        kept = ~flagged
        hub = kept & (k_all > hub_cut)
        wdf = pd.DataFrame({"wallet_idx": np.arange(W, dtype=np.int32), "address": waddr, "flagged": flagged,
                            "is_api_pool_address": is_pool, "k": k_all.astype(np.int32),
                            "k_as_trader": k_tr.astype(np.int32), "k_as_holder": k_ho.astype(np.int32),
                            "hub": hub, "labels": [" | ".join(sorted(labels[w])) if w in labels else None for w in range(W)]})
        wdf.to_parquet(C.DER / "wallets.parquet", index=False)

        tdf = pd.DataFrame(trows)
        tdf["traders_status"] = [str(x) for x in st_t]
        tdf["holders_status"] = [str(x) for x in st_h]
        tdf["n_wallets_raw"] = n_w
        tdf.to_parquet(C.DER / "tokens_base.parquet", index=False)

        # --- STEP 1 numbers (kept wallets only)
        kk = k_all[kept]
        label_vals_dropped = collections.Counter(l for w in np.flatnonzero(flagged) for l in labels[w])
        keep_inc = kept[wal]
        hub_inc = hub[wal]
        tok_with_hub = np.unique(tok[hub_inc])
        tok_with_hub_tr = np.unique(tok[hub_inc & ((role & 1) > 0)])
        tok_with_hub_ho = np.unique(tok[hub_inc & ((role & 2) > 0)])
        tok_with_kept = np.unique(tok[keep_inc])
        kept_idx = np.flatnonzero(kept)
        cut30 = np.sort(kk)[-30] if len(kk) >= 30 else 0
        cand = [int(w) for w in kept_idx[kk >= cut30]]
        top30 = []
        for w in sorted(cand, key=lambda w: (-int(k_all[w]), waddr[w]))[:30]:
            top30.append({"wallet": waddr[w], "tokens": int(k_all[w]), "as_trader": int(k_tr[w]), "as_holder": int(k_ho[w]),
                          "labels": sorted(labels[w]) if w in labels else [], "is_api_pool_address": bool(is_pool[w])})
        hubs_k = np.sort(k_all[hub])[::-1]
        out = {
            "tokens": N,
            "token_status": {"traders": collections.Counter(map(str, st_t)), "holders": collections.Counter(map(str, st_h))},
            "tokens_with_any_wallet_before_drop": int(sum(1 for x in n_w if x)),
            "tokens_with_any_kept_wallet": int(len(tok_with_kept)),
            "incidences_token_wallet": int(len(tok)), "incidences_kept": int(keep_inc.sum()),
            "distinct_addresses_before_drop": W, "dropped_by_label": int(flagged.sum()), "distinct_wallets_kept": int(kept.sum()),
            "label_values_dropped": label_vals_dropped.most_common(),
            "label_values_seen_top": collections.Counter(l for s in labels.values() for l in s).most_common(40),
            "kept_wallets_that_are_api_pool_addresses": int((kept & is_pool).sum()),
            "kept_on_tokens": {"1": int((kk == 1).sum()), "2+": int((kk >= 2).sum()), "5+": int((kk >= 5).sum()),
                               "20+": int((kk >= 20).sum()), "100+": int((kk >= 100).sum()), "500+": int((kk >= 500).sum())},
            "kept_k_max": int(kk.max()), "kept_k_median": float(np.median(kk)), "kept_k_mean": round(float(kk.mean()), 3),
            "top30": top30,
            "hub_rule": f"kept wallet on more than {hub_cut:.0f} tokens",
            "hubs": int(hub.sum()), "hub_k_max": int(hubs_k[0]) if len(hubs_k) else 0,
            "hub_k_median": float(np.median(hubs_k)) if len(hubs_k) else 0, "hub_k_min": int(hubs_k[-1]) if len(hubs_k) else 0,
            "hub_incidences": int(hub_inc.sum()),
            "tokens_with_hub": int(len(tok_with_hub)), "share_tokens_with_hub": round(len(tok_with_hub) / N, 4),
            "tokens_with_hub_among_traders": int(len(tok_with_hub_tr)), "tokens_with_hub_among_holders": int(len(tok_with_hub_ho)),
            "name_source": collections.Counter(tdf["name_source"]),
        }
        C.save_json("s1.json", out)
        print(json.dumps({k: v for k, v in out.items() if k not in ("top30", "label_values_seen_top")}, indent=1, default=str))


if __name__ == "__main__":
    main()
