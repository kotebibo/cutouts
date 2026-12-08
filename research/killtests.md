# Kill tests: raw results

Run 2 December 2026. This file reports counts and failures only. Scripts and raw responses are in `research/killtests/`.

**API key:** `D:\gecko\.env` does not exist, so the key was read from `D:\gecko\.env.local` (`COINGECKO_API_KEY`). It was sent only as the `x-cg-pro-api-key` header and never printed. A scan of every file under `research/killtests/` found 0 files containing it. Nothing was committed (`D:\gecko` is not a git repository). The key's `/key` endpoint reported a 500 requests/minute rate limit and 500,000 monthly calls.

---

## TEST A: Callout Receipts

### A1. Fetch Pump.fun callouts

**Docs read:** `github.com/BankkRoll/pumpfun-apis`, folder `captures/2026-06-17/` (captured 17 June 2026, repo last pushed 17 June 2026). Copies are in `killtests/vendor/`.

**Callout endpoints in the docs:**
- On host `https://advanced-api-v2.pump.fun`: `/callout/leaderboard?limit=`, `/callout/list/{listId}`, `/callout/top/{topId}`.
- `/callouts?_rsc=` and `/callouts/leaderboard?_rsc=`.
- The example cURL calls all send `Authorization: Bearer <token>`.
- The docs do not say what `listId` and `topId` are.

**Fields in the documented response schema.** These come from the docs, not from data received:
- Each callout has `calloutId`, `userId`, `coinMint` (token address), `createdAt` (ms timestamp), `calloutPrice`, `marketCap`, `multiple`, `maxPriceSol` and `peakTimestamp`.
- Leaderboard entries also have `primaryWallet` and `wallets[]`.
- The repo README says the captures are "scrubbed of auth, wallet, session, and personal data".

**Requests made** (no auth header, 1.1 s apart; script `killtests/scripts/a1_pumpfun_callouts.py`):

| # | Request | HTTP | Response |
|---|---|---|---|
| 1 | `GET https://advanced-api-v2.pump.fun/callout/leaderboard?limit=100` (documented host) | 530 | Cloudflare error 1016 "Origin DNS error": "Cloudflare is unable to resolve the origin DNS for this domain", `retryable: false` |
| 2 | `GET https://frontend-api-v3.pump.fun/callout/leaderboard?limit=100` (another server listed in the same spec) | 400 | `"Validation failed (uuid is expected)"` |
| 3 | `GET https://advanced-indexer.pump.fun/callout/leaderboard?limit=100` (another server listed in the same spec) | 404 | `"Internal server error"` |

**Not requested:**
- `/callout/list/{listId}` and `/callout/top/{topId}`, because no `listId` or `topId` values were available.
- `/callouts?_rsc=` and `/callouts/leaderboard?_rsc=`, because they need an `_rsc` value and a Bearer token.

No 401, 403 or 429 was received. Probing stopped after these 3 requests.

| Item | Result |
|---|---|
| Worked without login | No. No request returned callouts. |
| Callouts returned | 0 |
| Date range | n/a |
| Callouts with caller wallet / token address / timestamp | n/a (0 callouts) |

### A2. Five callouts against the CoinGecko API

**Not run:** 0 of 5. A1 returned no callouts, so none were available to pick. No CoinGecko calls were made for A2.

| Callout | Pool + 1-min OHLCV | Caller wallet trades | Failure |
|---|---|---|---|
| 1–5 | not run | not run | No input callouts (A1 returned 0) |

---

## TEST B: Weekend desk

Script: `killtests/scripts/b123_weekend_desk.py`. **Failed API calls: 0.**

### B1. Tokenized stocks on Solana, top 20 by volume

**How they were found:**

| Step | Endpoint | Count |
|---|---|---|
| All stock RWAs | `GET /rwas/list?asset_type=stock` | 1,581 |
| Stock RWAs with tokenized market data | `GET /rwas/markets?asset_type=stock&order=volume_desc&per_page=250&page=1..4` | 842 |
| Tokens of each RWA, kept if they have a `solana` platform address | `GET /rwas/{id}?tokens=true` (842 calls) | 642 RWAs, 913 Solana mints |
| Solana 24h volume per mint (50 mints per call) | `GET /onchain/networks/solana/tokens/multi/{mints}` | 913 of 913 mints returned |
| Ranking | Sorted by `volume_usd.h24` (Solana onchain, 24h, taken at run time). Top 20 kept. | 20 |

