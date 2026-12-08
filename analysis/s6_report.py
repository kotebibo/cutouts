"""Writes research/mapfull.md from data/derived/s1..s5.json and runlog.json (numbers only)."""
import json
import pathlib
import sys

import numpy as np
import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402


def n(x):
    return f"{x:,}" if isinstance(x, (int, np.integer)) else str(x)


def pct(x):
    return f"{100 * x:.2f}%"


def main():
    s1, s2, s3, s4, s5 = (C.load_json(f"s{i}.json") for i in range(1, 6))
    rl = C.load_json("runlog.json")
    led = C.load_json("token_info_calls.json")
    N = s1["tokens"]
    L = []
    w = L.append

    # extra counts for the Problems section (computed here, no API)
    lk = np.load(C.DER / "links.npz")
    com = np.load(C.DER / "communities.npz")
    core = com["core_id"]
    i, j = lk["i"], lk["j"]
    in1 = (core[i] == 1) & (core[j] == 1)
    cross = (core[i] != core[j])
    tdf = pd.read_parquet(C.DER / "tokens_base.parquet", columns=["created", "vol24_usd", "reserve_usd", "name"])
    tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["stable_core_id", "hub_group", "linked"])

    w("# Full token map: analysis")
    w("")
    w(f"Data: data/raw/ (the full pull: {n(N)} Solana tokens, top traders and top holders). Scripts: analysis/. "
      f"Outputs: data/derived/. Steps ran on 2026-12-03 (UTC); times per step are in the runtime table under Problems.")
    w(f"API calls in this analysis: token info only, {n(led['calls'])} HTTP calls (cap 1,500). No other calls.")
    w("Memory rule: no dense token x token or token x wallet matrix was built; sparse matrices and index arrays only. "
      "Peak memory per step is in the runtime table under Problems.")
    w("")

    # STEP 1
    w("## Step 1: wallets at scale")
    w("")
    w("Wallets per token = top traders U top holders. Label rule as before (research/maptest): a wallet is dropped if any "
      "of its label values matches `lp|pool|amm|liquidity|vault|authority|program|contract|router|exchange|cex` (whole word).")
    w("")
    w("| | count |")
    w("|---|---|")
    w(f"| Tokens | {n(N)} |")
    w(f"| top_traders responses: HTTP 200 / 404 | {n(s1['token_status']['traders'].get('200', 0))} / {n(s1['token_status']['traders'].get('404', 0))} |")
    w(f"| top_holders responses: HTTP 200 | {n(s1['token_status']['holders'].get('200', 0))} |")
    w(f"| Tokens with at least one wallet (before / after the label drop) | {n(s1['tokens_with_any_wallet_before_drop'])} / {n(s1['tokens_with_any_kept_wallet'])} |")
    w(f"| Token-wallet pairs (before / after the label drop) | {n(s1['incidences_token_wallet'])} / {n(s1['incidences_kept'])} |")
    w(f"| Distinct addresses before the drop | {n(s1['distinct_addresses_before_drop'])} |")
    for lab, c in s1["label_values_dropped"]:
        w(f"| Dropped by label `{lab.split('=', 1)[1]}` ({lab.split('=')[0]}) | {n(c)} |")
    w(f"| **Distinct wallets kept** | **{n(s1['distinct_wallets_kept'])}** |")
    w(f"| Kept wallets that are a pool address in the saved pool records | {n(s1['kept_wallets_that_are_api_pool_addresses'])} |")
    w("")
    w("Kept wallets by number of tokens they are on:")
    w("")
    w("| on exactly 1 | 2+ | 5+ | 20+ | 100+ | 500+ | max | median | mean |")
    w("|---|---|---|---|---|---|---|---|---|")
    k = s1["kept_on_tokens"]
    w(f"| {n(k['1'])} | {n(k['2+'])} | {n(k['5+'])} | {n(k['20+'])} | {n(k['100+'])} | {n(k['500+'])} | {n(s1['kept_k_max'])} | {s1['kept_k_median']} | {s1['kept_k_mean']} |")
    w("")
    w("The 30 most frequent kept wallets:")
    w("")
    w("| # | wallet | tokens | as trader | as holder | labels |")
    w("|---|---|---|---|---|---|")
    for r, x in enumerate(s1["top30"], 1):
        labs = "; ".join(l.split("=", 1)[1] for l in x["labels"]) or ""
        w(f"| {r} | `{x['wallet']}` | {n(x['tokens'])} | {n(x['as_trader'])} | {n(x['as_holder'])} | {labs} |")
    w("")
    w(f"Hubs (kept wallet on more than 1% of tokens, i.e. more than 500): **{n(s1['hubs'])}**; tokens per hub min {n(s1['hub_k_min'])}, "
      f"median {s1['hub_k_median']}, max {n(s1['hub_k_max'])}; hub token-wallet pairs {n(s1['hub_incidences'])}.")
    w("")
    w("| Tokens with at least one hub | count | share of 50,000 |")
    w("|---|---|---|")
    w(f"| among traders or holders | {n(s1['tokens_with_hub'])} | {pct(s1['share_tokens_with_hub'])} |")
    w(f"| among traders | {n(s1['tokens_with_hub_among_traders'])} | {pct(s1['tokens_with_hub_among_traders'] / N)} |")
    w(f"| among holders | {n(s1['tokens_with_hub_among_holders'])} | {pct(s1['tokens_with_hub_among_holders'] / N)} |")
    w("")

    # STEP 2
    w("## Step 2: links and communities")
    w("")
    w(f"Wallets used for links: kept, non-hub (on 500 tokens or fewer), on 2+ tokens: {n(s2['wallets_used_for_links'])}. "
      f"Weight 1/ln(1+k) ranges {s2['weight_min']} to {s2['weight_max']}. Links need 3+ shared wallets; computed exactly in "
      f"{s2['row_blocks']} sparse row blocks.")
    w("")
    w("| | count |")
    w("|---|---|")
    w(f"| **Links (non-hub wallets, 3+ shared)** | **{n(s2['links'])}** |")
    w(f"| Tokens with at least one link | {n(s2['tokens_with_link'])} |")
    w(f"| Tokens with no link | {n(s2['tokens_without_link'])} |")
    sw, st = s2["shared_wallets"], s2["strength"]
    w(f"| Shared wallets per link: min / median / p99 / max | {sw['min']} / {sw['median']} / {sw['p99']} / {sw['max']} |")
    w(f"| Link strength: min / median / p99 / max | {st['min']} / {st['median']} / {st['p99']} / {st['max']} |")
    e, v = s2["hubs_included_links_by_sampling"], s2["same_estimator_on_nonhub_graph"]
    w(f"| Links with hubs included (3+ shared, all kept wallets): **estimated by sampling** | **{n(e['estimate'])}** (95% CI {n(e['ci95_low'])} to {n(e['ci95_high'])}) |")
    w("")
    w(f"Sampling method: {n(e['sampled_tokens'])} random tokens (seed 7); for each, the exact number of other tokens sharing 3+ kept wallets "
      f"(hubs included) from one sparse row product; total = 50,000 / 2 x mean (mean {e['mean_partners']}, sd {e['sd_partners']}); CI with "
      f"finite-population correction. The hub-included links were never stored. Check of the method on the non-hub graph, same sample: "
      f"estimate {n(v['estimate'])} (95% CI {n(v['ci95_low'])} to {n(v['ci95_high'])}) against the exact {n(s2['nonhub_exact_for_comparison'])}.")
    w("")
    w(f"Louvain: {s2['louvain_engine']}, weights = link strength, 10 runs (Python `random` seeded 0-9 before each run; "
      f"re-running seed 0 gave an identical partition: {s2['louvain_seed_reproducible']}). Unlinked tokens are singleton communities.")
    w("")
    w("| seed | modularity | communities (all) | with 2+ tokens | with 5+ tokens | share of all tokens in 5+ communities | 3 largest |")
    w("|---|---|---|---|---|---|---|")
    for r in s2["runs"]:
        mark = " (best)" if r["seed"] == s2["best_run_seed"] else ""
        w(f"| {r['seed']}{mark} | {r['modularity_full']:.5f} | {n(r['communities_total'])} | {n(r['communities_2plus'])} | {n(r['communities_5plus'])} | {pct(r['share_tokens_in_5plus'])} | {', '.join(n(x) for x in r['largest_30'][:3])} |")
    w("")
    best = next(r for r in s2["runs"] if r["seed"] == s2["best_run_seed"])
    w(f"Modularity mean {s2['modularity_mean']}, min {s2['modularity_min']}, max {s2['modularity_max']}. Best run (highest modularity): seed {s2['best_run_seed']}.")
    w("")
    w(f"Best run, 30 largest community sizes: {', '.join(n(x) for x in best['largest_30'])}.")
    w("")
    sb = s2["stable"]
    w("Stable cores: two tokens are stably together if they share a community in 8+ of the 10 runs; groups are the connected "
      "components of those pairs. Computed exactly: tokens grouped by their labels on each of the 45 eight-run subsets, groups joined.")
    w("")
    w("| | count |")
    w("|---|---|")
    w(f"| Stable groups with 2+ tokens | {n(sb['groups_2plus'])} |")
    w(f"| of which 2-4 tokens | {n(sb['groups_2_to_4'])} |")
    w(f"| **Stable cores with 5+ tokens** | **{n(sb['cores_5plus'])}** |")
    w(f"| Tokens in stable cores of 5+ | {n(sb['tokens_in_cores_5plus'])} ({pct(sb['share_all_tokens_in_cores_5plus'])} of all tokens) |")
    w(f"| Tokens in a 5+ community in the best run | {n(sb['best_run_tokens_in_5plus_community'])} |")
    w(f"| of those, in a stable core of 5+ | {n(sb['of_those_in_core_5plus'])} (**{pct(sb['share_in_core_5plus'])}**) |")
    w(f"| of those, in a stable group of 2+ | {n(sb['of_those_in_stable_group_2plus'])} ({pct(sb['share_in_stable_group_2plus'])}) |")
    w("")
    w(f"Sizes of the {sb['cores_5plus']} stable cores (core 1 = largest): {', '.join(n(x) for x in sb['core_sizes'])}.")
    w("")

    # STEP 3
    w("## Step 3: crowds")
    w("")
    w(f"Hub-hub graph: {n(s3['hubs'])} hubs, edge weight = number of tokens two hubs share; {n(s3['hub_hub_edges'])} of "
      f"{n(s3['hub_hub_possible_pairs'])} hub pairs share at least one token (density {s3['hub_hub_density']}); shared tokens per "
      f"connected pair: median {s3['shared_tokens_per_hub_pair']['median']}, max {n(s3['shared_tokens_per_hub_pair']['max'])}. "
      f"Louvain (igraph community_multilevel), 10 runs, seeds 0-9; best run = seed {s3['best_run_seed']}.")
    w("")
    w("| seed | modularity | hub groups | sizes |")
    w("|---|---|---|---|")
    for r in s3["louvain_runs"]:
        w(f"| {r['seed']} | {r['modularity_full']:.5f} | {r['groups']} | {', '.join(map(str, r['sizes']))} |")
    w("")
    w(f"**Hub groups: {s3['hub_groups']}.** Token assignment: the group with the most hubs on the token; ties go to the larger group "
      f"({n(s3['assignment_ties_broken_to_larger_group'])} tokens had a tie).")
    w("")
    w("| hub group | hubs | tokens per hub: median / max | tokens touched (1+ hub of the group) | tokens assigned |")
    w("|---|---|---|---|---|")
    for g in s3["groups"]:
        w(f"| {g['group']} | {g['hubs']} | {g['hub_k_median']} / {n(g['hub_k_max'])} | {n(g['tokens_touched'])} | {n(g['tokens_assigned'])} |")
    w(f"| none (no hub on the token) | | | | {n(s3['tokens_none'])} |")
    w("")
    w(f"Hubs per token (tokens with 1+ hub): median {s3['hubs_per_token']['median_among_tokens_with_hub']}, max {s3['hubs_per_token']['max']}. "
      f"Per-token hub lists: data/derived/crowds.npz (token x hub, sparse); hub list with groups: data/derived/hubs.parquet.")
    w("")

    # STEP 4
    ti = s4["token_info"]
    w("## Step 4: the 30 largest stable cores")
    w("")
    w(f"Token info (developer address): {n(ti['planned_this_run'])} new lookups planned (up to {ti['per_core_level_L']}+1 uncached tokens per core, "
      f"random, seed 42), statuses {ti['statuses_this_run']}, {n(ti['calls_ledger_total'])} HTTP calls in total (cap 1,500). Cached responses "
      f"from the first test were reused. Developer counts cover only tokens with token info (column 'info').")
    w("")
    w("| core | tokens | info | distinct dev addresses | dev addresses on 2+ tokens | max tokens one dev | no dev address | earliest creation | latest creation | DEX mix | names repeated (distinct / tokens) | zero 24h volume |")
    w("|---|---|---|---|---|---|---|---|---|---|---|---|")
    for p in s4["profiles"]:
        d = p["dev"]
        dex = ", ".join(f"{a} {n(b)}" for a, b in p["dex_mix"][:4]) + (f", +{len(p['dex_mix']) - 4} more" if len(p["dex_mix"]) > 4 else "")
        dn = p["duplicate_names"]
        z = p["zero_vol24"]
        w(f"| {p['core']} | {n(p['tokens'])} | {n(d['tokens_with_token_info'])} | {n(d['distinct_developer_addresses'])} | "
          f"{n(d['developer_addresses_on_2plus_tokens'])} | {n(d['max_tokens_one_developer'])} | {n(d['without_developer_address'])} | "
          f"{p['created_earliest']} | {p['created_latest']} | {dex} | {n(dn['distinct_names_repeated'])} / {n(dn['tokens_with_repeated_name'])} | "
          f"{n(z['tokens_zero'])} ({pct(z['share_zero'])}) |")
    w("")
    w("Most repeated names per core (name, tokens):")
    w("")
    for p in s4["profiles"]:
        ex = p["duplicate_names"]["examples"]
        w(f"- core {p['core']}: " + ("; ".join(f"{a} ({b})" for a, b in ex) if ex else "none repeated"))
    w("")
    w("Ten highest-weight wallets per core (kept non-hub wallets on 2+ core tokens; ranked by weight x tokens inside):")
    w("")
    for p in s4["profiles"]:
        w(f"**Core {p['core']}** ({n(p['tokens'])} tokens)")
        w("")
        w("| wallet | weight | tokens inside | tokens outside |")
        w("|---|---|---|---|")
        for x in p["top_wallets"]:
            w(f"| `{x['wallet']}` | {x['weight']} | {n(x['tokens_inside'])} | {n(x['tokens_outside'])} |")
        w("")

    # STEP 5
    w("## Step 5: layout and pictures")
    w("")
    w(f"Layout: {s5['layout']}, on the {n(s5['tokens_laid_out'])} tokens with at least one link. "
      + (f"The layout used {n(s5['layout_edges_used'])} of the {n(s5['links_total'])} links: each link kept if it is among the "
         f"{s5['layout_thinned_to_topk']} strongest of either endpoint. " if s5["layout_thinned_to_topk"] else "")
      + f"Unlinked tokens: **{n(s5['unlinked_in_band'])}**, placed in a separate band under the layout, ordered by creation time.")
    w("")
    w("- data/derived/tokens.parquet: token_address, name, x, y, linked, stable_core_id (null = none), stable_group_size, "
      "best_run_community_id (1 = largest), best_run_community_size, hub_group (null = none), creation_time (UTC), dex, vol24_usd, reserve_usd. "
      f"{n(len(tok))} rows.")
    w(f"- research/map_by_core.png and research/map_by_crowd.png: {s5['png']['width_px']} px wide, dark background. "
      "Colours: the 8 largest cores (or hub groups) each get one colour in fixed order, all other cores share one neutral colour, tokens in "
      "no core (or with no hub) are grey; on the core map the 30 largest cores carry their number.")
    w("")

    # PROBLEMS
    w("## Problems")
    w("")
    w("Assumptions:")
    w("")
    w("1. Wallet set per token = top traders U top holders; a wallet that is both counts once per token.")
    w("2. Label drop = the same regex as the first test, on every label value (traders: name, label, type; holders: label). "
      "Only `LP` and `Pool Authority` matched. Wallets matching a saved pool address were not dropped (there were none).")
    w("3. Hub = kept wallet on more than 500 tokens (1% of 50,000); the smallest hub is on 503 tokens.")
    w("4. Link weights use k = tokens the wallet is on among all 50,000 (traders or holders).")
    w("5. Hub-included link count is a sampling estimate, not an exact count.")
    q4 = [round(r["modularity_full"], 4) for r in s2["runs"]]
    tied = [r["seed"] for r in s2["runs"] if round(r["modularity_full"], 4) == max(q4)]
    w(f"6. Best Louvain run = highest modularity at full precision (at 4 decimals seeds {', '.join(map(str, tied))} tie at {max(q4)}).")
    w("7. 'Stable core' = connected component of stably-together pairs with 5+ tokens; tokens in smaller groups have no core id. "
      "The share question is answered for cores of 5+ and, separately, for groups of 2+.")
    w("8. Hub-hub weights are raw shared-token counts (not normalised).")
    w("9. Core wallet ranking uses kept non-hub wallets only (the wallets that form links); hubs are excluded there.")
    w("10. Token names: tokens/multi for 49,918 tokens; the 82 reused first-test tokens missing from the new listing use the first-test sample's name. "
      "Duplicate names compare names lower-cased with non-alphanumerics removed.")
    w("11. 24h volume and reserve come from each token's saved pool record (the earliest listed pool), fetched 2026-12-02.")
    w("12. Developer addresses cover only the tokens with token info in each core (column 'info'), not the whole core.")
    w("13. The maps colour 8 cores / hub groups individually; cores 9+ share one colour (more distinct colours are not separable by eye).")
    w("")
    w("Things that looked wrong or unusual (counts only):")
    w("")
    sizes = s2["stable"]["core_sizes"]
    w(f"- Core 1 holds {n(sizes[0])} tokens ({pct(sizes[0] / N)} of all tokens); the next largest holds {n(sizes[1])}. "
      f"Links with both ends in core 1: {n(int(in1.sum()))} of {n(len(i))} ({pct(in1.sum() / len(i))}). Links between different cores "
      f"or a core and a non-core token: {n(int(cross.sum()))}.")
    w(f"- With hubs included the link count is about {e['estimate'] / s2['links']:.0f} times the non-hub count "
      f"({n(e['estimate'])} vs {n(s2['links'])}).")
    nodev = [p["core"] for p in s4["profiles"] if p["dev"]["tokens_with_token_info"] and not p["dev"]["with_developer_address"]]
    if nodev:
        w("- Cores where none of the tokens with token info has a developer address: " + ", ".join(
          f"core {c} (0 of {next(p['dev']['tokens_with_token_info'] for p in s4['profiles'] if p['core'] == c)})" for c in nodev) + ".")
    w(f"- {n(s1['tokens'] - s1['tokens_with_any_wallet_before_drop'])} token has no wallet at all; 3,198 tokens have an empty top_holders list "
      "(reported in research/mappull.md).")
    qs = [r["modularity_full"] for r in s2["runs"]]
    w(f"- Louvain modularity range across the 10 runs: {min(qs):.5f} to {max(qs):.5f} (difference {max(qs) - min(qs):.5f}); "
      f"largest community per run: {min(r['largest_30'][0] for r in s2['runs']):,} to {max(r['largest_30'][0] for r in s2['runs']):,} tokens.")
    import collections as _c
    hs = _c.Counter("/".join(map(str, r["sizes"])) for r in s3["louvain_runs"])
    w("- Hub-group sizes across the 10 hub-hub Louvain runs: " + "; ".join(f"{k} in {v} runs" for k, v in hs.most_common()) + "; "
      f"{n(s3['assignment_ties_broken_to_larger_group'])} tokens are tied between hub groups.")
    w("- Traders and holders were fetched between 2026-12-02 01:02 and 2026-12-03 19:13 UTC; tokens fetched later reflect a later moment.")
    w("- The best-run choice first used 4-decimal modularity (seed 0); corrected to full precision (seed 8) and step 2 re-run. "
      "Stable cores do not depend on the best run.")
    if s5.get("rerendered"):
        w("- The two PNGs were redrawn once from tokens.parquet (analysis/s5_render.py) to fix a legend that ran off the image and a "
          "grey too dark to see; the layout was not recomputed.")
    w("")
    w("Runtime and peak memory per step (peak = peak working set of the step's main process; the 6 parser worker processes of step 1 are not included):")
    w("")
    w("| step | seconds | peak memory MB | finished |")
    w("|---|---|---|---|")
    for st_name in ("s1_wallets", "s2_links", "s3_crowds", "s4_profile", "s5_layout"):
        r = rl.get(st_name)
        if r:
            w(f"| {st_name} | {r['seconds']} | {r['peak_mb']} | {r['finished_at']} |")
    w("")
    w(f"Step 2 detail (seconds): {s2['seconds']}. Step 4 token-info calls took {ti['api_seconds']} s. Step 5 detail (seconds): {s5['seconds']}. "
      "Steps 4 and 5 ran at the same time.")
    C.REPORT.write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"wrote {C.REPORT} ({len(L)} lines)")


if __name__ == "__main__":
    main()
