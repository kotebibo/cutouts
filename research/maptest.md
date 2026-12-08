# Token map feasibility test

Run 2026-12-01 23:08 UTC (Step 1 start). This file reports numbers only; it does not interpret them.
All figures are generated from the raw files by `maptest/scripts/write_report.py`.
The CoinGecko key was read from `D:\gecko\.env.local` and sent only as a request header. It is not in any output file.

## Step 1: Sample of 2,000 tokens

**Exclusion list:**
- `GET /coins/categories/list` (1 call) found the category `stablecoins`.
- `GET /coins/markets?vs_currency=usd&category=stablecoins&per_page=250&page=1..2` (2 calls) returned 313 coin IDs.
- `GET /coins/list?include_platform=true` (1 call) gave their Solana addresses. With the wSOL mint `So111…112` added, that makes **66 excluded addresses**. Native SOL is not an SPL token.

**Pool source:** `GET /onchain/pools/megafilter`
- Filters: `networks=solana`, `pool_created_hour_min=h`, `pool_created_hour_max=h+6`, `sort=pool_created_at_desc`, `include=base_token,quote_token,dex`, `page=1`.
- Windows: h = 168, 174, …, 2154, which gives **332 six-hour age windows from 7 to 90 days**.
- No volume, liquidity or other filters were applied.
- **Pages:** 1 per window (332 calls). All 332 windows returned a full page of 20 pools, 6,640 pools in total. Page 2 was not needed.

**Picking candidates:**
- Each pool's candidate token is its base token, or its quote token if the base token is excluded.
- Up to 8 random candidates were taken per window (Python `random`, seed 42), skipping any token already taken.
- Result: **2,655 candidates**.

**First-pool check:**
- `GET /onchain/networks/solana/tokens/multi/{50 addresses}?include=top_pools` (54 calls).
- First pool = the earliest `pool_created_at` among the sampled pool and the token's returned top pools.
- 109 candidates had a first pool outside 7–90 days and were dropped; 2,546 remained.
- A random **2,000** of those were kept (seed 42).
- In 69 of the 2,000, the first pool is an earlier pool than the sampled one.

**Step 1 API calls:** 390 (HTTP 429: 0; failures: 0).

**Spread by first-pool age:** min 7.0 days, max 89.75 days. Tokens per 6-hour window: 2–8, across 332 windows.

| First-pool age | Tokens |
|---|---|
| 7-14 days | 176 |
| 14-21 days | 165 |
| 21-30 days | 218 |
| 30-45 days | 358 |
| 45-60 days | 364 |
| 60-75 days | 347 |
| 75-90 days | 372 |

**Spread by DEX of the sampled pool** (GeckoTerminal DEX id; launchpad bonding curves appear as their own DEX, e.g. `pump-fun`, `meteora-dbc`, `raydium-launchlab`):

| DEX | Tokens |
|---|---|
| pump-fun | 802 |
| pumpswap | 749 |
| meteora-damm-v2 | 142 |
| raydium | 93 |
| stonkfun | 54 |
| raydium-clmm | 52 |
| meteora-dbc | 36 |
| meteora | 26 |
| raydium-launchlab | 23 |
| orca | 9 |
| moonshot | 4 |
| manifest | 4 |
| hadron | 1 |
| moonit | 1 |
| metadao | 1 |
| letsbonk-fun | 1 |
| bags-fm | 1 |
| fluxbeam | 1 |

**`launchpad_details` in the tokens/multi response:**
- Present for 1,748 of 2,000 tokens.
- Of those, 798 show `graduation_percentage` = 100.

**Spread by 24h volume** (`volume_usd.h24` from tokens/multi at sampling time):

| 24h volume (USD) | Tokens |
|---|---|
| 0 | 1505 |
| <100 | 260 |
| 100-1k | 109 |
| 1k-10k | 52 |
| 10k-100k | 41 |
| >=100k | 33 |

## Step 2: Wallets

**Calls:**
- `GET /onchain/networks/solana/tokens/{address}/top_traders?traders=50&include_address_label=true`
- `GET /onchain/networks/solana/tokens/{address}/top_holders?holders=40`
- Default sort for both. Global limit of 180 calls/minute across 4 threads.
- Every response is saved in `maptest/raw/traders/` and `maptest/raw/holders/`.

| Item | Value |
|---|---|
| Tokens | 2,000 |
| Tokens that returned traders (≥1 trader) | 1,995 |
| Tokens that returned holders (≥1 holder) | 1,892 |
| Tokens that returned both | 1,888 |
| Tokens that returned neither | 1 |
| top_traders outcomes | ok: 1995, http_500: 2, http_404: 2, http_-1: 1 |
| top_holders outcomes | ok: 1892, empty: 108 (empty = HTTP 200 with `data: []`) |
| Total calls in Step 2 | 4,002 (4,000 data calls + 2 `/key` calls) |
| HTTP 429 received | 0 |
| Wall-clock time | 1536.1 s |
| `/key` before | total monthly calls 1,331, remaining 498,669 of 500,000 |
| `/key` after | total monthly calls 5,318, remaining 494,682 |

## Step 3: Non-person addresses and hubs

**Distinct addresses (traders ∪ holders):** 79,542

**Label values returned by the API** (number of distinct addresses carrying each value; fields `name`, `label` and `type` for traders, `label` for holders):

| Field = value | Addresses | Dropped |
|---|---|---|
| `holders.label=LP` | 2191 | yes |
| `traders.type=other` | 7 | no |
| `traders.label=on X` | 6 | no |
| `holders.label=on X` | 5 | no |
| `holders.label=1` | 2 | no |
| `traders.name=kadenox` | 1 | no |
| `holders.label=Wallet 3` | 1 | no |
| `holders.label="PoorGoat_" on Fomo` | 1 | no |
| `holders.label=Mayhem Trading Agent` | 1 | no |
| `traders.name=jijo_exe` | 1 | no |
| `holders.label="ansemconzimp" on Pump.fun` | 1 | no |
| `holders.label=Pool Authority` | 1 | yes |
| `traders.name=@samsrepx` | 1 | no |
| `holders.label=samsrep` | 1 | no |
| `traders.label=samsrep` | 1 | no |
| `traders.name=PainCrypt0` | 1 | no |
| `holders.label=JADAWGS on X` | 1 | no |
| `traders.name=Cented7` | 1 | no |
| `traders.name=notdecu` | 1 | no |
| `traders.type=meme` | 1 | no |
| `traders.name=god.sol` | 1 | no |
| `traders.name=bandit` | 1 | no |

**Drop rule:**
- An address is dropped if any of its labels contains one of: lp, pool, amm, liquidity, vault, authority, program, contract, router, exchange, cex.
- Dropped by label: **2,192** addresses.
- A separate check found 0 addresses equal to a pool address returned in Step 1, so none were dropped on that basis.

**Hubs:** wallets on more than 1% of the 2,000 sampled tokens, i.e. on more than 20 tokens, counted after the label drop. **191 hubs.**

**The 30 most frequent addresses** (before any drop):

| # | Address | Tokens | As trader | As holder | Labels | Dropped by label | Hub |
|---|---|---|---|---|---|---|---|
| 1 | `AgmLJBMDCqWynYnQiPCuj9ewsNNsBJXyzoUhD9LJzN51` | 560 | 559 | 1 | — | no | yes |
| 2 | `64fcNUtAAockLpMJZ1DudHCMHJhLRBmgrmGvbrwmQzQw` | 522 | 522 | 0 | — | no | yes |
| 3 | `8psNvWTrdNTiVRNzAgsou9kETXNJm2SXZyaKuJraVRtf` | 461 | 5 | 459 | — | no | yes |
| 4 | `FHpcNSe6tb2n15bAdq4BkeYWGyZKFD7yLYrH92ng7wCT` | 436 | 436 | 0 | — | no | yes |
| 5 | `HLnpSz9h2S4hiLQ43rnSD9XkcUThA7B8hQMKmDaiTLcC` | 322 | 0 | 322 | — | no | yes |
| 6 | `62qc2CNXwrYqQScmEdiZFFAnJR262PxWEuNQtxfafNgV` | 255 | 0 | 255 | — | no | yes |
| 7 | `sssssDdMNAWKingjpEojkTNdVuZrBe7FsJLaGtexe7d` | 216 | 216 | 1 | — | no | yes |
| 8 | `5YxQFdt3Tr9zJLvkFccqXVUwhdTWJQc1fFg2YPbxvxeD` | 211 | 0 | 211 | — | no | yes |
| 9 | `A7hAgCzFw14fejgCp387JUJRMNyz4j89JKnhtKU8piqW` | 208 | 0 | 208 | — | no | yes |
| 10 | `FhVo3mqL8PW5pH5U2CN4XE33DokiyZnUwuGpH2hmHLuM` | 202 | 0 | 202 | holders.label=Pool Authority | yes | no |
| 11 | `omegoMAe1AMY5MFKQQr3JwXVy8F4eCvmBAfcpo8XAfq` | 200 | 200 | 0 | — | no | yes |
| 12 | `ssssswdk4RR8HqkE3uwUWzDbd6mXFTTPjcXBKNzQ57E` | 188 | 187 | 2 | — | no | yes |
| 13 | `kiwiC4pg5mC4N5AhpXc4Av3V6oV7Sn2p3CqB7NeHbJJ` | 168 | 31 | 162 | — | no | yes |
| 14 | `sobLmyY3kjTYqk2r7Ui18PC6YzHUBDaD2tk6PPNAv4o` | 166 | 1 | 166 | — | no | yes |
| 15 | `BM9CcyErJcu2mjrFvUsRRrD3snGeHDDVirJLvL6EjvMN` | 165 | 0 | 165 | — | no | yes |
| 16 | `27HFmP7ccLadGswvQfvea4o3juLw75cPF4V6jWpHM3MX` | 159 | 57 | 133 | — | no | yes |
| 17 | `BUkpShoEWRiPckdFs3kzYGjBPfUhL6G39ufo84QeogPP` | 151 | 150 | 1 | — | no | yes |
| 18 | `6Gfahmxqn1VfJE1rZ3JsDZdztUKMc4F8bjR9pfu1XhWZ` | 147 | 0 | 147 | — | no | yes |
| 19 | `7VtfL8fvgNfhz17qKRMjzQEXgbdpnHHHQRh54R9jP2RJ` | 147 | 0 | 147 | — | no | yes |
| 20 | `FWsW1xNtWscwNmKv6wVsU1iTzRN6wmmk3MjxRP5tT7hz` | 146 | 0 | 146 | — | no | yes |
| 21 | `7hTckgnGnLQR6sdH7YkqFTAA7VwTfYFaZ6EhEsU3saCX` | 144 | 0 | 144 | — | no | yes |
| 22 | `AVmoTthdrX6tKt4nDjco2D775W2YK3sDhxPcMmzUAmTY` | 140 | 0 | 140 | — | no | yes |
| 23 | `G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP` | 139 | 0 | 139 | — | no | yes |
| 24 | `9rPYyANsfQZw3DnDmKE3YCQF5E8oD89UXoHn9JFEhJUz` | 138 | 0 | 138 | — | no | yes |
| 25 | `GpMZbSM2GgvTKHJirzeGfMFoaZ8UR2X7F4v8vHTvxFbL` | 136 | 0 | 136 | — | no | yes |
| 26 | `5KXDF6QnqhBj72hDtJNkkpFaQVUfbFXNybMsp3DiK6tD` | 133 | 104 | 48 | — | no | yes |
| 27 | `Fs9RN3wAsuJKPbTmtX5eek1bhW5krNH8RkQxkFAtgNfR` | 130 | 67 | 81 | — | no | yes |
| 28 | `7jUQAoDfjdqdMVSReQDc3CACWsaEjEuNz7g2VSB6FbHx` | 122 | 20 | 121 | — | no | yes |
| 29 | `EHAAiTxcdDwQ3U4bU6YcMsQGaekdzLS3B5SmYo46kJtL` | 122 | 0 | 122 | — | no | yes |
| 30 | `5eHhjP8JaYkz83CWwvGU2uMUXefd3AazWGx4gpcuEEYD` | 116 | 0 | 116 | — | no | yes |

## Step 4: Overlap

**Common settings:**
- Label-dropped addresses are excluded in both runs.
- A wallet's tokens = the tokens where it is a top trader or a top holder.
- All shares use **2,000 tokens** as the denominator.

### a. Wallet counts

| | Hubs kept | Hubs removed |
|---|---|---|
| Distinct wallets | 77,350 | 77,159 |
| On 2+ tokens | 12,290 | 12,099 |
| On 5+ tokens | 1,968 | 1,777 |
| On 20+ tokens | 197 | 6 |

### b. Token links (two tokens linked if they share at least N wallets)

Groups = connected components with 2 or more tokens.

| N | Condition | Linked pairs | Tokens with ≥1 link | Groups | 10 largest group sizes | Largest group / all tokens |
|---|---|---|---|---|---|---|
| 2 | hubs kept | 237,223 | 1,786 (89.3%) | 7 | 1773, 3, 2, 2, 2, 2, 2 | 88.6% |
| 2 | hubs removed | 10,431 | 1,585 (79.2%) | 19 | 1498, 34, 10, 8, 3, 3, 3, 3, 3, 2 | 74.9% |
| 3 | hubs kept | 111,443 | 1,632 (81.6%) | 9 | 1612, 4, 3, 3, 2, 2, 2, 2, 2 | 80.6% |
| 3 | hubs removed | 4,133 | 1,359 (68.0%) | 47 | 1182, 27, 24, 10, 8, 5, 5, 4, 4, 4 | 59.1% |
| 5 | hubs kept | 33,451 | 1,372 (68.6%) | 29 | 1275, 25, 11, 4, 4, 4, 3, 3, 3, 2 | 63.7% |
| 5 | hubs removed | 1,435 | 754 (37.7%) | 152 | 139, 38, 19, 18, 17, 16, 14, 12, 12, 12 | 7.0% |

### c. Chance comparison, N = 3

**Shuffle method:**
- 20 degree-preserving shuffles per condition, using the curveball algorithm.
- Each shuffle makes 50,000 trades between random token pairs (seeds 1000–1019).
- Every wallet's token count and every token's wallet count are kept exactly, with no duplicate edges.

| | Hubs kept | Hubs removed |
|---|---|---|
| Real linked pairs | 111,443 | 4,133 |
| Shuffled, mean of 20 | 62,148.7 | 53.5 |
| Shuffled, min–max | 58,986–64,688 | 37–67 |

### d. Traders only vs holders only, N = 3

The hub list from the combined data is used for both rows.

| Wallet set | Condition | Linked pairs | Tokens with ≥1 link | Groups | 10 largest group sizes | Largest group / all tokens |
|---|---|---|---|---|---|---|
| traders only | hubs kept | 48,340 | 1,534 (76.7%) | 25 | 1458, 12, 8, 5, 4, 3, 3, 3, 3, 3 | 72.9% |
| traders only | hubs removed | 3,579 | 1,277 (63.8%) | 64 | 1039, 24, 13, 12, 12, 11, 10, 8, 8, 5 | 51.9% |
| holders only | hubs kept | 32,421 | 849 (42.4%) | 27 | 785, 7, 4, 3, 3, 3, 3, 3, 2, 2 | 39.2% |
| holders only | hubs removed | 316 | 205 (10.2%) | 61 | 17, 15, 9, 9, 9, 6, 6, 6, 5, 5 | 0.9% |

