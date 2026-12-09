# Launch findings per core and families

Scripts: analysis/n1_fetch.py (chain read), launch_parse.py (first-minute rules, as research/mapproof.md task 1), n2_launch_cores.py, n3_families.py, n4_report.py. Outputs: data/derived/launch_cores.parquet, launch_buyers.parquet, launch_hist.json, families.parquet, family_pairs.parquet, n2.json, n3.json.

Solana RPC ledger (data/derived/rpc_calls.json): 73,129 calls; HTTP 429 responses 47.

## Launch findings

Cores with tokens read from the chain: 39. Tokens read: 775. Candidates skipped for more than 2,000 transactions: 1,343.

Badge rule: "launch pattern confirmed" when at least 25% of a core's first-minute buyers appear on 2 or more of its read tokens and the median first-minute buy is under $1. Confirmed: 9; not confirmed: 30; not checked: 97.

Confirmed cores: 3, 5, 9, 15, 16, 17, 22, 39, 56. Their first-minute buys pooled: 31,477, median $0.064.

| core | tokens | read from chain | skipped (over 2,000 txs) | first-minute buys | median first-minute buyers | median first-minute buy | share of buys under $1 | sub-cent buys | first-minute buyers | seen on 2+ read tokens | share | linking wallets | pool wallets | pool wallets seen at launch | launches the pool was seen on | badge |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 21,770 | 120 | 293 | 2,517 | 8.0 | $30.60 | 10.9% | 2.0% | 1,789 | 156 | 8.7% | 131,082 |  |  |  | not confirmed |
| 3 | 1,689 | 30 | 0 | 4,256 | 118.5 | $0.055 | 94.7% | 5.6% | 1,452 | 1,077 | 74.2% | 2,043 | 2,043 | 1,327 | 30 | confirmed |
| 4 | 1,646 | 30 | 15 | 597 | 8.0 | $3.48 | 28.1% | 1.7% | 233 | 25 | 10.7% | 3,736 |  |  |  | not confirmed |
| 5 | 1,505 | 30 | 2 | 4,834 | 128.0 | $0.081 | 94.7% | 4.9% | 1,334 | 852 | 63.9% | 1,956 | 1,956 | 1,201 | 30 | confirmed |
| 6 | 1,095 | 30 | 31 | 2,499 | 59.0 | $0.044 | 70.4% | 10.1% | 1,394 | 226 | 16.2% | 6,668 |  |  |  | not confirmed |
| 7 | 723 | 30 | 20 | 804 | 13.5 | $7.89 | 21.8% | 0.2% | 617 | 50 | 8.1% | 4,486 |  |  |  | not confirmed |
| 8 | 700 | 30 | 0 | 1,488 | 53.0 | $173.60 | 14.4% | 8.8% | 577 | 322 | 55.8% | 757 |  |  |  | not confirmed |
| 9 | 521 | 30 | 61 | 4,984 | 158.0 | $0.049 | 56.1% | 2.3% | 1,871 | 891 | 47.6% | 836 | 836 | 602 | 30 | confirmed |
| 10 | 505 | 30 | 17 | 662 | 7.5 | $1.00 | 50.6% | 6.8% | 205 | 34 | 16.6% | 1,383 |  |  |  | not confirmed |
| 11 | 495 | 30 | 37 | 4,655 | 147.5 | $5.00 | 47.5% | 2.5% | 1,531 | 648 | 42.3% | 918 |  |  |  | not confirmed |
| 12 | 493 | 30 | 51 | 0 | 0.0 | n/a | nan% | nan% | 0 | 0 | nan% | 333 |  |  |  | not confirmed |
| 13 | 489 | 30 | 52 | 3,331 | 100.5 | $8.68 | 13.8% | 1.8% | 410 | 235 | 57.3% | 271 |  |  |  | not confirmed |
| 14 | 487 | 30 | 72 | 3,010 | 84.0 | $7.86 | 16.2% | 1.8% | 431 | 230 | 53.4% | 246 |  |  |  | not confirmed |
| 15 | 476 | 30 | 47 | 5,250 | 153.0 | $0.049 | 56.4% | 2.3% | 1,787 | 896 | 50.1% | 850 | 850 | 560 | 30 | confirmed |
| 16 | 417 | 30 | 75 | 3,981 | 107.0 | $0.0055 | 65.4% | 55.6% | 1,710 | 812 | 47.5% | 1,955 | 1,955 | 1,384 | 30 | confirmed |
| 17 | 409 | 30 | 73 | 4,979 | 133.0 | $0.0051 | 61.6% | 51.1% | 1,779 | 932 | 52.4% | 1,772 | 1,772 | 1,334 | 30 | confirmed |
| 18 | 375 | 30 | 118 | 1,651 | 37.0 | $0.0046 | 75.2% | 56.7% | 1,194 | 172 | 14.4% | 1,781 |  |  |  | not confirmed |
| 19 | 371 | 30 | 162 | 3,485 | 56.0 | $21.14 | 8.3% | 2.1% | 1,756 | 378 | 21.5% | 3,276 |  |  |  | not confirmed |
| 20 | 363 | 30 | 6 | 1,477 | 29.5 | $1.72 | 41.0% | 6.1% | 893 | 148 | 16.6% | 978 |  |  |  | not confirmed |
| 21 | 356 | 30 | 37 | 3,810 | 85.5 | $2.52 | 29.1% | 1.4% | 378 | 169 | 44.7% | 152 |  |  |  | not confirmed |
| 22 | 297 | 30 | 88 | 2,505 | 71.5 | $0.45 | 97.5% | 19.3% | 821 | 534 | 65.0% | 827 | 827 | 699 | 29 | confirmed |
| 23 | 291 | 10 | 33 | 743 | 39.0 | $0.021 | 72.8% | 35.0% | 555 | 87 | 15.7% | 756 |  |  |  | not confirmed |
| 27 | 227 | 3 | 4 | 266 | 95.0 | $0.76 | 64.7% | 3.4% | 180 | 32 | 17.8% | 338 |  |  |  | not confirmed |
| 35 | 190 | 3 | 4 | 229 | 70.0 | $18.25 | 26.2% | 0.0% | 144 | 45 | 31.2% | 302 |  |  |  | not confirmed |
| 39 | 169 | 3 | 8 | 361 | 91.0 | $0.57 | 74.5% | 7.2% | 188 | 85 | 45.2% | 218 | 218 | 145 | 3 | confirmed |
| 40 | 156 | 3 | 2 | 405 | 114.0 | $8.31 | 17.0% | 0.0% | 204 | 121 | 59.3% | 260 |  |  |  | not confirmed |
| 42 | 147 | 3 | 6 | 325 | 85.0 | $5.76 | 35.7% | 8.3% | 202 | 52 | 25.7% | 303 |  |  |  | not confirmed |
| 43 | 145 | 3 | 1 | 529 | 135.0 | $8.14 | 20.6% | 1.5% | 238 | 127 | 53.4% | 206 |  |  |  | not confirmed |
| 48 | 140 | 3 | 1 | 319 | 84.0 | $1.83 | 44.2% | 19.7% | 194 | 54 | 27.8% | 227 |  |  |  | not confirmed |
| 49 | 138 | 3 | 0 | 333 | 95.0 | $2.30 | 37.8% | 2.1% | 176 | 31 | 17.6% | 254 |  |  |  | not confirmed |
| 50 | 135 | 3 | 9 | 316 | 97.0 | $3.65 | 21.5% | 0.0% | 165 | 80 | 48.5% | 233 |  |  |  | not confirmed |
| 51 | 132 | 3 | 2 | 387 | 117.0 | $6.78 | 19.1% | 0.0% | 212 | 71 | 33.5% | 224 |  |  |  | not confirmed |
| 56 | 98 | 3 | 3 | 327 | 114.0 | $0.49 | 60.6% | 3.1% | 210 | 72 | 34.3% | 261 | 261 | 176 | 7 | confirmed |
| 58 | 90 | 2 | 1 | 301 | 88.0 | $3.84 | 25.9% | 3.7% | 130 | 46 | 35.4% | 196 |  |  |  | not confirmed |
| 69 | 64 | 2 | 6 | 20 | 9.5 | $1.60 | 15.0% | 0.0% | 19 | 0 | 0.0% | 340 |  |  |  | not confirmed |
| 72 | 45 | 2 | 1 | 47 | 21.0 | $0.50 | 72.3% | 14.9% | 42 | 0 | 0.0% | 224 |  |  |  | not confirmed |
| 74 | 41 | 2 | 3 | 123 | 57.0 | $1.21 | 42.3% | 0.0% | 114 | 0 | 0.0% | 206 |  |  |  | not confirmed |
| 82 | 23 | 2 | 2 | 11 | 5.5 | $35.40 | 18.2% | 0.0% | 11 | 0 | 0.0% | 115 |  |  |  | not confirmed |
| 83 | 22 | 2 | 0 | 0 | 0.0 | n/a | nan% | nan% | 0 | 0 | nan% | 110 |  |  |  | not confirmed |

