# Launch findings per core and families

Scripts: analysis/n1_fetch.py (chain read), launch_parse.py (first-minute rules, as research/mapproof.md task 1), n2_launch_cores.py, n3_families.py, n4_report.py. Outputs: data/derived/launch_cores.parquet, launch_buyers.parquet, launch_hist.json, families.parquet, family_pairs.parquet, n2.json, n3.json.

Solana RPC ledger (data/derived/rpc_calls.json): 60,872 calls; HTTP 429 responses 46.

## Launch findings

Cores with tokens read from the chain: 35. Tokens read: 260. Candidates skipped for more than 2,000 transactions: 393.

Badge rule: "launch pattern confirmed" when at least 25% of a core's first-minute buyers appear on 2 or more of its read tokens and the median first-minute buy is under $1. Confirmed: 5; not confirmed: 30; not checked: 101.

Confirmed cores: 3, 5, 15, 39, 56. Their first-minute buys pooled: 8,439, median $0.063.

| core | tokens | read from chain | skipped (over 2,000 txs) | median first-minute buyers | median first-minute buy | share of buys under $1 | sub-cent buys | first-minute buyers | seen on 2+ read tokens | share | linking wallets | pool wallets | pool wallets seen at launch | launches the pool was seen on | badge |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 21,770 | 60 | 126 | 14.0 | $30.82 | 11.7% | 2.7% | 1,002 | 70 | 7.0% | 131,082 |  |  |  | not confirmed |
| 3 | 1,689 | 30 | 0 | 118.5 | $0.055 | 94.7% | 5.9% | 1,471 | 1,076 | 73.1% | 2,043 | 2,043 | 1,320 | 30 | confirmed |
| 5 | 1,505 | 10 | 1 | 128.0 | $0.082 | 94.5% | 5.5% | 753 | 232 | 30.8% | 1,956 | 1,956 | 693 | 10 | confirmed |
| 6 | 1,095 | 10 | 8 | 69.0 | $0.037 | 69.8% | 8.9% | 648 | 47 | 7.3% | 6,668 |  |  |  | not confirmed |
| 8 | 700 | 10 | 0 | 53.5 | $155 | 13.5% | 8.1% | 356 | 126 | 35.4% | 757 |  |  |  | not confirmed |
| 9 | 521 | 10 | 15 | 159.5 | $0.047 | 58.3% | 2.2% | 1,057 | 254 | 24.0% | 836 |  |  |  | not confirmed |
| 10 | 505 | 10 | 7 | 5.5 | $4.87 | 26.7% | 0.0% | 53 | 3 | 5.7% | 1,383 |  |  |  | not confirmed |
| 11 | 495 | 10 | 13 | 138.5 | $13.93 | 44.9% | 2.6% | 694 | 184 | 26.5% | 918 |  |  |  | not confirmed |
| 13 | 489 | 3 | 10 | 115.0 | $7.75 | 18.1% | 4.5% | 207 | 61 | 29.5% | 271 |  |  |  | not confirmed |
| 14 | 487 | 3 | 1 | 30.0 | $8.89 | 17.5% | 1.7% | 155 | 16 | 10.3% | 246 |  |  |  | not confirmed |
| 15 | 476 | 10 | 14 | 158.0 | $0.049 | 57.3% | 2.0% | 980 | 279 | 28.5% | 850 | 850 | 346 | 10 | confirmed |
| 16 | 417 | 10 | 19 | 104.0 | $0.0065 | 62.2% | 53.4% | 842 | 206 | 24.5% | 1,955 |  |  |  | not confirmed |
| 17 | 409 | 10 | 43 | 133.0 | $0.957 | 50.2% | 34.4% | 749 | 183 | 24.4% | 1,772 |  |  |  | not confirmed |
| 18 | 375 | 10 | 37 | 42.5 | $0.0045 | 70.6% | 56.8% | 524 | 61 | 11.6% | 1,781 |  |  |  | not confirmed |
| 20 | 363 | 3 | 1 | 32.0 | $1.01 | 50.0% | 10.2% | 78 | 3 | 3.8% | 978 |  |  |  | not confirmed |
| 21 | 356 | 3 | 4 | 80.0 | $2.52 | 30.9% | 3.0% | 140 | 72 | 51.4% | 152 |  |  |  | not confirmed |
| 22 | 297 | 3 | 8 | 70.0 | $0.383 | 97.4% | 25.1% | 146 | 21 | 14.4% | 827 |  |  |  | not confirmed |
| 23 | 291 | 10 | 33 | 39.0 | $0.021 | 72.9% | 34.9% | 557 | 86 | 15.4% | 756 |  |  |  | not confirmed |
| 27 | 227 | 3 | 4 | 95.0 | $0.765 | 64.4% | 3.3% | 180 | 32 | 17.8% | 338 |  |  |  | not confirmed |
| 35 | 190 | 3 | 4 | 70.0 | $18.25 | 26.2% | 0.0% | 144 | 45 | 31.2% | 302 |  |  |  | not confirmed |
| 39 | 169 | 3 | 8 | 91.0 | $0.573 | 74.0% | 7.2% | 188 | 85 | 45.2% | 218 | 218 | 145 | 3 | confirmed |
| 40 | 156 | 3 | 2 | 114.0 | $8.41 | 16.8% | 0.0% | 204 | 121 | 59.3% | 260 |  |  |  | not confirmed |
| 42 | 147 | 3 | 6 | 85.0 | $5.76 | 35.9% | 8.2% | 202 | 52 | 25.7% | 303 |  |  |  | not confirmed |
| 43 | 145 | 3 | 1 | 135.0 | $8.14 | 20.6% | 1.5% | 238 | 127 | 53.4% | 206 |  |  |  | not confirmed |
| 48 | 140 | 3 | 1 | 84.0 | $1.87 | 43.9% | 19.7% | 194 | 54 | 27.8% | 227 |  |  |  | not confirmed |
| 49 | 138 | 3 | 0 | 95.0 | $2.30 | 37.8% | 2.1% | 176 | 31 | 17.6% | 254 |  |  |  | not confirmed |
| 50 | 135 | 3 | 9 | 97.0 | $3.67 | 21.3% | 0.0% | 164 | 80 | 48.8% | 233 |  |  |  | not confirmed |
| 51 | 132 | 3 | 2 | 117.0 | $6.83 | 18.9% | 0.0% | 212 | 71 | 33.5% | 224 |  |  |  | not confirmed |
| 56 | 98 | 3 | 3 | 114.0 | $0.493 | 60.2% | 3.1% | 210 | 72 | 34.3% | 261 | 261 | 177 | 6 | confirmed |
| 58 | 90 | 2 | 1 | 88.0 | $3.84 | 25.2% | 3.6% | 129 | 47 | 36.4% | 196 |  |  |  | not confirmed |
| 69 | 64 | 2 | 6 | 9.5 | $1.60 | 15.0% | 0.0% | 19 | 0 | 0.0% | 340 |  |  |  | not confirmed |
| 72 | 45 | 2 | 1 | 21.0 | $0.500 | 72.3% | 14.9% | 42 | 0 | 0.0% | 224 |  |  |  | not confirmed |
| 74 | 41 | 2 | 3 | 57.0 | $1.21 | 42.3% | 0.0% | 114 | 0 | 0.0% | 206 |  |  |  | not confirmed |
| 82 | 23 | 2 | 2 | 6.0 | $24.95 | 25.0% | 0.0% | 12 | 0 | 0.0% | 115 |  |  |  | not confirmed |
| 83 | 22 | 2 | 0 | 0.0 | $nan | nan% | nan% | 0 | 0 | nan% | 110 |  |  |  | not confirmed |