| # | Token | Issuer | RWA id | Solana mint | Solana 24h volume (USD) |
|---|---|---|---|---|---|
| 1 | spcx (SpaceX) | Backpack Securities | spacex | SPCXxcqXj6e5dJDVNovHN8744zkbhM2bYudU45BimGb | 20,770,759 |
| 2 | nvdax | xStocks | nvidia | Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh | 13,898,309 |
| 3 | mu (Micron) | Backpack Securities | micron-technology | MUxEsUKSMACyw5fZf68wxf5FLnZVhtU9CwH8uNNGay1 | 6,867,759 |
| 4 | tslax | xStocks | tesla | XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB | 6,219,758 |
| 5 | ttwo (Take-Two) | Backpack Securities | take-two-interactive-software | TTWofwAge91oFhZs7kpQdyrVRkmevgM88xijGvQFbKo | 4,697,516 |
| 6 | nvda (Nvidia) | Backpack Securities | nvidia | NVDAVuiB7hwd3m5Wa1JuHNovPaPG6BH1QNztbKFxNjv | 4,033,378 |
| 7 | skhy (SK Hynix) | Backpack Securities | sk-hynix | SKHYhSjuRWHgikq8eRKbtBbpABgJSkd7ytQV14i9EQ3 | 3,751,746 |
| 8 | amznx | xStocks | amazon | Xs3eBt7uRfJX8QUs4suhyU8p2M6DoUDrJyWBa8LLZsg | 3,697,904 |
| 9 | crclx | xStocks | circle-internet-group | XsueG8BtpquVJX9LVLLEGuViXUungE6WmK5YZ3p3bd1 | 2,458,286 |
| 10 | antx (Anthropic) | xStocks | anthropic | XsYzw7XHj8K2WHeoeNQVyevMmzjzXfcJ8tQ4FmdN1DL | 1,996,344 |
| 11 | googlx | xStocks | alphabet-class-a | XsCPL9dNWBMvFtTmwcCA5v3xWPSMEBCszbQdiLLq6aN | 1,800,796 |
| 12 | djt (Trump Media) | Backpack Securities | trump-media-technology-group | DJTu7vi8norVzdVAffgvb39VP7wjKeTsgaMBJrzfxvoF | 1,639,111 |
| 13 | spcxx (SpaceX) | xStocks | spacex | Xs3oZwbHvqis4NYcf4YKWmEia2eC84wSiVrcYcTqpH8 | 1,380,772 |
| 14 | mstrx | xStocks | microstrategy | XsP7xzNPvEHS1m6qfanPUGjNmdnmsLKEoNAnHjdxxyZ | 1,011,078 |
| 15 | tsla (Tesla) | Backpack Securities | tesla | TSLAqBbv4CNCnzWFeB7LmydAyEiNMJtve7DYKLpdK4S | 912,259 |
| 16 | mstr (Strategy) | Backpack Securities | microstrategy | MSTRdWXMeZxdE8osAQy3fA4rvTY5rgummDSMEx6U7Nz | 821,469 |
| 17 | aaplx | xStocks | apple | XsbEhLAtcf6HdfpFZ5xEMdqW8nfAvcsP5bdudRLJzJp | 570,885 |
| 18 | qubt (Quantum Computing) | Backpack Securities | quantum-computing | QUBTAD8C9bMU9LvmMNgKPhrmBGbHvxpu6vfWQtThxxw | 562,848 |
| 19 | metax | xStocks | meta-platforms | Xsa62P5mvPszXL1krVUnU5ar38bBSVcWAB6fmPCo5Zu | 540,746 |
| 20 | sndk (Sandisk) | Backpack Securities | sandisk | SNDKbwMUQvZhnLnxLduradgLHG5KrPuKwpnrkkGRhfH | 540,108 |

