"""Numbers audit for the site (`npm run verify` in web/). No API or RPC calls. Exit 1 on any failure.

1. Facts: every number the site states in text comes from web/lib/facts.json. Each fact is recomputed from data/derived
   (analysis/n7_facts.py) and must equal the stored text and appear on its report line.
2. Data files: web/public/data is rebuilt from data/derived into a temporary folder (web/scripts/build_data.py) and every
   file must match the shipped one (JSON compared as data, binary files byte for byte). This covers every per-core and
   per-token number the map shows.
3. Launch numbers per core: each core's launch figures in web/public/data must appear in that core's row of
   research/launchmap.md.
4. Page text: every number in the visible text of the built pages (web/out/*.html) must be a fact text, a rule constant
   (web/lib/rules.ts) or a date/year.
5. Rendered pages: web/scripts/verify-pages.mjs serves web/out on a free local port and opens the landing (with its
   example summary), /lookup/ with each of the three examples, core 1's and core 3's panels on the map page (/map/#c=1&age=all,
   /map/#c=3&age=all), /methods/ and a wallet page in headless Chrome (one at a time). Every number in each page's visible
   text must be a fact text, a rule constant, a date, or a value in the data files that page loaded, in one of the site's
   formats (or derived from them as the page derives it); every launch figure marked data-fig must equal its core's row
   in research/launchmap.md. Without Chrome the check says so and fails.
6. Share images: every built page's og:image and twitter:image is an absolute https URL on one host, never localhost.
7. Drafts: docs/drafts/*.md hold no unfilled placeholder ({key} outside a URL path, or [missing).
8. Random button: web/public/data/lookup_random.json lists exactly the dataset tokens with a saved first minute that had
   a buyer besides the creator.
Writes research/numbers-audit.md: every number with its source file and line and the check result.
"""
import filecmp
import html
import json
import math
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import n7_facts as F  # noqa: E402

ROOT = C.ROOT
WEB = ROOT / "web"
REPORT = ROOT / "research" / "numbers-audit.md"


def check_facts(lines):
    new = F.build()
    old = json.loads(F.OUT.read_text(encoding="utf-8"))
    bad = 0
    lines += ["## 1. Facts (web/lib/facts.json)", "", "| key | shown | source | recomputed from data/derived | result |", "|---|---|---|---|---|"]
    for k, v in new.items():
        o = old.get(k, {})
        ok = o.get("text") == v["text"] and not v["source"].endswith("NOT FOUND")
        bad += not ok
        lines.append(f"| {k} | {o.get('text', 'missing')} | {v['source']} | {v['text']} | {'ok' if ok else 'FAIL'} |")
    for k in set(old) - set(new):
        bad += 1
        lines.append(f"| {k} | {old[k]['text']} | | no longer computed | FAIL |")
    lines.append("")
    return bad, new


def same_json(a, b):
    try:
        return json.loads(a.read_text(encoding="utf-8")) == json.loads(b.read_text(encoding="utf-8"))
    except ValueError:
        return False


def check_data(lines):
    shipped = WEB / "public" / "data"
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="verify_", dir=ROOT / "data" / "derived"))
    try:
        r = subprocess.run([sys.executable, "-I", str(WEB / "scripts" / "build_data.py"), "--out", str(tmp)],
                           cwd=WEB, capture_output=True, text=True)
        lines += ["## 2. Site data rebuilt from data/derived", ""]
        if r.returncode != 0:
            lines += ["build_data.py failed:", "", "```", r.stderr[-2000:], "```", ""]
            return 1
        bad = 0
        built = sorted(p.name for p in tmp.iterdir() if p.is_file())
        extra = sorted(p.name for p in shipped.iterdir() if p.is_file() and p.name not in built)
        names = built
        lines += [f"Files in web/public/data not made by build_data.py (made by their own scripts, e.g. the lookup's "
                  f"analysis/lookup_examples.py): {', '.join(extra) or 'none'}.", ""]
        lines += ["| file | result |", "|---|---|"]
        for nm in names:
            a, b = shipped / nm, tmp / nm
            if not a.exists() or not b.exists():
                ok = False
            elif nm.endswith(".json"):
                ok = same_json(a, b)
            else:
                ok = filecmp.cmp(a, b, shallow=False)
            if nm == "manifest.json" and a.exists() and b.exists() and not ok:
                # the manifest records when it was built; compare without time stamps
                ja, jb = (json.loads(x.read_text(encoding="utf-8")) for x in (a, b))
                for j in (ja, jb):
                    for key in [k for k in j if "built" in k or "time" in k or "generated" in k]:
                        j.pop(key)
                ok = ja == jb
            bad += not ok
            lines.append(f"| {nm} | {'ok' if ok else 'FAIL (differs from a rebuild)'} |")
        lines.append("")
        return bad
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def check_launch(lines):
    rep = (ROOT / "research" / "launchmap.md").read_text(encoding="utf-8").splitlines()
    rows = {}
    section = False
    for i, l in enumerate(rep, 1):
        if l.startswith("## "):
            section = l.startswith("## Launch findings")   # only the per-core launch table, not later tables
        m = re.match(r"^\| ([\d,]+) \|", l)
        if section and m and "%" in l:
            rows[int(m.group(1).replace(",", ""))] = (i, l)
    import pandas as pd
    lc = pd.read_parquet(C.DER / "launch_cores.parquet")
    lines += ["## 3. Launch numbers per core against research/launchmap.md", "",
              "| core | numbers checked | report line | result |", "|---|---|---|---|"]
    bad = 0
    for r in lc[lc["tokens_read"] > 0].itertuples():
        want = [F.fint(r.tokens_read), F.fusd(r.median_buy_usd) if r.median_buy_usd == r.median_buy_usd else None,
                F.fpct(r.share_buys_under_1usd) if r.share_buys_under_1usd == r.share_buys_under_1usd else None,
                F.fpct(r.share_buyers_recurring) if r.share_buyers_recurring == r.share_buyers_recurring else None,
                F.fint(r.linking_wallets), r.launch_badge]
        want = [w for w in want if w]
        ln = rows.get(int(r.core_id))
        ok = bool(ln) and all(w in ln[1] for w in want)
        bad += not ok
        lines.append(f"| {r.core_id} | {', '.join(want)} | {'research/launchmap.md:' + str(ln[0]) if ln else 'missing'} | {'ok' if ok else 'FAIL'} |")
    lines.append("")
    return bad


def rule_constants():
    """Numbers a page may show untagged because they are rules: the values of web/lib/rules.ts's exported constants
    (a number literal, or the numbers inside a string literal), never digits from its comments."""
    p = WEB / "lib" / "rules.ts"
    if not p.exists():
        return set()
    out = set()
    for m in re.finditer(r"^export const \w+(?:\s*:\s*[\w<>\[\] |]+)?\s*=\s*(.+?);?\s*$", p.read_text(encoding="utf-8"), re.M):
        v = m.group(1).strip()
        if re.fullmatch(r"-?\d[\d_]*(?:\.\d+)?", v):
            out.add(v.replace("_", ""))
            n = float(v.replace("_", ""))
            if n == int(n) and abs(n) >= 1000:
                out.add(f"{int(n):,}")
        elif v[:1] in "\"'`":
            out |= set(re.findall(r"\d[\d,.]*\d|\d", v))
    return out


