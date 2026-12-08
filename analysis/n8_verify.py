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
Writes research/numbers-audit.md: every number with its source file and line and the check result.
"""
import filecmp
import json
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
    p = WEB / "lib" / "rules.ts"
    if not p.exists():
        return set()
    return set(re.findall(r"\d[\d,.]*", p.read_text(encoding="utf-8")))


NUM = re.compile(r"(?<![\w.])[-+]?\$?\d[\d,]*(?:\.\d+)?%?")


def page_text(html):
    html = re.sub(r"<script\b.*?</script>", " ", html, flags=re.S | re.I)
    html = re.sub(r"<style\b.*?</style>", " ", html, flags=re.S | re.I)
    html = re.sub(r"<[^>]+>", " ", html)
    return re.sub(r"&[a-z#0-9]+;", " ", html)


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
    lines += ["| page | number | source | result |", "|---|---|---|---|"]
    for p in sorted(out.rglob("*.html")):
        txt = page_text(p.read_text(encoding="utf-8", errors="replace"))
        for num in sorted(set(NUM.findall(txt))):
            core = num.strip("+-$%").replace(",", "")
            src = None
            for k, v in facts.items():
                if num in v["text"] or num.strip("+-") in v["text"]:
                    src = f"fact {k} ({v['source']})"
                    break
            if not src and (num.strip("$%+-") in rules or core in {r.replace(',', '') for r in rules}):
                src = "rule constant (web/lib/rules.ts)"
            if not src and re.fullmatch(r"(19|20)\d\d", core):
                src = "year"
            if not src and re.fullmatch(r"\d{1,2}", core) and re.search(rf"\b{core} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)", txt):
                src = "day of a date"
            ok = src is not None
            bad += not ok
            lines.append(f"| {p.relative_to(WEB).as_posix()} | {num} | {src or 'not a fact or rule constant'} | {'ok' if ok else 'FAIL'} |")
    lines.append("")
    return bad


def main():
    lines = ["# Numbers audit", "", "Written by analysis/n8_verify.py (`npm run verify` in web/). Every number the site shows, "
             "where it comes from, and whether it recomputes from data/derived.", ""]
    b1, facts = check_facts(lines)
    b2 = check_data(lines)
    b3 = check_launch(lines)
    b4 = check_pages(lines, facts)
    total = b1 + b2 + b3 + b4
    lines.insert(4, f"Result: {'PASS' if not total else 'FAIL'}: facts {b1}, data files {b2}, launch rows {b3}, page numbers {b4} failing.")
    lines.insert(5, "")
    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"verify: facts {b1}, data files {b2}, launch rows {b3}, page numbers {b4} failing -> {'PASS' if not total else 'FAIL'}"
          f" (details in research/numbers-audit.md)")
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main())
