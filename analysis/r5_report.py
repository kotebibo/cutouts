"""Writes research/maprefine.md (numbers only) from data/derived/r1a, r1a_options, r1b, r1c, r2, r3, r4, sens
JSON files, cores.parquet, subcores.parquet and runlog.json."""
import collections
import json
import pathlib
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

OUT = C.ROOT / "research" / "maprefine.md"


def n(x):
    return f"{x:,}" if isinstance(x, int) and not isinstance(x, bool) else str(x)


def pct(x):
    return "" if x is None or x != x else f"{100 * x:.1f}%"


def money(x):
    if x is None or x != x:
        return ""
    return f"{x:,.0f}" if abs(x) >= 100 else (f"{x:.2f}" if abs(x) >= 0.01 else f"{x:.2g}")


def main():
    r1a, opt, r1b, r1c, r2, r3, r4 = (C.load_json(f) for f in ("r1a.json", "r1a_options.json", "r1b.json", "r1c.json", "r2.json", "r3.json", "r4.json"))
    sens = C.load_json("sens.json")
    rl = C.load_json("runlog.json")
    led = C.load_json("token_info_calls_refine.json")
    cores = pd.read_parquet(C.DER / "cores.parquet")
    subs = pd.read_parquet(C.DER / "subcores.parquet")
    tokcols = list(pd.read_parquet(C.DER / "tokens.parquet").columns)
    L = []
    w = L.append

    w("# Token map: refinements")
    w("")
    w("Inputs: data/derived/ from the full analysis (research/mapfull.md). Scripts: analysis/r1a_spread.py, r1a_options.py, r1b_rule.py, "
      "r1c_rebuild.py, r2_split_core.py, r3_core_outcomes.py, r4_layout_render.py, r6_sensitivity.py, r5_report.py. "
      f"API calls: token info only, {n(led['calls'])} HTTP calls (cap 6,000). Numbers only.")
    w("")

    # ---------------- 1
    w("## 1. Hubs by spread")
    w("")
    w("Spread of every kept wallet on 20+ tokens over the previous best-run communities (communities.npz, seed 8; "
      "the 6,323 unlinked tokens are one-token communities):")
    w("")
    w("| | value |")
    w("|---|---|")
    w(f"| Kept wallets on 20+ tokens | {n(r1a['wallets_on_20plus'])} |")
    w(f"| Share of tokens in top community: p10 / median / p90 | {r1a['top_share']['p10']:.3f} / {r1a['top_share']['median']:.3f} / {r1a['top_share']['p90']:.3f} |")
    w(f"| Communities touched: median / p90 / max | {r1a['n_comm']['median']} / {r1a['n_comm']['p90']} / {n(r1a['n_comm']['max'])} |")
    w(f"| Top share under 50% | {n(r1a['wallets_top_share_lt_0_5'])} |")
    w(f"| 10+ communities touched | {n(r1a['wallets_n_comm_ge_10'])} |")
    w("")
    w(f"First rule as asked (top share < 50% AND 10+ communities, any k >= 20): {n(r1a['new_hubs'])} hubs "
      f"({n(r1a['new_hubs_if_only_2plus_communities_counted'])} if only communities of 2+ tokens are counted); "
      f"{n(r1a['both_old_and_new'])} also hubs under the old 500-token rule, {n(r1a['old_only'])} old-rule only, {n(r1a['new_only'])} new only. "
      f"Its sampled link estimate was {n(r1a['estimated_links_new_rule']['estimate'])} (95% CI {n(r1a['estimated_links_new_rule']['ci95_low'])} to "
      f"{n(r1a['estimated_links_new_rule']['ci95_high'])}), above the 25 million limit, so it was not built. Variants estimated at that point:")
    w("")
    w("| variant | hubs | estimated links | 95% CI |")
    w("|---|---|---|---|")
    for o in opt:
        w(f"| {o['variant']} | {n(o['hubs'])} | {n(o['estimate'])} | {n(o['ci95_low'])} to {n(o['ci95_high'])} |")
    w("")
    w("**Rule used (chosen by the user).** A kept wallet is a hub if (1) k > 500, unless 50%+ of its tokens sit in one community holding "
      "under 2,500 tokens (5% of 50,000), or (2) 20 <= k <= 500, its top community holds under 50% of its tokens and it touches 10+ communities. "
      "Communities: previous best run (seed 8).")
    w("")
    w("| | count |")
    w("|---|---|")
    w(f"| Kept wallets with k > 500 | {n(r1b['kept_wallets_k_gt_500'])} |")
    w(f"| Part 1 hubs | {n(r1b['part1_hubs'])} |")
    w(f"| Part 1 exception (not hubs, 'rescued') | {n(r1b['part1_rescued'])} |")
    w(f"| Kept wallets with 20 <= k <= 500 | {n(r1b['part2_candidates_k_20_500'])} |")
    w(f"| Part 2 hubs | {n(r1b['part2_hubs'])} |")
    w(f"| Overlap of parts 1 and 2 | {n(r1b['overlap_part1_part2'])} (impossible: the k ranges do not overlap) |")
    w(f"| **Hubs (v2)** | **{n(r1b['hubs_v2'])}** (old rule: {n(r1b['hubs_v1'])}) |")
    w(f"| Hubs under both rules / old only / new only | {n(r1b['v1_and_v2'])} / {n(r1b['v1_only'])} / {n(r1b['v2_only'])} |")
    w(f"| Hub tokens per wallet: min / median / max | {n(r1b['hub_v2_k']['min'])} / {r1b['hub_v2_k']['median']} / {n(r1b['hub_v2_k']['max'])} |")
    w(f"| Tokens with at least one v2 hub | {n(r1b['tokens_with_hub_v2'])} |")
    w(f"| Largest wallet still forming links (tokens) | {n(r1b['largest_link_forming_k'][0])} |")
    w("")
    w("Part 1 exception, by community (community id = previous best-run id, 1 = largest; also in tokens.parquet as best_run_community_id_v1):")
    w("")
    w("| community | community size | rescued wallets | rescued wallets' k | their share in that community | previous stable core of most of its tokens |")
    w("|---|---|---|---|---|---|")
    for r in r1b["rescued_by_community"]:
        w(f"| {r['community_id_v1']} | {n(r['community_size'])} | {r['rescued_wallets']} | {', '.join(n(x) for x in r['rescued_k'])} | "
          f"{', '.join(f'{x:.3f}' for x in r['rescued_top_share'])} | {r['old_stable_core_of_most_tokens']} |")
    w("")
    e = r1c["estimated_links"]
    w("**Rebuild with the v2 hubs** (links: kept non-hub wallets on 2+ tokens, weight 1/ln(1+k), 3+ shared; Louvain x10; stable cores as before).")
    w("")
    w("| | v1 (old rule) | v2 |")
    w("|---|---|---|")
    w(f"| Links | {n(r1c['links_v1'])} | **{n(r1c['links'])}** (estimated beforehand {n(e['estimate'])}, 95% CI {n(e['ci95_low'])} to {n(e['ci95_high'])}) |")
    w(f"| Tokens with no link | 6,323 | {n(r1c['tokens_without_link'])} |")
    cmp = r1c["comparison"]
    w(f"| Stable cores (5+) | {n(cmp['cores_5plus_v1'])} | **{n(cmp['cores_5plus_v2'])}** |")
    w(f"| Tokens in cores | {n(cmp['tokens_in_cores_v1'])} ({pct(cmp['share_in_cores_v1'])}) | {n(cmp['tokens_in_cores_v2'])} ({pct(cmp['share_in_cores_v2'])}) |")
    w(f"| Best run seed | 8 | {r1c['best_run_seed']} |")
    w("")
    w(f"30 largest cores, v1: {', '.join(n(x) for x in cmp['largest_30_v1'])}.")
    w("")
    w(f"30 largest cores, v2: {', '.join(n(x) for x in cmp['largest_30_v2'])}.")
    w("")
    w(f"Agreement v1 vs v2: adjusted Rand index of core membership {cmp['ari_core_assignment_v1_v2_tokens_in_a_core_either']} "
      f"(tokens in a core under either rule); of the best-run partitions {cmp['ari_best_run_v1_v2']}. "
      f"Pairwise ARI over the 10 v2 runs: mean {r1c['pairwise_ari_10_runs']['mean']}, min {r1c['pairwise_ari_10_runs']['min']}.")
    w("")
    w("| seed | modularity | communities with 5+ | share of tokens in 5+ | 3 largest |")
    w("|---|---|---|---|---|")
    for r in r1c["runs"]:
        mark = " (best)" if r["seed"] == r1c["best_run_seed"] else ""
        w(f"| {r['seed']}{mark} | {r['modularity_full']:.5f} | {r['communities_5plus']} | {pct(r['share_tokens_in_5plus'])} | {', '.join(n(x) for x in r['largest_30'][:3])} |")
    w("")
    st = r1c["stable"]
    w(f"Stable groups of 2+: {n(st['groups_2plus'])} (2-4 tokens: {n(st['groups_2_to_4'])}). Tokens in a 5+ community in the v2 best run: "
      f"{n(st['best_run_tokens_in_5plus_community'])}; of those in a stable core: {n(st['of_those_in_core_5plus'])} ({pct(st['share_in_core_5plus'])}).")
    w("")
    w("v2 cores 1-30 against v1 cores:")
    w("")
    w("| v2 core | tokens | main v1 core | tokens from it | tokens in no v1 core | v1 cores contributing |")
    w("|---|---|---|---|---|---|")
    for r in cmp["v2_top30_vs_v1"]:
        w(f"| {r['core_v2']} | {n(r['tokens'])} | {r['main_v1_core']} | {n(r['tokens_from_main_v1_core'])} | {n(r['tokens_in_no_v1_core'])} | {r['v1_cores_contributing']} |")
    w("")
    hg = r1c["hub_groups"]
    w(f"Hub groups v2 (Louvain on the {n(hg['hubs'])}-hub shared-token graph, density {hg['density']}, best seed {hg['best_run_seed']}):")
    w("")
    w("| hub group | hubs | part 1 / part 2 | tokens per hub median / max | tokens touched | tokens assigned |")
    w("|---|---|---|---|---|---|")
    for g in hg["groups"]:
        w(f"| {g['group']} | {g['hubs']} | {g['hubs_part1']} / {g['hubs_part2']} | {g['hub_k_median']} / {n(g['hub_k_max'])} | {n(g['tokens_touched'])} | {n(g['tokens_assigned'])} |")
    w(f"| none | | | | | {n(hg['tokens_none'])} |")
    w("")
    w(f"Hub-group sizes per seed: " + "; ".join(f"seed {r['seed']}: {'/'.join(map(str, r['sizes']))}" for r in hg["runs"]) +
      f". Ties broken to the larger group: {n(hg['ties_broken_to_larger_group'])} tokens.")
    w("")

    # ---------------- 2
    w("## 2. Split of the largest core")
    w("")
    w(f"Core 1 (v2): {n(r2['core_tokens'])} tokens, {n(r2['links_inside_core'])} links inside it, {r2['core_tokens_without_link_inside_core']} tokens with no link inside it. "
      "Louvain (igraph community_multilevel) on that subgraph, 10 seeds per resolution.")
    w("")
    w("| resolution | sub-groups (best run) | 2+ / 5+ / 20+ | 5+ groups per seed | mean ARI (min) | mean NMI (min) | stable sub-groups 5+ (8 of 10 seeds) | best-run tokens in 5+ groups / of those in a stable sub-group |")
    w("|---|---|---|---|---|---|---|---|")
    for r in r2["resolutions"]:
        b = r["best_run"]
        mark = " (chosen)" if r["resolution"] == r2["chosen_resolution"] else ""
        w(f"| {r['resolution']}{mark} | {b['groups']} | {b['groups_2plus']} / {b['groups_5plus']} / {b['groups_20plus']} | {', '.join(map(str, r['groups_5plus_per_run']))} | "
          f"{r['ari_mean']} ({r['ari_min']}) | {r['nmi_mean']} ({r['nmi_min']}) | {r['stable_subgroups_5plus']} | {n(r['best_run_tokens_in_5plus'])} / {n(r['of_those_in_stable_subgroup_5plus'])} |")
    w("")
    for r in r2["resolutions"]:
        w(f"- resolution {r['resolution']}, best run (seed {r['best_run_seed']}), 30 largest sizes: {', '.join(n(x) for x in r['best_run']['largest_30'])}")
    w("")
    w(f"Chosen: resolution {r2['chosen_resolution']} ({r2['rule']}). sub_core_id = the highest-modularity run at that resolution, numbered by size: "
      f"{r2['sub_cores']} sub-cores ({r2['sub_cores_5plus']} with 5+ tokens, {r2['sub_cores_20plus']} with 20+).")
    w("")

    # ---------------- 3
    ti = r3["token_info"]
    w("## 3. Outcomes and creators per core")
    w("")
    w(f"Token info: {n(ti['planned_this_run'])} lookups planned, statuses {ti['statuses_this_run']}, {n(ti['calls_ledger_total'])} HTTP calls in total "
      f"(cap 6,000). Order: {ti['order']}. Target cores (20-599 tokens): {ti['target_cores']}; fully covered: {ti['fully_covered_cores']}.")
    if ti["target_cores_not_fully_covered"]:
        w("Target cores not fully covered: " + ", ".join(f"core {x['core']} ({n(x['tokens'])} tokens, coverage {pct(x['coverage'])})" for x in ti["target_cores_not_fully_covered"]) + ".")
    w("Cores of 600+ tokens and the sub-cores use cached token info only (column 'info cov.').")
    w("")
    w("Columns: zero vol = share with zero 24h volume; reserve = median reserve (USD); age = median age in days at 2026-12-02 00:19 UTC; "
      "names = share of tokens whose name repeats inside the core; info cov. = share with token info; devs = distinct developer addresses among those; "
      "top-3 devs = share of covered tokens launched by the 3 developers with most tokens; top-20 in = top-20 wallets' tokens inside the core / all their tokens.")
    w("")
    w("| core | tokens | zero vol | reserve | age | DEX mix | names | info cov. | devs | top-3 devs | top-20 in |")
    w("|---|---|---|---|---|---|---|---|---|---|---|")
    big = cores[cores["tokens"] >= 20]
    for _, r in big.iterrows():
        w(f"| {r['core_id']} | {n(int(r['tokens']))} | {pct(r['share_zero_vol24'])} | {money(r['median_reserve_usd'])} | {r['median_age_days']:.1f} | {r['dex_mix']} | "
          f"{pct(r['share_name_repeated'])} | {pct(r['token_info_coverage'])} | {n(int(r['distinct_dev_addresses']))} | {pct(r['top3_dev_share'])} | {pct(r['top20_wallet_inside_share'])} |")
    w("")
    w(f"Labels ({int((cores['label'] != '').sum())} cores with 20+ tokens; built only from the numbers above):")
    w("")
    for _, r in big.iterrows():
        w(f"- core {r['core_id']} ({n(int(r['tokens']))}): {r['label']}")
    w("")
    sb = subs[subs["tokens"] >= 20]
    w(f"Sub-cores of core 1 with 20+ tokens ({len(sb)}):")
    w("")
    w("| sub-core | tokens | zero vol | reserve | age | DEX mix | names | info cov. | devs | top-3 devs | top-20 in |")
    w("|---|---|---|---|---|---|---|---|---|---|---|")
    for _, r in sb.iterrows():
        w(f"| {r['sub_core_id']} | {n(int(r['tokens']))} | {pct(r['share_zero_vol24'])} | {money(r['median_reserve_usd'])} | {r['median_age_days']:.1f} | {r['dex_mix']} | "
          f"{pct(r['share_name_repeated'])} | {pct(r['token_info_coverage'])} | {n(int(r['distinct_dev_addresses']))} | {pct(r['top3_dev_share'])} | {pct(r['top20_wallet_inside_share'])} |")
    w("")
    w("Sub-core labels:")
    w("")
    for _, r in sb.iterrows():
        w(f"- sub-core {r['sub_core_id']} ({n(int(r['tokens']))}): {r['label']}")
    w("")

    # ---------------- 4
    w("## 4. Layout and pictures")
    w("")
    w(f"New layout from the v2 links: {r4['layout']}; {n(r4['tokens_laid_out'])} tokens with a link; layout used {n(r4['layout_edges_used'])} of "
      f"{n(r4['links_total'])} links (each kept if among the {r4['layout_thinned_to_topk']} strongest of either endpoint); {n(r4['unlinked_in_band'])} unlinked tokens in the band.")
    w("")
    w("- research/map_by_core.png: v2 stable cores (8 largest coloured, 9+ one neutral, none grey, 30 largest numbered)")
    w("- research/map_by_crowd.png: v2 hub groups")
    w("- research/map_by_subcore.png: the area of core 1, coloured by sub-core (8 largest coloured, rest one neutral, tokens outside core 1 grey, 30 largest numbered)")
    w("")

    # ---------------- Sensitivity
    if sens:
        w("## Sensitivity")
        w("")
        w(f"Reading of the cutoff C: {sens['reading']}. C = 500 is the main result above.")
        w("")
        w("| C | part 1 hubs | part 1 exception | part 2 hubs | hubs | estimated links | links | stable cores 5+ | tokens in cores |")
        w("|---|---|---|---|---|---|---|---|---|")
        for c in ("250", "500", "1000"):
            p = sens["per_cutoff"].get(c)
            s = sens["summary"].get(c)
            if not p:
                continue
            est = p.get("estimate") or {}
            w(f"| {c} | {n(p['part1_hubs'])} | {n(p['part1_rescued'])} | {n(p['part2_hubs'])} | {n(p['hubs'])} | {n(est.get('estimate', ''))} | "
              f"{n(p['links']) if 'links' in p else p.get('skipped', '')} | {n(s['cores_5plus']) if s else ''} | "
              f"{n(s['tokens_in_cores']) + ' (' + pct(s['share_in_cores']) + ')' if s else ''} |")
        w("")
        for c in ("250", "500", "1000"):
            s = sens["summary"].get(c)
            if s:
                w(f"- C = {c}, 30 largest cores: {', '.join(n(x) for x in s['largest_30'])}")
        w("")
        w("Same core-mates: adjusted Rand index of core membership on the tokens that are in a 5+ core under both cutoffs.")
        w("")
        w("| cutoffs | tokens in a core under both | ARI |")
        w("|---|---|---|")
        for p in sens["pairs"]:
            if p.get("skipped"):
                w(f"| {p['a']} vs {p['b']} | skipped | |")
            else:
                w(f"| {p['a']} vs {p['b']} | {n(p['tokens_in_core_both'])} | {p['ari_on_those']} |")
        w("")
        w("Still together: for each of the 30 largest cores at C = 500, the largest number of its tokens in one single core at the other cutoff, "
          "divided by its size; that core's id and size.")
        w("")
        w("| core at 500 | tokens | at 250: share | core (size) | at 1,000: share | core (size) |")
        w("|---|---|---|---|---|---|")
        for r in sens["still_together_top30_at_500"]:
            a = r.get("c250", {})
            b = r.get("c1000", {})
            w(f"| {r['core_500']} | {n(r['tokens'])} | {pct(a.get('share'))} | {a.get('core')} ({n(a.get('core_size', 0))}) | "
              f"{pct(b.get('share'))} | {b.get('core')} ({n(b.get('core_size', 0))}) |")
        w("")
        w("Definitions: a core **disappears** at the other cutoff if under half of its tokens are in any 5+ core there; cores **merge** if two or more "
          "cores from the same cutoff each have their largest overlap in the same core at the other cutoff.")
        w("")
        for ch in sens["changes"]:
            dis = ch["disappears"]
            mer = ch["merges"]
            w(f"**From C = {ch['from']} to C = {ch['to']}:** {len(dis)} cores disappear, {len(mer)} merge targets "
              f"({sum(len(m['cores']) for m in mer)} cores involved).")
            w("")
            if dis:
                w("- disappear: " + "; ".join(f"core {d['core']} ({n(d['tokens'])} tokens, {pct(d['share_in_any_core_at_other'])} in any core)" for d in dis))
            for m in mer:
                w(f"- merge into core {m['into_core']} ({n(m['into_size'])} tokens): " + ", ".join(f"core {c['core']} ({n(c['tokens'])})" for c in m["cores"]))
            w("")
        w("Per-cutoff core ids: data/derived/sensitivity_cores.parquet (token_address, stable_core_id_c250, stable_core_id_c500, stable_core_id_c1000). "
          "tokens.parquet stays on C = 500.")
        w("")

    # ---------------- data contract
    w("## Files")
    w("")
    w("- data/derived/tokens.parquet columns: " + ", ".join(tokcols))
    w("- data/derived/cores.parquet columns: " + ", ".join(cores.columns))
    w("- data/derived/subcores.parquet columns: " + ", ".join(subs.columns))
    w("- Other outputs: wallets_spread.parquet, hubs_v2.npy, hubs_v2.parquet, links_v2.npz, communities_v2.npz, crowds_v2.npz, subcores_v2.npz, "
      "sens_c250.npz, sens_c1000.npz, sensitivity_cores.parquet, r1a/r1a_options/r1b/r1c/r2/r3/r4/sens .json, token_info_calls_refine.json")
    w("")

    # ---------------- Problems
    w("## Problems")
    w("")
    w("Assumptions:")
    w("")
    w("1. Communities from the previous run (v1 best run, seed 8) were used to define hubs, so the rule is applied once, not repeated until it settles.")
    w("2. Unlinked tokens count as one-token communities when counting communities touched.")
    w("3. Part 1 exception: the wallet's top community (ties: lowest community id) holds 50%+ of its tokens and has fewer than 2,500 tokens.")
    w("4. Links, weights, Louvain, best run and stable cores use the same methods as research/mapfull.md; core ids are renumbered by size (v1 and v2 ids are not the same cores; see the v2-vs-v1 table).")
    w("5. Sub-core resolution picked by highest mean pairwise ARI over 10 seeds; sub_core_id comes from one run (highest modularity at that resolution), not a consensus.")
    w("6. Age = days from first-pool creation to T0 = 2026-12-02 00:19:41 UTC. Zero 24h volume and reserve come from the saved pool record (fetched 2026-12-02).")
    w("7. 'Names reused' = tokens whose lower-cased alphanumeric name occurs 2+ times in the same core.")
    w("8. Top-3 developer share is over the tokens with token info; for cores of 600+ tokens and for sub-cores only cached token info exists (coverage column).")
    w("9. Top-20 wallets: kept non-hub (v2) wallets on 2+ core tokens ranked by weight x tokens inside.")
    w("10. Labels: top DEX and its share, share still trading (24h volume > 0), share of names reused, median age, developers (full lookups only) and top-20 inside share.")
    w("11. x/y in tokens.parquet were recomputed from the v2 links (new DrL layout); positions are not comparable with the v1 pictures.")
    w("")
    w("Runtime and peak memory (peak working set of the step's main process):")
    w("")
    w("| step | seconds | peak MB | finished (UTC) |")
    w("|---|---|---|---|")
    for s in ("r1a_spread", "r1a_options", "r1b_rule", "r1c_rebuild", "r2_split_core", "r3_core_outcomes", "r4_layout_render", "r6_sensitivity"):
        if s in rl:
            w(f"| {s} | {rl[s]['seconds']} | {rl[s]['peak_mb']} | {rl[s]['finished_at']} |")
    w("")
    w(f"r1c detail (s): {r1c['seconds']}; r3 token-info calls took {ti['api_seconds']} s; r4 detail (s): {r4['seconds']}"
      + (f"; sensitivity total {sens['seconds']} s" if sens else "") + ".")
    tmp = OUT.with_suffix(".md.tmp")
    tmp.write_text("\n".join(L) + "\n", encoding="utf-8")
    tmp.replace(OUT)
    print(f"wrote {OUT} ({len(L)} lines)")


if __name__ == "__main__":
    main()
