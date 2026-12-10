"""Build the explorer's static data files from data/derived/*.parquet.

Run through `npm run build-data` (scripts/build-data.mjs finds Python), or directly:
    <python> -I web/scripts/build_data.py [--derived DIR] [--out DIR]

Reads (only what exists):
    tokens.parquet       required; every column is exported (except DROP_TOKEN_COLS), typed from the file's own schema
    tokens_base.parquet  optional; adds pool_address and symbol (joined on token address)
    cores.parquet        optional; one row per core, all columns kept except HIDDEN_GROUP_COLS
    subcores.parquet     optional; one row per sub-core, same
    related_cores.parquet optional; core_id, related_core_id, shared_names, shared_devs (+ shuffled_mean_names,
                         shuffled_p99_names) -> "related" list per core, [] for a core with no pair in the file
    launch_cores.parquet optional; one row per core (launch findings read from the chain) -> "launch" object per core
                         (every column except core_id; null for a core without a row)
    families.parquet     optional; core_id, family_id, family_cores, family_tokens -> "family" object per core
                         ({id, cores, tokens, members}; null for a core in no family)
    launch_hist.json     optional; first-minute buy histograms -> launch.json (the landing chart: the confirmed cores
                         pooled and the largest core, plus the "start here" cores picked from the data)
    wallet_pools.csv, wallet_pools_dictionary.md
                         optional; copied byte for byte into web/public/data/ (the wallet-pool download and its
                         column guide); launch.json lists them under "downloads"

Names: token names and symbols that contain slurs or explicit terms are replaced before anything is written
("<symbol> (name hidden)"; the symbol becomes "(hidden)" when it matches too). The check runs in
scripts/mask-names.mjs with the vendored obscenity package (scripts/vendor/obscenity/SOURCE.md). Without Node the
script stops rather than write unmasked names. A uint8 column name_masked marks the affected tokens.

Writes into web/public/data/ (each file replaced atomically, manifest last):
    points.bin     numeric and dictionary-coded columns, little-endian, each column 8-byte aligned
    strings.bin    packed string columns (name, token_address, symbol, ...)
    pools.bin      packed pool_address column (only needed for links)
    cores.json     one row per core: label, tokens, centre, box, computed stats + every cores.parquet column
                   (+ "launch" and "family" objects when those files exist)
    subcores.json  same per sub-core (only when tokens.parquet has sub_core_id)
    launch.json    landing chart and start-here cores (only when launch_hist.json exists)
    wallet_pools.csv, wallet_pools_dictionary.md   copies of the derived files (only when they exist)
    manifest.json  column layout, row counts, source files with modification times

Packed string layout: uint32 offsets[N+1] in UTF-16 code units, then the UTF-8 bytes of all strings
joined; the browser decodes the bytes once and slices by the offsets. Missing strings are empty.

Null sentinels: ints -> the type's minimum, dictionary codes -> the type's maximum, bool -> 255,
timestamps (uint32 epoch seconds) -> 0, floats -> NaN.
"""
import argparse
import datetime as dt
import hashlib
import json
import math
import os
import pathlib
import re
import shutil
import subprocess
import sys
import time

import numpy as np
import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.parquet as pq

HERE = pathlib.Path(__file__).resolve().parent
WEB = HERE.parent
ROOT = WEB.parent

CORE_COLS = ["stable_core_id", "core_id"]  # first one found in tokens.parquet is "the core"
SUB_COL = "sub_core_id"
BASE_EXTRA = ["pool_address", "symbol"]  # taken from tokens_base.parquet when tokens.parquet lacks them
LAZY_STRING_FILE = {"pool_address": "pools.bin"}
# Token columns not written: main_pool (the pool liquidity was read from) is used by the token check's server
# (analysis/lookup_index.py reads it from data/derived), not by the browser; it was about half of strings.bin.
DROP_TOKEN_COLS = {"main_pool"}
SNAPSHOT_UTC = dt.datetime(2026, 12, 2, tzinfo=dt.timezone.utc)  # pool-record fetch date; ages are measured to it
SNAPSHOT_NOTE = ("vol24_usd and reserve_usd come from pool records fetched 2026-12-02; "
                 "reserve_usd is the liquidity the pool reports, not verified.")
MASK_SCRIPT = HERE / "mask-names.mjs"
HIDDEN = "(hidden)"
# Group columns not written to cores.json / subcores.json: shares of tokens whose last trade or last $1+ day is over
# 30 days before the pull. The explorer does not show them (web/lib/groups.ts hides them too, for older data files).
HIDDEN_GROUP_COLS = {"share_older", "share_older_1usd"}
# Label segments dropped for the same reason (older labels had "last $1+ day over 30 d before the pull for 1%").
DROP_LABEL_SEGMENT = re.compile(r"^last \$1\+ day over 30 d|over 30 d(ays)? before the pull|\b(dead|died|inactive)\b", re.I)


def log(*a):
    print("[build-data]", *a, flush=True)


