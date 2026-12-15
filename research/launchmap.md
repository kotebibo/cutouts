# Launch findings per core and families

Scripts: analysis/n1_fetch.py and n22_launch_rest.py (chain reads), launch_parse.py (first-minute rules, as research/mapproof.md task 1), n2_launch_cores.py, n3_families.py, n4_report.py. Outputs: data/derived/launch_cores.parquet, launch_buyers.parquet, launch_hist.json, families.parquet, family_pairs.parquet, n2.json, n3.json.

Solana RPC ledgers of the launch reads: 99,394 calls in all; data/derived/rpc_calls.json (night task 1) 73,129 calls, HTTP 429 responses 47; data/derived/rpc_calls_rest.json (analysis/n22_launch_rest.py) 26,265 calls, HTTP 429 responses 6.

## Launch findings

Cores with tokens read from the chain: 116. Tokens read: 2,356. Candidates skipped for more than 2,000 transactions: 4,394.

Badge rule: "launch pattern confirmed" when at least 25% of a core's first-minute buyers appear on 2 or more of its read tokens and the median first-minute buy is under $1. Confirmed: 43; not confirmed: 73; not checked: 20.

Confirmed cores: 3, 5, 9, 15, 16, 17, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 36, 38, 39, 41, 44, 45, 46, 48, 52, 53, 55, 59, 60, 62, 64, 66, 68, 78, 81, 88, 91, 104, 115, 134. Their first-minute buys pooled: 131,139, median $0.048.