## Step 5: Five groups (N = 3, hubs removed)

Excluded because they hold more than half of all tokens: groups of size 1182.
The next 5 largest groups are listed below.

**Field sources:**
- `GET /onchain/networks/solana/tokens/{address}/info`, 1 call per group token, all HTTP 200: name, `developer_address`, `launchpad_details`.
- Creation date = the first-pool date from Step 1.
- "Launchpad" shows `launchpad_details` when the API returned it; otherwise "—". The DEX of the sampled pool is shown alongside.

### Group 1: 27 tokens

**Developer addresses:**
- 27 of 27 tokens have a `developer_address`, with 20 distinct values.
- Most common: `Gieu7AF93WmJDTLtMtaYviaRBp5SJcgz8E9MVyQyoUcq` on 3 tokens; `AQH3tTnQEdtVARSkrmq3ZNUsN72e3zxYHzFDUHEBMQ91` on 3 tokens; `6oLnbTefYwQCsM9PawZoUgboLU2v15N69TVx2KyNQt2N` on 2 tokens.
- **Shared wallets** (on 2 or more tokens of this group): 275.

| Token address | Name | First pool created (UTC) | Sampled-pool DEX | Launchpad | Developer address |
|---|---|---|---|---|---|
| `CHLeom6u5pgz5vsEFnUDvCBXiWMpbKLAeaerD4G5GoSt` | memestock | 2026-09-05 10:57 | pumpswap | — | `6oLnbTefYwQCsM9PawZoUgboLU2v15N69TVx2KyNQt2N` |
| `FuZCNE33RRzq6P92LcwhwgFdfZpg2C6sukoGqXJubyKT` | Trumpcoin | 2026-09-05 11:10 | pumpswap | — | `6oLnbTefYwQCsM9PawZoUgboLU2v15N69TVx2KyNQt2N` |
| `44oK5dctjwH6Fcu25t3ZozMZrQoGuTT3mKQWJXcBABaV` | Starlink | 2026-09-05 23:06 | pumpswap | — | `CsEbMsn1N8GE7fbEi3JpFwyAsm5XuZ6gM41yTWggEQ5Z` |
| `GnX5u5igPecppGAmBEWgHQpMrFfNnNjkQ3XSq3NteK6s` | Zwifhat | 2026-09-06 23:05 | pumpswap | — | `eK5q5tU7Mz3mXjjT3cRrMtJLNVhs96QEoCWmxKDMBXT` |
| `FTB9nu2Eum1LT9ddeD4s9RyczMUz4CZbgV7LokYybTQF` | Be like Jacob | 2026-09-09 05:11 | pumpswap | — | `5ivdBzaWYhS3VqAyr1UDnYvShQNxJ7aVFb5suqDvn15C` |
| `24FF1Zx9Da7NA2CLgFafCXHjsJK9LhEBhkMz4tcWbJwh` | Strategic American Protocol | 2026-10-03 03:06 | meteora-damm-v2 | graduation 100.0%, completed | `CRFZQ2DfqUWusN4PfRMtXRardS789Ae1wKwzD62xWjvo` |
| `53ZWEiB557knfPXiMvYNLuYVgKvTaJqvdqcUYYTeKoTt` | Kim Jong Un Coin | 2026-11-01 16:56 | meteora-damm-v2 | graduation 100.0%, completed | `JDJf2cCdN4wj6AhTKGu8a8NiVkD1Hg6HcydvmesKri8g` |
| `4Ym4djSvARPhyaTTXBBfNBa1wcpp1UdUw6TwKcYWMJ5V` | Agent Wormhole | 2026-11-01 17:07 | meteora-damm-v2 | graduation 100.0%, completed | `JDJf2cCdN4wj6AhTKGu8a8NiVkD1Hg6HcydvmesKri8g` |
| `9umgUGvuvXMbG8XKVNpjUSkUp1i7d4TCYtX67fSurLKi` | Dacity Coin | 2026-11-01 22:47 | meteora-damm-v2 | graduation 100.0%, completed | `9692i53tgzAEVYmbrL5U7ThRtyhaRetnkZHVZ4FSQLBT` |
| `FShJeGTLv8hJQRby5aXcy1Ckn3kMYoD3GDCnGLrNETSX` | Ninja Trickery | 2026-11-01 23:03 | meteora-damm-v2 | graduation 100.0%, completed | `6qRYjpuedkjda7qYKqjBQZedsnL1ceuR42rb72beVVDF` |
| `62jbedT5CQQXAXUJbJUQUftM9DikcyRVRPNHYHuJ3HqZ` | Warcoin | 2026-11-02 10:58 | meteora-damm-v2 | graduation 100.0%, completed | `Gieu7AF93WmJDTLtMtaYviaRBp5SJcgz8E9MVyQyoUcq` |
| `6XGcfARY7pgAUEUtPYkGyGjWYjk5mq7DfB143ALosjWi` | Hoodfellas | 2026-11-02 11:03 | meteora-damm-v2 | graduation 100.0%, completed | `2NZRznKvB7VKo2MbNNzpxRTSwJPQzYbUhhVmPbxLqMLJ` |
| `Bp48K6Pf7iLiEyWTsRb6jXW7G8GgSwH7bQVV753Yn58w` | The Otter | 2026-11-02 16:51 | meteora-damm-v2 | graduation 100.0%, completed | `2S4uZoYvphQYoKYG8BzWm1zUxoM74SLWy42wRfFzuV2w` |
| `Bopw7HHyDNGhKERBnvxUvWbBXwUssmXMHxFPnizC84Qo` | Percolator | 2026-11-03 05:00 | meteora-damm-v2 | graduation 100.0%, completed | `AQH3tTnQEdtVARSkrmq3ZNUsN72e3zxYHzFDUHEBMQ91` |
| `EX2yhqmjgiyDAscqLszvvxB3L44qCnEGbeWRjofYRYTo` | Percolator | 2026-11-03 05:01 | meteora-damm-v2 | graduation 100.0%, completed | `AQH3tTnQEdtVARSkrmq3ZNUsN72e3zxYHzFDUHEBMQ91` |
| `BtPv86vVPzxjUY1DuYeQWBs1qEjWV4htudStvBtqQVT` | TikTok | 2026-11-03 05:07 | meteora-damm-v2 | graduation 100.0%, completed | `HD6zChqShwR74MVeWArZVQojC1JijAELheaGdPzogqYm` |
| `GYgyoKAPsrzoCDWKEBzLfRcdLQ4XakuC2zBk1yFET2fx` | Anonymous inu | 2026-11-03 11:01 | meteora-damm-v2 | graduation 100.0%, completed | `Gieu7AF93WmJDTLtMtaYviaRBp5SJcgz8E9MVyQyoUcq` |
| `5AsfuV67hDvmNoxxNHhcAXeorXxVN93hqucLgmfjr6cv` | Anonymous inu | 2026-11-03 11:02 | meteora-damm-v2 | graduation 100.0%, completed | `Gieu7AF93WmJDTLtMtaYviaRBp5SJcgz8E9MVyQyoUcq` |
| `DpvEx1xw4Js83M7Rp598hvh9UkQ7oNi7eAcnVCFJGqyF` | Liquidititty Pair | 2026-11-03 11:04 | meteora-damm-v2 | graduation 100.0%, completed | `986DkJj24LU3qyPBcdKeJ1AZayNKpBU9fZxNKP567Hw1` |
| `8PpAbSoU3rbFBfnX4jA9fJa59ArPjXaXWZBoyCDUhtBL` | $2500 And A Dream | 2026-11-03 17:02 | meteora-damm-v2 | graduation 100.0%, completed | `FtN3BqCpBHNsDpacwFkcmndSumvQ1QUAzWQ3J6vK6HnA` |
| `7BvnVZMsvdZx5M3orABrZUJcrbhPxgE36xZRLjSrBL8o` | CLAWD | 2026-11-03 22:55 | meteora-damm-v2 | graduation 100.0%, completed | `ChXDPjRp5Afeatir11ShVQ3mSvUH4UaCWUcSFDSE3tTw` |
| `9Bzgcc6UdgfXpTggDpdugpYRs4uQzVa5gsdhqyvLY47j` | Abdul El-Sayed | 2026-11-03 23:03 | meteora-damm-v2 | graduation 100.0%, completed | `DdKzYJv8UYhmTTDDVjY7pFPuhcrVSn2fjWGDh1UpQE8F` |
| `BnzipzTLf1QG7jgVx5GtfXXkZRgJjVL5pz3FXvmeGtMx` | Abdul El-Sayed | 2026-11-03 23:04 | meteora-damm-v2 | graduation 100.0%, completed | `DdKzYJv8UYhmTTDDVjY7pFPuhcrVSn2fjWGDh1UpQE8F` |
| `BoQedxWLD1TnSBWaFfHurAdfLne4iSwMeB89a1Mkt6Ps` | Abdul El-Sayed | 2026-11-03 23:07 | meteora-damm-v2 | graduation 100.0%, completed | `37JhkixYQEDCz25oxMZq5LisF1tZejUf6vHFJULjYzKi` |
| `8KuAoBYg6GeZfkKNTVLsjk4MSpre3HNWh1K8pMH9YaZe` | Abdul El-Sayed | 2026-11-03 23:08 | meteora-damm-v2 | graduation 100.0%, completed | `BRYi9trGn73JfxCvFD6kCRakE13K9KrsuMhADRyiShQA` |
| `HZ5bh2PmwZHWwRNPJt56VtpkxdZB4WPwu2mxNoHwUaGo` | Ram Altman | 2026-11-04 10:47 | meteora-damm-v2 | graduation 100.0%, completed | `AQH3tTnQEdtVARSkrmq3ZNUsN72e3zxYHzFDUHEBMQ91` |
| `5oPd9RT8xPakaDRswH54SCEZ54bqCj9k3nHwSyrvPBv6` | Agent Wormhole | 2026-11-04 16:58 | meteora-damm-v2 | graduation 100.0%, completed | `4pEuoYB3pokgG3oF3TqH3KfmD5ctw1U5fsBEKYDYaJAW` |

<details><summary>Shared wallets of group 1 (275)</summary>

