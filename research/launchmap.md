# Launch findings per core and families

Scripts: analysis/n1_fetch.py (chain read), launch_parse.py (first-minute rules, as research/mapproof.md task 1), n2_launch_cores.py, n3_families.py, n4_report.py. Outputs: data/derived/launch_cores.parquet, launch_buyers.parquet, launch_hist.json, families.parquet, family_pairs.parquet, n2.json, n3.json.

Solana RPC ledger (data/derived/rpc_calls.json): 54,696 calls; HTTP 429 responses 42.

## Launch findings

Cores with tokens read from the chain: 35. Tokens read: 240. Candidates skipped for more than 2,000 transactions: 393.

Badge rule: "launch pattern confirmed" when at least 25% of a core's first-minute buyers appear on 2 or more of its read tokens and the median first-minute buy is under $1. Confirmed: 5; not confirmed: 30; not checked: 101.

Confirmed cores: 3, 5, 15, 39, 56. Their first-minute buys pooled: 5,457, median $0.073.

| core | tokens | read from chain | skipped (over 2,000 txs) | median first-minute buyers | median first-minute buy | share of buys under $1 | first-minute buyers | seen on 2+ read tokens | share | wallet pool | badge |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 21,770 | 60 | 126 | 14.0 | $30.82 | 11.7% | 1,002 | 70 | 7.0% | 415,678 | not confirmed |
| 3 | 1,689 | 10 | 0 | 119.0 | $0.057 | 93.9% | 847 | 268 | 31.6% | 10,018 | confirmed |
| 5 | 1,505 | 10 | 1 | 128.0 | $0.082 | 94.5% | 753 | 232 | 30.8% | 9,227 | confirmed |
| 6 | 1,095 | 10 | 8 | 69.0 | $0.037 | 69.8% | 648 | 47 | 7.3% | 23,367 | not confirmed |
| 8 | 700 | 10 | 0 | 53.5 | $155 | 13.5% | 356 | 126 | 35.4% | 1,972 | not confirmed |
| 9 | 521 | 10 | 15 | 159.5 | $0.047 | 58.3% | 1,057 | 254 | 24.0% | 2,644 | not confirmed |
| 10 | 505 | 10 | 7 | 5.5 | $4.87 | 26.7% | 53 | 3 | 5.7% | 3,524 | not confirmed |
| 11 | 495 | 10 | 13 | 138.5 | $13.93 | 44.9% | 694 | 184 | 26.5% | 2,672 | not confirmed |
| 13 | 489 | 3 | 10 | 115.0 | $7.75 | 18.1% | 207 | 61 | 29.5% | 808 | not confirmed |
| 14 | 487 | 3 | 1 | 30.0 | $8.89 | 17.5% | 155 | 16 | 10.3% | 475 | not confirmed |
| 15 | 476 | 10 | 14 | 158.0 | $0.049 | 57.3% | 980 | 279 | 28.5% | 2,685 | confirmed |
| 16 | 417 | 10 | 19 | 104.0 | $0.0065 | 62.2% | 842 | 206 | 24.5% | 3,327 | not confirmed |
| 17 | 409 | 10 | 43 | 133.0 | $0.957 | 50.2% | 749 | 183 | 24.4% | 3,333 | not confirmed |
| 18 | 375 | 10 | 37 | 42.5 | $0.0045 | 70.6% | 524 | 61 | 11.6% | 4,445 | not confirmed |
| 20 | 363 | 3 | 1 | 32.0 | $1.01 | 50.0% | 78 | 3 | 3.8% | 3,324 | not confirmed |
| 21 | 356 | 3 | 4 | 80.0 | $2.52 | 30.9% | 140 | 72 | 51.4% | 381 | not confirmed |
| 22 | 297 | 3 | 8 | 70.0 | $0.383 | 97.4% | 146 | 21 | 14.4% | 1,610 | not confirmed |
| 23 | 291 | 10 | 33 | 39.0 | $0.021 | 72.9% | 557 | 86 | 15.4% | 2,186 | not confirmed |
| 27 | 227 | 3 | 4 | 95.0 | $0.765 | 64.4% | 180 | 32 | 17.8% | 829 | not confirmed |
| 35 | 190 | 3 | 4 | 70.0 | $18.25 | 26.2% | 144 | 45 | 31.2% | 612 | not confirmed |
| 39 | 169 | 3 | 8 | 91.0 | $0.573 | 74.0% | 188 | 85 | 45.2% | 288 | confirmed |
| 40 | 156 | 3 | 2 | 114.0 | $8.41 | 16.8% | 204 | 121 | 59.3% | 489 | not confirmed |
| 42 | 147 | 3 | 6 | 85.0 | $5.76 | 35.9% | 202 | 52 | 25.7% | 629 | not confirmed |
| 43 | 145 | 3 | 1 | 135.0 | $8.14 | 20.6% | 238 | 127 | 53.4% | 286 | not confirmed |
| 48 | 140 | 3 | 1 | 84.0 | $1.87 | 43.9% | 194 | 54 | 27.8% | 504 | not confirmed |
| 49 | 138 | 3 | 0 | 95.0 | $2.30 | 37.8% | 176 | 31 | 17.6% | 427 | not confirmed |
| 50 | 135 | 3 | 9 | 97.0 | $3.67 | 21.3% | 164 | 80 | 48.8% | 393 | not confirmed |
| 51 | 132 | 3 | 2 | 117.0 | $6.83 | 18.9% | 212 | 71 | 33.5% | 539 | not confirmed |
| 56 | 98 | 3 | 3 | 114.0 | $0.493 | 60.2% | 210 | 72 | 34.3% | 428 | confirmed |
| 58 | 90 | 2 | 1 | 88.0 | $3.84 | 25.2% | 129 | 47 | 36.4% | 258 | not confirmed |
| 69 | 64 | 2 | 6 | 9.5 | $1.60 | 15.0% | 19 | 0 | 0.0% | 4,122 | not confirmed |
| 72 | 45 | 2 | 1 | 21.0 | $0.500 | 72.3% | 42 | 0 | 0.0% | 304 | not confirmed |
| 74 | 41 | 2 | 3 | 57.0 | $1.21 | 42.3% | 114 | 0 | 0.0% | 262 | not confirmed |
| 82 | 23 | 2 | 2 | 6.0 | $24.95 | 25.0% | 12 | 0 | 0.0% | 897 | not confirmed |
| 83 | 22 | 2 | 0 | 0.0 | $nan | nan% | 0 | 0 | nan% | 301 | not confirmed |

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