def read_table(path, columns=None, tries=8, wait=4.0):
    """Read a parquet file; retry while it is being rewritten (mtime/size changing or read error)."""
    last = None
    for i in range(tries):
        try:
            st0 = path.stat()
            t = pq.read_table(path, columns=columns)
            st1 = path.stat()
            if (st0.st_mtime_ns, st0.st_size) == (st1.st_mtime_ns, st1.st_size):
                return t, st1
            last = RuntimeError(f"{path.name} changed while reading")
        except Exception as e:  # noqa: BLE001 - partial file, locked file, etc.
            last = e
        log(f"retry {i + 1}/{tries} reading {path.name}: {last}")
        time.sleep(wait)
    raise SystemExit(f"could not read {path}: {last}")


def source_info(path, st, table):
    return {
        "file": str(path.relative_to(ROOT)).replace("\\", "/") if path.is_relative_to(ROOT) else str(path),
        "modified_utc": dt.datetime.fromtimestamp(st.st_mtime, dt.timezone.utc).isoformat(timespec="seconds"),
        "bytes": st.st_size,
        "rows": table.num_rows,
        "columns": table.column_names,
    }


# ---------------------------------------------------------------- encoding


class BinWriter:
    def __init__(self):
        self.parts, self.size = [], 0

    def add(self, arr):
        pad = (-self.size) % 8
        if pad:
            self.parts.append(b"\0" * pad)
            self.size += pad
        off = self.size
        b = np.ascontiguousarray(arr).astype(arr.dtype.newbyteorder("<"), copy=False).tobytes()
        self.parts.append(b)
        self.size += len(b)
        return off, len(b)

    def bytes(self):
        return b"".join(self.parts)


def int_type_for(lo, hi):
    for t in (np.int8, np.int16, np.int32):
        info = np.iinfo(t)
        if lo > info.min and hi <= info.max:  # info.min is reserved as the null sentinel
            return t
    return None


