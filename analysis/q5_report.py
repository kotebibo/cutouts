"""Proof round report: writes research/mapproof.md from proof1.json (task 1), proof2.json (task 2),
oot/mapproof_s3.md (task 3) and the site facts (task 4). No API calls. Numbers only."""
import datetime as dt
import json
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "research" / "mapproof.md"


def jl(p):
    return json.loads(pathlib.Path(p).read_text(encoding="utf-8"))


def n(x):
    return "n/a" if x is None else f"{int(x):,}"


def f(x, d=1):
    return "n/a" if x is None else f"{x:,.{d}f}"


def pc(x, d=1):
    return "n/a" if x is None else f"{100 * x:.{d}f}%"


def usd(x):
    if x is None:
        return "n/a"
    if abs(x) >= 100:
        return f"${x:,.0f}"
    if abs(x) >= 1:
        return f"${x:,.2f}"
    if x == 0:
        return "$0"
    if abs(x) < 0.01:   # two significant digits, plain decimal (0.000069, not 6.9e-05)
        d = -math.floor(math.log10(abs(x))) + 1
        return f"${x:.{d}f}"
    return f"${x:.3f}"


def secs(x):
    return "n/a" if x is None else f"{x:,.0f} s"


def short(a):
    return "n/a" if not a else f"{a[:4]}…{a[-4:]}"


def table(head, rows):
    out = ["| " + " | ".join(head) + " |", "|" + "---|" * len(head)]
    out += ["| " + " | ".join(str(c) for c in r) + " |" for r in rows]
    return out


GROUP_NAME = {"old": "old (12 largest cores, median age over 80 days)", "mid": "mid (median age 25-35 days, core 1 excluded)",
              "core1": "core 1"}


def label(g):
    return f"{g['core']} ({g['group']})"


