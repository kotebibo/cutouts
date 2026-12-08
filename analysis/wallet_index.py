"""Wallet history and evidence files for the token check (no API or RPC calls). Run after n2_launch_cores.py.

Writes:
  data/derived/launch_buy_sigs.parquet   one row per first-minute buy of a token read from the chain, in the row order of
      launch_buys.parquet: token, wallet, t_offset_s, usd, sig (the transaction signature). launch_buys.parquet keeps no
      signatures, so they are recovered from the saved raw chain reads (data/raw/rpc: the token record's first60 list and
      its transactions) with launch_parse.first_minute and the creator saved in launch_tokens.parquet, the call that made
      launch_buys.parquet. Every recovered row is checked against launch_buys.parquet (same wallet, second and size, in
      order); a token whose rows do not match gets no signatures. Without data/raw/rpc the existing file is kept.
  data/derived/launch_token_sigs.parquet  token, first_sig (earliest transaction of the read), creator_sell_sig (the
      transaction of the creator's first sell, when launch_tokens.creator_sell_delay_s is set and a saved transaction at
      that second shows the creator selling; otherwise null).
  web/public/data/wallet_static/NN.json  the wallet page (web/app/wallet): NN = FNV-1a 32-bit(address) mod 256, as two
      hex digits. {"k": {"<k>": "address address ..."}, "w": {address: [k, label, pools, launch_buys]}}: k = tokens whose
      saved top-trader / top-holder lists hold the wallet (wallets.parquet k; 0 when the wallet is in none), label =
      CoinGecko's address label (flagged wallets), pools = [[core_id, launches_seen_any, seen_buying_at_launch 0/1,
      core_tokens_listed]] (wallet_pools.parquet, confirmed cores), launch_buys = [[read token index, second of the first
      buy, buys, USD of the first buy]] (launch_buys.parquet). Wallets with nothing but k sit in "k", grouped by k.
      Written: wallets on MIN_K (2) or more dataset tokens, plus every pool wallet and first-minute buyer of a read token.
  web/public/data/wallet_static/meta.json  read tokens [[address, core_id, masked name, masked symbol]], pool sizes,
      confirmed cores, MIN_K, shard count.
  web/public/data/token_static/NN.json   evidence for the token card, same shard rule on the token address.
      {"t": {address: [main pool, masked name, masked symbol, f?]}}; f only for tokens read from the chain:
      {"t0": t0 epoch, "n": buys, "s0": first_sig, "cs": creator_sell_sig, "md": signature(s) of the buy(s) at the
      median first-minute buy (lookup.summarize's median), "b": buyer rows [wallet, k, in_lists 0/1 (the wallet is on
      this token's own saved lists), second of the first buy, buys, USD of the first buy, signature of the first buy,
      sub-cent buys, (label, pools [[core, launches_seen_any, seen 0/1]] when either is set)]}, rows sorted by other
      tokens (k - in_lists) descending, then first second, then address.
  data/derived/wallet_index.json         counts, checks and file sizes.
Names are masked with the map's rule (web/scripts/build_data.py masked_set + scripts/mask-names.mjs), so no unmasked name
reaches these files.
"""
import argparse
import collections
import json
import os
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

WEB_DATA = C.ROOT / "web" / "public" / "data"
WALLET_DIR = WEB_DATA / "wallet_static"
TOKEN_DIR = WEB_DATA / "token_static"
SHARDS = 256
MIN_K = 2
SIGS_FILE = C.DER / "launch_buy_sigs.parquet"
TOKEN_SIGS_FILE = C.DER / "launch_token_sigs.parquet"
HIDDEN = "(hidden)"


B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"
BIN_MAGIC = b"CWK1"
K_MAX = 0xFFFF


