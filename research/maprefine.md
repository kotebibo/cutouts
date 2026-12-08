# Token map: refinements

Inputs: data/derived/ from the full analysis (research/mapfull.md). Scripts: analysis/r1a_spread.py, r1a_options.py, r1b_rule.py, r1c_rebuild.py, r2_split_core.py, r3_core_outcomes.py, r4_layout_render.py, r6_sensitivity.py, r5_report.py. API calls: token info only, 5,835 HTTP calls (cap 6,000). Numbers only.

## 1. Hubs by spread

Spread of every kept wallet on 20+ tokens over the previous best-run communities (communities.npz, seed 8; the 6,323 unlinked tokens are one-token communities):

| | value |
|---|---|
| Kept wallets on 20+ tokens | 18,563 |
| Share of tokens in top community: p10 / median / p90 | 0.875 / 1.000 / 1.000 |
| Communities touched: median / p90 / max | 1.0 / 4.0 / 1,455 |
| Top share under 50% | 464 |
| 10+ communities touched | 547 |

First rule as asked (top share < 50% AND 10+ communities, any k >= 20): 269 hubs (217 if only communities of 2+ tokens are counted); 79 also hubs under the old 500-token rule, 101 old-rule only, 190 new only. Its sampled link estimate was 33,751,625 (95% CI 32,300,136 to 35,203,114), above the 25 million limit, so it was not built. Variants estimated at that point:

| variant | hubs | estimated links | 95% CI |
|---|---|---|---|
| spread rule, 3+ shared (as asked) | 269 | 33,751,625 | 32,300,136 to 35,203,114 |
| spread rule, 4+ shared | 269 | 17,700,040 | 16,854,822 to 18,545,258 |
| spread rule, 5+ shared | 269 | 9,905,745 | 9,399,946 to 10,411,544 |
| spread rule OR on more than 2,000 tokens, 3+ shared | 287 | 7,332,810 | 7,086,722 to 7,578,898 |
| spread rule OR on more than 1,000 tokens, 3+ shared | 320 | 4,329,355 | 4,205,163 to 4,453,547 |
| spread rule OR old rule (on more than 500 tokens), 3+ shared | 370 | 3,674,965 | 3,563,683 to 3,786,247 |

**Rule used (chosen by the user).** A kept wallet is a hub if (1) k > 500, unless 50%+ of its tokens sit in one community holding under 2,500 tokens (5% of 50,000), or (2) 20 <= k <= 500, its top community holds under 50% of its tokens and it touches 10+ communities. Communities: previous best run (seed 8).

| | count |
|---|---|
| Kept wallets with k > 500 | 180 |
| Part 1 hubs | 171 |
| Part 1 exception (not hubs, 'rescued') | 9 |
| Kept wallets with 20 <= k <= 500 | 18,383 |
| Part 2 hubs | 190 |
| Overlap of parts 1 and 2 | 0 (impossible: the k ranges do not overlap) |
| **Hubs (v2)** | **361** (old rule: 180) |
| Hubs under both rules / old only / new only | 171 / 9 / 190 |
| Hub tokens per wallet: min / median / max | 20 / 383.0 / 13,791 |
| Tokens with at least one v2 hub | 45,904 |
| Largest wallet still forming links (tokens) | 2,215 |

Part 1 exception, by community (community id = previous best-run id, 1 = largest; also in tokens.parquet as best_run_community_id_v1):

| community | community size | rescued wallets | rescued wallets' k | their share in that community | previous stable core of most of its tokens |
|---|---|---|---|---|---|
| 6 | 1,332 | 6 | 2,215, 1,172, 608, 600, 520, 504 | 0.983, 0.800, 0.775, 0.770, 0.521, 0.507 | 5 |
| 2 | 1,834 | 2 | 605, 574 | 0.716, 0.566 | 3 |
| 17 | 485 | 1 | 820 | 0.523 | 14 |

**Rebuild with the v2 hubs** (links: kept non-hub wallets on 2+ tokens, weight 1/ln(1+k), 3+ shared; Louvain x10; stable cores as before).

| | v1 (old rule) | v2 |
|---|---|---|
| Links | 3,806,588 | **3,901,325** (estimated beforehand 3,886,830, 95% CI 3,763,884 to 4,009,776) |
| Tokens with no link | 6,323 | 6,353 |
| Stable cores (5+) | 132 | **137** |
| Tokens in cores | 43,177 (86.4%) | 43,149 (86.3%) |
| Best run seed | 8 | 9 |

30 largest cores, v1: 20,280, 1,690, 1,679, 1,508, 1,333, 1,259, 877, 700, 521, 519, 495, 491, 487, 485, 477, 466, 417, 417, 410, 406, 357, 319, 297, 291, 266, 263, 257, 231, 226, 225.

30 largest cores, v2: 20,063, 1,707, 1,689, 1,646, 1,505, 1,095, 723, 700, 521, 505, 495, 493, 489, 487, 476, 417, 409, 375, 371, 363, 356, 297, 291, 262, 257, 242, 227, 226, 225, 225.

Agreement v1 vs v2: adjusted Rand index of core membership 0.9794 (tokens in a core under either rule); of the best-run partitions 0.9802. Pairwise ARI over the 10 v2 runs: mean 0.9896, min 0.982.

| seed | modularity | communities with 5+ | share of tokens in 5+ | 3 largest |
|---|---|---|---|---|
| 0 | 0.94526 | 120 | 86.3% | 20,089, 1,982, 1,689 |
| 1 | 0.94525 | 122 | 86.3% | 20,239, 2,000, 1,689 |
| 2 | 0.94520 | 121 | 86.4% | 20,214, 1,819, 1,703 |
| 3 | 0.94524 | 118 | 86.4% | 20,184, 1,972, 1,689 |
| 4 | 0.94524 | 122 | 86.4% | 20,229, 1,761, 1,689 |
| 5 | 0.94527 | 117 | 86.3% | 20,066, 1,814, 1,689 |
| 6 | 0.94523 | 122 | 86.3% | 20,096, 1,988, 1,705 |
| 7 | 0.94524 | 115 | 86.3% | 20,039, 1,786, 1,689 |
| 8 | 0.94522 | 123 | 86.3% | 20,242, 1,933, 1,703 |
| 9 (best) | 0.94527 | 116 | 86.4% | 20,085, 1,826, 1,689 |

Stable groups of 2+: 343 (2-4 tokens: 206). Tokens in a 5+ community in the v2 best run: 43,174; of those in a stable core: 43,149 (99.9%).

v2 cores 1-30 against v1 cores:

| v2 core | tokens | main v1 core | tokens from it | tokens in no v1 core | v1 cores contributing |
|---|---|---|---|---|---|
| 1 | 20,063 | 1 | 20,042 | 0 | 4 |
| 2 | 1,707 | 3 | 1,521 | 10 | 8 |
| 3 | 1,689 | 2 | 1,689 | 0 | 1 |
| 4 | 1,646 | 5 | 1,322 | 241 | 9 |
| 5 | 1,505 | 4 | 1,505 | 0 | 1 |
| 6 | 1,095 | 6 | 1,094 | 0 | 2 |
| 7 | 723 | 7 | 719 | 0 | 3 |
| 8 | 700 | 8 | 700 | 0 | 1 |
| 9 | 521 | 9 | 519 | 1 | 2 |
| 10 | 505 | 14 | 484 | 9 | 4 |
| 11 | 495 | 11 | 495 | 0 | 1 |
| 12 | 493 | 10 | 493 | 0 | 1 |
| 13 | 489 | 12 | 489 | 0 | 1 |
| 14 | 487 | 13 | 487 | 0 | 1 |
| 15 | 476 | 15 | 476 | 0 | 1 |
| 16 | 417 | 18 | 416 | 0 | 2 |
| 17 | 409 | 19 | 409 | 0 | 1 |
| 18 | 375 | 16 | 370 | 0 | 4 |
| 19 | 371 | 22 | 317 | 0 | 3 |
| 20 | 363 | 20 | 363 | 0 | 1 |
| 21 | 356 | 21 | 356 | 0 | 1 |
| 22 | 297 | 23 | 297 | 0 | 1 |
| 23 | 291 | 24 | 291 | 0 | 1 |
| 24 | 262 | 26 | 262 | 0 | 1 |
| 25 | 257 | 27 | 256 | 0 | 2 |
| 26 | 242 | 25 | 242 | 0 | 1 |
| 27 | 227 | 29 | 226 | 0 | 2 |
| 28 | 226 | 28 | 226 | 0 | 1 |
| 29 | 225 | 30 | 225 | 0 | 1 |
| 30 | 225 | 31 | 225 | 0 | 1 |

Hub groups v2 (Louvain on the 361-hub shared-token graph, density 0.4151, best seed 2):

| hub group | hubs | part 1 / part 2 | tokens per hub median / max | tokens touched | tokens assigned |
|---|---|---|---|---|---|
| 1 | 191 | 63 / 128 | 195.0 / 13,791 | 24,143 | 16,921 |
| 2 | 140 | 97 / 43 | 637.5 / 9,304 | 29,723 | 25,687 |
| 3 | 30 | 11 / 19 | 224.0 / 7,223 | 10,391 | 3,296 |
| none | | | | | 4,096 |

Hub-group sizes per seed: seed 0: 201/127/33; seed 1: 202/127/32; seed 2: 191/140/30; seed 3: 168/141/52; seed 4: 199/127/35; seed 5: 202/127/32; seed 6: 191/140/30; seed 7: 190/139/32; seed 8: 202/127/32; seed 9: 191/140/30. Ties broken to the larger group: 1,214 tokens.

## 2. Split of the largest core

Core 1 (v2): 20,063 tokens, 965,597 links inside it, 0 tokens with no link inside it. Louvain (igraph community_multilevel) on that subgraph, 10 seeds per resolution.

| resolution | sub-groups (best run) | 2+ / 5+ / 20+ | 5+ groups per seed | mean ARI (min) | mean NMI (min) | stable sub-groups 5+ (8 of 10 seeds) | best-run tokens in 5+ groups / of those in a stable sub-group |
|---|---|---|---|---|---|---|---|
| 2.0 | 55 | 55 / 51 / 48 | 55, 55, 51, 54, 57, 53, 53, 52, 54, 55 | 0.6818 (0.6203) | 0.7536 (0.7211) | 160 | 20,055 / 18,872 |
| 4.0 | 112 | 112 / 109 / 107 | 113, 113, 112, 114, 109, 114, 110, 111, 111, 113 | 0.6422 (0.5715) | 0.8014 (0.7662) | 245 | 20,055 / 18,332 |
| 8.0 (chosen) | 212 | 212 / 211 / 201 | 211, 212, 218, 211, 215, 211, 218, 212, 216, 215 | 0.6899 (0.6489) | 0.8539 (0.8407) | 353 | 20,061 / 18,049 |

- resolution 2.0, best run (seed 2), 30 largest sizes: 2,119, 1,761, 1,660, 1,640, 1,626, 865, 572, 540, 521, 520, 487, 379, 362, 338, 319, 302, 299, 286, 283, 279, 266, 254, 254, 252, 249, 247, 245, 237, 231, 220
- resolution 4.0, best run (seed 4), 30 largest sizes: 1,229, 938, 839, 769, 752, 669, 551, 522, 492, 463, 459, 388, 349, 332, 315, 305, 287, 268, 267, 259, 257, 245, 233, 217, 207, 205, 205, 195, 193, 190
- resolution 8.0, best run (seed 3), 30 largest sizes: 496, 482, 446, 436, 424, 379, 345, 288, 286, 274, 273, 252, 245, 242, 241, 230, 230, 223, 221, 216, 202, 201, 198, 177, 170, 164, 164, 164, 163, 162

Chosen: resolution 8.0 (highest mean pairwise ARI over 10 seeds (ties: NMI)). sub_core_id = the highest-modularity run at that resolution, numbered by size: 212 sub-cores (211 with 5+ tokens, 201 with 20+).

## 3. Outcomes and creators per core

Token info: 5,835 lookups planned, statuses {'200': 5835}, 5,835 HTTP calls in total (cap 6,000). Order: cores with 20-599 tokens, ascending size; whole cores only. Target cores (20-599 tokens): 76; fully covered: 56.
Target cores not fully covered: core 28 (226 tokens, coverage 22.1%), core 27 (227 tokens, coverage 22.9%), core 26 (242 tokens, coverage 20.2%), core 25 (257 tokens, coverage 20.2%), core 24 (262 tokens, coverage 19.5%), core 23 (291 tokens, coverage 17.2%), core 22 (297 tokens, coverage 18.5%), core 21 (356 tokens, coverage 14.3%), core 20 (363 tokens, coverage 12.7%), core 19 (371 tokens, coverage 15.9%), core 18 (375 tokens, coverage 10.7%), core 17 (409 tokens, coverage 12.5%), core 16 (417 tokens, coverage 12.2%), core 15 (476 tokens, coverage 10.5%), core 14 (487 tokens, coverage 11.7%), core 13 (489 tokens, coverage 12.3%), core 12 (493 tokens, coverage 14.2%), core 11 (495 tokens, coverage 10.9%), core 10 (505 tokens, coverage 13.1%), core 9 (521 tokens, coverage 10.4%).
Cores of 600+ tokens and the sub-cores use cached token info only (column 'info cov.').

Columns: zero vol = share with zero 24h volume; reserve = median reserve (USD); age = median age in days at 2026-12-02 00:19 UTC; names = share of tokens whose name repeats inside the core; info cov. = share with token info; devs = distinct developer addresses among those; top-3 devs = share of covered tokens launched by the 3 developers with most tokens; top-20 in = top-20 wallets' tokens inside the core / all their tokens.