| Wallet | Tokens in this group | Tokens in the whole sample |
|---|---|---|
| `3tuZR2WYWMAsnFgWeeS2dVore1yvS751pJTXSS1gc9iy` | 11 | 11 |
| `HcKazRBb8hvHcXqazvZj55rjJFdUCB2wGVqZU34UfWDH` | 11 | 11 |
| `87K44SxUoMv4JRaFW6gGGvfrEa5ws7Hu4fR19JKTg7wh` | 10 | 10 |
| `ACMHBGLyEp7JEm4xDfphwdRNZ5xeYPrkkZvYcKmKPLin` | 10 | 10 |
| `Epny8qrR43i48yJBJCpJqKgJ3c7PASFM8xmTVhQhJyTr` | 10 | 10 |
| `GdoKH2VE982TW1NqnndYbzebw3HggoTBpAzzJQ8Y3CFQ` | 10 | 10 |
| `H9n3oZ3LwTxM9Ys6itkmpcmQubA7NX1EixxJft3AwznK` | 10 | 10 |
| `2GCUH5eQApRumPueHEjSaymxPWTcG9RRnFiZTTbFku1S` | 9 | 9 |
| `5D94pMcEUML3ZRAShxchURZYQzrSe5YsrdD5yzWJM3kr` | 9 | 9 |
| `5r7JsKEnKsJp2qF7EqHnqUxL4MhZJy3x5JGwy3VjAQv1` | 9 | 9 |
| `6F62qw63Py3aEknDsFGxu6bFBKU5agP3PsrM4AKgUahK` | 9 | 9 |
| `6QJffqSC9BY9R4TvtoTKXGZFdyhyFjyYxiXSVyBXG1dN` | 9 | 9 |
| `6mkSpsHu3YKVfvrTzYzgujx1mKxBygbhy9L37q9D15m9` | 9 | 9 |
| `7Cih7KUn7f5V9Tuo2JgXHWdEQM94MNfuicwsG1gvDyhJ` | 9 | 9 |
| `9R5cJjzQHAZbtCGpZTdDQrRBdF1U1Kk2jL8K8Ki1vNYQ` | 9 | 9 |
| `Aronbksy4grfLz5pdoyLFq87oQZxE7hMYdZTnHdR2J6q` | 9 | 9 |
| `CJR3j2vpYQNEavFih8ZoBExC95vzDvRkS1NDZAczkexz` | 9 | 9 |
| `CnvPYb4Tnj7hCDuB7SDQvdcobq5wR81ZrKgVpGSmaUZK` | 9 | 9 |
| `D38wcPxCqmNFfzmBW76Dn7QXYfnqw2Y4j85VNLRTS9gV` | 9 | 9 |
| `Fge2EdGaGcYWns6UNdXVs89xUUx83AFXKYrnDLNGqFve` | 9 | 9 |
| `Ga6bd5MAntDzsNLNsq43Z7BVXkXrDUtafZCQgbxS5DV1` | 9 | 9 |
| `GmZJbDovzH7sCvaajyjMVkHtaXBt6z63Fe8kDMZF271s` | 9 | 9 |
| `HNXRjdDCu27tAc65HJozQT5GqQnfNw2unnzkbCA7s3p2` | 9 | 9 |
| `J2A8tQeQTouDpsjeiEx55FAc7VnoXkWBHCe9kGcx96aD` | 9 | 9 |
| `Szmygig686e2R9d2x3e21MqAPCfna448bvxMCQGZ5Mx` | 9 | 9 |
| `zJQuDz9rfvien9v2CKJLTFrA8n4Kpu1fhXabVTiYV9H` | 9 | 9 |
| `2PAYg9z2xN4RMJQWmyUTVSCgK6egJJEvwkuraaHF886H` | 8 | 8 |
| `2nP3wmN9ynjQwbZczS8xx8YneBits11kcM2HV1Uic62y` | 8 | 8 |
| `4exJRazkweENt4TKmqXBYFWhcx8bc6SShruA3vdwer9D` | 8 | 8 |
| `79MybfLXGj7N366Ebk7rg3oB5c9Y94XqTiiDCNri5KUo` | 8 | 11 |
| `7MyuynDPQ7kYjgEJ9sphDc7rqEmRKUwA4zZJgEFSiDS7` | 8 | 8 |
| `BCEwDmoZW8vAHoLrh4skbWi383fDakUF9eCLe2i9wHHa` | 8 | 8 |
| `Bu8Z5ugFbxakkdaZ4zTJbjc5igtV3rumXuLeEktdBwSK` | 8 | 8 |
| `DCwET8gjsAuBU3iiemTrYjU4XWnijGFuAVNxHZ4yi6BL` | 8 | 11 |
| `FXd1t9rUwBdxUGVf592L23uqxNH5RwVkkPu3GVKxggJi` | 8 | 8 |
| `FhBnzyTnjHxupEoDzKaqZudorZijqT1pH3fLYzNdeFgh` | 8 | 8 |
| `GX1Jb14HnkqabZiu5a1kgso2njQNjDa6gWgYTgGeo9ik` | 8 | 8 |
| `h1NzzVNV8zv1ifmcjkTLEb67Ltfxic7Jqkbm1V766YB` | 8 | 8 |
| `6vM1EGvnkCcyi6cMNRoAbGxeeb3XPNxtVW7cb3udWcxx` | 7 | 7 |
| `Abm4BKfT9HqWPDAUGxGQMouXcwo4NQ5wRsTXGKs36ZaV` | 7 | 7 |
| `B8gURgV7pg6YmR6nVtNtUPcUzSJXgYxhEkp3qM9pRt1V` | 7 | 7 |
| `E4x8YXTxYDfv6SdpaWB5ARuGo4y2wAmnEpbasWMX4jKq` | 7 | 7 |
| `EN4oBJhgjhcjP6c7P7Z2tiezotBLcroVKeuatHiiKz5E` | 7 | 7 |
| `HeTeM6hm99xXY3eo1UfN9e6h84rHVTixQEuc6e33Zm1o` | 7 | 7 |
| `7GpeyrTG1xUcy5xiRP9oLvME9waGoKnGEPzkrhiTbg2t` | 6 | 6 |
| `8q2yUYVMqtRepMqBZSaCNV2v8tvRJ2MGUxWv2SapYcUx` | 6 | 6 |
| `EqexHsM67BSxxQPrN2ARBgf5eMq3zexG7bwAU7mMxMRh` | 6 | 6 |
| `FY6gNXKg5v6TGk6PvqD6s2rK7vNwtMThhLJst9Yg6y6o` | 6 | 6 |
| `kxzW2834VN25vY8h9Z1Yh7Wt6JVEiFXahDL1hSbuFAg` | 6 | 6 |
| `2XNC3dtwrDYDtcgdSfCqTJYHuVV6jrQvBQ72AozMP5Bh` | 5 | 5 |
| `3Tkuz67RU6Q3riybJMtagEiVjBGqufE31LcZMdo4AFUx` | 5 | 5 |
| `48KUcA6wCzs8fybpCk3dX5WS9ugXPHqDskoak1jPXTBg` | 5 | 5 |
| `4khqqT9RpFCKfwu99ko1qPeSKqCnynnyTiaTxFHgWbkF` | 5 | 5 |
| `4w9K3b42nbDKABnmswbeDVb5rJAtZdNfPs1jDMK4FMKF` | 5 | 5 |
| `6dKyQuXdLdSZeKDa1UhvJsk3RqaNNsnCKv3wutz1Soyh` | 5 | 5 |
| `6xRunBjbvSHCdKL4vgU3mzfZYKfMYpTgaX99yoUsX1dm` | 5 | 5 |
| `8ChS9UJuVbVcmww2U9de7sBWradd6Sdf6ksXpX2a4Uer` | 5 | 5 |
| `8SkBMuhRGjHitcSCADx5dSFupoJKyUrdckjaHytWEjDP` | 5 | 5 |
| `8TFWJXzoWReZJvHUWvXzYMXFieFQrw6EGDiTCAN9niBb` | 5 | 5 |
| `BR5J52gsZDdghQkUeXYkxguAPVbj1Z2YiesStDvrLv4T` | 5 | 5 |
| `BqrCsosTnwWsqSGbcPZ1LtngRcCfjJpoNzUjCfapcFyE` | 5 | 5 |
| `D8qfzpHpR1ACWZnJpYFhfioeYrRR6Fn7zsDvBT8rSurA` | 5 | 5 |
| `F8znVSiL6fpfYVCSCcuBiTvFkybet6XpgqEzLn9qZSDN` | 5 | 5 |
| `FRRYvE9tyxr4NMbfyHECGwJtwdijWjHyxdPnYAhrkysr` | 5 | 5 |
| `G2jq6EgRTa3kJXmZgQpBjmKU9GjdiUwu6p9k2zUHbyas` | 5 | 5 |
| `G8X7YX4Dv4NCsfgButnM3zSoqvBFJiejEk3cU12kbvTq` | 5 | 5 |
| `HVDxTPsTLjJVPvYdnkEFnHMMSY62SCNMmgu3iQ2FNFwN` | 5 | 5 |
| `J5eim3TwTFvJNgK2rvJ6ut5BcZjMqdgTVFPJWc1vQN6E` | 5 | 5 |
| `VcW6hfUCbjzm4AF2dSydm5cVRpkK84Y8CSthUmPLkoZ` | 5 | 5 |
| `12CnfPmjuafXVMqJHgHm6hUZTSCYwrVM5TKwbKS5KNEn` | 4 | 4 |
| `21QPwfP33XFo78DQWjseu7aLj8T49G86pfaqAkLGDLkG` | 4 | 4 |
| `2YoKLPeSqWw57AH1JWvUrehEwGpSuo9k77mMBwvAM5bA` | 4 | 4 |
| `2yNdAANdubGM6n9BfjLwoYKJebqpTRb72eam7kMLBj7Z` | 4 | 4 |
| `3GyvQ6g4VCunWVP8PDjgTQgyzJApaWCTE8hfxudi2rTo` | 4 | 4 |
| `3QMgs9MyL5ff1YWEubuPd6MkprWzwk9QKu9PUHwLWGfv` | 4 | 4 |
| `3bTqgbphfRbpb8MWLyf1pb7GfoZ8H1xH8feozeDvH7FD` | 4 | 7 |
| `45YFTbsUeJKqaSVVmgUT9NMUHVohDVUWMSmq1qfysDdb` | 4 | 4 |
| `4WAGz2J7VtZUXxf3oL4Pq8wFg1xSRquhUeCLtD3NoA2m` | 4 | 4 |
| `4fTmeesmJeCMLU6W3z4dSnAsvwSP2q7NkA8tpaYJUDmU` | 4 | 4 |
| `4oMfcJ7QJvQabSzCjPiYJrv12pDjCRnL8mRgSCBB7N2r` | 4 | 4 |
| `5JyBHzzXW3QVKh9Q9nGzNAajFi8mTjgpXCc4r8WditA` | 4 | 4 |
| `5W4pb3EtSDb8GvaTNmMYFBqZYDhzVrn58NUCqtqqCS3z` | 4 | 4 |
| `5x71krGQ9DtL3YtxCSSjGFAgPjDrAFDT2rj6Si14yfhW` | 4 | 4 |
| `6UF3Uffu9KAfHDGqevyzexpxWcrm54XUKYmQ8mezhKYt` | 4 | 4 |
| `6iuhuVyE7PMTLraNud7FH64byeNgdxJm1NfJNVPd1dyS` | 4 | 4 |
| `6qixoUTh7Xk15zfLB8aEQaRWm62Gw6dmVJGxN1QejSPA` | 4 | 4 |
| `6vjVeRangcwF5wKMhvHSdcRVGoWouTCs5zT8zZ6nMob2` | 4 | 4 |
| `6yStqJRTs5P9UVJLUeTmhQae3p7UfzzXRecufKEb8sqY` | 4 | 4 |
| `7CaTWU3XeEN6oCtu8RS4ZYRmYpLeBTdDvmCXuGDcRwnb` | 4 | 4 |
| `8ZeKiKB1kZjZ75sYFUy8QghkddB1knoZjCdt8bZPEUVU` | 4 | 4 |
| `8dcX1izdPn4CiDGHD3UuR6gEziYGZJwR62GK9tJucK2m` | 4 | 4 |
| `8pPHP3igigr65GGia9d3d5EYFqdZ2tiEgHD3a158Vd6L` | 4 | 4 |
| `9676HSXdii9dPbZEDkXWENgmCd2eUtvoxXL71CYU9a3q` | 4 | 4 |
| `9LCUCoSAgiDZZqY2ejxzjtC7xshWk9bdf89cN12NptgN` | 4 | 4 |
| `9R37gwc176coEoNahx2zGUEP9eHBgXP47VGuYjqjV954` | 4 | 4 |
| `9qCoUNrxRDRUJami9NRAPUMdn28nUQQYuxbTEktLCK2h` | 4 | 4 |
| `9qhdPy8YnCGLyu1crruu8RHe1CxmSoeKEsAb3ksLrJsU` | 4 | 4 |
| `A6sbdpcaCSJnAWn6EKtEh6WvacYVSJn2eak2G7Mc5Pfh` | 4 | 4 |
| `B4vjy5RqhkbmAU7DYUsvB8uUT1euWc6JkuvTx65v24VN` | 4 | 4 |
| `CiXTzoqVVisSs334Gq3V8kmTx78ePFacaNcjx1zP3f5u` | 4 | 4 |
| `DcbHTHGGG3q1nbx7A6K7LQNMyaWPiVkbwTb2CGmn3w9K` | 4 | 4 |
| `DoinCW2mXYwmbSPGgPHtoQELTmT96LwrVgchJeijXcX9` | 4 | 4 |
| `DpuAa9CbRXyT7zTMYtktafopCHS8X2M71oGrZHwRiAiw` | 4 | 4 |
| `E5QVT7cn4CeFcgJroGxFb1WhdxFy3LDP59Mau2c6YFC2` | 4 | 4 |
| `E5RFyE2XBhYQo5Kwe83h7UNTRsigjMbPLhF5tz1vG4tr` | 4 | 4 |
| `ETHQGvtDuZ9pofGz94ntUaRy7ns8yPy9eExUHfWt66Dr` | 4 | 4 |
| `ErUtVnMSNPrRmFDo6X3Ei1o93iKnz8zY51CcquFB2Ry8` | 4 | 4 |
| `FH3cHQcSvgGzdRCF56SMRLQFvm2ueAArCL7UH545EVfR` | 4 | 4 |
| `FvCYaFnUDLnWGTR1VxciSHb3yVKCUfVRioyCfb1zQpcg` | 4 | 4 |
| `G34S6e7ZBPfiJHZDPTvFy9LM5LXQoioBkzDttHFbF34h` | 4 | 4 |
| `GRNQotYATPfJ4VAFhEPWHSCNQTF63dm2VNqgZbe1HhxJ` | 4 | 5 |
| `Hkgu3P8FndPihAeA7LrfM8mmvzrUKxzcoxGFUnJUxgct` | 4 | 4 |
| `Hp5Neyg1GZ6JyNR7q7JanQ2APsMFLrjpcfWMaibexKAF` | 4 | 4 |
| `J7yBcg2AmJ1Cm9kssQqG5sX6mZ9HiJ298Ak9YHeFXX4g` | 4 | 4 |
| `n4knAjxSGpG3VHtKApUAPtbc1TQuxrTA2LKCCAvni4c` | 4 | 4 |
| `22q3j46ShBHTinPacBjvCjrz39kABkhAbevVtWoq6h2p` | 3 | 3 |
| `2FnCp8snDL18Z6asxJFepR8wXJ1sTA7zWEmcM2HsuSuf` | 3 | 3 |
| `2S8NYhCHmcm5Ebxpn7UoRXqxkaDnikU18bjaZxEqmhkM` | 3 | 3 |
| `36vFhxYcrskBK83VzAZBSNLtrsRrwSDPosmEvQTjzLGG` | 3 | 3 |
| `3FGPSMiGLF72KtzNrznWi8ebXsiH4EUWK677v7QL3jkv` | 3 | 3 |
| `43peXLNZbFb4eRpq1qLs98euU67WBqahN2iL27cbSbwJ` | 3 | 3 |
| `47GiKu5tWVgTmYopt6H2uEFWFXsPiMr58dmeqgw62R1B` | 3 | 3 |
| `4XiP6Xpz8LConYNL9bagq6unru1QJnbHiEVTACCDh8qK` | 3 | 3 |
| `4oJFx1QUwvXjT679Azh7cdqkhgJsKe41kZtMvYMaxFKb` | 3 | 3 |
| `4pL3d6JEdpDWs6HPdxhkTg1h9mJwe5AS397KcTY9MYmz` | 3 | 3 |
| `4vfa4HWVM57CxrfrBmsU4nZWVZ6C9W6rYHFfep6iz7nL` | 3 | 3 |
| `57YP34pk6tmPzwyYUD4zcFPi9ZLVdtP37qBNSuMSZSWa` | 3 | 3 |
| `5YutazsSxfqGJKVs8CQN8gjo21exqGHrBxcd2neqr415` | 3 | 3 |
| `5biFhNh4jASrrr9nst1caHyS2p115ayaUTu1SqiyHN3r` | 3 | 3 |
| `5f7utKk8quBmt9UWP87hT9NBehTipLD5Wg26zaFu8CBm` | 3 | 3 |
| `5gE5B56qEN6aNqnWiPGXjSWdnQUAFQJ9u6CEJC3JszBM` | 3 | 3 |
| `5kGadrQbtuyi5KHDM69oVuFsUwsw98xopsRsRF3QnuFR` | 3 | 5 |
| `5uTmKVCi4NqDEecLHTUoDoGEAFFWRmyRkfeH7eYrtXMM` | 3 | 3 |
| `5x7RhoccMfELwwp8dnT1yQ6WLy3a3F8FKpQZtvZQ5YfT` | 3 | 3 |
| `63LWLFj8bWRo16LQBFU65iPCQ7ngtiATNuvVTaCHP6jm` | 3 | 3 |
| `6i86dRkQG18EYMePJi4uD5jucLDtjCrpuXtiL2DxxEk8` | 3 | 3 |
| `6jFuBv3We29D8cwiNuLHazVrmRJC73qR3iPjK1X83D6f` | 3 | 3 |
| `6n28zMAAqmN9T7MadApSJdVPyG4KBBjPUwSy1k5JAjKD` | 3 | 3 |
| `6pb8NZ7A68XBLSzFUqjVD8pPD34bi1AtD3i6ehe3hbHT` | 3 | 3 |
| `7U1WzpG3Rr4aMNZYTKKTpbBa8zq5FRG8uBPHcrxN2Qa6` | 3 | 3 |
| `7apE73thAL4zUSfuxXXTQx5SkDGmj2UjD1LPGWQ2f6H4` | 3 | 3 |
| `7bpVzqivBPYMJfWpF3J4Ev1AUcEGq4mw52Wz5xRTb3MF` | 3 | 3 |
| `85QmzKXQ5fdc21R88MYJVyKgdPYzL26jDGH8RbS6MTsN` | 3 | 3 |
| `8BB32UQfnfiZ4jMwizjnSbqf4GAuPdyXUTeHbTTjEJ8P` | 3 | 3 |
| `8zmKQCCHhNC89JQDowxSHEEbNwF5eapBbWCqUA6Q92Vs` | 3 | 3 |
| `9Bj2gLy6LhjrUDDcv6kw3ETaxpxAXdtqxArFMiuuEGGE` | 3 | 3 |
| `9XT4foPvkieEYqCwHY5RE3ExjrVDjKtSjcC8jnmbqL5a` | 3 | 3 |
| `9dNixp6XHZhCU8Z2w1snN2Bw48MR7SrsBxgbQED8rHUo` | 3 | 3 |
| `9erCdXYuqNoP8N5mmq1M9h3h1kPA6d8QNExYdfdig3Av` | 3 | 3 |
| `A7iBmGK8zmSxW2tWDyPL79TnAyEgXxVZdSmhpAhvcDjM` | 3 | 3 |
| `A8tTmFTdrKqJFzLKKjEBRvo5NMxro1rs2irduyGixL9z` | 3 | 3 |
| `Ap51CJeioCFFstEaUpcR8ouNkeEKdLpAAurdL8bCBfQz` | 3 | 3 |
| `AxRKJZ81pe1TrHMffMB9pyGfdsvFASS5mRykM3DvoFme` | 3 | 3 |
| `B4jcsmYq2gGb5Qij84rFh5dm4MrxWtRiDaDEKdrhzFJQ` | 3 | 3 |
| `B7TApkq8m6yBFpUmTM7Zvv8fDdAs19wmrswTYSW3rJs3` | 3 | 3 |
| `BKz4gpdiC2EHh7BNVyGnA8BEfBX3FH5tuEoiT4PSFQTb` | 3 | 3 |
| `BW4K1xBSx3G8RHwmWWtSW3NhsnnNAYD1t4wQtCwX1bY7` | 3 | 3 |
| `BZQCBtNvG7fdrs1ADan4yAd5u9uRpvxhniVXqzm1H6sR` | 3 | 3 |
| `BaQqRA6E4U3Aa4CjX711qJYwGn88ANgAtNXWwDruKkBs` | 3 | 3 |
| `CSG48xsESDTkszXGDXsgLidFWsvQheWR6KWHXZYUzyib` | 3 | 3 |
| `Cn6MNyd7pUyTbadHyLUsRsBQ8tMkohR7v4KLGp198H9E` | 3 | 3 |
| `D8Ts7tMB4fjRmGR9cReYJzZVHi7fbxx98uszHkcePqZ` | 3 | 3 |
| `DWqBj8J25XvK7zsJ31kJ9qNAygZSRgEe8rETXuBjVrBz` | 3 | 3 |
| `DtxV3d2wHSmv2HLXspWL3SZYhUuzHdSUnj5WPAgbJUoj` | 3 | 3 |
| `E7DydaEb5XsgLWzatC4hvzoFR1rW2LCqNBaFu58LkNmM` | 3 | 3 |
| `EC3jyP6931QhPqa2jDN7gDbXJFqUS88MZsTioSeLS6zM` | 3 | 3 |
| `F2vfe26jBLjiT7Sr2LkJMoL4dujmSfVALKxVqqAcsEWy` | 3 | 3 |
| `F5kZX1UtkEyiqv4951z1goZqmVmc45x6ANFe7aueG1b8` | 3 | 3 |
| `FDBXUJsvmZY2wkNR6LHMJ15zRos2cLSCeJSVkswyMYRn` | 3 | 3 |
| `FsM6pZc7jGhUTJx5945to84BQFBhpWSgjVXYxURHEGR2` | 3 | 3 |
| `Fw6fAtDVgJG6kCfNLwdc4BUQWFtAsewWFzCKkgTzdSDf` | 3 | 3 |
| `GJFGXyvKdazDXUhasXQZHBdFrc5Vz5McCRbJAL6w8NSj` | 3 | 3 |
| `HNF7Q6A1Y5vma3YqjpEPsTqMTevK9dM1DxweaxsSgMzc` | 3 | 3 |
| `Hp8PLVqYWrHbsa2V7rwQE7b6g21SaaMM9rDu9HhzND1m` | 3 | 3 |
| `HtBCn2xBbSHgfSTNC28Xn8gdRsJRV5YQn9rA7dSBwoVt` | 3 | 3 |
| `YojL4LLoLV3MZb6tv3aPKMMYnBAAL1vArxTG9owkkYo` | 3 | 3 |
| `ownLjoeywz6ToUpKLEu5fG47QWHd2f6oSZFAhbbnaQu` | 3 | 3 |
| `23fGYmyG3DY2yL5VR6B3NCwiKcY4XPaGmYxMeXrRx5gZ` | 2 | 2 |
| `26QRPBUdTxt3nzFAtrWEy6i11jGHviv9CMBw9Yv7kxX5` | 2 | 2 |
| `26dUBsmyTcPeYsyXKeNMABebcPihgXrHQRRNDg8sTkUV` | 2 | 2 |
| `2LxUFFZYsFcVVg8d9Pnm23fUdYFZixuYT9Tx3BRnkFYw` | 2 | 2 |
| `2MRGahkP7pG8P6fkxANG7RnxMSVuwyLhpcyVKgeY17qM` | 2 | 2 |
| `2upiTw1x8ZhcpPUKcYa7GFJqmAd4vWSrAGAbRjw2zTaR` | 2 | 2 |
| `39tWnXrHzzbbNVEB55z9igTfzr2dJccPUQMysZDLfB3u` | 2 | 2 |
| `3GXGHxB5QJJ7bgo1bKn4Y3H8RgL8ZqkAyq1GySYo65d8` | 2 | 2 |
| `3QopcA99GKCWkmkZfu9ygwezFm2v3sJxT85MWrnJS3fM` | 2 | 2 |
| `3Sgz9S3uyRQ9PxDm7uRmzDgJMCVLc29z4eX5zCWPCmg9` | 2 | 2 |
| `3T6ckDrV5sNidAPMEcm1pVRP2rYKVWY49GiNzpWT4ScB` | 2 | 2 |
| `3a2utLc6U9XkDYPEVV6eshrTsJbwZYBiPaZTrEwzfNSa` | 2 | 2 |
| `3e4Db9yTHpiVuXMgqgka6x3S6CDsSco5Z6rBjGWqrRuy` | 2 | 2 |
| `43Ynwqa1qpRfTfaRtmxqXNNLgvZTZiCcJ9iB3R61Ja6s` | 2 | 2 |
| `48kEA2ta8FCvviLpbUH7MBCXHs5ZY8Q1787TUdVrhWdm` | 2 | 2 |
| `49znXVBvPcwhhuwXGAN3ckXb6jty1fxgitKD2CASz1Nf` | 2 | 2 |
| `4QFQX8GPSsxtsiJXLApQPv2KAA9kBmFpBF3HqRR5Ae4s` | 2 | 2 |
| `4QuKUd9pYvp5VY622u4c1hBNhk7Zt7S4SyEeygGinDo6` | 2 | 2 |
| `4TKrM6u16Jrk9c9dLCdVFvLV8fRD9Xrad8wcXNUQZNyL` | 2 | 2 |
| `4VQwWYRJvq9wCwV5q24JEoXamjhP5JAT14LcRVSCFavt` | 2 | 2 |
| `4kFpiAU79UfgyWU4aTTrfZahZvnnu1Y5XF6qTnfuMRJM` | 2 | 2 |
| `4xxwLcQxeBjEwGYMf73djFYG28LSa1GTcLZkudguUqTC` | 2 | 2 |
| `5Nd2d17PmDsCdJboFftF5NnJ1PjvwCyVbSUew2Qdvci1` | 2 | 2 |
| `5rbV65vr4eHPyXbHeuHQMyjFtwAke3PGizeNB7XuEjhW` | 2 | 2 |
| `5v71RhCUCgoE3VSX5qnoNyNEdpEwC7Byu3dgHWQEEx1e` | 2 | 2 |
| `6PL4i4fsNV19ssvLVbQbsQv26psXBphuXqkFEcaoVXPd` | 2 | 2 |
| `72ZTwX9Ufg6WcV85D6Fzyjbwxar61b4hjR7iYZrMg3YN` | 2 | 2 |
| `7MYY4ppnyn2zP8K8sQMnMtmVihoAEft4PqDRtWAein26` | 2 | 2 |
| `7szn2iwPgZJQqBSfpQdQdj9Q7KGhARQcHiPabLURSqdJ` | 2 | 2 |
| `7uT7RiDhm8VJs8LcJEvEwCr3GKA495qzFVU4c46ZTqcM` | 2 | 2 |
| `7v71s9LnfHML394ouVDAEM5aCYSpGzDmqJzBcaSRMre3` | 2 | 2 |
| `846mp4bPdTnXQBaSJGor6JRMG5LwdQ3MZbykNdzehipR` | 2 | 2 |
| `84WjsSwq9H1afwKQjb9fvZxiAuHX9aqnaVvro6zy5sMK` | 2 | 2 |
| `8TPACXaKotSZ7WXktfmKDRhgoypyGXNzo1ctr2YBzxLc` | 2 | 2 |
| `9EYg2AuEX2BNxdi4DKB3ghst8KUQe3ysiY4q4rfnq2aF` | 2 | 2 |
| `9UhsNrZocbpd3FpBLkPyHsBD2MBYrtswAwRpABK6GGHv` | 2 | 2 |
| `9tQsmHFo63NrzKirZYstFFePVCWeE11G9poncsGnsWND` | 2 | 2 |
| `9vmbpauF2Z2fkyVSzB5TNLLhobkCmWBXwmDrAtfzBERd` | 2 | 2 |
| `A7Ffqr1ukNoqgTK3BonG7UmiZaBo4BvNqn5qBnn4jyQt` | 2 | 2 |
| `AC34UiioTr8tgJkm7Mco92q4dRwyQvHtpW8dutD9NyTz` | 2 | 2 |
| `AnnWHoguUEPhS5U89jC2xB4HzNYXx2hAwb4jhWfRgaEv` | 2 | 2 |
| `AopdiFdCvoP84YYGzfnLcmtehtiWKet3fzxTZbq9Qtke` | 2 | 3 |
| `ArnYDnoa3iGoo7DRMeg7CPPoWDAQdNmTYismDdckrcM6` | 2 | 2 |
| `AvdQRq82hfuTLAmFMkkPy2XsTdoNzGmU7mq54vGjGDEZ` | 2 | 2 |
| `BBdJidKuZDXengKBomfUQnem1ZpZY2cE2cDiVUD5kVo2` | 2 | 2 |
| `BPp8N6DMxKZ43qYNiJJuz1yp3412D82Kr5CE8o6A6V9E` | 2 | 2 |
| `BeZRy8sH94mPR55vPU9YPmKqcpQQGbaB4LTFDmRVsCbb` | 2 | 2 |
| `BkBSpZpqkrYYxauRfFyC6Azi1SZEhfZ3QQQe4UAeKiAh` | 2 | 2 |
| `CJqC68Q3QDc77LCdKrjrRigHFYPLP1PPDjxn8dMndSAp` | 2 | 2 |
| `CNTH5DibnvjnPN6JsrQmqNCArXcbty7jAfiEvKayhy7z` | 2 | 2 |
| `CSmHZ6m2QzyPydhLyKRMv9ZJJqZm7xmugrcY4tV5Uhb5` | 2 | 2 |
| `CXgVWScQ7XbUqM5jaqFWZ7VFu9gJ8aEQb2oNn5qT1gRy` | 2 | 2 |
| `CaWpNzU5dvTNhUHtq7sLp652Ku2M7kypE7AzDnnVk3jC` | 2 | 2 |
| `ChFN728XEKPixiUCB3SgsMcmGQrxJA1vbLy6wF1nupRv` | 2 | 2 |
| `CiR7mYWx999CEQ5WD9dJnnxGPHBhr5LSN7b2dpUfPfBW` | 2 | 2 |
| `CkmW9uMW9ecsN5XUhrcxXBg2W3BBKHVbLb3YzUVAM9Qm` | 2 | 2 |
| `DdKzYJv8UYhmTTDDVjY7pFPuhcrVSn2fjWGDh1UpQE8F` | 2 | 2 |
| `Dm1qbmwhKcdkc3Nx6zrp5DCaYbxN17woDtNZU5E6HhHB` | 2 | 2 |
| `DohMYEAKAqJsJcYgB3xgbawMKdBsZZpDt1kwonMAGzUA` | 2 | 2 |
| `Dz7AZFriVnWvKkCVQQMV8m2tu9FiPuCWSdP5yz45URH3` | 2 | 2 |
| `EdjVz53HKrqYyn8qG8ttF1x6ScGVLpE6e8PKhYErqKgY` | 2 | 2 |
| `EteNXZmxCpEe9CX1AiSQzazs36ejiTS7qViBnwHXJyiR` | 2 | 2 |
| `EzfRJ861xwtzHFzvTVrVgXjgf2wyX1U3LtvoCeNCASGy` | 2 | 2 |
| `F2a44TZa3wFh1j6iu7GqmUNnP39QAhFPRxfeHJaWZztZ` | 2 | 2 |
| `FDDNtnFaGVoga6ofvnzbbPm3Q2NAorasjTcUQp5eJ8HD` | 2 | 2 |
| `FFW14zahB9hj3wuBndsnCmfQT79WGDSjNjgX1oY7nmaC` | 2 | 2 |
| `FNs1eJ4f7twx1jVdDKajs4CNjqPL7ChFcyUV7Ut1SvMv` | 2 | 2 |
| `FZPgkkVk1DXmaAjfbW9SvGF5KQGLwokZcgPiF6VTUh6k` | 2 | 2 |
| `FaQRLrDb8NR1BMV888RJgXtCCMzpLQ8X8sg2qHN46vzs` | 2 | 2 |
| `FdxJaXwBnVXssRRYiBeU5KDGb9828j7XJqhek6Nb3aXF` | 2 | 2 |
| `FoJic35UQkxYKo4j5E8vyU85sfrfeTSprhTBA2HChJoU` | 2 | 2 |
| `Ftxa5DkzjXTL83kBCZBG9uVQoBZ3M8PKa1cUQqmhcQgp` | 2 | 2 |
| `G76H3pdXUGPUkKrn2D2xwnVS7hBTUwhkc2EJMYxoahrq` | 2 | 2 |
| `G7wTbFDwqSxvdGTYgs22ge37jK5kq56JhX3qmSwgiCpp` | 2 | 2 |
| `GC6sBARz2Jh2HHTyAUUmsWoYvuQXN66R3uSzSxyTvuN3` | 2 | 2 |
| `GEgibhnfGXdFEnLfxdciNGPpHVg88pSiEAgsy58yLyeM` | 2 | 2 |
| `GUwMEY7J6P9rMCf3hCkTFXEdv73o3Ek5KDrC6zyyTQEd` | 2 | 2 |
| `Gg6KuVGdFgVJPsh4iokjvmwzZ9iENqTK7Uxo2dX5ULXU` | 2 | 2 |
| `Gieu7AF93WmJDTLtMtaYviaRBp5SJcgz8E9MVyQyoUcq` | 2 | 2 |
| `GrJQDFGnHf7wYhC8cbMfhJTeoewroeeGTSYV2AytQvgn` | 2 | 2 |
| `H8cnoyGSkYfVWUoCaG4ojmJSyrDdYpovTy2e7A8Rn4NR` | 2 | 2 |
| `HZt4Sv4nPdYUdWVUQkkzSbA9uzszJV5VCCtoVRgfyTdy` | 2 | 2 |
| `HjbvbUG7rvoCP21jsAqvSpzL36xVJGo8Z1EcA3Fqgm7Z` | 2 | 2 |
| `HkkABQGUvpg7Q1bmgB4SPbwg6Srx2WYSN4M8SsNybxJh` | 2 | 2 |
| `HmiVJEjrAWZ9txNURWeZWs8AEw2AX5uU3jDqEzwK8uSS` | 2 | 2 |
| `HqqxhHAueibG1JyFSDCGEfUKLCdAsadK2aiG7GwtRthu` | 2 | 2 |
| `J8jiEX5mpbmAYyhJULCq6sqFLPUdVh2JLyNtEKyAfaMp` | 2 | 2 |
| `JDJf2cCdN4wj6AhTKGu8a8NiVkD1Hg6HcydvmesKri8g` | 2 | 2 |
| `JDdKb6mamhYq2198YgGa3m5PafJ1XVwLPkECQNjWqp8q` | 2 | 2 |
| `LRj5QXgjAyBKDPjRSFuH9FFTyxo2WVhVuj2zWU2U2mw` | 2 | 3 |
| `P8SCDefR62FDUC9d4p1rV811QoqjcUnGTReoty7cFxz` | 2 | 2 |
| `ZirvwmJUDamDiinEPWPjYUVG1cGEEsxv62UWTWGsFRn` | 2 | 2 |
| `a4xTa4e2FYeFwBhLRXCANKFQSp9wWtAMUf5spDNtAb9` | 2 | 2 |
| `dDQGWQJkz5c7Pbtic88mgT3i9x6oseBKHA9ExRKkQQu` | 2 | 2 |
| `dZKXWZKfygd9To37iKcB59u843SY4pyk17aCpVp2AYt` | 2 | 2 |
| `hE9QSiTHWFGoZWz2oyHWQwfkXaUhfzVrFeQpcCaG61S` | 2 | 2 |
| `khgMG9NugtAcBv554pJK2cAcmbmKzod75reaGcqUbRU` | 2 | 2 |
| `x4UZNbNAAuzE4EdYP7hVnXtP1v7vcpUWsa97XbwiqVA` | 2 | 2 |

