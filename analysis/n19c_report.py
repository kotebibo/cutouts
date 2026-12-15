"""Writes research/funding2.md (the funding follow-up report) and web/public/data/funding.json (the group pages' "Who funded
the regulars" fold) from data/derived/funding.json (n16), funding2.json (n19) and funding2_examples.json (n19b).
Numbers only; no API or RPC calls."""
import collections
import json
import pathlib
import random
import sys

import pandas as pd

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import n16_funding as F16  # noqa: E402
import n19_funding2 as N  # noqa: E402
import r3_core_outcomes as R3  # noqa: E402
from n7_facts import fint, fpct  # noqa: E402
from site_names import site_names  # noqa: E402

ROOT = C.ROOT
REPORT = ROOT / "research" / "funding2.md"
SITE = ROOT / "web" / "public" / "data" / "funding.json"
CONCENTRATED_TOP3 = 0.5   # web/lib/rules.ts FUNDING_CONCENTRATED_TOP3_PCT
# 15 Dec: and the most common funder funded 2 or more of them (a group with 4 regulars and 4 funders is not concentrated)
CONCENTRATED_TOP1_MIN = 2   # web/lib/rules.ts FUNDING_CONCENTRATED_TOP1_MIN


def concentrated(top3_share, top1):
    return top3_share is not None and top3_share >= CONCENTRATED_TOP3 and top1 >= CONCENTRATED_TOP1_MIN


def J(name):
    return json.loads((C.DER / name).read_text(encoding="utf-8"))


def sol(x):
    if x is None:
        return "n/a"
    s = f"{x:.6f}".rstrip("0").rstrip(".")
    return f"{s} SOL"


def day(s):
    if not s:
        return "n/a"
    y, m, d = s.split("-")
    return f"{int(d)} {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][int(m) - 1]} {y}"


