"""Task 3, control: matched vs unmatched within bands of listed wallets per test token (no API calls).

Run after p3_compare.py. Reads data/derived/oot/test_tokens.parquet (measures already computed from the raw candles with
the 25 Nov rule). Band = kept non-hub wallets of the test token (NON_PERSON filter, not a training hub, traders and holders),
the same count the matching used: 3-9, 10-29, 30-49, 50+. Tokens with 0-2 such wallets cannot match and are left out.
Within each band: matched n, unmatched n, both groups' values over all ages in the band (95% ranges from 2,000 resamples of
tokens within band x group), and the age-adjusted difference = age-bin differences inside the band weighted by the number of
test tokens in each band x bin cell (95% range from 2,000 resamples within band x bin x group cells). A band with under 30
unmatched tokens is reported as counts only and left out of the overall line. Overall line = band-and-age-adjusted difference:
all band x bin cells with both groups present, weighted by test tokens per cell.
Bootstrap seed 42 with stratum keys [42, 3, band (0-3), bin (0-4, 9 = all ages in the band), group (0 matched, 1 unmatched)].
Adds the key 'wallet_count_bands' to proof3.json and inserts the subsection '### Matched vs unmatched within wallet-count bands'
plus one Decisions bullet into mapproof_s3.md; nothing else in either file is changed. Rerunning replaces its own insertions.
"""
import json
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import p3_common as P  # noqa: E402
import p3_compare as PC  # noqa: E402  (MEASURES, BIN_LABELS, boot, point, rng95, formatting: pure functions)

BANDS = [("3-9", 3, 9), ("10-29", 10, 29), ("30-49", 30, 49), ("50+", 50, None)]
MIN_UNMATCHED = 30
FAM = 3
HEAD = "### Matched vs unmatched within wallet-count bands"
DEC_PREFIX = "- Wallet-count bands:"
DECISION = (f"{DEC_PREFIX} edges 3-9, 10-29, 30-49 and 50+ kept non-hub wallets per test token (the count used for matching); "
            "0-2 left out because such tokens cannot match. Within a band, both groups' values pool all ages in the band, and the "
            "age-adjusted difference weights each age bin by the test tokens in that band x bin cell. The overall line weights every "
            "band x bin cell with both groups present by its test-token count. A band with under 30 unmatched tokens would be shown "
            "as counts only and left out of the overall line (none was). Bootstrap keys [42, 3, band, bin, group].")


def band_of(n):
    for lab, lo, hi in BANDS:
        if n >= lo and (hi is None or n <= hi):
            return lab
    return None