### B2. Hourly OHLCV, 1 July 2026 to today

**Endpoint:** `GET /onchain/networks/solana/tokens/{mint}/ohlcv/hour?aggregate=1&limit=1000&currency=usd`, paged back with `before_timestamp` until 1 Jul 2026 00:00 UTC.
- Per the docs, this endpoint uses the token's most liquid pool, and hours with no swaps are skipped (`include_empty_intervals` was left at its default, false).
- **Result:** 20 of 20 tokens returned data. 0 calls failed. 70 OHLCV calls were made in total.

| Token | Hourly candles since 1 Jul | First candle (UTC) |
|---|---|---|
| spcx | 3,440 | 2026-07-01 00:00 |
| nvdax | 3,668 | 2026-07-01 00:00 |
| mu | 3,210 | 2026-07-01 00:00 |
| tslax | 3,664 | 2026-07-01 00:00 |
| ttwo | 2,749 | 2026-08-06 13:00 |
| nvda | 895 | 2026-10-23 18:00 |
| skhy | 2,930 | 2026-07-11 01:00 |
| amznx | 3,227 | 2026-07-01 00:00 |
| crclx | 3,693 | 2026-07-01 00:00 |
| antx | 291 | 2026-11-19 18:00 |
| googlx | 3,399 | 2026-07-01 00:00 |
| djt | 1,621 | 2026-09-22 02:00 |
| spcxx | 3,287 | 2026-07-01 00:00 |
| mstrx | 3,608 | 2026-07-01 00:00 |
| tsla | 898 | 2026-10-20 19:00 |
| mstr | 2,696 | 2026-07-28 13:00 |
| aaplx | 3,413 | 2026-07-01 01:00 |
| qubt | 763 | 2026-10-12 21:00 |
| metax | 3,202 | 2026-07-01 07:00 |
| sndk | 3,385 | 2026-07-01 00:00 |

8 of the 20 tokens have their first candle after 1 July 2026: ttwo, nvda, skhy, antx, djt, tsla, mstr and qubt.

### B3. Trade in the hour before Sunday 18:00 New York time

**Definition of Y:**
- Y means an hourly candle exists that starts at 17:00 America/New_York on that Sunday, with volume > 0. That is 21:00 UTC under EDT and 22:00 UTC under EST, from 1 Nov.
- Candle timestamps were checked to be hour starts: every timestamp mod 3600 is 0.

**Weekends covered:** the 22 Sundays from 5 Jul to 29 Nov 2026.

| token | 07-05 | 07-12 | 07-19 | 07-26 | 08-02 | 08-09 | 08-16 | 08-23 | 08-30 | 09-06 | 09-13 | 09-20 | 09-27 | 10-04 | 10-11 | 10-18 | 10-25 | 11-01 | 11-08 | 11-15 | 11-22 | 11-29 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| spcx (Backpack Securities) | N | N | Y | Y | Y | Y | N | N | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| nvdax (xStocks) | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| mu (Backpack Securities) | Y | Y | N | Y | Y | Y | N | Y | Y | Y | Y | Y | Y | N | Y | Y | Y | Y | Y | Y | N | Y |
| tslax (xStocks) | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| ttwo (Backpack Securities) | N | N | N | N | N | Y | Y | Y | Y | Y | Y | Y | Y | Y | N | N | Y | Y | Y | Y | Y | Y |
| nvda (Backpack Securities) | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | Y | Y | Y | Y | Y | Y |
| skhy (Backpack Securities) | N | Y | N | N | Y | Y | N | Y | Y | Y | N | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| amznx (xStocks) | Y | N | N | N | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | N | N | Y | N | Y | Y |
| crclx (xStocks) | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| antx (xStocks) | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | Y | Y |
| googlx (xStocks) | Y | N | N | N | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| djt (Backpack Securities) | N | N | N | N | N | N | N | N | N | N | N | N | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| spcxx (xStocks) | Y | N | Y | N | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| mstrx (xStocks) | Y | N | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| tsla (Backpack Securities) | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | Y | Y | Y | Y | Y | Y |
| mstr (Backpack Securities) | N | N | N | N | Y | Y | Y | Y | Y | Y | N | Y | N | Y | Y | Y | Y | Y | Y | N | Y | Y |
| aaplx (xStocks) | Y | N | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| qubt (Backpack Securities) | N | N | N | N | N | N | N | N | N | N | N | N | N | N | N | Y | N | Y | N | Y | N | Y |
| metax (xStocks) | N | Y | Y | N | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | N | Y | Y | Y | Y | Y |
| sndk (Backpack Securities) | N | Y | N | N | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |
| **tokens with Y** | 9 | 7 | 8 | 7 | 14 | 15 | 12 | 14 | 15 | 15 | 13 | 15 | 15 | 15 | 15 | 16 | 16 | 18 | 18 | 17 | 18 | 20 |