</details>

### Group 2: 24 tokens

**Developer addresses:**
- 0 of 24 tokens have a `developer_address`, with 0 distinct values.
- **Shared wallets** (on 2 or more tokens of this group): 77.

| Token address | Name | First pool created (UTC) | Sampled-pool DEX | Launchpad | Developer address |
|---|---|---|---|---|---|
| `4vsBkcDLLw951iX4GpysWdafffJdG4T8Y8QLXsBBY1CW` | Cosmos | 2026-09-19 03:57 | raydium-clmm | — | — |
| `9CQXMafrzB77Q8kphj4Mb7VxaaBXi2e7uYFYcHDoWAaA` | Tezos | 2026-09-20 03:43 | raydium-clmm | — | — |
| `Gcjh6Z2EiA8sV7SyaY5cCyzkPYLcrVDWUHgefu2BV4ck` | Morpho | 2026-09-21 16:20 | raydium-clmm | — | — |
| `HaKGFJpFErUVZQyT6Ue9Au5RRokGzMoB7dTkuynchje4` | Hedera | 2026-09-21 16:30 | raydium-clmm | — | — |
| `8UyAe2kkna3XKoqWVsaJW1GZXnwRWB25WThYCY7xsSpN` | Dash | 2026-09-21 22:23 | raydium-clmm | — | — |
| `D48WTMeiSaKn3nKrT8xPDJsGS6zs8ZZQwcRkHjvbgq1n` | VeChain | 2026-09-25 16:22 | raydium-clmm | — | — |
| `6f2RHqHu2bAcbEtMYtH3ZMcVfSaZPJsiPigrd4yRshyb` | ether.fi | 2026-09-30 04:20 | raydium-clmm | — | — |
| `Cqnm4mkL5tAfBmKqqSwvg4zT2SQWBUuT3DGxhgg21FmM` | Solana | 2026-10-01 04:40 | raydium-clmm | — | — |
| `3k4YKrgKr72xiBZc11Q8vC8LUVW1qRr2aDP8P8XaHmzV` | Monad | 2026-10-01 04:47 | raydium-clmm | — | — |
| `5VohavekXj6q9VFSEaLe28fg8L6zECc8UVndQJVfnT1U` | Moonbeam | 2026-10-04 03:36 | raydium-clmm | — | — |
| `7zoYFgT31TYhVCNmpWo7d8e68oov3kkHeuWMiBQwPpAb` | Terra | 2026-10-04 16:56 | raydium-clmm | — | — |
| `ALutVF1WuGxw4MzoVtNxVaYeNnkoqe4Ba3K5cgNv2qE5` | Midnight | 2026-10-04 17:03 | raydium-clmm | — | — |
| `BWK2LoCtxAPXj3oCQZ1C2TS8TQB3GAea9hcBRYmYcYG5` | Terra Classic | 2026-10-04 17:05 | raydium-clmm | — | — |
| `EcjZXSYQpJf9s8aEF6wJ1KzFPUMrebFXQu3iUcp2Ave5` | Cap | 2026-10-06 16:34 | raydium-clmm | — | — |
| `72av6ZN2curhsjmKkQS1mB9YiCu3xgAkTHNV7YVQKwYc` | Hyperliquid | 2026-10-13 03:26 | raydium-clmm | — | — |
| `Ecbhgt4ZLHFv2v2TXyW6p4abSWiCzdwH54Yp3bm5qjLw` | Ondo | 2026-10-13 03:29 | raydium-clmm | — | — |
| `GFFMNw7TwzQKjHN5stLXeaf3TrxMpz7C3ssrewubLw4c` | Puffer | 2026-10-15 16:23 | raydium-clmm | — | — |
| `FuTmYuoF9cf8mRLqfTUdQEKGTCRq5YHYZ2Rf1xxixRqk` | Altlayer | 2026-10-20 17:08 | raydium-clmm | — | — |
| `78xWPQ8KqkeNQ4jvhDJTW17ZyTuVNTaPpdscSq6MeXn9` | Ethena | 2026-10-27 04:34 | raydium-clmm | — | — |
| `6VX5gPm6BJsuDXaBtgFuRYw8gk9HC2DYKHss4aK4LTCA` | Kaspa | 2026-10-31 08:16 | raydium-clmm | — | — |
| `5BCDoGwsKBXwZR9PcABpKMVyKvHiB18fJ3iog1Zh7ox9` | USDT-TRC20 | 2026-11-02 17:00 | raydium-clmm | — | — |
| `AmjaW5HW22kNDSq4tNisNWXfUF5DYfZmNEGxL28WsnCv` | Midnight | 2026-11-05 16:32 | raydium-clmm | — | — |
| `9X8SQZmoUKiXRjmBfC8EJP2QkAqvyWcCGt5PeRWcZWpc` | XMR | 2026-11-14 17:02 | raydium-clmm | — | — |
| `753oXzpLsPa3fXS5GBwZAoz6Se3Dy1uXxZBwJ8qGrHY3` | Midnight | 2026-11-15 05:00 | raydium-clmm | — | — |