| core | tokens | read from chain | skipped (over 2,000 txs) | first-minute buys | median first-minute buyers | median first-minute buy | share of buys under $1 | sub-cent buys | first-minute buyers | seen on 2+ read tokens | share | linking wallets | pool wallets | pool wallets seen at launch | launches the pool was seen on | badge |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 21,770 | 120 | 293 | 2,517 | 8.0 | $30.60 | 10.9% | 2.0% | 1,789 | 156 | 8.7% | 131,082 |  |  |  | not confirmed |
| 3 | 1,689 | 30 | 0 | 4,256 | 118.5 | $0.055 | 94.7% | 5.6% | 1,452 | 1,077 | 74.2% | 2,043 | 2,043 | 1,333 | 30 | confirmed |
| 4 | 1,646 | 30 | 15 | 597 | 8.0 | $3.48 | 28.1% | 1.7% | 233 | 25 | 10.7% | 3,736 |  |  |  | not confirmed |
| 5 | 1,505 | 30 | 2 | 4,834 | 128.0 | $0.081 | 94.7% | 4.9% | 1,334 | 852 | 63.9% | 1,956 | 1,956 | 1,211 | 30 | confirmed |
| 6 | 1,095 | 30 | 31 | 2,499 | 59.0 | $0.044 | 70.4% | 10.1% | 1,394 | 226 | 16.2% | 6,668 |  |  |  | not confirmed |
| 7 | 723 | 30 | 20 | 804 | 13.5 | $7.89 | 21.8% | 0.2% | 617 | 50 | 8.1% | 4,486 |  |  |  | not confirmed |
| 8 | 700 | 30 | 0 | 1,488 | 53.0 | $173.60 | 14.4% | 8.8% | 577 | 322 | 55.8% | 757 |  |  |  | not confirmed |
| 9 | 521 | 30 | 61 | 4,984 | 158.0 | $0.049 | 56.1% | 2.3% | 1,871 | 891 | 47.6% | 836 | 836 | 618 | 30 | confirmed |
| 10 | 505 | 30 | 17 | 662 | 7.5 | $1.00 | 50.6% | 6.8% | 205 | 34 | 16.6% | 1,383 |  |  |  | not confirmed |
| 11 | 495 | 30 | 37 | 4,655 | 147.5 | $5.00 | 47.5% | 2.5% | 1,531 | 648 | 42.3% | 918 |  |  |  | not confirmed |
| 12 | 493 | 30 | 51 | 0 | 0.0 | n/a | nan% | nan% | 0 | 0 | nan% | 333 |  |  |  | not confirmed |
| 13 | 489 | 30 | 52 | 3,331 | 100.5 | $8.68 | 13.8% | 1.8% | 410 | 235 | 57.3% | 271 |  |  |  | not confirmed |
| 14 | 487 | 30 | 72 | 3,010 | 84.0 | $7.86 | 16.2% | 1.8% | 431 | 230 | 53.4% | 246 |  |  |  | not confirmed |
| 15 | 476 | 30 | 47 | 5,250 | 153.0 | $0.049 | 56.4% | 2.3% | 1,787 | 896 | 50.1% | 850 | 850 | 566 | 30 | confirmed |
| 16 | 417 | 30 | 75 | 3,981 | 107.0 | $0.0055 | 65.4% | 55.6% | 1,710 | 812 | 47.5% | 1,955 | 1,955 | 1,397 | 30 | confirmed |
| 17 | 409 | 30 | 73 | 4,979 | 133.0 | $0.0051 | 61.6% | 51.1% | 1,779 | 932 | 52.4% | 1,772 | 1,772 | 1,350 | 30 | confirmed |
| 18 | 375 | 30 | 118 | 1,651 | 37.0 | $0.0046 | 75.2% | 56.7% | 1,194 | 172 | 14.4% | 1,781 |  |  |  | not confirmed |
| 19 | 371 | 30 | 162 | 3,485 | 56.0 | $21.14 | 8.3% | 2.1% | 1,756 | 378 | 21.5% | 3,276 |  |  |  | not confirmed |
| 20 | 363 | 30 | 6 | 1,477 | 29.5 | $1.72 | 41.0% | 6.1% | 893 | 148 | 16.6% | 978 |  |  |  | not confirmed |
| 21 | 356 | 30 | 37 | 3,810 | 85.5 | $2.52 | 29.1% | 1.4% | 378 | 169 | 44.7% | 152 |  |  |  | not confirmed |
| 22 | 297 | 30 | 88 | 2,505 | 71.5 | $0.45 | 97.5% | 19.3% | 821 | 534 | 65.0% | 827 | 827 | 705 | 29 | confirmed |
| 23 | 291 | 30 | 87 | 2,918 | 81.0 | $0.027 | 62.8% | 28.8% | 1,431 | 498 | 34.8% | 756 | 756 | 506 | 23 | confirmed |
| 24 | 262 | 30 | 75 | 4,553 | 149.5 | $0.041 | 61.1% | 2.5% | 1,894 | 862 | 45.5% | 547 | 547 | 357 | 30 | confirmed |
| 25 | 257 | 30 | 99 | 4,617 | 133.0 | $0.0051 | 56.5% | 51.0% | 1,702 | 784 | 46.1% | 394 | 394 | 315 | 29 | confirmed |
| 26 | 242 | 30 | 67 | 5,390 | 169.5 | $0.11 | 71.6% | 3.5% | 2,009 | 1,206 | 60.0% | 1,064 | 1,064 | 868 | 29 | confirmed |
| 27 | 227 | 30 | 13 | 2,242 | 57.5 | $1.00 | 50.0% | 8.4% | 529 | 288 | 54.4% | 338 | 338 | 323 | 248 | confirmed |
| 28 | 226 | 30 | 88 | 2,615 | 68.5 | $0.0048 | 61.5% | 52.7% | 1,278 | 376 | 29.4% | 783 | 783 | 455 | 27 | confirmed |
| 29 | 225 | 30 | 1 | 2,104 | 73.5 | $0.054 | 85.3% | 10.6% | 1,172 | 344 | 29.4% | 1,699 | 1,699 | 842 | 30 | confirmed |
| 30 | 225 | 30 | 75 | 5,254 | 145.0 | $0.0049 | 58.3% | 53.8% | 1,872 | 982 | 52.5% | 551 | 551 | 414 | 29 | confirmed |
| 31 | 222 | 30 | 58 | 3,278 | 96.5 | $0.028 | 64.5% | 5.6% | 1,723 | 577 | 33.5% | 731 | 731 | 469 | 27 | confirmed |
| 32 | 218 | 30 | 63 | 3,642 | 114.5 | $0.045 | 63.1% | 3.2% | 1,576 | 641 | 40.7% | 921 | 921 | 637 | 29 | confirmed |
| 33 | 215 | 30 | 74 | 4,324 | 127.0 | $0.029 | 59.7% | 6.2% | 1,732 | 732 | 42.3% | 485 | 485 | 358 | 29 | confirmed |
| 34 | 204 | 30 | 64 | 4,168 | 107.0 | $0.030 | 57.6% | 5.3% | 1,724 | 677 | 39.3% | 785 | 785 | 561 | 28 | confirmed |
| 35 | 190 | 30 | 34 | 2,541 | 58.0 | $7.35 | 24.6% | 3.5% | 407 | 260 | 63.9% | 302 |  |  |  | not confirmed |
| 36 | 186 | 30 | 95 | 2,591 | 67.0 | $0.095 | 62.4% | 5.6% | 1,225 | 357 | 29.1% | 988 | 988 | 588 | 30 | confirmed |
| 37 | 184 | 30 | 44 | 172 | 2.0 | $15.43 | 22.7% | 13.4% | 115 | 16 | 13.9% | 770 |  |  |  | not confirmed |
| 38 | 176 | 30 | 118 | 4,467 | 110.5 | $0.47 | 51.8% | 3.2% | 1,605 | 625 | 38.9% | 604 | 604 | 375 | 29 | confirmed |
| 39 | 169 | 30 | 34 | 3,937 | 113.5 | $0.77 | 60.8% | 3.0% | 480 | 268 | 55.8% | 218 | 218 | 208 | 34 | confirmed |
| 40 | 156 | 30 | 5 | 3,422 | 106.5 | $6.81 | 23.8% | 1.1% | 587 | 286 | 48.7% | 260 |  |  |  | not confirmed |
| 41 | 152 | 30 | 97 | 4,624 | 132.0 | $0.034 | 68.4% | 28.4% | 1,893 | 953 | 50.3% | 333 | 333 | 274 | 29 | confirmed |
| 42 | 147 | 30 | 19 | 2,759 | 73.5 | $3.85 | 39.1% | 4.4% | 574 | 317 | 55.2% | 303 |  |  |  | not confirmed |
| 43 | 145 | 30 | 52 | 4,207 | 108.5 | $6.82 | 19.6% | 1.6% | 459 | 266 | 58.0% | 206 |  |  |  | not confirmed |
| 44 | 144 | 25 | 119 | 3,377 | 129.0 | $0.024 | 76.5% | 5.5% | 1,670 | 715 | 42.8% | 275 | 275 | 151 | 24 | confirmed |
| 45 | 143 | 30 | 94 | 5,284 | 112.5 | $0.038 | 76.4% | 2.9% | 2,063 | 1,238 | 60.0% | 474 | 474 | 325 | 28 | confirmed |
| 46 | 142 | 30 | 108 | 3,780 | 102.0 | $0.030 | 56.5% | 4.3% | 1,541 | 595 | 38.6% | 396 | 396 | 286 | 28 | confirmed |
| 47 | 142 | 30 | 31 | 1,282 | 35.0 | $18.06 | 11.5% | 3.7% | 788 | 116 | 14.7% | 746 |  |  |  | not confirmed |
| 48 | 140 | 30 | 16 | 2,888 | 78.5 | $0.94 | 50.9% | 30.5% | 481 | 274 | 57.0% | 227 | 227 | 217 | 64 | confirmed |
| 49 | 138 | 30 | 5 | 2,987 | 79.5 | $4.52 | 34.3% | 4.6% | 513 | 293 | 57.1% | 254 |  |  |  | not confirmed |
| 50 | 135 | 30 | 52 | 1,757 | 49.5 | $3.66 | 32.0% | 3.9% | 436 | 205 | 47.0% | 233 |  |  |  | not confirmed |
| 51 | 132 | 30 | 15 | 3,312 | 95.5 | $7.17 | 23.6% | 3.6% | 540 | 272 | 50.4% | 224 |  |  |  | not confirmed |
| 52 | 114 | 30 | 56 | 2,204 | 80.5 | $0.0042 | 72.6% | 65.3% | 1,265 | 378 | 29.9% | 683 | 683 | 447 | 28 | confirmed |
| 53 | 111 | 30 | 81 | 3,872 | 134.0 | $0.0040 | 77.8% | 69.9% | 1,791 | 883 | 49.3% | 256 | 256 | 232 | 28 | confirmed |
| 54 | 103 | 20 | 83 | 192 | 7.5 | $15.96 | 2.6% | 1.0% | 130 | 19 | 14.6% | 931 |  |  |  | not confirmed |
| 55 | 101 | 30 | 64 | 1,953 | 68.5 | $0.0038 | 78.1% | 70.4% | 1,193 | 364 | 30.5% | 594 | 594 | 389 | 28 | confirmed |
| 56 | 98 | 30 | 14 | 2,658 | 78.0 | $1.70 | 45.3% | 3.3% | 499 | 276 | 55.3% | 261 |  |  |  | not confirmed |
| 57 | 96 | 30 | 27 | 991 | 15.0 | $0.0037 | 78.2% | 60.5% | 751 | 51 | 6.8% | 793 |  |  |  | not confirmed |
| 58 | 90 | 30 | 16 | 3,832 | 87.5 | $7.45 | 22.4% | 4.0% | 416 | 258 | 62.0% | 196 |  |  |  | not confirmed |
| 59 | 89 | 25 | 64 | 2,517 | 111.0 | $0.0046 | 69.4% | 58.8% | 1,303 | 431 | 33.1% | 253 | 253 | 209 | 24 | confirmed |
| 60 | 88 | 30 | 48 | 1,688 | 56.5 | $0.0036 | 85.4% | 75.2% | 1,125 | 309 | 27.5% | 593 | 593 | 360 | 23 | confirmed |
| 61 | 87 | 21 | 66 | 936 | 46.0 | $0.10 | 67.5% | 42.9% | 606 | 106 | 17.5% | 420 |  |  |  | not confirmed |
| 62 | 86 | 30 | 1 | 1,545 | 56.0 | $0.45 | 89.3% | 15.0% | 177 | 121 | 68.4% | 688 | 688 | 111 | 28 | confirmed |
| 63 | 86 | 7 | 79 | 61 | 6.0 | $2.12 | 41.0% | 0.0% | 46 | 2 | 4.3% | 856 |  |  |  | not confirmed |
| 64 | 79 | 19 | 60 | 5,008 | 231.0 | $0.027 | 90.4% | 21.9% | 1,034 | 920 | 89.0% | 440 | 440 | 412 | 16 | confirmed |
| 65 | 79 | 30 | 36 | 4,220 | 113.0 | $4.04 | 44.0% | 36.8% | 1,305 | 422 | 32.3% | 189 |  |  |  | not confirmed |
| 66 | 75 | 26 | 49 | 1,495 | 62.5 | $0.0036 | 86.5% | 76.8% | 1,033 | 261 | 25.3% | 472 | 472 | 276 | 21 | confirmed |
| 67 | 75 | 30 | 23 | 756 | 13.5 | $0.71 | 54.4% | 5.3% | 441 | 105 | 23.8% | 724 |  |  |  | not confirmed |
| 68 | 73 | 30 | 10 | 812 | 19.0 | $0.40 | 74.8% | 11.6% | 329 | 97 | 29.5% | 771 | 771 | 159 | 70 | confirmed |
| 69 | 64 | 10 | 54 | 77 | 6.0 | $1.66 | 11.7% | 0.0% | 73 | 0 | 0.0% | 340 |  |  |  | not confirmed |
| 70 | 48 | 4 | 44 | 75 | 16.5 | $18.81 | 9.3% | 1.3% | 67 | 1 | 1.5% | 202 |  |  |  | not confirmed |
| 71 | 46 | 30 | 1 | 64 | 0.0 | $67.84 | 9.4% | 0.0% | 51 | 8 | 15.7% | 183 |  |  |  | not confirmed |
| 72 | 45 | 30 | 9 | 1,574 | 43.0 | $11.43 | 20.7% | 2.5% | 385 | 233 | 60.5% | 224 |  |  |  | not confirmed |
| 73 | 41 | 14 | 27 | 609 | 40.5 | $6.75 | 38.8% | 7.9% | 298 | 67 | 22.5% | 177 |  |  |  | not confirmed |
| 74 | 41 | 23 | 18 | 1,754 | 78.0 | $1.55 | 38.3% | 1.7% | 352 | 229 | 65.1% | 206 |  |  |  | not confirmed |
| 75 | 36 | 2 | 34 | 100 | 44.5 | $18.90 | 19.0% | 16.0% | 74 | 15 | 20.3% | 396 |  |  |  | not confirmed |
| 76 | 34 | 1 | 33 | 4 | 4.0 | $0.040 | 100.0% | 25.0% | 4 | 0 | 0.0% | 278 |  |  |  | not confirmed |
| 77 | 32 | 1 | 31 | 25 | 25.0 | $40.81 | 4.0% | 0.0% | 25 | 0 | 0.0% | 83 |  |  |  | not confirmed |
| 78 | 32 | 15 | 17 | 481 | 14.0 | $0.83 | 52.8% | 5.4% | 262 | 80 | 30.5% | 216 | 216 | 119 | 8 | confirmed |
| 80 | 29 | 17 | 12 | 67 | 4.0 | $19.99 | 4.5% | 0.0% | 52 | 5 | 9.6% | 200 |  |  |  | not confirmed |
| 81 | 23 | 3 | 20 | 1,276 | 419.0 | $0.027 | 97.0% | 19.8% | 784 | 339 | 43.2% | 115 | 115 | 78 | 3 | confirmed |
| 82 | 23 | 14 | 9 | 129 | 5.5 | $19.06 | 14.7% | 0.0% | 103 | 11 | 10.7% | 115 |  |  |  | not confirmed |
| 83 | 22 | 19 | 3 | 0 | 0.0 | n/a | nan% | nan% | 0 | 0 | nan% | 110 |  |  |  | not confirmed |
| 84 | 20 | 3 | 17 | 202 | 25.0 | $7.37 | 12.9% | 5.0% | 62 | 22 | 35.5% | 118 |  |  |  | not confirmed |
| 86 | 16 | 6 | 10 | 85 | 6.5 | $90.61 | 1.2% | 0.0% | 79 | 2 | 2.5% | 54 |  |  |  | not confirmed |
| 87 | 15 | 2 | 13 | 57 | 21.5 | $33.47 | 28.1% | 7.0% | 43 | 0 | 0.0% | 54 |  |  |  | not confirmed |
| 88 | 15 | 8 | 7 | 310 | 38.5 | $0.70 | 83.2% | 0.3% | 221 | 60 | 27.1% | 197 | 197 | 95 | 7 | confirmed |
| 90 | 14 | 8 | 6 | 761 | 99.5 | $2.01 | 34.8% | 2.1% | 242 | 155 | 64.0% | 138 |  |  |  | not confirmed |
| 91 | 13 | 5 | 8 | 594 | 127.0 | $0.10 | 67.5% | 3.0% | 403 | 117 | 29.0% | 165 | 165 | 98 | 5 | confirmed |
| 92 | 12 | 2 | 10 | 265 | 83.0 | $19.50 | 13.6% | 0.0% | 129 | 37 | 28.7% | 67 |  |  |  | not confirmed |
| 93 | 11 | 2 | 9 | 279 | 134.0 | $0.083 | 67.0% | 2.5% | 240 | 28 | 11.7% | 153 |  |  |  | not confirmed |
| 95 | 11 | 4 | 7 | 312 | 68.5 | $0.35 | 61.5% | 40.7% | 234 | 37 | 15.8% | 147 |  |  |  | not confirmed |
| 96 | 11 | 1 | 10 | 91 | 85.0 | $47.91 | 27.5% | 7.7% | 85 | 0 | 0.0% | 146 |  |  |  | not confirmed |
| 97 | 10 | 8 | 2 | 135 | 11.0 | $51.58 | 3.0% | 0.0% | 76 | 21 | 27.6% | 74 |  |  |  | not confirmed |
| 98 | 10 | 5 | 5 | 347 | 57.0 | $31.60 | 5.2% | 0.3% | 221 | 42 | 19.0% | 48 |  |  |  | not confirmed |
| 99 | 10 | 2 | 8 | 269 | 128.0 | $0.26 | 59.9% | 47.2% | 233 | 23 | 9.9% | 132 |  |  |  | not confirmed |
| 100 | 10 | 4 | 6 | 333 | 91.5 | $0.0031 | 79.3% | 70.3% | 276 | 37 | 13.4% | 99 |  |  |  | not confirmed |
| 101 | 9 | 9 | 0 | 10 | 0.0 | $74.26 | 0.0% | 0.0% | 4 | 3 | 75.0% | 39 |  |  |  | not confirmed |
| 104 | 9 | 9 | 0 | 99 | 9.0 | $0.0091 | 56.6% | 54.5% | 62 | 17 | 27.4% | 98 | 98 | 50 | 8 | confirmed |
| 105 | 8 | 8 | 0 | 80 | 6.5 | $105.52 | 12.5% | 8.8% | 13 | 7 | 53.8% | 60 |  |  |  | not confirmed |
| 109 | 8 | 1 | 7 | 213 | 210.0 | $6.59 | 16.4% | 0.5% | 210 | 0 | 0.0% | 18 |  |  |  | not confirmed |
| 110 | 8 | 4 | 4 | 174 | 44.0 | $0.0029 | 88.5% | 77.0% | 144 | 10 | 6.9% | 79 |  |  |  | not confirmed |
| 111 | 8 | 2 | 6 | 157 | 56.0 | $6.14 | 40.1% | 0.0% | 101 | 11 | 10.9% | 118 |  |  |  | not confirmed |
| 112 | 8 | 4 | 4 | 79 | 8.5 | $1.61 | 44.3% | 1.3% | 68 | 3 | 4.4% | 143 |  |  |  | not confirmed |
| 114 | 6 | 1 | 5 | 52 | 26.0 | $3.46 | 46.2% | 34.6% | 26 | 0 | 0.0% | 25 |  |  |  | not confirmed |
| 115 | 6 | 6 | 0 | 153 | 24.5 | $0.100 | 85.6% | 24.2% | 61 | 20 | 32.8% | 4 | 4 | 3 | 0 | confirmed |
| 119 | 6 | 2 | 4 | 165 | 69.5 | $0.35 | 98.2% | 15.8% | 121 | 18 | 14.9% | 76 |  |  |  | not confirmed |
| 121 | 6 | 1 | 5 | 112 | 109.0 | $0.0042 | 67.9% | 52.7% | 109 | 0 | 0.0% | 91 |  |  |  | not confirmed |
| 123 | 6 | 1 | 5 | 5 | 4.0 | $0.46 | 60.0% | 0.0% | 4 | 0 | 0.0% | 68 |  |  |  | not confirmed |
| 124 | 5 | 4 | 1 | 89 | 22.0 | $10.69 | 0.0% | 0.0% | 77 | 11 | 14.3% | 34 |  |  |  | not confirmed |
| 128 | 5 | 4 | 1 | 1 | 0.0 | $10.56 | 0.0% | 0.0% | 1 | 0 | 0.0% | 96 |  |  |  | not confirmed |
| 130 | 5 | 5 | 0 | 10 | 1.0 | $26.34 | 10.0% | 0.0% | 6 | 3 | 50.0% | 9 |  |  |  | not confirmed |
| 132 | 5 | 5 | 0 | 0 | 0.0 | n/a | nan% | nan% | 0 | 0 | nan% | 22 |  |  |  | not confirmed |
| 133 | 5 | 2 | 3 | 34 | 16.5 | $0.47 | 58.8% | 2.9% | 33 | 0 | 0.0% | 71 |  |  |  | not confirmed |
| 134 | 5 | 5 | 0 | 290 | 14.0 | $0.32 | 92.4% | 0.0% | 27 | 14 | 51.9% | 16 | 16 | 14 | 4 | confirmed |
| 135 | 5 | 1 | 4 | 10 | 10.0 | $0.37 | 70.0% | 0.0% | 10 | 0 | 0.0% | 99 |  |  |  | not confirmed |
| 136 | 5 | 5 | 0 | 0 | 0.0 | n/a | nan% | nan% | 0 | 0 | nan% | 13 |  |  |  | not confirmed |
| 137 | 5 | 1 | 4 | 22 | 20.0 | $0.36 | 81.8% | 0.0% | 20 | 0 | 0.0% | 67 |  |  |  | not confirmed |