| core | tokens | zero vol | reserve | age | DEX mix | names | info cov. | devs | top-3 devs | top-20 in |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 20,063 | 67.3% | 1,769 | 25.4 | pump-fun 59.4%, pumpswap 26.8%, raydium 4.4%, stonkfun 2.4%, +10 more | 42.7% | 1.0% | 155 | 3.4% | 97.4% |
| 2 | 1,707 | 55.3% | 251 | 31.4 | meteora-damm-v2 24.7%, raydium 19.8%, pumpswap 17.4%, pump-fun 15.9%, +13 more | 15.4% | 4.7% | 37 | 8.8% | 82.7% |
| 3 | 1,689 | 0.3% | 1.5e-06 | 85.8 | pumpswap 100.0% | 57.6% | 3.5% | 58 | 6.8% | 100.0% |
| 4 | 1,646 | 71.3% | 18.52 | 12.8 | pump-fun 56.3%, pumpswap 42.2%, meteora-damm-v2 0.9%, raydium 0.2%, +4 more | 38.3% | 4.7% | 75 | 6.5% | 81.3% |
| 5 | 1,505 | 0.1% | 1.1e-06 | 86.0 | pumpswap 100.0% | 35.5% | 4.3% | 56 | 10.8% | 100.0% |
| 6 | 1,095 | 4.2% | 0.03 | 86.7 | pumpswap 97.3%, meteora-damm-v2 2.1%, pump-fun 0.3%, raydium 0.2%, +2 more | 72.0% | 4.3% | 43 | 14.9% | 57.5% |
| 7 | 723 | 82.4% | 1,570 | 13.4 | pump-fun 52.6%, pumpswap 47.3%, meteora-damm-v2 0.1% | 66.5% | 8.6% | 44 | 27.4% | 78.3% |
| 8 | 700 | 0.6% | 0.03 | 84.2 | pumpswap 100.0% | 6.6% | 8.6% | 0 | 0.0% | 100.0% |
| 9 | 521 | 0.4% | 0.0031 | 85.3 | pumpswap 99.8%, meteora-damm-v2 0.2% | 32.4% | 10.4% | 54 | 5.6% | 100.0% |
| 10 | 505 | 11.5% | 1.00 | 86.2 | pumpswap 94.5%, pump-fun 5.5% | 24.6% | 13.1% | 59 | 12.1% | 68.4% |
| 11 | 495 | 0.2% | 0.0031 | 85.2 | pumpswap 99.8%, meteora-damm-v2 0.2% | 28.9% | 10.9% | 53 | 7.4% | 100.0% |
| 12 | 493 | 0.6% | 114,299,012 | 55.8 | raydium-clmm 99.6%, meteora 0.2%, pumpswap 0.2% | 79.3% | 14.2% | 0 | 0.0% | 98.9% |
| 13 | 489 | 10.2% | 0.46 | 29.6 | meteora-damm-v2 63.6%, pumpswap 34.6%, meteora-dbc 1.8% | 64.2% | 12.3% | 47 | 15.0% | 100.0% |
| 14 | 487 | 6.4% | 0.46 | 29.6 | meteora-damm-v2 66.1%, pumpswap 33.7%, meteora-dbc 0.2% | 67.2% | 11.7% | 34 | 38.6% | 100.0% |
| 15 | 476 | 0.2% | 0.0028 | 85.1 | pumpswap 99.6%, meteora-damm-v2 0.4% | 42.4% | 10.5% | 50 | 6.0% | 100.0% |
| 16 | 417 | 0.5% | 0.0031 | 85.6 | pumpswap 99.8%, meteora-damm-v2 0.2% | 37.9% | 12.2% | 42 | 13.7% | 100.0% |
| 17 | 409 | 0.0% | 0.03 | 85.8 | pumpswap 100.0% | 36.7% | 12.5% | 48 | 11.8% | 100.0% |
| 18 | 375 | 0.3% | 0.0071 | 85.8 | pumpswap 100.0% | 56.8% | 10.7% | 6 | 72.5% | 90.4% |
| 19 | 371 | 67.1% | 1,609 | 39.7 | pumpswap 80.9%, pump-fun 17.8%, meteora-damm-v2 1.1%, meteora-dbc 0.3% | 1.1% | 15.9% | 59 | 5.1% | 55.8% |
| 20 | 363 | 11.6% | 0.65 | 29.2 | meteora-damm-v2 96.4%, bags-fm 3.6% | 40.5% | 12.7% | 20 | 63.0% | 79.0% |
| 21 | 356 | 5.6% | 0.67 | 29.1 | meteora-damm-v2 99.7%, meteora-dbc 0.3% | 56.5% | 14.3% | 9 | 72.5% | 100.0% |
| 22 | 297 | 2.4% | 0.003 | 29.5 | meteora-damm-v2 91.6%, pumpswap 7.4%, meteora-dbc 1.0% | 67.3% | 18.5% | 55 | 5.5% | 47.2% |
| 23 | 291 | 0.3% | 0.0071 | 85.4 | pumpswap 100.0% | 45.4% | 17.2% | 48 | 10.0% | 100.0% |
| 24 | 262 | 0.8% | 0.0008 | 85.3 | pumpswap 98.9%, meteora-dbc 0.8%, meteora-damm-v2 0.4% | 34.7% | 19.5% | 47 | 11.8% | 100.0% |
| 25 | 257 | 0.8% | 0.01 | 85.9 | pumpswap 99.6%, meteora-damm-v2 0.4% | 36.6% | 20.2% | 52 | 5.8% | 100.0% |
| 26 | 242 | 0.4% | 0.03 | 85.5 | pumpswap 99.6%, meteora-damm-v2 0.4% | 45.0% | 20.2% | 28 | 32.6% | 99.9% |
| 27 | 227 | 14.5% | 0.57 | 28.7 | meteora-damm-v2 95.2%, meteora-dbc 4.8% | 83.7% | 22.9% | 15 | 76.9% | 99.9% |
| 28 | 226 | 1.3% | 0.03 | 83.9 | pumpswap 100.0% | 26.1% | 22.1% | 50 | 6.0% | 99.7% |
| 29 | 225 | 1.3% | 0.03 | 87.1 | pumpswap 100.0% | 55.6% | 100.0% | 219 | 3.1% | 100.0% |
| 30 | 225 | 0.0% | 0.0028 | 84.5 | pumpswap 100.0% | 48.9% | 100.0% | 87 | 12.9% | 100.0% |
| 31 | 222 | 1.8% | 0.0031 | 86.4 | pumpswap 97.7%, meteora-damm-v2 2.3% | 55.4% | 100.0% | 40 | 46.9% | 100.0% |
| 32 | 218 | 0.5% | 0.03 | 85.1 | pumpswap 99.1%, meteora-damm-v2 0.9% | 44.5% | 100.0% | 141 | 12.8% | 100.0% |
| 33 | 215 | 2.8% | 0.01 | 84.9 | pumpswap 94.9%, meteora-damm-v2 4.7%, meteora-dbc 0.5% | 46.5% | 100.0% | 36 | 28.4% | 99.9% |
| 34 | 204 | 0.5% | 0.0032 | 85.3 | pumpswap 98.5%, meteora-damm-v2 1.5% | 44.1% | 100.0% | 32 | 33.8% | 100.0% |
| 35 | 190 | 2.6% | 0.68 | 29.0 | meteora-damm-v2 100.0% | 74.7% | 100.0% | 1 | 100.0% | 100.0% |
| 36 | 186 | 2.1% | 0.0071 | 85.1 | pumpswap 98.9%, meteora-damm-v2 1.1% | 47.9% | 100.0% | 80 | 30.6% | 100.0% |
| 37 | 184 | 75.5% | 2.67 | 12.8 | pump-fun 57.6%, pumpswap 42.4% | 60.3% | 100.0% | 94 | 4.3% | 56.9% |
| 38 | 176 | 0.0% | 0.02 | 86.1 | pumpswap 100.0% | 48.9% | 100.0% | 27 | 19.9% | 99.4% |
| 39 | 169 | 10.7% | 0.67 | 29.4 | meteora-damm-v2 99.4%, meteora-dbc 0.6% | 37.3% | 100.0% | 25 | 68.6% | 100.0% |
| 40 | 156 | 15.4% | 0.47 | 28.2 | meteora-damm-v2 98.7%, meteora-dbc 1.3% | 70.5% | 100.0% | 149 | 4.5% | 100.0% |
| 41 | 152 | 1.3% | 0.02 | 85.4 | pumpswap 98.0%, meteora-damm-v2 2.0% | 32.9% | 100.0% | 83 | 40.8% | 99.9% |
| 42 | 147 | 6.1% | 0.98 | 28.9 | meteora-damm-v2 99.3%, pumpswap 0.7% | 76.9% | 100.0% | 68 | 19.1% | 100.0% |
| 43 | 145 | 6.2% | 0.69 | 28.9 | meteora-damm-v2 100.0% | 9.7% | 100.0% | 5 | 97.9% | 99.9% |
| 44 | 144 | 0.7% | 0.02 | 85.2 | pumpswap 99.3%, meteora-damm-v2 0.7% | 25.7% | 100.0% | 24 | 35.4% | 100.0% |
| 45 | 143 | 0.7% | 0.03 | 85.8 | pumpswap 99.3%, meteora-damm-v2 0.7% | 42.7% | 100.0% | 122 | 7.7% | 100.0% |
| 46 | 142 | 9.9% | 0.03 | 84.9 | pumpswap 97.9%, meteora-damm-v2 2.1% | 19.7% | 100.0% | 142 | 2.1% | 100.0% |
| 47 | 142 | 47.2% | 1,742 | 15.8 | pump-fun 83.8%, pumpswap 16.2% | 17.6% | 100.0% | 131 | 6.3% | 90.1% |
| 48 | 140 | 7.1% | 0.69 | 28.9 | meteora-damm-v2 100.0% | 68.6% | 100.0% | 107 | 25.7% | 100.0% |
| 49 | 138 | 5.8% | 0.69 | 28.8 | meteora-damm-v2 100.0% | 89.1% | 100.0% | 12 | 76.1% | 100.0% |
| 50 | 135 | 11.1% | 0.80 | 29.0 | meteora-damm-v2 98.5%, pumpswap 0.7%, meteora-dbc 0.7% | 34.1% | 100.0% | 20 | 32.6% | 100.0% |
| 51 | 132 | 9.1% | 0.50 | 28.3 | meteora-damm-v2 97.7%, meteora-dbc 2.3% | 66.7% | 100.0% | 121 | 6.8% | 100.0% |
| 52 | 114 | 0.0% | 0.0017 | 85.2 | pumpswap 100.0% | 16.7% | 100.0% | 3 | 100.0% | 99.7% |
| 53 | 111 | 0.9% | 0.02 | 87.4 | pumpswap 99.1%, meteora-damm-v2 0.9% | 54.0% | 100.0% | 6 | 95.5% | 100.0% |
| 54 | 103 | 74.8% | 1,625 | 39.9 | pumpswap 80.6%, pump-fun 19.4% | 48.5% | 100.0% | 90 | 9.7% | 98.5% |
| 55 | 101 | 0.0% | 0.0026 | 85.0 | pumpswap 100.0% | 74.3% | 100.0% | 4 | 91.1% | 100.0% |
| 56 | 98 | 8.2% | 0.68 | 27.9 | meteora-damm-v2 100.0% | 85.7% | 100.0% | 22 | 73.5% | 97.5% |
| 57 | 96 | 8.3% | 0.0071 | 20.8 | pumpswap 100.0% | 56.2% | 100.0% | 33 | 40.6% | 11.1% |
| 58 | 90 | 7.8% | 0.66 | 28.7 | meteora-damm-v2 100.0% | 25.6% | 100.0% | 3 | 100.0% | 100.0% |
| 59 | 89 | 1.1% | 0.03 | 86.3 | pumpswap 100.0% | 70.8% | 100.0% | 7 | 76.4% | 100.0% |
| 60 | 88 | 0.0% | 0.0071 | 85.0 | pumpswap 100.0% | 73.9% | 100.0% | 5 | 97.7% | 100.0% |
| 61 | 87 | 2.3% | 0.0017 | 84.9 | pumpswap 98.9%, meteora-damm-v2 1.1% | 37.9% | 100.0% | 5 | 97.7% | 100.0% |
| 62 | 86 | 1.2% | 0.00036 | 86.9 | pumpswap 97.7%, meteora-damm-v2 2.3% | 87.2% | 100.0% | 86 | 3.5% | 100.0% |
| 63 | 86 | 68.6% | 1,561 | 14.1 | pumpswap 91.9%, pump-fun 8.1% | 55.8% | 100.0% | 80 | 10.5% | 99.6% |
| 64 | 79 | 1.3% | 0.003 | 82.0 | pumpswap 97.5%, meteora-damm-v2 2.5% | 49.4% | 100.0% | 78 | 5.1% | 100.0% |
| 65 | 79 | 97.5% | 0.01 | 8.9 | meteora-damm-v2 78.5%, meteora-dbc 21.5% | 21.5% | 100.0% | 79 | 3.8% | 99.6% |
| 66 | 75 | 0.0% | 0.03 | 86.0 | pumpswap 100.0% | 74.7% | 100.0% | 3 | 100.0% | 98.3% |
| 67 | 75 | 76.0% | 1.08 | 8.6 | meteora-damm-v2 81.3%, meteora-dbc 18.7% | 37.3% | 100.0% | 42 | 21.3% | 100.0% |
| 68 | 73 | 86.3% | 0 | 10.3 | meteora-dbc 54.8%, meteora-damm-v2 45.2% | 74.0% | 100.0% | 62 | 15.1% | 15.8% |
| 69 | 64 | 35.9% | 783 | 30.1 | meteora-damm-v2 75.0%, pumpswap 21.9%, pump-fun 3.1% | 20.3% | 100.0% | 15 | 4.7% | 51.0% |
| 70 | 48 | 52.1% | 1,643 | 37.2 | pumpswap 81.2%, pump-fun 14.6%, stonkfun 2.1%, raydium 2.1% | 0.0% | 100.0% | 46 | 8.3% | 98.5% |
| 71 | 46 | 52.2% | 1,939 | 36.4 | meteora-dbc 100.0% | 4.3% | 100.0% | 35 | 17.4% | 98.8% |
| 72 | 45 | 4.4% | 0.67 | 29.7 | meteora-damm-v2 100.0% | 86.7% | 100.0% | 6 | 88.9% | 100.0% |
| 73 | 41 | 0.0% | 0.0071 | 85.9 | pumpswap 100.0% | 56.1% | 100.0% | 41 | 7.3% | 99.3% |
| 74 | 41 | 7.3% | 0.67 | 28.7 | meteora-damm-v2 100.0% | 75.6% | 100.0% | 3 | 100.0% | 100.0% |
| 75 | 36 | 86.1% | 1,490 | 14.1 | pumpswap 97.2%, pump-fun 2.8% | 13.9% | 100.0% | 36 | 8.3% | 100.0% |
| 76 | 34 | 52.9% | 1,299 | 48.2 | pumpswap 91.2%, meteora-damm-v2 8.8% | 20.6% | 100.0% | 33 | 11.8% | 99.5% |
| 77 | 32 | 34.4% | 1,495 | 20.2 | pumpswap 93.8%, pump-fun 6.2% | 0.0% | 100.0% | 32 | 9.4% | 80.5% |
| 78 | 32 | 46.9% | 0.70 | 13.0 | meteora-damm-v2 87.5%, meteora-dbc 12.5% | 50.0% | 100.0% | 19 | 50.0% | 100.0% |
| 79 | 29 | 62.1% | 1,925 | 46.5 | pumpswap 96.6%, pump-fun 3.4% | 0.0% | 100.0% | 29 | 10.3% | 100.0% |
| 80 | 29 | 58.6% | 1,122 | 56.6 | meteora-dbc 69.0%, meteora-damm-v2 31.0% | 0.0% | 100.0% | 15 | 13.8% | 79.5% |
| 81 | 23 | 4.3% | 0.0032 | 81.4 | pumpswap 87.0%, meteora-damm-v2 13.0% | 17.4% | 100.0% | 23 | 13.0% | 100.0% |
| 82 | 23 | 60.9% | 404 | 25.9 | pump-fun 95.7%, pumpswap 4.3% | 0.0% | 100.0% | 14 | 13.0% | 13.1% |
| 83 | 22 | 50.0% | 364,617,032 | 25.9 | raydium-clmm 100.0% | 50.0% | 100.0% | 0 | 0.0% | 100.0% |
| 84 | 20 | 0.0% | 0.03 | 85.9 | pumpswap 100.0% | 20.0% | 100.0% | 16 | 30.0% | 99.6% |

Labels (84 cores with 20+ tokens; built only from the numbers above):