<details><summary>Shared wallets of group 2 (77)</summary>

| Wallet | Tokens in this group | Tokens in the whole sample |
|---|---|---|
| `2TXxKSA83YX16zGGH9nMi1zAm7vNXPzbPmW4MbLyeAbK` | 18 | 18 |
| `3ZmwwwNm8aHJeYDUsW6NJahnB4nqmqzqH624HkFZGyGx` | 18 | 18 |
| `7cxfFfuFFMSWDR7692nKRknVXcEVmhdiecE6kQUV1af1` | 18 | 18 |
| `AeuhFJc762qbgpNgEeB2H1qkgrpetCzrRZWwqhYPDRj7` | 18 | 18 |
| `EsJRR619YVMJB2djMfpfY5ZakHpkW6Yt7ikcH981kP9Z` | 18 | 18 |
| `GpM7TwcknfSVinqFWqnXr1XuT5dWZXKfuSkMnBYurzZQ` | 18 | 18 |
| `25QcK7iUQsFy9mApBJpk94D2XVvahMxxDRsfjPViHHNr` | 17 | 17 |
| `2SZSxAVRXmfmEgKHip5DJ2AZRkxZDEtT9qeEVXYxA9qe` | 17 | 17 |
| `3cEquGERd3CTQnYmUzNqhP6SQ8r9RFebc6wZ1fxubgiT` | 17 | 17 |
| `3ox9MAXiLk4otVjJsdas6CbYxvQjTNmRsiRnbwu1wbNP` | 17 | 17 |
| `5JRzZPMpXp5jb4GGMSPdstGbEAGyLZDzKthNDUkap12j` | 17 | 17 |
| `6Ffz7izedG6JRvuTjbLwLjgn5Ximns9zrgdGgBfgrPgV` | 17 | 17 |
| `8L6Q1qkzg2wsVaDXaofrF1PHXBXT45WPuLH6D48d1YXD` | 17 | 17 |
| `8iRMHRD8WeN42GQEF7oFV5UDLVnKy1PZNTSZ71kwaaWW` | 17 | 17 |
| `8sDxkDMn9W9VmMjyYNevctDzdTrMEe74VXvUiCmWQ9MA` | 17 | 17 |
| `9XDvFUtnkzV5GdcbMMTtvRcmpxnjkvc86hJURbGarhQn` | 17 | 17 |
| `A2hKzD43qZmAbddwLsfF3RKvRxzXXLuizvC2uzebxs9u` | 17 | 17 |
| `CzB2KxZJ7qCUKnU764hHSU7AzMtSS3yX8aKKms3by5uz` | 17 | 17 |
| `E9MRNuKzD6eYtoJoraXkLSuQmxK4FQ7V24xEcdkqdagA` | 17 | 17 |
| `EUzFdk1BDF65vguid4QCVAHFrBvn3re2X9yC4zPyrhVU` | 17 | 17 |
| `FrmrBMspuGYD3husMyTqpgWa9dSyif1yxGLcYwHGED3o` | 17 | 17 |
| `G6tfCP4CjZJV6XMbWde9827nh8miP7gwiTrGkbuTGHgq` | 17 | 17 |
| `Gohowunna621vLDEnNKByBby2GhQuGUGduQ7ZSDteMSt` | 17 | 17 |
| `HXTdwUGSArH1KpbsM2u86ivve6LDtp7oGvrMrkPVLK2g` | 17 | 17 |
| `Wr2cthGFSVLeL61mGh6FWtY4TspWLo3zX9WzKDfrxSX` | 17 | 17 |
| `4t4zQBAu2SboEA8yQ55on6GGiVwqsF9NDq5GUPbwJQEi` | 16 | 16 |
| `8WFmwz8bjTXGLszF6GHzZoGW68qvF87aBXw1u7TVTSb8` | 16 | 16 |
| `CjJk4RYknSksjBikAL9phtz8yjYE3P7aLBCf4gH62NMk` | 16 | 16 |
| `F57wbGAwgGUmQPKnL2EiiGESUm2HzBixpABqE6T8dA4K` | 16 | 16 |
| `FundHfY8oo8J9KYGyfXFFuQCHe7Z1VBNmsj84eMcdYs4` | 16 | 20 |
| `G2mmbMSGU7QCSTMSu6DRNwA1RbiDnX3bKCNspUA8RJDT` | 16 | 16 |
| `3ADUzp81wGjajPaxQPJNQPjkGzGRB2tvF5YoVZy3xz5p` | 14 | 14 |
| `5TJRjQnHHHLCpoaBuvpu8qc8WDF9GUAvFhdzWsPoR56P` | 9 | 9 |
| `G7KetcAQRd3B3WMdZ715pRUVZE6rX2oPufLoQhM1EhSP` | 7 | 7 |
| `25JdqEjQt47ESBz2EthJB1krmkCDprmjeViiMZcJagM2` | 6 | 6 |
| `3VF1dx4NkWkHAuaHieSahYhW7S8jXHTWUr35xaBt7wbY` | 6 | 6 |
| `7FiVaquAFUAmbmVKnPk68A1jqhCwbWCyzZZHq5Gv1dLz` | 6 | 6 |
| `9thpev2iQYUGVdNDBwGjp529qqD9vRscUYvsDfSvBDTv` | 6 | 6 |
| `DeTBg6MVN9zjEqQ3o7X7jXoTPhVCXhENjiHAiiiJZu9c` | 6 | 6 |
| `ER2UHLwp9SokKiJYUExqV5nrQG66xf18KMQBNVEPSpDR` | 6 | 6 |
| `Ej3YMcMWXFzj165n4XyjLDmEvv3BDP9LFsRD2h5FSrEG` | 6 | 6 |
| `GNoDitxyAaDH6McZGmAXXRMEDzwNCvaH2C4TVrbfPxDF` | 6 | 6 |
| `boNmaH1ktrdEJ4EXUyCe9NURx8yqAMBcxPzD1K6gVXx` | 6 | 6 |
| `5hF3UtDxVii5BqzgwAjY8FLabMPCsaRNSFnC73i6h8mW` | 5 | 5 |
| `6TeBJ1eXWUNpTBPhyhpCjJBqqQ8hLw5j3NhGPBqBwV2b` | 5 | 9 |
| `Ay6M3TTgkpgtaN8w163YjNmLUp85zuRu4m5hwyHLCNGd` | 5 | 5 |
| `CVop2LAjqx77Lacg9wFN8vm4jhUugAW8wjS1PiYYWY97` | 5 | 5 |
| `5jahCqsAv9MSDeoE8sAhY2HP1dakWTW2zcpxe63nYsUq` | 4 | 4 |
| `Fxez98FHK9FRkZPzUjzwLFocQh1DymXmUifpnKJ1j9ib` | 4 | 4 |
| `5HRLFkycm4ZRb1TWaVTKsyjMonSeJhaLvMaHyfRF9yGJ` | 3 | 3 |
| `2eojSJ4Cch9KRqcCAize2yfSYMKFmXcbWR1FReF14piZ` | 2 | 2 |
| `3EgSo6uk6FcdgQ2Lw7JVCorb1Fh5nwHe13KWF24TRULh` | 2 | 2 |
| `3ZLLLhhbKEYBiNnbuavMEikhy8nbrUgMxMoYxGpHS7GG` | 2 | 2 |
| `4GBAsMuhgad5w8hx74YjyQ69qXCDcuZe9S67XxfKEEA4` | 2 | 2 |
| `5FbuCb2KHaPonBBPeyyydUvFZmxz8ZTW3bDEcp5M2ogN` | 2 | 2 |
| `5Viyyndz1Wn9VUQGbG6its8cTbqaDijqXg3MYcmfucCG` | 2 | 2 |
| `6h5QCwhPt4DmhXRcvHn6z59xG1vu1gQC9rTZP9qoj3cZ` | 2 | 2 |
| `7hhdG8i9jGLHP443WKXAvCZyvFLmKnKtFTygxgNbjPWi` | 2 | 2 |
| `7zS9iusFyvDM9A39UoJoehuAysU4GceQvsY6ReaPJAGb` | 2 | 2 |
| `8CRPFZ4d8mvwqAVeUp3h8x34HoTS78sbiN2JPpW2urPa` | 2 | 2 |
| `8H4Cmc7xx3WPK1iqvRLBVUUHTnRr4RDUoM45i5soCyC1` | 2 | 2 |
| `BU25X7r3shDjZVxkFGWELimS3mLuwvP7TcAdEuiTLjgV` | 2 | 2 |
| `Bdp4ZEAGirbcbhBuJPUHRHW5iWE8jSJqbK2oM8DgVEHv` | 2 | 2 |
| `C26RAJYMyxsjCMJKw4G1BvgEKjvcuFmGqtWp7mqExBJm` | 2 | 2 |
| `CJvSsWnwNG4pi1aNPzgsuLEuvYDs6UFNaLmSqpwCKrKo` | 2 | 2 |
| `CfAPG1oiXFonf87ADHG6QaukyWzLMFGprRNpdkDwHVBH` | 2 | 2 |
| `CsHuJuQQjfgXD1vVqxWsYz7hHfM7JogmsJA5RrEBxsMA` | 2 | 2 |
| `D4sz8XkicS8nz1yXriGte2j8EhWunLCzFJDxxuEvxdAo` | 2 | 2 |
| `D8cJRpXaCWVK8c3doDq7Ymoz2XE4WyhFhbgNytWwqptA` | 2 | 5 |
| `F6m7ekGJrppU1yRbtpjuWpyKayQaT5aNdAXtz9dFocw6` | 2 | 2 |
| `FAujBZmXTZwJ6XcW2Maj1nMyFChvRZ2EDkxKRUBnGLG3` | 2 | 2 |
| `GCjRr9fnDErzdwyWkhVytEE6Vg2XZzksHzLPgSAfenHy` | 2 | 2 |
| `GUU6xSKwMuFqkn3bDLb52hggKzR7vkxrGmdr6tQ7CW4d` | 2 | 2 |
| `Gkncz64AMjaZoabVXwcThZPA3Cfb2UfGSNdicUqGP3i` | 2 | 2 |
| `Hp4UUs8JAi7q3op3Jdwj3mNxbT9nfMVurX9SAVEWW4Z4` | 2 | 2 |
| `gKKisMKszWfyAsg5L4Evm8mHZDApgHPgSUbESF5y2fc` | 2 | 11 |
| `zkbfSLFQ4CVMJ4MKGUW6NbwDphek78wioqW2zopke9i` | 2 | 2 |

