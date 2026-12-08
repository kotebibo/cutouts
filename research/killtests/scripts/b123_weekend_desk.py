"""TEST B steps 1-3 (CoinGecko Analyst API). Run with ../.venv python (needs tzdata via pandas).

B1  List tokenized stocks on Solana, take the 20 with the most volume:
    /rwas/list?asset_type=stock                      -> all stock RWAs
    /rwas/markets?asset_type=stock&order=volume_desc  -> stock RWAs with tokenized market data
    /rwas/{id}?tokens=true                            -> each RWA's tokens and their platforms
    keep tokens with a `solana` platform address (one row per Solana mint)
    /onchain/networks/solana/tokens/multi/{<=50 mints} -> Solana onchain 24h volume (volume_usd.h24)
    rank mints by volume_usd.h24, take top 20.
B2  For each mint: /onchain/networks/solana/tokens/{mint}/ohlcv/hour?aggregate=1&limit=1000
    paged back with before_timestamp until 1 Jul 2026 00:00 UTC (default: hours with no swaps are skipped).
B3  For each Sunday from 5 Jul 2026 to the last Sunday before today: is there an hourly candle starting
    at 17:00 America/New_York (the hour before 18:00) with volume > 0?  Token x weekend table.
"""
import datetime as dt
import json
import sys
from zoneinfo import ZoneInfo

sys.path.insert(0, __file__.rsplit("\\", 1)[0] if "\\" in __file__ else __file__.rsplit("/", 1)[0])
from cg_common import ROOT, cg_get, save  # noqa: E402

NY = ZoneInfo("America/New_York")
START_UTC = dt.datetime(2026, 7, 1, tzinfo=dt.timezone.utc)
failures = []


def note_fail(step, path, status, body):
    failures.append({"step": step, "endpoint": path, "status": status,
                     "error": body if isinstance(body, str) else json.dumps(body)[:400]})


def b1():
    counts = {}
    s, stocks = cg_get("/rwas/list", {"asset_type": "stock"})
    save("b1/rwas_list_stock.json", {"status": s, "body": stocks})
    if s != 200:
        note_fail("B1", "/rwas/list?asset_type=stock", s, stocks)
        stocks = []
    counts["stock_rwas_in_rwas_list"] = len(stocks)

    markets, page = [], 1
    while True:
        params = {"asset_type": "stock", "order": "volume_desc", "per_page": 250, "page": page}
        s, body = cg_get("/rwas/markets", params)
        save(f"b1/rwas_markets_stock_p{page}.json", {"status": s, "body": body})
        if s != 200:
            note_fail("B1", f"/rwas/markets?asset_type=stock&order=volume_desc&per_page=250&page={page}", s, body)
            break
        if not body:
            break
        markets.extend(body)
        if len(body) < 250:
            break
        page += 1
    counts["stock_rwas_with_tokenized_market_data"] = len(markets)

    rows = []
    for m in markets:
        rid = m.get("id")
        s, body = cg_get(f"/rwas/{rid}", {"tokens": "true"})
        save(f"b1/rwa/{rid}.json", {"status": s, "body": body})
        if s != 200:
            note_fail("B1", f"/rwas/{rid}?tokens=true", s, body)
            continue
        for t in body.get("tokens") or []:
            mint = (t.get("platforms") or {}).get("solana")
            if mint:
                rows.append({"rwa_id": rid, "rwa_symbol": m.get("symbol"), "token_id": t.get("id"),
                             "token_symbol": t.get("symbol"), "token_name": t.get("name"),
                             "issuer": (t.get("issuer_details") or {}).get("name"), "mint": mint})
    seen, uniq = set(), []
    for r in rows:
        if r["mint"] not in seen:
            seen.add(r["mint"])
            uniq.append(r)
    counts["stock_rwas_with_a_solana_token"] = len({r["rwa_id"] for r in uniq})
    counts["solana_stock_token_mints"] = len(uniq)

    vol = {}
    for i in range(0, len(uniq), 50):
        chunk = [r["mint"] for r in uniq[i:i + 50]]
        path = "/onchain/networks/solana/tokens/multi/" + ",".join(chunk)
        s, body = cg_get(path)
        save(f"b1/tokens_multi_{i // 50}.json", {"status": s, "body": body})
        if s != 200:
            note_fail("B1", f"/onchain/networks/solana/tokens/multi/<{len(chunk)} mints, chunk {i // 50}>", s, body)
            continue
        for d in body.get("data") or []:
            a = d.get("attributes") or {}
            try:
                vol[a.get("address")] = float((a.get("volume_usd") or {}).get("h24") or 0)
            except (TypeError, ValueError):
                vol[a.get("address")] = 0.0
    counts["mints_returned_by_onchain_tokens_multi"] = len(vol)
    for r in uniq:
        r["solana_volume_usd_h24"] = vol.get(r["mint"])
    ranked = sorted([r for r in uniq if r["solana_volume_usd_h24"] is not None],
                    key=lambda r: r["solana_volume_usd_h24"], reverse=True)
    top = ranked[:20]
    save("b1/solana_stock_tokens_all.json", uniq)
    save("b1/top20.json", top)
    return counts, top