- core 1 (20,063): pump-fun 59%, 33% still trading, 43% names reused, median age 25 d, dev data for 1%, top-20 wallets 97% inside
- core 2 (1,707): meteora-damm-v2 25%, 45% still trading, 15% names reused, median age 31 d, dev data for 5%, top-20 wallets 83% inside
- core 3 (1,689): pumpswap 100%, 100% still trading, 58% names reused, median age 86 d, dev data for 3%, top-20 wallets 100% inside
- core 4 (1,646): pump-fun 56%, 29% still trading, 38% names reused, median age 13 d, dev data for 5%, top-20 wallets 81% inside
- core 5 (1,505): pumpswap 100%, 100% still trading, 35% names reused, median age 86 d, dev data for 4%, top-20 wallets 100% inside
- core 6 (1,095): pumpswap 97%, 96% still trading, 72% names reused, median age 87 d, dev data for 4%, top-20 wallets 57% inside
- core 7 (723): pump-fun 53%, 18% still trading, 67% names reused, median age 13 d, dev data for 9%, top-20 wallets 78% inside
- core 8 (700): pumpswap 100%, 99% still trading, 7% names reused, median age 84 d, dev data for 9%, top-20 wallets 100% inside
- core 9 (521): pumpswap 100%, 100% still trading, 32% names reused, median age 85 d, dev data for 10%, top-20 wallets 100% inside
- core 10 (505): pumpswap 94%, 89% still trading, 25% names reused, median age 86 d, dev data for 13%, top-20 wallets 68% inside
- core 11 (495): pumpswap 100%, 100% still trading, 29% names reused, median age 85 d, dev data for 11%, top-20 wallets 100% inside
- core 12 (493): raydium-clmm 100%, 99% still trading, 79% names reused, median age 56 d, dev data for 14%, top-20 wallets 99% inside
- core 13 (489): meteora-damm-v2 64%, 90% still trading, 64% names reused, median age 30 d, dev data for 12%, top-20 wallets 100% inside
- core 14 (487): meteora-damm-v2 66%, 94% still trading, 67% names reused, median age 30 d, dev data for 12%, top-20 wallets 100% inside
- core 15 (476): pumpswap 100%, 100% still trading, 42% names reused, median age 85 d, dev data for 10%, top-20 wallets 100% inside
- core 16 (417): pumpswap 100%, 100% still trading, 38% names reused, median age 86 d, dev data for 12%, top-20 wallets 100% inside
- core 17 (409): pumpswap 100%, 100% still trading, 37% names reused, median age 86 d, dev data for 12%, top-20 wallets 100% inside
- core 18 (375): pumpswap 100%, 100% still trading, 57% names reused, median age 86 d, dev data for 11%, top-20 wallets 90% inside
- core 19 (371): pumpswap 81%, 33% still trading, 1% names reused, median age 40 d, dev data for 16%, top-20 wallets 56% inside
- core 20 (363): meteora-damm-v2 96%, 88% still trading, 40% names reused, median age 29 d, dev data for 13%, top-20 wallets 79% inside
- core 21 (356): meteora-damm-v2 100%, 94% still trading, 56% names reused, median age 29 d, dev data for 14%, top-20 wallets 100% inside
- core 22 (297): meteora-damm-v2 92%, 98% still trading, 67% names reused, median age 30 d, dev data for 19%, top-20 wallets 47% inside
- core 23 (291): pumpswap 100%, 100% still trading, 45% names reused, median age 85 d, dev data for 17%, top-20 wallets 100% inside
- core 24 (262): pumpswap 99%, 99% still trading, 35% names reused, median age 85 d, dev data for 19%, top-20 wallets 100% inside
- core 25 (257): pumpswap 100%, 99% still trading, 37% names reused, median age 86 d, dev data for 20%, top-20 wallets 100% inside
- core 26 (242): pumpswap 100%, 100% still trading, 45% names reused, median age 85 d, dev data for 20%, top-20 wallets 100% inside
- core 27 (227): meteora-damm-v2 95%, 85% still trading, 84% names reused, median age 29 d, dev data for 23%, top-20 wallets 100% inside
- core 28 (226): pumpswap 100%, 99% still trading, 26% names reused, median age 84 d, dev data for 22%, top-20 wallets 100% inside
- core 29 (225): pumpswap 100%, 99% still trading, 56% names reused, median age 87 d, 219 devs, top 3 launched 3%, top-20 wallets 100% inside
- core 30 (225): pumpswap 100%, 100% still trading, 49% names reused, median age 84 d, 87 devs, top 3 launched 13%, top-20 wallets 100% inside
- core 31 (222): pumpswap 98%, 98% still trading, 55% names reused, median age 86 d, 40 devs, top 3 launched 47%, top-20 wallets 100% inside
- core 32 (218): pumpswap 99%, 100% still trading, 44% names reused, median age 85 d, 141 devs, top 3 launched 13%, top-20 wallets 100% inside
- core 33 (215): pumpswap 95%, 97% still trading, 47% names reused, median age 85 d, 36 devs, top 3 launched 28%, top-20 wallets 100% inside
- core 34 (204): pumpswap 99%, 100% still trading, 44% names reused, median age 85 d, 32 devs, top 3 launched 34%, top-20 wallets 100% inside
- core 35 (190): meteora-damm-v2 100%, 97% still trading, 75% names reused, median age 29 d, 1 devs, top 3 launched 100%, top-20 wallets 100% inside
- core 36 (186): pumpswap 99%, 98% still trading, 48% names reused, median age 85 d, 80 devs, top 3 launched 31%, top-20 wallets 100% inside
- core 37 (184): pump-fun 58%, 24% still trading, 60% names reused, median age 13 d, 94 devs, top 3 launched 4%, top-20 wallets 57% inside
- core 38 (176): pumpswap 100%, 100% still trading, 49% names reused, median age 86 d, 27 devs, top 3 launched 20%, top-20 wallets 99% inside
- core 39 (169): meteora-damm-v2 99%, 89% still trading, 37% names reused, median age 29 d, 25 devs, top 3 launched 69%, top-20 wallets 100% inside
- core 40 (156): meteora-damm-v2 99%, 85% still trading, 71% names reused, median age 28 d, 149 devs, top 3 launched 4%, top-20 wallets 100% inside
- core 41 (152): pumpswap 98%, 99% still trading, 33% names reused, median age 85 d, 83 devs, top 3 launched 41%, top-20 wallets 100% inside
- core 42 (147): meteora-damm-v2 99%, 94% still trading, 77% names reused, median age 29 d, 68 devs, top 3 launched 19%, top-20 wallets 100% inside
- core 43 (145): meteora-damm-v2 100%, 94% still trading, 10% names reused, median age 29 d, 5 devs, top 3 launched 98%, top-20 wallets 100% inside
- core 44 (144): pumpswap 99%, 99% still trading, 26% names reused, median age 85 d, 24 devs, top 3 launched 35%, top-20 wallets 100% inside
- core 45 (143): pumpswap 99%, 99% still trading, 43% names reused, median age 86 d, 122 devs, top 3 launched 8%, top-20 wallets 100% inside
- core 46 (142): pumpswap 98%, 90% still trading, 20% names reused, median age 85 d, 142 devs, top 3 launched 2%, top-20 wallets 100% inside
- core 47 (142): pump-fun 84%, 53% still trading, 18% names reused, median age 16 d, 131 devs, top 3 launched 6%, top-20 wallets 90% inside
- core 48 (140): meteora-damm-v2 100%, 93% still trading, 69% names reused, median age 29 d, 107 devs, top 3 launched 26%, top-20 wallets 100% inside
- core 49 (138): meteora-damm-v2 100%, 94% still trading, 89% names reused, median age 29 d, 12 devs, top 3 launched 76%, top-20 wallets 100% inside
- core 50 (135): meteora-damm-v2 99%, 89% still trading, 34% names reused, median age 29 d, 20 devs, top 3 launched 33%, top-20 wallets 100% inside
- core 51 (132): meteora-damm-v2 98%, 91% still trading, 67% names reused, median age 28 d, 121 devs, top 3 launched 7%, top-20 wallets 100% inside
- core 52 (114): pumpswap 100%, 100% still trading, 17% names reused, median age 85 d, 3 devs, top 3 launched 100%, top-20 wallets 100% inside
- core 53 (111): pumpswap 99%, 99% still trading, 54% names reused, median age 87 d, 6 devs, top 3 launched 96%, top-20 wallets 100% inside
- core 54 (103): pumpswap 81%, 25% still trading, 49% names reused, median age 40 d, 90 devs, top 3 launched 10%, top-20 wallets 98% inside
- core 55 (101): pumpswap 100%, 100% still trading, 74% names reused, median age 85 d, 4 devs, top 3 launched 91%, top-20 wallets 100% inside
- core 56 (98): meteora-damm-v2 100%, 92% still trading, 86% names reused, median age 28 d, 22 devs, top 3 launched 73%, top-20 wallets 98% inside
- core 57 (96): pumpswap 100%, 92% still trading, 56% names reused, median age 21 d, 33 devs, top 3 launched 41%, top-20 wallets 11% inside
- core 58 (90): meteora-damm-v2 100%, 92% still trading, 26% names reused, median age 29 d, 3 devs, top 3 launched 100%, top-20 wallets 100% inside
- core 59 (89): pumpswap 100%, 99% still trading, 71% names reused, median age 86 d, 7 devs, top 3 launched 76%, top-20 wallets 100% inside
- core 60 (88): pumpswap 100%, 100% still trading, 74% names reused, median age 85 d, 5 devs, top 3 launched 98%, top-20 wallets 100% inside
- core 61 (87): pumpswap 99%, 98% still trading, 38% names reused, median age 85 d, 5 devs, top 3 launched 98%, top-20 wallets 100% inside
- core 62 (86): pumpswap 98%, 99% still trading, 87% names reused, median age 87 d, 86 devs, top 3 launched 3%, top-20 wallets 100% inside
- core 63 (86): pumpswap 92%, 31% still trading, 56% names reused, median age 14 d, 80 devs, top 3 launched 10%, top-20 wallets 100% inside
- core 64 (79): pumpswap 97%, 99% still trading, 49% names reused, median age 82 d, 78 devs, top 3 launched 5%, top-20 wallets 100% inside
- core 65 (79): meteora-damm-v2 78%, 3% still trading, 22% names reused, median age 9 d, 79 devs, top 3 launched 4%, top-20 wallets 100% inside
- core 66 (75): pumpswap 100%, 100% still trading, 75% names reused, median age 86 d, 3 devs, top 3 launched 100%, top-20 wallets 98% inside
- core 67 (75): meteora-damm-v2 81%, 24% still trading, 37% names reused, median age 9 d, 42 devs, top 3 launched 21%, top-20 wallets 100% inside
- core 68 (73): meteora-dbc 55%, 14% still trading, 74% names reused, median age 10 d, 62 devs, top 3 launched 15%, top-20 wallets 16% inside
- core 69 (64): meteora-damm-v2 75%, 64% still trading, 20% names reused, median age 30 d, 15 devs, top 3 launched 5%, top-20 wallets 51% inside
- core 70 (48): pumpswap 81%, 48% still trading, 0% names reused, median age 37 d, 46 devs, top 3 launched 8%, top-20 wallets 98% inside
- core 71 (46): meteora-dbc 100%, 48% still trading, 4% names reused, median age 36 d, 35 devs, top 3 launched 17%, top-20 wallets 99% inside
- core 72 (45): meteora-damm-v2 100%, 96% still trading, 87% names reused, median age 30 d, 6 devs, top 3 launched 89%, top-20 wallets 100% inside
- core 73 (41): pumpswap 100%, 100% still trading, 56% names reused, median age 86 d, 41 devs, top 3 launched 7%, top-20 wallets 99% inside
- core 74 (41): meteora-damm-v2 100%, 93% still trading, 76% names reused, median age 29 d, 3 devs, top 3 launched 100%, top-20 wallets 100% inside
- core 75 (36): pumpswap 97%, 14% still trading, 14% names reused, median age 14 d, 36 devs, top 3 launched 8%, top-20 wallets 100% inside
- core 76 (34): pumpswap 91%, 47% still trading, 21% names reused, median age 48 d, 33 devs, top 3 launched 12%, top-20 wallets 100% inside
- core 77 (32): pumpswap 94%, 66% still trading, 0% names reused, median age 20 d, 32 devs, top 3 launched 9%, top-20 wallets 80% inside
- core 78 (32): meteora-damm-v2 88%, 53% still trading, 50% names reused, median age 13 d, 19 devs, top 3 launched 50%, top-20 wallets 100% inside
- core 79 (29): pumpswap 97%, 38% still trading, 0% names reused, median age 46 d, 29 devs, top 3 launched 10%, top-20 wallets 100% inside
- core 80 (29): meteora-dbc 69%, 41% still trading, 0% names reused, median age 57 d, 15 devs, top 3 launched 14%, top-20 wallets 80% inside
- core 81 (23): pumpswap 87%, 96% still trading, 17% names reused, median age 81 d, 23 devs, top 3 launched 13%, top-20 wallets 100% inside
- core 82 (23): pump-fun 96%, 39% still trading, 0% names reused, median age 26 d, 14 devs, top 3 launched 13%, top-20 wallets 13% inside
- core 83 (22): raydium-clmm 100%, 50% still trading, 50% names reused, median age 26 d, 0 devs, top 3 launched 0%, top-20 wallets 100% inside
- core 84 (20): pumpswap 100%, 100% still trading, 20% names reused, median age 86 d, 16 devs, top 3 launched 30%, top-20 wallets 100% inside

Sub-cores of core 1 with 20+ tokens (201):

