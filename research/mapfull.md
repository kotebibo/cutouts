# Full token map: analysis

Data: data/raw/ (the full pull: 50,000 Solana tokens, top traders and top holders). Scripts: analysis/. Outputs: data/derived/. Steps ran on 2026-12-03 (UTC); times per step are in the runtime table under Problems.
API calls in this analysis: token info only, 1,480 HTTP calls (cap 1,500). No other calls.
Memory rule: no dense token x token or token x wallet matrix was built; sparse matrices and index arrays only. Peak memory per step is in the runtime table under Problems.

## Step 1: wallets at scale

Wallets per token = top traders U top holders. Label rule as before (research/maptest): a wallet is dropped if any of its label values matches `lp|pool|amm|liquidity|vault|authority|program|contract|router|exchange|cex` (whole word).

| | count |
|---|---|
| Tokens | 50,000 |
| top_traders responses: HTTP 200 / 404 | 49,996 / 4 |
| top_holders responses: HTTP 200 | 50,000 |
| Tokens with at least one wallet (before / after the label drop) | 49,999 / 49,999 |
| Token-wallet pairs (before / after the label drop) | 2,847,893 / 2,791,518 |
| Distinct addresses before the drop | 787,564 |
| Dropped by label `LP` (holders.label) | 46,570 |
| Dropped by label `Pool Authority` (holders.label) | 1 |
| **Distinct wallets kept** | **740,993** |
| Kept wallets that are a pool address in the saved pool records | 0 |

Kept wallets by number of tokens they are on:

| on exactly 1 | 2+ | 5+ | 20+ | 100+ | 500+ | max | median | mean |
|---|---|---|---|---|---|---|---|---|
| 524,206 | 216,787 | 67,769 | 18,563 | 2,266 | 180 | 13,791 | 1.0 | 3.767 |

The 30 most frequent kept wallets:

| # | wallet | tokens | as trader | as holder | labels |
|---|---|---|---|---|---|
| 1 | `62qc2CNXwrYqQScmEdiZFFAnJR262PxWEuNQtxfafNgV` | 13,791 | 0 | 13,791 |  |
| 2 | `HLnpSz9h2S4hiLQ43rnSD9XkcUThA7B8hQMKmDaiTLcC` | 12,853 | 0 | 12,853 |  |
| 3 | `A7hAgCzFw14fejgCp387JUJRMNyz4j89JKnhtKU8piqW` | 12,575 | 0 | 12,575 |  |
| 4 | `5YxQFdt3Tr9zJLvkFccqXVUwhdTWJQc1fFg2YPbxvxeD` | 10,011 | 0 | 10,011 |  |
| 5 | `kiwiC4pg5mC4N5AhpXc4Av3V6oV7Sn2p3CqB7NeHbJJ` | 10,007 | 1,560 | 9,641 |  |
| 6 | `AgmLJBMDCqWynYnQiPCuj9ewsNNsBJXyzoUhD9LJzN51` | 9,304 | 9,302 | 3 |  |
| 7 | `27HFmP7ccLadGswvQfvea4o3juLw75cPF4V6jWpHM3MX` | 9,296 | 2,980 | 7,750 |  |
| 8 | `64fcNUtAAockLpMJZ1DudHCMHJhLRBmgrmGvbrwmQzQw` | 8,895 | 8,895 | 0 |  |
| 9 | `FHpcNSe6tb2n15bAdq4BkeYWGyZKFD7yLYrH92ng7wCT` | 8,883 | 8,880 | 3 |  |
| 10 | `8psNvWTrdNTiVRNzAgsou9kETXNJm2SXZyaKuJraVRtf` | 8,318 | 31 | 8,298 |  |
| 11 | `7jUQAoDfjdqdMVSReQDc3CACWsaEjEuNz7g2VSB6FbHx` | 7,357 | 969 | 7,152 |  |
| 12 | `Fs9RN3wAsuJKPbTmtX5eek1bhW5krNH8RkQxkFAtgNfR` | 7,223 | 3,763 | 4,579 |  |
| 13 | `7hTckgnGnLQR6sdH7YkqFTAA7VwTfYFaZ6EhEsU3saCX` | 7,009 | 0 | 7,009 |  |
| 14 | `CPcMCBQq7HxMePy44hQ9QbmRWoC5Bu34xUYJdSdL2f5Y` | 6,838 | 6,838 | 0 |  |
| 15 | `EHAAiTxcdDwQ3U4bU6YcMsQGaekdzLS3B5SmYo46kJtL` | 6,621 | 0 | 6,621 |  |
| 16 | `5eHhjP8JaYkz83CWwvGU2uMUXefd3AazWGx4gpcuEEYD` | 6,512 | 0 | 6,512 |  |
| 17 | `FWsW1xNtWscwNmKv6wVsU1iTzRN6wmmk3MjxRP5tT7hz` | 6,277 | 0 | 6,277 |  |
| 18 | `7VtfL8fvgNfhz17qKRMjzQEXgbdpnHHHQRh54R9jP2RJ` | 6,243 | 0 | 6,243 |  |
| 19 | `G5UZAVbAf46s7cKWoyKu8kYTip9DGTpbLZ2qa9Aq69dP` | 6,231 | 0 | 6,231 |  |
| 20 | `9rPYyANsfQZw3DnDmKE3YCQF5E8oD89UXoHn9JFEhJUz` | 6,093 | 0 | 6,093 |  |
| 21 | `JCRGumoE9Qi5BBgULTgdgTLjSgkCMSbF62ZZfGs84JeU` | 6,009 | 0 | 6,009 |  |
| 22 | `AVmoTthdrX6tKt4nDjco2D775W2YK3sDhxPcMmzUAmTY` | 5,910 | 0 | 5,910 |  |
| 23 | `3BpXnfJaUTiwXnJNe7Ej1rcbzqTTQUvLShZaWazebsVR` | 5,715 | 0 | 5,715 |  |
| 24 | `5cjcW9wExnJJiqgLjq7DEG75Pm6JBgE1hNv4B2vHXUW6` | 5,644 | 0 | 5,644 |  |
| 25 | `GXPFM2caqTtQYC2cJ5yJRi9VDkpsYZXzYdwYpGnLmtDL` | 5,546 | 0 | 5,546 |  |
| 26 | `9M4giFFMxmFGXtc3feFzRai56WbBqehoSeRE5GK7gf7` | 5,536 | 0 | 5,536 |  |
| 27 | `FURrDAcbpHQVW3x4wzzNNKaJuQPqYN6aKHzbb211Dnzn` | 4,597 | 1,694 | 3,680 |  |
| 28 | `sssssDdMNAWKingjpEojkTNdVuZrBe7FsJLaGtexe7d` | 4,373 | 4,369 | 7 |  |
| 29 | `Fn9n3ftUzjhcmoLwXbTqJdATzamCp3xPEu4LmLSS8ELr` | 4,209 | 1,633 | 3,306 |  |
| 30 | `ssssswdk4RR8HqkE3uwUWzDbd6mXFTTPjcXBKNzQ57E` | 4,146 | 4,137 | 14 |  |

Hubs (kept wallet on more than 1% of tokens, i.e. more than 500): **180**; tokens per hub min 503, median 1071.0, max 13,791; hub token-wallet pairs 403,583.

| Tokens with at least one hub | count | share of 50,000 |
|---|---|---|
| among traders or holders | 45,647 | 91.29% |
| among traders | 38,177 | 76.35% |
| among holders | 33,659 | 67.32% |

## Step 2: links and communities

Wallets used for links: kept, non-hub (on 500 tokens or fewer), on 2+ tokens: 216,607. Weight 1/ln(1+k) ranges 0.1609 to 0.9102. Links need 3+ shared wallets; computed exactly in 11 sparse row blocks.

| | count |
|---|---|
| **Links (non-hub wallets, 3+ shared)** | **3,806,588** |
| Tokens with at least one link | 43,677 |
| Tokens with no link | 6,323 |
| Shared wallets per link: min / median / p99 / max | 3 / 5.0 / 42.0 / 79 |
| Link strength: min / median / p99 / max | 0.4838 / 1.1219 / 8.0392 / 49.4062 |
| Links with hubs included (3+ shared, all kept wallets): **estimated by sampling** | **127,988,850** (95% CI 124,456,298 to 131,521,402) |

Sampling method: 5,000 random tokens (seed 7); for each, the exact number of other tokens sharing 3+ kept wallets (hubs included) from one sparse row product; total = 50,000 / 2 x mean (mean 5119.554, sd 5373.434); CI with finite-population correction. The hub-included links were never stored. Check of the method on the non-hub graph, same sample: estimate 3,768,710 (95% CI 3,655,660 to 3,881,760) against the exact 3,806,588.

Louvain: python-igraph 1.0.0 community_multilevel, resolution 1, weights = link strength, 10 runs (Python `random` seeded 0-9 before each run; re-running seed 0 gave an identical partition: True). Unlinked tokens are singleton communities.

| seed | modularity | communities (all) | with 2+ tokens | with 5+ tokens | share of all tokens in 5+ communities | 3 largest |
|---|---|---|---|---|---|---|
| 0 | 0.94417 | 6,637 | 314 | 116 | 86.40% | 20,443, 1,690, 1,603 |
| 1 | 0.94418 | 6,640 | 317 | 117 | 86.39% | 20,315, 1,854, 1,751 |
| 2 | 0.94409 | 6,639 | 316 | 117 | 86.40% | 20,159, 1,927, 1,690 |
| 3 | 0.94418 | 6,638 | 315 | 117 | 86.40% | 20,245, 1,982, 1,701 |
| 4 | 0.94411 | 6,636 | 313 | 116 | 86.41% | 20,375, 1,739, 1,690 |
| 5 | 0.94409 | 6,636 | 313 | 115 | 86.40% | 20,164, 1,711, 1,690 |
| 6 | 0.94418 | 6,640 | 317 | 118 | 86.40% | 20,280, 1,903, 1,690 |
| 7 | 0.94411 | 6,641 | 318 | 119 | 86.40% | 20,467, 1,690, 1,604 |
| 8 (best) | 0.94422 | 6,634 | 311 | 114 | 86.41% | 20,135, 1,834, 1,690 |
| 9 | 0.94417 | 6,637 | 314 | 115 | 86.40% | 20,288, 1,875, 1,690 |

