"""Snapshot tables for the token lookup (no API or RPC calls). Run after wallet pools or launch reads change.

Writes:
  data/derived/lookup_tokens.parquet   one row per dataset token (50,000), read by analysis/lookup.py for lines 2-5:
      core_id, sub_core_id; quote_usd / quote_token / reported_usd / liquidity_flag / main_pool (liquidity.parquet: the
      SOL/USDC/USDT side of the main pool and the reported reserve from the same call, 5 Dec); last_day_1usd
      (activity.parquet last_trade_day_1usd: days up to 2026-12-01 with $1+ of volume); the name check (lookup.name_check,
      the f3_borrowed rule, on tokens_base names); traders_* / holders_*: entries in the saved top-trader (up to 50) and
      top-holder (up to 40) lists (incidence.npz roles 1 and 2), how many are pool wallets of confirmed cores
      (wallet_pools.parquet x launch_cores.launch_badge), and the pool holding the most of them (ties: more launches
      seen, then lower core id; the rule of lookup.Pools.count).
  web/public/data/lookup_static/NN.json  the same per token in compact form for the static site, in 64 files by
      FNV-1a(address) mod 64 (lookup.shard_of), plus the first-minute summary and timeline of every token read from the
      chain (launch_tokens.parquet + launch_buys.parquet, via lookup.summarize). Token names are not written (the map's
      names are masked at build time; these files keep only numbers). Item 6: meta.core_sizes (tokens per core) and per token
      "sv" (1 when the saved 24-hour volume is above zero and the 1 Dec 2026 daily candle has none, 0 otherwise; token_flags)
      and "v" (the saved 24-hour volume, tokens.parquet vol24_usd, four significant digits).
  web/public/data/lookup_random.json  addresses for the check's random-token button: every dataset token whose first
      minute was read from the chain (launch_tokens.parquet, so the static card always has a first minute) and has
      RANDOM_MIN_BUYERS or more first-minute buyers other than the creator (lookup.summarize, the card's own count), so a
      pick never opens on an empty timeline. The site leaves out the example tokens itself. Addresses only, no names.
  web/public/data/core1_launches.json  core 1's launches read from the chain, for the card's pool-free summary
      (web/components/lookup/Core1Range.tsx): per read core 1 token (launch_tokens.parquet core_id 1) its first-minute
      buyers and its share of first-minute buys under $1 (launch_buys.parquet through lookup.summarize, the card's own
      numbers, four significant digits as in lookup_static; null for a launch with no first-minute buy), sorted, no
      addresses; plus the count, the median and the middle half (numpy percentiles 25 and 75, linear) of each, the
      median buyers checked against launch_cores.median_first_minute_buyers.
  data/derived/lookup_index.json      counts and checks.
"""
import json
import os
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import lookup as LK  # noqa: E402

WEB_STATIC = C.ROOT / "web" / "public" / "data" / "lookup_static"
SHARDS = 64
RANDOM_OUT = C.ROOT / "web" / "public" / "data" / "lookup_random.json"
RANDOM_MIN_BUYERS = 1      # first-minute buyers other than the creator
RANDOM_MAX_BYTES = 150_000   # 100,000 until 15 Dec (2,356 read tokens after n22_launch_rest.py)
CORE1_OUT = C.ROOT / "web" / "public" / "data" / "core1_launches.json"
UNDER_USD = 1      # web/lib/rules.ts BADGE_MEDIAN_BUY_MAX_USD: the share of buys under $1


def s4(x):
    v = LK.sig4(x)
    return None if v is None else (int(v) if float(v).is_integer() and abs(v) < 1e15 else v)


def top_list_counts(pools):
    """Per token idx: listed, pool wallets and best pool for traders (bit 1) and holders (bit 2)."""
    inc = np.load(C.DER / "incidence.npz")
    tok, wal, role = inc["tok"], inc["wal"], inc["role"]
    addr = pd.read_parquet(C.DER / "wallets.parquet", columns=["address"])["address"].to_numpy()
    idx_of = pd.Series(np.arange(len(addr)), index=addr)
    pairs = [(c, w) for w, cs in pools.of.items() for c in cs if w in idx_of.index]
    pp = pd.DataFrame(pairs, columns=["core", "address"])
    pp["wal"] = idx_of.loc[pp["address"]].to_numpy()
    ls = {c: (m.get("pool_launches_seen") or 0) for c, m in pools.meta.items()}
    out = {}
    for kind, bit in (("traders", 1), ("holders", 2)):
        m = (role & bit) > 0
        listed = pd.Series(tok[m]).value_counts()
        sel = m & np.isin(wal, pp["wal"].to_numpy())
        df = pd.DataFrame({"tok": tok[sel], "wal": wal[sel]}).merge(pp[["wal", "core"]], on="wal")
        n_pool = df.groupby("tok")["wal"].nunique()
        per = df.groupby(["tok", "core"]).size().rename("n").reset_index()
        per["ls"] = per["core"].map(ls).fillna(0)
        per = per.sort_values(["tok", "n", "ls", "core"], ascending=[True, False, False, True]).drop_duplicates("tok")
        out[kind] = (listed, n_pool, per.set_index("tok"))
    return out


