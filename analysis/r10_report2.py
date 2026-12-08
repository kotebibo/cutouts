"""Writes research/maprefine2.md (numbers only) from data/derived/r7.json, r8.json, r9.json, the three parquet files
and runlog.json."""
import pathlib
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

OUT = C.ROOT / "research" / "maprefine2.md"


def n(x):
    return f"{x:,}" if isinstance(x, int) and not isinstance(x, bool) else str(x)


def pct(x):
    return "" if x is None or x != x else f"{100 * x:.1f}%"


def money(x):
    if x is None or x != x:
        return ""
    return f"{x:,.0f}" if abs(x) >= 100 else (f"{x:.2f}" if abs(x) >= 0.01 else f"{x:.2g}")


def main():
    r7, r8, r9 = (C.load_json(f) for f in ("r7.json", "r8.json", "r9.json"))
    rl = C.load_json("runlog.json")
    tok = pd.read_parquet(C.DER / "tokens.parquet")
    cores = pd.read_parquet(C.DER / "cores.parquet")
    subs = pd.read_parquet(C.DER / "subcores.parquet")
    L = []
    w = L.append
    w("# Token map: refinements, part 2")
    w("")
    w("Inputs: data/derived/ after research/maprefine.md (cutoff 500). Scripts: analysis/r7_lookups.py, r8_stable_subcores.py, "
      f"r9_confidence.py, r10_report2.py. API calls: token info only, {n(r7['calls_ledger_total'])} HTTP calls (cap 8,000, ledger "
      "data/derived/token_info_calls_refine2.json). Numbers only.")
    w("")

    # 1
    w("## 1. Developer lookups for cores 9-28")
    w("")
    w(f"Lookups: {n(r7['planned'])} planned (every uncached token of the 20 cores, {r7['order']}), statuses {r7['statuses']}, "
      f"{n(r7['calls_ledger_total'])} HTTP calls including retries, {r7['api_seconds']} s. Cores skipped for budget: {r7['skipped_cores'] or 'none'}."
      + (f" The {r7['retry']['tokens']} token with no response was fetched again in a second pass (analysis/r7b_retry.py): {r7['retry']['statuses']}." if r7.get('retry') else ""))
    w("")
    w("| core | tokens | uncached before | coverage before -> after | distinct devs before -> after | share with dev address before -> after | top-3 dev share before -> after | full lookup before -> after |")
    w("|---|---|---|---|---|---|---|---|")
    for r in r7["cores"]:
        b, a = r["before"], r["after"]
        w(f"| {r['core']} | {n(r['tokens'])} | {n(r['uncached_before'])} | {pct(b['token_info_coverage'])} -> {pct(a['token_info_coverage'])} | "
          f"{b['distinct_dev_addresses']} -> {a['distinct_dev_addresses']} | {pct(b['share_with_dev_address'])} -> {pct(a['share_with_dev_address'])} | "
          f"{pct(b['top3_dev_share'])} -> {pct(a['top3_dev_share'])} | {b['dev_lookup_full']} -> {a['dev_lookup_full']} |")
    w("")
    w("Labels before -> after:")
    w("")
    for r in r7["cores"]:
        w(f"- core {r['core']}: {r['before']['label']}  ->  **{r['after']['label']}**")
    w("")

    # 2
    w("## 2. Stable sub-cores of core 1 (resolution 8.0)")
    w("")
    w(f"The 10 runs at resolution 8.0 had not been saved (r2 kept only the chosen run), so they were re-run with the same graph and seeds "
      f"(0-9); the best run (seed {r8['best_run_seed']}) matches the saved sub_core_id exactly (adjusted Rand index {r8['best_run_matches_saved_sub_core_id_ari']}). "
      "Two tokens are stably together if they share a sub-core in 8+ of the 10 runs; stable sub-cores are the connected components of those pairs "
      "(exact, 45 eight-run subsets).")
    w("")
    w("On the 20,063 tokens of core 1 (before core 2 was merged in):")
    w("")
    w("| | count |")
    w("|---|---|")
    w(f"| Stable sub-cores with 20+ tokens | **{n(r8['stable_subcores_20plus'])}** |")
    w(f"| Stable sub-cores with 5+ tokens | **{n(r8['stable_subcores_5plus'])}** |")
    w(f"| Stable groups with 2+ tokens / tokens alone | {n(r8['stable_groups_2plus'])} / {n(r8['stable_singletons'])} |")
    w(f"| Core 1 tokens in a stable sub-core of 20+ | {n(r8['tokens_in_20plus'])} ({pct(r8['share_in_20plus'])}) |")
    w(f"| Core 1 tokens in a stable sub-core of 5+ | {n(r8['tokens_in_5plus'])} ({pct(r8['share_in_5plus'])}) |")
    w(f"| Core 1 tokens in none (sub_core_id null) | {n(r8['tokens_in_none'])} |")
    w("")
    w(f"Sizes of the {r8['stable_subcores_5plus']} stable sub-cores of 5+: {', '.join(n(x) for x in r8['sizes'])}.")
    w("")
    sc = r9["subcores"]
    fid = sc["former_core_2_sub_core_id"]
    w(f"After the merge (item 3): {n(sc['count'])} sub-cores in core 1 = {n(r8['stable_subcores_5plus'])} stable sub-cores + the former core 2 "
      f"(1,707 tokens, sub_core_id {', '.join(map(str, fid))}), numbered by size; {n(sc['with_20plus'])} have 20+ tokens and carry a label "
      f"({n(sc['labelled'])} labels). Core 1 tokens with a sub_core_id: {n(sc['tokens_core1_in_a_sub_core'])} of {n(sc['tokens_core1'])}. "
      "sub_core_id_v1 in tokens.parquet keeps the previous best-run sub-core id (null for the former core 2 tokens).")
    w("")
    w("| sub-core | tokens | zero vol | reserve | age (d) | DEX mix | names reused | info cov. | label |")
    w("|---|---|---|---|---|---|---|---|---|")
    for _, r in subs[subs["tokens"] >= 20].iterrows():
        w(f"| {r['sub_core_id']}{' (former core 2)' if pd.notna(r['former_core_id']) else ''} | {n(int(r['tokens']))} | {pct(r['share_zero_vol24'])} | "
          f"{money(r['median_reserve_usd'])} | {r['median_age_days']:.1f} | {r['dex_mix']} | {pct(r['share_name_repeated'])} | {pct(r['token_info_coverage'])} | {r['label']} |")
    w("")

    # 3
    w("## 3. Confidence per core")
    w("")
    w("Still together at C = 250 / 1,000 = the largest number of the core's tokens in one single 5+ core at that cutoff, divided by the core's size "
      "(data/derived/sensitivity_cores.parquet). high: both 95%+; medium: the lower of the two 80% to under 95%; low: otherwise.")
    w("")
    cc = r9["confidence_counts"]
    c20 = r9["confidence_counts_cores_20plus"]
    w(f"All {len(cores)} cores: high {cc.get('high', 0)}, medium {cc.get('medium', 0)}, low {cc.get('low', 0)}. "
      f"Cores with 20+ tokens: high {c20.get('high', 0)}, medium {c20.get('medium', 0)}, low {c20.get('low', 0)}.")
    if r9["check_vs_sens_json_top30_mismatches"]:
        w(f"Mismatch with the sensitivity table in maprefine.md for cores: {r9['check_vs_sens_json_top30_mismatches']}.")
    else:
        w("Check: for the unchanged cores among the 30 largest, the shares equal the 'still together' table in maprefine.md.")
    w("")
    w("**Core 2 merged into core 1.** Its 1,707 tokens now have stable_core_id = 1 and one sub-core of their own; core ids were not renumbered; "
      "core 2's row was removed from cores.parquet. merged_into is null in every remaining row (the only merged core, 2, has no row); core 1's "
      "absorbed_core_ids = '2' and the sub-core's former_core_id = 2 record the merge. Core 1's statistics, label, centre and confidence were "
      "recomputed on the merged set of 21,770 tokens with the same functions as before (r3_core_outcomes.stats / label; still-together on the merged set).")
    w("")
    b = r9["merge"]["core1_before"]
    a = r9["merge"]["core1_after"]
    w("| core 1 | before (20,063 tokens) | after (merged) |")
    w("|---|---|---|")
    for k_, lab in (("tokens", "tokens"), ("share_zero_vol24", "zero 24h volume"), ("share_traded_24h", "still trading"),
                    ("median_reserve_usd", "median reserve (USD)"), ("median_age_days", "median age (days)"), ("top_dex", "top DEX"),
                    ("top_dex_share", "top DEX share"), ("share_name_repeated", "names reused"), ("token_info_coverage", "token-info coverage"),
                    ("distinct_dev_addresses", "distinct devs (covered tokens)"), ("top3_dev_share", "top-3 dev share"),
                    ("top20_wallet_inside_share", "top-20 wallets inside"), ("label", "label")):
        fb, fa = b.get(k_), a.get(k_)
        if k_.startswith("share") or k_.endswith("share") or k_ == "token_info_coverage":
            fb, fa = pct(fb), pct(fa)
        elif k_ == "median_reserve_usd":
            fb, fa = money(fb), money(fa)
        w(f"| {lab} | {fb} | {fa} |")
    w(f"| confidence (shares at 250 / 1,000) | | {a['confidence']} ({pct(a['confidence_share_c250'])} / {pct(a['confidence_share_c1000'])}) |")
    w("")
    w("Every core:")
    w("")
    w("| core | tokens | at 250: share | core (size) | at 1,000: share | core (size) | confidence |")
    w("|---|---|---|---|---|---|---|")
    for r in r9["confidence_table"]:
        w(f"| {r['core']} | {n(r['tokens'])} | {pct(r['share_c250'])} | {r['core_c250']} ({n(r['core_c250_size'])}) | {pct(r['share_c1000'])} | "
          f"{r['core_c1000']} ({n(r['core_c1000_size'])}) | {r['confidence']} |")
    w("")
    w("Sub-core confidence: not computed and not in subcores.parquet. Sub-cores were built only at cutoff 500, so there is nothing at 250 or "
      "1,000 to compare them with; their stability over seeds is what defines them (8 of 10 runs).")
    w("")

    # pictures / files
    w("## Pictures and files")
    w("")
    w("- research/map_by_subcore.png: area of core 1, coloured by the new sub_core_id (8 largest coloured, 9+ one neutral, core 1 tokens in no stable sub-core lighter grey, tokens outside core 1 dark grey, 30 largest numbered).")
    w("- research/map_by_core.png and research/map_by_crowd.png re-rendered from the updated tokens.parquet (core 2 now drawn as core 1); layout unchanged.")
    w(f"- data/derived/tokens.parquet ({len(tok):,} rows): " + ", ".join(tok.columns))
    w(f"- data/derived/cores.parquet ({len(cores)} rows): " + ", ".join(cores.columns))
    w(f"- data/derived/subcores.parquet ({len(subs)} rows): " + ", ".join(subs.columns))
    w("- also: data/derived/stable_subcores.npz (10 runs at resolution 8 and the stable ids), r7.json, r8.json, r9.json, token_info_calls_refine2.json")
    w("")

    # problems
    w("## Problems")
    w("")
    w("1. The 10 runs at resolution 8 were re-run (not saved before); reproduction checked on the best run (ARI 1.0).")
    w("2. 'merged_into ... null except where noted' with core 2's row removed: no remaining row is merged, so merged_into is null everywhere; "
      "the merge is recorded in absorbed_core_ids (core 1) and former_core_id (subcores.parquet).")
    w("3. Core 1's developer columns after the merge use cached token info only (no new lookups for core 1).")
    w("4. Confidence uses the cutoff-250 and cutoff-1,000 cores as built in maprefine.md (communities defining hubs = previous best run, seed 8).")
    w("5. sub_core_id now refers to stable sub-cores; 2,014 core-1 tokens are in no stable sub-core of 5+ and have a null sub_core_id.")
    w("")
    w("Runtime and peak memory (peak working set of the step's main process):")
    w("")
    w("| step | seconds | peak MB | finished (UTC) |")
    w("|---|---|---|---|")
    for s in ("r7_lookups", "r8_stable_subcores", "r9_confidence"):
        if s in rl:
            w(f"| {s} | {rl[s]['seconds']} | {rl[s]['peak_mb']} | {rl[s]['finished_at']} |")
    tmp = OUT.with_suffix(".md.tmp")
    tmp.write_text("\n".join(L) + "\n", encoding="utf-8")
    tmp.replace(OUT)
    print(f"wrote {OUT} ({len(L)} lines)")


if __name__ == "__main__":
    main()