Cores not checked (no token read): 97.

## Families

Pairs: 251 shared-name pairs above their shuffled 99th percentile; 56 pairs whose first-minute buyer pools overlap by 10% or more of the smaller pool with at least 3 shared wallets (4 of them also name pairs; 1 left out for fewer than 3 shared wallets). Cores with a first-minute buyer pool: 37.

Connected groups of cores under these pairs: 2; the largest holds 60 cores and 34,585 tokens, so families are Louvain communities of the pair graph (python-igraph 1.0.0 community_multilevel, seeds 0-9, best seed 0, modularity 0.455, mean ARI of the best run against the other 9: 0.947, lowest 0.9318).

Families: 5, holding 64 cores and 35,022 tokens; cores without a family: 72.

| family | cores | tokens | core ids |
|---|---|---|---|
| 1 | 7 | 22,152 | 1, 57, 65, 67, 68, 75, 82 |
| 2 | 21 | 5,421 | 9, 11, 15, 16, 17, 23, 24, 25, 26, 28, 30, 32, 33, 34, 36, 38, 41, 44, 45, 46, 84 |
| 3 | 19 | 3,845 | 13, 14, 20, 21, 22, 27, 35, 39, 40, 42, 43, 48, 49, 50, 51, 56, 58, 72, 74 |
| 4 | 13 | 3,167 | 6, 7, 18, 29, 31, 55, 60, 62, 64, 66, 73, 76, 81 |
| 5 | 4 | 437 | 37, 54, 63, 69 |