def b58_32(s):
    """Base58 address -> its 32 bytes (lookup.valid_address checks the same length)."""
    n = 0
    for c in s:
        n = n * 58 + B58.index(c)
    lead = len(s) - len(s.lstrip("1"))
    out = b"\x00" * lead + (n.to_bytes((n.bit_length() + 7) // 8, "big") if n else b"")
    if len(out) != 32:
        raise ValueError("not a 32-byte address")
    return out


def write_bin(p, rows):
    """rows: sorted [(32-byte key, k)] -> "CWK1", uint32 count, the keys, then uint16 k each (little-endian)."""
    import struct
    body = bytearray(BIN_MAGIC + struct.pack("<I", len(rows)))
    for key, _ in rows:
        body += key
    for _, k in rows:
        if not 0 <= k <= K_MAX:
            raise ValueError("k out of range")
        body += struct.pack("<H", k)
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_bytes(bytes(body))
    os.replace(tmp, p)
    return p.stat().st_size


def fnv_shard(address, n=SHARDS):
    """FNV-1a 32-bit of the address, mod n (web/components/lookup/extras.ts shardOf256 uses the same)."""
    h = 0x811C9DC5
    for b in address.encode("ascii"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h % n


def s4(x):
    """4 significant digits, as lookup.sig4; ints stay ints."""
    import lookup as LK
    v = LK.sig4(x)
    return None if v is None else (int(v) if float(v).is_integer() and abs(v) < 1e15 else v)


def write_json(p, obj):
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(json.dumps(obj, separators=(",", ":"), ensure_ascii=False, allow_nan=False), encoding="utf-8")
    os.replace(tmp, p)
    return p.stat().st_size


# ---------------------------------------------------------------- signatures from the saved raw reads
def creator_sell_sig(L, P, a, rec, creator, delay):
    """The transaction of the creator's first sell at t0 + delay: the first-minute transactions first, then the token's and
    its pools' saved signature lists at that second (transactions saved in data/raw/rpc/tx only)."""
    if delay is None or delay != delay or not creator:
        return None
    t0 = rec["t0"]
    want = t0 + int(delay)
    for s in rec.get("first60") or []:
        t = L.tx(s)
        if t and (t.get("blockTime") or t0) == want:
            if any(tr["wallet"] == creator and tr["side"] == "sell" for tr in P.trades(t, a)):
                return s
    cands = []
    for addr in [a] + [p for p in (rec.get("counts") or {}) if p != a]:
        d = L.jload(L.RAW / "sigs" / f"{addr}.json") or {}
        cands += [x["s"] for x in d.get("sigs") or [] if x.get("t") == want and not x.get("e")]
    for s in dict.fromkeys(cands):
        t = L.tx(s)
        if t and any(tr["wallet"] == creator and tr["side"] == "sell" for tr in P.trades(t, a)):
            return s
    return None


def recover_sigs(lt, lb):
    """-> (buy sigs DataFrame in launch_buys order, token sigs DataFrame, stats) or None when raw reads are missing."""
    import launch_parse as L
    import q1_parse as P
    if not (L.RAW / "token").exists() or not (L.RAW / "tx").exists():
        return None
    price = L.Price()
    by_tok = {t: g for t, g in lb.groupby("token", sort=False)}
    out_rows, tok_rows = [], []
    st = collections.Counter()
    for r in lt.itertuples(index=False):
        a = r.token
        rec = L.token_record(a)
        if not rec or rec.get("status") != "ok" or not rec.get("t0"):
            st["no_record"] += 1
            tok_rows.append({"token": a, "first_sig": None, "creator_sell_sig": None})
            continue
        rec = dict(rec, creator=r.creator)
        g = by_tok.get(a)
        saved = [] if g is None else list(zip(g["wallet"], g["t_offset_s"].astype(int), g["usd"]))
        fm = L.first_minute(a, rec, price)
        rows = fm["rows"]
        same = len(rows) == len(saved) and all(
            x["wallet"] == w and int(x["t_offset_s"]) == t and (
                (x["usd"] is None and u != u) or (x["usd"] is not None and u == u and abs(float(x["usd"]) - float(u)) <= 1e-9 * max(1.0, abs(float(u)))))
            for x, (w, t, u) in zip(rows, saved))
        if same:
            st["tokens_matched"] += 1
            st["buys_matched"] += len(rows)
            out_rows += [{"token": a, "wallet": w, "t_offset_s": t, "usd": u, "sig": x["sig"]}
                         for x, (w, t, u) in zip(rows, saved)]
        else:
            st["tokens_mismatched"] += 1
            st["buys_without_sig"] += len(saved)
            out_rows += [{"token": a, "wallet": w, "t_offset_s": t, "usd": u, "sig": None} for w, t, u in saved]
        cs = creator_sell_sig(L, P, a, rec, r.creator, r.creator_sell_delay_s)
        if r.creator_sell_delay_s == r.creator_sell_delay_s and r.creator_sell_delay_s is not None:
            st["creator_sells"] += 1
            st["creator_sell_sigs_found"] += cs is not None
        tok_rows.append({"token": a, "first_sig": rec.get("first_sig"), "creator_sell_sig": cs})
    buys = pd.DataFrame(out_rows, columns=["token", "wallet", "t_offset_s", "usd", "sig"])
    toks = pd.DataFrame(tok_rows, columns=["token", "first_sig", "creator_sell_sig"])
    return buys, toks, dict(st)


# ---------------------------------------------------------------- names (the map's masking rule)
def masked_names(names, syms):
    sys.path.insert(0, str(C.ROOT / "web" / "scripts"))
    import build_data as BD  # noqa: E402  (masked_set runs scripts/mask-names.mjs)
    bad = BD.masked_set([x for x in names + syms if isinstance(x, str)])
    out_n, out_s, flag = [], [], []
    for nm, sy in zip(names, syms):
        nb, sb = isinstance(nm, str) and nm in bad, isinstance(sy, str) and sy in bad
        out_s.append(HIDDEN if sb else sy)
        if not nb:
            out_n.append(nm)
        elif isinstance(sy, str) and sy and not sb:
            out_n.append(f"{sy} (name hidden)")
        else:
            out_n.append("(name hidden)")
        flag.append(nb or sb)
    return out_n, out_s, flag, len(bad)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--keep-sigs", action="store_true", help="reuse launch_buy_sigs.parquet instead of recovering it")
    args = ap.parse_args()
    with C.Step("wallet_index"):
        import lookup as LK
        lt = pd.read_parquet(C.DER / "launch_tokens.parquet")
        lb = pd.read_parquet(C.DER / "launch_buys.parquet")
        summary = {}
        rec = None if args.keep_sigs else recover_sigs(lt, lb)
        if rec is not None:
            buys_s, toks_s, st = rec
            for df, p in ((buys_s, SIGS_FILE), (toks_s, TOKEN_SIGS_FILE)):
                tmp = p.with_suffix(".parquet.tmp")
                df.to_parquet(tmp, index=False)
                os.replace(tmp, p)
            summary["signatures"] = st
        elif SIGS_FILE.exists():
            buys_s, toks_s = pd.read_parquet(SIGS_FILE), pd.read_parquet(TOKEN_SIGS_FILE)
            summary["signatures"] = "kept existing launch_buy_sigs.parquet (no raw reads, or --keep-sigs)"
        else:
            buys_s = lb[["token", "wallet", "t_offset_s", "usd"]].assign(sig=None)
            toks_s = pd.DataFrame({"token": lt["token"], "first_sig": None, "creator_sell_sig": None})
            summary["signatures"] = "none: no raw reads and no saved file"
        # the signature table must line up with launch_buys row for row
        aligned = len(buys_s) == len(lb) and (buys_s["token"].to_numpy() == lb["token"].to_numpy()).all() and \
            (buys_s["wallet"].to_numpy() == lb["wallet"].to_numpy()).all()
        summary["sigs_aligned_with_launch_buys"] = bool(aligned)
        if not aligned:
            buys_s = lb[["token", "wallet", "t_offset_s", "usd"]].assign(sig=None)

        # wallets, pools, incidence
        w = pd.read_parquet(C.DER / "wallets.parquet", columns=["wallet_idx", "address", "k", "flagged", "labels"])
        assert (w["wallet_idx"].to_numpy() == np.arange(len(w))).all()
        k_of = dict(zip(w["address"], w["k"].astype(int)))
        lab_of = {a: LK.address_label(f, l) for a, f, l in zip(w["address"], w["flagged"], w["labels"]) if f}
        pools = LK.Pools()
        wp = pd.read_parquet(C.DER / "wallet_pools.parquet")
        wp = wp[wp["core_id"].isin(pools.confirmed)]
        pools_of = collections.defaultdict(list)
        for r in wp.sort_values(["wallet", "core_id"]).itertuples(index=False):
            pools_of[r.wallet].append([int(r.core_id), int(r.launches_seen_any), int(bool(r.seen_buying_at_launch)),
                                       int(r.core_tokens_listed)])
        tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["token_idx", "address", "name", "symbol", "pool_address"])
        assert (tb["token_idx"].to_numpy() == np.arange(len(tb))).all()
        tok_idx = dict(zip(tb["address"], tb["token_idx"].astype(int)))
        inc = np.load(C.DER / "incidence.npz")
        read_idx = np.array([tok_idx[t] for t in lt["token"] if t in tok_idx], dtype=np.int32)
        m = np.isin(inc["tok"], read_idx)
        listed = collections.defaultdict(set)
        addr = w["address"].to_numpy()
        for t, wi in zip(inc["tok"][m], inc["wal"][m]):
            listed[int(t)].add(addr[wi])

        # names (masked) and pools for every dataset token
        names = tb["name"].tolist()      # same values as tokens.parquet name (the map's source); symbols from here too
        syms = tb["symbol"].tolist()
        n_names, n_syms, n_flag, n_bad = masked_names(names, syms)
        main_pool = pd.read_parquet(C.DER / "lookup_tokens.parquet", columns=["token", "main_pool"]) \
            .set_index("token")["main_pool"].reindex(tb["address"]).tolist()

        # read tokens: per-token evidence
        sig_by_tok = {t: g for t, g in buys_s.groupby("token", sort=False)}
        tsig = toks_s.set_index("token")
        read_tokens = []      # [address, core, masked name, masked symbol]
        read_ti = {}
        f_of = {}
        wallet_buys = collections.defaultdict(list)   # wallet -> [[ti, first t, buys, usd first]]
        for r in lt.itertuples(index=False):
            a = r.token
            i = tok_idx.get(a)
            read_ti[a] = len(read_tokens)
            read_tokens.append([a, int(r.core_id), n_names[i] if i is not None else None, n_syms[i] if i is not None else None])
            g = sig_by_tok.get(a)
            ws = [] if g is None else g["wallet"].tolist()
            ts = [] if g is None else [int(x) for x in g["t_offset_s"]]
            us = [] if g is None else [LK.fnum(x) for x in g["usd"]]
            sg = [] if g is None else [x if isinstance(x, str) else None for x in g["sig"]]
            order = sorted(range(len(ws)), key=lambda j: ts[j])        # lookup.summarize's timeline order
            first, nb, nsub = {}, collections.Counter(), collections.Counter()
            for j in order:
                nb[ws[j]] += 1
                if us[j] is not None and us[j] < LK.SUB_CENT:
                    nsub[ws[j]] += 1
                first.setdefault(ws[j], j)
            inl = listed.get(i, set()) if i is not None else set()
            rows = []
            for wa, j in first.items():
                row = [wa, k_of.get(wa, 0), int(wa in inl), ts[j], nb[wa], s4(us[j]), sg[j], nsub[wa]]
                lab, pl = lab_of.get(wa), [p[:3] for p in pools_of.get(wa, [])]
                if lab or pl:
                    row += [lab, pl]
                rows.append(row)
                wallet_buys[wa].append([read_ti[a], ts[j], nb[wa], s4(us[j])])
            rows.sort(key=lambda x: (-(x[1] - x[2]), x[3], x[0]))
            # the buy(s) at the median first-minute buy (lookup.summarize: median of every buy's USD size, when all known)
            md = None
            if us and all(u is not None for u in us):
                by_usd = sorted(range(len(us)), key=lambda j: us[j])
                n = len(by_usd)
                md = [sg[by_usd[n // 2]]] if n % 2 else [sg[by_usd[n // 2 - 1]], sg[by_usd[n // 2]]]
                if not all(isinstance(x, str) for x in md):
                    md = None
            ts0 = tsig.loc[a] if a in tsig.index else None
            f_of[a] = {"t0": int(r.t0), "n": len(order),
                       "s0": ts0["first_sig"] if ts0 is not None and isinstance(ts0["first_sig"], str) else None,
                       "cs": ts0["creator_sell_sig"] if ts0 is not None and isinstance(ts0["creator_sell_sig"], str) else None,
                       "md": md, "b": rows}

        # token shards: address -> [main pool] or [main pool, first-minute evidence] (names: meta.json, read tokens only)
        TOKEN_DIR.mkdir(parents=True, exist_ok=True)
        tshards = [dict() for _ in range(SHARDS)]
        for i, a in enumerate(tb["address"]):
            rec_t = [main_pool[i] if isinstance(main_pool[i], str) else None]
            if a in f_of:
                rec_t.append(f_of[a])
            tshards[fnv_shard(a)][a] = rec_t
        tsizes = [write_json(TOKEN_DIR / f"{n:02x}.json", {"t": sh}) for n, sh in enumerate(tshards)]

        # wallet shards: wallets with nothing but k in NN.bin (sorted 32-byte keys, then uint16 k); the others in NN.json
        WALLET_DIR.mkdir(parents=True, exist_ok=True)
        keep = set(w["address"][w["k"] >= MIN_K]) | set(pools_of) | set(wallet_buys)
        wshards = [{"k": [], "w": {}} for _ in range(SHARDS)]
        n_rich = 0
        for wa in keep:
            k = k_of.get(wa, 0)
            lab, pl, bu = lab_of.get(wa), pools_of.get(wa), wallet_buys.get(wa)
            sh = wshards[fnv_shard(wa)]
            if lab is None and not pl and not bu:
                sh["k"].append((b58_32(wa), k))
            else:
                sh["w"][wa] = [k, lab, pl or None, sorted(bu, key=lambda x: x[0]) if bu else None]
                n_rich += 1
        wsizes = []
        for n, sh in enumerate(wshards):
            wsizes.append(write_json(WALLET_DIR / f"{n:02x}.json", {"w": dict(sorted(sh["w"].items()))}))
            wsizes.append(write_bin(WALLET_DIR / f"{n:02x}.bin", sorted(sh["k"])))

        meta = {"schema": 1, "shards": SHARDS, "min_k": MIN_K, "snapshot_date": LK.SNAPSHOT_DATE,
                "tokens": read_tokens, "confirmed_cores": sorted(pools.confirmed),
                "pools": {str(c): {"pool_wallets": m.get("pool_wallets"), "launches_seen": m.get("pool_launches_seen")}
                          for c, m in sorted(pools.meta.items())},
                "wallets": len(keep), "wallets_in_dataset": int(len(w))}
        msize = write_json(WALLET_DIR / "meta.json", meta)

        summary.update({
            "read_tokens": len(lt), "read_tokens_with_buys": len(sig_by_tok),
            "read_tokens_with_all_sigs": sum(1 for f in f_of.values() if f["n"] and all(isinstance(b[6], str) for b in f["b"])),
            "read_tokens_with_median_sig": sum(1 for f in f_of.values() if f["md"]),
            "read_tokens_with_first_sig": sum(1 for f in f_of.values() if f["s0"]),
            "read_tokens_with_creator_sell_sig": sum(1 for f in f_of.values() if f["cs"]),
            "buyer_rows": sum(len(f["b"]) for f in f_of.values()),
            "wallets_written": len(keep), "wallets_rich": n_rich, "wallets_k_ge_min": int((w["k"] >= MIN_K).sum()),
            "wallets_total": int(len(w)), "strings_masked": n_bad, "tokens_masked": int(sum(n_flag)),
            "token_static_bytes": int(sum(tsizes)), "token_static_max": int(max(tsizes)),
            "wallet_static_bytes": int(sum(wsizes) + msize), "wallet_static_max": int(max(wsizes)), "wallet_meta_bytes": msize,
            "total_bytes": int(sum(tsizes) + sum(wsizes) + msize), "shards": SHARDS, "min_k": MIN_K,
            "data_version": LK.data_version()})
        C.save_json("wallet_index.json", summary)
        print(json.dumps(summary, indent=1))


if __name__ == "__main__":
    main()