| sub-core | tokens | zero vol | reserve | age | DEX mix | names | info cov. | devs | top-3 devs | top-20 in |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 496 | 70.2% | 1,624 | 65.8 | pump-fun 91.7%, pumpswap 7.1%, stonkfun 1.0%, raydium 0.2% | 2.4% | 1.2% | 6 | 50.0% | 32.2% |
| 2 | 482 | 63.9% | 1,925 | 30.5 | pump-fun 53.7%, pumpswap 41.1%, meteora-damm-v2 2.7%, stonkfun 0.8%, +3 more | 8.1% | 1.2% | 6 | 50.0% | 36.9% |
| 3 | 446 | 65.0% | 1,877 | 33.0 | pump-fun 73.1%, pumpswap 16.8%, stonkfun 4.7%, bags-fm 2.2%, +4 more | 14.6% | 0.4% | 1 | 50.0% | 21.4% |
| 4 | 436 | 73.9% | 1,639 | 49.5 | pump-fun 91.1%, pumpswap 7.6%, stonkfun 0.9%, meteora-dbc 0.2%, +1 more | 4.1% | 0.9% | 4 | 75.0% | 33.0% |
| 5 | 424 | 25.2% | 4,897 | 56.6 | pumpswap 79.0%, raydium 9.4%, meteora-damm-v2 6.8%, meteora 1.7%, +4 more | 9.9% | 2.4% | 9 | 30.0% | 31.4% |
| 6 | 379 | 89.2% | 1,618 | 11.3 | pump-fun 99.2%, pumpswap 0.8% | 7.6% | 1.1% | 4 | 75.0% | 19.3% |
| 7 | 345 | 80.6% | 1,645 | 12.1 | pump-fun 96.8%, pumpswap 1.4%, meteora-dbc 1.2%, stonkfun 0.3%, +1 more | 12.2% | 1.5% | 5 | 60.0% | 19.6% |
| 8 | 288 | 79.5% | 1,584 | 7.8 | pump-fun 99.7%, pumpswap 0.3% | 6.9% | 0.0% | 0 |  | 30.0% |
| 9 | 286 | 53.1% | 2,374 | 14.1 | pump-fun 89.2%, pumpswap 5.6%, stonkfun 2.8%, meteora-dbc 1.0%, +2 more | 19.2% | 0.7% | 2 | 100.0% | 33.9% |
| 10 | 274 | 55.5% | 1,967 | 35.4 | pumpswap 41.6%, pump-fun 36.9%, meteora-damm-v2 7.7%, meteora-dbc 4.4%, +3 more | 0.7% | 0.4% | 1 | 100.0% | 44.0% |
| 11 | 273 | 66.7% | 2,091 | 22.9 | pump-fun 46.2%, pumpswap 24.9%, raydium 9.9%, raydium-launchlab 8.8%, +5 more | 4.0% | 1.5% | 3 | 75.0% | 38.0% |
| 12 | 252 | 77.4% | 2,562 | 13.1 | pump-fun 98.8%, pumpswap 1.2% | 14.7% | 0.8% | 2 | 100.0% | 17.2% |
| 13 | 245 | 66.5% | 1,731 | 33.8 | pump-fun 56.3%, pumpswap 31.8%, raydium-launchlab 4.9%, stonkfun 3.7%, +2 more | 1.6% | 0.4% | 1 | 100.0% | 31.4% |
| 14 | 242 | 82.6% | 1,629 | 35.8 | pump-fun 95.5%, pumpswap 2.9%, meteora-dbc 0.8%, stonkfun 0.4%, +1 more | 2.9% | 0.8% | 2 | 100.0% | 16.2% |
| 15 | 241 | 61.0% | 2,097 | 21.1 | pump-fun 64.3%, pumpswap 32.0%, raydium 2.1%, stonkfun 1.2%, +1 more | 5.0% | 2.5% | 5 | 50.0% | 60.3% |
| 16 | 230 | 53.9% | 2,787 | 27.1 | pump-fun 69.1%, pumpswap 22.6%, stonkfun 3.9%, raydium 3.5%, +1 more | 23.0% | 1.3% | 2 | 100.0% | 67.3% |
| 17 | 230 | 80.0% | 1,626 | 15.9 | pump-fun 96.5%, pumpswap 2.6%, meteora-damm-v2 0.4%, raydium-launchlab 0.4% | 0.9% | 1.3% | 3 | 100.0% | 13.7% |
| 18 | 223 | 75.3% | 2,263 | 23.2 | pump-fun 93.7%, pumpswap 5.8%, stonkfun 0.4% | 4.5% | 0.0% | 0 |  | 17.0% |
| 19 | 221 | 61.1% | 2,330 | 57.3 | pumpswap 60.2%, raydium 19.0%, stonkfun 15.8%, pump-fun 3.2%, +3 more | 1.8% | 0.9% | 1 | 50.0% | 13.3% |
| 20 | 216 | 64.8% | 1,649 | 24.2 | pump-fun 56.0%, pumpswap 39.4%, raydium 2.8%, meteora-damm-v2 0.9%, +2 more | 0.9% | 0.0% | 0 |  | 17.4% |
| 21 | 202 | 62.9% | 2,209 | 26.6 | pump-fun 37.6%, pumpswap 20.8%, bags-fm 13.9%, meteora-dbc 10.9%, +4 more | 16.8% | 0.5% | 1 | 100.0% | 32.4% |
| 22 | 201 | 77.6% | 2,304 | 15.1 | pump-fun 95.0%, stonkfun 2.0%, raydium-launchlab 1.0%, pumpswap 1.0%, +2 more | 11.4% | 0.5% | 1 | 100.0% | 15.3% |
| 23 | 198 | 52.5% | 2,534 | 33.4 | pumpswap 34.8%, pump-fun 34.3%, raydium 10.6%, stonkfun 9.1%, +4 more | 0.0% | 1.5% | 2 | 66.7% | 57.9% |
| 24 | 177 | 60.5% | 2,110 | 31.3 | pump-fun 28.2%, raydium-launchlab 24.9%, pumpswap 20.9%, meteora-dbc 11.9%, +5 more | 2.3% | 1.1% | 2 | 100.0% | 80.2% |
| 25 | 170 | 62.4% | 1,854 | 33.0 | pumpswap 58.2%, raydium 20.0%, meteora-damm-v2 14.1%, pump-fun 2.9%, +5 more | 2.4% | 0.0% | 0 |  | 24.4% |
| 26 | 164 | 49.4% | 2,245 | 15.9 | pump-fun 58.5%, pumpswap 25.6%, raydium 3.7%, raydium-launchlab 3.7%, +5 more | 4.9% | 2.4% | 4 | 75.0% | 53.3% |
| 27 | 164 | 52.4% | 1,316 | 70.5 | raydium 64.6%, stonkfun 15.2%, pumpswap 7.9%, meteora-damm-v2 5.5%, +4 more | 8.5% | 3.0% | 0 | 0.0% | 68.0% |
| 28 | 164 | 49.4% | 2,346 | 34.7 | pumpswap 52.4%, pump-fun 28.7%, raydium 9.8%, meteora-damm-v2 3.0%, +3 more | 7.9% | 1.2% | 1 | 50.0% | 41.2% |
| 29 | 163 | 63.8% | 1,698 | 23.2 | pump-fun 58.3%, pumpswap 31.9%, meteora-dbc 2.5%, meteora-damm-v2 1.8%, +5 more | 7.4% | 0.0% | 0 |  | 75.8% |
| 30 | 162 | 66.0% | 1,784 | 26.5 | pump-fun 59.9%, pumpswap 31.5%, raydium 5.6%, stonkfun 1.2%, +3 more | 6.2% | 2.5% | 3 | 75.0% | 73.1% |
| 31 | 156 | 72.4% | 1,780 | 18.9 | pump-fun 94.2%, pumpswap 4.5%, stonkfun 0.6%, meteora-dbc 0.6% | 2.6% | 1.3% | 2 | 100.0% | 21.1% |
| 32 | 155 | 56.1% | 2,514 | 74.2 | raydium 34.8%, pumpswap 34.2%, stonkfun 10.3%, pump-fun 8.4%, +4 more | 6.5% | 2.6% | 2 | 50.0% | 24.7% |
| 33 | 154 | 52.6% | 2,268 | 38.1 | pumpswap 43.5%, pump-fun 31.2%, raydium 14.9%, stonkfun 3.9%, +5 more | 7.1% | 1.3% | 2 | 100.0% | 65.5% |
| 34 | 153 | 37.9% | 1,964 | 16.4 | pumpswap 85.6%, pump-fun 11.8%, raydium-launchlab 2.0%, raydium 0.7% | 2.6% | 0.0% | 0 |  | 13.2% |
| 35 | 148 | 45.3% | 2,952 | 47.7 | pumpswap 48.6%, raydium 25.7%, pump-fun 12.8%, meteora-damm-v2 6.1%, +3 more | 12.2% | 3.4% | 2 | 40.0% | 28.4% |
| 36 | 146 | 69.9% | 1,947 | 26.0 | pump-fun 65.1%, pumpswap 24.7%, meteora-dbc 4.8%, raydium-launchlab 2.1%, +3 more | 11.0% | 0.0% | 0 |  | 48.0% |
| 37 | 146 | 47.9% | 2,788 | 33.2 | pumpswap 50.7%, pump-fun 29.5%, raydium 6.2%, meteora-dbc 6.2%, +4 more | 11.0% | 0.0% | 0 |  | 59.4% |
| 38 | 145 | 84.8% | 1,607 | 14.6 | pump-fun 83.4%, pumpswap 15.2%, raydium-clmm 0.7%, meteora-damm-v2 0.7% | 6.9% | 0.7% | 1 | 100.0% | 38.1% |
| 39 | 133 | 57.1% | 2,176 | 41.1 | meteora-damm-v2 34.6%, pumpswap 25.6%, pump-fun 15.8%, meteora-dbc 11.3%, +5 more | 6.0% | 4.5% | 2 | 33.3% | 61.9% |
| 40 | 133 | 89.5% | 1,582 | 31.9 | pump-fun 92.5%, pumpswap 5.3%, meteora-damm-v2 1.5%, raydium-launchlab 0.8% | 12.8% | 0.8% | 1 | 100.0% | 25.4% |
| 41 | 131 | 72.5% | 1,690 | 51.0 | pumpswap 58.0%, pump-fun 38.2%, raydium 1.5%, stonkfun 1.5%, +1 more | 1.5% | 3.0% | 4 | 75.0% | 38.3% |
| 42 | 130 | 56.1% | 1,614 | 44.4 | pump-fun 67.7%, pumpswap 20.0%, stonkfun 3.8%, meteora-damm-v2 3.1%, +4 more | 3.1% | 2.3% | 2 | 66.7% | 20.6% |
| 43 | 127 | 80.3% | 2,755 | 20.2 | raydium-launchlab 44.9%, pump-fun 37.8%, pumpswap 13.4%, stonkfun 1.6%, +2 more | 6.3% | 2.4% | 1 | 33.3% | 54.2% |
| 44 | 125 | 27.2% | 3,702 | 17.5 | pumpswap 81.6%, raydium 8.0%, meteora-damm-v2 4.8%, pump-fun 4.0%, +2 more | 16.0% | 0.8% | 0 | 0.0% | 32.7% |
| 45 | 124 | 68.5% | 2,121 | 22.9 | pump-fun 44.4%, pumpswap 33.1%, raydium-launchlab 8.9%, meteora-damm-v2 5.6%, +3 more | 8.9% | 0.0% | 0 |  | 76.1% |
| 46 | 123 | 63.4% | 1,608 | 34.3 | pumpswap 85.4%, raydium 7.3%, pump-fun 4.9%, meteora-damm-v2 2.4% | 1.6% | 0.8% | 1 | 100.0% | 92.1% |
| 47 | 123 | 74.8% | 1,611 | 29.8 | pump-fun 85.4%, pumpswap 10.6%, stonkfun 2.4%, meteora-damm-v2 0.8%, +1 more | 3.2% | 1.6% | 2 | 100.0% | 17.5% |
| 48 | 122 | 85.2% | 1,582 | 18.9 | pump-fun 99.2%, pumpswap 0.8% | 10.7% | 1.6% | 2 | 100.0% | 40.3% |
| 49 | 120 | 78.3% | 1,720 | 32.2 | pump-fun 57.5%, pumpswap 34.2%, raydium 6.7%, meteora-damm-v2 1.7% | 1.7% | 1.7% | 2 | 100.0% | 64.9% |
| 50 | 119 | 75.6% | 1,639 | 17.1 | pump-fun 80.7%, pumpswap 18.5%, stonkfun 0.8% | 1.7% | 0.0% | 0 |  | 28.7% |
| 51 | 118 | 69.5% | 1,762 | 22.1 | pump-fun 90.7%, pumpswap 8.5%, meteora-damm-v2 0.8% | 1.7% | 0.0% | 0 |  | 49.2% |
| 52 | 117 | 81.2% | 1,828 | 16.1 | pump-fun 73.5%, pumpswap 12.0%, raydium-launchlab 6.0%, meteora-dbc 4.3%, +3 more | 3.4% | 0.0% | 0 |  | 74.4% |
| 53 | 116 | 69.8% | 1,637 | 14.4 | pump-fun 62.9%, pumpswap 35.3%, meteora-damm-v2 0.9%, meteora-dbc 0.9% | 1.7% | 0.9% | 1 | 100.0% | 39.6% |
| 54 | 115 | 67.0% | 1,869 | 14.3 | pump-fun 72.2%, pumpswap 27.0%, raydium 0.9% | 1.7% | 1.7% | 2 | 100.0% | 58.4% |
| 55 | 113 | 64.6% | 2,134 | 56.1 | pumpswap 44.2%, pump-fun 20.4%, meteora-dbc 17.7%, raydium 10.6%, +3 more | 3.5% | 3.5% | 3 | 75.0% | 67.6% |
| 56 | 113 | 66.4% | 1,665 | 14.2 | pump-fun 69.9%, pumpswap 20.4%, meteora-dbc 3.5%, raydium 1.8%, +4 more | 3.5% | 0.0% | 0 |  | 62.2% |
| 57 | 111 | 62.2% | 2,089 | 21.9 | stonkfun 28.8%, pump-fun 28.8%, pumpswap 24.3%, raydium 8.1%, +4 more | 1.8% | 0.0% | 0 |  | 62.4% |
| 58 | 107 | 67.3% | 1,623 | 16.2 | pump-fun 72.0%, pumpswap 28.0% | 1.9% | 0.9% | 1 | 100.0% | 28.2% |
| 59 | 106 | 73.6% | 2,014 | 24.7 | pump-fun 55.7%, pumpswap 27.4%, stonkfun 9.4%, raydium-launchlab 3.8%, +3 more | 7.5% | 0.0% | 0 |  | 45.3% |
| 60 | 105 | 69.5% | 1,610 | 13.8 | pump-fun 83.8%, pumpswap 15.2%, stonkfun 1.0% | 3.8% | 0.0% | 0 |  | 30.6% |
| 61 | 104 | 70.2% | 2,138 | 41.0 | pump-fun 32.7%, pumpswap 24.0%, raydium 16.3%, raydium-launchlab 10.6%, +4 more | 1.9% | 0.0% | 0 |  | 65.5% |
| 62 | 102 | 58.8% | 3,387 | 25.5 | pumpswap 31.4%, raydium-launchlab 20.6%, pump-fun 19.6%, raydium 17.6%, +3 more | 2.0% | 2.0% | 0 | 0.0% | 31.7% |
| 63 | 102 | 71.6% | 1,782 | 19.9 | pump-fun 59.8%, pumpswap 27.5%, raydium 3.9%, stonkfun 2.9%, +3 more | 5.9% | 0.0% | 0 |  | 74.6% |
| 64 | 101 | 67.3% | 1,674 | 20.3 | pump-fun 73.3%, pumpswap 24.8%, raydium-launchlab 1.0%, stonkfun 1.0% | 4.0% | 0.0% | 0 |  | 43.2% |
| 65 | 100 | 76.0% | 1,902 | 33.1 | pumpswap 59.0%, pump-fun 35.0%, raydium 4.0%, stonkfun 2.0% | 7.0% | 2.0% | 2 | 100.0% | 58.3% |
| 66 | 99 | 83.8% | 2,585 | 12.2 | pump-fun 98.0%, meteora-damm-v2 2.0% | 6.1% | 0.0% | 0 |  | 6.3% |
| 67 | 98 | 71.4% | 1,739 | 21.2 | pump-fun 57.1%, pumpswap 39.8%, raydium 2.0%, stonkfun 1.0% | 6.1% | 0.0% | 0 |  | 57.7% |
| 68 | 98 | 73.5% | 1,784 | 35.0 | pump-fun 61.2%, pumpswap 29.6%, stonkfun 5.1%, raydium-launchlab 3.1%, +1 more | 3.1% | 2.0% | 1 | 50.0% | 46.1% |
| 69 | 98 | 75.5% | 1,736 | 19.6 | pump-fun 70.4%, pumpswap 24.5%, raydium-launchlab 3.1%, stonkfun 1.0%, +1 more | 6.1% | 4.1% | 3 | 75.0% | 20.6% |
| 70 | 97 | 65.0% | 1,779 | 20.8 | pump-fun 87.6%, pumpswap 12.4% | 0.0% | 0.0% | 0 |  | 40.8% |
| 71 | 96 | 68.8% | 1,349 | 13.8 | pump-fun 69.8%, pumpswap 24.0%, meteora-damm-v2 5.2%, meteora-dbc 1.0% | 2.1% | 0.0% | 0 |  | 14.8% |
| 72 | 94 | 81.9% | 1,710 | 19.3 | pump-fun 74.5%, meteora-dbc 8.5%, pumpswap 7.4%, raydium-launchlab 7.4%, +2 more | 4.3% | 0.0% | 0 |  | 34.7% |
| 73 | 93 | 77.4% | 1,874 | 14.3 | pump-fun 80.6%, pumpswap 8.6%, meteora-dbc 7.5%, orca 3.2% | 12.9% | 0.0% | 0 |  | 56.9% |
| 74 | 90 | 70.0% | 1,637 | 20.3 | pump-fun 65.6%, pumpswap 32.2%, raydium 2.2% | 6.7% | 0.0% | 0 |  | 44.9% |
| 75 | 89 | 66.3% | 1,630 | 17.0 | pump-fun 67.4%, pumpswap 32.6% | 0.0% | 1.1% | 1 | 100.0% | 39.1% |
| 76 | 89 | 77.5% | 1,634 | 13.8 | pump-fun 82.0%, pumpswap 16.9%, raydium 1.1% | 6.7% | 1.1% | 1 | 100.0% | 76.3% |
| 77 | 87 | 72.4% | 1,603 | 18.1 | pump-fun 55.2%, pumpswap 43.7%, meteora-damm-v2 1.1% | 20.7% | 1.1% | 1 | 100.0% | 86.3% |
| 78 | 86 | 67.4% | 1,777 | 41.4 | pumpswap 47.7%, pump-fun 25.6%, raydium 20.9%, meteora-damm-v2 2.3%, +2 more | 4.7% | 0.0% | 0 |  | 51.9% |
| 79 | 85 | 74.1% | 1,751 | 22.3 | pump-fun 80.0%, pumpswap 14.1%, stonkfun 2.4%, raydium 1.2%, +2 more | 4.7% | 0.0% | 0 |  | 30.4% |
| 80 | 84 | 47.6% | 2,557 | 30.8 | pumpswap 47.6%, pump-fun 34.5%, meteora-damm-v2 7.1%, raydium 6.0%, +3 more | 0.0% | 1.2% | 1 | 100.0% | 49.5% |
| 81 | 83 | 56.6% | 2,157 | 26.3 | pumpswap 44.6%, pump-fun 28.9%, raydium 10.8%, orca 6.0%, +5 more | 7.2% | 1.2% | 1 | 100.0% | 63.5% |
| 82 | 83 | 53.0% | 2,577 | 49.3 | pumpswap 47.0%, pump-fun 21.7%, meteora-dbc 12.0%, meteora-damm-v2 10.8%, +1 more | 10.8% | 3.6% | 1 | 33.3% | 46.0% |
| 83 | 82 | 69.5% | 1,873 | 19.6 | pump-fun 46.3%, pumpswap 28.0%, raydium-launchlab 7.3%, raydium 6.1%, +4 more | 0.0% | 1.2% | 0 | 0.0% | 50.6% |
| 84 | 81 | 58.0% | 1,708 | 24.1 | pump-fun 46.9%, pumpswap 40.7%, raydium 2.5%, stonkfun 2.5%, +3 more | 12.3% | 1.2% | 1 | 100.0% | 62.3% |
| 85 | 81 | 45.7% | 2,685 | 30.4 | pumpswap 48.1%, pump-fun 32.1%, raydium 7.4%, meteora-damm-v2 3.7%, +4 more | 12.3% | 0.0% | 0 |  | 65.5% |
| 86 | 81 | 72.8% | 1,976 | 20.4 | pump-fun 56.8%, pumpswap 24.7%, stonkfun 7.4%, raydium 4.9%, +3 more | 12.3% | 0.0% | 0 |  | 62.7% |
| 87 | 78 | 52.6% | 2,996 | 59.8 | pumpswap 37.2%, raydium 32.1%, pump-fun 12.8%, meteora-damm-v2 9.0%, +4 more | 5.1% | 2.6% | 1 | 50.0% | 28.0% |
| 88 | 78 | 57.7% | 2,318 | 50.1 | pumpswap 64.1%, pump-fun 12.8%, raydium 10.3%, meteora-damm-v2 9.0%, +2 more | 6.4% | 0.0% | 0 |  | 85.5% |
| 89 | 76 | 76.3% | 1,586 | 21.3 | pump-fun 92.1%, pumpswap 7.9% | 2.6% | 0.0% | 0 |  | 53.2% |
| 90 | 76 | 57.9% | 2,368 | 26.7 | pump-fun 27.6%, meteora-damm-v2 19.7%, pumpswap 19.7%, raydium-launchlab 11.8%, +4 more | 2.6% | 0.0% | 0 |  | 49.9% |
| 91 | 75 | 70.7% | 1,785 | 15.5 | pump-fun 73.3%, pumpswap 24.0%, raydium-launchlab 1.3%, letsbonk-fun 1.3% | 2.7% | 0.0% | 0 |  | 51.4% |
| 92 | 75 | 58.7% | 1,706 | 26.5 | pump-fun 50.7%, pumpswap 37.3%, raydium 8.0%, raydium-launchlab 2.7%, +1 more | 5.3% | 0.0% | 0 |  | 55.2% |
| 93 | 75 | 77.3% | 1,760 | 29.5 | pump-fun 78.7%, pumpswap 8.0%, stonkfun 5.3%, raydium 2.7%, +4 more | 5.3% | 1.3% | 1 | 100.0% | 38.2% |
| 94 | 74 | 81.1% | 1,658 | 26.6 | pump-fun 45.9%, pumpswap 41.9%, stonkfun 6.8%, raydium 5.4% | 2.7% | 1.4% | 1 | 100.0% | 61.3% |
| 95 | 73 | 78.1% | 1,823 | 51.5 | pumpswap 49.3%, pump-fun 38.4%, raydium 6.8%, meteora-damm-v2 2.7%, +1 more | 2.7% | 0.0% | 0 |  | 74.4% |
| 96 | 73 | 65.8% | 1,810 | 47.5 | pump-fun 46.6%, pumpswap 39.7%, raydium 8.2%, meteora-dbc 4.1%, +1 more | 5.5% | 0.0% | 0 |  | 71.1% |
| 97 | 72 | 63.9% | 1,767 | 53.8 | pumpswap 55.6%, pump-fun 33.3%, raydium 8.3%, stonkfun 1.4%, +1 more | 0.0% | 1.4% | 1 | 100.0% | 60.6% |
| 98 | 72 | 63.9% | 1,770 | 32.2 | pump-fun 47.2%, pumpswap 34.7%, stonkfun 5.6%, raydium 4.2%, +3 more | 2.8% | 1.4% | 0 | 0.0% | 56.1% |
| 99 | 71 | 70.4% | 2,398 | 62.0 | pumpswap 50.7%, raydium 22.5%, pump-fun 12.7%, meteora-damm-v2 7.0%, +3 more | 0.0% | 4.2% | 2 | 66.7% | 66.4% |
| 100 | 71 | 63.4% | 1,724 | 30.3 | pump-fun 67.6%, pumpswap 16.9%, meteora-damm-v2 8.5%, raydium 2.8%, +2 more | 14.1% | 0.0% | 0 |  | 46.1% |
| 101 | 71 | 62.0% | 1,873 | 53.1 | pumpswap 50.7%, pump-fun 36.6%, raydium 7.0%, stonkfun 4.2%, +1 more | 2.8% | 1.4% | 0 | 0.0% | 22.0% |
| 102 | 70 | 80.0% | 1,886 | 23.5 | pump-fun 70.0%, pumpswap 22.9%, raydium-launchlab 4.3%, stonkfun 2.9% | 2.9% | 4.3% | 3 | 100.0% | 47.0% |
| 103 | 69 | 84.1% | 1,849 | 15.1 | pump-fun 76.8%, pumpswap 11.6%, stonkfun 2.9%, raydium-launchlab 2.9%, +3 more | 2.9% | 1.5% | 1 | 100.0% | 69.0% |
| 104 | 69 | 63.8% | 1,682 | 37.4 | pumpswap 55.1%, pump-fun 40.6%, stonkfun 4.3% | 5.8% | 0.0% | 0 |  | 31.0% |
| 105 | 68 | 75.0% | 1,618 | 31.0 | pump-fun 88.2%, pumpswap 11.8% | 2.9% | 0.0% | 0 |  | 83.7% |
| 106 | 68 | 70.6% | 1,635 | 17.1 | pump-fun 57.4%, pumpswap 27.9%, raydium-launchlab 7.4%, meteora-damm-v2 2.9%, +3 more | 2.9% | 0.0% | 0 |  | 54.6% |
| 107 | 67 | 76.1% | 1,903 | 27.8 | pump-fun 47.8%, pumpswap 17.9%, meteora-dbc 16.4%, meteora-damm-v2 7.5%, +4 more | 0.0% | 4.5% | 1 | 33.3% | 41.6% |
| 108 | 66 | 72.7% | 2,025 | 33.5 | pump-fun 83.3%, pumpswap 13.6%, stonkfun 3.0% | 12.1% | 9.1% | 6 | 50.0% | 43.2% |
| 109 | 66 | 56.1% | 1,682 | 21.7 | pumpswap 51.5%, pump-fun 47.0%, meteora-damm-v2 1.5% | 9.1% | 0.0% | 0 |  | 85.6% |
| 110 | 65 | 61.5% | 1,961 | 51.0 | pumpswap 52.3%, pump-fun 36.9%, raydium 9.2%, raydium-clmm 1.5% | 9.2% | 0.0% | 0 |  | 64.5% |
| 111 | 65 | 78.5% | 1,991 | 19.2 | pump-fun 75.4%, pumpswap 15.4%, stonkfun 4.6%, raydium 3.1%, +1 more | 3.1% | 1.5% | 1 | 100.0% | 48.6% |
| 112 | 65 | 64.6% | 2,192 | 14.0 | pump-fun 55.4%, pumpswap 16.9%, meteora-dbc 15.4%, meteora-damm-v2 4.6%, +3 more | 6.2% | 0.0% | 0 |  | 90.7% |
| 113 | 64 | 60.9% | 1,950 | 46.2 | pump-fun 42.2%, pumpswap 31.2%, raydium 7.8%, meteora-damm-v2 7.8%, +3 more | 3.1% | 3.1% | 1 | 100.0% | 51.8% |
| 114 | 64 | 60.9% | 2,202 | 24.1 | pump-fun 53.1%, pumpswap 32.8%, meteora-damm-v2 4.7%, meteora-dbc 3.1%, +3 more | 6.2% | 1.6% | 1 | 100.0% | 37.1% |
| 115 | 64 | 65.6% | 1,748 | 31.9 | pumpswap 48.4%, pump-fun 39.1%, stonkfun 4.7%, raydium 3.1%, +3 more | 0.0% | 1.6% | 1 | 100.0% | 61.9% |
| 116 | 64 | 82.8% | 1,655 | 14.1 | pump-fun 76.6%, pumpswap 14.1%, meteora-dbc 9.4% | 3.1% | 0.0% | 0 |  | 47.9% |
| 117 | 64 | 81.2% | 1,720 | 23.8 | pump-fun 59.4%, pumpswap 39.1%, raydium 1.6% | 0.0% | 1.6% | 1 | 100.0% | 65.2% |
| 118 | 63 | 63.5% | 1,704 | 21.5 | pump-fun 74.6%, pumpswap 17.5%, stonkfun 3.2%, raydium 3.2%, +1 more | 3.2% | 1.6% | 1 | 100.0% | 80.1% |
| 119 | 63 | 77.8% | 1,626 | 14.9 | pump-fun 93.7%, pumpswap 6.3% | 0.0% | 0.0% | 0 |  | 26.6% |
| 120 | 62 | 69.3% | 2,183 | 22.3 | pump-fun 75.8%, pumpswap 12.9%, stonkfun 3.2%, meteora-damm-v2 3.2%, +2 more | 12.9% | 1.6% | 1 | 100.0% | 44.5% |
| 121 | 61 | 57.4% | 1,729 | 16.1 | pump-fun 67.2%, pumpswap 24.6%, raydium 1.6%, bags-fm 1.6%, +3 more | 0.0% | 0.0% | 0 |  | 39.0% |
| 122 | 61 | 68.8% | 1,630 | 15.5 | pump-fun 90.2%, pumpswap 6.6%, stonkfun 1.6%, letsbonk-fun 1.6% | 6.6% | 0.0% | 0 |  | 76.5% |
| 123 | 61 | 75.4% | 1,645 | 16.3 | pump-fun 65.6%, pumpswap 19.7%, stonkfun 6.6%, raydium-launchlab 3.3%, +3 more | 0.0% | 0.0% | 0 |  | 35.8% |
| 124 | 60 | 66.7% | 1,829 | 28.7 | pump-fun 50.0%, pumpswap 43.3%, meteora-damm-v2 3.3%, raydium 1.7%, +1 more | 6.7% | 0.0% | 0 |  | 57.7% |
| 125 | 59 | 72.9% | 1,675 | 43.3 | pump-fun 55.9%, pumpswap 35.6%, stonkfun 5.1%, meteora-damm-v2 3.4% | 3.4% | 0.0% | 0 |  | 31.1% |
| 126 | 59 | 55.9% | 2,368 | 54.5 | meteora-damm-v2 47.5%, pump-fun 30.5%, pumpswap 11.9%, raydium 5.1%, +2 more | 0.0% | 1.7% | 0 | 0.0% | 96.1% |
| 127 | 59 | 78.0% | 1,848 | 24.2 | pump-fun 61.0%, pumpswap 23.7%, stonkfun 6.8%, raydium 3.4%, +3 more | 6.8% | 0.0% | 0 |  | 42.1% |
| 128 | 59 | 81.4% | 2,064 | 14.3 | pump-fun 72.9%, pumpswap 23.7%, stonkfun 3.4% | 0.0% | 1.7% | 1 | 100.0% | 45.5% |
| 129 | 59 | 72.9% | 1,738 | 22.0 | pump-fun 64.4%, pumpswap 33.9%, meteora 1.7% | 0.0% | 0.0% | 0 |  | 42.5% |
| 130 | 59 | 78.0% | 1,645 | 11.5 | pump-fun 79.7%, pumpswap 16.9%, raydium 1.7%, stonkfun 1.7% | 3.4% | 5.1% | 2 | 66.7% | 64.8% |
| 131 | 58 | 77.6% | 1,976 | 45.8 | pumpswap 48.3%, pump-fun 37.9%, raydium 8.6%, raydium-launchlab 3.4%, +1 more | 3.5% | 0.0% | 0 |  | 45.9% |
| 132 | 57 | 66.7% | 1,917 | 36.1 | pumpswap 45.6%, pump-fun 26.3%, meteora-damm-v2 10.5%, raydium-launchlab 10.5%, +2 more | 3.5% | 0.0% | 0 |  | 52.3% |
| 133 | 57 | 73.7% | 1,802 | 15.0 | pump-fun 57.9%, pumpswap 21.1%, stonkfun 12.3%, raydium-launchlab 5.3%, +1 more | 7.0% | 1.8% | 1 | 100.0% | 44.4% |
| 134 | 57 | 70.2% | 1,689 | 19.4 | pump-fun 86.0%, pumpswap 8.8%, raydium 1.8%, stonkfun 1.8%, +1 more | 7.0% | 0.0% | 0 |  | 65.1% |
| 135 | 55 | 78.2% | 1,662 | 19.4 | pump-fun 74.5%, pumpswap 23.6%, raydium 1.8% | 10.9% | 0.0% | 0 |  | 76.1% |
| 136 | 54 | 81.5% | 1,610 | 18.2 | pump-fun 79.6%, pumpswap 20.4% | 7.4% | 1.8% | 1 | 100.0% | 45.0% |
| 137 | 52 | 65.4% | 2,108 | 29.1 | pump-fun 51.9%, pumpswap 21.2%, raydium-launchlab 11.5%, raydium 7.7%, +2 more | 3.9% | 0.0% | 0 |  | 38.9% |
| 138 | 52 | 82.7% | 1,706 | 16.2 | pump-fun 69.2%, pumpswap 17.3%, bags-fm 5.8%, raydium 1.9%, +3 more | 3.9% | 0.0% | 0 |  | 66.3% |
| 139 | 52 | 84.6% | 1,669 | 29.0 | pump-fun 57.7%, pumpswap 30.8%, stonkfun 5.8%, raydium-launchlab 3.8%, +1 more | 7.7% | 1.9% | 0 | 0.0% | 86.4% |
| 140 | 51 | 64.7% | 1,974 | 33.0 | pumpswap 47.1%, pump-fun 47.1%, meteora-dbc 3.9%, meteora-damm-v2 2.0% | 3.9% | 2.0% | 1 | 100.0% | 34.9% |
| 141 | 51 | 80.4% | 1,643 | 11.0 | pump-fun 66.7%, pumpswap 23.5%, raydium-launchlab 7.8%, meteora-dbc 2.0% | 11.8% | 0.0% | 0 |  | 52.0% |
| 142 | 50 | 68.0% | 2,118 | 41.0 | pump-fun 46.0%, pumpswap 36.0%, raydium 10.0%, stonkfun 6.0%, +1 more | 0.0% | 0.0% | 0 |  | 58.6% |
| 143 | 50 | 78.0% | 1,672 | 15.5 | pump-fun 86.0%, pumpswap 8.0%, raydium-clmm 2.0%, raydium-launchlab 2.0%, +1 more | 8.0% | 2.0% | 1 | 100.0% | 50.4% |
| 144 | 50 | 62.0% | 2,220 | 60.8 | pumpswap 74.0%, pump-fun 12.0%, raydium 12.0%, meteora-damm-v2 2.0% | 0.0% | 2.0% | 1 | 100.0% | 37.5% |
| 145 | 49 | 69.4% | 1,832 | 15.4 | pump-fun 73.5%, pumpswap 14.3%, raydium 4.1%, raydium-launchlab 4.1%, +1 more | 0.0% | 4.1% | 2 | 100.0% | 57.8% |
| 146 | 49 | 49.0% | 1,636 | 19.0 | pump-fun 63.3%, pumpswap 36.7% | 4.1% | 0.0% | 0 |  | 24.8% |
| 147 | 49 | 57.1% | 2,058 | 16.6 | pump-fun 83.7%, pumpswap 12.2%, stonkfun 4.1% | 0.0% | 0.0% | 0 |  | 43.7% |
| 148 | 49 | 59.2% | 1,766 | 36.4 | pump-fun 46.9%, pumpswap 28.6%, stonkfun 8.2%, meteora-damm-v2 6.1%, +2 more | 0.0% | 0.0% | 0 |  | 48.0% |
| 149 | 49 | 79.6% | 1,682 | 16.8 | pump-fun 85.7%, pumpswap 10.2%, stonkfun 2.0%, meteora-damm-v2 2.0% | 0.0% | 0.0% | 0 |  | 59.5% |
| 150 | 49 | 73.5% | 1,791 | 12.4 | pump-fun 75.5%, pumpswap 16.3%, raydium 4.1%, letsbonk-fun 2.0%, +1 more | 0.0% | 0.0% | 0 |  | 45.5% |
| 151 | 48 | 75.0% | 2,001 | 45.6 | pumpswap 45.8%, pump-fun 35.4%, stonkfun 14.6%, raydium 4.2% | 0.0% | 0.0% | 0 |  | 67.1% |
| 152 | 48 | 72.9% | 1,830 | 22.6 | pump-fun 54.2%, pumpswap 33.3%, raydium 2.1%, meteora-damm-v2 2.1%, +4 more | 0.0% | 0.0% | 0 |  | 26.7% |
| 153 | 48 | 75.0% | 2,071 | 30.9 | pump-fun 54.2%, pumpswap 25.0%, stonkfun 12.5%, raydium-launchlab 6.2%, +1 more | 0.0% | 4.2% | 1 | 50.0% | 85.7% |
| 154 | 47 | 74.5% | 1,619 | 10.6 | pump-fun 93.6%, pumpswap 6.4% | 4.3% | 0.0% | 0 |  | 42.1% |
| 155 | 47 | 83.0% | 1,772 | 22.2 | pump-fun 59.6%, pumpswap 25.5%, stonkfun 6.4%, raydium 4.3%, +2 more | 8.5% | 0.0% | 0 |  | 51.5% |
| 156 | 47 | 72.3% | 1,780 | 20.2 | pump-fun 48.9%, pumpswap 29.8%, raydium 10.6%, raydium-launchlab 6.4%, +2 more | 4.3% | 2.1% | 1 | 100.0% | 33.4% |
| 157 | 46 | 71.7% | 1,681 | 17.4 | pump-fun 67.4%, pumpswap 28.3%, stonkfun 2.2%, raydium 2.2% | 4.3% | 0.0% | 0 |  | 42.7% |
| 158 | 46 | 84.8% | 1,614 | 14.9 | pump-fun 93.5%, pumpswap 6.5% | 4.3% | 0.0% | 0 |  | 17.6% |
| 159 | 46 | 87.0% | 1,628 | 10.4 | pump-fun 89.1%, pumpswap 8.7%, stonkfun 2.2% | 0.0% | 0.0% | 0 |  | 17.5% |
| 160 | 45 | 71.1% | 2,283 | 70.2 | pumpswap 35.6%, raydium 31.1%, pump-fun 13.3%, meteora-damm-v2 11.1%, +2 more | 0.0% | 2.2% | 0 | 0.0% | 69.8% |
| 161 | 43 | 86.1% | 1,699 | 36.0 | pump-fun 72.1%, pumpswap 23.3%, raydium 2.3%, stonkfun 2.3% | 4.7% | 0.0% | 0 |  | 43.4% |
| 162 | 43 | 67.4% | 1,750 | 26.2 | pump-fun 60.5%, pumpswap 27.9%, stonkfun 7.0%, raydium 4.7% | 4.7% | 0.0% | 0 |  | 27.6% |
| 163 | 41 | 75.6% | 1,815 | 12.6 | pump-fun 75.6%, pumpswap 19.5%, stonkfun 2.4%, letsbonk-fun 2.4% | 0.0% | 0.0% | 0 |  | 37.1% |
| 164 | 41 | 53.7% | 2,141 | 46.1 | pumpswap 36.6%, pump-fun 31.7%, raydium 12.2%, raydium-clmm 9.8%, +2 more | 4.9% | 0.0% | 0 |  | 75.5% |
| 165 | 41 | 65.8% | 2,113 | 49.4 | pumpswap 41.5%, pump-fun 31.7%, raydium 7.3%, meteora-damm-v2 7.3%, +3 more | 9.8% | 4.9% | 2 | 100.0% | 58.5% |
| 166 | 41 | 92.7% | 1,571 | 14.9 | pump-fun 75.6%, pumpswap 22.0%, raydium-launchlab 2.4% | 0.0% | 0.0% | 0 |  | 46.9% |
| 167 | 39 | 82.0% | 1,681 | 19.3 | pump-fun 56.4%, pumpswap 41.0%, raydium-launchlab 2.6% | 0.0% | 0.0% | 0 |  | 42.7% |
| 168 | 38 | 63.2% | 1,958 | 16.2 | pump-fun 47.4%, pumpswap 42.1%, meteora-dbc 5.3%, stonkfun 2.6%, +1 more | 0.0% | 0.0% | 0 |  | 53.2% |
| 169 | 36 | 61.1% | 1,675 | 37.9 | pump-fun 41.7%, pumpswap 27.8%, raydium-launchlab 11.1%, stonkfun 5.6%, +4 more | 0.0% | 0.0% | 0 |  | 51.7% |
| 170 | 35 | 68.6% | 1,656 | 25.1 | pump-fun 65.7%, pumpswap 31.4%, raydium 2.9% | 0.0% | 0.0% | 0 |  | 67.7% |
| 171 | 35 | 68.6% | 1,580 | 16.9 | pump-fun 80.0%, pumpswap 14.3%, stonkfun 5.7% | 8.6% | 0.0% | 0 |  | 83.2% |
| 172 | 34 | 76.5% | 1,613 | 23.1 | pump-fun 82.4%, pumpswap 14.7%, stonkfun 2.9% | 0.0% | 0.0% | 0 |  | 33.2% |
| 173 | 34 | 61.8% | 1,623 | 18.9 | pump-fun 44.1%, pumpswap 41.2%, stonkfun 14.7% | 0.0% | 2.9% | 1 | 100.0% | 20.2% |
| 174 | 34 | 73.5% | 1,788 | 18.2 | pump-fun 76.5%, meteora-dbc 8.8%, meteora-damm-v2 5.9%, bags-fm 2.9%, +2 more | 0.0% | 0.0% | 0 |  | 25.6% |
| 175 | 34 | 64.7% | 2,478 | 19.1 | pump-fun 50.0%, pumpswap 11.8%, bags-fm 11.8%, raydium-launchlab 8.8%, +3 more | 11.8% | 0.0% | 0 |  | 43.5% |
| 176 | 33 | 60.6% | 2,428 | 65.3 | pumpswap 36.4%, orca 27.3%, pump-fun 15.2%, meteora-damm-v2 15.2%, +2 more | 6.1% | 3.0% | 1 | 100.0% | 82.5% |
| 177 | 33 | 75.8% | 1,826 | 35.1 | pump-fun 51.5%, pumpswap 45.5%, raydium 3.0% | 6.1% | 0.0% | 0 |  | 38.7% |
| 178 | 33 | 87.9% | 1,988 | 22.3 | pump-fun 78.8%, pumpswap 18.2%, stonkfun 3.0% | 6.1% | 0.0% | 0 |  | 65.8% |
| 179 | 32 | 71.9% | 2,090 | 10.3 | pump-fun 75.0%, pumpswap 12.5%, raydium-launchlab 9.4%, raydium 3.1% | 0.0% | 0.0% | 0 |  | 80.2% |
| 180 | 31 | 77.4% | 2,321 | 17.9 | pump-fun 67.7%, pumpswap 32.3% | 0.0% | 0.0% | 0 |  | 24.1% |
| 181 | 31 | 67.7% | 1,620 | 15.2 | pump-fun 96.8%, raydium-launchlab 3.2% | 6.5% | 0.0% | 0 |  | 43.1% |
| 182 | 30 | 53.3% | 1,638 | 20.8 | pump-fun 56.7%, pumpswap 23.3%, raydium-launchlab 10.0%, raydium 6.7%, +1 more | 6.7% | 3.3% | 1 | 100.0% | 56.5% |
| 183 | 30 | 83.3% | 1,778 | 17.3 | pumpswap 40.0%, pump-fun 40.0%, meteora-damm-v2 6.7%, raydium-launchlab 6.7%, +2 more | 0.0% | 0.0% | 0 |  | 36.9% |
| 184 | 30 | 76.7% | 2,123 | 18.7 | pump-fun 53.3%, raydium-launchlab 23.3%, stonkfun 16.7%, pumpswap 3.3%, +1 more | 13.3% | 3.3% | 0 | 0.0% | 85.1% |
| 185 | 29 | 82.8% | 1,647 | 15.6 | pump-fun 72.4%, pumpswap 17.2%, stonkfun 10.3% | 17.2% | 0.0% | 0 |  | 67.1% |
| 186 | 29 | 79.3% | 1,823 | 10.6 | pump-fun 93.1%, meteora-dbc 6.9% | 0.0% | 0.0% | 0 |  | 81.8% |
| 187 | 26 | 57.7% | 1,635 | 46.7 | pumpswap 65.4%, pump-fun 26.9%, raydium 7.7% | 0.0% | 0.0% | 0 |  | 53.8% |
| 188 | 26 | 61.5% | 2,434 | 27.2 | pump-fun 80.8%, raydium-clmm 7.7%, pumpswap 7.7%, raydium 3.8% | 0.0% | 0.0% | 0 |  | 60.7% |
| 189 | 25 | 64.0% | 1,634 | 28.5 | pump-fun 80.0%, pumpswap 16.0%, stonkfun 4.0% | 8.0% | 0.0% | 0 |  | 80.8% |
| 190 | 24 | 66.7% | 1,833 | 38.8 | pump-fun 54.2%, pumpswap 33.3%, meteora-damm-v2 8.3%, meteora-dbc 4.2% | 0.0% | 0.0% | 0 |  | 56.1% |
| 191 | 24 | 91.7% | 1,603 | 37.6 | pump-fun 91.7%, stonkfun 4.2%, pumpswap 4.2% | 0.0% | 0.0% | 0 |  | 10.0% |
| 192 | 24 | 58.3% | 1,714 | 60.2 | pumpswap 33.3%, meteora-dbc 29.2%, pump-fun 29.2%, raydium 4.2%, +1 more | 0.0% | 4.2% | 1 | 100.0% | 60.7% |
| 193 | 24 | 75.0% | 1,888 | 43.3 | pumpswap 58.3%, pump-fun 37.5%, stonkfun 4.2% | 0.0% | 0.0% | 0 |  | 80.0% |
| 194 | 22 | 59.1% | 1,745 | 19.9 | pumpswap 45.5%, pump-fun 36.4%, raydium 9.1%, meteora-damm-v2 4.5%, +1 more | 0.0% | 0.0% | 0 |  | 29.0% |
| 195 | 22 | 63.6% | 1,725 | 17.2 | pump-fun 72.7%, pumpswap 27.3% | 9.1% | 0.0% | 0 |  | 70.8% |
| 196 | 22 | 81.8% | 1,773 | 22.8 | pump-fun 86.4%, pumpswap 13.6% | 0.0% | 0.0% | 0 |  | 32.9% |
| 197 | 21 | 71.4% | 1,644 | 31.0 | pump-fun 76.2%, pumpswap 23.8% | 9.5% | 0.0% | 0 |  | 75.5% |
| 198 | 21 | 66.7% | 2,005 | 23.1 | pump-fun 57.1%, pumpswap 23.8%, stonkfun 9.5%, raydium-launchlab 9.5% | 0.0% | 0.0% | 0 |  | 21.3% |
| 199 | 20 | 70.0% | 1,944 | 64.8 | pumpswap 40.0%, pump-fun 35.0%, raydium 20.0%, meteora-damm-v2 5.0% | 0.0% | 0.0% | 0 |  | 41.7% |
| 200 | 20 | 65.0% | 1,820 | 27.8 | pump-fun 75.0%, pumpswap 20.0%, stonkfun 5.0% | 0.0% | 0.0% | 0 |  | 42.1% |
| 201 | 20 | 90.0% | 1,618 | 8.4 | pump-fun 95.0%, pumpswap 5.0% | 10.0% | 0.0% | 0 |  | 81.4% |

