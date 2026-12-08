"""Fix round, part A probe: token-level vs pool-level daily OHLCV on graduated pump-fun tokens (counted in part 'probe')."""
import datetime as dt
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fixapi as F  # noqa: E402

CASES = [  # token, bonding-curve (listing) pool, pumpswap pool
    ("5Bqnv7Wtp9FyFDv7DNiVFpDM5ZPrNxe9ZnbNtNLQpump", "NsikRQQTBxyRYtJ6FZ5gndV4tTirWFZtrDQYTCTZ4PF", "G88vDdm3T6G8EvSEn2wsjNusYbpMdHSAjzDUfY5nrwS8"),
    ("CaJY5b6NjusLhrLBgNQKZKPRcaCH5YoCMuEExfa4pump", "4NAsT3MQyk7HsPWtHcm1ryosfJy2uTwH4ciKp83Aqnya", "ZBY3uAEsRaMWdavi4NE37itDZwbYTUZgygo89pkuQjF"),
    ("HSjStsku3vmfsW3coezpkb3B2vHXNYSYQzymX4Zmpump", "Fg54nkei3ovGnKZKw9UpYS6ZbMcuNAZP4s63SYEmmw4y", "GEStS9SfDxu1Gr5SfdpNokcpxkELgxeoNbGRf7xXSJGh"),
]


def summ(b):
    lst = (((b or {}).get("data") or {}).get("attributes") or {}).get("ohlcv_list") if isinstance(b, dict) else None
    if not lst:
        return {"candles": 0}
    days = sorted(dt.datetime.fromtimestamp(c[0], dt.timezone.utc).strftime("%m-%d") for c in lst)
    return {"candles": len(lst), "first": days[0], "last": days[-1], "vol_total": round(sum(c[5] for c in lst), 1),
            "by_day": {dt.datetime.fromtimestamp(c[0], dt.timezone.utc).strftime("%m-%d"): round(c[5], 1) for c in sorted(lst)[-6:]},
            "meta_base": ((b.get("meta") or {}).get("base") or {}).get("symbol"), "meta_quote": ((b.get("meta") or {}).get("quote") or {}).get("symbol")}


def main():
    cl = F.Client("probe", cap=400, rate_per_min=30)
    out = []
    for tok, curve, swap in CASES:
        row = {"token": tok}
        for name, path in (("token_level", f"/onchain/networks/solana/tokens/{tok}/ohlcv/day"),
                           ("curve_pool", f"/onchain/networks/solana/pools/{curve}/ohlcv/day"),
                           ("pumpswap_pool", f"/onchain/networks/solana/pools/{swap}/ohlcv/day")):
            s, b = cl.get(path, {"limit": 1000, "currency": "usd"})
            F.save_raw("probe", f"a_{name}_{tok[:8]}", {"path": path, "status": s, "body": b})
            row[name] = {"status": s, **(summ(b) if s == 200 else {"error": str(b)[:120]})}
        out.append(row)
        print(json.dumps(row, indent=1))
    cl.save()


if __name__ == "__main__":
    main()