NUM = re.compile(r"(?<![\w.])[-+]?\$?\d[\d,]*(?:\.\d+)?%?")


def page_text(html):
    html = re.sub(r"<script\b.*?</script>", " ", html, flags=re.S | re.I)
    html = re.sub(r"<style\b.*?</style>", " ", html, flags=re.S | re.I)
    html = re.sub(r"<[^>]+>", " ", html)
    return re.sub(r"&[a-z#0-9]+;", " ", html)


# static pages generated from a data file at build time (web/app/core/**, web/app/data/page.tsx: lib/profiles.ts;
# web/app/share/[token]/page.tsx) -> the files they read
BUILD_TIME_DATA = {"core/": ["core_profiles.json"], "data/": ["core_profiles.json"], "share/": ["lookup_examples.json"],
                   "groups/": ["core_profiles.json", "cores.json", "launch.json", "funding.json"], "token/": ["lookup_examples.json"],
                   # Home: the example buttons and Port's album page are read at build time (web/lib/homeData.ts)
                   "index.html": ["lookup_examples.json", "token_funding.json"]}


FACT_SPAN = re.compile(r'<(span|b|strong|em|td|dd)\b[^>]*\bdata-fact="([^"]+)"[^>]*>(.*?)</\1>', re.S)


def tagged_facts(html, facts):
    """(html with every data-fact element emptied, [(key, shown, ok)]): each element marked data-fact must show only
    numbers of that fact's text (web/lib/facts.json)."""
    found = []

    def one(m):
        key, inner = m.group(2), re.sub(r"<[^>]+>", "", m.group(3))
        inner = re.sub(r"&[a-z#0-9]+;", " ", inner)
        want = facts.get(key)
        nums = tokens_of(inner)
        ok = want is not None and bool(nums) and all(t in tokens_of(want["text"]) for t in nums)
        found.append((key, inner.strip(), ok))
        return " "
    return FACT_SPAN.sub(one, html), found


def check_pages(lines, facts):
    out = WEB / "out"
    lines += ["## 4. Numbers in page text (web/out/*.html)", ""]
    if not out.exists():
        lines += ["web/out missing: run `npm run build` first.", ""]
        return 1
    allowed_text = {v["text"] for v in facts.values()}
    allowed_bits = set()
    for t in allowed_text:
        allowed_bits |= set(NUM.findall(t))
    rules = rule_constants()
    bad = 0
    built_forms = {}
    lines += ["Pages generated at build time from a data file (BUILD_TIME_DATA: /core/ and /data/ from "
              "public/data/core_profiles.json, /share/<token>/ from public/data/lookup_examples.json) may also show that "
              "file's values in the site's formats, as section 5 allows for the files a page loads. Dates are taken out "
              "before numbers are read.", "",
              "| page | number | source | result |", "|---|---|---|---|"]
    for p in sorted(out.rglob("*.html")):
        rel = p.relative_to(out).as_posix()
        files = next((v for k, v in BUILD_TIME_DATA.items() if rel.startswith(k)), [])
        forms = set()
        for f in files:
            if f not in built_forms:
                nums, strs = set(), set()
                walk(json.loads((WEB / "public" / "data" / f).read_text(encoding="utf-8")), nums, strs)
                fs = set()
                for v in nums:
                    fs |= site_forms(v)
                for t in strs:
                    fs |= set(tokens_of(t))
                built_forms[f] = fs
            forms |= built_forms[f]
        html = p.read_text(encoding="utf-8", errors="replace")
        body = re.sub(r"<script\b.*?</script>", " ", html, flags=re.S | re.I)
        body, tagged = tagged_facts(body, facts)
        for key, shown, ok in tagged:
            bad += not ok
            if not ok:
                lines.append(f"| {p.relative_to(WEB).as_posix()} | {shown} | tagged fact {key}: "
                             f"{facts[key]['text'] if key in facts else 'no such fact'} | FAIL |")
        txt, _ = strip_dates(strip_group_ids(page_text(body)))
        # the same tokenizer as the rendered-page check, so a subscript price ("$0.0₅15") is read whole
        for num in sorted(set(tokens_of(txt))):
            core = num.lstrip("<>").replace("−", "-").strip("+-$%").replace(",", "")
            src = None
            # an untagged number may no longer pass by appearing inside some fact's text: facts must be tagged
            if not src and (num.strip("$%+-") in rules or core in {r.replace(',', '') for r in rules}):
                src = "rule constant (web/lib/rules.ts)"
            if not src and re.fullmatch(r"(19|20)\d\d", core):
                src = "year"
            if not src and re.fullmatch(r"\d{1,2}", core) and re.search(rf"\b{core} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)", txt):
                src = "day of a date"
            if not src and forms and (num in forms or num.lstrip("+") in forms):
                src = f"value in {', '.join(files)} (the page is generated from it at build time)"
            ok = src is not None
            bad += not ok
            lines.append(f"| {p.relative_to(WEB).as_posix()} | {num} | {src or 'not a fact or rule constant'} | {'ok' if ok else 'FAIL'} |")
    lines.append("")
    return bad


