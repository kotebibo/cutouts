"""Example tokens for the lookup box and the typical core 1 launch strip (no API or RPC calls: saved data only).

Picks (from tokens read on chain, data/derived/launch_tokens.parquet):
  1. a token of a confirmed core with the most pool wallets among its first-minute buyers (ties: more buyers, then
     address); tag "pool launch";
  2. a read token of core 12 (the borrowed-names core) if there is one: tokens with a borrowed name first, then the most
     pool wallets among first-minute buyers, more buyers, address; tag "borrowed name" (or "borrowed-names core" when
     the pick's own name is not borrowed). Without a read core 12 token: the same pick as 1 from another confirmed core;
  3. a core 1 token: the read token whose median first-minute buy is closest to core 1's median buy (the typical-launch
     token below is left out so the two strips differ); tag "general crowd".
Owner's picks come first (9 Dec 2026, research/funding2.md section 5): Port (core 17) and MarsCoin (core 22), whose
first-minute buyers were traced to their funders. Home shows the first example and the first three as buttons.
Typical core 1 launch: the core 1 read token whose first-minute buyer count is closest to core 1's median
(launch_cores.median_first_minute_buyers); ties by buys, then address.
Each example's full lookup result comes from analysis/lookup.py (saved launch read + snapshot lines).
Names: each example carries the token's name and symbol as the site already ships them for the map
(web/public/data/strings.bin, masked by web/scripts/mask-names.mjs at build time), HTML entities decoded. A token whose
name or symbol was masked gets no name (name_masked: true), as the live route does (web/scripts/serve.mjs). Names from
lookup.py (unmasked) never reach the file.
Writes web/public/data/lookup_examples.json (needs lookup_index.py to have run first).
"""
import html
import json
import os
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import lookup as LK  # noqa: E402

WEB_DATA = C.ROOT / "web" / "public" / "data"
OUT = WEB_DATA / "lookup_examples.json"
BORROWED_CORE = 12
OWNER_PICKS = [
    ("61bf6EKDCEZ7ZStTpPo5vaB49qcUPmGJSXHnWX538zUt", "owner's pick (9 Dec): core 17, first-minute buyers traced to their funders",
     "pool launch"),
    ("MZGMQoqgkYDWUTdkj8DtDPMsXv8vpVQJ8ZcYqXN3tzk", "owner's pick (9 Dec): core 22, first-minute buyers traced to their funders",
     "pool launch"),
]
HIDDEN = "(hidden)"


def unescape(s):
    """HTML entities decoded (twice, for names that arrive encoded twice: "&amp;amp;")."""
    return html.unescape(html.unescape(s)) if isinstance(s, str) else s