Sub-core labels:

- sub-core 1 (496): pump-fun 92%, 30% still trading, 2% names reused, median age 66 d, dev data for 1%, top-20 wallets 32% inside
- sub-core 2 (482): pump-fun 54%, 36% still trading, 8% names reused, median age 30 d, dev data for 1%, top-20 wallets 37% inside
- sub-core 3 (446): pump-fun 73%, 35% still trading, 15% names reused, median age 33 d, dev data for 0%, top-20 wallets 21% inside
- sub-core 4 (436): pump-fun 91%, 26% still trading, 4% names reused, median age 49 d, dev data for 1%, top-20 wallets 33% inside
- sub-core 5 (424): pumpswap 79%, 75% still trading, 10% names reused, median age 57 d, dev data for 2%, top-20 wallets 31% inside
- sub-core 6 (379): pump-fun 99%, 11% still trading, 8% names reused, median age 11 d, dev data for 1%, top-20 wallets 19% inside
- sub-core 7 (345): pump-fun 97%, 19% still trading, 12% names reused, median age 12 d, dev data for 1%, top-20 wallets 20% inside
- sub-core 8 (288): pump-fun 100%, 20% still trading, 7% names reused, median age 8 d, dev data for 0%, top-20 wallets 30% inside
- sub-core 9 (286): pump-fun 89%, 47% still trading, 19% names reused, median age 14 d, dev data for 1%, top-20 wallets 34% inside
- sub-core 10 (274): pumpswap 42%, 45% still trading, 1% names reused, median age 35 d, dev data for 0%, top-20 wallets 44% inside
- sub-core 11 (273): pump-fun 46%, 33% still trading, 4% names reused, median age 23 d, dev data for 1%, top-20 wallets 38% inside
- sub-core 12 (252): pump-fun 99%, 23% still trading, 15% names reused, median age 13 d, dev data for 1%, top-20 wallets 17% inside
- sub-core 13 (245): pump-fun 56%, 33% still trading, 2% names reused, median age 34 d, dev data for 0%, top-20 wallets 31% inside
- sub-core 14 (242): pump-fun 95%, 17% still trading, 3% names reused, median age 36 d, dev data for 1%, top-20 wallets 16% inside
- sub-core 15 (241): pump-fun 64%, 39% still trading, 5% names reused, median age 21 d, dev data for 2%, top-20 wallets 60% inside
- sub-core 16 (230): pump-fun 69%, 46% still trading, 23% names reused, median age 27 d, dev data for 1%, top-20 wallets 67% inside
- sub-core 17 (230): pump-fun 97%, 20% still trading, 1% names reused, median age 16 d, dev data for 1%, top-20 wallets 14% inside
- sub-core 18 (223): pump-fun 94%, 25% still trading, 4% names reused, median age 23 d, dev data for 0%, top-20 wallets 17% inside
- sub-core 19 (221): pumpswap 60%, 39% still trading, 2% names reused, median age 57 d, dev data for 1%, top-20 wallets 13% inside
- sub-core 20 (216): pump-fun 56%, 35% still trading, 1% names reused, median age 24 d, dev data for 0%, top-20 wallets 17% inside
- sub-core 21 (202): pump-fun 38%, 37% still trading, 17% names reused, median age 27 d, dev data for 0%, top-20 wallets 32% inside
- sub-core 22 (201): pump-fun 95%, 22% still trading, 11% names reused, median age 15 d, dev data for 0%, top-20 wallets 15% inside
- sub-core 23 (198): pumpswap 35%, 47% still trading, 0% names reused, median age 33 d, dev data for 2%, top-20 wallets 58% inside
- sub-core 24 (177): pump-fun 28%, 40% still trading, 2% names reused, median age 31 d, dev data for 1%, top-20 wallets 80% inside
- sub-core 25 (170): pumpswap 58%, 38% still trading, 2% names reused, median age 33 d, dev data for 0%, top-20 wallets 24% inside
- sub-core 26 (164): pump-fun 59%, 51% still trading, 5% names reused, median age 16 d, dev data for 2%, top-20 wallets 53% inside
- sub-core 27 (164): raydium 65%, 48% still trading, 9% names reused, median age 71 d, dev data for 3%, top-20 wallets 68% inside
- sub-core 28 (164): pumpswap 52%, 51% still trading, 8% names reused, median age 35 d, dev data for 1%, top-20 wallets 41% inside
- sub-core 29 (163): pump-fun 58%, 36% still trading, 7% names reused, median age 23 d, dev data for 0%, top-20 wallets 76% inside
- sub-core 30 (162): pump-fun 60%, 34% still trading, 6% names reused, median age 27 d, dev data for 2%, top-20 wallets 73% inside
- sub-core 31 (156): pump-fun 94%, 28% still trading, 3% names reused, median age 19 d, dev data for 1%, top-20 wallets 21% inside
- sub-core 32 (155): raydium 35%, 44% still trading, 6% names reused, median age 74 d, dev data for 3%, top-20 wallets 25% inside
- sub-core 33 (154): pumpswap 44%, 47% still trading, 7% names reused, median age 38 d, dev data for 1%, top-20 wallets 66% inside
- sub-core 34 (153): pumpswap 86%, 62% still trading, 3% names reused, median age 16 d, dev data for 0%, top-20 wallets 13% inside
- sub-core 35 (148): pumpswap 49%, 55% still trading, 12% names reused, median age 48 d, dev data for 3%, top-20 wallets 28% inside
- sub-core 36 (146): pump-fun 65%, 30% still trading, 11% names reused, median age 26 d, dev data for 0%, top-20 wallets 48% inside
- sub-core 37 (146): pumpswap 51%, 52% still trading, 11% names reused, median age 33 d, dev data for 0%, top-20 wallets 59% inside
- sub-core 38 (145): pump-fun 83%, 15% still trading, 7% names reused, median age 15 d, dev data for 1%, top-20 wallets 38% inside
- sub-core 39 (133): meteora-damm-v2 35%, 43% still trading, 6% names reused, median age 41 d, dev data for 5%, top-20 wallets 62% inside
- sub-core 40 (133): pump-fun 92%, 11% still trading, 13% names reused, median age 32 d, dev data for 1%, top-20 wallets 25% inside
- sub-core 41 (131): pumpswap 58%, 27% still trading, 2% names reused, median age 51 d, dev data for 3%, top-20 wallets 38% inside
- sub-core 42 (130): pump-fun 68%, 44% still trading, 3% names reused, median age 44 d, dev data for 2%, top-20 wallets 21% inside
- sub-core 43 (127): raydium-launchlab 45%, 20% still trading, 6% names reused, median age 20 d, dev data for 2%, top-20 wallets 54% inside
- sub-core 44 (125): pumpswap 82%, 73% still trading, 16% names reused, median age 18 d, dev data for 1%, top-20 wallets 33% inside
- sub-core 45 (124): pump-fun 44%, 31% still trading, 9% names reused, median age 23 d, dev data for 0%, top-20 wallets 76% inside
- sub-core 46 (123): pumpswap 85%, 37% still trading, 2% names reused, median age 34 d, dev data for 1%, top-20 wallets 92% inside
- sub-core 47 (123): pump-fun 85%, 25% still trading, 3% names reused, median age 30 d, dev data for 2%, top-20 wallets 18% inside
- sub-core 48 (122): pump-fun 99%, 15% still trading, 11% names reused, median age 19 d, dev data for 2%, top-20 wallets 40% inside
- sub-core 49 (120): pump-fun 57%, 22% still trading, 2% names reused, median age 32 d, dev data for 2%, top-20 wallets 65% inside
- sub-core 50 (119): pump-fun 81%, 24% still trading, 2% names reused, median age 17 d, dev data for 0%, top-20 wallets 29% inside
- sub-core 51 (118): pump-fun 91%, 31% still trading, 2% names reused, median age 22 d, dev data for 0%, top-20 wallets 49% inside
- sub-core 52 (117): pump-fun 74%, 19% still trading, 3% names reused, median age 16 d, dev data for 0%, top-20 wallets 74% inside
- sub-core 53 (116): pump-fun 63%, 30% still trading, 2% names reused, median age 14 d, dev data for 1%, top-20 wallets 40% inside
- sub-core 54 (115): pump-fun 72%, 33% still trading, 2% names reused, median age 14 d, dev data for 2%, top-20 wallets 58% inside
- sub-core 55 (113): pumpswap 44%, 35% still trading, 4% names reused, median age 56 d, dev data for 4%, top-20 wallets 68% inside
- sub-core 56 (113): pump-fun 70%, 34% still trading, 4% names reused, median age 14 d, dev data for 0%, top-20 wallets 62% inside
- sub-core 57 (111): stonkfun 29%, 38% still trading, 2% names reused, median age 22 d, dev data for 0%, top-20 wallets 62% inside
- sub-core 58 (107): pump-fun 72%, 33% still trading, 2% names reused, median age 16 d, dev data for 1%, top-20 wallets 28% inside
- sub-core 59 (106): pump-fun 56%, 26% still trading, 8% names reused, median age 25 d, dev data for 0%, top-20 wallets 45% inside
- sub-core 60 (105): pump-fun 84%, 30% still trading, 4% names reused, median age 14 d, dev data for 0%, top-20 wallets 31% inside
- sub-core 61 (104): pump-fun 33%, 30% still trading, 2% names reused, median age 41 d, dev data for 0%, top-20 wallets 66% inside
- sub-core 62 (102): pumpswap 31%, 41% still trading, 2% names reused, median age 26 d, dev data for 2%, top-20 wallets 32% inside
- sub-core 63 (102): pump-fun 60%, 28% still trading, 6% names reused, median age 20 d, dev data for 0%, top-20 wallets 75% inside
- sub-core 64 (101): pump-fun 73%, 33% still trading, 4% names reused, median age 20 d, dev data for 0%, top-20 wallets 43% inside
- sub-core 65 (100): pumpswap 59%, 24% still trading, 7% names reused, median age 33 d, dev data for 2%, top-20 wallets 58% inside
- sub-core 66 (99): pump-fun 98%, 16% still trading, 6% names reused, median age 12 d, dev data for 0%, top-20 wallets 6% inside
- sub-core 67 (98): pump-fun 57%, 29% still trading, 6% names reused, median age 21 d, dev data for 0%, top-20 wallets 58% inside
- sub-core 68 (98): pump-fun 61%, 27% still trading, 3% names reused, median age 35 d, dev data for 2%, top-20 wallets 46% inside
- sub-core 69 (98): pump-fun 70%, 24% still trading, 6% names reused, median age 20 d, dev data for 4%, top-20 wallets 21% inside
- sub-core 70 (97): pump-fun 88%, 35% still trading, 0% names reused, median age 21 d, dev data for 0%, top-20 wallets 41% inside
- sub-core 71 (96): pump-fun 70%, 31% still trading, 2% names reused, median age 14 d, dev data for 0%, top-20 wallets 15% inside
- sub-core 72 (94): pump-fun 74%, 18% still trading, 4% names reused, median age 19 d, dev data for 0%, top-20 wallets 35% inside
- sub-core 73 (93): pump-fun 81%, 23% still trading, 13% names reused, median age 14 d, dev data for 0%, top-20 wallets 57% inside
- sub-core 74 (90): pump-fun 66%, 30% still trading, 7% names reused, median age 20 d, dev data for 0%, top-20 wallets 45% inside
- sub-core 75 (89): pump-fun 67%, 34% still trading, 0% names reused, median age 17 d, dev data for 1%, top-20 wallets 39% inside
- sub-core 76 (89): pump-fun 82%, 22% still trading, 7% names reused, median age 14 d, dev data for 1%, top-20 wallets 76% inside
- sub-core 77 (87): pump-fun 55%, 28% still trading, 21% names reused, median age 18 d, dev data for 1%, top-20 wallets 86% inside
- sub-core 78 (86): pumpswap 48%, 33% still trading, 5% names reused, median age 41 d, dev data for 0%, top-20 wallets 52% inside
- sub-core 79 (85): pump-fun 80%, 26% still trading, 5% names reused, median age 22 d, dev data for 0%, top-20 wallets 30% inside
- sub-core 80 (84): pumpswap 48%, 52% still trading, 0% names reused, median age 31 d, dev data for 1%, top-20 wallets 49% inside
- sub-core 81 (83): pumpswap 45%, 43% still trading, 7% names reused, median age 26 d, dev data for 1%, top-20 wallets 63% inside
- sub-core 82 (83): pumpswap 47%, 47% still trading, 11% names reused, median age 49 d, dev data for 4%, top-20 wallets 46% inside
- sub-core 83 (82): pump-fun 46%, 30% still trading, 0% names reused, median age 20 d, dev data for 1%, top-20 wallets 51% inside
- sub-core 84 (81): pump-fun 47%, 42% still trading, 12% names reused, median age 24 d, dev data for 1%, top-20 wallets 62% inside
- sub-core 85 (81): pumpswap 48%, 54% still trading, 12% names reused, median age 30 d, dev data for 0%, top-20 wallets 65% inside
- sub-core 86 (81): pump-fun 57%, 27% still trading, 12% names reused, median age 20 d, dev data for 0%, top-20 wallets 63% inside
- sub-core 87 (78): pumpswap 37%, 47% still trading, 5% names reused, median age 60 d, dev data for 3%, top-20 wallets 28% inside
- sub-core 88 (78): pumpswap 64%, 42% still trading, 6% names reused, median age 50 d, dev data for 0%, top-20 wallets 86% inside
- sub-core 89 (76): pump-fun 92%, 24% still trading, 3% names reused, median age 21 d, dev data for 0%, top-20 wallets 53% inside
- sub-core 90 (76): pump-fun 28%, 42% still trading, 3% names reused, median age 27 d, dev data for 0%, top-20 wallets 50% inside
- sub-core 91 (75): pump-fun 73%, 29% still trading, 3% names reused, median age 15 d, dev data for 0%, top-20 wallets 51% inside
- sub-core 92 (75): pump-fun 51%, 41% still trading, 5% names reused, median age 27 d, dev data for 0%, top-20 wallets 55% inside
- sub-core 93 (75): pump-fun 79%, 23% still trading, 5% names reused, median age 29 d, dev data for 1%, top-20 wallets 38% inside
- sub-core 94 (74): pump-fun 46%, 19% still trading, 3% names reused, median age 27 d, dev data for 1%, top-20 wallets 61% inside
- sub-core 95 (73): pumpswap 49%, 22% still trading, 3% names reused, median age 52 d, dev data for 0%, top-20 wallets 74% inside
- sub-core 96 (73): pump-fun 47%, 34% still trading, 5% names reused, median age 47 d, dev data for 0%, top-20 wallets 71% inside
- sub-core 97 (72): pumpswap 56%, 36% still trading, 0% names reused, median age 54 d, dev data for 1%, top-20 wallets 61% inside
- sub-core 98 (72): pump-fun 47%, 36% still trading, 3% names reused, median age 32 d, dev data for 1%, top-20 wallets 56% inside
- sub-core 99 (71): pumpswap 51%, 30% still trading, 0% names reused, median age 62 d, dev data for 4%, top-20 wallets 66% inside
- sub-core 100 (71): pump-fun 68%, 37% still trading, 14% names reused, median age 30 d, dev data for 0%, top-20 wallets 46% inside
- sub-core 101 (71): pumpswap 51%, 38% still trading, 3% names reused, median age 53 d, dev data for 1%, top-20 wallets 22% inside
- sub-core 102 (70): pump-fun 70%, 20% still trading, 3% names reused, median age 24 d, dev data for 4%, top-20 wallets 47% inside
- sub-core 103 (69): pump-fun 77%, 16% still trading, 3% names reused, median age 15 d, dev data for 1%, top-20 wallets 69% inside
- sub-core 104 (69): pumpswap 55%, 36% still trading, 6% names reused, median age 37 d, dev data for 0%, top-20 wallets 31% inside
- sub-core 105 (68): pump-fun 88%, 25% still trading, 3% names reused, median age 31 d, dev data for 0%, top-20 wallets 84% inside
- sub-core 106 (68): pump-fun 57%, 29% still trading, 3% names reused, median age 17 d, dev data for 0%, top-20 wallets 55% inside
- sub-core 107 (67): pump-fun 48%, 24% still trading, 0% names reused, median age 28 d, dev data for 4%, top-20 wallets 42% inside
- sub-core 108 (66): pump-fun 83%, 27% still trading, 12% names reused, median age 34 d, dev data for 9%, top-20 wallets 43% inside
- sub-core 109 (66): pumpswap 52%, 44% still trading, 9% names reused, median age 22 d, dev data for 0%, top-20 wallets 86% inside
- sub-core 110 (65): pumpswap 52%, 38% still trading, 9% names reused, median age 51 d, dev data for 0%, top-20 wallets 64% inside
- sub-core 111 (65): pump-fun 75%, 22% still trading, 3% names reused, median age 19 d, dev data for 2%, top-20 wallets 49% inside
- sub-core 112 (65): pump-fun 55%, 35% still trading, 6% names reused, median age 14 d, dev data for 0%, top-20 wallets 91% inside
- sub-core 113 (64): pump-fun 42%, 39% still trading, 3% names reused, median age 46 d, dev data for 3%, top-20 wallets 52% inside
- sub-core 114 (64): pump-fun 53%, 39% still trading, 6% names reused, median age 24 d, dev data for 2%, top-20 wallets 37% inside
- sub-core 115 (64): pumpswap 48%, 34% still trading, 0% names reused, median age 32 d, dev data for 2%, top-20 wallets 62% inside
- sub-core 116 (64): pump-fun 77%, 17% still trading, 3% names reused, median age 14 d, dev data for 0%, top-20 wallets 48% inside
- sub-core 117 (64): pump-fun 59%, 19% still trading, 0% names reused, median age 24 d, dev data for 2%, top-20 wallets 65% inside
- sub-core 118 (63): pump-fun 75%, 37% still trading, 3% names reused, median age 21 d, dev data for 2%, top-20 wallets 80% inside
- sub-core 119 (63): pump-fun 94%, 22% still trading, 0% names reused, median age 15 d, dev data for 0%, top-20 wallets 27% inside
- sub-core 120 (62): pump-fun 76%, 31% still trading, 13% names reused, median age 22 d, dev data for 2%, top-20 wallets 44% inside
- sub-core 121 (61): pump-fun 67%, 43% still trading, 0% names reused, median age 16 d, dev data for 0%, top-20 wallets 39% inside
- sub-core 122 (61): pump-fun 90%, 31% still trading, 7% names reused, median age 16 d, dev data for 0%, top-20 wallets 76% inside
- sub-core 123 (61): pump-fun 66%, 25% still trading, 0% names reused, median age 16 d, dev data for 0%, top-20 wallets 36% inside
- sub-core 124 (60): pump-fun 50%, 33% still trading, 7% names reused, median age 29 d, dev data for 0%, top-20 wallets 58% inside
- sub-core 125 (59): pump-fun 56%, 27% still trading, 3% names reused, median age 43 d, dev data for 0%, top-20 wallets 31% inside
- sub-core 126 (59): meteora-damm-v2 47%, 44% still trading, 0% names reused, median age 54 d, dev data for 2%, top-20 wallets 96% inside
- sub-core 127 (59): pump-fun 61%, 22% still trading, 7% names reused, median age 24 d, dev data for 0%, top-20 wallets 42% inside
- sub-core 128 (59): pump-fun 73%, 19% still trading, 0% names reused, median age 14 d, dev data for 2%, top-20 wallets 46% inside
- sub-core 129 (59): pump-fun 64%, 27% still trading, 0% names reused, median age 22 d, dev data for 0%, top-20 wallets 42% inside
- sub-core 130 (59): pump-fun 80%, 22% still trading, 3% names reused, median age 11 d, dev data for 5%, top-20 wallets 65% inside
- sub-core 131 (58): pumpswap 48%, 22% still trading, 3% names reused, median age 46 d, dev data for 0%, top-20 wallets 46% inside
- sub-core 132 (57): pumpswap 46%, 33% still trading, 4% names reused, median age 36 d, dev data for 0%, top-20 wallets 52% inside
- sub-core 133 (57): pump-fun 58%, 26% still trading, 7% names reused, median age 15 d, dev data for 2%, top-20 wallets 44% inside
- sub-core 134 (57): pump-fun 86%, 30% still trading, 7% names reused, median age 19 d, dev data for 0%, top-20 wallets 65% inside
- sub-core 135 (55): pump-fun 75%, 22% still trading, 11% names reused, median age 19 d, dev data for 0%, top-20 wallets 76% inside
- sub-core 136 (54): pump-fun 80%, 19% still trading, 7% names reused, median age 18 d, dev data for 2%, top-20 wallets 45% inside
- sub-core 137 (52): pump-fun 52%, 35% still trading, 4% names reused, median age 29 d, dev data for 0%, top-20 wallets 39% inside
- sub-core 138 (52): pump-fun 69%, 17% still trading, 4% names reused, median age 16 d, dev data for 0%, top-20 wallets 66% inside
- sub-core 139 (52): pump-fun 58%, 15% still trading, 8% names reused, median age 29 d, dev data for 2%, top-20 wallets 86% inside
- sub-core 140 (51): pumpswap 47%, 35% still trading, 4% names reused, median age 33 d, dev data for 2%, top-20 wallets 35% inside
- sub-core 141 (51): pump-fun 67%, 20% still trading, 12% names reused, median age 11 d, dev data for 0%, top-20 wallets 52% inside
- sub-core 142 (50): pump-fun 46%, 32% still trading, 0% names reused, median age 41 d, dev data for 0%, top-20 wallets 59% inside
- sub-core 143 (50): pump-fun 86%, 22% still trading, 8% names reused, median age 15 d, dev data for 2%, top-20 wallets 50% inside
- sub-core 144 (50): pumpswap 74%, 38% still trading, 0% names reused, median age 61 d, dev data for 2%, top-20 wallets 38% inside
- sub-core 145 (49): pump-fun 73%, 31% still trading, 0% names reused, median age 15 d, dev data for 4%, top-20 wallets 58% inside
- sub-core 146 (49): pump-fun 63%, 51% still trading, 4% names reused, median age 19 d, dev data for 0%, top-20 wallets 25% inside
- sub-core 147 (49): pump-fun 84%, 43% still trading, 0% names reused, median age 17 d, dev data for 0%, top-20 wallets 44% inside
- sub-core 148 (49): pump-fun 47%, 41% still trading, 0% names reused, median age 36 d, dev data for 0%, top-20 wallets 48% inside
- sub-core 149 (49): pump-fun 86%, 20% still trading, 0% names reused, median age 17 d, dev data for 0%, top-20 wallets 60% inside
- sub-core 150 (49): pump-fun 76%, 27% still trading, 0% names reused, median age 12 d, dev data for 0%, top-20 wallets 46% inside
- sub-core 151 (48): pumpswap 46%, 25% still trading, 0% names reused, median age 46 d, dev data for 0%, top-20 wallets 67% inside
- sub-core 152 (48): pump-fun 54%, 27% still trading, 0% names reused, median age 23 d, dev data for 0%, top-20 wallets 27% inside
- sub-core 153 (48): pump-fun 54%, 25% still trading, 0% names reused, median age 31 d, dev data for 4%, top-20 wallets 86% inside
- sub-core 154 (47): pump-fun 94%, 26% still trading, 4% names reused, median age 11 d, dev data for 0%, top-20 wallets 42% inside
- sub-core 155 (47): pump-fun 60%, 17% still trading, 9% names reused, median age 22 d, dev data for 0%, top-20 wallets 52% inside
- sub-core 156 (47): pump-fun 49%, 28% still trading, 4% names reused, median age 20 d, dev data for 2%, top-20 wallets 33% inside
- sub-core 157 (46): pump-fun 67%, 28% still trading, 4% names reused, median age 17 d, dev data for 0%, top-20 wallets 43% inside
- sub-core 158 (46): pump-fun 93%, 15% still trading, 4% names reused, median age 15 d, dev data for 0%, top-20 wallets 18% inside
- sub-core 159 (46): pump-fun 89%, 13% still trading, 0% names reused, median age 10 d, dev data for 0%, top-20 wallets 18% inside
- sub-core 160 (45): pumpswap 36%, 29% still trading, 0% names reused, median age 70 d, dev data for 2%, top-20 wallets 70% inside
- sub-core 161 (43): pump-fun 72%, 14% still trading, 5% names reused, median age 36 d, dev data for 0%, top-20 wallets 43% inside
- sub-core 162 (43): pump-fun 60%, 33% still trading, 5% names reused, median age 26 d, dev data for 0%, top-20 wallets 28% inside
- sub-core 163 (41): pump-fun 76%, 24% still trading, 0% names reused, median age 13 d, dev data for 0%, top-20 wallets 37% inside
- sub-core 164 (41): pumpswap 37%, 46% still trading, 5% names reused, median age 46 d, dev data for 0%, top-20 wallets 75% inside
- sub-core 165 (41): pumpswap 41%, 34% still trading, 10% names reused, median age 49 d, dev data for 5%, top-20 wallets 59% inside
- sub-core 166 (41): pump-fun 76%, 7% still trading, 0% names reused, median age 15 d, dev data for 0%, top-20 wallets 47% inside
- sub-core 167 (39): pump-fun 56%, 18% still trading, 0% names reused, median age 19 d, dev data for 0%, top-20 wallets 43% inside
- sub-core 168 (38): pump-fun 47%, 37% still trading, 0% names reused, median age 16 d, dev data for 0%, top-20 wallets 53% inside
- sub-core 169 (36): pump-fun 42%, 39% still trading, 0% names reused, median age 38 d, dev data for 0%, top-20 wallets 52% inside
- sub-core 170 (35): pump-fun 66%, 31% still trading, 0% names reused, median age 25 d, dev data for 0%, top-20 wallets 68% inside
- sub-core 171 (35): pump-fun 80%, 31% still trading, 9% names reused, median age 17 d, dev data for 0%, top-20 wallets 83% inside
- sub-core 172 (34): pump-fun 82%, 24% still trading, 0% names reused, median age 23 d, dev data for 0%, top-20 wallets 33% inside
- sub-core 173 (34): pump-fun 44%, 38% still trading, 0% names reused, median age 19 d, dev data for 3%, top-20 wallets 20% inside
- sub-core 174 (34): pump-fun 76%, 26% still trading, 0% names reused, median age 18 d, dev data for 0%, top-20 wallets 26% inside
- sub-core 175 (34): pump-fun 50%, 35% still trading, 12% names reused, median age 19 d, dev data for 0%, top-20 wallets 43% inside
- sub-core 176 (33): pumpswap 36%, 39% still trading, 6% names reused, median age 65 d, dev data for 3%, top-20 wallets 82% inside
- sub-core 177 (33): pump-fun 52%, 24% still trading, 6% names reused, median age 35 d, dev data for 0%, top-20 wallets 39% inside
- sub-core 178 (33): pump-fun 79%, 12% still trading, 6% names reused, median age 22 d, dev data for 0%, top-20 wallets 66% inside
- sub-core 179 (32): pump-fun 75%, 28% still trading, 0% names reused, median age 10 d, dev data for 0%, top-20 wallets 80% inside
- sub-core 180 (31): pump-fun 68%, 23% still trading, 0% names reused, median age 18 d, dev data for 0%, top-20 wallets 24% inside
- sub-core 181 (31): pump-fun 97%, 32% still trading, 6% names reused, median age 15 d, dev data for 0%, top-20 wallets 43% inside
- sub-core 182 (30): pump-fun 57%, 47% still trading, 7% names reused, median age 21 d, dev data for 3%, top-20 wallets 56% inside
- sub-core 183 (30): pumpswap 40%, 17% still trading, 0% names reused, median age 17 d, dev data for 0%, top-20 wallets 37% inside
- sub-core 184 (30): pump-fun 53%, 23% still trading, 13% names reused, median age 19 d, dev data for 3%, top-20 wallets 85% inside
- sub-core 185 (29): pump-fun 72%, 17% still trading, 17% names reused, median age 16 d, dev data for 0%, top-20 wallets 67% inside
- sub-core 186 (29): pump-fun 93%, 21% still trading, 0% names reused, median age 11 d, dev data for 0%, top-20 wallets 82% inside
- sub-core 187 (26): pumpswap 65%, 42% still trading, 0% names reused, median age 47 d, dev data for 0%, top-20 wallets 54% inside
- sub-core 188 (26): pump-fun 81%, 38% still trading, 0% names reused, median age 27 d, dev data for 0%, top-20 wallets 61% inside
- sub-core 189 (25): pump-fun 80%, 36% still trading, 8% names reused, median age 29 d, dev data for 0%, top-20 wallets 81% inside
- sub-core 190 (24): pump-fun 54%, 33% still trading, 0% names reused, median age 39 d, dev data for 0%, top-20 wallets 56% inside
- sub-core 191 (24): pump-fun 92%, 8% still trading, 0% names reused, median age 38 d, dev data for 0%, top-20 wallets 10% inside
- sub-core 192 (24): pumpswap 33%, 42% still trading, 0% names reused, median age 60 d, dev data for 4%, top-20 wallets 61% inside
- sub-core 193 (24): pumpswap 58%, 25% still trading, 0% names reused, median age 43 d, dev data for 0%, top-20 wallets 80% inside
- sub-core 194 (22): pumpswap 45%, 41% still trading, 0% names reused, median age 20 d, dev data for 0%, top-20 wallets 29% inside
- sub-core 195 (22): pump-fun 73%, 36% still trading, 9% names reused, median age 17 d, dev data for 0%, top-20 wallets 71% inside
- sub-core 196 (22): pump-fun 86%, 18% still trading, 0% names reused, median age 23 d, dev data for 0%, top-20 wallets 33% inside
- sub-core 197 (21): pump-fun 76%, 29% still trading, 10% names reused, median age 31 d, dev data for 0%, top-20 wallets 76% inside
- sub-core 198 (21): pump-fun 57%, 33% still trading, 0% names reused, median age 23 d, dev data for 0%, top-20 wallets 21% inside
- sub-core 199 (20): pumpswap 40%, 30% still trading, 0% names reused, median age 65 d, dev data for 0%, top-20 wallets 42% inside
- sub-core 200 (20): pump-fun 75%, 35% still trading, 0% names reused, median age 28 d, dev data for 0%, top-20 wallets 42% inside
- sub-core 201 (20): pump-fun 95%, 10% still trading, 10% names reused, median age 8 d, dev data for 0%, top-20 wallets 81% inside