Modularity mean 0.9442, min 0.9441, max 0.9442. Best run (highest modularity): seed 8.

Best run, 30 largest community sizes: 20,135, 1,834, 1,690, 1,648, 1,508, 1,332, 964, 701, 700, 664, 596, 527, 519, 495, 491, 487, 485, 477, 417, 410, 401, 357, 297, 291, 265, 257, 233, 225, 225, 225.

Stable cores: two tokens are stably together if they share a community in 8+ of the 10 runs; groups are the connected components of those pairs. Computed exactly: tokens grouped by their labels on each of the 45 eight-run subsets, groups joined.

| | count |
|---|---|
| Stable groups with 2+ tokens | 337 |
| of which 2-4 tokens | 205 |
| **Stable cores with 5+ tokens** | **132** |
| Tokens in stable cores of 5+ | 43,177 (86.35% of all tokens) |
| Tokens in a 5+ community in the best run | 43,205 |
| of those, in a stable core of 5+ | 43,177 (**99.94%**) |
| of those, in a stable group of 2+ | 43,199 (99.99%) |

Sizes of the 132 stable cores (core 1 = largest): 20,280, 1,690, 1,679, 1,508, 1,333, 1,259, 877, 700, 521, 519, 495, 491, 487, 485, 477, 466, 417, 417, 410, 406, 357, 319, 297, 291, 266, 263, 257, 231, 226, 225, 225, 223, 218, 215, 189, 187, 177, 169, 156, 155, 150, 147, 145, 143, 142, 140, 137, 135, 132, 115, 111, 102, 98, 95, 91, 89, 88, 86, 79, 79, 78, 76, 70, 59, 56, 53, 48, 46, 43, 42, 41, 36, 34, 32, 31, 30, 30, 24, 24, 20, 19, 19, 16, 15, 14, 13, 12, 12, 12, 11, 11, 11, 11, 10, 10, 10, 9, 9, 9, 9, 8, 8, 8, 8, 8, 8, 8, 8, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5.

## Step 3: crowds

Hub-hub graph: 180 hubs, edge weight = number of tokens two hubs share; 10,793 of 16,110 hub pairs share at least one token (density 0.67); shared tokens per connected pair: median 42.0, max 12,265. Louvain (igraph community_multilevel), 10 runs, seeds 0-9; best run = seed 0.

| seed | modularity | hub groups | sizes |
|---|---|---|---|
| 0 | 0.32787 | 3 | 98, 64, 18 |
| 1 | 0.32783 | 3 | 99, 63, 18 |
| 2 | 0.32787 | 3 | 98, 64, 18 |
| 3 | 0.32783 | 3 | 99, 63, 18 |
| 4 | 0.32787 | 3 | 98, 64, 18 |
| 5 | 0.32783 | 3 | 99, 63, 18 |
| 6 | 0.32787 | 3 | 98, 64, 18 |
| 7 | 0.32787 | 3 | 98, 64, 18 |
| 8 | 0.32787 | 3 | 98, 64, 18 |
| 9 | 0.32787 | 3 | 98, 64, 18 |

**Hub groups: 3.** Token assignment: the group with the most hubs on the token; ties go to the larger group (2,034 tokens had a tie).

| hub group | hubs | tokens per hub: median / max | tokens touched (1+ hub of the group) | tokens assigned |
|---|---|---|---|---|
| 1 | 98 | 1001.0 / 9,304 | 28,726 | 25,370 |
| 2 | 64 | 1820.0 / 13,791 | 23,585 | 16,670 |
| 3 | 18 | 822.5 / 7,223 | 10,744 | 3,607 |
| none (no hub on the token) | | | | 4,353 |

Hubs per token (tokens with 1+ hub): median 6.0, max 47. Per-token hub lists: data/derived/crowds.npz (token x hub, sparse); hub list with groups: data/derived/hubs.parquet.

## Step 4: the 30 largest stable cores

Token info (developer address): 1,480 new lookups planned (up to 49+1 uncached tokens per core, random, seed 42), statuses {'200': 1480}, 1,480 HTTP calls in total (cap 1,500). Cached responses from the first test were reused. Developer counts cover only tokens with token info (column 'info').

| core | tokens | info | distinct dev addresses | dev addresses on 2+ tokens | max tokens one dev | no dev address | earliest creation | latest creation | DEX mix | names repeated (distinct / tokens) | zero 24h volume |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 20,280 | 207 | 153 | 6 | 3 | 47 | 2026-09-03T00:30 | 2026-11-25T00:18 | pump-fun 12,088, pumpswap 5,425, raydium 890, stonkfun 491, +10 more | 2,816 / 8,619 | 13,655 (67.33%) |
| 2 | 1,690 | 59 | 58 | 1 | 2 | 0 | 2026-09-03T00:28 | 2026-10-28T06:31 | pumpswap 1,690 | 123 / 974 | 5 (0.30%) |
| 3 | 1,679 | 84 | 38 | 2 | 4 | 42 | 2026-09-03T00:56 | 2026-11-25T00:09 | meteora-damm-v2 471, raydium 341, pumpswap 285, pump-fun 196, +13 more | 103 / 262 | 910 (54.20%) |
| 4 | 1,508 | 65 | 56 | 8 | 3 | 0 | 2026-09-03T00:26 | 2026-09-15T14:28 | pumpswap 1,508 | 102 / 536 | 1 (0.07%) |
| 5 | 1,333 | 75 | 73 | 2 | 2 | 0 | 2026-09-06T22:48 | 2026-11-25T00:18 | pump-fun 670, pumpswap 657, raydium 2, raydium-clmm 1, +3 more | 146 / 465 | 962 (72.17%) |
| 6 | 1,259 | 57 | 52 | 3 | 3 | 1 | 2026-09-03T00:28 | 2026-11-24T09:50 | pumpswap 1,217, meteora-damm-v2 26, pump-fun 8, raydium 3, +3 more | 147 / 866 | 66 (5.24%) |
| 7 | 877 | 71 | 53 | 5 | 6 | 0 | 2026-09-03T19:21 | 2026-11-24T23:31 | pump-fun 503, pumpswap 373, meteora-damm-v2 1 | 86 / 510 | 673 (76.74%) |
| 8 | 700 | 60 | 0 | 0 | 0 | 60 | 2026-09-03T17:55 | 2026-11-24T23:02 | pumpswap 700 | 23 / 46 | 4 (0.57%) |
| 9 | 521 | 54 | 54 | 0 | 1 | 0 | 2026-09-03T00:34 | 2026-11-24T04:30 | pumpswap 520, meteora-damm-v2 1 | 67 / 170 | 2 (0.38%) |
| 10 | 519 | 76 | 0 | 0 | 0 | 76 | 2026-09-04T15:04 | 2026-11-24T15:47 | raydium-clmm 516, meteora 2, pumpswap 1 | 96 / 407 | 16 (3.08%) |
| 11 | 495 | 54 | 53 | 1 | 2 | 0 | 2026-09-03T00:34 | 2026-11-11T19:41 | pumpswap 494, meteora-damm-v2 1 | 60 / 143 | 1 (0.20%) |
| 12 | 491 | 61 | 47 | 10 | 3 | 1 | 2026-09-05T00:44 | 2026-11-24T21:16 | meteora-damm-v2 313, pumpswap 169, meteora-dbc 9 | 71 / 314 | 52 (10.59%) |
| 13 | 487 | 57 | 34 | 7 | 10 | 0 | 2026-09-03T00:31 | 2026-11-22T21:14 | meteora-damm-v2 322, pumpswap 164, meteora-dbc 1 | 81 / 327 | 31 (6.37%) |
| 14 | 485 | 62 | 55 | 4 | 4 | 1 | 2026-09-03T01:01 | 2026-10-02T22:49 | pumpswap 473, pump-fun 12 | 43 / 121 | 42 (8.66%) |
| 15 | 477 | 50 | 50 | 0 | 1 | 0 | 2026-09-03T03:30 | 2026-09-20T18:04 | pumpswap 475, meteora-damm-v2 2 | 77 / 202 | 1 (0.21%) |
| 16 | 466 | 51 | 11 | 8 | 13 | 0 | 2026-09-03T00:30 | 2026-11-11T14:20 | pumpswap 466 | 69 / 281 | 2 (0.43%) |
| 17 | 417 | 50 | 32 | 11 | 6 | 0 | 2026-09-03T00:26 | 2026-11-11T03:04 | pumpswap 409, meteora-damm-v2 8 | 63 / 187 | 3 (0.72%) |
| 18 | 417 | 51 | 42 | 8 | 3 | 0 | 2026-09-03T01:28 | 2026-10-01T19:07 | pumpswap 416, meteora-damm-v2 1 | 63 / 159 | 2 (0.48%) |
| 19 | 410 | 51 | 48 | 3 | 2 | 0 | 2026-09-03T01:11 | 2026-09-18T05:18 | pumpswap 410 | 61 / 152 | 0 (0.00%) |
| 20 | 406 | 55 | 27 | 5 | 16 | 0 | 2026-10-03T03:06 | 2026-11-24T21:17 | meteora-damm-v2 384, bags-fm 13, meteora-dbc 6, pumpswap 3 | 49 / 171 | 72 (17.73%) |
| 21 | 357 | 51 | 9 | 5 | 26 | 0 | 2026-09-24T16:41 | 2026-11-24T08:27 | meteora-damm-v2 356, meteora-dbc 1 | 66 / 203 | 20 (5.60%) |
| 22 | 319 | 58 | 58 | 0 | 1 | 0 | 2026-09-04T22:41 | 2026-11-24T23:31 | pumpswap 271, pump-fun 43, meteora-damm-v2 4, meteora-dbc 1 | 2 / 4 | 214 (67.08%) |
| 23 | 297 | 55 | 55 | 0 | 1 | 0 | 2026-10-24T21:05 | 2026-11-21T22:52 | meteora-damm-v2 272, pumpswap 22, meteora-dbc 3 | 38 / 200 | 7 (2.36%) |
| 24 | 291 | 50 | 48 | 2 | 2 | 0 | 2026-09-03T00:37 | 2026-09-11T20:42 | pumpswap 291 | 57 / 132 | 1 (0.34%) |
| 25 | 266 | 52 | 31 | 8 | 8 | 0 | 2026-09-03T00:32 | 2026-09-18T06:51 | pumpswap 265, meteora-damm-v2 1 | 49 / 124 | 1 (0.38%) |
| 26 | 263 | 51 | 47 | 4 | 2 | 0 | 2026-09-03T02:01 | 2026-11-22T18:12 | pumpswap 259, meteora-damm-v2 2, meteora-dbc 2 | 35 / 91 | 3 (1.14%) |
| 27 | 257 | 52 | 52 | 0 | 1 | 0 | 2026-09-03T00:26 | 2026-09-16T07:16 | pumpswap 256, meteora-damm-v2 1 | 41 / 92 | 2 (0.78%) |
| 28 | 231 | 50 | 50 | 0 | 1 | 0 | 2026-09-04T14:28 | 2026-11-10T23:28 | pumpswap 231 | 26 / 59 | 3 (1.30%) |
| 29 | 226 | 52 | 15 | 1 | 38 | 0 | 2026-10-05T09:48 | 2026-11-24T19:12 | meteora-damm-v2 216, meteora-dbc 10 | 47 / 190 | 32 (14.16%) |
| 30 | 225 | 52 | 52 | 0 | 1 | 0 | 2026-09-03T03:43 | 2026-10-18T13:35 | pumpswap 225 | 28 / 125 | 3 (1.33%) |