def shipped_names(addresses):
    """{address: (name, symbol, masked)} as the site ships them for the map (manifest.json + strings.bin + points.bin,
    written by web/scripts/build_data.py after masking). Empty when the site data is not built."""
    try:
        man = json.loads((WEB_DATA / "manifest.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    n = man["rows"]
    cols = {c["name"]: c for c in man["columns"]}
    blobs = {}

    def blob(f):
        if f not in blobs:
            blobs[f] = (WEB_DATA / f).read_bytes()
        return blobs[f]

    def strings(name):
        c = cols.get(name)
        if not c or c.get("kind") != "str":
            return None
        buf = blob(c["file"])
        offs = np.frombuffer(buf, "<u4", n + 1, c["offsets_offset"])
        text = buf[c["bytes_offset"]:c["bytes_offset"] + c["bytes_length"]].decode("utf-8").encode("utf-16-le")
        return lambda i: text[int(offs[i]) * 2:int(offs[i + 1]) * 2].decode("utf-16-le")

    addr, name, sym = strings("token_address"), strings("name"), strings("symbol")
    if not addr:
        return {}
    mc = cols.get("name_masked")
    masked = None
    if mc and mc.get("file") == "points.bin":
        masked = np.frombuffer(blob("points.bin"), np.uint8, n, mc["offset"])
    want = set(addresses)
    out = {}
    for i in range(n):
        a = addr(i)
        if a not in want:
            continue
        nm = name(i) if name else ""
        sy = sym(i) if sym else ""
        hid = bool(masked is not None and masked[i] == 1) or sy == HIDDEN or nm.endswith("(name hidden)")
        out[a] = (unescape(nm) or None, unescape(sy) or None, hid)
    return out


def main():
    pools = LK.Pools()
    lt = pd.read_parquet(C.DER / "launch_tokens.parquet")
    lb = pd.read_parquet(C.DER / "launch_buys.parquet")
    tk = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "borrowed_name"])
    borrowed = dict(zip(tk["token_address"], tk["borrowed_name"].fillna(False).astype(bool)))
    pw = {}
    for t, g in lb.groupby("token"):
        pw[t] = pools.count(set(g["wallet"]))["pool_wallets"]
    lt["pool_wallets"] = lt["token"].map(pw).fillna(0).astype(int)
    lt["borrowed"] = lt["token"].map(borrowed).fillna(False).astype(bool)
    conf = lt[lt["core_id"].isin(pools.confirmed)].sort_values(["pool_wallets", "first_minute_buyers", "token"],
                                                               ascending=[False, False, True])
    ex1 = conf.iloc[0]
    c12 = lt[lt["core_id"] == BORROWED_CORE].sort_values(["borrowed", "pool_wallets", "first_minute_buyers", "token"],
                                                         ascending=[False, False, False, True])
    if len(c12):
        ex2 = c12.iloc[0]
        why2 = (f"core {BORROWED_CORE} (the core of borrowed names): read token, borrowed names first, then most pool "
                f"wallets among first-minute buyers")
        tag2 = "borrowed name" if bool(ex2["borrowed"]) else "borrowed-names core"
    else:
        rest = conf[conf["core_id"] != ex1["core_id"]]
        ex2, why2, tag2 = rest.iloc[0], "confirmed core other than example 1, most pool wallets among first-minute buyers", \
            "pool launch"
    c1 = lt[lt["core_id"] == 1].copy()
    med_b = pools.core1["median_first_minute_buyers"]
    c1["d_buyers"] = (c1["first_minute_buyers"] - med_b).abs()
    c1["d_buys"] = (c1["buys"] - c1["buys"].median()).abs()
    typ = c1.sort_values(["d_buyers", "d_buys", "token"]).iloc[0]
    med_usd = lb[lb["core_id"] == 1].groupby("token")["usd"].median()
    c1["d_usd"] = (c1["token"].map(med_usd) - pools.core1["median_buy_usd"]).abs()
    ex3 = c1[c1["token"] != typ["token"]].sort_values(["d_usd", "token"]).iloc[0]

    def result(tok):
        r = LK.lookup(tok, use_cache=False)
        r.pop("seconds", None)
        r["origin"] = "example"
        return r

    tb = lb[lb["token"] == typ["token"]]
    typ_raw = LK.raw_from_saved(typ.to_dict(), [{"wallet": w, "t": int(o), "usd": LK.fnum(u), "sol": LK.fnum(s)}
                                                for w, o, u, s in zip(tb["wallet"], tb["t_offset_s"], tb["usd"], tb["sol"])])
    typ_b = LK.summarize(typ_raw["buys"], typ_raw["creator"], typ_raw["t0"], typ_raw["source"], pools, 1, typ_raw["extra"])
    owner = [(lt[lt["token"] == t].iloc[0], why, tag) for t, why, tag in OWNER_PICKS]
    picks = owner + [(ex1, "confirmed core, most pool wallets among first-minute buyers", "pool launch"),
             (ex2, why2, tag2),
             (ex3, "core 1 read token with median first-minute buy closest to core 1's", "general crowd")]
    names = shipped_names([p[0]["token"] for p in picks])
    examples = []
    for ex, why, tag in picks:
        tok = ex["token"]
        nm, sy, hid = names.get(tok, (None, None, False))
        if hid:
            nm = sy = None
        res = result(tok)
        # names in shipped files come only from the masked site data (lookup.py's names are not masked)
        res["token_info"]["name"], res["token_info"]["symbol"] = nm, sy
        if hid:
            res["token_info"]["name_masked"] = True
        else:
            res["token_info"].pop("name_masked", None)
        examples.append({"label": f"Core {int(ex['core_id'])} · {tag}", "tag": tag, "name": nm, "symbol": sy,
                         "name_masked": hid, "core_id": int(ex["core_id"]), "token": tok, "picked_by": why,
                         "result": res})
    doc = {"schema": LK.SCHEMA, "generated_at": LK.iso(LK.now_s()),
           "core1_typical": {"token": typ["token"], "core_id": 1, "t0_epoch": typ_b["t0_epoch"], "buyers": typ_b["buyers"],
                             "buys": typ_b["buys"], "median_buy_usd": typ_b["median_buy_usd"],
                             "sub_cent_buys": typ_b["sub_cent_buys"], "pool_wallets": typ_b["pool_wallets"],
                             "creator_sell_s": typ_b["creator_sell_s"], "timeline": typ_b["timeline"],
                             "picked_by": f"core 1 read token with first-minute buyers closest to core 1's median "
                                          f"({med_b:g})"},
           "examples": examples}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    tmp = OUT.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(doc, separators=(",", ":"), allow_nan=False), encoding="utf-8")
    os.replace(tmp, OUT)
    print(json.dumps({"examples": [(e["tag"], e["core_id"], e["token"], e["name"], e["symbol"], e["name_masked"],
                                    e["result"]["first_minute"].get("buyers"), e["result"]["first_minute"].get("pool_wallets"))
                                   for e in doc["examples"]],
                      "names_found": len(names),
                      "core1_typical": (typ["token"], typ_b["buyers"], typ_b["buys"]), "bytes": OUT.stat().st_size},
                     indent=1, ensure_ascii=True))


if __name__ == "__main__":
    main()