## 4. Layout and pictures

New layout from the v2 links: igraph 1.0.0 layout_drl, weights=strength, random.seed(0); x/y in tokens.parquet replaced; 43,647 tokens with a link; layout used 823,069 of 3,901,325 links (each kept if among the 15 strongest of either endpoint); 6,353 unlinked tokens in the band.

- research/map_by_core.png: v2 stable cores (8 largest coloured, 9+ one neutral, none grey, 30 largest numbered)
- research/map_by_crowd.png: v2 hub groups
- research/map_by_subcore.png: the area of core 1, coloured by sub-core (8 largest coloured, rest one neutral, tokens outside core 1 grey, 30 largest numbered)

## Sensitivity

Reading of the cutoff C: C replaces 500: part 1 k > C (same island exception), part 2 20 <= k <= C; communities = previous best run (seed 8) for every cutoff. C = 500 is the main result above.

| C | part 1 hubs | part 1 exception | part 2 hubs | hubs | estimated links | links | stable cores 5+ | tokens in cores |
|---|---|---|---|---|---|---|---|---|
| 250 | 363 | 198 | 158 | 521 | 3,438,755 | 3,490,796 | 141 | 42,793 (85.6%) |
| 500 | 171 | 9 | 190 | 361 | 3,886,830 | 3,901,325 | 137 | 43,149 (86.3%) |
| 1000 | 95 | 2 | 223 | 318 | 4,446,590 | 4,431,195 | 137 | 43,353 (86.7%) |