</details>

### Group 3: 10 tokens

**Developer addresses:**
- 0 of 10 tokens have a `developer_address`, with 0 distinct values.
- **Shared wallets** (on 2 or more tokens of this group): 106.

| Token address | Name | First pool created (UTC) | Sampled-pool DEX | Launchpad | Developer address |
|---|---|---|---|---|---|
| `BPAoSk3H62pkcmaQqcmzSvyouNsHmUQC9Tx7DNEJBAGS` | OPENAI PHANTOM | 2026-09-05 11:09 | pumpswap | — | — |
| `9fpBf7gjFqqKrSLdXVF37dAUiKU5G4qKAJbfr75upump` | HORMUZ TANKER CRAB | 2026-09-06 11:04 | pumpswap | — | — |
| `4iNLQG1aywFM1fPPXihUgSSQ6qGrFyAERUUpFZ91bonk` | IRAN SHIELD | 2026-09-06 11:09 | pumpswap | — | — |
| `3iN7HK6aDdfQP9rgLdj7ENATcr3jbrqxE4bQySYqBAGS` | Kospi Chips | 2026-09-07 17:08 | pumpswap | — | — |
| `4xQXQCi38ZDd5K3MaGAN5sxeh7AgUN1NDMTauPSJbonk` | Roman L2 Telescope | 2026-09-07 23:08 | pumpswap | — | — |
| `Ccbc4yshJpcvUc9AG9XoTXDJNfXTaPfyazYnyLbPpump` | MADRID INTER CROWN | 2026-09-08 17:07 | pumpswap | — | — |
| `Gg2pB9UAWWYoz6LvPgYdGcYv2fkNYTSBUPY4R13GBAGS` | Huawei Dragon | 2026-09-10 17:10 | pumpswap | — | — |
| `A2X3KXoUvdU8Vw1ajZaeuAinr357Mn72X9mzvsAnmoon` | Brics Pay Dragon | 2026-09-11 11:04 | pumpswap | — | — |
| `GczFbeWo9DgCXCHN7CAouSkpFkv711QRa3sPzGJhbonk` | PROMISE ROVER | 2026-11-10 16:56 | pumpswap | — | — |
| `BC4XHqWruNWw38iwugKz1TRHZo3Wx9AYUSM3eMtrpump` | SIGNAL WIZARD | 2026-11-11 04:53 | pumpswap | — | — |

<details><summary>Shared wallets of group 3 (106)</summary>

| Wallet | Tokens in this group | Tokens in the whole sample |
|---|---|---|
| `41g6ZszUMGqw5dDokJLDtGiyzpCoXYMR4BUscxaQeAtK` | 8 | 8 |
| `EaimNCHkQhdAdsroKckxRGbiiKYgxDkb3iUawqGUwuzj` | 7 | 7 |
| `8gVeK7SE7JRnzo9G5Ppszj9YvHMAjcA5fGPXGRS7tb36` | 6 | 6 |
| `6SBFf14gxN1KYEBw2YSvjwEVm6GEYcJ2fpoZ9Ursh8bS` | 5 | 5 |
| `8oXxAHso8rs9fWWNazyzcsK4qWi3qjD9o3aNKVLQ9WZP` | 5 | 5 |
| `92aios2R2XXhPkeBqEmwDB8EQ8sZFLBPBpt1X3N1xniD` | 5 | 5 |
| `9Ltm7xhShrSN1JwTPyVXJaDJJJDGRX7dt7u4tA6pnNW9` | 5 | 5 |
| `2gF3f6gXpupHDmqWHQuoXVLXXYfeCTsMZmQuBBBnJfFm` | 4 | 4 |
| `2vYSpKPGs1ZUxfceg9Pnea2QeXQzUh4KPo3FadDdKfJK` | 4 | 4 |
| `6L7JuHvdVrgDcVV43DdjHAEdQaHwb4H3ittNL31WupyQ` | 4 | 4 |
| `6UmwTDQvPQMf7u9Y9bAaXzn74zd7g2VWtnjHeRFKveho` | 4 | 4 |
| `7t1LTnuAHdjxt5aG2s9S88RRynxMEtH7TcsCfQd6HsAY` | 4 | 4 |
| `BzxKe5h8dkW9Cn44XFx9QVR2f2BRfRmhopr6aTyXHFXB` | 4 | 4 |
| `CFudUs75rMA1bNZ3H7wGhP16HU2RU1iWZJp2xd5JvwMn` | 4 | 4 |
| `DSk4pb9ZKXp89zqQJ52ReUemvrzvyQrQsXxwgTT1fWeh` | 4 | 4 |
| `G3DFwERH79UV5bfL6RraJoTLCNXSXJQ7MjzPLxhVsocc` | 4 | 4 |
| `2uCq9EL5qPD84knSsj5hSEoyuCuDDs5qa8vBeRLkRnFA` | 3 | 3 |
| `4tuNXRX5oJsiZgooRhxwLtkrSFYreEn4DEqzkQyq8wiR` | 3 | 3 |
| `6ks4pbZPrcfYXL5ZSHGgd1ntjwpqE1mnP4NDhFRt1k9v` | 3 | 3 |
| `78h91GHsF3onz7hh7Ra3tUJSCq8xPxx73JG9UiHHybnZ` | 3 | 3 |
| `7DXvDFZV3YYu5Pxje8UJFUsJdbWEwnMCNB2ge2Ku5Nh3` | 3 | 3 |
| `7UUj7JbWnHkQA2wwsmKXoJBsJyx27bCLDfLH69KMyxFP` | 3 | 3 |
| `8kDdjxPFYXZSCb6fdaiycD5TU4AcVn4yMFXHULe8xjzh` | 3 | 3 |
| `A6CMi9UjsqHXcyazWHibBmVCHaESJr3nbgwrPEbT2vPP` | 3 | 3 |
| `AGpLGBM4tWTc8zQgmrjwK9tppGeeYHn17nrrpckvobd8` | 3 | 3 |
| `BfA5rY7AprY8AuAhg15H7j68XJTcn49xx9DEPtJkYPNx` | 3 | 3 |
| `C3TgeFu6hJBTJnaV6tZe2pbQYGURCmWKzmjGx4jijLW5` | 3 | 3 |
| `C8kZrTpouPPy6rkH526J22yKZrycPE6d7q2LYKRcCGny` | 3 | 3 |
| `CePPb8tWLF23iVYTpYpmFDA72Eum4q89JCw2Di68QWYF` | 3 | 3 |
| `DtdGKVs8cAiJ6kbZwrw9X3uJuB2YDJ1DgHWLUwPzUKHq` | 3 | 3 |
| `EuSpH5Zcs7KyVJJK3Zt5WfZfdQMVUfjWkK5ZoxyZ5Hps` | 3 | 3 |
| `FRc422sA93FbhHyHBRxnZ5FmFwNmt6dryHxV6fdPxEti` | 3 | 3 |
| `FfcNePzk7iSbTg9YybWQCgQEgrWsmfjw5Q45uB7Ata4y` | 3 | 3 |
| `GEmWxkhhHxdc7mTs1CsbTUk63h75TLyS1NPdcQ6fSSFR` | 3 | 3 |
| `GS4BrWVmBjzFZ6jJAG88463TpEBq3YZanJPqoZYd95j6` | 3 | 3 |
| `GVP3zHUxeYTAtpMn6YUNHGa8fEhUzshEBsqMbBxinBUF` | 3 | 3 |
| `HZTM9CAzC4bS3jHjTzeszNDBqBztomSWAcZCPFpeXZfy` | 3 | 3 |
| `J1fnW4PrXjkLLdPSEfyBSp3zYRoi5mUQBYAAAwQVKTRn` | 3 | 3 |
| `2K4H47wpqtMJs1nsbFQUUEHTwHtHNxFFQkyxPCDAKzWz` | 2 | 2 |
| `2NbKCDiSh71QQGDuiyoz3AXZhhDpY6j5TYcqxWydLyCS` | 2 | 2 |
| `2tdCdiiwTH4SB7Pe4HDmWz4pZrafhG3sfQ7buohjzdKM` | 2 | 2 |
| `32s8VcXZD4FudLjH5YaYi54CDwbjMhpAbK43hrMNhKec` | 2 | 2 |
| `34YnEVUH9gktHvCMw5N6CLVsUGTciGT62BUdEqwGsbWu` | 2 | 2 |
| `3R8jFC8ssaqWdUqcbkrF7mJsFF3HVfqi777WdEw9ribw` | 2 | 2 |
| `3kg9yCQGnc2Z7Wqi4U4spY7i8RkhnMBVKfby2RsHgMSf` | 2 | 2 |
| `3pa5JtpjjsN5vDmFJmXnTB26uZuUbb3e9dVYtqDCza6P` | 2 | 2 |
| `41bVsoapB1Gvzm9kP8kYT8DWZhhMWyvyzWU6tUSFQK3i` | 2 | 2 |
| `4PmiGKXUAJSUeM7PDwfMd5pdHY4MVw2Udo5vEDX7YBgd` | 2 | 2 |
| `52aYRkfcpvAKMLKqBPHjkCUrGGLEDiNqmAbYc6hG1zZZ` | 2 | 2 |
| `5E76qszn2v3Qtb9QHLuaSQXvsC6YgA4XqtRUGjzdQi34` | 2 | 2 |
| `5EBPuB9CqABTvf1HMFKSwckkHFNn5i5oMJCKwFU6WAvp` | 2 | 2 |
| `5HoqkN6H1XN2v95N2QWDRXWZBZBtvRxYvC2oZD9B2Rt1` | 2 | 2 |
| `5N4D3EBTDiWtAfmcUajXDDVMaFohPT2T88Py4CfSPJ1n` | 2 | 2 |
| `5cDmGGtsgaJ28e6xG1kr6DCiH8UkrXLe4k5kSamotiAC` | 2 | 2 |
| `5dDjtLfyYjWn8XMRwsC5ajjMTBC3QzYEg69KzTBwSFwm` | 2 | 2 |
| `5uzmYbgtccUdWGySkG9ncTrTVkD2U1FNaQVNuShSoj7d` | 2 | 2 |
| `5vxmkN2pDo5c2XWQSiomkcriFEcvmRcqPmmLb5iYhiy6` | 2 | 2 |
| `63kjUqMyuoUjgSmY9PdygDjUXZc4wAd25KXySEdxnQH` | 2 | 2 |
| `69dtYvoDMYSfvk6CXyhcmqRwsoxDUDZFeMpCbHSon92K` | 2 | 2 |
| `6AW5UotbhAQ4L5ufhJU2MG9yEQJesD5uGkaL4iCBqLQn` | 2 | 2 |
| `6r5dveYRxBx5492QJLUJuQkK8vXaiw4yWw82hnBe5XGF` | 2 | 2 |
| `7BiXRBN4S6dAMKNFCQqc6hNh9pCGQHaFwNB4nso3yy5y` | 2 | 2 |
| `7Sf6pBXcFDeLxpE6h8gpaKzfdgBQudw7ge568FA8EBPy` | 2 | 2 |
| `7ZC9fmy4KfHuo2BUBbc3XKQvjn4D3ZUEQtEbz3EpfjJB` | 2 | 2 |
| `7hmdgRizcy4WPo9SRxmacvggTWSP78j8CyUJbWptBN6C` | 2 | 2 |
| `7j1J9bSvvYygkSMGYEXT3K16CEmo77Ad1GKMZqZo1Ry2` | 2 | 2 |
| `7mUiBBEdfeDFLoQpXZQfh2Uq17S48QW6DzffZ8dvm4xb` | 2 | 2 |
| `8JHgSHUxEVMzGuH245GBeLQtBC8RnBxbFngS7FQ6QkUL` | 2 | 2 |
| `8q5jDMa4cW5JTWzm3gRnQPdtfTsXULiKJApr3jEBLeyj` | 2 | 2 |
| `8sT6yh9u3uVjsX8xcHKqe52bmndPgBr4eHRruex5HnL3` | 2 | 2 |
| `91C5cSNMVpRY5AfMbp4yv7fgkDJ3Pq1s9h1oG9LUY3d7` | 2 | 2 |
| `9QPquSMgbVgJNoeDFWaoFfCwAyhSfBbj34HDgQ91VcMz` | 2 | 2 |
| `9oExUYWF8Pj1YNRUAMV2enDBphNEUULpRsFdcArxGSce` | 2 | 2 |
| `9vNmtJXw3big9egbFS3AtHLWYMkYZTychd9NxdNkgTPB` | 2 | 2 |
| `9zbb7u13m6PFwNngHNVPrYBpVETx9ezntm6mueF8EKqZ` | 2 | 2 |
| `APfrSsqZ999gMBkWDgwFqSYYBMTeySQY1PEyZCdmj9T7` | 2 | 2 |
| `AY8Rsm7JT4Fu9GyPCSV3r3tQZgwYFgsCiArzgMFY1tAE` | 2 | 2 |
| `BHsgK986Dpx2NZLRNoaAWKMWxLv6LYhXJAjPx3GZJRSc` | 2 | 2 |
| `BMPe8TkvTaR4u9PQATWLBRe6aD31YCViDckdXSygSfFE` | 2 | 2 |
| `D1LYfJ3ZLSoo3hy8kJX3VeqtuEqYaKa86nob451krp8s` | 2 | 2 |
| `DAqhRMHfHe8WbUdPtZd5n56FvGhnFJdCbqpEkXLmxMNQ` | 2 | 2 |
| `DbgF1MAxBn6vfytuU5ZWxsSd5kGRqNhg1sgWb3gvtwrA` | 2 | 2 |
| `DeZ9djfY7hCwVFUHNoNyQsPCip9QAg4qFUApozgey4n` | 2 | 2 |
| `DtZ6HxYpNCn2KomdYtPiT4xtVhYUsgodajqqe9fDptdG` | 2 | 2 |
| `E5GTk3h38wDJLt5434XkjwUvD67wDVPMwxCVBLWP74TG` | 2 | 2 |
| `ECFtchjgTNpRLnWvMWRvySSMUUcMxzgew6LHdbeGdaPS` | 2 | 2 |
| `EPmjoYoRaMUSn5nCYG5DXWPj9yjZBBiaMaQuFJMXbscr` | 2 | 2 |
| `ETUKrzCQGTfP3KZ13d4Xjy5rx1uKSy4T7Ai9gHoyer4P` | 2 | 2 |
| `EWMRy4fAeeNNsm42SxsT6T3Ky3oFs2EiYUZyRywYYEp4` | 2 | 2 |
| `EgSKd61hW6Gzzo4MK2UiCiRgoXsAq7bPFU3hXJozkHwR` | 2 | 2 |
| `EnZSVsVb7rpdCSotcBvf3tHfYgkr9ToJw21raV9ve6wB` | 2 | 2 |
| `FRr7RFQMPLrYwq6k3XmNRvRMgYjpLKQPb4kggZd6H2zw` | 2 | 2 |
| `Fe9G8GQ7NsnSZK29nJSU8r6dS9oNmy2ttDJij5gY5Eej` | 2 | 2 |
| `FeqpJxa7mZJpvWRT6kACnZwnxeXxcrEwxnpkcX2npF2E` | 2 | 2 |
| `FhrogwoxRBGi9F5vRhJagGUTc8V5L5gLXGdzpkBYcKvh` | 2 | 2 |
| `FkJsiZASQaDJkrXpEQ6VRu5WM7s2hcYiEQ1LjjNDm63R` | 2 | 2 |
| `G1hiMqRZzw6YkkNYHhrY6QBHUGypyAN2ZErMtiAm3DsF` | 2 | 2 |
| `G3wvNnvcVZTRj1pGFjHjVDMYKeo4yjNdiQgeeg8Ewdkp` | 2 | 2 |
| `G7zvt1DveMyjqeoXvc4TKs2i4yRQHRJ2mRYNCKXUjj1N` | 2 | 2 |
| `GfebZydszCJa7fQjmbwExoSng1TFyKDAUnXJ8wZC3unD` | 2 | 2 |
| `GhAeuY7HSgm8tSApDs5VuZCv7TW3Kk6agu2aRQsguMsq` | 2 | 2 |
| `HB6nGKWjDyDMvzidcqi1hdWBDwiqPn7hz1wTeRQXNXNK` | 2 | 2 |
| `HmwwAZXuLTjtQ2tfTTzLBJEZSp37HFqjEnvZMciyTc1A` | 2 | 2 |
| `J5fNwKqdn2TZF7cUyrESh1yF9G8FwTTC2HW6AGSfMEyY` | 2 | 2 |
| `TKzgvhsrt2U2e3Qs15TLwDGQW79peoUmJyUCaDC9S8o` | 2 | 2 |
| `cLPwYGnTG58T6LoCJXWau3zZKBx2XCx58st5iUVjToq` | 2 | 2 |