Cores not checked (no token read): 20.

## Families

Pairs: 251 shared-name pairs above their shuffled 99th percentile; 436 pairs whose first-minute buyer pools overlap by 10% or more of the smaller pool with at least 3 shared wallets (18 of them also name pairs; 38 left out for fewer than 3 shared wallets). Cores with a first-minute buyer pool: 112.

Connected groups of cores under these pairs: 1; the largest holds 99 cores and 40,189 tokens, so families are Louvain communities of the pair graph (python-igraph 1.0.0 community_multilevel, seeds 0-9, best seed 1, modularity 0.453, mean ARI of the best run against the other 9: 0.9488, lowest 0.9033).

Families: 4, holding 99 cores and 40,189 tokens; cores without a family: 37.

| family | cores | tokens | core ids |
|---|---|---|---|
| 1 | 21 | 23,831 | 1, 7, 19, 37, 47, 54, 63, 67, 68, 69, 70, 71, 75, 77, 82, 90, 97, 98, 111, 112, 135 |
| 2 | 25 | 6,392 | 3, 5, 6, 8, 18, 29, 52, 53, 57, 59, 61, 62, 65, 76, 87, 91, 93, 95, 96, 99, 100, 110, 114, 119, 121 |
| 3 | 30 | 6,064 | 9, 11, 15, 16, 17, 23, 24, 25, 26, 28, 30, 31, 32, 33, 34, 36, 38, 41, 44, 45, 46, 55, 60, 64, 66, 73, 81, 84, 105, 115 |
| 4 | 23 | 3,902 | 13, 14, 20, 21, 22, 27, 35, 39, 40, 42, 43, 48, 49, 50, 51, 56, 58, 72, 74, 78, 88, 133, 137 |

