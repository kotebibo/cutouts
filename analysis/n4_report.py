"""Writes research/launchmap.md (numbers only): launch findings per core (n2_launch_cores.py) and families
(n3_families.py). No API or RPC calls."""
import json
import pathlib
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
from q5_report import n, pc, usd, f, table  # noqa: E402

OUT = C.ROOT / "research" / "launchmap.md"


def main():
    lc = pd.read_parquet(C.DER / "launch_cores.parquet")
    cores = pd.read_parquet(C.DER / "cores.parquet", columns=["core_id", "tokens"])
    lc = lc.merge(cores, on="core_id", how="left")
    n2 = json.loads((C.DER / "n2.json").read_text(encoding="utf-8"))
    n3 = json.loads((C.DER / "n3.json").read_text(encoding="utf-8"))
    led = json.loads((C.DER / "rpc_calls.json").read_text(encoding="utf-8"))
    fam = pd.read_parquet(C.DER / "families.parquet")
    L = []
    w = L.append
    w("# Launch findings per core and families")
    w("")
    w("Scripts: analysis/n1_fetch.py (chain read), launch_parse.py (first-minute rules, as research/mapproof.md task 1), "
      "n2_launch_cores.py, n3_families.py, n4_report.py. Outputs: data/derived/launch_cores.parquet, launch_buyers.parquet, "
      "launch_hist.json, families.parquet, family_pairs.parquet, n2.json, n3.json.")
    w("")
    w(f"Solana RPC ledger (data/derived/rpc_calls.json): {n(led['calls'])} calls; HTTP 429 responses {n(led['rate_limited'])}.")
    w("")
    w("## Launch findings")
    w("")
    w(f"Cores with tokens read from the chain: {n(n2['cores_read'])}. Tokens read: {n(n2['tokens_read'])}. Candidates skipped "
      f"for more than 2,000 transactions: {n(n2['skipped_over_2000'])}.")
    w("")
    b = n2["badges"]
    w(f"Badge rule: \"launch pattern confirmed\" when at least {pc(n2['rule']['share_buyers_recurring_min'], 0)} of a core's "
      f"first-minute buyers appear on 2 or more of its read tokens and the median first-minute buy is under "
      f"${n2['rule']['median_buy_usd_below']:.0f}. Confirmed: {n(b.get('confirmed', 0))}; not confirmed: "
      f"{n(b.get('not confirmed', 0))}; not checked: {n(b.get('not checked', 0))}.")
    w("")
    w(f"Confirmed cores: {', '.join(str(c) for c in n2['confirmed_cores']) or 'none'}. Their first-minute buys pooled: "
      f"{n(n2['confirmed_pooled_buys'])}, median {usd(n2['confirmed_pooled_median_buy_usd'])}.")
    w("")
    rd = lc[lc["tokens_read"] > 0].sort_values(["tokens", "core_id"], ascending=[False, True])
    L += table(["core", "tokens", "read from chain", "skipped (over 2,000 txs)", "median first-minute buyers", "median first-minute buy",
                "share of buys under $1", "sub-cent buys", "first-minute buyers", "seen on 2+ read tokens", "share", "linking wallets", "pool wallets", "pool wallets seen at launch", "launches the pool was seen on", "badge"],
               [[n(r.core_id), n(r.tokens), n(r.tokens_read), n(r.skipped_over_2000), f(r.median_first_minute_buyers),
                 usd(r.median_buy_usd), pc(r.share_buys_under_1usd), pc(r.share_sub_cent_buys), n(r.first_minute_buyers), n(r.buyers_recurring),
                 pc(r.share_buyers_recurring), n(r.linking_wallets), n(r.pool_wallets) if r.pool_wallets == r.pool_wallets else "", n(r.pool_wallets_seen_at_launch) if r.pool_wallets == r.pool_wallets else "", n(r.pool_launches_seen) if r.pool_wallets == r.pool_wallets else "", r.launch_badge] for r in rd.itertuples()])
    w("")
    w(f"Cores not checked (no token read): {n((lc['tokens_read'] == 0).sum())}.")
    w("")
    w("## Families")
    w("")
    w(f"Pairs: {n(n3['name_pairs'])} shared-name pairs above their shuffled 99th percentile; {n(n3['buyer_pairs'])} pairs whose "
      f"first-minute buyer pools overlap by {pc(n3['rule']['buyer_overlap_min'], 0)} or more of the smaller pool with at "
      f"least {n3['rule']['buyer_shared_min']} shared wallets ({n(n3['buyer_pairs_also_name_pairs'])} of them also name pairs; "
      f"{n(n3['buyer_pairs_10pct_but_under_3_shared'])} left out for fewer than 3 shared wallets). Cores with a first-minute "
      f"buyer pool: {n(n3['cores_with_buyer_pool'])}.")
    w("")
    lg = n3["largest_connected_group"]
    w(f"Connected groups of cores under these pairs: {n(n3['connected_groups'])}; the largest holds {n(lg['cores'])} cores and "
      f"{n(lg['tokens'])} tokens, so families are Louvain communities of the pair graph ({n3['louvain']['engine']}, seeds "
      f"{n3['louvain']['seeds']}, best seed {n3['louvain']['best_seed']}, modularity {n3['louvain']['modularity']}, mean ARI "
      f"of the best run against the other 9: {n3['louvain']['ari_best_vs_other_runs_mean']}, lowest {n3['louvain']['ari_min']}).")
    w("")
    w(f"Families: {n(n3['families'])}, holding {n(n3['cores_in_families'])} cores and {n(n3['tokens_in_families'])} tokens; "
      f"cores without a family: {n(n3['cores_without_family'])}.")
    w("")
    L += table(["family", "cores", "tokens", "core ids"],
               [[n(x["family_id"]), n(x["n_cores"]), n(x["tokens"]), ", ".join(str(c) for c in x["cores"])] for x in n3["family_list"]])
    w("")
    OUT.write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"wrote {OUT} ({len(L)} lines)")


if __name__ == "__main__":
    main()