</details>

### Group 4: 8 tokens

**Developer addresses:**
- 8 of 8 tokens have a `developer_address`, with 5 distinct values.
- Most common: `5kxVvkHtdFFNbZmSveH5uULTV664UNBF8ozTGA2h2PHx` on 4 tokens; `DDhYL21S9yrqB1d8yoVtNwFFgkHRcfpq1eR96Do8v26H` on 1 tokens; `6nPnFrpkUAT8zpG7on96XYbp8UuNmKXDDRBeHCPZa2Li` on 1 tokens.
- **Shared wallets** (on 2 or more tokens of this group): 69.

| Token address | Name | First pool created (UTC) | Sampled-pool DEX | Launchpad | Developer address |
|---|---|---|---|---|---|
| `BvbKvdJ1mxFj3gHrYoimMXK5L7JZHW7kxRSQ2oGmm3tU` | Kardashev II | 2026-09-06 05:10 | pumpswap | — | `DDhYL21S9yrqB1d8yoVtNwFFgkHRcfpq1eR96Do8v26H` |
| `Am7JveZQAeLcTSBvc9hGzLe5U6XqUfnpULzt4CxAAYCJ` | she goin | 2026-11-01 16:53 | meteora-damm-v2 | graduation 100.0%, completed | `6nPnFrpkUAT8zpG7on96XYbp8UuNmKXDDRBeHCPZa2Li` |
| `E1stW4msaHhQ9BJd68Lu8N5E4MdaqEP1tYcZRdBN3PVX` | Power Inu | 2026-11-02 05:00 | meteora-damm-v2 | graduation 100.0%, completed | `2AjTW3aP2wbrNVdWcuowQqrsznhcvo4sFYUPqNJAFtmS` |
| `HBokRGAEFnqov7uELzPtAyY2BucPrpr4QNzdcakuGqRx` | Field Atlas | 2026-11-03 16:51 | meteora-damm-v2 | graduation 100.0%, completed | `6e7MxU4WKtYmCBdbZGMLgaYPwPq4a2LU2cWFu9vrBg1i` |
| `5QMgN24UUJkCuhCVYMdNk3Wct8agbumDptg6kEohhwa6` | GIMODELO | 2026-11-04 05:04 | meteora-damm-v2 | graduation 100.0%, completed | `5kxVvkHtdFFNbZmSveH5uULTV664UNBF8ozTGA2h2PHx` |
| `BRLqHXVE5diWPSsFTQ929gySV4Rct4AJXPWKb39Mq8xn` | GIMODELO | 2026-11-04 05:07 | meteora-damm-v2 | graduation 100.0%, completed | `5kxVvkHtdFFNbZmSveH5uULTV664UNBF8ozTGA2h2PHx` |
| `6JJX4v7eJTzYQZM6Fe799beYoJKfr57ZJqSdtK3FxfeP` | Cash Cat | 2026-11-04 10:50 | meteora-damm-v2 | graduation 100.0%, completed | `5kxVvkHtdFFNbZmSveH5uULTV664UNBF8ozTGA2h2PHx` |
| `9pcPPWWS7hBexoATByEU7pMWeTVGLFQb3Xg5URrTHBeP` | Cash Cat | 2026-11-04 10:53 | meteora-damm-v2 | graduation 100.0%, completed | `5kxVvkHtdFFNbZmSveH5uULTV664UNBF8ozTGA2h2PHx` |

<details><summary>Shared wallets of group 4 (69)</summary>

| Wallet | Tokens in this group | Tokens in the whole sample |
|---|---|---|
| `2djzGHsE9WbDtuVPrcWdHnRyWtSGyBjHHLC7tWJNyeN2` | 8 | 8 |
| `3eDmLM3DTpJvrgMQtovRFfxsEnkiWsssH5sC7WVD5KGY` | 8 | 8 |
| `45qN2T3FQvbQQ7yu6E9roHSKbrC6nw6iCf9k9C6L45pA` | 8 | 8 |
| `5Q1vjhEra1izDRc6aQwwM5gZBYekN6fLiWtusSJ4S9pi` | 8 | 8 |
| `7x95wTvYJAomky7oAxw9Jrmjgr8vribT9ZphrQxhEoq5` | 8 | 8 |
| `Fz11m9Lem42XAZ7uPo5jr85iZKadpaWxyzUB43iCYUC7` | 8 | 8 |
| `GadujcRuhK4WNpv1z8TYVzKTR2wL2c4x1BAe9HbtLJEo` | 8 | 8 |
| `GzRFdVZkxsY1pZL9Me3AghmkSuCTPsKLsEaJuqvP5YkX` | 8 | 8 |
| `H37K8AkA2J4XA4XqUaMeJw7JY46QYKRyP9LjGSETUUt2` | 8 | 8 |
| `Y3SjozMLDaKHz587p74m5KApAGZ3g6yJpnK2MHNM6x3` | 8 | 8 |
| `fjoEZaeitHiZrXRV4BJKo5tpecbLw1r5ZxmF5dUfcBa` | 8 | 8 |
| `561jkMG3PScKvR5M22w49Gy6hnR9J1ZP6ccYj1RFt8KT` | 7 | 7 |
| `5SkPRCwtaojwPcdrP3sQ6wRcbmrvtBsfa6wCT23z8HBQ` | 7 | 7 |
| `6C2RQ2DopvhztRAjHMZckxAYnnkRpSVbkTUdbsMByLKJ` | 7 | 7 |
| `6WP3QcDBnDJFg854PRLsLQbMDxqYUXTEqntBRXBcvaoC` | 7 | 7 |
| `6y8U3HEyKetMe124GjbgPRXiC3sYTh4KPDc2pArs7hmt` | 7 | 7 |
| `7NmwLTu9FGgSE2ghqzQsFG58YbznY6m2bB9CpmdTXnin` | 7 | 7 |
| `7P5vvojaUrVLE4iqSXfgcvXomjDXSboYW763n4qsqZNc` | 7 | 7 |
| `83wGb3CfK4nnGm2acbL8e77dXfCAnzRrUPbgTrnnRCxt` | 7 | 7 |
| `8zisNfWbwDvADKP86VDe5jAdGaTgEH5nHKPHeFid2WHh` | 7 | 7 |
| `93aWJnZtAqcuHMouHi5Nt6c83YiFBkt86QTiKkVzPDcq` | 7 | 7 |
| `9VUpAosHZ5xrAHHiHXKsKkuxqtaUFa3so2vR43gM5oid` | 7 | 7 |
| `B5D3S2ZpF7ekiCExE7h6mb3hrsQqrVKc6uvHWaqxjLzc` | 7 | 7 |
| `BibHpy4U7BxACQtiRmaQPbCbzJepykCLP4hBM25kmRLe` | 7 | 7 |
| `CX57oToYXoqB5TYA93gkKLU57mcL2FWNrFCZxuKackLe` | 7 | 7 |
| `E1Ph1NTPsXWRyMi2k3UGEbfnyawatWCCibyVbWryP1iW` | 7 | 7 |
| `EgCzPCxADPFNjkkstUQUvX1QA8MxLg8PGmatsozt2tNy` | 7 | 7 |
| `FaM6rzNU9vkQ9M1C1kqJ5eD8Hzf7NLZMo1Ex7JamCRr5` | 7 | 7 |
| `GPzzcq6gStrdooUYdmLWeA4APAnHmmn8gYCsrJpRhn3u` | 7 | 7 |
| `HD8trbkYSQ83qSGhxFJgmMYWtEQUUH3U3GajUCQmoZFV` | 7 | 7 |
| `P29FCWLp65g8aJh1mN1Qg66HSetEXiuEqy1pW2ipDim` | 7 | 7 |
| `5fdsrKph4iwexzcomxaDGh65YkSCSc3smr142Awj7LTx` | 6 | 6 |
| `5ytaL84bELRDYCWB7G9Y41jiMvNFtfM4DWSVjvkY6whk` | 6 | 6 |
| `6zQuMCLJRNEUquPByjooLXaAnuauSgizmg5ekZYSn17S` | 6 | 6 |
| `CFj19aSfYp3tw97ibZgBtyRjAcWQscnDrdjSKb3ahTd5` | 6 | 6 |
| `Cgz7ev5XCdPsCfQgqKJQXPLgkM5S8hq7ugCZA993Fwid` | 6 | 6 |
| `FLHgfdruD4xmjQpQGCJDenr4UhWSxo36LZKUjTbkEbqj` | 6 | 6 |
| `FNZCUKvW3xHuRspZYh4dj6Vg1jss7eS5qLuJBz1yUWpQ` | 6 | 6 |
| `FTRv58PNHYda4z9yhFVukmD4weKWnzAmiuncpGpWa8ib` | 6 | 6 |
| `GZigtd3FRGjk97zmoL8Ax612iXQabs7TV35Jpu3viv58` | 6 | 6 |
| `5BpLM3TqmyvGKCHTpKcbnQYaTgmZNv2yU4F5p9JVoZyW` | 5 | 5 |
| `CtNKS1hARwNwArgAGDjoF8xPHjapGj2qaHfY8LW2bfzn` | 5 | 5 |
| `DQ83k5q7ac35FC2DP9avuvXc5pbX4tjLJM4WfgRwNK2E` | 5 | 5 |
| `GSYZa73WcW7PAfi3rTZff8nAHDvmHTzGPjE58CNUCL15` | 5 | 5 |
| `3TH9NAxmDAu8k7bZ4RjLmZSszKv65AWpYTraHiR6Cvir` | 4 | 4 |
| `4Ka69oPznkuisaqToZf6TkyRw8HhVwXtPfpVnRD63tjm` | 4 | 4 |
| `4ZhKCPeLh4Ldz1afxoGMVBoWayoWRxwxDEsv358KRTQJ` | 4 | 4 |
| `5kxVvkHtdFFNbZmSveH5uULTV664UNBF8ozTGA2h2PHx` | 4 | 4 |
| `2cW86PabAaRE9EfhyPok4Zk1oD3CE2fzZAvw4egi9RJ1` | 3 | 3 |
| `5G1FNBmUwXxWXU2k4LVEsvYrfM4hjKjbmsBJN5Qq5Xrw` | 3 | 3 |
| `AcvE4uKUz7kUYQsVbajhBBi4Xx3kg979zPsJvjsLMNeJ` | 3 | 3 |
| `EVNdLKdnM7Vd9k78ynzDVY355DvKKq6V3fqtzHpPgBLd` | 3 | 3 |
| `2cQhsv362sMPB7TScrGN2ePDxiNXkZCph17U6XE1huyJ` | 2 | 2 |
| `3UmRgimVko8o31VzJorxfmAFMu7JukMqfwc5TpsqcLTL` | 2 | 2 |
| `46apUw3By9zEExEqkXqTANaxmnjyJQ3tDrcbYbVoqRxL` | 2 | 2 |
| `4Y2XWm75Ljh7p742cLusseSLN34NvH6NZiNkiXYCeVie` | 2 | 2 |
| `5k3X3GmnvP1dLH3hnuiVryrrQ6Vex8ogp1oJMauZth8y` | 2 | 2 |
| `6iBpYUVgjt4ZwJjkbHAJErTxgBMoCKmwjRBKH8XA5TJ9` | 2 | 2 |
| `7xdRPNCm6Le4tUNEQwA9z5dWYGmn12m3sMrVAbR38hAK` | 2 | 2 |
| `9bKvEY9WAUY7e2Zi9B3JRkrVtEgfBvcaVkQphwMeDAVe` | 2 | 2 |
| `AwaqwqbLQELyyXfxwREbkv94ddoLRpBa9sTpFRqgVyki` | 2 | 2 |
| `B9kRKBaBM2nsjejSgjfKfNS7cTkRhPutTjep1S4mf3fV` | 2 | 2 |
| `BndYb52S1cUu68uRSD4S29Pu3K52SxGAoVw5L3uTyutr` | 2 | 2 |
| `EMuvQriXmDQE8CMowgLaDDxa1VhDc3pfZutSEZQU2daH` | 2 | 2 |
| `F9wGB3KQxG9ntTZNcSQ6me9ESqNvsBoJC5xUUD69PYGf` | 2 | 2 |
| `FFXfCS6CMTNSvuqdD943CJ9pdFcvcAESPMzoBbU57Ej6` | 2 | 2 |
| `FaSu9TjS3SmKgV8De2ZAoEJ5Nsvpd9o8h441MZyAKR3G` | 2 | 2 |
| `FkujDsMcjgjxVMDUtJAUVFJnjHQbi5hQBRiR3vLy3t5B` | 2 | 2 |
| `z57G6wUb8TgSVAp6UWY9WN7CfZURQqURPgyGouEniqC` | 2 | 2 |

</details>

### Group 5: 5 tokens

**Developer addresses:**
- 5 of 5 tokens have a `developer_address`, with 4 distinct values.
- Most common: `9p6EB3Wf42iJ2vqpFprVY6u5q281ruAqii36kHuVLg4z` on 2 tokens; `6L97WjqagcYdn1YCZwyT6tk2rwRHgUSe2MDE7zBDtjyQ` on 1 tokens; `EwNvw8drpLRG2ATjf5CJEYsv42a2D4CRo15VKyXMT5Bq` on 1 tokens.
- **Shared wallets** (on 2 or more tokens of this group): 54.