def main():
    p1 = jl(C.DER / "proof1.json")
    p2 = jl(C.DER / "proof2.json")
    s3 = (C.DER / "oot" / "mapproof_s3.md").read_text(encoding="utf-8")
    G, P, T = p1["groups"], p1["pooled"], p1["totals"]
    PP = {k: v for k, v in P.items() if v["cores"] > 1}   # pooled rows only for groups of several cores
    order = {"old": 0, "mid": 1, "core1": 2}
    G = sorted(G, key=lambda g: (order.get(g["group"], 9), g["core"]))
    rl, cg = T["rpc_ledger"] or {}, T["coingecko_ledger"] or {}
    L = []
    w = L.append

    w("# Map proof round")
    w("")
    w("Tasks from the proof round brief: (1) launch buyers and 2026-11-25 traders from the Solana chain, (2) a shuffle "
      "baseline for shared names, (3) an out-of-time test, (4) dataset wording and an age filter on the site. Times are "
      "Tbilisi (UTC+4) unless marked UTC.")
    w("")
    w(f"Calls: CoinGecko {n(cg.get('calls'))} of 1,000 (hourly SOL price, 2 calls). Solana RPC {n(rl.get('calls'))} of the "
      f"150,000 stop line ({', '.join(f'{k} {n(v)}' for k, v in (rl.get('by_method') or {}).items())}); HTTP 429 responses "
      f"{n(rl.get('rate_limited'))}; retries {n(rl.get('retries'))}; other responses: "
      f"{', '.join(f'{k} {n(v)}' for k, v in (rl.get('statuses') or {}).items() if k not in ('200', '429')) or 'none'}.")
    w("")
    ks = jl(C.DER / "proof_keyscan.json")
    w(f"Key scan ({' and '.join(ks['secrets'])}): {n(ks['hits'])} hits in {n(ks['files'])} files ({', '.join(ks['roots'])}).")
    w("")

    # ---------------- task 1
    w("## 1. Who bought at launch, and who traded on 25 Nov")
    w("")
    w("Scripts: analysis/q1_fetch.py (chain reads), q1_parse.py (trade rules), q1b_analyze.py (tables), rpc.py (client). "
      "Outputs: data/derived/proof1.json, proof1_tokens.parquet, proof1_sample.json, proof1_funding.json; raw data in "
      "data/raw/rpc/. Rules are under Decisions.")
    w("")
    w("### Sample")
    w("")
    rows = []
    for grp in ("old", "mid", "core1"):
        if grp not in P:
            continue
        gs = [g for g in G if g["group"] == grp]
        rows.append([GROUP_NAME[grp], n(len(gs)), n(sum(g["quota"] for g in gs)), n(P[grp]["tokens"]),
                     n(sum(g["skipped_over_2000"] for g in gs)), n(sum(g["candidates_tried"] for g in gs)),
                     n(sum(g["errors"] for g in gs)), f(P[grp]["history_txs_median"], 0)])
    rows.append(["**all**", n(len(G)), n(sum(g["quota"] for g in G)), f"**{n(T['tokens_ok'])}**",
                 f"**{n(T['skipped_over_2000'])}**", n(sum(g["candidates_tried"] for g in G)), n(sum(g["errors"] for g in G)), ""])
    L += table(["group", "cores", "tokens wanted", "tokens read", "skipped (over 2,000 txs)", "candidates tried", "errors",
                "median txs in history"], rows)
    w("")
    w("Per core:")
    w("")
    L += table(["core (group)", "tokens wanted", "tokens read", "skipped (over 2,000 txs)", "candidates tried"],
               [[label(g), n(g["quota"]), n(g["picked"]), n(g["skipped_over_2000"]), n(g["candidates_tried"])] for g in G])
    w("")

    w("### Linking wallets and first-60-second buyers")
    w("")
    w("Linking wallets: kept, non-hub wallets on 2+ of the core's tokens in the saved trader and holder lists (all tokens of "
      "the core). First-60-second buyers: wallets that bought in the first 60 seconds of the sampled tokens, creator excluded.")
    w("")
    hdr = ["core (group)", "sampled tokens", "linking wallets", "linking wallets that are first-60 s buyers", "share",
           "first-60 s buyers", "on 2+ sampled tokens of the same core", "share", "first-60 s buyers on sampled tokens of other cores",
           "in saved lists of other cores", "median first-60 s buyers per token"]
    rows = []
    for g in G:
        b = g["first60_buyers"]
        rows.append([label(g), n(g["picked"]), n(g["linking_wallets"]), n(g["linking_that_are_first60_buyers"]),
                     pc(g["share_linking_first60"]), n(b), n(g["first60_on_2plus_sampled_same_core"]),
                     pc(g["first60_on_2plus_sampled_same_core"] / b) if b else "n/a", n(g["first60_on_sampled_other_cores"]),
                     n(g["first60_in_saved_lists_of_other_cores"]), f(g["median_first60_buyers_per_token"])])
    for grp, x in PP.items():
        b = x["first60_buyers_distinct"]
        rows.append([f"**{grp}, pooled**", n(x["tokens"]), n(x["linking_wallets_sum_over_cores"]) + " (sum over cores)",
                     n(x["linking_first60_sum_over_cores"]), pc(x["share_linking_first60"]), n(b) + " (distinct)",
                     n(x["first60_on_2plus_sampled_same_core_sum"]), pc(x["first60_on_2plus_sampled_same_core_sum"] / b) if b else "n/a",
                     n(x["first60_buyers_in_2plus_cores"]) + " (on 2+ cores)", "", f(x["median_first60_buyers_per_token"])])
    L += table(hdr, rows)
    w("")
    w(f"All groups: {n(T['first60_buyers_total'])} distinct first-60-second buyers; {n(T['first60_buyers_in_2plus_cores'])} "
      f"of them bought in the first 60 seconds on sampled tokens of 2 or more cores.")
    w("")

    w("### Buys in the first 60 seconds")
    w("")
    w("Buy size: the pool-side quote amount of the transaction when one wallet bought in it, otherwise the wallet's own "
      "quote change; SOL at the hourly CoinGecko price. Signer spend: the wallet's total SOL and stablecoin outflow in the "
      "transaction, fees and tips included.")
    w("")
    rows = [[label(g), n(g["buys"]), usd(g["median_buy_usd"]), usd(g["p25_buy_usd"]), usd(g["p75_buy_usd"]),
             pc(g["share_buys_under_1usd"]), usd(g["median_signer_spend_usd"])] for g in G]
    rows += [[f"**{grp}, pooled**", n(x["buys"]), usd(x["median_buy_usd"]), usd(x["p25_buy_usd"]), usd(x["p75_buy_usd"]),
              pc(x["share_buys_under_1usd"]), usd(x["median_signer_spend_usd"])] for grp, x in PP.items()]
    L += table(["core (group)", "buys", "median buy", "25th pct", "75th pct", "share under $1", "median signer spend"], rows)
    w("")

    w("### Creators")
    w("")
    w("Creator: fee payer of the earliest successful transaction in the token's history. Delay: seconds from that "
      "transaction to the creator's first sell of the token.")
    w("")
    rows = [[label(g), n(g["picked"]), n(g["tokens_creator_bought_60s"]), n(g["creator_sell_found"]),
             secs(g["creator_sell_delay_median_s"]), secs(g["creator_sell_delay_p25_s"]), secs(g["creator_sell_delay_p75_s"]),
             n(g["creator_sell_within_60s"]), n(g["creator_sell_within_1h"])] for g in G]
    rows += [[f"**{grp}, pooled**", n(x["tokens"]), n(x["tokens_creator_bought_60s"]), n(x["creator_sell_found"]),
              secs(x["creator_sell_delay_median_s"]), secs(x["creator_sell_delay_p25_s"]), secs(x["creator_sell_delay_p75_s"]),
              n(x["creator_sell_within_60s"]), n(x["creator_sell_within_1h"])] for grp, x in PP.items()]
    L += table(["core (group)", "tokens", "creator bought in first 60 s", "creator sell found", "median delay", "25th pct",
                "75th pct", "sell within 60 s", "sell within 1 h"], rows)
    w("")

    w("### Trades on 2026-11-25 (UTC)")
    w("")
    w("Trader: fee payer of a successful transaction that day that moved the token through a pool; amount: pool-side "
      "quote amount. Creators: on-chain creators of the sampled tokens plus developer addresses in saved token info for "
      "the whole core.")
    w("")
    rows = [[label(g), n(g["nov25_tokens_with_trades"]), n(g["nov25_trades"]), n(g["nov25_wallets"]), usd(g["nov25_median_usd"]),
             pc(g["nov25_share_under_1usd"]), n(g["nov25_wallets_first60_same_core"]), n(g["nov25_wallets_creators_same_core"]),
             n(g["nov25_wallets_first60_any_core"]), n(g["known_creators_core"])] for g in G]
    rows += [[f"**{grp}, pooled**", n(x["nov25_tokens_with_trades"]), n(x["nov25_trades"]), n(x["nov25_wallets"]),
              usd(x["nov25_median_usd"]), pc(x["nov25_share_under_1usd"]), n(x["nov25_wallets_first60_same_core"]),
              n(x["nov25_wallets_creators_same_core"]), n(x["nov25_wallets_first60_any_core"]), ""] for grp, x in PP.items()]
    L += table(["core (group)", "tokens with 25 Nov trades", "trades", "wallets", "median trade", "share under $1",
                "wallets that are first-60 s buyers, same core", "wallets that are creators, same core",
                "wallets that are first-60 s buyers, any sampled core", "known creators of the core"], rows)
    w("")
    w(f"Distinct wallets with 2026-11-25 trades on the sampled tokens: **{n(T['nov25_distinct_wallets_total'])}** "
      f"({n(T['nov25_trades_total'])} trades).")
    w("")

    w("### Funding of first-minute buyers")
    w("")
    w("Up to 5 first-60-second buyers per core; source = sender of the wallet's first incoming SOL. Funder history: "
      "signatures on the funder's first page (1,000 = 1,000 or more). Labels: CoinGecko labels saved for the address in "
      "the pull, where it appears in a trader or holder list.")
    w("")
    L += table(["core (group)", "first-60 s buyers", "wallets tried", "history over 10,000 signatures", "wallets traced",
                "funder found"],
               [[label(g), n(g["first60_buyers"]), n(g["funding_tried"]), n(g["funding_history_over_10000"]), n(len(g["funding"])),
                 n(sum(1 for x in g["funding"] if x["funder"]))] for g in G])
    w("")
    rows = []
    for g in G:
        for x in g["funding"]:
            hist = x.get("funder_history_page1")
            fa = x.get("funded_at")
            rows.append([label(g), short(x["wallet"]), short(x["funder"]),
                         dt.datetime.fromtimestamp(fa, dt.timezone.utc).strftime("%Y-%m-%d %H:%M:%S") if fa else "n/a",
                         f(x["first_sol"], 6) if x["funder"] and isinstance(x.get("first_sol"), (int, float)) else "n/a",
                         ("1,000+" if hist == 1000 else n(hist)) if hist is not None else "n/a",
                         x.get("funder_labels") or "", n(x.get("funder_tokens_in_saved_lists")) if x.get("funder_in_saved_lists") else ""])
    L += table(["core (group)", "wallet", "first SOL from", "funded at (UTC)", "SOL", "funder history", "funder labels", "funder on tokens in saved lists"], rows)
    w("")
    tried = sum(g["funding_tried"] or 0 for g in G)
    over = sum(g["funding_history_over_10000"] or 0 for g in G)
    traced = sum(len(g["funding"]) for g in G)
    w(f"Wallets tried: {n(tried)}; replaced for a history over 10,000 signatures: {n(over)}; traced: {n(traced)}; with a "
      f"funder found: {n(T['funded_wallets'])}. Distinct funders: {n(T['funders'])}; with 1,000+ transactions on the first page: "
      f"{n(T['funders_with_1000plus_txs'])} wallet-funder rows; with saved labels: {n(T['funders_with_saved_labels'])}; "
      f"in saved trader or holder lists: {n(T['funders_in_saved_lists'])}.")
    w("")
    w(f"Funders shared by 2 or more cores: **{n(T['funders_shared_by_2plus_cores'])}**.")
    w("")
    if T["funders_shared"]:
        L += table(["funder", "cores (group:core)", "wallets funded"],
                   [[short(k), ", ".join(v["cores"]), n(v["wallets"])] for k, v in
                    sorted(T["funders_shared"].items(), key=lambda kv: -kv[1]["wallets"])])
        w("")

    # ---------------- task 2
    w("## 2. Baseline for shared names")
    w("")
    w("Script: analysis/q2_names_baseline.py; output data/derived/proof2.json; data/derived/related_cores.parquet replaced "
      "(previous file kept as related_cores_f6.parquet). No API calls.")
    w("")
    L += table(["", "value"], [
        ["cores with 20+ tokens", n(p2["cores"])], ["pairs of cores", n(p2["pairs"])],
        ["tokens in these cores", n(p2["tokens_in_these_cores"])], ["distinct normalised names", n(p2["distinct_names"])],
        ["tokens with an empty normalised name (ignored)", n(p2["tokens_with_empty_name"])],
        ["shuffles", f"{n(p2['shuffles'])} ({p2['seeds']})"]])
    w("")
    lo, hi = p2["pairs_ge5_shuffled_range_95"]
    L += table(["", "real", "shuffled average", "shuffled 95% range"], [
        ["pairs sharing 5+ names", f"**{n(p2['pairs_ge5_real'])}**", f"**{f(p2['pairs_ge5_shuffled_mean'])}**", f"{n(lo)} to {n(hi)}"],
        ["pairs sharing 1+ names", n(p2["pairs_any_real"]), f(p2["pairs_any_shuffled_mean"]), ""],
        ["pairs above their own shuffled 99th percentile", f"**{n(p2['pairs_above_p99'])}**",
         f(p2["shuffled_pairs_above_p99_mean"]) + " (expected by chance: each shuffle tested against the same cut-offs)", ""]])
    w("")
    w(f"Cores with at least one listed pair: {n(p2['cores_with_listed_pair'])}. Pairs sharing 5+ names that are not listed: "
      f"{n(p2['pairs_ge5_not_listed'])}. Listed pairs sharing fewer than 5 names: {n(p2['listed_pairs_under5'])}.")
    w("")
    lp = p2["listed_pairs"]
    seen, pairs = set(), []
    for r in sorted(lp, key=lambda r: (-r["shared_names"], r["core_id"], r["related_core_id"])):
        k = tuple(sorted((r["core_id"], r["related_core_id"])))
        if k in seen:
            continue
        seen.add(k)
        pairs.append(r)
    w(f"Listed pairs ({n(len(pairs))}); these replace the earlier related-cores list:")
    w("")
    L += table(["core", "related core", "shared names", "shuffled average", "shuffled 99th pct", "shared developers"],
               [[n(r["core_id"]), n(r["related_core_id"]), n(r["shared_names"]), f(r["shuffled_mean_names"]),
                 f(r["shuffled_p99_names"]), n(r["shared_devs"])] for r in pairs])
    w("")

    # ---------------- task 3 (fragment written by p3_compare / p3_bands)
    i = s3.index("### Decisions (task 3)")
    j = s3.index("### Problems (task 3)")
    w(s3[:i].rstrip())
    w("")
    dec3 = s3[i:j].split("\n", 1)[1].strip()
    prob3 = s3[j:].split("\n", 1)[1].strip()

    # ---------------- task 4
    site = jl(C.DER / "proof4_site.json")
    w("## 4. Wording on the site")
    w("")
    w("Changed in web/ (static build; no API calls from the browser): lib/dataset.ts and lib/age.ts (new); lib/data.ts, "
      "url.ts, colors.ts, groups.ts, format.ts; components Explorer, MapView, SearchBox, CoreList, DetailsPanel; "
      "app/layout.tsx; globals.css; scripts/build_data.py; README.md.")
    w("")
    w("Dataset wording, in the meta description, the sidebar header, the search empty state and the README:")
    w("")
    w(f"> {site['desc']}. {site['caveat']}")
    w("")
    L += table(["", "30 days or less (default)", "all ages"], [
        ["tokens in view", f"{n(site['tokens_30d'])} (created on or after 2026-11-02 00:00 UTC)", n(site["tokens_all"])],
        ["linked tokens (legend)", n(site["linked_30d"]), n(site["linked_all"])],
        ["unlinked tokens", n(site["unlinked_30d"]), n(site["unlinked_all"])],
        ["cores with 0 tokens in view", f"{n(site['cores_zero_30d'])} of {n(site['cores'])} ({n(site['cores_zero_30d_tokens'])} tokens)", "0"]])
    w("")
    w("- Age filter: sidebar section \"Age at the pull (2 Dec 2026)\" with \"30 days or less\" and \"All ages\"; URL "
      "parameter age=all; a link to, or selection of, a token older than 30 days switches to all ages. Core statistics "
      "cover all ages; core rows and the panel show the count in view.")
    w(f"- Removed: share_older and share_older_1usd (no longer written to cores.json or subcores.json, and hidden in the "
      f"browser), and label segments starting \"last $1+ day over 30 d\".")
    w(f"- Related cores: a table per core (shared names, shuffled average, shared developers; 99th percentile on hover) "
      f"from the task 2 pairs: {n(p2['pairs_above_p99'])} pairs across {n(p2['cores_with_listed_pair'])} cores.")
    w("")

    # ---------------- decisions and problems
    w("## Decisions")
    w("")
    w("### Task 1")
    w("")
    for s in [
        "History of a token = signatures of the mint, the listing pool and the migrated pool, de-duplicated (pump.fun "
        "launches trade on a bonding curve that is not among the saved pools; the mint appears in every such trade).",
        "The 2,000-transaction skip applies to the combined history (and to any one of its addresses); a skipped token is "
        "replaced by the next candidate of the same core in seeded order (seed 42).",
        "Creation t0 = earliest blockTime in the combined history; creator = fee payer of the earliest successful transaction.",
        "The creator is left out of the first-60-second buyers; the creator's own buys in that window are counted separately.",
        "Buy size from the pool side of the transaction when one wallet bought in it (the signer's outflow includes tips: "
        "in a 31-buy check, 8 differed by more than 20%); the signer's total spend is shown next to it.",
        "A signer that received the token in a transaction where the pool side only gave tokens counts as a buyer even "
        "when its own SOL change is within the account-rent adjustment, over counting only signers whose SOL change "
        "shows the buy: buys of about 0.00002 SOL were otherwise left without a side.",
        "2026-11-25 trader = fee payer of a successful transaction that day with a pool-side token movement (this also "
        "catches routed trades where the signer never holds the token); amount = pool-side quote amount.",
        "Transactions read with maxSupportedTransactionVersion 1 (version-1 transactions appear on 2026-11-25).",
        "Sample: old = the 12 largest cores with median age over 80 days, 10 tokens each; mid = cores with median age 25-35 "
        "days (core 1 excluded), 60 tokens spread evenly over them (water-filling); core 1 = 60 tokens, simple random.",
        "Creator's first sell: the creator's signatures since t0 (up to 5 pages of 1,000) intersected with the token's "
        "history; when the creator's list is longer, up to 100 more transactions of the token's history are read.",
        "Funding: 5 first-60-second buyers per core (creator excluded), seeded order; a wallet with more than 10,000 "
        "signatures is replaced (up to 15 tries); first incoming SOL from the wallet's 3 oldest transactions; the funder's "
        "history size from one page of 1,000.",
        "Linking wallets as in f4b_linking.py: kept (not flagged), non-hub (hubs_v2) wallets on 2+ of the core's tokens in "
        "the saved lists. Creators of a core = on-chain creators of the sampled tokens plus developer addresses in saved token info.",
        "Funding tries raised from 15 to 40 per core after the first pass, because in cores 3, 8 and 11, 14 of the first "
        "15 buyers tried had over 10,000 signatures; the wallet order is the same seeded shuffle, so cores that reached 5 "
        "within 15 tries are unchanged.",
        "SOL price: hourly CoinGecko /coins/solana/market_chart/range (2 calls).",
        "RPC rate 4 calls per second with 4 workers, after 6 per second drew 41 HTTP 429 responses in about 530 calls.",
        "Pooled rows: sums over the group's cores for wallet counts (a wallet linking two cores counts twice in the "
        "linking sum; buyers are counted once), medians over all tokens or buys of the group."]:
        w(f"- {s}")
    w("")
    w("### Task 2")
    w("")
    for s in [
        "Names normalised as in f6_related.py: lower case, letters and digits only; empty names ignored.",
        "Shuffle: the core labels of the tokens in the cores with 20+ tokens are permuted (core sizes and the set of names "
        "kept), 200 times, numpy default_rng seeds 0-199.",
        "Each pair is tested against its own 99th percentile (numpy quantile, linear) rather than one cut-off for all "
        "pairs, because the shuffled count depends on the two cores' sizes.",
        "related_cores.parquet now holds only the listed pairs, in both directions; the previous file is kept as "
        "related_cores_f6.parquet."]:
        w(f"- {s}")
    w("")
    w("### Task 3")
    w("")
    w(dec3)
    w("")
    w("### Task 4")
    w("")
    for s in site["decisions"]:
        w(f"- {s}")
    w("")

    w("## Problems")
    w("")
    w("### Task 1")
    w("")
    pr = [
        "The first chain run at 6 calls per second stopped itself under the repeated-429 rule; the run was restarted at 4 "
        "per second.",
        "The RPC ledger may undercount by up to 223 calls: the run stopped for the pause (5 Dec, 05:41) saved its ledger "
        "every 200 calls (up to 199 missing), and the run stopped on 9 Dec at 00:13 to raise the funding tries saved every "
        "25 (up to 24 missing).",
        "The PC went into Modern Standby on 5 Dec from 03:23 to 04:36 and the run slowed; the run was paused from 05:41 to "
        "06:13 at the user's request.",
        "The PC clock jumped forward 321,875 s at 23:39:29 on 8 Dec (Windows Time sync); elapsed minutes in "
        "proof1_fetch.log after that line include the jump, and earlier log times are as the PC clock showed.",
        f"Tokens with more than 2,000 transactions in the combined history are left out ({n(T['skipped_over_2000'])} skipped), "
        "so the sample covers tokens with 2,000 or fewer.",
        "Mid-group cores have 2 or 3 sampled tokens each, so a buyer has few chances to appear on 2+ sampled tokens of the "
        "same core; the share of linking wallets uses the whole core's linking wallets against buyers on the sampled tokens only.",
        "Linking wallets come from the saved trader and holder lists (as of 2 Dec); first-60-second buyers come from the chain.",
        "The creator's first sell is searched only within the scanned range (up to 5,000 of the creator's signatures, "
        "then up to 100 more of the token's transactions); \"creator sell found\" counts tokens with a sell in that range."]
    ps = sum(x["first60_pool_buy_without_signer_trade"] for x in P.values())
    mb = sum(x["first60_multi_buyer_txs"] for x in P.values())
    sm = {k: x["first60_small_buys_side_from_pool"] for k, x in P.items()}
    pr.append(f"First-60-second buys whose size is within the account-rent adjustment of the signer's SOL change (about "
              f"0.00002 SOL): {n(sum(sm.values()))} ({', '.join(f'{k} {n(v)}' for k, v in sm.items())}); the side comes "
              f"from the pool and the size from the pool side, and they are left out of the signer-spend median. The "
              f"funding sample was drawn before this rule, so wallets whose only first-minute buys were of this kind were "
              f"not eligible for funding tracing.")
    pr.append(f"First-60-second transactions with a pool-side token outflow but no buying signer: {n(ps)} (not counted; "
              f"the cases checked were tokens moving from a bonding-curve pool to a new pool); transactions with more than "
              f"one buyer: {n(mb)} (sizes from each signer's own quote change).")
    short5 = [g for g in G if len(g["funding"]) < 5]
    over_all = sum(g["funding_history_over_10000"] or 0 for g in G)
    tried_all = sum(g["funding_tried"] or 0 for g in G)
    pr.append(f"Funding is traced only for wallets with 10,000 or fewer signatures: {n(over_all)} of {n(tried_all)} wallets "
              f"tried had more and were replaced, so traced wallets lean to the less active buyers; "
              f"{n(len(short5))} cores have fewer than 5 traced wallets.")
    pr.append("A traced wallet's first incoming SOL is read from its 3 oldest transactions; wallets with no incoming SOL "
              "in those 3 count as traced without a funder.")
    for s in pr:
        w(f"- {s}")
    w("")
    w("### Task 2")
    w("")
    w(f"- {n(p2['tokens_with_empty_name'])} tokens have an empty normalised name and are left out of the name counts.")
    w("")
    w("### Task 3")
    w("")
    w(prob3)
    w("")
    w("### Task 4")
    w("")
    for s in site["problems"]:
        w(f"- {s}")
    w("")
    OUT.write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"wrote {OUT} ({len(L):,} lines)")


if __name__ == "__main__":
    main()