def main():
    with P.Step("p3_bands"):
        t = pd.read_parquet(P.OUT / "test_tokens.parquet")
        t["band"] = [band_of(int(n)) for n in t["kept_nonhub_wallets"]]
        low = t[t["band"].isna()]
        assert (low["matched"] == "unmatched").all() and (low["kept_nonhub_wallets"] <= 2).all()
        t = t[t["band"].notna()]
        res = {"bands": [], "left_out_0_to_2_wallets": int(len(low)), "rule_min_unmatched": MIN_UNMATCHED,
               "seeds": {"bootstrap": P.BOOT_SEED, "resamples": P.BOOT_N, "stratum_keys": "[42, 3, band 0-3, bin 0-4 or 9, group 0/1]"}}
        all_cells = []                                   # (weight, rep_a, rep_b, point diff) per cell, for the overall line
        for bi, (lab, _, _) in enumerate(BANDS):
            s = t[t["band"] == lab]
            A, B = s[s["matched"] == "matched"], s[s["matched"] == "unmatched"]
            row = {"band": lab, "n_matched": int(len(A)), "n_unmatched": int(len(B)), "cells": []}
            for ai, alab in enumerate(PC.BIN_LABELS):
                c = s[s["age_bin"] == alab]
                row["cells"].append({"bin": alab, "test_tokens": int(len(c)), "matched": int((c["matched"] == "matched").sum()),
                                     "unmatched": int((c["matched"] == "unmatched").sum())})
            if len(B) < MIN_UNMATCHED:
                row["counts_only"] = True
                res["bands"].append(row)
                continue
            ra, rb = PC.boot(A, (FAM, bi, 9, 0)), PC.boot(B, (FAM, bi, 9, 1))
            cells = []
            for ai, alab in enumerate(PC.BIN_LABELS):
                c = s[s["age_bin"] == alab]
                ca, cb = c[c["matched"] == "matched"], c[c["matched"] == "unmatched"]
                if len(ca) and len(cb):
                    cells.append((len(c), PC.boot(ca, (FAM, bi, ai, 0)), PC.boot(cb, (FAM, bi, ai, 1)),
                                  {m: PC.point(ca[m], k) - PC.point(cb[m], k) for m, k, _ in PC.MEASURES}, alab, lab, int(len(cb))))
            row["cells_used"] = [x[4] for x in cells]
            wsum = sum(x[0] for x in cells)
            for m, kind, _ in PC.MEASURES:
                pa, pb = PC.point(A[m], kind), PC.point(B[m], kind)
                row[m] = {"matched": pa, "matched_95": PC.rng95(ra[m]), "unmatched": pb, "unmatched_95": PC.rng95(rb[m]),
                          "age_adjusted_diff": float(sum(x[0] * x[3][m] for x in cells) / wsum),
                          "age_adjusted_diff_95": PC.rng95(sum(x[0] * (x[1][m] - x[2][m]) for x in cells) / wsum)}
            all_cells += cells
            res["bands"].append(row)
        wsum = sum(x[0] for x in all_cells)
        res["overall_band_and_age_adjusted"] = {"cells": len(all_cells), "tokens": int(wsum)}
        for m, _, _ in PC.MEASURES:
            res["overall_band_and_age_adjusted"][m] = {
                "diff": float(sum(x[0] * x[3][m] for x in all_cells) / wsum),
                "diff_95": PC.rng95(sum(x[0] * (x[1][m] - x[2][m]) for x in all_cells) / wsum)}
        # point difference per cell and its share of the overall line (weight / all weights x cell difference)
        res["cell_contributions"] = {m: [{"band": x[5], "bin": x[4], "test_tokens": int(x[0]), "unmatched": x[6],
                                          "diff": float(x[3][m]), "contribution": float(x[0] * x[3][m] / wsum)} for x in all_cells]
                                     for m, _, _ in PC.MEASURES}

        proof = P.load_json("proof3.json")
        proof["wallet_count_bands"] = res
        P.save_json("proof3.json", proof)
    write_md(res, (P.load_json("runlog.json") or {}).get("p3_bands"))
    print(json.dumps(res["overall_band_and_age_adjusted"], indent=1))