| Token address | Name | First pool created (UTC) | Sampled-pool DEX | Launchpad | Developer address |
|---|---|---|---|---|---|
| `4EEFJziZf6zz7gXwCTSzcHiu76GKtNumkZnqmK5jFQpr` | Wrapped | 2026-09-06 17:06 | pumpswap | — | `6L97WjqagcYdn1YCZwyT6tk2rwRHgUSe2MDE7zBDtjyQ` |
| `DasMtCseZ7EvcidLDgbKgtVVR8Md6zevetMUY3ermnfd` | ANONSTOCK | 2026-09-06 23:06 | pumpswap | — | `EwNvw8drpLRG2ATjf5CJEYsv42a2D4CRo15VKyXMT5Bq` |
| `GGbRALZp8AfrmmXmQVBP3f8P8i8p1DJBH8oSy9vNP9sU` | Hoodlana | 2026-09-09 17:06 | pumpswap | — | `Ew3efkADLUa3AsBmXxxiAvF9UhuNE7o5tT2BYAoodkjq` |
| `F2fVNXgc1rGJQttH2uY2H3Gq94FGEwdhuWv4izkGts9h` | Stockhold Syndrome | 2026-09-09 23:04 | pumpswap | — | `9p6EB3Wf42iJ2vqpFprVY6u5q281ruAqii36kHuVLg4z` |
| `Ck1Qess3Kigr819uwdUKrCXSx5GGyXDMRF3qerRBKTdx` | Stockhold Syndrome | 2026-09-09 23:06 | pumpswap | — | `9p6EB3Wf42iJ2vqpFprVY6u5q281ruAqii36kHuVLg4z` |

<details><summary>Shared wallets of group 5 (54)</summary>

| Wallet | Tokens in this group | Tokens in the whole sample |
|---|---|---|
| `4Dr8HmRXZ8iUj2jXLFMnKrQmKALPoUhk3iwWojmfVe8b` | 4 | 4 |
| `4hkZRUGT313Qi8vaG87N4gYMPjtqgpmLEhRd9Htx4dQi` | 4 | 4 |
| `6s7eMQ4nJGt7QAYhrrvjWv6ngKZsnqbM1vntN8KxVQ5i` | 4 | 4 |
| `3courntrzsMajSVUfpGqr8ghmXX1GrvPthNCNqLNWCFt` | 3 | 3 |
| `3xe7vPBqwwF9uHB1LJD9b47e87N5u2Nxo8KUSLLqoih6` | 3 | 3 |
| `58Yg8TVqa7xHhiZVKywCEUb7eQpZKZ3Hw8dFkdophve1` | 3 | 3 |
| `799SH9SQHnGxDjERjNYNwetGuXNxxNadzDcSFYVnPGTs` | 3 | 3 |
| `7XwMSbXjGtF2Vuf2MhLfNPPrpWf31HTXp3wy3xEWpptK` | 3 | 3 |
| `9tQE54VgkhUd7DkPczVi9tKRJDAUuX7xBzSgNAUsu1fX` | 3 | 3 |
| `CWDw5osVgMperwWoZsRmzcpaYUJ92BssH8RGMVzWZAK` | 3 | 3 |
| `GWu122MEMXTun2eYi7gJy5g4yDfUe7njMApgsrLNH7JX` | 3 | 3 |
| `Gg3x8abWB6M5K2MaSWy5zerB1sRFmeRSmHVkEmxLJbU5` | 3 | 3 |
| `HocYFkRXcz2LkwHaohN3ABfu7npuUJYyX69mkERpBbWQ` | 3 | 3 |
| `2yhDkNG4mVZ8aC2CW4yfASU9mSDSUNFsoTCj4gaoj7p6` | 2 | 2 |
| `3MgRU5REBJc6AiqSGcbS6CAaCeG4KeTGMpUwQzU212Tu` | 2 | 2 |
| `3W4ik2tinoDzW1Cqi1WwNjaqDJk2W1TjH5BDzeXTfGZr` | 2 | 2 |
| `3Z6LthWi345rU7XFa8tBZa81RrT6DbGEF4g61HbEq4HX` | 2 | 2 |
| `3vRCuz1o2PWyy7Stap3n214q2dxTiALVZPcJBZYtf5vo` | 2 | 2 |
| `4UCSDDYGdcMUjmNJSTRRAUN6ev9H8BQ9z4hNbZQ57kvb` | 2 | 2 |
| `4V8vm4avojJJhc7TWj5FEC7WAbiRnj4ZSPDqgsdZDFFK` | 2 | 2 |
| `6HLNaEKVcqvQ4axnwZNjE71zLaUW16mHp1PGHDCrsUPd` | 2 | 2 |
| `6jdbiNcWzpk6m8jds972xqoCruYafUszBMmqPFBSLrvN` | 2 | 2 |
| `7GbiS8SDb8de7UtFdJhHgXcBgnqqhVxyVunPpafBttZA` | 2 | 2 |
| `7JpcFW3Kwvpk4RimBLM2DaDbYF6miRNo4KyRC8QVpYqc` | 2 | 2 |
| `7xfFhE4gvne5be1Q8Qxvw8W55QAJTqrksZB6tWgCRque` | 2 | 2 |
| `91jLNt612HjuFQ1VrQzDm1bfvAWBodALguXXG8V7ry6n` | 2 | 2 |
| `9p6EB3Wf42iJ2vqpFprVY6u5q281ruAqii36kHuVLg4z` | 2 | 2 |
| `9yz35Ty26F2cn5w9rmvwK1ZLusntSc92jHhB3qBVM3UZ` | 2 | 2 |
| `ASA4euK5Lx7Wz3ntmsJufkCjfBkKFjgxo11pMwmBa1FW` | 2 | 2 |
| `AtaQxXmqGuMJsRgAx9RZ8bazudovxf2uThQjF3eDQHMM` | 2 | 2 |
| `AviXfnnxPkyKF5QBD6hPAT312mJUR39uNfVbQfkRw5pb` | 2 | 2 |
| `AxzWCGj6arNsJ7L48tRjcRmWSuaEUnWBohXHVRMGSxcM` | 2 | 2 |
| `CEKpRVBrXFKWRu5UTimyhSMDAZU79z9mBq4yvsnw8Yhu` | 2 | 2 |
| `CHNENwVVRUzbo1w9QmfJM9PX9QvhLhBTP2jsZJniCEDY` | 2 | 2 |
| `CMhbo2aKSgBbbFLAk9T7n5f2sNYmEjhvaDT9vAqyEE7Q` | 2 | 2 |
| `Cq95dwweWkcUh7LQMPpStF1iPXm9i21ym7Evqfk9vbJK` | 2 | 2 |
| `DZAa55HwXgv5hStwaTEJGXZz1DhHejvpb7Yr762urXam` | 2 | 11 |
| `DmCvd7ixFKsP4R3jN3pXbwhjN8n7KbPvEvBPyh6vq1Jk` | 2 | 2 |
| `EQFFsYoRocfhSAcwdTVmk8cBfe8pjWYujAdRT6bk3879` | 2 | 2 |
| `EueQF63SXhvHKXyyNDDMWbMpQQXY5yqHwcDuCnT6mMMU` | 2 | 2 |
| `F9KdEA6aEK3JcWjjuVKbayBUHAbtL91y8B3UWjk4uxZ9` | 2 | 2 |
| `FEL4Adahna33jmXXGCA9d3EUciiT9NCJ85ohrvYERptW` | 2 | 2 |
| `Feo45SpTAUs9ZgugZfDwr27SkuQbEBJeiiM7ACQ45T3H` | 2 | 2 |
| `FnSQfU4HR91ozwHU5y6oo9gNZfjz39G7aSWuD2LYAUTK` | 2 | 2 |
| `GDiEqBtVgJLP3BJgjftWXaMmkiXcK4yyPdRAf5PcaAUR` | 2 | 2 |
| `GP2kBoPFZ1PS31w9Tkc68Vvh5hGJoG5HiykakFqDdMtB` | 2 | 2 |
| `H2X7MLNNqSXkwH2yLgnZ4L8jodRWsmHoBd4GNNJmPZn1` | 2 | 2 |
| `H8vgn6b9hMDRJ7eCHBqkr9fMQgLE4NXzir7p6w9TESaa` | 2 | 2 |
| `HN71SmMqEXD7H2V2eMLzuJHXmM39VyT7JUbNRrQQSXNe` | 2 | 2 |
| `HnsyGLRb56nQQqEwBoYhaQN1AYZPvmtz9DyZWhv4UvHh` | 2 | 2 |
| `HxgLLTmh1m871To1BM5MDdREtnqqMFhX8xLvEceWwUb8` | 2 | 2 |
| `JXb7XothiBCSDzxA9y6L19S7vL2vFgoRRnnhKoXMKRA` | 2 | 2 |
| `ns4hnC7SNSExcBFKxmYs34NDxhuyvSasVwjVitxHFpx` | 2 | 2 |
| `u2U49gnKVDHNmzaQeih77ZHBupPKGEzYXoVtFMVPy1e` | 2 | 2 |

</details>

## Step 6: Cost to scale

| Item | Value |
|---|---|
| Step 2 wall-clock time | 1536.1 s for 2,000 tokens |
| Seconds per token (Step 2) | 0.768 |
| Calls per token | 2 (Step 2) + 0.195 (Step 1 sampling) |
| Hours for 50,000 tokens (Step 2 rate) | 10.67 |
| API calls for 50,000 tokens | 100,000 (Step 2) + 9,750 (Step 1, scaled linearly) = 109,750 |
| Calls used in this test | Probe before Step 1 (1 megafilter, 1 top_traders, 1 top_holders; `raw/probe/`): 3; Step 1: 390; Step 2: 4,002; Step 5: 74; total 4,469 |

The rate measured here was capped by the script's own limit of 180 calls/minute. `/key` reports a limit of 500 calls/minute and 500,000 monthly calls.

## Problems

### Failed calls by type

| Call | Failures |
|---|---|
| top_traders | 5: HTTP 500 ×2, HTTP 404 ×2, network ConnectTimeout ×1. Tokens: `HgGy87JyGZ8DiNZtNoekN7v7UdiDW9gCjAgNLJMWpump` (500), `EzfgjvkSwthhgHaceR3LnKXUoRkP6NUhfghdaHAj1tUv` (404), `7CqbWnEHCter9xRdQMWbqntshFnoHYRkK4BNHc1nTp54` (404), `71BdZJCG4BrsyQ7ikdnRSuWbNbbRLoqo5MUgZ8Bjpump` (500), `7zrK5g6gpstyhRaUiSxx9tekyXqYN1k2gYCNptX1pump` (-1). Recorded, not retried. |
| top_holders | 0 non-200 responses. 108 tokens returned HTTP 200 with an empty `data` list. |
| megafilter, tokens/multi, categories, markets, coins/list (Step 1) | 0 |
| token info (Step 5) | 0 |
| HTTP 429 (any step) | 0 |

### Assumptions

1. **First pool:**
   - First pool = the earliest `pool_created_at` among the sampled pool and the token's top pools in `tokens/multi?include=top_pools`.
   - Pools outside that top-pools list are not seen.
   - 69 sampled tokens had an earlier pool than the sampled one.
2. **Age is relative to call time.**
   - Age is measured from the Step 1 start time.
   - The megafilter age filters are relative to each call, and the 332 calls ran over about 2 minutes.
3. **Position within each window.**
   - Megafilter page 1 sorted by `pool_created_at_desc` returns the 20 newest pools of each 6-hour window.
   - Sampled pools were created a median of 26.0 minutes before the newest edge of their window (90th percentile 94.9, max 239.4).
   - Within one window, the sampled tokens' creation times span a median of 48.3 minutes (90th percentile 113.5).
4. **Same-window pairs, N = 3:**
   - Hubs removed: 155 of 4,133 linked pairs (3.8%) are two tokens from the same 6-hour window, and 146 (3.5%) have first pools created within 60 minutes of each other.
   - Hubs kept: 938 of 111,443 (0.8%) are from the same window.
   - Across all 1,999,000 token pairs, 5,280 (0.3%) are from the same window.
5. **Stablecoins:**
   - Stablecoins = coins in CoinGecko's `stablecoins` category that have a Solana address, plus the wSOL mint.
   - Stablecoins outside that category, and other wrapped or liquid-staked SOL tokens, were not excluded.
6. **Candidate token:** the pool's base token, or its quote token if the base token is excluded. Pools where both sides were excluded were skipped.
7. **Random choices:** Python `random` with seed 42. Up to 8 candidates per window; 2,000 of 2,546 survivors.
8. **Label rule:**
   - Keyword rule on the API's label fields.
   - In this data it matched only `LP` and `Pool Authority`.
   - `Mayhem Trading Agent`, trader `type` values `other` and `meme`, and social-handle labels were kept as people.
   - Unlabeled addresses were never dropped as non-person; only the hub rule removes them.
9. **Hub threshold:**
   - Strictly more than 20 tokens (1% of 2,000), counted on traders ∪ holders after the label drop.
   - Wallets on exactly 20 tokens are not hubs (6 such wallets remain in the hubs-removed data).
10. **Wallet-token link:** a link exists if the wallet appears in the token's top-50 traders or top-40 holders. Both endpoints were called with their default sort; the traders default is `realized_pnl_usd_desc`.
11. **Shuffles:**
    - Curveball with 50,000 trades per shuffle.
    - Whether the chain had fully mixed was not tested.
12. **Denominator:** shares use all 2,000 tokens, including the 1 token with no wallet data and tokens with only one of the two lists.
13. **Step 6 timing** was measured at the script's 180 calls/minute cap with 4 threads.

### Data that looked wrong or unexpected

1. **`launchpad_details` docs vs data:** the docs say this field appears for non-graduated bonding-curve tokens, but 798 sampled tokens returned it with `graduation_percentage` = 100.
2. **`/key` counter:** it rose by 3,987 during Step 2, while the script made 4,002 calls (including the 2 `/key` calls and the 5 failed calls).
3. **Generic holder labels:** some holder `label` values are `1` and `Wallet 3`.
4. **`Pool Authority` label:**
   - It is on 1 address, which appears as a holder on 202 tokens.
   - The `LP` label is on 2,191 different addresses: 2,187 of them on 1 token, 3 on 2 tokens, and 1 on 3 tokens.
5. **Unlabeled high-frequency addresses:**
   - Of the 30 most frequent addresses, 29 carry no label at all.
   - Their counts are in the Step 3 table, e.g. `AgmLJBMD…` on 560 tokens and `8psNvWTr…` as a holder on 459 tokens.
6. **Negative window offset:** the minimum is -4.5 minutes, i.e. a pool newer than its window's edge as computed from the Step 1 start time. The megafilter calls ran after that start time.
7. **Zero volume:** 1505 of 2,000 sampled tokens had 24h volume = 0 at sampling time.
8. **Missing developer addresses:** in Step 5, groups 2, 3 returned no `developer_address` for any of their tokens, although token info returned HTTP 200.
9. **Group 2 token names:**
   - 24 of 24 tokens are on `raydium-clmm`.
   - The names include Altlayer, Cap, Cosmos, Dash, Ethena, Hedera, Hyperliquid, Kaspa, Midnight, Monad, Moonbeam, Morpho, Ondo, Puffer, Solana, Terra, Terra Classic, Tezos, USDT-TRC20, VeChain, XMR, ether.fi.
   - These are the same names as other existing coins.