- C = 250, 30 largest cores: 21,501, 1,689, 1,634, 1,505, 1,094, 830, 700, 521, 505, 495, 493, 489, 487, 476, 417, 409, 392, 375, 363, 356, 297, 291, 262, 257, 242, 227, 226, 225, 225, 222
- C = 500, 30 largest cores: 20,063, 1,707, 1,689, 1,646, 1,505, 1,095, 723, 700, 521, 505, 495, 493, 489, 487, 476, 417, 409, 375, 371, 363, 356, 297, 291, 262, 257, 242, 227, 226, 225, 225
- C = 1000, 30 largest cores: 22,254, 1,689, 1,640, 1,505, 1,097, 839, 700, 521, 505, 495, 494, 489, 487, 476, 417, 409, 375, 363, 356, 297, 291, 262, 257, 242, 227, 226, 225, 225, 222, 218

Same core-mates: adjusted Rand index of core membership on the tokens that are in a 5+ core under both cutoffs.

| cutoffs | tokens in a core under both | ARI |
|---|---|---|
| 500 vs 250 | 42,772 | 0.8848 |
| 500 vs 1000 | 43,102 | 0.8734 |
| 250 vs 1000 | 42,735 | 0.9603 |

Still together: for each of the 30 largest cores at C = 500, the largest number of its tokens in one single core at the other cutoff, divided by its size; that core's id and size.