Most repeated names per core (name, tokens):

- core 1: Dacity coin (124); AudaCity (42); Apocrycoin (31); iNU (31); Elon Coin (22)
- core 2: openclaw (39); GTA6 (38); Goku (31); NVIDIA (30); AAPL (29)
- core 3: Moon Cat (9); N/A (9); USD Coin (7); Pepe (6); OnlyPairs sync test (5)
- core 4: Tesla (41); MrBeast (34); DeepSeek (25); OpenAI (25); TikTok (22)
- core 5: goku coin (12); AURACOIN (11); Drink Watta (10); DOGE PAID (8); GTA6 (8)
- core 6: AnthropicAI (56); Robinhood (43); Google (36); TikTok US (34); AAPL (29)
- core 7: GTA6 (51); Rockstar Games (50); DacityCoin (28); Official Grand Theft Auto VI (23); Anthropic Coin (16)
- core 8: AI PUPPET (2); APPLE ROBOT (2); Apple Watch (2); Ariane Rocket (2); Bessent Bond Goblin (2)
- core 9: STONK (9); ElonCoin (7); Zoe (6); The Memecoin Factory (5); larpcoin (5)
- core 10: Midnight (24); Hedera (14); Kaspa (13); Pearl (13); NEAR Protocol (12)
- core 11: Mooncoin (5); baton (5); Birkin Bag (4); Catcoin (4); Enduring Liberty (3)
- core 12: Anakin Coin (26); Asteroid Shiba (21); Agent Wormhole (16); Hoodfellas (12); Panthar (12)
- core 13: Cash Cat (20); Ashpad (17); GTA6CAT (16); Hellhound (15); SANTAHOOD (14)
- core 14: LMAO (7); up (7); Chaotic Rocket (4); Freaky ah (4); MAYHEM (4)
- core 15: STONK (9); Anonymous Dog (7); 401jk (5); Navier-Stokes (5); Piggy Bank (5)
- core 16: Trump $1 Coin (26); iphone duo (14); Nexchain Ai (12); Mona Lisa (11); Anonymous Cat (10)
- core 17: Baton (8); Just Do It (8); Ben (7); long boi (7); BNB͏ (6)
- core 18: Exponential Trust Fund (5); 4Stock (4); Artificial Gooner Intelligence (4); Collectible Coin (4); Debtcoin (4)
- core 19: CLAWDHOOD (6); stonk (6); cyberbeer (5); BRAINDEAD (4); Catcoin (4)
- core 20: Super Inu (9); Anonymous inu (8); Just Stealth It (8); Warcoin (8); NVIDIA COIN (7)
- core 21: Never Miss Out (13); BLOBBO (11); Buy And Shill (7); Capycoin (6); bob says fuck your stocks (6)
- core 22: FART ATM COIN (2); LSD FIH (2)
- core 23: MAMESUKE (29); Peace Coin (28); Anakin Skywalker (17); Capycoin (11); A Meme Dog (8)
- core 24: stocklana (5); ur coin (5); Minecraft Fruit Fly (4); fun (4); AICoin (3)
- core 25: A Meme Coin (7); 4Stock (6); ZZZ (6); Binance Town (4); Trump $1 Coin (4)
- core 26: SuerMarioBrosCoin (6); Ben (4); MAGAslug (4); Quantum Inu (4); The Bag (4)
- core 27: Nemotron (4); onthecomputer (4); Duct-Taped Man (3); I'll Be Rich Later (3); PLUM · Paired with (3)
- core 28: It's a lot of computer (4); NIMB (4); Boring Company Coin (3); Fatty Coin (3); Just Do It (3)
- core 29: exposure (14); GTA VI (11); MAMESUKE (11); STONKS (11); Peace Coin (9)
- core 30: Coca-Cola (16); Steam PVE Fest (15); U. S. National Airlines (10); Xiaomi (10); Pokemon (9)

Ten highest-weight wallets per core (kept non-hub wallets on 2+ core tokens; ranked by weight x tokens inside):