## Wallet pools

Regulars (pool wallets): the regular seen on the most read launches bought in the first minute of 277 launches, median first-minute buy $0.46 (6iuh...1dyS). Over all first-minute buyers, including hub wallets (not regulars): 1,276 launches, median $0.0010 (Fs9R...).

Those launches (landing hero, analysis/n18_hero.py): 277 launches, 29,078 first-minute buys, 24.9% of them by regulars; that wallet's median second: 2.

Pool wallets (linking wallets of the confirmed cores, one row per wallet and core): 28,369; distinct wallets: 27,495; distinct pool wallets seen buying in the first minute of a token read from the chain: 18,392. File: data/derived/wallet_pools.csv.

## Does the pattern match holder and buy bots?

Confirmed cores: 3, 5, 9, 15, 16, 17, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 36, 38, 39, 41, 44, 45, 46, 48, 52, 53, 55, 59, 60, 62, 64, 66, 68, 78, 81, 88, 91, 104, 115, 134. Script: analysis/n10_bots.py; RPC calls (data/derived/rpc_calls_bots.json): 2,574. Rules fixed before the numbers: top 5 exact SOL amounts hold 50%+ of buys; median wallet age at first buy under 1 day; under 25% of pool wallets ever sold.

| measure | pool wallets / confirmed cores | core 1 (baseline) | bot trace |
|---|---|---|---|
| first-minute buys with a SOL amount | 131,129 | 2,412 |  |
| distinct exact amounts | 106,605 | 1,910 |  |
| share of buys at the 5 most common exact amounts | 4.4% | 3.6% | fixed tiny amounts: did not match |
| median first-minute buy | 0.00047 SOL | 0.350 SOL |  |
| share of buys under 0.001 SOL | 56.7% | 3.5% |  |
| wallets sampled for age | 500 | 500 |  |
| median wallet age at first observed launch buy | 38.5 days | 26.0 days | fresh wallets: did not match |
| age, 25th to 75th percentile | 20.3 to 196.2 days | 7.1 to 119.4 days |  |
| share under 1 day old | 3.6% | 6.2% |  |
| wallets with a saved top-trader record | 26,794 | 1,656 |  |
| share that ever sold | 49.4% | 97.8% | never selling: did not match |

