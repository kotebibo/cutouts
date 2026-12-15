"""Writes research/launchmap.md (numbers only): launch findings per core (n2_launch_cores.py) and families
(n3_families.py). No API or RPC calls."""
import json
import pathlib
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
from q5_report import n, pc, f, table  # noqa: E402
import n7_facts as F  # noqa: E402


def usd(x):
    """Same dollar format as the site (n7_facts.fusd)."""
    return "n/a" if x is None or x != x else F.fusd(x)

OUT = C.ROOT / "research" / "launchmap.md"
F_BORROWED_CORE = 12   # the borrowed-names core (facts.borrowed_core)


def sol(x):
    if x is None:
        return "n/a"
    return f"{x:.2g} SOL" if x < 0.01 else f"{x:.3f} SOL"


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
    w("Scripts: analysis/n1_fetch.py and n22_launch_rest.py (chain reads), launch_parse.py (first-minute rules, as research/mapproof.md task 1), "
      "n2_launch_cores.py, n3_families.py, n4_report.py. Outputs: data/derived/launch_cores.parquet, launch_buyers.parquet, "
      "launch_hist.json, families.parquet, family_pairs.parquet, n2.json, n3.json.")
    w("")
    rest = json.loads((C.DER / "rpc_calls_rest.json").read_text(encoding="utf-8")) if (C.DER / "rpc_calls_rest.json").exists() else None
    if rest:
        # 15 Dec: every other group read by analysis/n22_launch_rest.py, with its own ledger
        w(f"Solana RPC ledgers of the launch reads: {n(led['calls'] + rest['calls'])} calls in all; data/derived/rpc_calls.json "
          f"(night task 1) {n(led['calls'])} calls, HTTP 429 responses {n(led['rate_limited'])}; data/derived/rpc_calls_rest.json "
          f"(analysis/n22_launch_rest.py) {n(rest['calls'])} calls, HTTP 429 responses {n(rest['rate_limited'])}.")
    else:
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
    L += table(["core", "tokens", "read from chain", "skipped (over 2,000 txs)", "first-minute buys", "median first-minute buyers", "median first-minute buy",
                "share of buys under $1", "sub-cent buys", "first-minute buyers", "seen on 2+ read tokens", "share", "linking wallets", "pool wallets", "pool wallets seen at launch", "launches the pool was seen on", "badge"],
               [[n(r.core_id), n(r.tokens), n(r.tokens_read), n(r.skipped_over_2000), n(r.buys), f(r.median_first_minute_buyers),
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
    # wallet pools
    n2 = json.loads((C.DER / "n2.json").read_text(encoding="utf-8"))
    w("## Wallet pools")
    w("")
    lb = pd.read_parquet(C.DER / "launch_buys.parquet")
    pw = set(pd.read_parquet(C.DER / "wallet_pools.parquet")["wallet"])
    per = lb.groupby("wallet").agg(launches=("token", "nunique"), med=("usd", "median"))
    reg = per[per.index.isin(pw)].sort_values(["launches", "med"], ascending=[False, True])
    top = reg.iloc[0]
    allw = per.sort_values(["launches", "med"], ascending=[False, True]).iloc[0]
    hero = json.loads((C.DER / "hero_helicorder.json").read_text(encoding="utf-8")) if (C.DER / "hero_helicorder.json").exists() else None
    w(f"Regulars (pool wallets): the regular seen on the most read launches bought in the first minute of "
      f"{n(top['launches'])} launches, median first-minute buy {usd(float(top['med']))} ({reg.index[0][:4]}...{reg.index[0][-4:]}). "
      f"Over all first-minute buyers, including hub wallets (not regulars): {n(allw['launches'])} launches, median "
      f"{usd(float(allw['med']))} ({per.sort_values(['launches', 'med'], ascending=[False, True]).index[0][:4]}...).")
    w("")
    if hero:
        w(f"Those launches (landing hero, analysis/n18_hero.py): {n(hero['launches'])} launches, {n(hero['buys'])} first-minute "
          f"buys, {pc(hero['share_buys_by_regulars'])} of them by regulars; that wallet's median second: {hero['wallet_median_second']:.0f}.")
        w("")
    w(f"Pool wallets (linking wallets of the confirmed cores, one row per wallet and core): {n(n2['pool_wallets_total'])}; "
      f"distinct wallets: {n(n2['pool_wallets_distinct'])}; distinct pool wallets seen buying in the first minute of a token "
      f"read from the chain: {n(n2['pool_wallets_seen_at_launch'])}. File: data/derived/wallet_pools.csv.")
    w("")
    # bot check
    bp = C.DER / "bots.json"
    if bp.exists():
        b = json.loads(bp.read_text(encoding="utf-8"))
        a, a1 = b["amounts"]["confirmed_pooled"], b["amounts"]["core1"]
        g, g1 = b["ages"]["pool_wallets_seen_at_launch"], b["ages"]["core1_buyers_not_in_a_pool"]
        so, so1 = b["sold"]["pool_wallets"], b["sold"]["core1_first_minute_buyers"]
        r = b["rules"]
        yn = lambda x: "matched" if x else "did not match"  # noqa: E731
        w("## Does the pattern match holder and buy bots?")
        w("")
        w(f"Confirmed cores: {', '.join(str(c) for c in b['confirmed_cores'])}. Script: analysis/n10_bots.py; RPC calls "
          f"(data/derived/rpc_calls_bots.json): {n(b['rpc_calls_bots_ledger'])}. Rules fixed before the numbers: top 5 exact "
          f"SOL amounts hold {pc(r['top5_amount_share_min'], 0)}+ of buys; median wallet age at first buy under "
          f"{r['median_age_days_max']:.0f} day; under {pc(r['ever_sold_share_max'], 0)} of pool wallets ever sold.")
        w("")
        L += table(["measure", "pool wallets / confirmed cores", "core 1 (baseline)", "bot trace"], [
            ["first-minute buys with a SOL amount", n(a["buys_with_sol"]), n(a1["buys_with_sol"]), ""],
            ["distinct exact amounts", n(a["distinct_amounts"]), n(a1["distinct_amounts"]), ""],
            ["share of buys at the 5 most common exact amounts", pc(a["top5_share"]), pc(a1["top5_share"]),
             f"fixed tiny amounts: {yn(b['matched']['fixed_tiny_amounts'])}"],
            ["median first-minute buy", sol(a["median_sol"]), sol(a1["median_sol"]), ""],
            ["share of buys under 0.001 SOL", pc(a["share_under_0_001_sol"]), pc(a1["share_under_0_001_sol"]), ""],
            ["wallets sampled for age", n(g["with_first_tx"]), n(g1["with_first_tx"]), ""],
            ["median wallet age at first observed launch buy", f"{g['median_days']:.1f} days", f"{g1['median_days']:.1f} days",
             f"fresh wallets: {yn(b['matched']['fresh_wallets'])}"],
            ["age, 25th to 75th percentile", f"{g['p25_days']:.1f} to {g['p75_days']:.1f} days",
             f"{g1['p25_days']:.1f} to {g1['p75_days']:.1f} days", ""],
            ["share under 1 day old", pc(g["share_under_1d"]), pc(g1["share_under_1d"]), ""],
            ["wallets with a saved top-trader record", n(so["with_trader_record"]), n(so1["with_trader_record"]), ""],
            ["share that ever sold", pc(so["share_ever_sold"]), pc(so1["share_ever_sold"]),
             f"never selling: {yn(b['matched']['never_selling'])}"]])
        w("")
        top = ", ".join(f"{x['sol']:g} SOL ({n(x['buys'])})" for x in a["top10"][:5])
        w(f"Most common exact amounts among the confirmed cores' first-minute buys: {top}. Pool buyers with 2 or more "
          f"first-minute buys that all have the same exact amount: {n(b['amounts']['pool_buyers_with_2plus_buys_all_same_amount']['same_amount'])} "
          f"of {n(b['amounts']['pool_buyers_with_2plus_buys_all_same_amount']['wallets'])}.")
        w("")
    # reported vs sellable liquidity
    tk = pd.read_parquet(C.DER / "tokens.parquet", columns=["stable_core_id", "reserve_usd", "quote_liquidity_usd"])
    show = list(dict.fromkeys(n2["confirmed_cores"] + [F_BORROWED_CORE, 1]))
    w("## Reported and sellable liquidity")
    w("")
    w("Reported: the pool's reserve in USD as CoinGecko reports it at the pull. Sellable: the SOL, USDC or USDT side of the "
      "token's pools (pools/multi with include_composition, fix round part B); tokens without such a side count as $0.")
    w("")
    rows = []
    for c in show:
        g = tk[tk["stable_core_id"] == c]
        q = g["quote_liquidity_usd"].fillna(0)
        rows.append([n(c), n(len(g)), usd(float(g["reserve_usd"].median())), usd(float(q.median())), pc(float((q < 100).mean()))])
    L += table(["core", "tokens", "median reported reserve", "median sellable (SOL/USDC/USDT side)", "share with sellable under $100"], rows)
    w("")
    cp = C.DER / "census.json"
    if cp.exists():
        cz = json.loads(cp.read_text(encoding="utf-8"))
        pr = cz["probe"]
        w("## One-day census")
        w("")
        w("Random Solana pools created in the 20 hours before the run (CoinGecko megafilter, random 3-minute slices), first "
          "minute from CoinGecko's trades endpoint (last 24 hours, at most 300 trades); recovered when the response holds "
          "fewer than 300 trades or reaches back to within 60 seconds of pool creation. Script: analysis/n12_census.py; "
          f"run {cz['run_tag']} UTC; CoinGecko calls (data/derived/api_calls_night.json): {n(cz['coingecko_calls_ledger'])}.")
        w("")
        w(f"Probe: first minute recovered for {n(pr['recovered'])} of {n(pr['pools'])} pools ({pc(pr['share_recovered'])}).")
        w("")
        if cz.get("stopped"):
            w(f"Stopped: {cz['stopped']}.")
            w("")
        else:
            cs = cz["census"]
            w(f"Census: pools listed {n(cs['pools_listed'])}; read {n(cs['pools_read'])}; first minute recovered "
              f"{n(cs['recovered'])}. Launches with 20 or more first-minute buys under one cent: "
              f"{n(cs['with_20plus_sub_cent_first_minute_buys'])} ({pc(cs['share_of_recovered'])} of recovered). Of those, "
              f"with 5 or more first-minute buyers from one known wallet pool: {n(cs['of_those_overlapping_a_pool_5plus'])} "
              f"({pc(cs['share_of_flagged'])}).")
            w("")
    hp = C.DER / "holdout.json"
    if hp.exists():
        h = json.loads(hp.read_text(encoding="utf-8"))
        A, B = h["A"], h["B"]
        w("## Out-of-sample check of the wallet pools (tokens not read before, same cores)")
        w("")
        w(f"Tokens not read from the chain before. A: tokens whose saved top-trader and top-holder lists hold "
          f"{h['rule']['group_A_min_pool_wallets_in_top_lists']} or more wallets of one pool (seeded random {n(A['tokens'])} "
          f"of {n(h['candidates_A'])}). B: tokens whose lists hold no pool wallet, each the nearest in creation time to an A "
          f"token. First minutes read live from the chain with the token check's reader (analysis/n14_holdout.py).")
        w("")
        if A.get("same_core_as_pool") is not None:
            w(f"Group A tokens that belong to the core whose pool they matched: {n(A['same_core_as_pool'])} of {n(A['tokens'])}. "
              f"Their own wallet lists helped define that pool, so this shows that pool wallets in a token's top lists go with "
              f"pool wallets in its first minute, not that the pools predict tokens from other groups.")
            w("")

        def g(x, k, fmt):
            v = x.get(k)
            return "n/a" if v is None else fmt(v)
        L += table(["", "A: 5+ pool wallets in top lists", "B: no pool wallet in top lists"], [
            ["tokens read", n(A["read"]), n(B["read"])],
            ["median first-minute buyers", g(A, "median_buyers", f), g(B, "median_buyers", f)],
            ["median pool wallets among first-minute buyers", g(A, "median_pool_buyers", f), g(B, "median_pool_buyers", f)],
            ["tokens with 5+ pool wallets among first-minute buyers", g(A, "share_tokens_5plus_pool_buyers", pc),
             g(B, "share_tokens_5plus_pool_buyers", pc)],
            ["median share of first-minute buyers that are pool wallets", g(A, "median_pool_share_of_buyers", pc),
             g(B, "median_pool_share_of_buyers", pc)],
            ["median share of first-minute buys under $1", g(A, "median_share_buys_under_1usd", pc),
             g(B, "median_share_buys_under_1usd", pc)]])
        w("")
    OUT.write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"wrote {OUT} ({len(L)} lines)")


if __name__ == "__main__":
    main()
