"""Parse a getTransaction (jsonParsed) result into per-wallet trades of one token (proof round, task 1).

Wallets considered: the transaction's signers (a trade is counted for the wallet that signed it).
For each signer w:
  d_token = change in w's balance of the token (all token accounts of that mint owned by w)
  d_sol   = change in w's lamports + fee (when w paid it) + change in w's wSOL token balance
            + rent of token accounts w gained in this tx (0.00203928 SOL each) - rent of accounts closed
  d_usd_stable = change in w's USDC + USDT balance
  buy  = d_token > 0 and (d_sol < 0 or d_usd_stable < 0); sell = d_token < 0 and (d_sol > 0 or d_usd_stable > 0)
  amounts: sol = |d_sol| for SOL-side trades, stable = |d_usd_stable| for USDC/USDT-side trades.
Tips and priority fees paid to third parties stay inside d_sol (small; stated in mapproof.md).
"""
WSOL = "So11111111111111111111111111111111111111112"
STABLES = {"EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v": "USDC", "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB": "USDT"}
RENT_SOL = 0.00203928


def _keys(tx):
    out = []
    for k in tx["transaction"]["message"]["accountKeys"]:
        out.append((k["pubkey"], bool(k.get("signer"))) if isinstance(k, dict) else (k, False))
    return out


def _bal(rows):
    d = {}
    for b in rows or []:
        amt = b.get("uiTokenAmount") or {}
        v = amt.get("uiAmount")
        if v is None:
            try:
                v = int(amt.get("amount", "0")) / 10 ** int(amt.get("decimals", 0))
            except (TypeError, ValueError):
                v = 0.0
        d[b["accountIndex"]] = (b.get("mint"), b.get("owner"), float(v))
    return d


def trades(tx, mint):
    """List of dicts {wallet, side, d_token, sol, stable, fee_payer} for signers whose token balance changed."""
    if not tx or not isinstance(tx, dict) or (tx.get("meta") or {}).get("err") is not None:
        return []
    meta = tx["meta"]
    keys = _keys(tx)
    pre, post = _bal(meta.get("preTokenBalances")), _bal(meta.get("postTokenBalances"))
    out = []
    for i, (w, signer) in enumerate(keys):
        if not signer:
            continue
        dt_tok = dws = dst = 0.0
        new = closed = 0
        for idx in set(pre) | set(post):
            m, o, _ = post.get(idx) or pre.get(idx)
            if o != w:
                continue
            a = pre.get(idx, (None, None, 0.0))[2]
            b = post.get(idx, (None, None, 0.0))[2]
            if m == mint:
                dt_tok += b - a
            elif m == WSOL:
                dws += b - a
            elif m in STABLES:
                dst += b - a
            if idx in post and idx not in pre:
                new += 1
            elif idx in pre and idx not in post:
                closed += 1
        if abs(dt_tok) <= 0:
            continue
        lam = (meta["postBalances"][i] - meta["preBalances"][i]) / 1e9
        fee = meta.get("fee", 0) / 1e9 if i == 0 else 0.0
        d_sol = lam + fee + dws + (new - closed) * RENT_SOL
        side = None
        if dt_tok > 0 and (d_sol < 0 or dst < 0):
            side = "buy"
        elif dt_tok < 0 and (d_sol > 0 or dst > 0):
            side = "sell"
        # USD value later: stable if the trade moved USDC/USDT, else sol x SOL price
        out.append({"wallet": w, "side": side, "d_token": dt_tok, "sol": abs(d_sol) if side else 0.0,
                    "stable": abs(dst) if side else 0.0, "fee_payer": i == 0})
    return out


def pool_flows(tx, mint):
    """Pool-side view of one transaction: for every NON-signer owner whose balance of the token changed, the change in
    the token and in its quote side (wSOL + its own lamports, USDC + USDT). Pools, bonding curves and pool authorities
    hold both sides, so the sum of |quote change| over them is the quote volume that passed through the token's pools
    (multi-hop routes included). Returns {"owners": n, "d_token_pools": x, "quote_sol": s, "quote_stable": u,
    "pool_side": "buy"/"sell"/"both"/None}."""
    if not tx or not isinstance(tx, dict) or (tx.get("meta") or {}).get("err") is not None:
        return None
    meta = tx["meta"]
    keys = _keys(tx)
    kidx = {k: i for i, (k, _) in enumerate(keys)}
    signers = {k for k, s in keys if s}
    pre, post = _bal(meta.get("preTokenBalances")), _bal(meta.get("postTokenBalances"))
    by_owner = {}
    for idx in set(pre) | set(post):
        m, o, _ = post.get(idx) or pre.get(idx)
        if o is None or o in signers:
            continue
        a = pre.get(idx, (None, None, 0.0))[2]
        b = post.get(idx, (None, None, 0.0))[2]
        d = by_owner.setdefault(o, [0.0, 0.0, 0.0])
        if m == mint:
            d[0] += b - a
        elif m == WSOL:
            d[1] += b - a
        elif m in STABLES:
            d[2] += b - a
    qs = qu = dt_tok = 0.0
    sides = set()
    n = 0
    for o, (tk, ws, st) in by_owner.items():
        if abs(tk) <= 0:
            continue
        lam = 0.0
        if o in kidx:
            i = kidx[o]
            lam = (meta["postBalances"][i] - meta["preBalances"][i]) / 1e9
        if abs(ws + lam) <= 0 and abs(st) <= 0:
            continue                      # moved the token without a quote side: not a pool (e.g. a plain transfer)
        n += 1
        qs += abs(ws + lam)
        qu += abs(st)
        dt_tok += tk
        sides.add("buy" if tk < 0 else "sell")   # pool gave tokens = someone bought
    return {"owners": n, "d_token_pools": dt_tok, "quote_sol": qs, "quote_stable": qu,
            "pool_side": None if not sides else (sides.pop() if len(sides) == 1 else "both")}


def fee_payer(tx):
    try:
        return _keys(tx)[0][0]
    except (KeyError, IndexError, TypeError):
        return None


def first_incoming_sol(tx, wallet):
    """(source, sol) of the first SOL transfer into wallet in this tx (parsed system transfers, outer then inner),
    else the account with the largest lamport decrease when wallet's lamports went up; (None, 0) if none."""
    if not tx or not isinstance(tx, dict):
        return None, 0.0
    ins = list(tx["transaction"]["message"].get("instructions") or [])
    for grp in (tx.get("meta") or {}).get("innerInstructions") or []:
        ins.extend(grp.get("instructions") or [])
    for x in ins:
        p = x.get("parsed") if isinstance(x, dict) else None
        if isinstance(p, dict) and p.get("type") in ("transfer", "transferWithSeed", "createAccount") and x.get("program") == "system":
            info = p.get("info") or {}
            dst = info.get("destination") or info.get("newAccount")
            if dst == wallet and info.get("lamports"):
                return info.get("source"), info["lamports"] / 1e9
    meta = tx.get("meta") or {}
    keys = [k for k, _ in _keys(tx)]
    if wallet in keys:
        i = keys.index(wallet)
        gain = meta["postBalances"][i] - meta["preBalances"][i]
        if gain > 0:
            deltas = [(meta["postBalances"][j] - meta["preBalances"][j], keys[j]) for j in range(len(keys)) if j != i]
            lo = min(deltas, default=(0, None))
            if lo[0] < 0:
                return lo[1], gain / 1e9
    return None, 0.0