def main():
    f1, f2, ex = J("funding.json"), J("funding2.json"), J("funding2_examples.json")
    led = J("rpc_calls_funding2.json")
    pools = pd.read_parquet(C.DER / "wallet_pools.parquet")
    lc = pd.read_parquet(C.DER / "launch_cores.parquet")
    conf = lc.loc[lc["launch_badge"] == "confirmed", "core_id"].astype(int).tolist()
    tok = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "stable_core_id", "name"])
    names = site_names()   # masked as on the site
    cfix = F16.jload(C.DER / "creator_fix.json") or {}
    rng = random.Random(16)
    s16 = {}
    for c in conf:
        ws = sorted(set(pools.loc[pools["core_id"] == c, "wallet"]))
        s16[c] = rng.sample(ws, min(F16.N, len(ws)))
    rng2 = random.Random(N.SEED2)
    s2 = {}
    for c in N.GROUPS:
        ws = sorted(set(pools.loc[pools["core_id"] == c, "wallet"]))
        s2[c] = rng2.sample(ws, N.N2) if len(ws) > N.N2 else ws
    read = lambda w: F16.jload(F16.RAW / f"{w}.json")  # noqa: E731
    creators = {}
    for c in N.GROUPS:
        cs = set()
        for a in tok.loc[tok["stable_core_id"] == c, "token_address"]:
            if a in cfix and cfix[a].get("creator"):
                cs.add(cfix[a]["creator"])
            ok, dev = R3.dev_of(a)
            if dev:
                cs.add(dev)
        creators[c] = cs

    L = []
    w = L.append
    w("# Funding follow-up: groups 16, 17 and 22 (9 Dec 2026)")
    w("")
    w("Scripts: analysis/n19_funding2.py (steps 1 to 3), analysis/n19b_examples.py (home example candidates),")
    w("analysis/n19c_report.py (this report and web/public/data/funding.json). Outputs: data/derived/funding2.json,")
    w("data/derived/funding2_examples.json. Raw reads: data/raw/rpc/funding/ (shared with the first funding study) and")
    w("data/raw/rpc/funding2/.")
    w(f"Solana RPC calls: {fint(led['calls'])} in data/derived/rpc_calls_funding2.json (budget 40,000); HTTP 429 answers: "
      f"{fint(led.get('rate_limited', 0))}. CoinGecko calls: 0 new (labels from the saved trader and holder lists).")
    w("Numbers only; no interpretation.")
    w("")
    w("## Rules (fixed before this run's results were read)")
    w("")
    w(f"- Funder: the sender of a wallet's first incoming SOL, searched in its first {F16.FIRST_TXS} transactions (the rule")
    w("  of the first funding study, research/reframe.md section 5).")
    w(f"- Step 1 checked the 18 distinct funders of the first study's samples of groups 16, 17 and 22 ({F16.N} regulars each,")
    w("  seed 16), plus every funder among the three most common of a step 2 sample that was not one of them (2 more).")
    w(f"  Per funder: transactions (up to {N.SIG_PAGES} pages of 1,000 signatures; \"20,000+\" means the count stopped there);")
    w(f"  first and latest transaction; a sample of its history (its first {N.SAMPLE_FIRST} transactions, the "
      f"{N.SAMPLE_AT} from its first")
    w(f"  funding of a traced regular, its latest {N.SAMPLE_LAST}; failed transactions left out). In the sample, direct transfers only")
    w("  (top-level instructions, so swaps and other program calls do not count): wallets it sent SOL, wallets whose")
    w("  balance was 0 before that transfer (\"first SOL\"), token mints it sent, wallets it sent SOL or tokens, and how many")
    w("  of those are regulars of a confirmed group or first-minute buyers of a launch read from the chain.")
    w("- Labels: a hub of the map, or a CoinGecko address label or flag in the saved trader and holder lists. Solscan's")
    w("  public pages and API answered HTTP 403 to a script on 9 Dec, so no Solscan label could be read.")
    w(f"- Judged an exchange or service wallet when (A) it carries such a label, or (B) it has "
      f"{fint(N.BUSY_TXS)} or more transactions,")
    w(f"  sends SOL or tokens to {N.MANY_RECIPIENTS} or more distinct wallets in the sample, and under "
      f"{fpct(N.DATASET_SHARE, 0)} of those wallets are")
    w("  regulars or first-minute buyers in the dataset.")
    w(f"- Step 2: {N.N2} regulars at random (seed {N.SEED2}) of each of groups 16, 17 and 22 (each has more than "
      f"{N.N2}), traced as above.")
    w("- Step 3: creators of a group's tokens = corrected creators of its tokens read from the chain plus developer")
    w("  addresses in saved token info; a wallet created a token when it is either. Traced regulars = both samples. For a")
    w("  creator that sent SOL to a traced regular: its group tokens' first-minute buyers (saved chain reads; otherwise read")
    w("  now with the token check's reader, same buyer rules), each traced as above.")
    w("")

    # ---------------- step 1
    w("## 1. The funders of groups 16, 17 and 22")
    w("")
    w("Regulars funded = traced regulars whose first SOL came from this wallet (first study's sample / step 2 sample).")
    w("")
    w("| funder | group: regulars funded | transactions | first transaction | age (days) | latest transaction | sample transactions "
      "| wallets sent SOL | of those, first SOL | most common SOL amount (share of its SOL transfers) | token mints sent | wallets "
      "sent SOL or tokens | of those, regulars | of those, in the dataset | label | exchange or service | why |")
    w("|" + "---|" * 17)
    funders = f2["step1_funders"]
    for f in funders:
        s = f["sample"]
        rf = "; ".join(f"{g}: {v['n16_sample']} / {v['step2_sample']}" for g, v in f["regulars_funded"].items()
                       if v["n16_sample"] or v["step2_sample"])
        tx = "20,000+" if f["transactions_capped"] else fint(f["transactions"])
        ds = fpct(f["recipients_dataset_share"]) if f["recipients_dataset_share"] is not None else "n/a"
        w(f"| {N.short(f['address'])} | {rf} | {tx} | {day(f['first_tx_day'])} | {f['age_days']} | {day(f['latest_tx_day'])} | "
          f"{fint(s['sample_txs'])} | {fint(s['wallets_sent_sol'])} | {fint(s['wallets_sent_first_sol'])} | "
          f"{sol(s['most_common_sol'])} ({fpct(s['most_common_sol_share'])}) | {fint(s['token_mints_sent'])} | "
          f"{fint(s['wallets_sent_sol_or_tokens'])} | {fint(s['recipients_regulars'])} | "
          f"{fint(s['recipients_dataset'])} ({ds}) | {', '.join(f['labels']) or 'none'} | "
          f"{'yes' if f['exchange_or_service'] else 'no'} | {f['why']} |")
    w("")
    judged = [f for f in funders if f["exchange_or_service"]]
    w(f"Exchange or service check: {len(judged)} of {len(funders)} funders judged an exchange or service wallet "
      f"({', '.join(N.short(f['address']) + ' (' + ', '.join(f['labels']) + ')' for f in judged)}); "
      f"traced regulars it funded: {sum(v['n16_sample'] for f in judged for v in f['regulars_funded'].values())} in the first study's "
      f"sample, {sum(v['step2_sample'] for f in judged for v in f['regulars_funded'].values())} in step 2.")
    same_day = collections.Counter(f["first_tx_day"] for f in funders)
    for d, n in same_day.most_common():
        if n >= 2:
            w(f"First transaction on {day(d)}: {n} funders ({', '.join(N.short(f['address']) for f in funders if f['first_tx_day'] == d)}).")
    w("")
    w("Full addresses:")
    w("")
    for f in funders:
        w(f"- {N.short(f['address'])}: {f['address']}")
    w("")

    # ---------------- step 2
    w(f"## 2. Wider trace: {N.N2} regulars per group")
    w("")
    w("| group | regulars in group | traced | read errors | no SOL in first 25 transactions | with a funder | distinct funders "
      "| top three funders cover | most common funders (regulars funded) | without exchange or service funders: wallets, "
      "distinct funders, top three cover |")
    w("|" + "---|" * 10)
    site_groups = {}
    for c in N.GROUPS:
        v = f2["step2"][str(c)]
        a, b = v["all"], v["without_exchange_or_service"]
        top = ", ".join(f"{N.short(t['funder'])} {t['wallets']}" for t in a["top5"])
        w(f"| group {c}, {N.N2} traced | {fint(v['regulars_in_group'])} | {fint(v['sampled'])} | {fint(v['read_errors'])} | "
          f"{fint(v['no_sol_in_first_txs'])} | {fint(a['wallets_with_funder'])} | {fint(a['distinct_funders'])} | "
          f"{fpct(a['top3_share'])} | {top} | {fint(b['wallets_with_funder'])}, {fint(b['distinct_funders'])}, "
          f"{fpct(b['top3_share'])} |")
    w("")
    w(f"First study ({F16.N} per group), for comparison:")
    w("")
    w("| group | traced | with a funder | distinct funders | top three funders cover |")
    w("|---|---|---|---|---|")
    for key in [str(c) for c in conf] + ["core1_baseline"]:
        v = f1["cores"][key]
        lab = "group 1 first-minute buyers (baseline)" if key == "core1_baseline" else f"group {key}"
        w(f"| {lab}, {v['sampled']} traced | {fint(v['sampled'])} | {fint(v['all']['wallets_with_funder'])} | "
          f"{fint(v['all']['distinct_funders'])} | {fpct(v['all']['top3_share'])} |")
    w("")
    for c in conf:
        if c in N.GROUPS:
            v = f2["step2"][str(c)]
            a = v["all"]
            ws = s2[c]
            any_c = [x for x in ws if N.senders_of(read(x)) & creators[c]]
            first_c = [x for x in ws if N.funder_of(read(x)) in creators[c]]
            site_groups[str(c)] = {"traced": v["sampled"], "with_funder": a["wallets_with_funder"],
                                   "distinct_funders": a["distinct_funders"], "top3_share": a["top3_share"],
                                   "top_funder_regulars": a["top5"][0]["wallets"] if a["top5"] else 0,
                                   "concentrated": concentrated(a["top3_share"], a["top5"][0]["wallets"] if a["top5"] else 0),
                                   "creator_any": len(any_c), "creator_first": len(first_c),
                                   "exchange_or_service_funded": v["wallets_funded_by_exchange_or_service"]}
        else:
            v = f1["cores"][str(c)]
            site_groups[str(c)] = {"traced": v["sampled"], "with_funder": v["all"]["wallets_with_funder"],
                                   "distinct_funders": v["all"]["distinct_funders"], "top3_share": v["all"]["top3_share"],
                                   "top_funder_regulars": v["all"]["top3"][0]["wallets"] if v["all"]["top3"] else 0,
                                   "concentrated": concentrated(v["all"]["top3_share"], v["all"]["top3"][0]["wallets"] if v["all"]["top3"] else 0),
                                   "creator_any": v["wallets_with_sol_from_a_creator_in_first_txs"],
                                   "creator_first": None,
                                   "exchange_or_service_funded": None}
    # spread: first-study groups whose funding is not concentrated; also_conc: first-study groups whose funding is
    # concentrated (15 Dec, after every group was read: groups other than 16, 17 and 22 can be concentrated too)
    spread = [c for c in conf if c not in N.GROUPS and not site_groups[str(c)]["concentrated"]]
    also_conc = [c for c in conf if c not in N.GROUPS and site_groups[str(c)]["concentrated"]]
    full = [c for c in spread if site_groups[str(c)]["traced"] >= F16.N]   # the whole sample traced (15 Dec: not group 115)
    lo = min(site_groups[str(c)]["top3_share"] for c in full)
    hi = max(site_groups[str(c)]["top3_share"] for c in full)
    part = [c for c in spread if c not in full]
    notes = "; ".join(f"group {c}: {fint(site_groups[str(c)]['traced'])} regulars, all traced, "
                      f"{fint(site_groups[str(c)]['distinct_funders'])} funders" for c in part)
    w(f"Spread groups ({', '.join(map(str, spread))}): {fint(len(spread))} groups; where {F16.N} regulars were traced, top three "
      f"funders cover {fpct(lo)} to {fpct(hi)} of traced regulars" + (f" ({notes})" if notes else "") + ".")
    w("")
    w(f"Concentrated in the first study ({', '.join(map(str, also_conc)) or 'none'}): " + "; ".join(
        f"group {c}, {fint(site_groups[str(c)]['top_funder_regulars'])} of {fint(site_groups[str(c)]['with_funder'])} traced regulars "
        f"from the most common funder, top three funders cover {fpct(site_groups[str(c)]['top3_share'])}" for c in also_conc) + ".")
    w("")

    # ---------------- step 3
    w("## 3. Creator link")
    w("")
    for c in N.GROUPS:
        v = f2["step3"][str(c)]
        rows = v["creators_that_sent_sol_to_traced_regulars"]
        traced = sorted(set(s16[c]) | set(s2[c]))
        hit = {x for x in traced if N.senders_of(read(x)) & creators[c]}
        first = {x for x in traced if N.funder_of(read(x)) in creators[c]}
        sg = site_groups[str(c)]
        w(f"### Group {c}")
        w("")
        w(f"Group {c}: {fint(v['tokens_in_group'])} tokens, {fint(v['creators_of_group'])} creator wallets. Traced regulars (both samples): "
          f"{fint(v['traced_regulars'])}; received SOL from a creator of the group's tokens in their first 25 transactions: "
          f"{fint(len(hit))}; first SOL from one: {fint(len(first))}; creators that sent SOL to a traced regular: {len(rows)}.")
        w(f"Creator link, {N.N2} traced, group {c}: received SOL from a creator {fint(sg['creator_any'])}; first SOL from a "
          f"creator {fint(sg['creator_first'])}.")
        if rows:
            w("")
            w("| creator | traced regulars: first SOL from it | traced regulars: any SOL from it (first 25 transactions) | group "
              "tokens it created | token | first-minute buyers | read | first SOL from this creator | any SOL from this creator "
              "| regulars of the group among the buyers |")
            w("|" + "---|" * 10)
            for r in rows:
                for i, t in enumerate(r["tokens"]):
                    head = (f"{N.short(r['creator'])} | {fint(r['regulars_first_sol'])} | {fint(r['regulars_any_sol'])} | "
                            f"{fint(r['tokens_created_in_group'])}") if i == 0 else " | | |"
                    if t.get("status"):
                        w(f"| {head} | {N.short(t['token'])} | not read: {t['status']} | | | | |")
                        continue
                    b = t["first_minute_buyers"]
                    w(f"| {head} | {N.short(t['token'])} | {fint(b)} | {t['source']} | {fint(t['buyers_first_sol_from_creator'])} "
                      f"({fpct(t['buyers_first_sol_from_creator'] / b) if b else 'n/a'}) | {fint(t['buyers_any_sol_from_creator'])} "
                      f"({fpct(t['buyers_any_sol_from_creator'] / b) if b else 'n/a'}) | {fint(t['buyers_regulars_of_group'])} |")
            w("")
            for r in rows:
                if len(r["tokens"]) > 1:
                    tb = sum(t.get("first_minute_buyers", 0) for t in r["tokens"])
                    tf = sum(t.get("buyers_first_sol_from_creator", 0) for t in r["tokens"])
                    ta = sum(t.get("buyers_any_sol_from_creator", 0) for t in r["tokens"])
                    w(f"{N.short(r['creator'])}, its {len(r['tokens'])} group tokens together: {fint(tb)} first-minute buyers; first "
                      f"SOL from it {fint(tf)} ({fpct(tf / tb)}); any SOL from it {fint(ta)} ({fpct(ta / tb)}).")
            per = collections.Counter()
            for x in hit:
                per[x] = len(N.senders_of(read(x)) & {r["creator"] for r in rows})
            multi = [(x, n) for x, n in per.items() if n >= 5]
            for x, n in multi:
                w(f"One traced regular ({N.short(x)}) received SOL from {n} of these creators in its first 25 transactions; its "
                  f"first SOL came from {N.short(N.funder_of(read(x)))}.")
            if c == 22:
                combo = collections.Counter()
                for x in hit:
                    got = tuple(N.short(r["creator"]) for r in rows if r["creator"] in N.senders_of(read(x)))
                    combo[(N.short(N.funder_of(read(x))), got)] += 1
                w("")
                w("| first SOL from | received SOL from these creators | traced regulars |")
                w("|---|---|---|")
                for (ff, got), n in combo.most_common():
                    w(f"| {ff} | {', '.join(got)} | {fint(n)} |")
            w("")
            w("Creator addresses: " + "; ".join(f"{N.short(r['creator'])} {r['creator']}" for r in rows) + ".")
            w("Token addresses: " + "; ".join(f"{N.short(t['token'])} {t['token']}" for r in rows for t in r["tokens"]) + ".")
        w("")

    # ---------------- step 4 and the example
    w("## 4. Site")
    w("")
    w("- Each confirmed group's page has a \"Who funded the regulars\" fold (web/public/data/funding.json, written by this")
    w("  script): traced regulars, distinct funders and the top three funders' share; groups 16, 17 and 22 from step 2,")
    w(f"  the other groups from the first study. Groups whose top three funders cover under {fpct(CONCENTRATED_TOP3, 0)}, or whose "
      "most common funder funded one regular, say they were funded by many")
    w("  wallets. The creator line appears where traced regulars received SOL from a creator of the group's tokens.")
    w("- How it works: a section on the funding study and one on the fee study; the sentence on the map's starting view")
    w("  corrected (the map opens on every age).")
    w("- Result page: \"Group 1 median\" now reads \"Typical launch\". Map: opens fitted to the window; a group label flies to the group.")
    w("")
    w("## 5. Proposed home example (not applied)")
    w("")
    w("| token | group | first transaction | first-minute buyers | regulars among them | buys under $1 | median buy | first "
      "SOL from the most common funder | distinct first funders | any SOL from the token's creator |")
    w("|" + "---|" * 10)
    for e in ex["candidates"]:
        w(f"| {names.get(e['token'], '')} ({N.short(e['token'])}) | {e['group']} | {e['t0'][:10]} | {fint(e['buyers'])} | "
          f"{fint(e['regulars'])} | {fpct(e['share_buys_under_1usd'])} | ${e['median_buy_usd']:.4f} | "
          f"{fint(e['top_funder_buyers'])} ({N.short(e['top_funder'])}) | {fint(e['distinct_first_funders'])} | "
          f"{fint(e['buyers_any_sol_from_creator'])} |")
    w("")
    p = ex["candidates"][0]
    w(f"Proposed: {names.get(p['token'])} ({p['token']}), group {p['group']}. Panel title in the Goku form: "
      f"\"{names.get(p['token'])}: {fint(p['buyers'])} buyers in 60 seconds. {fint(p['regulars'])} were regulars.\" A second "
      f"line the numbers support: \"{fint(p['top_funder_buyers'])} of them got their first SOL from the same wallet.\"")
    w("Applying it needs the token in web/public/data/lookup_examples.json (analysis/lookup_examples.py) and new share images.")
    w("")
    REPORT.write_text("\n".join(L) + "\n", encoding="utf-8")

    site = {"source": "analysis/n19c_report.py from data/derived/funding.json and funding2.json; report research/funding2.md",
            "first_transactions": F16.FIRST_TXS, "groups": site_groups}
    SITE.write_text(json.dumps(site, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {REPORT} ({len(L)} lines) and {SITE}")
    print(json.dumps(site_groups, indent=0))


if __name__ == "__main__":
    main()
