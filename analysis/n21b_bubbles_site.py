"""Who funded them: the per-token bubble files for the result page and research/bubbles.md. No API or RPC calls.
Reads data/derived/bubbles_trace.json (analysis/n21_bubbles_trace.py) and the saved wallet reads. Run after
analysis/n20_token_funding.py: it marks the traced tokens in web/public/data/token_funding.json (bubbles: true).

Drawn per token (owner's brief, 10 Dec 2026):
- one bubble per first-minute buyer, area proportional to its first-minute buy in USD with a floor (radius R_MIN), capped;
- one larger bubble per funder that sent the first SOL to 2 or more of the token's buyers, a thin line to each;
  funders of a single buyer are not drawn;
- the token's creator as its own bubble, with lines to the buyers it sent SOL to (in their first 25 transactions); when the
  creator is also a drawn funder, it is drawn once, as the creator;
- a force layout computed here (links pull buyers to their funder, bubbles do not overlap, a weak pull to the middle),
  deterministic (seed 21), saved as x and y so the page only draws.
Caption: the larger of "<k> of <n> buyers got their first SOL from one wallet." and "<k> of <n> buyers were sent SOL by the
token's creator." (ties: the funder line), when that count is 2 or more and at least 10% of the buyers; otherwise
"Funded by many wallets: <d> different funders for <n> buyers." (or, with no funder found for any buyer, "No first SOL found
for the <n> buyers in their first 25 transactions.").
"""
import collections
import json
import math
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import n19_funding2 as N  # noqa: E402
from n7_facts import fint, fpct  # noqa: E402

WEB = C.ROOT / "web" / "public" / "data"
OUTDIR = WEB / "bubbles"
REPORT = C.ROOT / "research" / "bubbles.md"
W = 760
R_MIN, R_MAX, USD_AT_10 = 2.6, 11.0, 25.0   # buyer radius floor and cap; a $25 buy draws radius 10
R_SCALE_MAX = 1.1   # positions may spread to fill the width; bubbles grow at most this much
ITER = 320
KEY_SHARE_MIN = 0.10   # a caption names one wallet only when it funded (or the creator sent SOL to) this share of buyers


def buyer_r(usd):
    if usd is None or not (usd > 0):
        return R_MIN
    return float(min(R_MAX, max(R_MIN, 10.0 * math.sqrt(usd / USD_AT_10))))


def hub_r(n):
    return float(min(42.0, 7.0 + 2.0 * math.sqrt(n)))


def layout(nodes, links, seed):
    """nodes: [{r, k}], links: [(i, j)] -> xy array (n, 2) in a W-wide box, and the box height."""
    rng = np.random.default_rng(seed)
    n = len(nodes)
    r = np.array([x["r"] for x in nodes])
    hub = np.array([x["k"] != "b" for x in nodes])
    pos = rng.normal(0, 140, size=(n, 2))
    hubs = np.where(hub)[0]
    for a, i in enumerate(hubs):                       # hubs start on a ring, buyers near their hub
        ang = 2 * math.pi * a / max(1, len(hubs))
        pos[i] = [220 * math.cos(ang), 150 * math.sin(ang)] if len(hubs) > 1 else [0, 0]
    owner = {}
    for i, j in links:
        owner.setdefault(i, j)
    for i, j in owner.items():
        pos[i] = pos[j] + rng.normal(0, 30, size=2)
    li = np.array([l[0] for l in links], dtype=int) if links else np.zeros(0, dtype=int)
    lj = np.array([l[1] for l in links], dtype=int) if links else np.zeros(0, dtype=int)
    linked = np.zeros(n, dtype=bool)
    linked[li] = True
    for it in range(ITER):
        alpha = 1.0 - it / ITER
        # links: spring to the hub's rim
        if len(li):
            d = pos[lj] - pos[li]
            dist = np.linalg.norm(d, axis=1) + 1e-6
            rest = r[li] + r[lj] + 10
            f = ((dist - rest) / dist * 0.08 * alpha)[:, None] * d
            np.add.at(pos, li, f * 0.9)
            np.add.at(pos, lj, -f * 0.1)
        # hubs repel each other
        if len(hubs) > 1:
            hp = pos[hubs]
            dd = hp[:, None, :] - hp[None, :, :]
            dist = np.linalg.norm(dd, axis=2) + 1e-6
            push = (1800.0 / dist ** 2 * alpha)[:, :, None] * dd / dist[:, :, None]
            np.fill_diagonal(push[:, :, 0], 0)
            np.fill_diagonal(push[:, :, 1], 0)
            pos[hubs] += push.sum(axis=1)
        # gentle pull to the middle (unlinked buyers more, so they form a ring around the rest)
        pos -= pos * np.where(hub, 0.012, np.where(linked, 0.004, 0.012))[:, None] * alpha
        # no overlaps
        dd = pos[:, None, :] - pos[None, :, :]
        dist = np.linalg.norm(dd, axis=2) + 1e-6
        need = r[:, None] + r[None, :] + 1.5
        over = np.clip(need - dist, 0, None)
        np.fill_diagonal(over, 0)
        move = (over / dist * 0.5)[:, :, None] * dd
        pos += move.sum(axis=1) * np.where(hub, 0.25, 1.0)[:, None]
    lo = (pos - r[:, None]).min(axis=0)
    hi = (pos + r[:, None]).max(axis=0)
    pad = 28
    span = np.maximum(hi - lo, 1)
    k = min((W - 2 * pad) / span[0], 3.0)   # positions fill the width (at most three times the simulated spacing)
    xy = (pos - lo) * k + pad
    h = int(math.ceil(max(span[1] * k + 2 * pad + 16, 260)))
    xy[:, 0] += max(0, (W - (span[0] * k + 2 * pad)) / 2)
    xy[:, 1] += max(0, (h - (span[1] * k + 2 * pad + 16)) / 2)
    return xy, h, k