## Wallet pools

Regulars (pool wallets): the regular seen on the most read launches bought in the first minute of 67 launches, median first-minute buy $0.0047 (7NNz...a6KL). Over all first-minute buyers, including hub wallets (not regulars): 356 launches, median $0.0010 (Fs9R...).

Those launches (landing hero, analysis/n18_hero.py): 67 launches, 7,171 first-minute buys, 64.8% of them by regulars; that wallet's median second: 21.

Pool wallets (linking wallets of the confirmed cores, one row per wallet and core): 10,718; distinct wallets: 10,450; distinct pool wallets seen buying in the first minute of a token read from the chain: 7,386. File: data/derived/wallet_pools.csv.

## Does the pattern match holder and buy bots?

Confirmed cores: 3, 5, 9, 15, 16, 17, 22, 39, 56. Script: analysis/n10_bots.py; RPC calls (data/derived/rpc_calls_bots.json): 1,834. Rules fixed before the numbers: top 5 exact SOL amounts hold 50%+ of buys; median wallet age at first buy under 1 day; under 25% of pool wallets ever sold.

| measure | pool wallets / confirmed cores | core 1 (baseline) | bot trace |
|---|---|---|---|
| first-minute buys with a SOL amount | 31,477 | 2,412 |  |
| distinct exact amounts | 27,369 | 1,910 |  |
| share of buys at the 5 most common exact amounts | 5.5% | 3.6% | fixed tiny amounts: did not match |
| median first-minute buy | 0.00062 SOL | 0.350 SOL |  |
| share of buys under 0.001 SOL | 58.4% | 3.5% |  |
| wallets sampled for age | 500 | 500 |  |
| median wallet age at first observed launch buy | 37.9 days | 34.1 days | fresh wallets: did not match |
| age, 25th to 75th percentile | 23.2 to 53.6 days | 10.5 to 156.6 days |  |
| share under 1 day old | 1.2% | 4.8% |  |
| wallets with a saved top-trader record | 10,038 | 1,663 |  |
| share that ever sold | 49.1% | 97.8% | never selling: did not match |