def b2(top):
    start_ts = int(START_UTC.timestamp())
    out = {}
    for r in top:
        mint, candles, before, calls = r["mint"], {}, None, 0
        while True:
            params = {"aggregate": 1, "limit": 1000, "currency": "usd"}
            if before:
                params["before_timestamp"] = before
            path = f"/onchain/networks/solana/tokens/{mint}/ohlcv/hour"
            s, body = cg_get(path, params)
            calls += 1
            save(f"b2/{r['token_symbol']}_{mint[:6]}_call{calls}.json", {"status": s, "params": params, "body": body})
            if s != 200:
                note_fail("B2", f"{path}?{'&'.join(f'{k}={v}' for k, v in params.items())}", s, body)
                break
            lst = (((body or {}).get("data") or {}).get("attributes") or {}).get("ohlcv_list") or []
            if not lst:
                break
            for c in lst:
                candles[int(c[0])] = c
            oldest = min(int(c[0]) for c in lst)
            if oldest <= start_ts or calls >= 10:
                break
            before = oldest - 1
        kept = {ts: c for ts, c in candles.items() if ts >= start_ts}
        out[mint] = kept
        r["hourly_candles_since_1_jul"] = len(kept)
        r["first_candle_utc"] = (dt.datetime.fromtimestamp(min(kept), dt.timezone.utc).isoformat()
                                 if kept else None)
        r["ohlcv_calls"] = calls
    return out


def sundays(today):
    d = dt.date(2026, 7, 1)
    d += dt.timedelta(days=(6 - d.weekday()) % 7)
    while d < today:
        yield d
        d += dt.timedelta(days=7)


def b3(top, ohlcv, today):
    weeks = list(sundays(today))
    table = []
    for r in top:
        candles = ohlcv.get(r["mint"], {})
        row = {"token": f"{r['token_symbol']} ({r['issuer']})", "mint": r["mint"]}
        for sun in weeks:
            h = dt.datetime(sun.year, sun.month, sun.day, 17, 0, tzinfo=NY)
            ts = int(h.timestamp())
            c = candles.get(ts)
            row[sun.isoformat()] = "yes" if (c and float(c[5] or 0) > 0) else "no"
        table.append(row)
    per_week = {s.isoformat(): sum(1 for row in table if row[s.isoformat()] == "yes") for s in weeks}
    n15 = sum(1 for v in per_week.values() if v >= 15)
    return weeks, table, per_week, n15


def main():
    today = dt.date.today()
    counts, top = b1()
    ohlcv = b2(top) if top else {}
    weeks, table, per_week, n15 = b3(top, ohlcv, today) if top else ([], [], {}, 0)
    result = {"run_date": today.isoformat(), "b1_counts": counts, "top20": top,
              "b3_weekends": [w.isoformat() for w in weeks], "b3_table": table,
              "b3_yes_per_weekend": per_week, "b3_weekends_with_at_least_15_yes": n15,
              "failures": failures}
    save("b_weekend_desk_result.json", result)
    print(json.dumps({k: result[k] for k in ("b1_counts", "b3_yes_per_weekend",
                                              "b3_weekends_with_at_least_15_yes")}, indent=1))
    print("top20:", [(r["token_symbol"], r["issuer"], round(r["solana_volume_usd_h24"] or 0),
                      r.get("hourly_candles_since_1_jul"), r.get("first_candle_utc")) for r in top])
    print("failures:", len(failures))
    for f in failures[:30]:
        print(" ", f)


if __name__ == "__main__":
    main()