Cores not checked (no token read): 101.

## Families

Pairs: 251 shared-name pairs above their shuffled 99th percentile; 44 pairs whose first-minute buyer pools overlap by 10% or more of the smaller pool with at least 3 shared wallets (5 of them also name pairs; 0 left out for fewer than 3 shared wallets). Cores with a first-minute buyer pool: 34.

Connected groups of cores under these pairs: 2; the largest holds 60 cores and 34,585 tokens, so families are Louvain communities of the pair graph (python-igraph 1.0.0 community_multilevel, seeds 0-9, best seed 0, modularity 0.4346, mean ARI of the best run against the other 9: 0.9526, lowest 0.9289).

Families: 5, holding 64 cores and 35,022 tokens; cores without a family: 72.

| family | cores | tokens | core ids |
|---|---|---|---|
| 1 | 7 | 22,152 | 1, 57, 65, 67, 68, 75, 82 |
| 2 | 21 | 5,421 | 9, 11, 15, 16, 17, 23, 24, 25, 26, 28, 30, 32, 33, 34, 36, 38, 41, 44, 45, 46, 84 |
| 3 | 14 | 3,654 | 6, 7, 14, 18, 29, 31, 55, 60, 62, 64, 66, 73, 76, 81 |
| 4 | 18 | 3,358 | 13, 20, 21, 22, 27, 35, 39, 40, 42, 43, 48, 49, 50, 51, 56, 58, 72, 74 |
| 5 | 4 | 437 | 37, 54, 63, 69 |

## Wallet pools

Pool wallets (linking wallets of the confirmed cores, one row per wallet and core): 5,328; distinct wallets: 5,139; distinct pool wallets seen buying in the first minute of a token read from the chain: 2,672. File: data/derived/wallet_pools.csv.

## Does the pattern match holder and buy bots?

Confirmed cores: 3, 5, 15, 39, 56. Script: analysis/n10_bots.py; RPC calls (data/derived/rpc_calls_bots.json): 1,000. Rules fixed before the numbers: top 5 exact SOL amounts hold 50%+ of buys; median wallet age at first buy under 1 day; under 25% of pool wallets ever sold.

| measure | pool wallets / confirmed cores | core 1 (baseline) | bot trace |
|---|---|---|---|
| first-minute buys with a SOL amount | 8,439 | 1,284 |  |
| distinct exact amounts | 7,541 | 1,042 |  |
| share of buys at the 5 most common exact amounts | 5.5% | 4.4% | fixed tiny amounts: did not match |
| median first-minute buy | 0.00061 SOL | 0.348 SOL |  |
| share of buys under 0.001 SOL | 72.5% | 4.0% |  |
| wallets sampled for age | 500 | 500 |  |
| median wallet age at first observed launch buy | 40.9 days | 28.9 days | fresh wallets: did not match |
| age, 25th to 75th percentile | 37.6 to 43.9 days | 8.9 to 119.7 days |  |
| share under 1 day old | 0.8% | 7.6% |  |
| wallets with a saved top-trader record | 4,820 | 950 |  |
| share that ever sold | 86.8% | 97.7% | never selling: did not match |

Most common exact amounts among the confirmed cores' first-minute buys: 5e-05 SOL (158), 0.001 SOL (116), 0.0003 SOL (91), 0.0001 SOL (53), 2e-05 SOL (47). Pool buyers with 2 or more first-minute buys that all have the same exact amount: 53 of 1,777.

