"""Fix round, part B probe: does the API expose the two sides of a pool's reserves? (part 'probe', 30/min)"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fixapi as F  # noqa: E402

POOLS = ["G88vDdm3T6G8EvSEn2wsjNusYbpMdHSAjzDUfY5nrwS8",   # pumpswap, BUFFETTCOIN / BRK.Bx
         "Fg54nkei3ovGnKZKw9UpYS6ZbMcuNAZP4s63SYEmmw4y",   # pump-fun curve, JIMBO / SOL
         "GEStS9SfDxu1Gr5SfdpNokcpxkELgxeoNbGRf7xXSJGh"]   # pumpswap, JIMBO / SOL


def main():
    cl = F.Client("probe", cap=400, rate_per_min=30)
    tests = [
        ("b_pool_plain", f"/onchain/networks/solana/pools/{POOLS[2]}", {}),
        ("b_pool_composition", f"/onchain/networks/solana/pools/{POOLS[2]}", {"include": "base_token,quote_token", "include_composition": "true"}),
        ("b_multi_composition", f"/onchain/networks/solana/pools/multi/{','.join(POOLS)}", {"include_composition": "true"}),
        ("b_pool_info", f"/onchain/networks/solana/pools/{POOLS[2]}/info", {}),
    ]
    for name, path, params in tests:
        s, b = cl.get(path, params)
        F.save_raw("probe", name, {"path": path, "params": params, "status": s, "body": b})
        print("==", name, "status", s)
        if s == 200 and isinstance(b, dict):
            data = b.get("data")
            items = data if isinstance(data, list) else [data]
            for it in items[:3]:
                if not isinstance(it, dict):
                    continue
                a = it.get("attributes") or {}
                print("  attribute keys:", sorted(a.keys()))
                for k in a:
                    if any(w in k for w in ("balance", "liquidity", "reserve", "composition", "locked")):
                        print("   ", k, "=", json.dumps(a[k])[:300])
            if b.get("included"):
                print("  included types:", [x.get("type") for x in b["included"]][:6])
        else:
            print("  ", str(b)[:300])
    cl.save()


if __name__ == "__main__":
    main()