Most common exact amounts among the confirmed cores' first-minute buys: 0.00495 SOL (488), 5e-05 SOL (368), 0.001 SOL (319), 0.005 SOL (313), 3e-05 SOL (235). Pool buyers with 2 or more first-minute buys that all have the same exact amount: 173 of 6,286.

## Reported and sellable liquidity

Reported: the pool's reserve in USD as CoinGecko reports it at the pull. Sellable: the SOL, USDC or USDT side of the token's pools (pools/multi with include_composition, fix round part B); tokens without such a side count as $0.

| core | tokens | median reported reserve | median sellable (SOL/USDC/USDT side) | share with sellable under $100 |
|---|---|---|---|---|
| 3 | 1,689 | $0.0000015 | $0.26 | 99.9% |
| 5 | 1,505 | $0.0000011 | $0.22 | 100.0% |
| 9 | 521 | $0.0031 | $0.0073 | 100.0% |
| 15 | 476 | $0.0028 | $0.016 | 100.0% |
| 16 | 417 | $0.0031 | $0.0038 | 100.0% |
| 17 | 409 | $0.028 | $0.028 | 100.0% |
| 22 | 297 | $0.0030 | $0.0026 | 100.0% |
| 39 | 169 | $0.67 | $0.33 | 100.0% |
| 56 | 98 | $0.68 | $0.33 | 100.0% |
| 12 | 493 | $114,299,012 | $10.40 | 92.9% |
| 1 | 21,770 | $1,734 | $0.69 | 70.3% |

## One-day census

Random Solana pools created in the 20 hours before the run (CoinGecko megafilter, random 3-minute slices), first minute from CoinGecko's trades endpoint (last 24 hours, at most 300 trades); recovered when the response holds fewer than 300 trades or reaches back to within 60 seconds of pool creation. Script: analysis/n12_census.py; run 2026120823 UTC; CoinGecko calls (data/derived/api_calls_night.json): 3,151.

Probe: first minute recovered for 44 of 50 pools (88.0%).

Census: pools listed 3,000; read 3,000; first minute recovered 2,682. Launches with 20 or more first-minute buys under one cent: 19 (0.7% of recovered). Of those, with 5 or more first-minute buyers from one known wallet pool: 0 (0.0%).

## Out-of-sample check of the wallet pools (tokens not read before, same cores)

Tokens not read from the chain before. A: tokens whose saved top-trader and top-holder lists hold 5 or more wallets of one pool (seeded random 100 of 5,777). B: tokens whose lists hold no pool wallet, each the nearest in creation time to an A token. First minutes read live from the chain with the token check's reader (analysis/n14_holdout.py).

Group A tokens that belong to the core whose pool they matched: 97 of 100. Their own wallet lists helped define that pool, so this shows that pool wallets in a token's top lists go with pool wallets in its first minute, not that the pools predict tokens from other groups.

|  | A: 5+ pool wallets in top lists | B: no pool wallet in top lists |
|---|---|---|
| tokens read | 100 | 97 |
| median first-minute buyers | 124.0 | 7.0 |
| median pool wallets among first-minute buyers | 103.0 | 0.0 |
| tokens with 5+ pool wallets among first-minute buyers | 97.0% | 0.0% |
| median share of first-minute buyers that are pool wallets | 84.7% | 0.0% |
| median share of first-minute buys under $1 | 93.1% | 10.2% |