**Core 1** (20,280 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `ADpfskBkVuScD2VS8Btzqiu2eMPviQyL5tXSXBpiumY8` | 0.1609 | 496 | 3 |
| `88887QrRZPZmsstEXsoXXB8E7nbmUDde4Gp5s7jG3ENu` | 0.1618 | 473 | 9 |
| `64hP97Bwr5PubotcTeGgfhkFrGiLVVxT2kVo9M9b4AEz` | 0.1609 | 472 | 27 |
| `6EGJV7xvNh8cNpCi7kfpNmjyNRb3NDBdm7JcJHvu1tW8` | 0.162 | 468 | 11 |
| `7Cw6tHJ2noenomUQZbJdxHrXGqFwqxaiafRXCES1TffN` | 0.1623 | 467 | 7 |
| `F5CYW9mFWTgCWXuJyVNFWqS36MQozaZNtdsocr7hq5uF` | 0.1625 | 466 | 3 |
| `GG5ATPW7bxGm5y4aGa2uWWZV1JvjETiM2Rabc2fT8Y7f` | 0.1623 | 464 | 9 |
| `7VGtqPN7CB2TSVeDZozkc5fZCVABxN6yqvQ1iD9t6tjg` | 0.163 | 460 | 1 |
| `nnnPeUdKo9Sp2L29cn3hNDgCFutijnVMhuCRdEjiU9p` | 0.1628 | 459 | 5 |
| `8r2N629AZTQyC9smaMWNRkntGath2YuL9YFMn8ZyZoDV` | 0.1626 | 458 | 9 |

**Core 2** (1,690 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `7Ks7z3je2J3aN9GMUBKbugbh24xtGN6uGGRPht1oYtbS` | 0.1836 | 231 | 0 |
| `8EGHhhsv7Bi8wEsmyxt2PTUNT6rxbtT57zv1MuPPzJw1` | 0.1837 | 230 | 0 |
| `FxdgjXodRPHJMisgubndRapBFkvqBJ9BJZud7W6L535N` | 0.184 | 228 | 0 |
| `2KeECFEVkNTdQ8nx74rTcfAxsgA6uygqgQCH4CYbHQcb` | 0.1843 | 226 | 0 |
| `C3S8GiSaPrBc3PLo56pr3nsoAMY4on3TpsNm6d9Hbgqz` | 0.1845 | 225 | 0 |
| `9BdtFN7Z9MYVcnMUYRcU7PdeQ5aJDXB3M7P7HECewaHL` | 0.1849 | 222 | 0 |
| `4YiYMw1aF3sk9KofbH4xQkbrwVYmVCpotLmwRy3UCzMV` | 0.1856 | 218 | 0 |
| `BajaKJP1FGtWWDvoispqSckjvnHmYQhcLYBypkkdAw7d` | 0.1856 | 218 | 0 |
| `375oy1C97tsmbD6A3uKKmmxNb9jnvUQx6reWJfGG9ESo` | 0.1859 | 216 | 0 |
| `BoUTdZ8NiNE85x7BcNsz7UHmd3wxG7zXTzocaHPnvHM2` | 0.1859 | 216 | 0 |

**Core 3** (1,679 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `HL2kH8yaDDQZxA35uc6TFTBoLpes731WKoPZUM2wUWVA` | 0.1686 | 313 | 62 |
| `GxDC9e7SP9mzhDo4re5HbpLa2RW7gB9DtmThx4i4pXSq` | 0.1725 | 293 | 35 |
| `FUEL3Te8gvaohxwQMapfMTeJVHh2z1BL9fvTCcHZeYEh` | 0.1683 | 300 | 79 |
| `GGEZ2xUH1LYH4WUgXNWoxTeUdeJt7iPRB5hdj9t4aDAY` | 0.1743 | 252 | 57 |
| `ricEmGn6WZ9kN2ASm1MAt7LoE1hBgu1VcQrjRwkAPfc` | 0.1815 | 238 | 8 |
| `CUkKyTN2GnkLKSucTF24qjhFn6jgSDAUQHF3RzLKhsZf` | 0.1862 | 210 | 4 |
| `DGcyWa3GxL4F4BcqDgHPF49qNYLE3JYocfK3yWTLaoCd` | 0.1837 | 205 | 25 |
| `3U2tSmABCEnt9ePiRf2kyqgja3Bh58gtHjHvdWrZv7QF` | 0.178 | 207 | 67 |
| `moodt1QXNtbmiheUJr9EGfch7h5mTxcWqCLyzXxWNu6` | 0.1846 | 192 | 32 |
| `AXA2k9FKgTyUaaQSAvB7qVHUsnRJJST2rsmF6EFDZBHZ` | 0.1932 | 175 | 1 |

**Core 4** (1,508 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `86WFZUMH23vWziXA5kVzGswKnhoa6b48NnbH58bN1YpQ` | 0.1776 | 278 | 0 |
| `KdmzpwdW8yXWhScZgoAJ7ft4Fo8TGDB8kt9SiPe8SZr` | 0.178 | 274 | 0 |
| `AvS3fGxtqb6exwarzZeggaKGriULPaQxb8KCeaw1VsYj` | 0.179 | 266 | 0 |
| `E5v2ke2AmtCGVA2GrnzsAWTMtihSYga97KH2gSShtEvz` | 0.1791 | 265 | 0 |
| `FbFauvAfVyHDLayBwMTtNFUHLw8ZL68tsaqKDKfpVuwN` | 0.1792 | 264 | 0 |
| `HP37m2FYx5eh1gMcTTsMGfgxVoq5qxJsH7BLtCCfGBtz` | 0.1793 | 263 | 0 |
| `2r2g1xq7PZakfHoojZbSqhD7vHZzWE8V8rpH1g7TgsMy` | 0.1796 | 261 | 0 |
| `9GS9CkxzouHBhoA9KrRzuV9tzAYpEracC37V9ZEQxenh` | 0.1796 | 261 | 0 |
| `3VjPi2HC2ZtxKnU7TcQHwRdABKtqK7EH8zF33AoRGuiZ` | 0.18 | 258 | 0 |
| `E2ZZuAX5MGyE49ZGo2m3VNa6tLYayEvFVXx2MqY7hQrq` | 0.1801 | 257 | 0 |

**Core 5** (1,333 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `BGseYxTwTJSxtnddYmkBA7CTpsMs9ALdVQhmQoB9GjbV` | 0.1619 | 478 | 3 |
| `5w8xtjc649Z628jVvJkwQE5p9aMhV2cUSWr8RVV9BieU` | 0.162 | 472 | 7 |
| `GRDBKj4zpGNJsYa9gMALKBXeepD1f1YxPgxVw7Fhwdg9` | 0.1629 | 462 | 1 |
| `FAuZXUTf1EjdGUTyEXr7Y7bDTHc9bRDKF1pZt2wNfH8t` | 0.165 | 425 | 3 |
| `RjLJixFDxhn3CP15PXmCPg1ZDTWMUTXzmeG1w3UyvCA` | 0.1669 | 399 | 0 |
| `2wKo2PhooybeQHu2kKzy3yJtxXkToEXD84oQgnSDnEHz` | 0.1711 | 344 | 0 |
| `7ZQMEJT2Cnr5VWHhwiPmEB8eWrMVa4JWfgJPA8zuE9Cq` | 0.1714 | 341 | 0 |
| `BwJigd5taT26gAhNcv1DMrC7epkedHBjcgbWVbEMP8Q` | 0.1716 | 337 | 2 |
| `z57NvcigDJvLNZx9WnxmJGTHcLWX9tvmdwGsm44Pf2w` | 0.1724 | 329 | 1 |
| `4LLrpASiWyGfxhFPexKjXzGdCdC7yA4STC3BCCVpCNDy` | 0.173 | 321 | 2 |

**Core 6** (1,259 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `6eUfwYFgioCQnoHfCdGWHygdzVykmd6TvFz8TbdMFVoQ` | 0.167 | 278 | 119 |
| `6cRtXkMn9pr5EvrKddDiqKgdPidxaxmbQ4i9u5A6VDnE` | 0.2071 | 120 | 4 |
| `GCBfC2CTEvw3pCt6rhXog1R9QYs4WYUy6VuMoihcUjfy` | 0.1745 | 134 | 173 |
| `BN4syyHA51FkAF4n2LYG4oqX42sWBiajbReijki2tLRY` | 0.2181 | 94 | 3 |
| `35QbHzEjACEHq12f6Cz4wM5yTbVLcdHdgWufxNvFG16X` | 0.1618 | 125 | 358 |
| `3apkv1W62ErLf1UbTacGvVcp3EnBZYTtxrhmSquCjGAX` | 0.1783 | 113 | 159 |
| `7Rgxa3fVvz8hJmCzVeSPXVMZVdJwWA2Ju9BJsVsTzHML` | 0.2233 | 87 | 0 |
| `9eX452vXQYraonaFxa3eDWxo7YDjeC1j5NW6NHSk7Axe` | 0.1666 | 114 | 289 |
| `66wniJpXzCF3DT4R9nuHWpdwNwLNUeTN1jLJLNkzCFJf` | 0.191 | 96 | 91 |
| `H6EtpNNizCppByyt5Jj5bmpm1GN9MMpBoycBzDhiWrQS` | 0.1908 | 94 | 94 |

**Core 7** (877 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `G9HvvpGgUNUhpB7YxWMp3NYEUCLJGQZc1skzX7uHJWkG` | 0.1904 | 177 | 13 |
| `Gk7e7MTYqDxyBctp9AgHnbfikfQH31TMUD8MtAkGh4qp` | 0.198 | 146 | 9 |
| `Bgcrbz4BvTdajCbRgAKbwVU4hQcHPYy9Nk5rL9xpA8eu` | 0.1926 | 147 | 32 |
| `33NW9Zimwo9cVcgiPmrySR4B2UFF8SprTN88ratTWA87` | 0.1949 | 140 | 28 |
| `AGM38jsLui7Qw8KTKiESeZ6bHytkAqk3qXunHUpYk28u` | 0.2004 | 125 | 21 |
| `2mnaVa6e6DvmnN3hrHSLb8TxX7MwYPjDBVMfpLobDbYr` | 0.2167 | 99 | 1 |
| `D3Rw4bbjC2ZCpwP8LsDrcyCKvj1LhEvdMabhyCaGtShz` | 0.2245 | 85 | 0 |
| `Fq2EjFNGQfThoaxhVu2Q1mQA39HuaJ3coubMkZ21iR9A` | 0.2263 | 82 | 0 |
| `D1STQYDEnqEDAFAQuEHgPMkinuJf4RGdU1xV2VDNUqYm` | 0.2251 | 81 | 3 |
| `3NJP1dtbESMXH6jM294ppTUbQqqTTM79DwJcurYYFQMq` | 0.2239 | 81 | 5 |

**Core 8** (700 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `6L7JuHvdVrgDcVV43DdjHAEdQaHwb4H3ittNL31WupyQ` | 0.1814 | 247 | 0 |
| `8gVeK7SE7JRnzo9G5Ppszj9YvHMAjcA5fGPXGRS7tb36` | 0.183 | 235 | 0 |
| `EaimNCHkQhdAdsroKckxRGbiiKYgxDkb3iUawqGUwuzj` | 0.1839 | 229 | 0 |
| `8oXxAHso8rs9fWWNazyzcsK4qWi3qjD9o3aNKVLQ9WZP` | 0.1845 | 225 | 0 |
| `41g6ZszUMGqw5dDokJLDtGiyzpCoXYMR4BUscxaQeAtK` | 0.1851 | 221 | 0 |
| `6SBFf14gxN1KYEBw2YSvjwEVm6GEYcJ2fpoZ9Ursh8bS` | 0.1852 | 220 | 0 |
| `9Ltm7xhShrSN1JwTPyVXJaDJJJDGRX7dt7u4tA6pnNW9` | 0.1852 | 220 | 0 |
| `92aios2R2XXhPkeBqEmwDB8EQ8sZFLBPBpt1X3N1xniD` | 0.1856 | 218 | 0 |
| `GhAeuY7HSgm8tSApDs5VuZCv7TW3Kk6agu2aRQsguMsq` | 0.1865 | 212 | 0 |
| `J1fnW4PrXjkLLdPSEfyBSp3zYRoi5mUQBYAAAwQVKTRn` | 0.1867 | 211 | 0 |

**Core 9** (521 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `7LBcSQPBBY3eaBwYdTfwjG7tHRyNUEmnv3C9KkQoCh4R` | 0.1856 | 218 | 0 |
| `5naU2BVFTnsDhEZuWHn9TUoPxdNEFzwbDAmjHEAeiVqR` | 0.1859 | 216 | 0 |
| `G2YLoxGyFXmrd32MqUm1zEjNXJHMsCQzhPHZNq3oT7Ho` | 0.1859 | 216 | 0 |
| `HmP8tDAMjm4VtCNKH4A8rHWrQYi3so2YP5n3BbrEaiDg` | 0.186 | 215 | 0 |
| `6UcavwXe4WaAqvmeAkrPZxuZABvJYcKam8DvVifAxWht` | 0.1864 | 213 | 0 |
| `AxjJnVDphPLMW1BVoaZPaLnKuPJdTvEPzhZ1BvDxJ6Cb` | 0.1867 | 211 | 0 |
| `2Y9xE2pFV1QuQK3dELcXSugVk7g2REaYu3nenVBQqDbd` | 0.1869 | 210 | 0 |
| `AweAtA7G5njsU7kjy5C8dpVLAfVbjW7cnaq4dDu8oAJx` | 0.1869 | 210 | 0 |
| `BixRwzdTmdS6kQs2pqqThuyUz1iuzQi1wHHzEKJGvh9s` | 0.1869 | 210 | 0 |
| `2wpNJYSe32XYL5DmZ1SdBCt8umCq3FBaKMYX5pLTKBba` | 0.187 | 209 | 0 |

**Core 10** (519 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `3QG3aFvShbd6SxN3SdPowYQbokfReLGV6L141kMJQoLc` | 0.1619 | 481 | 0 |
| `8RvqEo9pqTmzhPbaEcnENY9WXJdRqHFWQVFqKA7QCCs5` | 0.1619 | 481 | 0 |
| `6R1HjuRzVWCV79DktB3J2pMh6tz1wv7KLuWLHUZZn88c` | 0.1642 | 441 | 0 |
| `FCQaymDTLtNQzjTuoDgWsSKPP99jCAnxZj9UpCcSkcZ8` | 0.1649 | 430 | 0 |
| `6gCgASZSfzRZ2fY2ex8fqUwjLrMV9Wcm3YpLhbwiUSpg` | 0.1658 | 416 | 0 |
| `BYSCyA2RybD9wZmR9nbWN1nGkYc4qgXy6NV1Li9fgfTX` | 0.166 | 413 | 0 |
| `Eh7L3kGmj7ZxJptSn3cWvjYZciuP4sHBkCVHMjxyjhYE` | 0.1661 | 411 | 0 |
| `H4gKYRmQ2Hci3czL8rsdU6mne9MULdTCaSJDsiawQ72L` | 0.1662 | 409 | 0 |
| `projjosVCPQH49d5em7VYS7fJZzaqKixqKtus7yk416` | 0.1628 | 401 | 63 |
| `5KoHRjxsvmtj1cVrskRsfuG3mU941idPz6f9sSc4RUAh` | 0.1687 | 374 | 0 |

**Core 11** (495 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `EANGWe2GCKQQStqwN3V2wdSwympdkS2f3TF7qE3tWW4S` | 0.1842 | 227 | 0 |
| `EXaeSbYwd4YUA7uaMZJPoYx7gCcNhJxBdGUBciiYSA1A` | 0.1843 | 226 | 0 |
| `BSK7ghMrWS7EEouTB297Cf3gBAg3pdnmQcTcL9VnLdkj` | 0.1859 | 216 | 0 |
| `4LvhQWtvoM8HkZS4yezCpMtfbGWrYyFvMXV7L32cTH8H` | 0.186 | 215 | 0 |
| `ArpcXoxWvzYEtiQENKJ624ibfdbdo88Ws5vTkG51FMXz` | 0.1862 | 214 | 0 |
| `HdJh4AzF71qbk9qEmLXiYzr45Bjd7faNcmZJDQs7Ut3g` | 0.1862 | 214 | 0 |
| `Sme4Ci1rkrvWeAxXwR3qL5AjEuNHvKeNixaSb5fe6oK` | 0.1862 | 214 | 0 |
| `9znj8ZUXG4Q4Rc6ev7J3Dch1wsfFmZcqn7Vnu5fpg57e` | 0.1864 | 213 | 0 |
| `82bQ5pzTXt71dFp5Z48SKhGteeWrNDn2aUjL3tdMAT84` | 0.1865 | 212 | 0 |
| `BUNavSiwt45CufP74JorcFDxKwbmoDXAjZj1yn8WPm2M` | 0.1865 | 212 | 0 |

**Core 12** (491 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `2nP3wmN9ynjQwbZczS8xx8YneBits11kcM2HV1Uic62y` | 0.1693 | 366 | 0 |
| `Ga6bd5MAntDzsNLNsq43Z7BVXkXrDUtafZCQgbxS5DV1` | 0.1697 | 362 | 0 |
| `ACMHBGLyEp7JEm4xDfphwdRNZ5xeYPrkkZvYcKmKPLin` | 0.1697 | 361 | 0 |
| `3tuZR2WYWMAsnFgWeeS2dVore1yvS751pJTXSS1gc9iy` | 0.1698 | 360 | 0 |
| `EqexHsM67BSxxQPrN2ARBgf5eMq3zexG7bwAU7mMxMRh` | 0.1698 | 360 | 0 |
| `H9n3oZ3LwTxM9Ys6itkmpcmQubA7NX1EixxJft3AwznK` | 0.1699 | 359 | 0 |
| `Epny8qrR43i48yJBJCpJqKgJ3c7PASFM8xmTVhQhJyTr` | 0.17 | 358 | 0 |
| `HNXRjdDCu27tAc65HJozQT5GqQnfNw2unnzkbCA7s3p2` | 0.1701 | 357 | 0 |
| `FhBnzyTnjHxupEoDzKaqZudorZijqT1pH3fLYzNdeFgh` | 0.1701 | 356 | 0 |
| `HeTeM6hm99xXY3eo1UfN9e6h84rHVTixQEuc6e33Zm1o` | 0.1703 | 354 | 0 |

**Core 13** (487 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `4Ka69oPznkuisaqToZf6TkyRw8HhVwXtPfpVnRD63tjm` | 0.1694 | 365 | 0 |
| `7x95wTvYJAomky7oAxw9Jrmjgr8vribT9ZphrQxhEoq5` | 0.1694 | 365 | 0 |
| `EgCzPCxADPFNjkkstUQUvX1QA8MxLg8PGmatsozt2tNy` | 0.1694 | 365 | 0 |
| `7P5vvojaUrVLE4iqSXfgcvXomjDXSboYW763n4qsqZNc` | 0.1696 | 363 | 0 |
| `2djzGHsE9WbDtuVPrcWdHnRyWtSGyBjHHLC7tWJNyeN2` | 0.1697 | 362 | 0 |
| `GzRFdVZkxsY1pZL9Me3AghmkSuCTPsKLsEaJuqvP5YkX` | 0.1697 | 362 | 0 |
| `DQ83k5q7ac35FC2DP9avuvXc5pbX4tjLJM4WfgRwNK2E` | 0.1698 | 360 | 0 |
| `3eDmLM3DTpJvrgMQtovRFfxsEnkiWsssH5sC7WVD5KGY` | 0.1699 | 359 | 0 |
| `5Q1vjhEra1izDRc6aQwwM5gZBYekN6fLiWtusSJ4S9pi` | 0.17 | 358 | 0 |
| `B5D3S2ZpF7ekiCExE7h6mb3hrsQqrVKc6uvHWaqxjLzc` | 0.1701 | 356 | 0 |

**Core 14** (485 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `6cHyfCf2G3kroK7Ys8qAUckH3GDYpmAgy3kVwyHV52ww` | 0.1652 | 424 | 0 |
| `6UuMWNCGEupX9aNGxAtiB4P37e2xnrt3L3qu9goWCmpy` | 0.1662 | 409 | 0 |
| `3ct4z3q2XHEGTb4Noe3Wh5iySA8e5UZawUXkWAnkfh5J` | 0.1683 | 373 | 6 |
| `FoZhwdxM8hwM1PGXW5Nie3a8YmWoj7aEqr34rpapgQP2` | 0.1735 | 317 | 0 |
| `9qtoxCHwfjwKy2uLus3vtehGE7Xiybpf8mkM5gykdeWh` | 0.1714 | 298 | 43 |
| `38HGfTmj2y3Q3PPWpsfrMVHxdwvJJQvDP1HuT5DyjHQV` | 0.1795 | 261 | 1 |
| `6TNAxJbdkbALmtZuMv6i9MRNkRz51t1GDGQ1RHLPfN45` | 0.1839 | 229 | 0 |
| `DZJB1dDq55P4U7EHf3Pjhgi5Sa54t7SUR7vWnrRMh9mD` | 0.1846 | 223 | 1 |
| `4vWg8DzorbrNWcdRCMF8TfMmvwbiqRS5ZsQNpprPNAux` | 0.1859 | 216 | 0 |
| `Fyuywhynm5yhda4iwQKCiFs3EQWsN4AnfMKC9pXc7bJf` | 0.186 | 203 | 12 |

**Core 15** (477 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `8Ec6UP6ofVoxB33A6MmaSAsnnk5QVgbTWVKgkSif51HH` | 0.1845 | 225 | 0 |
| `A53m3QjfUnMY2TcA9c4FtFuPm7KcfmKuUn9EmqFy8Dkx` | 0.1845 | 225 | 0 |
| `2fqBk9uWaHJHjK9SXQ9hTCRVQC3m5EVfeXy1Vk42Miek` | 0.1848 | 223 | 0 |
| `9pkHYgCDh131hQAfjsk9DyzqpKoVo4rfoXGzg2V2bSgt` | 0.1859 | 216 | 0 |
| `2iegPk67QnUmnHEexHSukyH1zJ9k89DwH4AdMhTUZ8M5` | 0.1862 | 214 | 0 |
| `7T98VjnmCoEUpsG5F9meRMspuZMUzWu7tnG7hwhrFQLH` | 0.1862 | 214 | 0 |
| `4pRvHRFt2GubqxA8Fx5yfhPNrnXMZSMWcECjzvJX1koM` | 0.1864 | 213 | 0 |
| `48cPVZbmouZqYD9biEy6Q8UwWtnxuK6Zjxe8iWiP7xMn` | 0.1862 | 213 | 1 |
| `2s576z2d4Sa5H838CB8Ct4jj8AmpnE5dZNGapmSfkTw5` | 0.1869 | 210 | 0 |
| `C6a2DvKQbX4MGo4PAEuYvQSVyxrUMjuz5Mt8k8cJKJYP` | 0.1869 | 210 | 0 |

**Core 16** (466 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `HcpsFY1tDhuzEGGwuqyYy6PSi6hHEjGbFKMz4oA5BicY` | 0.2309 | 72 | 3 |
| `4Sb2EACG2E1kozPxdawTbnCFQBhzUP22Wb6oZbD3DNs8` | 0.2316 | 70 | 4 |
| `3v9G67q361eJtMLD8vwFRB2nGQv1pZYLGN1bXc3NXuJL` | 0.2149 | 72 | 32 |
| `HQsdj5wncMr5n3Dps9C1DM5bHW97DiLpxzb5tZADGr21` | 0.2659 | 42 | 0 |
| `2rEhh2ypZoDcndHmByTCMu8CSL5Zhw4kV78jdHzXDX1s` | 0.2675 | 41 | 0 |
| `H3yvL6GUYXrVFt7R2xQVfVMKEnTeaivno4daoLpfPUhz` | 0.2531 | 43 | 8 |
| `EAkqxqrie7B9DRMbSWBGecAX8QWEPqmvP9W4iSPPVhpu` | 0.2693 | 40 | 0 |
| `FVUMWrwWhJmww6PuAxAdVQzYjQ8CgRJhEdQAW4DPC2ZC` | 0.2583 | 41 | 6 |
| `8TBBk1ijGEqFxArmtYNCvi5rdkdpS2cr4VfxSnNK29Bb` | 0.2519 | 42 | 10 |
| `9zC19j8wcQmctEuD5KAmf54p8wrTv6sJthMbj5xwCSoU` | 0.2711 | 39 | 0 |

**Core 17** (417 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `LTSq9cZhQFbJjESAc8nfboqvG5ZHmvX7N4JwAMS4WHx` | 0.2104 | 114 | 1 |
| `DdwfjfVurXwujbADY6r11s63hAdiD3P1MN3MSZCSB9io` | 0.2119 | 111 | 0 |
| `AeVZ5EXGv7cx1n6nV5b41wwUsKEsHU8c3g8n2o7qYFmb` | 0.2302 | 76 | 0 |
| `FPNm783g83taLnRmTubG7PJBhSQSNexBs52s9FFsc9A3` | 0.2302 | 76 | 0 |
| `FHD7oUJmKaPN3V6knPPVZSoWa6ftbi3tCZfWWZyPZ9VH` | 0.2323 | 73 | 0 |
| `4Rb6ZrSD1Vdq2XrVNWSFZ3BDdsJZ9cwHyHpjSuzVZwvM` | 0.2338 | 71 | 0 |
| `6SPF9kvmFbmkxTX9ABn2tjxqeLWQzoAa78ic7yqNcQqp` | 0.2338 | 71 | 0 |
| `BSLtwLnGFHZcnw7PNtJZGfhTcEG4cFUVnpo9e8us1mPw` | 0.2338 | 71 | 0 |
| `EzqzT8AGN8S5T6GNFh5WKYYEwq7yb7tEtFT4J7wU8juW` | 0.2338 | 71 | 0 |
| `H3RXtzGEt2FEVEa2w9HiPXaYTHq7iLuzBRLp67Yj5Q8i` | 0.2338 | 71 | 0 |

**Core 18** (417 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `Agyk2onQtJUneBTtQqGKUWaSwwXewhVehAY9GDeDLHf5` | 0.1934 | 175 | 0 |
| `DD2KqQCWU9Rdbyprg4QTJcvUufkDGrxtFfNrdjhbZo19` | 0.1943 | 171 | 0 |
| `7BZ2DGTrRBuFiapWpE9vBJECp3grGNvyjnSA12Xey71h` | 0.1945 | 170 | 0 |
| `HpyPCtGzVymfy5kpvssyB7RiKHuXbY3yovn4DR2dCxXi` | 0.1945 | 170 | 0 |
| `AZQfLuxPygomfTVNst73rUaD4X6Sbd683Ryk5mGTytKp` | 0.1947 | 169 | 0 |
| `7cfWSujyUedXtzukeDh2sAe7oVVmtWbnhtHTudn3vo3w` | 0.1949 | 168 | 0 |
| `Fgkqn7KdZSTzYJFmzNjb9C63t5gTSj5hSma49xpX8nhq` | 0.1954 | 166 | 0 |
| `6EmvV9LFbZ1kEzAW4ZwQy4QsKW9P14SquHqVpbGRe7Pc` | 0.1961 | 163 | 0 |
| `DERxXcn3mDmoLWpQdUpXsDtTggPfQ8TZEX5dsCSPzZAr` | 0.1963 | 162 | 0 |
| `DEKKedN6t4nahifprgiJkSpqJ6kAmf7hWX3SDXYfmd4` | 0.1966 | 161 | 0 |

**Core 19** (410 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `D2nyZodbyuomUdz2txs4pFaK5bHyonkM39stWh3rsfa1` | 0.1896 | 194 | 0 |
| `TreR1qyB22oZ3f47vQDbzF9P2bkAhNgMPty4B9DH9pG` | 0.1912 | 186 | 0 |
| `2nZkKfvGJesQuTYeBu1MELyVRXpZSSv7ZGnnD7y2pwSP` | 0.1916 | 184 | 0 |
| `EJhofqPewL7whhwFJarNTfYzdZTRbxkGrHVRxyMdzsWh` | 0.1916 | 184 | 0 |
| `H32tkAdxc2SD1pepJjKaVxqpHGikYi1Npz4JcB96vfBp` | 0.1918 | 183 | 0 |
| `nMbiHj85jXWfk44XQmvSosVED4WaP2m1ZNeko7NkkWB` | 0.1918 | 183 | 0 |
| `4DJuA7TU93vDR8FePez7exTDpYTKEgQMkJ3Li6MBKwiX` | 0.192 | 182 | 0 |
| `GLNrM4sNZdGsYKKvKGkXxvpGEzqbh6WYopjgL9x8u5xi` | 0.1922 | 181 | 0 |
| `Ncm76iyh4m6B2uVxCsCpphTNhHtaS9nF4UduLEogvWK` | 0.1922 | 181 | 0 |
| `3v6zEUW1FGaz9g3xResPBes4X2gaRzEveMmrooGGvf5p` | 0.1924 | 180 | 0 |

**Core 20** (406 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `AvdQRq82hfuTLAmFMkkPy2XsTdoNzGmU7mq54vGjGDEZ` | 0.1988 | 150 | 2 |
| `8TPACXaKotSZ7WXktfmKDRhgoypyGXNzo1ctr2YBzxLc` | 0.1996 | 148 | 1 |
| `HXKZK3HuKPe5HxXQCKRUiHKpRU3s4JLBZyAwD5nvSoQ5` | 0.2061 | 114 | 13 |
| `6rjyg3wBQgvEViWNNFoFJNCSYv3583LmM4KXYBzCgMJE` | 0.2127 | 109 | 0 |
| `3bTqgbphfRbpb8MWLyf1pb7GfoZ8H1xH8feozeDvH7FD` | 0.1662 | 129 | 280 |
| `FumtZYfNiyaWYEUTkiBGE4AMTE66cH5nA2fTwDKcGQzQ` | 0.1961 | 98 | 65 |
| `6iuhuVyE7PMTLraNud7FH64byeNgdxJm1NfJNVPd1dyS` | 0.1837 | 93 | 137 |
| `vS6NJBVYMQspDR5cfPuT3Zbf4rKnuqXMTHa6ngDBvCp` | 0.2433 | 60 | 0 |
| `5kGadrQbtuyi5KHDM69oVuFsUwsw98xopsRsRF3QnuFR` | 0.1839 | 73 | 156 |
| `GhnFzZ53yiDbnS1UQ2vyjuJqVh32MBxrUfCCRx3aeK21` | 0.2519 | 52 | 0 |

**Core 21** (357 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `EnRTHjyns8TkEK7MMQ4t9WpaSNN763sGkgh7ehNj9L3F` | 0.1845 | 225 | 0 |
| `4o2BpzqB7Y1gpQ44snfVKcz92fLVBsecarxxjBxGWDSY` | 0.1846 | 224 | 0 |
| `3HH37fcrpXsvmcpGiaXhEBuBD9coimA1R9DGrRnosSoB` | 0.1851 | 221 | 0 |
| `FWxmqjD5d3du3BWNFzpgdYiMTjQvPJUQBzVJCFcssXu4` | 0.1852 | 220 | 0 |
| `27nMj8F5Xv2g7sMjYo5Cm6rrXd332A2ZB178n26dbpxH` | 0.1857 | 217 | 0 |
| `5y17d9WiwrRaA3DgHVFrVNyDNzym8wJb7gymhvsMMq9c` | 0.1857 | 217 | 0 |
| `84LNWQ11weSB7K1pdJGvpP8ucTRrN8zG6sXPMDrSVSZs` | 0.1857 | 217 | 0 |
| `E64JNH91ztjFUHf2L6RaTRMyveviEQ3jkqs2pxdNoUhZ` | 0.1857 | 217 | 0 |
| `BhpENdQH4KbXTV4JbwCh2s7ugi1mMUgFRDZhg4C2ttwU` | 0.186 | 215 | 0 |
| `DbSSdEw6Zz1qmcpmtVMeWqEhhAJ2h3K2jmfy8MKXdh9m` | 0.186 | 215 | 0 |

**Core 22** (319 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `g5HcBNwSo2GyeKwdsgLzCrmqeB3KeihLd87nS79kDaG` | 0.2217 | 38 | 52 |
| `7y5aRdzh5ZBYDhM4qKBwXzUUjKBSBperbrgWiE7AoAHG` | 0.2659 | 29 | 13 |
| `14HDbSrjCJKgwCXDBXv8PGRGFaLrAqDBq2mCwSA46q5x` | 0.3069 | 25 | 0 |
| `5K3N1vqmdgPNfk79SXJdmdhbR2q5KvcunZiWd6D7iTUT` | 0.3069 | 24 | 1 |
| `F7LqQscxh7NK8S3AJaEZ7vryxvQbqKksQAZKtVgJYwmE` | 0.3069 | 23 | 2 |
| `2T5NgDDidkvhJQg8AHDi74uCFwgp25pYFMRZXBaCUNBH` | 0.182 | 37 | 205 |
| `BVaxtJ1xG7d7cA6n81NwxeMYA8DyQoRr3PBcxCpkbKE3` | 0.3189 | 21 | 1 |
| `Cf4YaJKZg3R3GKZPomy5AMGvCMHwewxoDddtJmmNdoWN` | 0.3338 | 19 | 0 |
| `HkUarWAnv3w2FMUNdQhn6FCMm45mwk9bd5pMYEXCQZqj` | 0.3235 | 19 | 2 |
| `14k7D9HA5zff4EmQD6QTPBqM25CRiEA7ZqTjM3fhypgz` | 0.3396 | 18 | 0 |

**Core 23** (297 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `7oDFfJ8FegJC5ksRqNeZ6ChJmpgGntNMRvhjn9CkQ2A` | 0.1743 | 280 | 29 |
| `FAdmLvhCBgAvjK5gw2Qn9m7UUZqBehhydVeBLULJGvjY` | 0.1837 | 230 | 0 |
| `5wi3iu37tJv72n8Z8Xz8bnz9wvkSS16mM4SThKAh4wkn` | 0.2001 | 83 | 64 |
| `1UVuP6PvcQH8RnBHby7MHvJVYJjvr3zycfEQRY1hGuW` | 0.2096 | 77 | 40 |
| `kass1i6gAww4sXUAZ6tMJY91Xdbb2p23FbZamf4tfWz` | 0.1949 | 70 | 98 |
| `GytNwVzZ9VD7AM2QP7ySerGa8bFbQUMX2X3RkQ6m8SHE` | 0.2362 | 46 | 22 |
| `84gSswWwMQyMDRdZe9Ki49Rhftk4MZb4nwgfUSx1Lqrm` | 0.2813 | 32 | 2 |
| `3XvgqqdnW1NNLZE3Kha1oom7fpQbidNhPsNqW8jTafVP` | 0.294 | 29 | 0 |
| `CL1SdNjpBh1E2Mt4MbpRdL2Zk3qLDQYNUFyAQJQnYQUj` | 0.3001 | 27 | 0 |
| `Hdih8s7YevwnSQ2goirV4M6ig6QPb1kR8qy1pGhPyWMN` | 0.3001 | 27 | 0 |

**Core 24** (291 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `Gcxdh4Qm9ahhyY4kWxbximDGkbjX3PEq4fr1E7KeQ9Wo` | 0.2092 | 118 | 0 |
| `3Jca3aFxdw4XLwHc7w76jDZ3C5o4mEXKHCnNgCB24Yky` | 0.2104 | 115 | 0 |
| `4suL6sgqS44k67STxtp9qFzwp4FC5Uaucvc4U95Rzvho` | 0.2108 | 114 | 0 |
| `3pbGMwTGy72dQQ6wd9zHTYKthWPcfa22N2cHm96WwTKA` | 0.2111 | 113 | 0 |
| `77e7e4hzJxxkHdQjBHxoJCZ2bYqiDjsTQ8X3kHjnN9kN` | 0.2111 | 113 | 0 |
| `4sMz3xxNXd5CH12jZqe4xyBFWTX83QRa391MuSnLFf8C` | 0.2123 | 110 | 0 |
| `BUR32J9d5i7FnyAHqqQW3oURERGP5D1q1DRxqKTN6x9f` | 0.2127 | 109 | 0 |
| `FH3PFYLWQFTqKnq3R2357cRghpywXL6CNJAYxh4nen1b` | 0.2127 | 109 | 0 |
| `C1gqtSpzgqRVZpncM8VBbxc68uZEpDaHnt3Dk7mr8bLy` | 0.2132 | 108 | 0 |
| `6htCwqMHQ7xPPXeAdCs9npb456DZtGfLxptoeU8SEcjV` | 0.2136 | 107 | 0 |

**Core 25** (266 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `GurWHaasjUmJDcu3qheVoDi5UegTQgrjupQtxRdnEqTo` | 0.1949 | 167 | 1 |
| `75vrjBnddzCXPcYvYMV19r8G3vUjuEkL3ddHqXeMkP64` | 0.2092 | 118 | 0 |
| `EhXuHNdBDtzBTQU78DeqWaPa5Bt3i2rME7NnA6bZLNAE` | 0.21 | 116 | 0 |
| `7zrRnXJmZ4pojTWmvKDCUj6VXYDBWR7ctuMco5ZgqhKQ` | 0.2104 | 115 | 0 |
| `EewEeFTrWqVizn5krEmz5WEtL9YQGoXvponoJEeK3aR9` | 0.2111 | 113 | 0 |
| `2JUPPSjZRhAKfqCTi28rFZTPgfvZcPLEjrbp9Ee3JfKD` | 0.2119 | 111 | 0 |
| `5PH88gBRcHSW2DYjHU13d2LCvMHHf37c7vLBshZvXdt8` | 0.2119 | 111 | 0 |
| `9sGqdXGWW4naHHKXBCgoSpchWqxeZkKpU8JLSx26exam` | 0.2123 | 110 | 0 |
| `3uZUQ7HuuasGym753sk93hjdhwjDr4hp1pDTAsbZ2ZRF` | 0.2127 | 109 | 0 |
| `6HLmZWpgeHhWJNBtYsnFyi2cTgb1EgNqUbhfXWfnuy5S` | 0.2127 | 109 | 0 |

**Core 26** (263 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `4KKbhhS2TYq7brkxiVMPjj1Y1g2kD5Szm2AHQgEoMkBM` | 0.214 | 106 | 0 |
| `5fy8n3eFVcrv4KPzUmgiVoSR1LAqmLw84i4m3KS8BXnT` | 0.2162 | 101 | 0 |
| `GYkE5vYfFjLRzkkpFV2B2CYTKZPT4RLgg94ixBt5yoTh` | 0.2176 | 98 | 0 |
| `4UotucXQLEfdQKhhiGFijRy1Ut6ag1KA3uYsJ6tYEj8p` | 0.2181 | 97 | 0 |
| `BnU1eS7ZU6uExyfwtGJUwt8W5R5BFXz8fPZHvyt3aT9g` | 0.2181 | 97 | 0 |
| `4cByaKAXBy4SiBBfPw8ZbcZ9UoLQyyLCyAtJdSN4Gb8m` | 0.2186 | 96 | 0 |
| `B3NaR1hscaAWbheCQ3oPHWqRheoNC9wGFyV7WGzg4xfv` | 0.2186 | 96 | 0 |
| `283B8dofqE2pPfYVDGvGp6SDZz6KMNF5EcYxMUHNKPZB` | 0.2191 | 95 | 0 |
| `5dYtHKgdrzSVVsMm3X4zKZp1MV2wvPtUwBiJBuHTDsgz` | 0.2191 | 95 | 0 |
| `3kFmT8KjqFJN5zNJnHjA284fWaagHHDk5B82bf9a14w5` | 0.2196 | 94 | 0 |

**Core 27** (257 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `8QeJDBmJ4Jc9sD5PN7pNLqh8VY1BwbDDLEj3qiDV4oZZ` | 0.2108 | 113 | 1 |
| `CWYyFj7gmuPq2wMQBX1P1PKyRsmDhdmyAUu2kTAcgb3N` | 0.2136 | 107 | 0 |
| `7yVd4yLVyrbUuepsVyZBbuqo24KeeTHBfEPcPb89bwJo` | 0.2149 | 104 | 0 |
| `8sAa9Amfg89tjeiq6LVE61gkyz4uy25G4GgjHuwYJT1q` | 0.2158 | 102 | 0 |
| `FMHDeXWEzyQ54pT1ZU5Bowq9eMNRnukmN7t7xVv5DXvW` | 0.2167 | 100 | 0 |
| `F57ttmBTzKprYqY9meR6J19842YbuW8hZpVu2B44CYEr` | 0.2181 | 97 | 0 |
| `FGT4SJEsZdf5HkatNPw4NmvLZQuziMUMusipfnpRzxHf` | 0.2181 | 97 | 0 |
| `E6jhP1mxmBuTwoJy8rWJtpbeaZX1R4yw3BQd6oo1dPA9` | 0.2186 | 96 | 0 |
| `FLhNLP1v8uZ7o8opRwfTXb623vfcawk9t6KMhV6Jba4b` | 0.2186 | 96 | 0 |
| `GRpuYQnRjzNpMJGKRVVH26u9yFVCWSHdg8CWHXc4uhJb` | 0.2186 | 96 | 0 |

**Core 28** (231 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `CNmwCRedUjtMjUBV1vNVvsRhG2FZ8NLCK9rUYKeFVR4S` | 0.2162 | 101 | 0 |
| `A3FXcCC1opMuiSrp4menLzPWHhAybdjFZM3fcQeEVUGZ` | 0.2162 | 100 | 1 |
| `6iTPygAvZmLyBWzKggZZ7j56PwkAH9gjBnkaamjqqeTD` | 0.2186 | 96 | 0 |
| `FnXTA2hZWSa7SorR8cAiEr43fj5WKWWvbdGaZmLAu7v2` | 0.2186 | 96 | 0 |
| `4sZWPJHVaPsaLkK6EbhVtdACq6kxcUoFVRFbnVUqAfJp` | 0.2181 | 96 | 1 |
| `A2wmpReYhibgVonPDgCjgAQERb65pwqe4ieBXcMD63qU` | 0.2191 | 95 | 0 |
| `9mv3cVEruKo5om3MFdHCwyNGWfiwzSRgsMpYUaFLM5tY` | 0.2186 | 95 | 1 |
| `7teAFueVWzzccjt6ZbHQf9o6EFez8DQh7DVsyjNtnDTw` | 0.2201 | 93 | 0 |
| `AUHPtEWYMVdGtVnVpwStcv5ZPcU8MBNTeibAAM53k9Hk` | 0.2201 | 93 | 0 |
| `BSg7UCqhg8FTKXZD2ePvqkLkc6jU3BUMWScdT4zHGBP7` | 0.2201 | 93 | 0 |

**Core 29** (226 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `4QFQX8GPSsxtsiJXLApQPv2KAA9kBmFpBF3HqRR5Ae4s` | 0.2018 | 141 | 0 |
| `4ux6wB89YePdrnrhzewuWUHjdzrZVfbi31J5m5qu6EgU` | 0.2051 | 128 | 2 |
| `GTpMijVVXUjr1tWJh6ofbC3LtvetaDWscxRvCWbYADbn` | 0.2071 | 124 | 0 |
| `43Ynwqa1qpRfTfaRtmxqXNNLgvZTZiCcJ9iB3R61Ja6s` | 0.2096 | 117 | 0 |
| `4VQwWYRJvq9wCwV5q24JEoXamjhP5JAT14LcRVSCFavt` | 0.21 | 116 | 0 |
| `2MRGahkP7pG8P6fkxANG7RnxMSVuwyLhpcyVKgeY17qM` | 0.2115 | 112 | 0 |
| `2LxUFFZYsFcVVg8d9Pnm23fUdYFZixuYT9Tx3BRnkFYw` | 0.2119 | 111 | 0 |
| `4TBCWtxv1Wi8M37F6Ab1RqYGFoaZXKGEd2JhWfhZNePg` | 0.2119 | 111 | 0 |
| `69TmwZBswiW1Hg6sp4FH9nACxKGkd5EhKKKZQinWtsba` | 0.2119 | 111 | 0 |
| `47GiKu5tWVgTmYopt6H2uEFWFXsPiMr58dmeqgw62R1B` | 0.2123 | 110 | 0 |

**Core 30** (225 tokens)

| wallet | weight | tokens inside | tokens outside |
|---|---|---|---|
| `DZfXDBeZuCHrfB3EKZQXVHjibjfjB6AKtdR6fF6tEXiw` | 0.2362 | 68 | 0 |
| `7gvvDfnvQYrVd1d4mSKLFzfLzjq5WrYpiez9FrzEjzJu` | 0.2378 | 66 | 0 |
| `7DqV96jx5gKq71RoR8kehYwicX9SYHtJuZczHLQRc7Ch` | 0.2396 | 64 | 0 |
| `DE3Q8bjGSK379MSddx1aNf6wjqmr93joZhq8wrZtBx6i` | 0.2396 | 64 | 0 |
| `CP962C5QDseQUQHM73hYXDjC4fr7fjQRGC66yAmbeNx7` | 0.2414 | 62 | 0 |
| `CqVJ6JL8oSQarm1ysxihixSzTAX4dw8UmdCjdvJPzoPf` | 0.2414 | 62 | 0 |
| `CPmkfNE3SeMnMg5RDeCtFf6u4NpUtkFi2ptsZgQG4Zvq` | 0.2423 | 61 | 0 |
| `7Pa6JcvsjTZ8SwWL256xKZo2CbLLNu75BQeTQ48A8LmT` | 0.2433 | 60 | 0 |
| `HPqTe4U98YcebD4yhRte78ZKo7kt7CXHWz5idmVQjeir` | 0.2433 | 60 | 0 |
| `6Gx5HppRUTf4S8derch8PProuRchcnRgyNBZ1XkTpUVM` | 0.2442 | 59 | 0 |

## Step 5: layout and pictures

Layout: igraph 1.0.0 layout_drl, weights=strength, random.seed(0), on the 43,677 tokens with at least one link. The layout used 822,297 of the 3,806,588 links: each link kept if it is among the 15 strongest of either endpoint. Unlinked tokens: **6,323**, placed in a separate band under the layout, ordered by creation time.

- data/derived/tokens.parquet: token_address, name, x, y, linked, stable_core_id (null = none), stable_group_size, best_run_community_id (1 = largest), best_run_community_size, hub_group (null = none), creation_time (UTC), dex, vol24_usd, reserve_usd. 50,000 rows.
- research/map_by_core.png and research/map_by_crowd.png: 4000 px wide, dark background. Colours: the 8 largest cores (or hub groups) each get one colour in fixed order, all other cores share one neutral colour, tokens in no core (or with no hub) are grey; on the core map the 30 largest cores carry their number.

## Problems

Assumptions:

1. Wallet set per token = top traders U top holders; a wallet that is both counts once per token.
2. Label drop = the same regex as the first test, on every label value (traders: name, label, type; holders: label). Only `LP` and `Pool Authority` matched. Wallets matching a saved pool address were not dropped (there were none).
3. Hub = kept wallet on more than 500 tokens (1% of 50,000); the smallest hub is on 503 tokens.
4. Link weights use k = tokens the wallet is on among all 50,000 (traders or holders).
5. Hub-included link count is a sampling estimate, not an exact count.
6. Best Louvain run = highest modularity at full precision (at 4 decimals seeds 0, 1, 3, 6, 8, 9 tie at 0.9442).
7. 'Stable core' = connected component of stably-together pairs with 5+ tokens; tokens in smaller groups have no core id. The share question is answered for cores of 5+ and, separately, for groups of 2+.
8. Hub-hub weights are raw shared-token counts (not normalised).
9. Core wallet ranking uses kept non-hub wallets only (the wallets that form links); hubs are excluded there.
10. Token names: tokens/multi for 49,918 tokens; the 82 reused first-test tokens missing from the new listing use the first-test sample's name. Duplicate names compare names lower-cased with non-alphanumerics removed.
11. 24h volume and reserve come from each token's saved pool record (the earliest listed pool), fetched 2026-12-02.
12. Developer addresses cover only the tokens with token info in each core (column 'info'), not the whole core.
13. The maps colour 8 cores / hub groups individually; cores 9+ share one colour (more distinct colours are not separable by eye).

Things that looked wrong or unusual (counts only):

- Core 1 holds 20,280 tokens (40.56% of all tokens); the next largest holds 1,690. Links with both ends in core 1: 976,419 of 3,806,588 (25.65%). Links between different cores or a core and a non-core token: 107,384.
- With hubs included the link count is about 34 times the non-hub count (127,988,850 vs 3,806,588).
- Cores where none of the tokens with token info has a developer address: core 8 (0 of 60), core 10 (0 of 76).
- 1 token has no wallet at all; 3,198 tokens have an empty top_holders list (reported in research/mappull.md).
- Louvain modularity range across the 10 runs: 0.94409 to 0.94422 (difference 0.00013); largest community per run: 20,135 to 20,467 tokens.
- Hub-group sizes across the 10 hub-hub Louvain runs: 98/64/18 in 7 runs; 99/63/18 in 3 runs; 2,034 tokens are tied between hub groups.
- Traders and holders were fetched between 2026-12-02 01:02 and 2026-12-03 19:13 UTC; tokens fetched later reflect a later moment.
- The best-run choice first used 4-decimal modularity (seed 0); corrected to full precision (seed 8) and step 2 re-run. Stable cores do not depend on the best run.
- The two PNGs were redrawn once from tokens.parquet (analysis/s5_render.py) to fix a legend that ran off the image and a grey too dark to see; the layout was not recomputed.

Runtime and peak memory per step (peak = peak working set of the step's main process; the 6 parser worker processes of step 1 are not included):

| step | seconds | peak memory MB | finished |
|---|---|---|---|
| s1_wallets | 126.6 | 903.2 | 2026-12-03 19:57:08 UTC |
| s2_links | 80.7 | 909.3 | 2026-12-03 20:00:42 UTC |
| s3_crowds | 0.5 | 384.4 | 2026-12-03 20:00:49 UTC |
| s4_profile | 371.2 | 520.0 | 2026-12-03 20:07:07 UTC |
| s5_layout | 252.9 | 542.7 | 2026-12-03 20:05:13 UTC |

Step 2 detail (seconds): {'links': 4.1, 'hub_sampling': 1.3, 'louvain_10_runs': 72.4, 'stable_cores': 2.7}. Step 4 token-info calls took 355.4 s. Step 5 detail (seconds): {'layout': 249.5, 'render_two_pngs': 0.9, 'total': 252.9}. Steps 4 and 5 ran at the same time.