# ---------------------------------------------------------------- 5. rendered pages
# web/scripts/verify-pages.mjs serves web/out on a free local port, opens each main page in headless Chrome and returns its
# visible text, the /data/ files it loaded and every element marked data-fig (a launch figure with its core id).
PAGES_JS = WEB / "scripts" / "verify-pages.mjs"
SUBS = "₀₁₂₃₄₅₆₇₈₉"
DATE_RES = [
    re.compile(r"\b(?:19|20)\d\d-\d\d-\d\d(?:[ T]\d\d:\d\d(?::\d\d)?)?(?: UTC)?"),
    re.compile(r"\b\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (?:19|20)\d\d\b", re.I),
    re.compile(r"\b\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b(?! \d)", re.I),
    re.compile(r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (?:19|20)\d\d\b", re.I),
]
# a number as the site prints it: 1,234 / 8.0 / 98.4% / $30.60 / $0.0₅15 / $21.4M / <$0.01 / >99.9% / -$31,851 / +1.39
NUM5 = re.compile(r"(?<![\w.$₀-₉,/])[<>]?[-+−]?\$?\d[\d,]*(?:\.\d+)?(?:[₀-₉]+\d+)?(?:[KMBT](?![A-Za-z]))?%?(?![\w₀-₉])")


def tokens_of(text):
    return [t.rstrip(",") for t in NUM5.findall(text)]


_GROUP_IDS = None


def strip_group_ids(text):
    """Group and sub-group numbers are names, not figures: "Group 17", "group 3's", "sub-group 2" are taken out when that
    group exists in the shipped data (web/out/data/cores.json, subcores.json); any other number stays and is checked."""
    global _GROUP_IDS
    if _GROUP_IDS is None:
        ids = {"core": set(), "sub": set()}
        for f, k in (("cores.json", "core"), ("subcores.json", "sub")):
            p = WEB / "out" / "data" / f
            if p.exists():
                d = json.loads(p.read_text(encoding="utf-8"))
                rows = d.get("cores") or d.get("subcores") or d.get("rows") or (d if isinstance(d, list) else [])
                for r in rows:
                    v = (r.get("sub_core_id") if k == "sub" else r.get("core_id")) if isinstance(r, dict) else None
                    if isinstance(v, (int, float)):
                        ids[k].add(int(v))
        _GROUP_IDS = ids

    def one(m):
        kind = "sub" if m.group(1).lower().startswith("sub") else "core"
        return " " if int(m.group(2)) in _GROUP_IDS[kind] else m.group(0)
    return re.sub(r"\b((?:sub-)?groups?)\s+(\d{1,3})\b", one, text, flags=re.I)


def strip_dates(text):
    found = []
    for rx in DATE_RES:
        found += rx.findall(text)
        text = rx.sub(" ", text)
    return text, found


# ---- the site's number formats (web/lib/format.ts, web/components/lookup/fmt.tsx), in Python
def js_round(x):
    return math.floor(x + 0.5)


def fx(v, d):
    """fixedPy / the reports: the exact binary value, halves to even (Python's own rounding)."""
    return f"{v:.{d}f}"


def js_fixed(v, d):
    """JS toFixed: exact halves away from zero."""
    from decimal import Decimal, ROUND_HALF_UP
    return str(Decimal(v).quantize(Decimal(1).scaleb(-d), rounding=ROUND_HALF_UP))


def group(t):
    i, _, f = t.partition(".")
    neg = i.startswith("-")
    i = i.lstrip("-")
    g = f"{int(i):,}" if i.isdigit() else i
    return ("-" if neg else "") + g + ("." + f if f else "")


def js_str(v):
    if float(v).is_integer() and abs(v) < 1e21:
        return str(int(v))
    import numpy as np
    return np.format_float_positional(float(v), trim="-")


def usd_p(v):
    a = abs(v)
    if a == 0:
        return "$0"
    sign = "-" if v < 0 else ""
    if a >= 1000:
        return f"{sign}${group(fx(a, 0))}"
    if a >= 1:
        return f"{sign}${group(fx(a, 2))}"
    d = max(2, -math.floor(math.log10(a)) + 1)
    return f"{sign}${fx(a, d)}"


def compact(a):
    """Intl compact (en-US, at most one decimal): 1.2K, 24.9M."""
    for e, u in ((12, "T"), (9, "B"), (6, "M"), (3, "K")):
        if a >= 10 ** e * 0.99995:
            x = float(js_fixed(a / 10 ** e, 1))
            if x >= 1000 and u != "T":
                continue
            return (js_str(x)) + u
    return js_str(float(js_fixed(a, 1)))


def usd_compact(v):
    a = abs(v)
    if a == 0:
        return "$0"
    if a < 0.01:
        return "<$0.01"
    if a < 1000:
        return "$" + js_fixed(v, 2 if a < 10 else 0)
    return "$" + compact(a)


def subscript(v):
    a = abs(v)
    z = -math.floor(math.log10(a)) - 1
    digits = js_round(a * 10 ** (z + 2))
    if digits >= 100:
        z, digits = z - 1, 10
    return f"{'-' if v < 0 else ''}$0.0{''.join(SUBS[int(c)] for c in str(z))}{digits:02d}"


def money_text(v):
    a = abs(v)
    if a == 0:
        return "$0"
    if a < 0.001:
        return subscript(v)
    if a >= 100_000:
        return "$" + compact(a)
    return usd_p(v)


def share_stat(v):
    if v == 0:
        return "0%"
    if v == 1:
        return "100%"
    t = fx(v * 100, 1)
    if v > 0 and t == "0.0":
        return "<0.1%"
    if v < 1 and t == "100.0":
        return ">99.9%"
    return t + "%"


def site_forms(v):
    """Every way the site prints the number v (all formatters, all decimals it uses)."""
    v = float(v)
    if not math.isfinite(v):
        return set()
    out = {js_str(v), f"{js_round(v):,}", js_str(float(js_fixed(v, 1))), js_str(float(f"{v:.4g}"))}
    for d in (0, 1, 2, 3):
        out |= {fx(v, d), group(fx(v, d)), js_fixed(v, d)}
    out |= {fx(v * 100, 0) + "%", fx(v * 100, 1) + "%", share_stat(v) if 0 <= v <= 1 else ""}
    out |= {usd_p(v), usd_compact(v), money_text(v), subscript(v) if 0 < abs(v) < 0.001 else ""}
    out |= {fx(v, 1).removesuffix(".0")}                               # daysStat
    out |= {str(js_round(v)), js_fixed(v / 60, 1), js_fixed(v / 1440, 1), str(js_round(v / 60)), js_fixed(v / 3600, 1)}
    toks = set()
    for f in out:
        if f:
            toks |= set(tokens_of(f))
    return toks


def walk(x, nums, strs):
    if isinstance(x, bool) or x is None:
        return
    if isinstance(x, (int, float)):
        nums.add(float(x))
    elif isinstance(x, str):
        strs.add(x)
    elif isinstance(x, dict):
        for k, v in x.items():
            walk(v, nums, strs)
    elif isinstance(x, list):
        nums.add(float(len(x)))
        for v in x:
            walk(v, nums, strs)


def points_columns(out_data, names):
    """Columns of points.bin as numpy arrays (manifest layout), null sentinels as NaN for floats."""
    import numpy as np
    man = json.loads((out_data / "manifest.json").read_text(encoding="utf-8"))
    buf = (out_data / "points.bin").read_bytes()
    cols = {c["name"]: c for c in man["columns"]}
    res = {}
    for nm in names:
        c = cols.get(nm)
        if not c or c.get("file") != "points.bin":
            continue
        a = np.frombuffer(buf, c["dtype"], man["rows"], c["offset"]).astype("float64")
        if c.get("null") is not None:
            a[a == c["null"]] = np.nan
        res[nm] = a
    return res, man


def map_derived(out_data):
    """Counts the map computes from points.bin (lib/colors legend, lib/age view counts, Explorer header): per core and
    sub-core linked tokens, the cores past the 8 colour slots summed, tokens in no core, unlinked tokens; for all ages
    and the 30-day view. Plus each 24h volume as the panel prints it."""
    import numpy as np
    cols, man = points_columns(out_data, ["linked", "stable_core_id", "sub_core_id", "creation_time", "vol24_usd"])
    vals = set()
    recent = cols["creation_time"] >= 1793577600            # 2026-11-02 00:00 UTC (lib/age.ts RECENT_FROM_SEC)
    core = np.nan_to_num(cols["stable_core_id"], nan=0).astype(int)
    sub = np.nan_to_num(cols["sub_core_id"], nan=0).astype(int)
    linked = cols["linked"] == 1
    cores = json.loads((out_data / "cores.json").read_text(encoding="utf-8"))["rows"]
    live = [c for c in cores if c.get("merged_into") is None]
    top8 = {c["core_id"] for c in sorted(live, key=lambda c: (-c["tokens"], c["core_id"]))[:8]}
    for keep in (np.ones(len(core), bool), recent):
        k = keep & linked
        cc = np.bincount(core[k], minlength=core.max() + 1)
        vals |= {float(x) for x in cc}
        vals |= {float(x) for x in np.bincount(sub[k], minlength=sub.max() + 1)}
        vals.add(float(sum(cc[c["core_id"]] for c in live if c["core_id"] not in top8)))
        vals.add(float(int((keep & ~linked).sum())))
        vals.add(float(int(keep.sum())))
        vals |= {float(x) for x in np.bincount(core[keep], minlength=core.max() + 1)}
    vals |= {float(len(live)), float(len(live) - 8)}
    forms = set()
    for v in vals:
        forms |= site_forms(v)
    for v in cols["vol24_usd"][np.isfinite(cols["vol24_usd"])]:
        forms.add(usd_compact(float(v)))
    return forms


def lookup_derived(page, out_data):
    """Numbers the token card computes from the result and the files it loaded: the sub-cent share of buys, liquidity's
    sellable share, regulars of other cores, the buyer-list filter counts, and the pool-free range's places among core 1's
    launches (web/components/lookup/Core1Range.tsx, recomputed here)."""
    vals, strs = set(), set()
    ex = json.loads((out_data / "lookup_examples.json").read_text(encoding="utf-8"))
    dist = json.loads((out_data / "core1_launches.json").read_text(encoding="utf-8"))
    tok = page.get("token")
    results = [e["result"] for e in ex["examples"] if tok in (None, e["token"])]
    if tok is None:
        results = results[:1]                                # the landing previews the first example
    if tok and not results:
        # a dataset token answered from the saved snapshot (/token/<address>/ via the shell): its lookup_static record,
        # read the way components/lookup/static.ts rebuilds the result
        for res in page.get("resources", []):
            if res.startswith("/data/lookup_static/"):
                rec = json.loads((out_data / res.removeprefix("/data/")).read_text(encoding="utf-8"))["tokens"].get(tok)
                if rec and rec.get("f"):
                    f = rec["f"]
                    results.append({"first_minute": {**f, "status": "ok",
                                                     "pool": {"wallets": f["pool"][1]} if f.get("pool") else None},
                                    "liquidity": {"quote_usd": rec.get("q"), "reported_usd": rec.get("r")}})
    for r in results:
        fm = r["first_minute"]
        if fm.get("status") != "ok":
            continue
        buys, buyers = fm.get("buys") or 0, fm.get("buyers") or 0
        if buys and fm.get("sub_cent_buys") is not None:
            vals.add(fm["sub_cent_buys"] / buys)
        lq = r.get("liquidity") or {}
        if lq.get("quote_usd") is not None and lq.get("reported_usd"):
            vals.add(lq["quote_usd"] / lq["reported_usd"])
        if fm.get("pool"):
            vals.add(float((fm.get("pool_wallets") or 0) - fm["pool"]["wallets"]))
        # pool-free range
        bv = [t[0] for t in dist["tokens"]]
        sv = [t[1] for t in dist["tokens"] if t[1] is not None]
        for v, arr in ((buyers, bv), (fm.get("share_buys_under_1usd"), sv)):
            if v is None:
                continue
            below, above, n = sum(x < v for x in arr), sum(x > v for x in arr), len(arr)
            for k in (below, above):
                if 0 < k < n:
                    p = js_round(100 * k / n)
                    strs.add(">99%" if p >= 100 else "<1%" if p <= 0 else f"{p}%")
            vals.add(float(n))
        # the minute chart's running counts at rest (web/components/token/MinuteChart.tsx): buys by regulars and by new
        # faces over the whole minute, from the timeline ([second, usd, regular's group id or 0])
        tl = fm.get("timeline") or []
        vals |= {float(sum(1 for x in tl if x[2] != 0)), float(sum(1 for x in tl if x[2] == 0))}
    # buyer-list filter counts (token_static rows: index 9 = pools, 7 = sub-cent buys)
    for res in page.get("resources", []):
        if res.startswith("/data/token_static/") and tok:
            sh = json.loads((out_data / res.removeprefix("/data/")).read_text(encoding="utf-8"))
            e = sh.get("t", {}).get(tok)
            if e and len(e) > 1 and e[1]:
                rows = e[1]["b"]
                # "other dataset tokens": k minus this token when the wallet is on its own lists (index 1 = k, 2 = on them)
                vals |= {float(b[1] - (1 if b[2] == 1 else 0)) for b in rows if len(b) > 2}
                vals |= {float(len(rows)), float(sum(1 for b in rows if len(b) > 9 and b[9])),
                         float(sum(1 for b in rows if len(b) > 7 and (b[7] or 0) > 0))}
    forms = set(strs)
    for v in vals:
        forms |= site_forms(v)
    return forms


def launch_derived(out_data):
    """The buy-size histogram's numbers (web/components/LaunchChart.tsx and its table): each bin's share of its series
    (counts / n) and the bin edges as USD at two significant digits (usdEdge: Number(10^e .toPrecision(2)), en-US)."""
    d = json.loads((out_data / "launch.json").read_text(encoding="utf-8"))
    vals, strs = set(), set()
    for g in (d.get("groups") or {}).values():
        n = g.get("n") or 0
        if n:
            vals |= {c / n for c in g.get("counts", [])}
        for e in g.get("edges_log10_usd", []):
            v = float(f"{10 ** e:.2g}")
            strs.add("$" + f"{v:,.12f}".rstrip("0").rstrip("."))
    forms = set(strs)
    for v in vals:
        forms |= site_forms(v)
    return forms


def wallet_derived(page, out_data):
    """The wallet page's counts: launches per pool core among the wallet's first-minute buys, and their total."""
    w = page.get("wallet")
    forms = set()
    if not w:
        return forms
    import zlib  # noqa: F401  (shard name is FNV-1a, below)
    h = 0x811C9DC5
    for ch in w:
        h = ((h ^ ord(ch)) * 0x01000193) & 0xFFFFFFFF
    p = out_data / "wallet_static" / f"{h % 256:02x}.json"
    meta = json.loads((out_data / "wallet_static" / "meta.json").read_text(encoding="utf-8"))
    rec = json.loads(p.read_text(encoding="utf-8")).get("w", {}).get(w) if p.exists() else None
    if rec:
        buys = rec[3] or []
        cores = [meta["tokens"][b[0]][1] for b in buys]
        vals = {float(len(buys))} | {float(cores.count(c)) for c in set(cores)}
        for v in vals:
            forms |= site_forms(v)
    return forms


def axis_ok(t):
    """A chart's scale mark: 0, a round step (10, 20, 30 s), a power of ten (1,000; in USD $0.001, $1K) or a whole percent step."""
    t = t.strip()
    return bool(re.fullmatch(r"\$?(?:0\.0*1|1|10+|10*(?:,000)+|[1-9]0*K|[1-9]0*M)|\d0? ?(?:s|%)?|[1-9]0 ?(?:s|%)?|0 s|0%", t))


LAUNCH_COLS = {   # data-fig -> column of the per-core table in research/launchmap.md "## Launch findings"
    "tokens": "tokens", "tokens_read": "read from chain", "skipped_over_2000": "skipped (over 2,000 txs)",
    "median_first_minute_buyers": "median first-minute buyers", "median_buy_usd": "median first-minute buy",
    "share_buys_under_1usd": "share of buys under $1", "share_sub_cent_buys": "sub-cent buys",
    "first_minute_buyers": "first-minute buyers", "buyers_recurring": "seen on 2+ read tokens",
    "share_buyers_recurring": "share", "linking_wallets": "linking wallets", "pool_wallets": "pool wallets",
    "pool_wallets_seen_at_launch": "pool wallets seen at launch",
    "pool_launches_seen": "launches the pool was seen on", "launch_badge": "badge",
}
LIQ_COLS = {"median_reported_reserve": "median reported reserve", "median_sellable": "median sellable (SOL/USDC/USDT side)",
            "share_sellable_under_100": "share with sellable under $100"}
PANEL_NEEDS = {   # figures a core panel must show (core 1: linking wallets; a confirmed core: its regulars)
    "core1": (1, ["tokens", "launch_badge", "share_buyers_recurring", "median_buy_usd", "median_first_minute_buyers",
                  "share_buys_under_1usd", "share_sub_cent_buys", "buyers_recurring", "first_minute_buyers",
                  "linking_wallets", "tokens_read", "skipped_over_2000", "median_reported_reserve", "median_sellable",
                  "share_sellable_under_100"]),
    "core3": (3, ["tokens", "launch_badge", "share_buyers_recurring", "median_buy_usd", "median_first_minute_buyers",
                  "share_buys_under_1usd", "share_sub_cent_buys", "buyers_recurring", "first_minute_buyers",
                  "pool_wallets", "pool_wallets_seen_at_launch", "pool_launches_seen", "tokens_read", "skipped_over_2000",
                  "median_reported_reserve", "median_sellable", "share_sellable_under_100"]),
}


def report_tables():
    """{core: (line, {column: cell})} for the launch table and the liquidity table of research/launchmap.md."""
    rep = (ROOT / "research" / "launchmap.md").read_text(encoding="utf-8").splitlines()
    launch, liq = {}, {}
    section, head = None, None
    for i, l in enumerate(rep, 1):
        if l.startswith("## "):
            section = "launch" if l.startswith("## Launch findings") else "liq" if l.startswith("## Reported and sellable") else None
            head = None
            continue
        if section and l.startswith("| core |"):
            head = [c.strip() for c in l.strip().strip("|").split("|")]
            continue
        m = re.match(r"^\| ([\d,]+) \|", l)
        if section and head and m:
            cells = [c.strip() for c in l.strip().strip("|").split("|")]
            row = (i, dict(zip(head, cells)))
            (launch if section == "launch" else liq).setdefault(int(m.group(1).replace(",", "")), row)
    return launch, liq


def same_figure(shown, want):
    def norm(t):
        # case-blind: CSS may set a label in capitals (the confirmed stamp), which the rendered text then carries
        t = t.lower().replace("launch pattern confirmed", "confirmed").replace("pattern confirmed", "confirmed").strip()
        t = re.sub(r"(\.\d*?)0+(?=%|$)", r"\1", t)
        return re.sub(r"\.(?=%|$)", "", t)
    return shown == want or norm(shown) == norm(want)


def plain_from_subscript(t):
    m = re.fullmatch(r"(-?\$0\.0)([₀-₉]+)(\d+)", t)
    if not m:
        return t
    z = int("".join(str(SUBS.index(c)) for c in m.group(2)))
    return m.group(1)[:-1] + "0" * z + m.group(3)


RENDERED_SHOWN = []   # (page, everything visible on it, names included), filled by check_rendered for check_names


def check_rendered(lines, facts):
    out = WEB / "out"
    lines += ["## 5. Rendered pages (headless Chrome, web/out served on a free local port)", ""]
    if not (out / "index.html").exists():
        lines += ["web/out missing: run `npm run build` first.", ""]
        return 1
    with tempfile.TemporaryDirectory(prefix="verify_pages_") as td:
        js = pathlib.Path(td) / "pages.json"
        try:
            r = subprocess.run(["node", str(PAGES_JS), "--json", str(js)], cwd=WEB, capture_output=True, text=True,
                               timeout=900, encoding="utf-8", errors="replace")
        except FileNotFoundError:
            lines += ["Node was not found, so the pages were not rendered: FAIL.", ""]
            return 1
        except subprocess.TimeoutExpired:
            lines += ["The page renderer took over 15 minutes and was stopped: FAIL.", ""]
            return 1
        doc = json.loads(js.read_text(encoding="utf-8")) if js.exists() else {"pages": [], "error": r.stderr[-1500:]}
    if not doc.get("chrome"):
        lines += [f"**Chrome is missing**: {doc.get('error') or 'no browser'}. The rendered pages were not checked: FAIL.", ""]
        return 1
    bad = 0
    out_data = out / "data"
    allowed_fact = {}
    for k, v in facts.items():
        for t in tokens_of(v["text"]):
            allowed_fact.setdefault(t, k)
    rules = {float(x.replace(",", "")) for x in rule_constants() if re.fullmatch(r"\d[\d,]*(?:\.\d+)?", x)}
    launch, liq = report_tables()
    lines += [f"Chrome: `{doc['chrome']}`. Pages are opened one at a time, each in a fresh headless Chrome, with every request "
              "outside the local server blocked. Visible text only: names, symbols, coin labels and addresses are left out "
              "(elements marked data-name, code); chart text is read apart as axis marks.", ""]
    if doc.get("error"):
        bad += 1
        lines += [f"Renderer: {doc['error']} (FAIL)", ""]
    file_cache = {}

    def file_forms(res):
        if res not in file_cache:
            p = out / res.lstrip("/")
            nums, strs = set(), set()
            if res.endswith(".json") and p.exists():
                walk(json.loads(p.read_text(encoding="utf-8")), nums, strs)
            forms = set()
            for v in nums:
                forms |= site_forms(v)
            for t in strs:
                forms |= set(tokens_of(t))
            file_cache[res] = forms
        return file_cache[res]

    summary = ["| page | numbers | fact | rule constant | date | data file | derived | FAIL | browser errors |",
               "|---|---|---|---|---|---|---|---|---|"]
    detail = []
    figs_tab = ["| page | figure | core | shown | research/launchmap.md | result |", "|---|---|---|---|---|---|"]
    mapf = None
    for pg in doc["pages"]:
        name = pg["name"]
        if pg.get("shown"):
            RENDERED_SHOWN.append((name, pg["shown"]))
        if not pg.get("ok"):
            bad += 1
            summary.append(f"| {name} | not captured | | | | | | FAIL | {'; '.join(pg.get('errors', []))[:300]} |")
            continue
        text, dates = strip_dates(strip_group_ids(pg["text"]))
        for fe in pg.get("facts", []):
            want = facts.get(fe["fact"])
            nums = tokens_of(fe["text"])
            ok = want is not None and bool(nums) and all(t in tokens_of(want["text"]) for t in nums)
            if not ok:
                bad += 1
                detail.append(f"| {name} | {fe['text']} | tagged fact {fe['fact']}: "
                              f"{want['text'] if want else 'no such fact'} | FAIL |")
        n_tagged = len(pg.get("facts", []))
        res = [x for x in pg.get("resources", []) if x.startswith("/data/")]
        # pages built from data files at build time read them without loading them (app/groups, app/token)
        page_path = pg.get("path", "").lstrip("/") or "index.html"   # the landing page is index.html
        for pre, files in BUILD_TIME_DATA.items():
            if page_path.startswith(pre):
                res += [f"/data/{f}" for f in files if f"/data/{f}" not in res]
        data_forms = set()
        for x in res:
            data_forms |= file_forms(x)
        derived = set()
        if "/data/points.bin" in res:
            if mapf is None:
                mapf = map_derived(out_data)
            derived |= mapf
        if "/data/core1_launches.json" in res and (pg.get("token") or name == "landing" or name.startswith("core")):
            derived |= lookup_derived(pg, out_data)
        if name == "wallet":
            derived |= wallet_derived(pg, out_data)
        if "/data/launch.json" in res:
            derived |= launch_derived(out_data)
        counts = {"fact": n_tagged, "rule": 0, "date": len(dates), "data": 0, "derived": 0, "fail": 0}
        seen = set()
        for t in tokens_of(text):
            if t in seen:
                continue
            seen.add(t)
            core = t.lstrip("<>").replace("−", "-").strip("+-$%").replace(",", "")
            src = None
            if re.fullmatch(r"\d+(?:\.\d+)?", core) and float(core) in rules:
                src = "rule constant"
                counts["rule"] += 1
            elif re.fullmatch(r"(?:19|20)\d\d", core):
                src = "year"
                counts["date"] += 1
            elif t in data_forms:
                src = "data file"
                counts["data"] += 1
            elif t in derived:
                src = "derived from the data files"
                counts["derived"] += 1
            if src is None:
                counts["fail"] += 1
                i = pg["text"].find(t)
                ctx = pg["text"][max(0, i - 60): i + 40].replace("\n", " ").replace("|", "/") if i >= 0 else ""
                detail.append(f"| {name} | {t} | untagged: not a rule constant, date or data-file value | FAIL: …{ctx}… |")
        # chart text: a scale mark, or a label whose numbers are data values (a series named "core 1")
        axis_bad = [a for a in pg.get("axis", []) if tokens_of(a) and not axis_ok(a)
                    and not all(t in data_forms for t in tokens_of(a))]
        for a in axis_bad:
            counts["fail"] += 1
            detail.append(f"| {name} | {a} (chart text) | not a scale mark | FAIL |")
        bad += counts["fail"]
        errs = pg.get("errors", [])
        bad += len(errs)
        summary.append(f"| {name} | {len(seen)} | {counts['fact']} | {counts['rule']} | {counts['date']} | {counts['data']} | "
                       f"{counts['derived']} | {counts['fail']} | {len(errs) and '; '.join(errs)[:300] or 'none'} |")
        # launch figures against the report
        have = {}
        for f in pg.get("figs", []):
            core_id = int(f["core"]) if f.get("core") and f["core"].isdigit() else None
            shown = plain_from_subscript(f["text"])
            if f["fig"] in LAUNCH_COLS:
                row, col = launch.get(core_id), LAUNCH_COLS[f["fig"]]
            elif f["fig"] in LIQ_COLS:
                row, col = liq.get(core_id), LIQ_COLS[f["fig"]]
            else:
                continue
            key = (core_id, f["fig"])
            if key in have and have[key] == shown:
                continue
            have[key] = shown
            want = row[1].get(col) if row else None
            ok = want is not None and same_figure(shown, want)
            bad += not ok
            figs_tab.append(f"| {name} | {f['fig']} | {core_id} | {shown} | "
                            f"{('line ' + str(row[0]) + ': ' + want) if row and want is not None else 'no row'} | {'ok' if ok else 'FAIL'} |")
        need = PANEL_NEEDS.get(name)
        if need:
            for fig in need[1]:
                if (need[0], fig) not in have:
                    bad += 1
                    figs_tab.append(f"| {name} | {fig} | {need[0]} | not shown | | FAIL |")
    lines += ["### 5a. Numbers in the rendered text", "",
              "A number inside an element marked data-fact must be that fact's text (web/lib/facts.json); any other number "
              "must be a rule constant (an exported value in web/lib/rules.ts), a date, a value "
              "in a data file the page loaded (cores.json, launch.json, lookup_examples.json, core1_launches.json, "
              "token_static / wallet_static shards, ...) in one of the site's formats, or derived from those files the way "
              "the page derives it (map legend and view counts from points.bin, the card's sub-cent and sellable shares, "
              "regulars of other cores, buyer-list filter counts, the pool-free summary's places among core 1's launches, "
              "the wallet page's launch counts; recomputed here).", ""] + summary + [""]
    if detail:
        lines += ["| page | number | source | result |", "|---|---|---|---|"] + detail + [""]
    lines += ["### 5b. Launch figures against research/launchmap.md", "",
              "Every element marked data-fig (core 1's and the confirmed cores' launch figures on the panels, the start-here "
              "list, the token cards and the wallet page) against that core's row; the core panels must show each figure "
              "listed for them.", ""] + figs_tab + [""]
    return bad


def check_share_images(lines):
    """Every built page's og:image and twitter:image: absolute https, not a local address, one host for the site."""
    out = WEB / "out"
    lines += ["## 6. Share-image URLs in the built pages (web/out)", ""]
    rows, hosts, bad = [], set(), 0
    for p in sorted(out.rglob("*.html")):
        html = p.read_text(encoding="utf-8", errors="replace")
        metas = re.findall(r'<meta (?:property|name)="(og:image|twitter:image)" content="([^"]+)"', html)
        if not metas and p.name == "index.html":
            rows.append(f"| {p.relative_to(WEB).as_posix()} | none | FAIL |")
            bad += 1
        for kind, url in metas:
            local = re.match(r"https?://(localhost|127\.0\.0\.1|\[::1\])", url)
            ok = url.startswith("https://") and not local
            hosts.add(re.sub(r"^(https?://[^/]+).*$", r"\1", url))
            bad += not ok
            rows.append(f"| {p.relative_to(WEB).as_posix()} | {kind}: {url} | {'ok' if ok else 'FAIL'} |")
    if len(hosts) > 1:
        bad += 1
    lines += [f"Hosts: {', '.join(sorted(hosts)) or 'none'}{' (more than one: FAIL)' if len(hosts) > 1 else ''}.", "",
              "| page | image | result |", "|---|---|---|"] + rows + [""]
    return bad


def check_drafts(lines):
    """docs/drafts/*.md hold no unfilled placeholder: {key} (outside a URL path such as /pools/{pool}/) or [missing."""
    lines += ["## 7. Drafts (docs/drafts/*.md): no unfilled placeholder", ""]
    rows, bad = [], 0
    for p in sorted((ROOT / "docs" / "drafts").glob("*.md")):
        for i, l in enumerate(p.read_text(encoding="utf-8").splitlines(), 1):
            for m in re.finditer(r"\{[A-Za-z_][\w.]*\}|\[missing", l):
                in_path = m.group(0).startswith("{") and l[max(0, m.start() - 1):m.start()] == "/" and l[m.end():m.end() + 1] == "/"
                bad += not in_path
                rows.append(f"| {p.relative_to(ROOT).as_posix()}:{i} | `{m.group(0)}` | "
                            f"{'ok: a URL path template' if in_path else 'FAIL: unfilled'} |")
    n = len(list((ROOT / "docs" / "drafts").glob("*.md")))
    lines += [f"Files: {n}; placeholders found: {sum(1 for r in rows if 'FAIL' in r)}.", ""]
    if rows:
        lines += ["| line | text | result |", "|---|---|---|"] + rows
    lines.append("")
    return bad


def check_random(lines):
    """The random button's list (web/public/data/lookup_random.json): only dataset tokens whose saved first minute (in
    lookup_static) has at least one buyer besides the creator, and every such token."""
    import numpy as np  # noqa: F401
    data = WEB / "public" / "data"
    lines += ["## 8. Random-token button (web/public/data/lookup_random.json)", ""]
    rnd = json.loads((data / "lookup_random.json").read_text(encoding="utf-8"))
    fm = {}
    for p in sorted((data / "lookup_static").glob("*.json")):
        for t, rec in json.loads(p.read_text(encoding="utf-8"))["tokens"].items():
            if "f" in rec:
                fm[t] = rec["f"]["buyers"]
    want = sorted(t for t, b in fm.items() if b >= 1)
    got = rnd["tokens"]
    missing = sorted(set(want) - set(got))
    extra = sorted(set(got) - set(want))
    ok = not missing and not extra and len(got) == len(set(got))
    lines += [f"Tokens with a saved first minute: {len(fm):,}; with at least one buyer besides the creator: {len(want):,}; "
              f"in the list: {len(got):,}; missing from the list: {len(missing)}; in the list without a saved first minute "
              f"with buyers: {len(extra)}. {'ok' if ok else 'FAIL'}", ""]
    return 0 if ok else 1


MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def day_text(iso, short=False):
    y, m, d = (int(x) for x in iso.split("-"))
    return f"{d} {MONTHS[m - 1]}" if short else f"{d} {MONTHS[m - 1]} {y}"


def check_profiles(lines):
    """Item 6. (a) Every core profile page (web/out/core/<id>/) and the cores index show their core's row of
    research/profiles.md exactly (the report's own formats; dates in the site's form). (b) The downloads served from
    web/out/data/downloads/ are byte-identical to the files analysis/n17_profiles.py wrote. (c) The check card's record
    fields in web/public/data/lookup_static/ (core sizes, stale 24-hour volume flag) equal data/derived/token_flags.parquet."""
    import pandas as pd
    lines += ["## 9. Core profiles, downloads and the card's record fields (item 6)", ""]
    bad = 0
    detail = []
    rep = (ROOT / "research" / "profiles.md").read_text(encoding="utf-8").splitlines()
    head = next(i for i, l in enumerate(rep) if l.startswith("| core | tokens | created"))
    cols = [c.strip() for c in rep[head].strip("|").split("|")]
    rows = {}
    for l in rep[head + 2:]:
        if not l.startswith("|"):
            break
        cells = [c.strip() for c in l.strip("|").split("|")]
        rows[int(cells[0])] = dict(zip(cols, cells))
    out = WEB / "out" / "groups"   # the group pages (app/groups); /core/ only redirects there
    figs = ["tokens", "median sellable", "sellable under $100", "stale 24h volume", "borrowed name", "read from chain"]
    launch = ["median first-minute buyers", "median first-minute buy", "buys under $1"]
    index = " ".join(page_text((out / "index.html").read_text(encoding="utf-8")).split()) if (out / "index.html").exists() else ""
    pages = 0
    for core, r in sorted(rows.items()):
        f = out / str(core) / "index.html"
        if not f.exists():
            bad += 1
            detail.append(f"| core {core} | page missing | FAIL |")
            continue
        pages += 1
        text = " ".join(page_text(f.read_text(encoding="utf-8")).split())
        low = text.lower()
        first, last = (x.strip() for x in r["created"].split(" to "))
        want = [r[k] for k in figs] + ([r[k] for k in launch if r[k]] if r["read from chain"] != "0" else [])
        want += [f"on {day_text(first)}" if first == last else f"{day_text(first)} to {day_text(last)}"]
        badge = "confirmed" if r["badge"] == "confirmed" else r["badge"]
        missing = [w for w in want if w not in text]
        if badge.lower() not in low:
            missing.append(badge)
        # the list row (app/groups): name, token count and the badge as its tag, in that order
        row_ok = bool(re.search(rf"Group {core} {re.escape(r['tokens'])} (Pattern )?{re.escape(badge)}", index, re.I))
        if missing or not row_ok:
            bad += 1
            detail.append(f"| core {core} | {'; '.join(missing) or 'index row'} | FAIL |")
    lines += [f"Profile pages: {pages} built for {len(rows)} report rows (research/profiles.md); figures checked per page: "
              f"{', '.join(figs)}, creation dates, the badge, and the three first-minute figures where tokens were read; "
              f"each list row (/groups/) shows the group, its token count and its badge.", ""]
    # (b) downloads
    pairs = [(WEB / "out" / "data" / "downloads" / "groups_per_token.csv", C.DER / "downloads" / "groups_per_token.csv"),
             (WEB / "out" / "data" / "downloads" / "groups_per_token_notes.md", C.DER / "downloads" / "groups_per_token_notes.md"),
             (WEB / "out" / "data" / "downloads" / "wallet_pools.csv", C.DER / "wallet_pools.csv"),
             (WEB / "out" / "data" / "downloads" / "wallet_pools_dictionary.md", C.DER / "wallet_pools_dictionary.md")]
    for served, src in pairs:
        same = served.exists() and src.exists() and filecmp.cmp(served, src, shallow=False)
        lines.append(f"- {served.relative_to(WEB)} identical to {src.relative_to(ROOT)}: {'ok' if same else 'FAIL'}")
        bad += 0 if same else 1
    lines.append("")
    # (c) record fields
    fl = pd.read_parquet(C.DER / "token_flags.parquet", columns=["token_address", "core_id", "core_size", "stale_vol24"])
    stale_of = dict(zip(fl["token_address"], fl["stale_vol24"]))
    sizes = {str(int(c)): int(n) for c, n in fl.dropna(subset=["core_id"]).groupby("core_id")["core_size"].first().items()}
    n_tok = n_stale = mism = 0
    meta_sizes = None
    for p in sorted((WEB / "public" / "data" / "lookup_static").glob("*.json")):
        sh = json.loads(p.read_text(encoding="utf-8"))
        meta_sizes = meta_sizes or sh["meta"].get("core_sizes")
        if sh["meta"].get("core_sizes") != sizes:
            mism += 1
        for t, rec in sh["tokens"].items():
            n_tok += 1
            want = stale_of.get(t)
            got = rec.get("sv")
            if (want is None or pd.isna(want)) != (got is None) or (got is not None and bool(got) != bool(want)):
                mism += 1
            n_stale += got == 1
    report_stale = re.search(r"Stale 24-hour volume flag: ([\d,]+) tokens", "\n".join(rep))
    ok_c = mism == 0 and n_tok == len(fl) and report_stale and int(report_stale.group(1).replace(",", "")) == n_stale
    lines += [f"Card record fields: {n_tok:,} tokens in lookup_static, {n_stale:,} flagged stale (research/profiles.md: "
              f"{report_stale.group(1) if report_stale else 'not found'}); core sizes for {len(sizes)} cores; mismatches "
              f"against token_flags: {mism}. {'ok' if ok_c else 'FAIL'}", ""]
    bad += 0 if ok_c else 1
    if detail:
        lines += ["| core | not found on its page | result |", "|---|---|---|"] + detail + [""]
    return bad


B58_ID = re.compile(r"^[1-9A-HJ-NP-Za-km-z]{32,90}$")
B58_IN = re.compile(r"(?<![1-9A-HJ-NP-Za-km-z])[1-9A-HJ-NP-Za-km-z]{32,90}(?![1-9A-HJ-NP-Za-km-z])")


def check_names(lines):
    """10. No name from the block list is shown anywhere: every string the site ships or renders (the JSON data files and
    downloads under web/out/data, and the visible text of every built page) goes through web/scripts/mask-names.mjs, the
    same matcher build_data.py masks names with (the obscenity English preset plus the LDNOOBW English list). Addresses
    and signatures (base58 runs of 32 or more characters, alone or inside a label) are identifiers, not names, and are
    left out."""
    out = WEB / "out"
    lines += ["## 10. Names on the block list (web/scripts/mask-names.mjs) shown anywhere", "",
              ""]
    if not out.exists():
        lines += ["web/out missing: run `npm run build` first.", ""]
        return 1
    where = {}

    def add(sv, src):
        sv = B58_IN.sub(" ", sv).strip()   # addresses inside a label ("<wallet> on Solscan") are identifiers too
        if sv and len(sv) <= 300 and not B58_ID.match(sv):
            where.setdefault(sv, src)

    def walk_strings(x, src):
        if isinstance(x, str):
            add(x, src)
        elif isinstance(x, dict):
            for k, v in x.items():
                walk_strings(k, src)
                walk_strings(v, src)
        elif isinstance(x, list):
            for v in x:
                walk_strings(v, src)
    for p in (out / "data").rglob("*"):
        rel = p.relative_to(out).as_posix()
        if p.suffix == ".json":
            walk_strings(json.loads(p.read_text(encoding="utf-8")), rel)
        elif p.suffix == ".csv":
            for row in p.read_text(encoding="utf-8").splitlines():
                for cell in row.split(","):
                    add(cell.strip('"'), rel)
    for p in out.rglob("*.html"):
        txt = re.sub(r"<script\b.*?</script>", " ", p.read_text(encoding="utf-8", errors="replace"), flags=re.S | re.I)
        txt = re.sub(r"<style\b.*?</style>", " ", txt, flags=re.S | re.I)
        for part in re.sub(r"<[^>]+>", "\n", txt).split("\n"):
            add(html.unescape(part), p.relative_to(out).as_posix())
    for page, shown in RENDERED_SHOWN:
        for part in shown.splitlines():
            add(part, f"rendered page: {page}")
    # the check must bite: every 40th single-word entry of the vendored list, written as a token name, must be flagged
    # (entries the masker skips on purpose, its SKIP set, are left out: they match ordinary names)
    mjs = (WEB / "scripts" / "mask-names.mjs").read_text(encoding="utf-8")
    skip = set(re.findall(r'"([^"]+)"', re.search(r"const SKIP = new Set\(\[(.*?)\]\)", mjs).group(1)))
    lst = [w.strip() for w in (WEB / "scripts" / "vendor" / "ldnoobw" / "en.txt").read_text(encoding="utf-8").splitlines()]
    canaries = [f"{w.title()} Coin" for w in lst if w.isalpha() and w.lower() not in skip][::40]
    r = subprocess.run(["node", str(WEB / "scripts" / "mask-names.mjs")], input=json.dumps(canaries), capture_output=True,
                       text=True, encoding="utf-8")
    caught = sum(1 for f in json.loads(r.stdout or "[]") if f) if r.returncode == 0 else 0
    lines += [f"Self-test: {caught} of {len(canaries)} block-list words written as token names were flagged "
              f"({'PASS' if canaries and caught == len(canaries) else 'FAIL'}).", ""]
    if not canaries or caught != len(canaries):
        return 1
    strings = sorted(where)
    flagged = []
    for i in range(0, len(strings), 20000):
        chunk = strings[i:i + 20000]
        r = subprocess.run(["node", str(WEB / "scripts" / "mask-names.mjs")], input=json.dumps(chunk), capture_output=True,
                           text=True, encoding="utf-8")
        if r.returncode != 0:
            lines += [f"mask-names.mjs failed (exit {r.returncode}): FAIL", ""]
            return 1
        flagged += [sv for sv, f in zip(chunk, json.loads(r.stdout)) if f]
    lines += [f"Strings checked: {len(strings):,} (data files, downloads, built page text, and everything visible on the "
              f"{len(RENDERED_SHOWN)} pages rendered in section 5, chart text, tooltips and labels included). Names on the "
              f"block list shown: {len(flagged)}.", ""]
    if not RENDERED_SHOWN:
        lines += ["No rendered page text reached this check (section 5 did not run or captured nothing): FAIL.", ""]
        return 1
    if flagged:
        lines += ["| string (first 6 letters) | where | result |", "|---|---|---|"]
        lines += [f"| {sv[:6]}... | {where[sv]} | FAIL |" for sv in flagged]
        lines.append("")
    return len(flagged)


def main():
    lines = ["# Numbers audit", "", "Written by analysis/n8_verify.py (`npm run verify` in web/). Every number the site shows, "
             "where it comes from, and whether it recomputes from data/derived.", ""]
    b1, facts = check_facts(lines)
    b2 = check_data(lines)
    b3 = check_launch(lines)
    b4 = check_pages(lines, facts)
    b5 = check_rendered(lines, facts)
    b6 = check_share_images(lines)
    b7 = check_drafts(lines)
    b8 = check_random(lines)
    b9 = check_profiles(lines)
    b10 = check_names(lines)
    total = b1 + b2 + b3 + b4 + b5 + b6 + b7 + b8 + b9 + b10
    res = (f"facts {b1}, data files {b2}, launch rows {b3}, page numbers {b4}, rendered pages {b5}, share images {b6}, "
           f"drafts {b7}, random list {b8}, profiles {b9}, names {b10} failing")
    lines.insert(4, f"Result: {'PASS' if not total else 'FAIL'}: {res}.")
    lines.insert(5, "")
    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"verify: {res} -> {'PASS' if not total else 'FAIL'} (details in research/numbers-audit.md)")
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main())