def write_random(fm_of, dataset):
    """Read tokens (in the dataset) with RANDOM_MIN_BUYERS+ first-minute buyers -> lookup_random.json."""
    read = sorted(a for a in fm_of if a in dataset)
    pick = [a for a in read if (fm_of[a]["buyers"] or 0) >= RANDOM_MIN_BUYERS]
    doc = {"schema": 2,
           "rule": f"dataset tokens whose first minute was read from the chain and has {RANDOM_MIN_BUYERS} or more "
                   f"first-minute buyers other than the creator",
           "min_buyers": RANDOM_MIN_BUYERS, "read_tokens": len(read), "eligible": len(pick), "tokens": pick}
    body = json.dumps(doc, separators=(",", ":"), ensure_ascii=True, allow_nan=False)
    if len(body.encode("utf-8")) > RANDOM_MAX_BYTES:
        raise SystemExit(f"lookup_random.json would be {len(body)} bytes (limit {RANDOM_MAX_BYTES})")
    tmp = RANDOM_OUT.with_suffix(".json.tmp")
    tmp.write_text(body, encoding="utf-8")
    os.replace(tmp, RANDOM_OUT)
    return {"random_read_tokens": len(read), "random_written": len(pick),
            "random_left_out_no_buyers": len(read) - len(pick),
            "random_with_saved_first_minute": sum(1 for a in pick if a in fm_of),
            "random_bytes": RANDOM_OUT.stat().st_size}


def launch_summaries(pools):
    """launch_tokens.parquet and, per read token, its first-minute summary as the static card shows it (lookup.summarize
    on the saved buys; median buy and share under $1 at four significant digits)."""
    lt = pd.read_parquet(C.DER / "launch_tokens.parquet")
    lb = pd.read_parquet(C.DER / "launch_buys.parquet")
    buys_of = {t: g for t, g in lb.groupby("token")}
    fm_of = {}
    for row in lt.to_dict("records"):
        g = buys_of.get(row["token"])
        buys = [] if g is None else [{"wallet": w, "t": int(o), "usd": LK.fnum(u), "sol": LK.fnum(s)}
                                     for w, o, u, s in zip(g["wallet"], g["t_offset_s"], g["usd"], g["sol"])]
        raw = LK.raw_from_saved(row, buys)
        own = int(row["core_id"]) if pd.notna(row.get("core_id")) else None
        b = LK.summarize(raw["buys"], raw["creator"], raw["t0"], raw["source"], pools, own, raw["extra"])
        fm_of[row["token"]] = {k: b[k] for k in ("t0_epoch", "buyers", "buys", "sub_cent_buyers", "sub_cent_buys",
                                                   "median_buy_usd", "share_buys_under_1usd", "pool_wallets",
                                                   "creator_sell_s", "timeline")}
        fm_of[row["token"]]["median_buy_usd"] = s4(b["median_buy_usd"])
        fm_of[row["token"]]["share_buys_under_1usd"] = s4(b["share_buys_under_1usd"])
        if b["pool"]:
            fm_of[row["token"]]["pool"] = [b["pool"]["core_id"], b["pool"]["wallets"]]
    return lt, fm_of


