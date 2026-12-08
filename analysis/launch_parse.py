"""First-minute buys of one token, from the raw chain data saved by q1_fetch.py / n1_fetch.py.

Same rules as q1b_analyze.py (research/mapproof.md, task 1):
  buyers: signers with side 'buy' in successful transactions with blockTime <= t0 + 60, plus signers that received the
      token in a transaction whose pool side only gave tokens (buys of about 0.00002 SOL that the account-rent
      adjustment leaves without a side); the token's creator is left out (the creator's own buys are summed apart).
  size (USD): the pool-side quote amount when exactly one wallet bought in the transaction, otherwise the signer's own
      quote change; SOL at the hourly CoinGecko price (data/raw/proof_cg/).
"""
import json
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import common as C  # noqa: E402
import q1_parse as P  # noqa: E402

RAW = C.RAW / "rpc"


def jload(p):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def token_record(a):
    return jload(RAW / "token" / f"{a}.json")


def tx(sig):
    d = jload(RAW / "tx" / f"{sig}.json")
    return d.get("tx") if d else None


class Price:
    def __init__(self):
        pts = []
        for p in sorted((C.RAW / "proof_cg").glob("sol_usd_*.json")):
            pts.extend((jload(p).get("body") or {}).get("prices") or [])
        pts = sorted({int(t): v for t, v in pts}.items())
        self.t = np.array([t / 1000 for t, _ in pts])
        self.v = np.array([v for _, v in pts])

    def __call__(self, ts):
        i = np.clip(np.searchsorted(self.t, ts), 1, len(self.t) - 1)
        return float(self.v[i - 1] if abs(self.t[i - 1] - ts) <= abs(self.t[i] - ts) else self.v[i])


def first_minute(a, rec, price, creator=None):
    """Returns {"buyers": set, "buys": [(wallet, usd, signer_usd or nan)], "creator_buy_usd", "small", "poolonly", "multi"}.
    creator: the corrected creator (analysis/n13_creator_fix.py); default the saved one."""
    creator = creator or rec.get("creator")
    buyers, buys, creator_buy, n_small, n_poolonly, n_multi = set(), [], 0.0, 0, 0, 0
    rows = []   # one per buy: wallet, t_offset_s, sol (None when the quote side is a stablecoin), usd, sig
    for s in rec.get("first60") or []:
        t = tx(s)
        trs = P.trades(t, a)
        pf = P.pool_flows(t, a)
        bt = (t or {}).get("blockTime") or rec["t0"]
        px = price(bt)
        b = [x for x in trs if x["side"] == "buy"]
        if pf and pf["pool_side"] == "buy":
            small = [x for x in trs if x["side"] is None and x["d_token"] > 0]
            n_small += len(small)
            b += small
        if not b and pf and pf["pool_side"] in ("buy", "both"):
            n_poolonly += 1
        if len(b) > 1:
            n_multi += 1
        for x in b:
            signer_usd = (x["stable"] if x["stable"] > 0 else x["sol"] * px) if x["side"] == "buy" else float("nan")
            if len(b) == 1 and pf and (pf["quote_sol"] > 0 or pf["quote_stable"] > 0):
                usd = pf["quote_stable"] if pf["quote_stable"] > 0 else pf["quote_sol"] * px
                sol = None if pf["quote_stable"] > 0 else pf["quote_sol"]
            else:
                usd = signer_usd if x["side"] == "buy" else 0.0
                sol = (None if x["stable"] > 0 else x["sol"]) if x["side"] == "buy" else 0.0
            if x["wallet"] == creator:
                creator_buy += usd
                continue
            buyers.add(x["wallet"])
            buys.append((x["wallet"], usd, signer_usd))
            rows.append({"wallet": x["wallet"], "t_offset_s": bt - rec["t0"], "sol": sol, "usd": usd, "sig": s})
    return {"buyers": buyers, "buys": buys, "creator_buy_usd": creator_buy, "small": n_small, "poolonly": n_poolonly,
            "multi": n_multi, "rows": rows}