Most common exact amounts among the confirmed cores' first-minute buys: 0.001 SOL (1,776), 5e-05 SOL (1,225), 2e-05 SOL (1,022), 3e-05 SOL (908), 1e-05 SOL (888). Pool buyers with 2 or more first-minute buys that all have the same exact amount: 703 of 23,710.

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
| 23 | 291 | $0.0071 | $0.020 | 100.0% |
| 24 | 262 | $0.00080 | $0.015 | 100.0% |
| 25 | 257 | $0.014 | $0.0095 | 100.0% |
| 26 | 242 | $0.028 | $0.0076 | 100.0% |
| 27 | 227 | $0.57 | $0.28 | 100.0% |
| 28 | 226 | $0.028 | $0.028 | 100.0% |
| 29 | 225 | $0.028 | $0.25 | 99.6% |
| 30 | 225 | $0.0028 | $0.025 | 100.0% |
| 31 | 222 | $0.0031 | $0.011 | 100.0% |
| 32 | 218 | $0.028 | $0.020 | 100.0% |
| 33 | 215 | $0.014 | $0.018 | 100.0% |
| 34 | 204 | $0.0032 | $0.0095 | 100.0% |
| 36 | 186 | $0.0071 | $0.0061 | 100.0% |
| 38 | 176 | $0.021 | $0.023 | 100.0% |
| 39 | 169 | $0.67 | $0.33 | 100.0% |
| 41 | 152 | $0.021 | $0.0087 | 100.0% |
| 44 | 144 | $0.025 | $0.025 | 100.0% |
| 45 | 143 | $0.028 | $0.028 | 100.0% |
| 46 | 142 | $0.028 | $0.022 | 99.3% |
| 48 | 140 | $0.69 | $0.34 | 100.0% |
| 52 | 114 | $0.0017 | $0.00068 | 100.0% |
| 53 | 111 | $0.021 | $0.0045 | 100.0% |
| 55 | 101 | $0.0026 | $0.028 | 100.0% |
| 59 | 89 | $0.028 | $0.028 | 100.0% |
| 60 | 88 | $0.0071 | $0.020 | 100.0% |
| 62 | 86 | $0.00036 | $0.00000095 | 100.0% |
| 64 | 79 | $0.0030 | $0.000041 | 100.0% |
| 66 | 75 | $0.028 | $0.028 | 100.0% |
| 68 | 73 | $0 | $1.85 | 100.0% |
| 78 | 32 | $0.70 | $0.41 | 100.0% |
| 81 | 23 | $0.0032 | $0.000065 | 100.0% |
| 88 | 15 | $0.67 | $0.35 | 100.0% |
| 91 | 13 | $0.028 | $0.028 | 100.0% |
| 104 | 9 | $1,578 | $0.0000025 | 100.0% |
| 115 | 6 | $0.028 | $0.028 | 100.0% |
| 134 | 5 | $340.60 | $0.55 | 100.0% |
| 12 | 493 | $114,299,012 | $10.40 | 92.9% |
| 1 | 21,770 | $1,734 | $0.69 | 70.3% |