def write_core1(fm_of, lt):
    """Core 1's read launches -> core1_launches.json (first-minute buyers and share of buys under $1 per launch)."""
    toks = sorted(lt.loc[lt["core_id"] == 1, "token"])
    pairs = []
    for t in toks:
        f = fm_of[t]
        assert f["buyers"] == int(lt.loc[lt["token"] == t, "first_minute_buyers"].iloc[0]), t
        sh = f["share_buys_under_1usd"]
        pairs.append([int(f["buyers"]), None if sh is None else float(sh)])
    pairs.sort(key=lambda p: (p[0], -1 if p[1] is None else p[1]))
    b = np.array([p[0] for p in pairs], dtype=float)
    s = np.array([p[1] for p in pairs if p[1] is not None], dtype=float)
    lc = pd.read_parquet(C.DER / "launch_cores.parquet").set_index("core_id")
    want = float(lc.at[1, "median_first_minute_buyers"])
    if float(np.median(b)) != want or len(toks) != int(lc.at[1, "tokens_read"]):
        raise SystemExit(f"core 1 launches: median buyers {np.median(b)} / {len(toks)} read, launch_cores says {want} / "
                         f"{lc.at[1, 'tokens_read']}")

    def q(a):
        return {"n": int(len(a)), "median": float(np.median(a)) if len(a) else None,
                "p25": float(np.percentile(a, 25)) if len(a) else None, "p75": float(np.percentile(a, 75)) if len(a) else None}

    doc = {"schema": 1, "core_id": 1,
           "rule": f"core 1 tokens read from the chain: first-minute buyers (creator left out) and the share of "
                   f"first-minute buys under ${UNDER_USD} (null without a first-minute buy); median and middle half "
                   f"(25th to 75th percentile, linear)",
           "launches": len(toks), "buyers": q(b), "share_under_1usd": q(s), "tokens": pairs}
    tmp = CORE1_OUT.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(doc, separators=(",", ":"), allow_nan=False), encoding="utf-8")
    os.replace(tmp, CORE1_OUT)
    return {"core1_launches": len(toks), "core1_with_buys": int(len(s)), "core1_buyers": doc["buyers"],
            "core1_share_under_1usd": doc["share_under_1usd"]}