def encode_column(name, col, n, bins, source):
    """Return manifest entry (or None if skipped) and write the data into the right BinWriter."""
    typ = col.type
    meta = {"name": name, "source": source}
    if pa.types.is_dictionary(typ):
        col = col.cast(typ.value_type)
        typ = col.type
    if pa.types.is_boolean(typ):
        a = np.full(n, 255, np.uint8)
        valid = ~np.asarray(col.is_null())
        a[valid] = np.asarray(col.fill_null(False)).astype(np.uint8)[valid]
        meta.update(kind="bool", dtype="uint8", null=255)
    elif pa.types.is_integer(typ):
        valid = ~np.asarray(col.is_null())
        vals = np.asarray(col.fill_null(0)).astype(np.int64)
        lo = int(vals[valid].min()) if valid.any() else 0
        hi = int(vals[valid].max()) if valid.any() else 0
        t = int_type_for(lo, hi)
        if t is None:  # does not fit int32: store as float64 (exact up to 2^53)
            a = vals.astype(np.float64)
            a[~valid] = np.nan
            meta.update(kind="num", dtype="float64", null=None)
        else:
            a = vals.astype(t)
            a[~valid] = np.iinfo(t).min
            meta.update(kind="int", dtype=np.dtype(t).name, null=int(np.iinfo(t).min))
        meta.update(min=lo, max=hi)
    elif pa.types.is_floating(typ) or pa.types.is_decimal(typ):
        a = np.asarray(col.cast(pa.float64()).fill_null(np.nan)).astype(np.float32)
        meta.update(kind="num", dtype="float32", null=None)
    elif pa.types.is_timestamp(typ) or pa.types.is_date(typ):
        secs = col.cast(pa.timestamp("s", tz="UTC"), safe=False) if pa.types.is_date(typ) else col.cast(pa.timestamp("s", tz=typ.tz), safe=False)
        v = np.asarray(secs.cast(pa.int64()).fill_null(0))
        a = np.clip(v, 0, 2**32 - 1).astype(np.uint32)
        meta.update(kind="time", dtype="uint32", unit="s", null=0)
    elif pa.types.is_string(typ) or pa.types.is_large_string(typ):
        uniq = pc.unique(col.drop_null())
        nu = len(uniq)
        if nu <= 254 or (nu <= 65534 and nu < 0.05 * n):
            values = sorted(uniq.to_pylist())
            idx = pc.index_in(col, value_set=pa.array(values, type=typ))
            t = np.uint8 if nu <= 254 else np.uint16
            a = np.asarray(idx.fill_null(np.iinfo(t).max)).astype(t)
            meta.update(kind="dict", dtype=np.dtype(t).name, null=int(np.iinfo(t).max), values=values)
        else:
            strs = col.fill_null("").to_pylist()
            enc = [s.encode("utf-8") for s in strs]
            offs = np.zeros(n + 1, np.uint32)
            offs[1:] = np.cumsum([len(s.encode("utf-16-le")) // 2 for s in strs], dtype=np.uint64)
            blob = np.frombuffer(b"".join(enc), np.uint8)
            fname = LAZY_STRING_FILE.get(name, "strings.bin")
            w = bins.setdefault(fname, BinWriter())
            o_off, _ = w.add(offs)
            b_off, b_len = w.add(blob)
            meta.update(kind="str", file=fname, offsets_offset=o_off, offsets_dtype="uint32", offsets_unit="utf16",
                        bytes_offset=b_off, bytes_length=b_len, distinct=nu)
            return meta
    else:
        log(f"skip column {name}: unsupported type {typ}")
        return None
    w = bins.setdefault("points.bin", BinWriter())
    off, length = w.add(a)
    meta.update(file="points.bin", offset=off, byte_length=length)
    return meta


# ---------------------------------------------------------------- groups (cores / sub-cores)


def jsonable(v):
    if isinstance(v, float):
        return None if math.isnan(v) or math.isinf(v) else v
    if isinstance(v, (np.floating,)):
        return jsonable(float(v))
    if isinstance(v, (np.integer,)):
        return int(v)
    if isinstance(v, (np.bool_,)):
        return bool(v)
    if isinstance(v, (dt.datetime, dt.date)):
        return v.isoformat()
    if isinstance(v, dt.timedelta):
        return v.total_seconds()
    if isinstance(v, (bytes, bytearray)):
        return None
    if isinstance(v, dict):
        return {str(k): jsonable(x) for k, x in v.items()}
    if isinstance(v, (list, tuple)):
        if v and all(isinstance(x, tuple) and len(x) == 2 for x in v):  # arrow map -> dict
            return {str(k): jsonable(x) for k, x in v}
        return [jsonable(x) for x in v]
    if isinstance(v, (np.ndarray,)):
        return [jsonable(x) for x in v.tolist()]
    return v


def masked_set(values):
    """Strings (of the given values) that contain slurs or explicit terms, decided by scripts/mask-names.mjs."""
    uniq = sorted({v for v in values if isinstance(v, str) and v})
    if not uniq:
        return set()
    node = os.environ.get("NODE") or shutil.which("node")
    if not node:
        raise SystemExit("node not found; it is needed to mask names (scripts/mask-names.mjs). Nothing written.")
    res = subprocess.run([node, str(MASK_SCRIPT)], input=json.dumps(uniq).encode("utf-8"), capture_output=True)
    if res.returncode != 0:
        raise SystemExit(f"mask-names.mjs failed (exit {res.returncode}); nothing written")
    flags = json.loads(res.stdout.decode("utf-8"))
    if len(flags) != len(uniq):
        raise SystemExit("mask-names.mjs returned the wrong number of results; nothing written")
    return {u for u, f in zip(uniq, flags) if f}


def mask_names(tokens, extra):
    """Replace matching names / symbols / borrowed_name_match values. Returns (tokens, extra, counts)."""
    cols = tokens.column_names
    names = tokens["name"].to_pylist() if "name" in cols else None
    sym_col = extra.get("symbol") if "symbol" in extra else (tokens["symbol"] if "symbol" in cols else None)
    syms = sym_col.to_pylist() if sym_col is not None else None
    match = tokens["borrowed_name_match"].to_pylist() if "borrowed_name_match" in cols else None
    bad = masked_set((names or []) + (syms or []) + (match or []))
    n = tokens.num_rows
    sym_bad = [bool(syms and syms[i] in bad) for i in range(n)]
    name_bad = [bool(names and names[i] in bad) for i in range(n)]
    counts = {"names_masked": sum(name_bad), "symbols_masked": sum(sym_bad), "tokens_masked": 0, "coin_ids_masked": 0}
    flag = [a or b for a, b in zip(name_bad, sym_bad)]
    counts["tokens_masked"] = sum(flag)
    if syms is not None:
        new_syms = [HIDDEN if sym_bad[i] else syms[i] for i in range(n)]
        arr = pa.array(new_syms, type=pa.large_string())
        if "symbol" in extra:
            extra["symbol"] = arr
        else:
            tokens = tokens.set_column(cols.index("symbol"), "symbol", arr)
    if names is not None:
        new_names = []
        for i in range(n):
            if not name_bad[i]:
                new_names.append(names[i])
            elif syms and syms[i] and not sym_bad[i]:
                new_names.append(f"{syms[i]} (name hidden)")
            else:
                new_names.append("(name hidden)")
        tokens = tokens.set_column(tokens.column_names.index("name"), "name", pa.array(new_names, type=pa.large_string()))
    if match is not None:
        new_match = [HIDDEN if (m in bad) else m for m in match]
        counts["coin_ids_masked"] = sum(1 for m in match if m in bad)
        tokens = tokens.set_column(tokens.column_names.index("borrowed_name_match"), "borrowed_name_match",
                                   pa.array(new_match, type=pa.large_string()))
    tokens = tokens.append_column("name_masked", pa.array(flag, type=pa.bool_()))
    return tokens, extra, counts


def shard_of(address):
    """FNV-1a 32-bit of the address, mod 64 (analysis/lookup.shard_of and web/components/lookup/static.ts use the same)."""
    h = 0x811C9DC5
    for b in address.encode("ascii"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h % 64


def write_name_shards(out, tokens, extra):
    """token_names/NN.json: {address: [name, symbol]} for every token, masked as in strings.bin, split like
    lookup_static so a token page fetches one small file for its title (the static answers carry no names)."""
    addrs = tokens["token_address"].to_pylist()
    n = len(addrs)
    names = tokens["name"].to_pylist() if "name" in tokens.column_names else [None] * n
    sc = extra.get("symbol") if "symbol" in extra else (tokens["symbol"] if "symbol" in tokens.column_names else None)
    syms = sc.to_pylist() if sc is not None else [None] * n
    shards = [dict() for _ in range(64)]
    for a, nm, sy in zip(addrs, names, syms):
        if nm or sy:
            shards[shard_of(a)][a] = [nm or None, sy or None]
    d = out / "token_names"
    d.mkdir(exist_ok=True)
    for i, sh in enumerate(shards):
        write_atomic(d / f"{i:02d}.json", json.dumps(sh, separators=(",", ":"), ensure_ascii=False, sort_keys=True).encode("utf-8"))
    return sum(len(sh) for sh in shards)


def attach_related(rows, table):
    """related_cores.parquet -> row["related"] = [{id, shared_names, shared_devs, shuffled_mean_names, ...}], both
    directions, most shared names first. A core without a pair in the file gets [], so the browser does not fall back
    to the related_cores string column."""
    a = next((c for c in ("core_id", "stable_core_id") if c in table.column_names), None)
    b = next((c for c in ("related_core_id", "other_core_id") if c in table.column_names), None)
    if not a or not b:
        log("related_cores.parquet: no core_id / related_core_id columns; ignored")
        return 0
    by = {}
    for rec in table.to_pylist():
        if rec.get(a) is None or rec.get(b) is None or int(rec[a]) == int(rec[b]):
            continue
        extra = {k: jsonable(v) for k, v in rec.items() if k not in (a, b)}
        for x, y_ in ((int(rec[a]), int(rec[b])), (int(rec[b]), int(rec[a]))):
            lst = by.setdefault(x, {})
            if y_ not in lst:
                lst[y_] = {"id": y_, **extra}
    n = 0
    for row in rows:
        rel = by.get(row["core_id"])
        if rel:
            row["related"] = sorted(rel.values(),
                                    key=lambda d: (-(d.get("shared_names") or 0), -(d.get("shared_devs") or 0), d["id"]))
            n += 1
        else:
            row["related"] = []
    return n


def compact_num(v):
    """jsonable, and whole-number floats (counts stored as double) written as ints."""
    v = jsonable(v)
    if isinstance(v, float) and v.is_integer() and abs(v) < 2**53:
        return int(v)
    return v


def attach_launch(rows, table):
    """launch_cores.parquet -> row["launch"] = {column: value} (every column except the core id); None for a core
    without a row. Returns (cores with a row, column names)."""
    idc = next((c for c in ("core_id", "stable_core_id") if c in table.column_names), None)
    if not idc:
        log("launch_cores.parquet: no core_id column; ignored")
        return 0, []
    cols = [c for c in table.column_names if c != idc]
    by = {int(rec[idc]): rec for rec in table.to_pylist() if rec.get(idc) is not None}
    n = 0
    for row in rows:
        rec = by.get(row["core_id"])
        row["launch"] = {c: compact_num(rec.get(c)) for c in cols} if rec else None
        n += rec is not None
    return n, cols


def attach_families(rows, table):
    """families.parquet -> row["family"] = {id, cores, tokens, members}; members = the family's core ids, most tokens
    first. None for a core in no family. Returns the number of families."""
    need = {"core_id", "family_id"}
    if not need <= set(table.column_names):
        log("families.parquet: needs core_id and family_id; ignored")
        return 0
    recs = [x for x in table.to_pylist() if x.get("core_id") is not None and x.get("family_id") is not None]
    tokens = {row["core_id"]: row.get("tokens") or 0 for row in rows}
    members = {}
    for x in recs:
        members.setdefault(int(x["family_id"]), []).append(int(x["core_id"]))
    for fid, m in members.items():
        m.sort(key=lambda c: (-tokens.get(c, 0), c))
    by = {int(x["core_id"]): x for x in recs}
    for row in rows:
        x = by.get(row["core_id"])
        if not x:
            row["family"] = None
            continue
        fid = int(x["family_id"])
        row["family"] = {
            "id": fid,
            "cores": compact_num(x.get("family_cores")) if x.get("family_cores") is not None else len(members[fid]),
            "tokens": compact_num(x.get("family_tokens")),
            "members": members[fid],
        }
    return len(members)


def biggest(rows):
    """The row with the most tokens (ties: lowest id), or None."""
    return min(rows, key=lambda row: (-(row.get("tokens") or 0), row["core_id"])) if rows else None


def start_entry(row):
    if not row:
        return None
    la = row.get("launch") or {}
    out = {"id": row["core_id"], "tokens": row.get("tokens"), "launch_badge": la.get("launch_badge"),
           "median_buy_usd": la.get("median_buy_usd"), "share_buyers_recurring": la.get("share_buyers_recurring")}
    for k in ("pool_wallets", "pool_wallets_seen_at_launch", "pool_launches_seen"):
        if k in la:
            out[k] = la.get(k)
    return out


DOWNLOADS = {"csv": "wallet_pools.csv", "dictionary": "wallet_pools_dictionary.md"}


def copy_downloads(der, out, sources, outputs):
    """Copy the wallet-pool download and its column guide into the site data (byte for byte). Returns {kind: name}."""
    got = {}
    for kind, name in DOWNLOADS.items():
        src, dst = der / name, out / name
        if not src.exists():
            if dst.exists():
                dst.unlink()
            continue
        for i in range(8):  # the analysis may be rewriting it
            try:
                st0 = src.stat()
                data = src.read_bytes()
                if (st0.st_mtime_ns, st0.st_size) == (src.stat().st_mtime_ns, len(data)):
                    break
            except OSError as e:
                log(f"retry {i + 1}/8 reading {name}: {e}")
            time.sleep(4)
        else:
            raise SystemExit(f"could not read {src}")
        write_atomic(dst, data)
        st = src.stat()
        sources[name] = {"file": str(src.relative_to(ROOT)).replace("\\", "/") if src.is_relative_to(ROOT) else str(src),
                         "modified_utc": dt.datetime.fromtimestamp(st.st_mtime, dt.timezone.utc).isoformat(timespec="seconds"),
                         "bytes": st.st_size, "rows": data.count(b"\n") if name.endswith(".csv") else None, "columns": []}
        outputs[name] = {"rows": sources[name]["rows"]}
        got[kind] = name
    return got


def launch_doc(hist, rows, downloads=None):
    """launch.json: first-minute buy histograms for the landing chart (the confirmed cores pooled, and the largest
    core for contrast) and the start-here cores, chosen from the data: the confirmed core with the most tokens and the
    largest core. Nothing here names a core id by hand."""
    live = [row for row in rows if row.get("merged_into") is None]
    ref = biggest(live)
    confirmed = [row for row in live if (row.get("launch") or {}).get("launch_badge") == "confirmed"]
    pick = biggest(confirmed)
    hist_conf = sorted(int(c) for c in hist.get("confirmed_cores") or [])
    if hist_conf and hist_conf != sorted(row["core_id"] for row in confirmed):
        log(f"launch_hist.json: confirmed_cores {hist_conf} differ from the badges in launch_cores.parquet")

    def h(key):
        x = hist.get(key)
        if not isinstance(x, dict) or not x.get("counts"):
            return None
        return {"edges_log10_usd": [float(e) for e in x["edges_log10_usd"]], "counts": [int(c) for c in x["counts"]],
                "zero": int(x.get("zero") or 0), "n": int(x.get("n") or 0)}

    groups = {}
    conf = h("confirmed_pooled")
    if conf:
        groups["confirmed"] = {**conf, "cores": hist_conf}
    refh = h(str(ref["core_id"])) if ref else None
    if refh:
        groups["reference"] = {**refh, "core_id": ref["core_id"]}
    doc = {"groups": groups, "reference_core": start_entry(ref), "start_confirmed_core": start_entry(pick)}
    if downloads:
        doc["downloads"] = downloads
    return doc


def r(v, d=4):
    return None if v is None or (isinstance(v, float) and not math.isfinite(v)) else round(float(v), d)


def sig_or_dec(v):
    """A USD median: four decimals from $1 up, six significant digits below (so a sub-cent median is not rounded to 0)."""
    v = float(v)
    if not math.isfinite(v):
        return None
    return round(v, 4) if abs(v) >= 1 else float(f"{v:.6g}")


# Sellable liquidity per group, with the rule the site states (methods, research/launchmap.md): the SOL, USDC or USDT
# side of the token's main pool in USD, and $0 for a token without such a side (quote_liquidity_usd is null).
SELLABLE_LOW_USD = 100   # web/lib/rules.ts SELLABLE_LOW_USD


def group_rows(ids, x, y, linked, vol, reserve, created, dex_codes, dex_values, parent=None, borrowed=None,
               sellable=None):
    """Computed stats per group id (ids: int64 array, <=0 or sentinel = none)."""
    out = {}
    valid = ids > 0
    order = np.argsort(ids[valid], kind="stable")
    rows = np.flatnonzero(valid)[order]
    gids = ids[rows]
    bounds = np.flatnonzero(np.diff(gids)) + 1
    ref = SNAPSHOT_UTC.timestamp()
    for chunk in np.split(rows, bounds):
        if not len(chunk):
            continue
        g = int(ids[chunk[0]])
        lk = chunk[linked[chunk]] if linked is not None else chunk
        pts = lk if len(lk) else chunk
        xs, ys = x[pts], y[pts]
        row = {
            "tokens": int(len(chunk)),
            "linked_tokens": int(len(lk)),
            "cx": r(np.median(xs)), "cy": r(np.median(ys)),
            "x0": r(np.percentile(xs, 2)), "y0": r(np.percentile(ys, 2)),
            "x1": r(np.percentile(xs, 98)), "y1": r(np.percentile(ys, 98)),
        }
        if vol is not None:
            v = vol[chunk]
            known = ~np.isnan(v)
            row["vol24_usd_sum"] = r(np.nansum(v), 2) if known.any() else None
        if reserve is not None:
            rv = reserve[chunk]
            # under $1: six significant digits, not four decimals (core 3's $0.0000015 in research/launchmap.md showed as $0
            # next to the stats file's value); $1 and up: four decimals, as before
            row["median_reserve_usd_calc"] = sig_or_dec(np.nanmedian(rv)) if (~np.isnan(rv)).any() else None
        if sellable is not None:
            sv = np.nan_to_num(sellable[chunk], nan=0.0)   # no SOL/USDC/USDT side counts as $0
            # full precision: equal to the stats file's median (tokens with such a side) when every token has a side,
            # so the panel shows that one only where the two differ
            row["median_sellable_usd_calc"] = float(np.median(sv))
            row["share_sellable_lt_100usd_calc"] = r(float((sv < SELLABLE_LOW_USD).mean()), 4)
        if created is not None:
            c = created[chunk]
            c = c[c > 0]
            if len(c):
                row["first_created"] = dt.datetime.fromtimestamp(int(c.min()), dt.timezone.utc).isoformat()
                row["last_created"] = dt.datetime.fromtimestamp(int(c.max()), dt.timezone.utc).isoformat()
                row["median_age_days_at_snapshot_calc"] = r((ref - np.median(c)) / 86400, 2)
        if dex_codes is not None:
            dc = dex_codes[chunk]
            dc = dc[dc < len(dex_values)]
            if len(dc):
                cnt = np.bincount(dc, minlength=len(dex_values))
                top = int(cnt.argmax())
                row["top_dex_calc"] = dex_values[top]
                row["top_dex_share_calc"] = r(cnt[top] / len(dc))
        if borrowed is not None:
            row["borrowed_name_count_calc"] = int(borrowed[chunk].sum())
        if parent is not None:
            p = parent[chunk]
            p = p[p > 0]
            row["core_id"] = int(np.bincount(p).argmax()) if len(p) else None
        out[g] = row
    return out


def merge_group_table(computed, table, id_names, label_prefix, key_name):
    """Merge computed stats with a cores/subcores parquet table. Returns (rows, columns_from_file)."""
    file_cols = []
    by_id = {}
    if table is not None:
        idc = next((c for c in id_names if c in table.column_names), None)
        if idc is None:
            log(f"{label_prefix}: no id column among {id_names}; file ignored")
        else:
            file_cols = [c for c in table.column_names if c != idc and c not in HIDDEN_GROUP_COLS]
            for rec in table.to_pylist():
                if rec.get(idc) is not None:
                    by_id[int(rec[idc])] = rec
    rows = []
    for g in sorted(set(computed) | set(by_id)):
        row = {key_name: g}
        row.update(computed.get(g, {"tokens": 0, "linked_tokens": 0}))
        rec = by_id.get(g)
        if rec:
            for k, v in rec.items():
                if k in id_names or k in HIDDEN_GROUP_COLS:
                    continue
                row[k] = jsonable(v)
            if isinstance(row.get("label"), str):
                row["label"] = ", ".join(s.strip() for s in row["label"].split(",")
                                         if s.strip() and not DROP_LABEL_SEGMENT.search(s.strip()))
            if rec.get("parent_core_id") is not None:  # sub-cores: the file's parent wins over the computed majority core
                row["core_id"] = int(rec["parent_core_id"])
            for cxn, cyn in (("cx", "cy"), ("centre_x", "centre_y"), ("center_x", "center_y"), ("x", "y")):
                if rec.get(cxn) is not None and rec.get(cyn) is not None:
                    row["cx"], row["cy"] = r(rec[cxn]), r(rec[cyn])
                    break
        if not row.get("label"):
            row["label"] = f"{label_prefix} {g}"
        rows.append(row)
    return rows, file_cols


# ---------------------------------------------------------------- main


def write_atomic(path, data):
    tmp = path.with_name(path.name + ".tmp")
    with open(tmp, "wb") as f:
        f.write(data)
    for i in range(10):
        try:
            os.replace(tmp, path)
            return
        except PermissionError:  # Windows: file open in a dev server for a moment
            time.sleep(0.5)
    os.replace(tmp, path)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--derived", default=os.environ.get("GECKO_DERIVED", str(ROOT / "data" / "derived")))
    ap.add_argument("--out", default=str(WEB / "public" / "data"))
    args = ap.parse_args()
    der, out = pathlib.Path(args.derived), pathlib.Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    t0 = time.time()

    tok_path = der / "tokens.parquet"
    if not tok_path.exists():
        raise SystemExit(f"missing {tok_path}")
    tokens, st = read_table(tok_path)
    n = tokens.num_rows
    sources = {"tokens": source_info(tok_path, st, tokens)}
    log(f"tokens.parquet: {n} rows, {len(tokens.column_names)} columns")
    for req in ("token_address", "x", "y"):
        if req not in tokens.column_names:
            raise SystemExit(f"tokens.parquet lacks required column {req}")

    # optional join from tokens_base
    extra = {}
    base_path = der / "tokens_base.parquet"
    want = [c for c in BASE_EXTRA if c not in tokens.column_names]
    if base_path.exists() and want:
        schema = pq.read_schema(base_path)
        addr_col = "address" if "address" in schema.names else ("token_address" if "token_address" in schema.names else None)
        have = [c for c in want if c in schema.names]
        if addr_col and have:
            base, bst = read_table(base_path, columns=[addr_col] + have)
            sources["tokens_base"] = source_info(base_path, bst, base)
            sources["tokens_base"]["columns_used"] = have
            idx = pc.index_in(tokens["token_address"], value_set=base[addr_col])
            matched = n - idx.null_count
            log(f"tokens_base.parquet: joined {have} on address, {matched}/{n} matched")
            for c in have:
                extra[c] = pc.take(base[c], idx)

    tokens, extra, mask_counts = mask_names(tokens, extra)
    log(f"names: {mask_counts['tokens_masked']} tokens masked ({mask_counts['names_masked']} names, "
        f"{mask_counts['symbols_masked']} symbols, {mask_counts['coin_ids_masked']} borrowed-name coin ids)")
    log(f"token_names/: {write_name_shards(out, tokens, extra)} tokens with a name or symbol, 64 files")

    bins = {}
    columns = []
    for name in tokens.column_names:
        if name in DROP_TOKEN_COLS:
            continue
        m = encode_column(name, tokens[name].combine_chunks(), n, bins, "tokens.parquet")
        if m:
            columns.append(m)
    for name, col in extra.items():
        col = col.combine_chunks() if isinstance(col, pa.ChunkedArray) else col
        m = encode_column(name, col, n, bins, "tokens_base.parquet")
        if m:
            columns.append(m)

    # arrays for group stats
    def f64(c):
        return np.asarray(tokens[c].cast(pa.float64()).fill_null(np.nan)) if c in tokens.column_names else None

    def i64(c):
        return np.asarray(tokens[c].cast(pa.int64()).fill_null(0)) if c in tokens.column_names else None

    x, y = f64("x"), f64("y")
    linked = np.asarray(tokens["linked"].fill_null(True)) if "linked" in tokens.column_names else None
    vol, reserve = f64("vol24_usd"), f64("reserve_usd")
    sellable = f64("quote_liquidity_usd")
    borrowed = np.asarray(tokens["borrowed_name"].fill_null(False)) if "borrowed_name" in tokens.column_names else None
    created = None
    if "creation_time" in tokens.column_names:
        created = np.asarray(tokens["creation_time"].cast(pa.timestamp("s", tz="UTC"), safe=False).cast(pa.int64()).fill_null(0))
    dex_meta = next((m for m in columns if m["name"] == "dex" and m["kind"] == "dict"), None)
    dex_codes = dex_values = None
    if dex_meta:
        dex_values = dex_meta["values"]
        dex_codes = np.asarray(pc.index_in(tokens["dex"], value_set=pa.array(dex_values, type=tokens["dex"].type))
                               .fill_null(len(dex_values))).astype(np.int64)

    outputs = {}
    core_col = next((c for c in CORE_COLS if c in tokens.column_names), None)
    cores_info = None
    if core_col:
        cores_tab, cst = (None, None)
        cpath = der / "cores.parquet"
        if cpath.exists():
            cores_tab, cst = read_table(cpath)
            sources["cores"] = source_info(cpath, cst, cores_tab)
        comp = group_rows(i64(core_col), x, y, linked, vol, reserve, created, dex_codes, dex_values, borrowed=borrowed,
                          sellable=sellable)
        rows, file_cols = merge_group_table(comp, cores_tab, ["core_id", "stable_core_id", "id"], "Core", "core_id")
        rpath = der / "related_cores.parquet"
        if rpath.exists():
            rel_tab, rst = read_table(rpath)
            sources["related_cores"] = source_info(rpath, rst, rel_tab)
            log(f"related_cores.parquet: {rel_tab.num_rows} rows, attached to {attach_related(rows, rel_tab)} cores")
        launch_cols = []
        lpath = der / "launch_cores.parquet"
        if lpath.exists():
            l_tab, lst = read_table(lpath)
            sources["launch_cores"] = source_info(lpath, lst, l_tab)
            n_l, launch_cols = attach_launch(rows, l_tab)
            log(f"launch_cores.parquet: {l_tab.num_rows} rows, attached to {n_l} cores")
        fpath = der / "families.parquet"
        if fpath.exists():
            f_tab, fst = read_table(fpath)
            sources["families"] = source_info(fpath, fst, f_tab)
            log(f"families.parquet: {f_tab.num_rows} rows, {attach_families(rows, f_tab)} families")
        doc = {"id_column": core_col, "columns_from_file": file_cols, "launch_columns": launch_cols, "rows": rows}
        write_atomic(out / "cores.json", json.dumps(doc, separators=(",", ":"), ensure_ascii=False).encode("utf-8"))
        outputs["cores.json"] = {"rows": len(rows)}
        cores_info = {"file": "cores.json", "id_column": core_col, "rows": len(rows), "columns_from_file": file_cols,
                      "launch_columns": launch_cols, "families": fpath.exists()}
        log(f"cores: {len(rows)} rows ({'with' if cores_tab is not None else 'no'} cores.parquet)")

        downloads = copy_downloads(der, out, sources, outputs)
        if downloads:
            log(f"downloads copied: {sorted(downloads.values())}")
        hpath = der / "launch_hist.json"
        if hpath.exists():
            for i in range(8):  # retry while the analysis rewrites it
                try:
                    hist = json.loads(hpath.read_text(encoding="utf-8"))
                    break
                except (OSError, ValueError) as e:
                    log(f"retry {i + 1}/8 reading {hpath.name}: {e}")
                    time.sleep(4)
            else:
                raise SystemExit(f"could not read {hpath}")
            hst = hpath.stat()
            sources["launch_hist"] = {
                "file": str(hpath.relative_to(ROOT)).replace("\\", "/") if hpath.is_relative_to(ROOT) else str(hpath),
                "modified_utc": dt.datetime.fromtimestamp(hst.st_mtime, dt.timezone.utc).isoformat(timespec="seconds"),
                "bytes": hst.st_size, "rows": len(hist), "columns": sorted(hist)}
            ldoc = launch_doc(hist, rows, downloads)
            write_atomic(out / "launch.json", json.dumps(ldoc, separators=(",", ":"), ensure_ascii=False).encode("utf-8"))
            outputs["launch.json"] = {"rows": len(ldoc["groups"])}
            pick, ref = ldoc["start_confirmed_core"], ldoc["reference_core"]
            log(f"launch.json: groups {sorted(ldoc['groups'])}; start-here confirmed core "
                f"{pick['id'] if pick else 'none'}, largest core {ref['id'] if ref else 'none'}")
        elif (out / "launch.json").exists():
            (out / "launch.json").unlink()
    else:
        log("no core column found; cores.json not written")

    subs_info = None
    if SUB_COL in tokens.column_names:
        sub_tab = None
        spath = der / "subcores.parquet"
        if spath.exists():
            sub_tab, sst = read_table(spath)
            sources["subcores"] = source_info(spath, sst, sub_tab)
        comp = group_rows(i64(SUB_COL), x, y, linked, vol, reserve, created, dex_codes, dex_values,
                          parent=i64(core_col) if core_col else None, borrowed=borrowed, sellable=sellable)
        rows, file_cols = merge_group_table(comp, sub_tab, ["sub_core_id", "id"], "Sub-core", "sub_core_id")
        doc = {"id_column": SUB_COL, "columns_from_file": file_cols, "rows": rows}
        write_atomic(out / "subcores.json", json.dumps(doc, separators=(",", ":"), ensure_ascii=False).encode("utf-8"))
        outputs["subcores.json"] = {"rows": len(rows)}
        subs_info = {"file": "subcores.json", "id_column": SUB_COL, "rows": len(rows), "columns_from_file": file_cols}
        log(f"sub-cores: {len(rows)} rows ({'with' if sub_tab is not None else 'no'} subcores.parquet)")
    else:
        stale = out / "subcores.json"
        if stale.exists():
            stale.unlink()

    for fname, w in bins.items():
        data = w.bytes()
        write_atomic(out / fname, data)
        outputs[fname] = {"bytes": len(data), "rows": n}
    for stale in ("pools.bin", "strings.bin"):
        if stale not in bins and (out / stale).exists():
            (out / stale).unlink()

    for fname in list(outputs):
        outputs[fname]["bytes"] = (out / fname).stat().st_size

    known = {"token_address", "name", "x", "y", "linked", "stable_core_id", "stable_group_size", "best_run_community_id",
             "best_run_community_size", "hub_group", "creation_time", "dex", "vol24_usd", "reserve_usd", "name_masked"}
    optional_found = [c["name"] for c in columns if c["name"] not in known]
    # cache-buster for the browser's data requests: a hash of the written files, so a rebuild from the same inputs gives
    # the same manifest (the numbers audit compares a fresh rebuild with the shipped files)
    h = hashlib.sha1()
    for fname in sorted(outputs):
        h.update(fname.encode("utf-8"))
        h.update((out / fname).read_bytes())
    version = h.hexdigest()[:12]
    manifest = {
        "version": version,
        "generated_utc": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        "rows": n,
        "snapshot_note": SNAPSHOT_NOTE,
        "masking": {**mask_counts, "method": "obscenity 0.4.6 English preset + LDNOOBW en, whole words (scripts/vendor/*/SOURCE.md)"},
        "core_column": core_col,
        "sub_core_column": SUB_COL if SUB_COL in tokens.column_names else None,
        "optional_columns_found": optional_found,
        "cores": cores_info,
        "subcores": subs_info,
        "launch": {"file": "launch.json"} if "launch.json" in outputs else None,
        "downloads": {k: v for k, v in DOWNLOADS.items() if v in outputs},
        "columns": columns,
        "outputs": outputs,
        "sources": sources,
    }
    write_atomic(out / "manifest.json", json.dumps(manifest, indent=1, ensure_ascii=False).encode("utf-8"))
    log(f"optional/extra columns: {optional_found or 'none'}")
    for f, o in outputs.items():
        log(f"  {f}: {o['bytes'] / 1024:.0f} KiB")
    log(f"done in {time.time() - t0:.1f}s -> {out}")


if __name__ == "__main__":
    sys.exit(main())