| core at 500 | tokens | at 250: share | core (size) | at 1,000: share | core (size) |
|---|---|---|---|---|---|
| 1 | 20,063 | 97.9% | 1 (21,501) | 99.5% | 1 (22,254) |
| 2 | 1,707 | 98.8% | 1 (21,501) | 99.7% | 1 (22,254) |
| 3 | 1,689 | 100.0% | 2 (1,689) | 100.0% | 2 (1,689) |
| 4 | 1,646 | 99.2% | 3 (1,634) | 99.6% | 3 (1,640) |
| 5 | 1,505 | 100.0% | 4 (1,505) | 100.0% | 4 (1,505) |
| 6 | 1,095 | 99.7% | 5 (1,094) | 99.9% | 5 (1,097) |
| 7 | 723 | 87.0% | 6 (830) | 69.8% | 6 (839) |
| 8 | 700 | 100.0% | 7 (700) | 100.0% | 7 (700) |
| 9 | 521 | 100.0% | 8 (521) | 100.0% | 8 (521) |
| 10 | 505 | 100.0% | 9 (505) | 100.0% | 9 (505) |
| 11 | 495 | 100.0% | 10 (495) | 100.0% | 10 (495) |
| 12 | 493 | 99.8% | 11 (493) | 100.0% | 11 (494) |
| 13 | 489 | 100.0% | 12 (489) | 100.0% | 12 (489) |
| 14 | 487 | 100.0% | 13 (487) | 100.0% | 13 (487) |
| 15 | 476 | 100.0% | 14 (476) | 100.0% | 14 (476) |
| 16 | 417 | 100.0% | 15 (417) | 100.0% | 15 (417) |
| 17 | 409 | 100.0% | 16 (409) | 100.0% | 16 (409) |
| 18 | 375 | 100.0% | 18 (375) | 100.0% | 17 (375) |
| 19 | 371 | 98.4% | 17 (392) | 84.9% | 6 (839) |
| 20 | 363 | 100.0% | 19 (363) | 100.0% | 18 (363) |
| 21 | 356 | 100.0% | 20 (356) | 100.0% | 19 (356) |
| 22 | 297 | 100.0% | 21 (297) | 100.0% | 20 (297) |
| 23 | 291 | 100.0% | 22 (291) | 100.0% | 21 (291) |
| 24 | 262 | 100.0% | 23 (262) | 100.0% | 22 (262) |
| 25 | 257 | 100.0% | 24 (257) | 100.0% | 23 (257) |
| 26 | 242 | 100.0% | 25 (242) | 100.0% | 24 (242) |
| 27 | 227 | 100.0% | 26 (227) | 100.0% | 25 (227) |
| 28 | 226 | 100.0% | 27 (226) | 100.0% | 26 (226) |
| 29 | 225 | 100.0% | 28 (225) | 100.0% | 27 (225) |
| 30 | 225 | 100.0% | 29 (225) | 100.0% | 28 (225) |

Definitions: a core **disappears** at the other cutoff if under half of its tokens are in any 5+ core there; cores **merge** if two or more cores from the same cutoff each have their largest overlap in the same core at the other cutoff.

**From C = 250 to C = 500:** 1 cores disappear, 5 merge targets (18 cores involved).

- disappear: core 118 (6 tokens, 0.0% in any core)
- merge into core 1 (20,063 tokens): core 1 (21,501), core 75 (34), core 90 (13), core 105 (9)
- merge into core 7 (723 tokens): core 6 (830), core 78 (25), core 94 (11), core 106 (9), core 129 (5)
- merge into core 19 (371 tokens): core 17 (392), core 137 (5)
- merge into core 54 (103 tokens): core 60 (82), core 73 (34)
- merge into core 63 (86 tokens): core 72 (35), core 83 (17), core 92 (12), core 102 (10), core 112 (8)

**From C = 250 to C = 1000:** 2 cores disappear, 6 merge targets (22 cores involved).

- disappear: core 118 (6 tokens, 0.0% in any core); core 120 (6 tokens, 33.3% in any core)
- merge into core 1 (22,254 tokens): core 1 (21,501), core 75 (34), core 90 (13), core 105 (9), core 120 (6)
- merge into core 6 (839 tokens): core 6 (830), core 17 (392), core 78 (25), core 94 (11), core 129 (5), core 137 (5)
- merge into core 33 (193 tokens): core 36 (184), core 102 (10)
- merge into core 38 (163 tokens): core 63 (75), core 64 (73), core 87 (15)
- merge into core 50 (131 tokens): core 60 (82), core 72 (35), core 83 (17), core 112 (8)
- merge into core 65 (56 tokens): core 69 (41), core 86 (15)

**From C = 500 to C = 250:** 0 cores disappear, 2 merge targets (11 cores involved).

- merge into core 1 (21,501 tokens): core 1 (20,063), core 2 (1,707), core 65 (79), core 80 (29), core 103 (9), core 128 (5), core 130 (5)
- merge into core 6 (830 tokens): core 7 (723), core 47 (142), core 79 (29), core 106 (8)

**From C = 500 to C = 1000:** 1 cores disappear, 5 merge targets (15 cores involved).

- disappear: core 118 (6 tokens, 33.3% in any core)
- merge into core 1 (22,254 tokens): core 1 (20,063), core 2 (1,707), core 47 (142), core 82 (23), core 103 (9), core 118 (6)
- merge into core 6 (839 tokens): core 7 (723), core 19 (371)
- merge into core 38 (163 tokens): core 67 (75), core 68 (73), core 88 (15)
- merge into core 50 (131 tokens): core 54 (103), core 63 (86)
- merge into core 65 (56 tokens): core 73 (41), core 87 (15)

**From C = 1000 to C = 250:** 1 cores disappear, 2 merge targets (13 cores involved).

- disappear: core 124 (5 tokens, 0.0% in any core)
- merge into core 1 (21,501 tokens): core 1 (22,254), core 62 (79), core 71 (39), core 78 (29), core 104 (8), core 127 (5), core 129 (5), core 133 (5)
- merge into core 6 (830 tokens): core 6 (839), core 72 (39), core 85 (15), core 89 (13), core 103 (8)

**From C = 1000 to C = 500:** 1 cores disappear, 3 merge targets (9 cores involved).

- disappear: core 124 (5 tokens, 0.0% in any core)
- merge into core 1 (20,063 tokens): core 1 (22,254), core 71 (39), core 104 (8), core 133 (5)
- merge into core 7 (723 tokens): core 6 (839), core 85 (15), core 111 (8)
- merge into core 54 (103 tokens): core 50 (131), core 75 (33)

Per-cutoff core ids: data/derived/sensitivity_cores.parquet (token_address, stable_core_id_c250, stable_core_id_c500, stable_core_id_c1000). tokens.parquet stays on C = 500.

## Files

- data/derived/tokens.parquet columns: token_address, name, x, y, linked, stable_core_id, stable_group_size, best_run_community_id, best_run_community_size, hub_group, creation_time, dex, vol24_usd, reserve_usd, stable_core_id_v1, hub_group_v1, best_run_community_id_v1, sub_core_id
- data/derived/cores.parquet columns: core_id, label, tokens, share_zero_vol24, share_traded_24h, vol24_missing, median_reserve_usd, median_age_days, created_earliest, created_latest, dex_mix, top_dex, top_dex_share, n_dex, share_name_repeated, token_info_tokens, token_info_coverage, dev_lookup_full, distinct_dev_addresses, share_with_dev_address, top3_dev_share, top_dev_tokens, top20_wallets, top20_wallet_inside_share, main_v1_core, has_sub_cores, centre_x, centre_y
- data/derived/subcores.parquet columns: sub_core_id, parent_core_id, label, tokens, share_zero_vol24, share_traded_24h, vol24_missing, median_reserve_usd, median_age_days, created_earliest, created_latest, dex_mix, top_dex, top_dex_share, n_dex, share_name_repeated, token_info_tokens, token_info_coverage, dev_lookup_full, distinct_dev_addresses, share_with_dev_address, top3_dev_share, top_dev_tokens, top20_wallets, top20_wallet_inside_share, centre_x, centre_y
- Other outputs: wallets_spread.parquet, hubs_v2.npy, hubs_v2.parquet, links_v2.npz, communities_v2.npz, crowds_v2.npz, subcores_v2.npz, sens_c250.npz, sens_c1000.npz, sensitivity_cores.parquet, r1a/r1a_options/r1b/r1c/r2/r3/r4/sens .json, token_info_calls_refine.json

## Problems

Assumptions:

1. Communities from the previous run (v1 best run, seed 8) were used to define hubs, so the rule is applied once, not repeated until it settles.
2. Unlinked tokens count as one-token communities when counting communities touched.
3. Part 1 exception: the wallet's top community (ties: lowest community id) holds 50%+ of its tokens and has fewer than 2,500 tokens.
4. Links, weights, Louvain, best run and stable cores use the same methods as research/mapfull.md; core ids are renumbered by size (v1 and v2 ids are not the same cores; see the v2-vs-v1 table).
5. Sub-core resolution picked by highest mean pairwise ARI over 10 seeds; sub_core_id comes from one run (highest modularity at that resolution), not a consensus.
6. Age = days from first-pool creation to T0 = 2026-12-02 00:19:41 UTC. Zero 24h volume and reserve come from the saved pool record (fetched 2026-12-02).
7. 'Names reused' = tokens whose lower-cased alphanumeric name occurs 2+ times in the same core.
8. Top-3 developer share is over the tokens with token info; for cores of 600+ tokens and for sub-cores only cached token info exists (coverage column).
9. Top-20 wallets: kept non-hub (v2) wallets on 2+ core tokens ranked by weight x tokens inside.
10. Labels: top DEX and its share, share still trading (24h volume > 0), share of names reused, median age, developers (full lookups only) and top-20 inside share.
11. x/y in tokens.parquet were recomputed from the v2 links (new DrL layout); positions are not comparable with the v1 pictures.

Runtime and peak memory (peak working set of the step's main process):

| step | seconds | peak MB | finished (UTC) |
|---|---|---|---|
| r1a_spread | 1.0 | 516.4 | 2026-12-03 20:24:28 UTC |
| r1a_options | 2.9 | 326.2 | 2026-12-03 20:24:57 UTC |
| r1b_rule | 0.6 | 486.9 | 2026-12-03 21:29:42 UTC |
| r1c_rebuild | 72.8 | 1028.0 | 2026-12-03 21:31:48 UTC |
| r2_split_core | 67.4 | 411.1 | 2026-12-03 21:33:09 UTC |
| r3_core_outcomes | 960.9 | 545.7 | 2026-12-03 21:49:49 UTC |
| r4_layout_render | 246.4 | 551.4 | 2026-12-03 21:54:09 UTC |
| r6_sensitivity | 153.0 | 910.6 | 2026-12-03 21:57:01 UTC |

r1c detail (s): {'links': 5.0, 'louvain_10_runs': 64.2, 'total': 72.8}; r3 token-info calls took 921.7 s; r4 detail (s): {'layout': 242.5, 'render': 1.4, 'total': 246.4}; sensitivity total 153.0 s.