def main():
    with C.Step("lookup_index"):
        pools = LK.Pools()
        tb = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["token_idx", "address", "name", "symbol", "created"])
        tk = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "stable_core_id", "sub_core_id", "borrowed_name"])
        assert (tb["address"].to_numpy() == tk["token_address"].to_numpy()).all()
        lq = pd.read_parquet(C.DER / "liquidity.parquet").set_index("token_address").reindex(tb["address"])
        ac = pd.read_parquet(C.DER / "activity.parquet", columns=["token_address", "last_trade_day_1usd"]) \
            .set_index("token_address").reindex(tb["address"])
        tops = top_list_counts(pools)
        rows = []
        n_idx = np.arange(len(tb))
        for i, (a, nm, sy, cr) in zip(n_idx, tb[["address", "name", "symbol", "created"]].itertuples(index=False)):
            core = tk.at[i, "stable_core_id"]
            sub = tk.at[i, "sub_core_id"]
            nc = LK.name_check(a, nm, sy)
            q = lq.iloc[i]
            day = ac.iloc[i]["last_trade_day_1usd"]
            r = {"token": a, "name": nm, "symbol": sy, "created": cr,
                 "core_id": None if pd.isna(core) else int(core), "sub_core_id": None if pd.isna(sub) else int(sub),
                 "quote_usd": LK.fnum(q["quote_liquidity_usd"]),
                 "quote_token": q["quote_side_token"] if isinstance(q["quote_side_token"], str) else None,
                 "reported_usd": LK.fnum(q["reserve_now_usd"]),
                 "liquidity_flag": q["liquidity_flag"] if isinstance(q["liquidity_flag"], str) else None,
                 "main_pool": q["main_pool"] if isinstance(q["main_pool"], str) else None,
                 "last_day_1usd": None if pd.isna(day) else pd.Timestamp(day).strftime("%Y-%m-%d"),
                 "nc_result": nc["result"], "nc_field": nc["field"]}
            c = nc["coin"] or {}
            r.update({"nc_coin_id": c.get("id"), "nc_coin_name": c.get("name"), "nc_coin_symbol": c.get("symbol"),
                      "nc_coin_sol": c.get("solana_address"), "nc_coin_rank": c.get("rank")})
            for kind in ("traders", "holders"):
                listed, n_pool, best = tops[kind]
                r[f"{kind}_listed"] = int(listed.get(i, 0))
                r[f"{kind}_pool"] = int(n_pool.get(i, 0))
                if i in best.index:
                    r[f"{kind}_pool_core"] = int(best.at[i, "core"])
                    r[f"{kind}_pool_core_n"] = int(best.at[i, "n"])
                else:
                    r[f"{kind}_pool_core"] = None
                    r[f"{kind}_pool_core_n"] = 0
            rows.append(r)
        df = pd.DataFrame(rows)
        for col in ("core_id", "sub_core_id", "nc_coin_rank", "traders_pool_core", "holders_pool_core"):
            df[col] = df[col].astype("Int32")
        tmp = C.DER / "lookup_tokens.parquet.tmp"
        df.to_parquet(tmp, index=False)
        os.replace(tmp, C.DER / "lookup_tokens.parquet")

        # static shards
        lt, fm_of = launch_summaries(pools)
        # item 6: every card shows its group's size and the stale-volume flag (analysis/n17_profiles.py token_flags)
        fl = pd.read_parquet(C.DER / "token_flags.parquet", columns=["token_address", "core_id", "core_size", "stale_vol24"])             .set_index("token_address").reindex(tb["address"])
        vol = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "vol24_usd"]).set_index("token_address")             .reindex(tb["address"])["vol24_usd"]
        core_sizes = {str(int(c)): int(n) for c, n in fl.dropna(subset=["core_id"]).groupby("core_id")["core_size"].first().items()}
        meta = {"schema": LK.SCHEMA, "snapshot_date": LK.SNAPSHOT_DATE, "core1": pools.core1, "core_sizes": core_sizes,
                "pools": {str(c): {"pool_wallets": m.get("pool_wallets"), "launches_seen": m.get("pool_launches_seen")}
                          for c, m in sorted(pools.meta.items())},
                "confirmed_cores": sorted(pools.confirmed)}
        shards = [dict() for _ in range(SHARDS)]
        for r in rows:
            rec = {}
            if r["core_id"] is not None:
                rec["c"] = r["core_id"]
            if r["sub_core_id"] is not None:
                rec["s"] = r["sub_core_id"]
            for k, src in (("q", "quote_usd"), ("r", "reported_usd")):
                if r[src] is not None:
                    rec[k] = s4(r[src])
            if r["quote_token"]:
                rec["qt"] = r["quote_token"]
            if r["liquidity_flag"]:
                rec["lf"] = r["liquidity_flag"]
            if r["last_day_1usd"]:
                rec["d"] = r["last_day_1usd"]
            if r["nc_result"] != "no_match":
                rec["n"] = [r["nc_result"], r["nc_field"], r["nc_coin_name"], r["nc_coin_symbol"], r["nc_coin_sol"]]
            for k, kind in (("t", "traders"), ("h", "holders")):
                rec[k] = [r[f"{kind}_listed"], r[f"{kind}_pool"], r[f"{kind}_pool_core"] or 0, r[f"{kind}_pool_core_n"]]
            if r["token"] in fm_of:
                rec["f"] = fm_of[r["token"]]
            sv = fl.at[r["token"], "stale_vol24"]
            if not pd.isna(sv):
                rec["sv"] = 1 if bool(sv) else 0
            v = vol.get(r["token"])
            if v is not None and not pd.isna(v):
                rec["v"] = s4(float(v))
            shards[LK.shard_of(r["token"])][r["token"]] = rec
        WEB_STATIC.mkdir(parents=True, exist_ok=True)
        sizes = []
        for i, sh in enumerate(shards):
            p = WEB_STATIC / f"{i:02d}.json"
            tmp = p.with_suffix(".json.tmp")
            tmp.write_text(json.dumps({"meta": meta, "tokens": sh}, separators=(",", ":"), ensure_ascii=False,
                                      allow_nan=False), encoding="utf-8")
            os.replace(tmp, p)
            sizes.append(p.stat().st_size)
        summ = {"tokens": len(df), "names_flagged": int((df["nc_result"] == "borrowed").sum()),
                "names_flagged_f3": int(tk["borrowed_name"].sum()), "names_same_address": int((df["nc_result"] == "same_address").sum()),
                "confirmed_cores": sorted(pools.confirmed), "pool_wallet_rows": int(sum(len(v) for v in pools.of.values())),
                "tokens_with_trader_pool_wallets": int((df["traders_pool"] > 0).sum()),
                "tokens_with_holder_pool_wallets": int((df["holders_pool"] > 0).sum()),
                "read_tokens_in_static": len(fm_of),
                "stale_vol24_tokens": int(sum(1 for sh in shards for x in sh.values() if x.get("sv") == 1)),
                "core_sizes": len(core_sizes), "static_files": SHARDS, "static_bytes_total": int(sum(sizes)),
                "static_bytes_max": int(max(sizes)), "data_version": LK.data_version()}
        summ.update(write_random(fm_of, set(tb["address"])))
        summ.update(write_core1(fm_of, lt))
        C.save_json("lookup_index.json", summ)
        print(json.dumps(summ, indent=1))


if __name__ == "__main__":
    if "--core1-only" in sys.argv:
        # only web/public/data/core1_launches.json; the other outputs and data/derived are left as they are
        lt_, fm_ = launch_summaries(LK.Pools())
        print(json.dumps(write_core1(fm_, lt_), indent=1))
    else:
        main()