**Weekends with at least 15 tokens marked Y: 14 of 22.**

### B4. ES=F hourly bars on Sunday evening (yfinance)

**Call:** `yf.download("ES=F", period="730d", interval="1h")` with yfinance 1.8.0. Script: `killtests/scripts/b4_es_futures.py`.
- **Returned:** 13,741 bars, from 2024-07-11 00:00 to 2026-12-01 16:00 New York time.
- **"Sunday evening bar":** any bar starting on that Sunday between 18:00 and 23:59 America/New_York.

| Sunday | ES=F bars 18:00–23:59 NY | 18:00 bar present | tokens with Y (B3) |
|---|---|---|---|
| 2026-07-05 | 6 | yes | 9 |
| 2026-07-12 | 6 | yes | 7 |
| 2026-07-19 | 6 | yes | 8 |
| 2026-07-26 | 6 | yes | 7 |
| 2026-08-02 | 6 | yes | 14 |
| 2026-08-09 | 6 | yes | 15 |
| 2026-08-16 | 6 | yes | 12 |
| 2026-08-23 | 6 | yes | 14 |
| 2026-08-30 | 6 | yes | 15 |
| 2026-09-06 | 0 | no | 15 |
| 2026-09-13 | 6 | yes | 13 |
| 2026-09-20 | 6 | yes | 15 |
| 2026-09-27 | 6 | yes | 15 |
| 2026-10-04 | 6 | yes | 15 |
| 2026-10-11 | 6 | yes | 15 |
| 2026-10-18 | 6 | yes | 16 |
| 2026-10-25 | 6 | yes | 16 |
| 2026-11-01 | 6 | yes | 18 |
| 2026-11-08 | 6 | yes | 18 |
| 2026-11-15 | 6 | yes | 17 |
| 2026-11-22 | 6 | yes | 18 |
| 2026-11-29 | 6 | yes | 20 |

**Weekends with Sunday evening ES=F bars: 21 of 22.** 2026-09-06 has 0 bars.

---

## Files

- `killtests/scripts/`
  - `a1_pumpfun_callouts.py`: A1.
  - `b123_weekend_desk.py`: B1–B3.
  - `b4_es_futures.py`: B4.
  - `cg_common.py`: CoinGecko helper; reads the key and never logs it.
  - `make_tables.py`: builds the tables and runs the key scan.
- `killtests/raw/pumpfun/`: A1 response bodies and `request_log.json`.
- `killtests/raw/b1/`: the RWA list, markets pages, 842 `/rwas/{id}` responses, `tokens/multi` responses, `solana_stock_tokens_all.json` (all 913 Solana mints with 24h volume) and `top20.json`.
- `killtests/raw/b2/`: every OHLCV response, one file per call.
- `killtests/raw/`
  - `b_weekend_desk_result.json`: combined B1–B3 output.
  - `b3_table.csv` and `b3_table.md`.
  - `es_f_1h_730d.csv`, `b4_es_sunday.json` and `b4_table.md`.
  - `b123_stdout.txt`.
- `killtests/vendor/`: copies of the pumpfun-apis capture docs and the CoinGecko doc pages used.
- `killtests/.venv/`: a local Python venv with yfinance, used for the B scripts.