## One-day census

Random Solana pools created in the 20 hours before the run (CoinGecko megafilter, random 3-minute slices), first minute from CoinGecko's trades endpoint (last 24 hours, at most 300 trades); recovered when the response holds fewer than 300 trades or reaches back to within 60 seconds of pool creation. Script: analysis/n12_census.py; run 2026120823 UTC; CoinGecko calls (data/derived/api_calls_night.json): 3,151.

Probe: first minute recovered for 44 of 50 pools (88.0%).

Census: pools listed 3,000; read 3,000; first minute recovered 2,682. Launches with 20 or more first-minute buys under one cent: 19 (0.7% of recovered). Of those, with 5 or more first-minute buyers from one known wallet pool: 4 (21.1%).

## Out-of-sample check of the wallet pools (tokens not read before, same cores)

Tokens not read from the chain before. A: tokens whose saved top-trader and top-holder lists hold 5 or more wallets of one pool (seeded random 100 of 9,680). B: tokens whose lists hold no pool wallet, each the nearest in creation time to an A token. First minutes read live from the chain with the token check's reader (analysis/n14_holdout.py).

Group A tokens that belong to the core whose pool they matched: 99 of 100. Their own wallet lists helped define that pool, so this shows that pool wallets in a token's top lists go with pool wallets in its first minute, not that the pools predict tokens from other groups.

|  | A: 5+ pool wallets in top lists | B: no pool wallet in top lists |
|---|---|---|
| tokens read | 100 | 97 |
| median first-minute buyers | 126.0 | 6.0 |
| median pool wallets among first-minute buyers | 72.5 | 0.0 |
| tokens with 5+ pool wallets among first-minute buyers | 96.0% | 1.0% |
| median share of first-minute buyers that are pool wallets | 62.6% | 0.0% |
| median share of first-minute buys under $1 | 87.0% | 9.1% |