def main():
    with C.Step("n21b_bubbles_site"):
        tr = json.loads((C.DER / "bubbles_trace.json").read_text(encoding="utf-8"))
        names = {}
        try:
            import pandas as pd
            t = pd.read_parquet(C.DER / "tokens.parquet", columns=["token_address", "name"])
            names = dict(zip(t["token_address"], t["name"]))
        except Exception:
            pass
        # regulars each funder funded across all traced tokens (distinct wallets)
        reg_by_funder = collections.defaultdict(set)
        for tok in tr["tokens"]:
            for row in tok["rows"]:
                if row["funder"] and row["regular"]:
                    reg_by_funder[row["funder"]].add(row["wallet"])
        OUTDIR.mkdir(parents=True, exist_ok=True)
        summary = []
        for tok in tr["tokens"]:
            rows = tok["rows"]
            n = len(rows)
            cr = tok["creator"]
            fc = collections.Counter(r["funder"] for r in rows if r["funder"])
            drawn = {f for f, c in fc.items() if c >= 2}
            creator_any = sum(1 for r in rows if r["buyer_sol_from_creator"])
            creator_first = sum(1 for r in rows if cr and r["funder"] == cr)
            top = sorted(fc.items(), key=lambda kv: (-kv[1], kv[0]))[0] if fc else (None, 0)
            nodes, links = [], []
            for r in rows:
                nodes.append({"k": "b", "id": r["wallet"], "r": buyer_r(r["usd"]), "reg": bool(r["regular"]),
                              "usd": r["usd"]})
            hub_ix = {}
            show_creator = bool(cr) and (creator_any > 0 or cr in drawn)
            if show_creator:
                hub_ix[cr] = len(nodes)
                nodes.append({"k": "c", "id": cr, "r": hub_r(max(creator_any, fc.get(cr, 0))), "n": creator_any,
                              "first": creator_first})
            for f in sorted(drawn, key=lambda x: (-fc[x], x)):
                if f in hub_ix:
                    continue
                fr = [r for r in rows if r["funder"] == f]
                hub_ix[f] = len(nodes)
                nodes.append({"k": "f", "id": f, "r": hub_r(fc[f]), "n": fc[f],
                              "nreg": sum(1 for r in fr if r["regular"]), "regAll": len(reg_by_funder[f]),
                              "fromCreator": bool(fr and fr[0]["funder_sol_from_creator"])})
            seen = set()
            for i, r in enumerate(rows):
                if r["funder"] in hub_ix and r["funder"] != cr:
                    links.append((i, hub_ix[r["funder"]]))
                if show_creator and (r["buyer_sol_from_creator"] or r["funder"] == cr):
                    if (i, hub_ix[cr]) not in seen:
                        links.append((i, hub_ix[cr]))
                        seen.add((i, hub_ix[cr]))
            xy, h, k = layout(nodes, links, seed=21)
            for node, (x, y) in zip(nodes, xy):
                node["x"], node["y"] = round(float(x), 1), round(float(y), 1)
                node["r"] = round(node["r"] * min(k, R_SCALE_MAX), 2)
                if node.get("usd") is not None:
                    node["usd"] = round(node["usd"], 6)
            key = max(top[1], creator_any)
            if key >= 2 and key >= KEY_SHARE_MIN * n:
                caption = (f"{fint(top[1])} of {fint(n)} buyers got their first SOL from one wallet." if top[1] >= creator_any
                           else f"{fint(creator_any)} of {fint(n)} buyers were sent SOL by the token's creator.")
            elif fc:
                caption = f"Funded by many wallets: {fint(len(fc))} different funders for {fint(n)} buyers."
            else:
                caption = f"No first SOL found for the {fint(n)} buyers in their first 25 transactions."
            doc = {"token": tok["token"], "buyers": n, "distinct_funders": len(fc), "funders_drawn": len(drawn),
                   "funders_single": sum(1 for r in rows if r["funder"] and fc[r["funder"]] == 1),
                   "no_funder": sum(1 for r in rows if not r["funder"]), "top_funder_buyers": top[1],
                   "creator_any": creator_any, "caption": caption, "w": W, "h": h, "nodes": nodes,
                   "links": [list(l) for l in links]}
            (OUTDIR / f"{tok['token']}.json").write_text(json.dumps(doc, separators=(",", ":")), encoding="utf-8")
            summary.append({"token": tok["token"], "core_id": tok["core_id"], "buyers": n, "traced": tok["traced"],
                            "top": top[1], "distinct": len(fc), "drawn": len(drawn), "creator_any": creator_any,
                            "creator_first": creator_first,
                            "funders_from_creator": len({r["funder"] for r in rows if r["funder_sol_from_creator"]}),
                            "caption": caption})
        # mark the traced tokens for the page
        tf_path = WEB / "token_funding.json"
        tf = json.loads(tf_path.read_text(encoding="utf-8"))
        have = {x["token"] for x in summary}
        missing = sorted(have - set(tf["tokens"]))
        for t in tf["tokens"]:
            tf["tokens"][t]["bubbles"] = t in have
        tf_path.write_text(json.dumps(tf, separators=(",", ":")) + "\n", encoding="utf-8")
        C.save_json("token_funding.json", tf)

        # ---------------- report
        led = json.loads((C.DER / "rpc_calls_bubbles.json").read_text(encoding="utf-8"))
        tot_b = sum(x["buyers"] for x in summary)
        tot_t = sum(x["traced"] for x in summary)
        L = ["# Who funded them: first-minute buyers of 100 tokens traced to their first-SOL funder (10 Dec 2026)", "",
             "Scripts: analysis/n21_bubbles_trace.py (trace), analysis/n21b_bubbles_site.py (layout, site files, this report).",
             "Outputs: data/derived/bubbles_trace.json; web/public/data/bubbles/<token>.json (one per token); the traced tokens",
             "marked in web/public/data/token_funding.json. Numbers only; no interpretation.", "",
             "## Selection", "",
             "Tokens with a saved first minute and 2 or more first-minute buyers. The brief asked for 40 from group 17, 30 from",
             "group 16, 20 from group 22 and 10 from groups with spread funding. Group 17 has 30 tokens with a saved first minute,",
             "so all 30 were taken and the 10 it could not supply came from group 22 (all 30 of its tokens). Group 16: all 30.",
             "Spread groups (3, 5, 9, 15, 39, 56): Goku plus 9 at random (seed 21). Port, Rob and MarsCoin are included.", "",
             "## Coverage and calls", "",
             f"Tokens: {len(summary)}. First-minute buyers: {fint(tot_b)} (one row per token and buyer); traced (first "
             f"{tr['rule']['first_transactions']} transactions read): {fint(tot_t)} ({fpct(tot_t / tot_b)}). Funder reads with an "
             f"error: {fint(tr['funder_read_errors'])}.",
             f"Solana RPC calls: {fint(led['calls'])} in data/derived/rpc_calls_bubbles.json (budget 30,000; wallets already read "
             f"by the funding studies cost nothing); HTTP 429 answers: {fint(led.get('rate_limited', 0))}. CoinGecko calls: 0.",
             f"Tokens in the site's funding file without a bubble file: {len(missing)}.", "",
             "## Per group", "",
             "| group | tokens | first-minute buyers | buyers whose first SOL came from their token's most common funder | tokens "
             "with a funder of 2+ buyers | tokens whose creator sent SOL to a buyer |", "|---|---|---|---|---|---|"]
        by = collections.defaultdict(list)
        for x in summary:
            by[x["core_id"]].append(x)
        for c in sorted(by):
            xs = by[c]
            b = sum(x["buyers"] for x in xs)
            tp = sum(x["top"] for x in xs)
            L.append(f"| group {c} | {len(xs)} | {fint(b)} | {fint(tp)} ({fpct(tp / b)}) | {sum(1 for x in xs if x['drawn'])} | "
                     f"{sum(1 for x in xs if x['creator_any'])} |")
        L += ["", "## Per token", "",
              "| token | group | buyers | traced | first SOL from the most common funder | distinct funders | funders drawn "
              "(2+ buyers) | sent SOL by the token's creator | first SOL from the creator | funders sent SOL by the creator | "
              "caption |", "|---|---|---|---|---|---|---|---|---|---|---|"]
        for x in sorted(summary, key=lambda x: (x["core_id"], -x["buyers"], x["token"])):
            L.append(f"| {names.get(x['token']) or ''} ({N.short(x['token'])}) | {x['core_id']} | {fint(x['buyers'])} | "
                     f"{fint(x['traced'])} | {fint(x['top'])} | {fint(x['distinct'])} | {fint(x['drawn'])} | "
                     f"{fint(x['creator_any'])} | {fint(x['creator_first'])} | {fint(x['funders_from_creator'])} | {x['caption']} |")
        L += ["", "Token addresses: " + "; ".join(f"{N.short(x['token'])} {x['token']}" for x in summary) + ".", ""]
        REPORT.write_text("\n".join(L) + "\n", encoding="utf-8")
        print(f"files {len(summary)}; buyers {tot_b}, traced {tot_t}; missing from token_funding {len(missing)}")


if __name__ == "__main__":
    main()