def write_md(res, rt):
    f_val, f_diff, f_rng = PC.f_val, PC.f_diff, PC.f_rng
    small = [f"{r['band']} x {c['bin']}: {c['unmatched']}" for r in res["bands"] for c in r["cells"] if c["unmatched"] < 10]
    L = [HEAD, "",
         "Band = kept non-hub wallets listed for the test token (the count used for matching). Same five measures, 25 Nov rule and "
         "2,000 resamples as above. Values pool all ages in the band; the difference is age-adjusted inside the band (age bins "
         "weighted by test tokens in each band x bin cell). "
         f"Left out: {res['left_out_0_to_2_wallets']:,} test tokens with 0-2 such wallets (all unmatched; they cannot match).", "",
         "| band (wallets) | matched n | unmatched n | test tokens per age bin 7-10 / 10-15 / 15-20 / 20-25 / 25-30 (matched + unmatched) |",
         "|---|---|---|---|"]
    for r in res["bands"]:
        L.append(f"| {r['band']} | {r['n_matched']:,} | {r['n_unmatched']:,} | "
                 + " / ".join(f"{c['matched']:,} + {c['unmatched']:,}" for c in r["cells"]) + " |")
    L += ["", f"Band x bin cells with under 10 unmatched tokens (kept in the age adjustment; unmatched count shown): {'; '.join(small) if small else 'none'}.", ""]
    for m, _, title in PC.MEASURES:
        L += [f"{title}:", "",
              "| band (wallets) | matched n | unmatched n | matched (95% range) | unmatched (95% range) | age-adjusted difference (95% range) |",
              "|---|---|---|---|---|---|"]
        for r in res["bands"]:
            if r.get("counts_only"):
                L.append(f"| {r['band']} | {r['n_matched']:,} | {r['n_unmatched']:,} | counts only (under {res['rule_min_unmatched']} unmatched) | | |")
                continue
            x = r[m]
            L.append(f"| {r['band']} | {r['n_matched']:,} | {r['n_unmatched']:,} | {f_val(x['matched'], m)} ({f_rng(x['matched_95'], m)}) | "
                     f"{f_val(x['unmatched'], m)} ({f_rng(x['unmatched_95'], m)}) | "
                     f"{f_diff(x['age_adjusted_diff'], m)} ({f_rng(x['age_adjusted_diff_95'], m, True)}) |")
        o = res["overall_band_and_age_adjusted"][m]
        L += [f"| all bands (band-and-age-adjusted) | | | | | {f_diff(o['diff'], m)} ({f_rng(o['diff_95'], m, True)}) |", ""]
    ov = res["overall_band_and_age_adjusted"]
    L += ["Overall, band-and-age-adjusted (matched - unmatched; "
          f"{ov['cells']} band x bin cells, {ov['tokens']:,} test tokens, each cell weighted by its test-token count):", "",
          "| measure | difference (95% range) |", "|---|---|"]
    for m, _, title in PC.MEASURES:
        L.append(f"| {title} | {f_diff(ov[m]['diff'], m)} ({f_rng(ov[m]['diff_95'], m, True)}) |")
    L += ["", "Cells behind the overall line (cell difference x cell weight / all weights; the two largest contributions shown):", "",
          "| measure | cells with matched above / below / equal to unmatched | two largest contributions (cell, unmatched n: contribution) |",
          "|---|---|---|"]
    for m, _, title in PC.MEASURES:
        cc = res["cell_contributions"][m]
        up, dn = sum(c["diff"] > 0 for c in cc), sum(c["diff"] < 0 for c in cc)
        top = sorted(cc, key=lambda c: -abs(c["contribution"]))[:2]
        L.append(f"| {title} | {up} / {dn} / {len(cc) - up - dn} | "
                 + "; ".join(f"{c['band']} x {c['bin']}, {c['unmatched']}: {f_diff(c['contribution'], m)}" for c in top) + " |")
    L.append("")
    if rt:
        L += [f"Script: analysis/p3_bands.py; {rt['seconds']} s, peak {rt['peak_mb']:,} MB.", ""]

    p = P.OUT / "mapproof_s3.md"
    lines = p.read_text(encoding="utf-8").split("\n")
    if HEAD in lines:                                   # rerun: drop the previous insertion
        a, b = lines.index(HEAD), lines.index("### Decisions (task 3)")
        lines = lines[:a] + lines[b:]
    lines = [x for x in lines if not x.startswith(DEC_PREFIX)]
    d = lines.index("### Decisions (task 3)")
    lines = lines[:d] + L + lines[d:]
    pr = lines.index("### Problems (task 3)")
    end = pr - 1 if lines[pr - 1] == "" else pr        # last Decisions bullet sits just before the blank line
    lines = lines[:end] + [DECISION] + lines[end:]
    tmp = p.with_suffix(".md.tmp")
    tmp.write_text("\n".join(lines), encoding="utf-8")
    tmp.replace(p)


if __name__ == "__main__":
    main()
