# Token map: refinements, part 2

Inputs: data/derived/ after research/maprefine.md (cutoff 500). Scripts: analysis/r7_lookups.py, r8_stable_subcores.py, r9_confidence.py, r10_report2.py. API calls: token info only, 6,498 HTTP calls (cap 8,000, ledger data/derived/token_info_calls_refine2.json). Numbers only.

## 1. Developer lookups for cores 9-28

Lookups: 6,491 planned (every uncached token of the 20 cores, ascending core size; whole cores only), statuses {'200': 6490, 'no_response_or_cap': 1}, 6,498 HTTP calls including retries, 1068.8 s. Cores skipped for budget: none. The 1 token with no response was fetched again in a second pass (analysis/r7b_retry.py): {'200': 1}.

| core | tokens | uncached before | coverage before -> after | distinct devs before -> after | share with dev address before -> after | top-3 dev share before -> after | full lookup before -> after |
|---|---|---|---|---|---|---|---|
| 9 | 521 | 467 | 10.4% -> 100.0% | 54 -> 492 | 100.0% -> 100.0% | 5.6% -> 2.7% | False -> True |
| 10 | 505 | 439 | 13.1% -> 100.0% | 59 -> 356 | 98.5% -> 98.8% | 12.1% -> 7.9% | False -> True |
| 11 | 495 | 441 | 10.9% -> 100.0% | 53 -> 440 | 100.0% -> 100.0% | 7.4% -> 2.0% | False -> True |
| 12 | 493 | 423 | 14.2% -> 100.0% | 0 -> 1 | 0.0% -> 0.2% | 0.0% -> 0.2% | False -> True |
| 13 | 489 | 429 | 12.3% -> 100.0% | 47 -> 224 | 100.0% -> 100.0% | 15.0% -> 6.8% | False -> True |
| 14 | 487 | 430 | 11.7% -> 100.0% | 34 -> 188 | 100.0% -> 99.6% | 38.6% -> 24.9% | False -> True |
| 15 | 476 | 426 | 10.5% -> 100.0% | 50 -> 390 | 100.0% -> 99.8% | 6.0% -> 2.9% | False -> True |
| 16 | 417 | 366 | 12.2% -> 100.0% | 42 -> 242 | 100.0% -> 100.0% | 13.7% -> 6.7% | False -> True |
| 17 | 409 | 358 | 12.5% -> 100.0% | 48 -> 262 | 100.0% -> 100.0% | 11.8% -> 5.9% | False -> True |
| 18 | 375 | 335 | 10.7% -> 100.0% | 6 -> 9 | 100.0% -> 100.0% | 72.5% -> 60.8% | False -> True |
| 19 | 371 | 312 | 15.9% -> 100.0% | 59 -> 358 | 100.0% -> 100.0% | 5.1% -> 1.9% | False -> True |
| 20 | 363 | 317 | 12.7% -> 100.0% | 20 -> 196 | 100.0% -> 99.7% | 63.0% -> 41.3% | False -> True |
| 21 | 356 | 305 | 14.3% -> 100.0% | 9 -> 13 | 100.0% -> 99.4% | 72.5% -> 78.1% | False -> True |
| 22 | 297 | 242 | 18.5% -> 100.0% | 55 -> 293 | 100.0% -> 100.0% | 5.5% -> 2.4% | False -> True |
| 23 | 291 | 241 | 17.2% -> 100.0% | 48 -> 225 | 100.0% -> 100.0% | 10.0% -> 5.1% | False -> True |
| 24 | 262 | 211 | 19.5% -> 100.0% | 47 -> 209 | 100.0% -> 100.0% | 11.8% -> 4.6% | False -> True |
| 25 | 257 | 205 | 20.2% -> 100.0% | 52 -> 248 | 100.0% -> 100.0% | 5.8% -> 2.3% | False -> True |
| 26 | 242 | 193 | 20.2% -> 100.0% | 28 -> 81 | 100.0% -> 100.0% | 32.6% -> 24.0% | False -> True |
| 27 | 227 | 175 | 22.9% -> 100.0% | 15 -> 63 | 100.0% -> 99.6% | 76.9% -> 73.1% | False -> True |
| 28 | 226 | 176 | 22.1% -> 100.0% | 50 -> 222 | 100.0% -> 100.0% | 6.0% -> 2.6% | False -> True |

Labels before -> after:

- core 9: pumpswap 100%, 100% still trading, 32% names reused, median age 85 d, dev data for 10%, top-20 wallets 100% inside  ->  **pumpswap 100%, 100% still trading, 32% names reused, median age 85 d, 492 devs, top 3 launched 3%, top-20 wallets 100% inside**
- core 10: pumpswap 94%, 89% still trading, 25% names reused, median age 86 d, dev data for 13%, top-20 wallets 68% inside  ->  **pumpswap 94%, 89% still trading, 25% names reused, median age 86 d, 356 devs, top 3 launched 8%, top-20 wallets 68% inside**
- core 11: pumpswap 100%, 100% still trading, 29% names reused, median age 85 d, dev data for 11%, top-20 wallets 100% inside  ->  **pumpswap 100%, 100% still trading, 29% names reused, median age 85 d, 440 devs, top 3 launched 2%, top-20 wallets 100% inside**
- core 12: raydium-clmm 100%, 99% still trading, 79% names reused, median age 56 d, dev data for 14%, top-20 wallets 99% inside  ->  **raydium-clmm 100%, 99% still trading, 79% names reused, median age 56 d, 1 devs, top 3 launched 0%, top-20 wallets 99% inside**
- core 13: meteora-damm-v2 64%, 90% still trading, 64% names reused, median age 30 d, dev data for 12%, top-20 wallets 100% inside  ->  **meteora-damm-v2 64%, 90% still trading, 64% names reused, median age 30 d, 224 devs, top 3 launched 7%, top-20 wallets 100% inside**
- core 14: meteora-damm-v2 66%, 94% still trading, 67% names reused, median age 30 d, dev data for 12%, top-20 wallets 100% inside  ->  **meteora-damm-v2 66%, 94% still trading, 67% names reused, median age 30 d, 188 devs, top 3 launched 25%, top-20 wallets 100% inside**
- core 15: pumpswap 100%, 100% still trading, 42% names reused, median age 85 d, dev data for 10%, top-20 wallets 100% inside  ->  **pumpswap 100%, 100% still trading, 42% names reused, median age 85 d, 390 devs, top 3 launched 3%, top-20 wallets 100% inside**
- core 16: pumpswap 100%, 100% still trading, 38% names reused, median age 86 d, dev data for 12%, top-20 wallets 100% inside  ->  **pumpswap 100%, 100% still trading, 38% names reused, median age 86 d, 242 devs, top 3 launched 7%, top-20 wallets 100% inside**
- core 17: pumpswap 100%, 100% still trading, 37% names reused, median age 86 d, dev data for 12%, top-20 wallets 100% inside  ->  **pumpswap 100%, 100% still trading, 37% names reused, median age 86 d, 262 devs, top 3 launched 6%, top-20 wallets 100% inside**
- core 18: pumpswap 100%, 100% still trading, 57% names reused, median age 86 d, dev data for 11%, top-20 wallets 90% inside  ->  **pumpswap 100%, 100% still trading, 57% names reused, median age 86 d, 9 devs, top 3 launched 61%, top-20 wallets 90% inside**
- core 19: pumpswap 81%, 33% still trading, 1% names reused, median age 40 d, dev data for 16%, top-20 wallets 56% inside  ->  **pumpswap 81%, 33% still trading, 1% names reused, median age 40 d, 358 devs, top 3 launched 2%, top-20 wallets 56% inside**
- core 20: meteora-damm-v2 96%, 88% still trading, 40% names reused, median age 29 d, dev data for 13%, top-20 wallets 79% inside  ->  **meteora-damm-v2 96%, 88% still trading, 40% names reused, median age 29 d, 196 devs, top 3 launched 41%, top-20 wallets 79% inside**
- core 21: meteora-damm-v2 100%, 94% still trading, 56% names reused, median age 29 d, dev data for 14%, top-20 wallets 100% inside  ->  **meteora-damm-v2 100%, 94% still trading, 56% names reused, median age 29 d, 13 devs, top 3 launched 78%, top-20 wallets 100% inside**
- core 22: meteora-damm-v2 92%, 98% still trading, 67% names reused, median age 30 d, dev data for 19%, top-20 wallets 47% inside  ->  **meteora-damm-v2 92%, 98% still trading, 67% names reused, median age 30 d, 293 devs, top 3 launched 2%, top-20 wallets 47% inside**
- core 23: pumpswap 100%, 100% still trading, 45% names reused, median age 85 d, dev data for 17%, top-20 wallets 100% inside  ->  **pumpswap 100%, 100% still trading, 45% names reused, median age 85 d, 225 devs, top 3 launched 5%, top-20 wallets 100% inside**
- core 24: pumpswap 99%, 99% still trading, 35% names reused, median age 85 d, dev data for 19%, top-20 wallets 100% inside  ->  **pumpswap 99%, 99% still trading, 35% names reused, median age 85 d, 209 devs, top 3 launched 5%, top-20 wallets 100% inside**
- core 25: pumpswap 100%, 99% still trading, 37% names reused, median age 86 d, dev data for 20%, top-20 wallets 100% inside  ->  **pumpswap 100%, 99% still trading, 37% names reused, median age 86 d, 248 devs, top 3 launched 2%, top-20 wallets 100% inside**
- core 26: pumpswap 100%, 100% still trading, 45% names reused, median age 85 d, dev data for 20%, top-20 wallets 100% inside  ->  **pumpswap 100%, 100% still trading, 45% names reused, median age 85 d, 81 devs, top 3 launched 24%, top-20 wallets 100% inside**
- core 27: meteora-damm-v2 95%, 85% still trading, 84% names reused, median age 29 d, dev data for 23%, top-20 wallets 100% inside  ->  **meteora-damm-v2 95%, 85% still trading, 84% names reused, median age 29 d, 63 devs, top 3 launched 73%, top-20 wallets 100% inside**
- core 28: pumpswap 100%, 99% still trading, 26% names reused, median age 84 d, dev data for 22%, top-20 wallets 100% inside  ->  **pumpswap 100%, 99% still trading, 26% names reused, median age 84 d, 222 devs, top 3 launched 3%, top-20 wallets 100% inside**

## 2. Stable sub-cores of core 1 (resolution 8.0)

The 10 runs at resolution 8.0 had not been saved (r2 kept only the chosen run), so they were re-run with the same graph and seeds (0-9); the best run (seed 3) matches the saved sub_core_id exactly (adjusted Rand index 1.0). Two tokens are stably together if they share a sub-core in 8+ of the 10 runs; stable sub-cores are the connected components of those pairs (exact, 45 eight-run subsets).

On the 20,063 tokens of core 1 (before core 2 was merged in):

| | count |
|---|---|
| Stable sub-cores with 20+ tokens | **172** |
| Stable sub-cores with 5+ tokens | **353** |
| Stable groups with 2+ tokens / tokens alone | 697 / 1,138 |
| Core 1 tokens in a stable sub-core of 20+ | 16,377 (81.6%) |
| Core 1 tokens in a stable sub-core of 5+ | 18,049 (90.0%) |
| Core 1 tokens in none (sub_core_id null) | 2,014 |

Sizes of the 353 stable sub-cores of 5+: 2,865, 567, 417, 408, 326, 276, 272, 249, 245, 243, 227, 218, 211, 202, 165, 158, 155, 154, 150, 148, 141, 137, 134, 134, 132, 128, 124, 124, 120, 117, 116, 114, 113, 113, 113, 109, 102, 102, 101, 100, 98, 98, 98, 96, 95, 91, 90, 89, 88, 86, 83, 83, 82, 81, 81, 80, 76, 71, 70, 69, 69, 69, 69, 67, 66, 65, 65, 65, 63, 63, 61, 61, 61, 60, 60, 60, 60, 60, 59, 58, 57, 57, 57, 56, 56, 55, 55, 54, 54, 54, 54, 53, 52, 52, 51, 51, 51, 51, 50, 50, 49, 49, 48, 48, 47, 46, 46, 45, 45, 45, 44, 44, 43, 43, 42, 41, 41, 41, 41, 40, 39, 38, 37, 37, 36, 36, 36, 35, 34, 34, 34, 33, 33, 31, 31, 30, 30, 29, 29, 29, 29, 28, 28, 27, 27, 27, 26, 26, 26, 26, 25, 25, 24, 24, 24, 24, 24, 23, 22, 22, 21, 21, 21, 21, 21, 20, 20, 20, 20, 20, 20, 20, 19, 19, 19, 19, 18, 18, 18, 18, 17, 17, 17, 17, 17, 17, 17, 16, 16, 16, 16, 16, 16, 16, 16, 16, 15, 15, 15, 15, 15, 15, 15, 14, 14, 14, 14, 14, 14, 13, 13, 13, 13, 13, 13, 13, 13, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 11, 11, 11, 10, 10, 10, 10, 10, 10, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5.

After the merge (item 3): 354 sub-cores in core 1 = 353 stable sub-cores + the former core 2 (1,707 tokens, sub_core_id 2), numbered by size; 173 have 20+ tokens and carry a label (173 labels). Core 1 tokens with a sub_core_id: 19,756 of 21,770. sub_core_id_v1 in tokens.parquet keeps the previous best-run sub-core id (null for the former core 2 tokens).

| sub-core | tokens | zero vol | reserve | age (d) | DEX mix | names reused | info cov. | label |
|---|---|---|---|---|---|---|---|---|
| 1 | 2,865 | 75.0% | 1,664 | 28.7 | pump-fun 88.5%, pumpswap 6.0%, stonkfun 1.5%, bags-fm 1.3%, +4 more | 16.5% | 0.9% | pump-fun 89%, 25% still trading, 17% names reused, median age 29 d, dev data for 1%, top-20 wallets 46% inside |
| 2 (former core 2) | 1,707 | 55.3% | 251 | 31.4 | meteora-damm-v2 24.7%, raydium 19.8%, pumpswap 17.4%, pump-fun 15.9%, +13 more | 15.4% | 4.7% | meteora-damm-v2 25%, 45% still trading, 15% names reused, median age 31 d, dev data for 5%, top-20 wallets 83% inside |
| 3 | 567 | 69.1% | 1,690 | 13.2 | pump-fun 95.1%, pumpswap 1.9%, stonkfun 1.4%, meteora-dbc 1.1%, +2 more | 18.0% | 1.2% | pump-fun 95%, 31% still trading, 18% names reused, median age 13 d, dev data for 1%, top-20 wallets 27% inside |
| 4 | 417 | 64.3% | 1,918 | 31.3 | pump-fun 57.6%, pumpswap 37.4%, meteora-damm-v2 2.9%, stonkfun 1.0%, +3 more | 8.4% | 1.7% | pump-fun 58%, 36% still trading, 8% names reused, median age 31 d, dev data for 2%, top-20 wallets 40% inside |
| 5 | 408 | 24.3% | 4,944 | 57.1 | pumpswap 79.4%, raydium 9.6%, meteora-damm-v2 6.9%, meteora 1.7%, +5 more | 9.8% | 2.5% | pumpswap 79%, 76% still trading, 10% names reused, median age 57 d, dev data for 2%, top-20 wallets 31% inside |
| 6 | 326 | 52.4% | 2,478 | 27.1 | pump-fun 42.9%, pumpswap 29.8%, raydium 9.5%, meteora-damm-v2 5.2%, +6 more | 2.5% | 2.5% | pump-fun 43%, 48% still trading, 2% names reused, median age 27 d, dev data for 2%, top-20 wallets 71% inside |
| 7 | 276 | 78.3% | 1,584 | 7.8 | pump-fun 99.6%, pumpswap 0.4% | 6.5% | 0.0% | pump-fun 100%, 22% still trading, 7% names reused, median age 8 d, dev data for 0%, top-20 wallets 27% inside |
| 8 | 272 | 66.5% | 2,101 | 22.9 | pump-fun 46.0%, pumpswap 25.0%, raydium 9.9%, raydium-launchlab 8.8%, +5 more | 4.0% | 1.5% | pump-fun 46%, 33% still trading, 4% names reused, median age 23 d, dev data for 1%, top-20 wallets 38% inside |
| 9 | 249 | 56.2% | 1,905 | 70.5 | raydium 57.0%, pumpswap 15.7%, stonkfun 13.3%, meteora-damm-v2 6.0%, +4 more | 7.6% | 2.4% | raydium 57%, 44% still trading, 8% names reused, median age 71 d, dev data for 2%, top-20 wallets 64% inside |
| 10 | 245 | 66.5% | 1,731 | 33.8 | pump-fun 56.3%, pumpswap 31.8%, raydium-launchlab 4.9%, stonkfun 3.7%, +2 more | 1.6% | 0.4% | pump-fun 56%, 33% still trading, 2% names reused, median age 34 d, dev data for 0%, top-20 wallets 31% inside |
| 11 | 243 | 54.7% | 1,985 | 33.0 | pumpswap 38.3%, pump-fun 36.6%, meteora-damm-v2 9.9%, meteora-dbc 5.3%, +4 more | 1.7% | 0.4% | pumpswap 38%, 45% still trading, 2% names reused, median age 33 d, dev data for 0%, top-20 wallets 45% inside |
| 12 | 227 | 52.9% | 2,760 | 27.1 | pump-fun 69.2%, pumpswap 23.3%, raydium 3.5%, stonkfun 3.1%, +1 more | 22.5% | 1.3% | pump-fun 69%, 47% still trading, 22% names reused, median age 27 d, dev data for 1%, top-20 wallets 67% inside |
| 13 | 218 | 59.6% | 2,125 | 21.2 | pump-fun 61.9%, pumpswap 33.9%, raydium 2.3%, stonkfun 1.4%, +1 more | 3.7% | 2.3% | pump-fun 62%, 40% still trading, 4% names reused, median age 21 d, dev data for 2%, top-20 wallets 54% inside |
| 14 | 211 | 65.4% | 1,650 | 23.5 | pump-fun 56.9%, pumpswap 38.4%, raydium 2.8%, meteora-damm-v2 0.9%, +2 more | 0.9% | 0.0% | pump-fun 57%, 35% still trading, 1% names reused, median age 24 d, dev data for 0%, top-20 wallets 18% inside |
| 15 | 202 | 74.8% | 2,262 | 23.3 | pump-fun 94.6%, pumpswap 5.0%, stonkfun 0.5% | 5.0% | 0.0% | pump-fun 95%, 25% still trading, 5% names reused, median age 23 d, dev data for 0%, top-20 wallets 16% inside |
| 16 | 165 | 59.4% | 2,169 | 57.3 | pumpswap 83.6%, raydium 10.9%, pump-fun 3.6%, meteora-damm-v2 1.2%, +1 more | 1.2% | 2.4% | pumpswap 84%, 41% still trading, 1% names reused, median age 57 d, dev data for 2%, top-20 wallets 18% inside |
| 17 | 158 | 63.3% | 1,821 | 32.4 | pumpswap 60.8%, raydium 19.0%, meteora-damm-v2 14.6%, pump-fun 2.5%, +4 more | 2.5% | 0.0% | pumpswap 61%, 37% still trading, 3% names reused, median age 32 d, dev data for 0%, top-20 wallets 24% inside |
| 18 | 155 | 65.2% | 1,687 | 23.2 | pump-fun 60.6%, pumpswap 29.7%, meteora-dbc 2.6%, meteora-damm-v2 1.9%, +5 more | 7.7% | 0.0% | pump-fun 61%, 35% still trading, 8% names reused, median age 23 d, dev data for 0%, top-20 wallets 72% inside |
| 19 | 154 | 46.8% | 2,482 | 33.8 | pumpswap 53.9%, pump-fun 26.6%, raydium 10.4%, meteora-damm-v2 3.2%, +2 more | 9.7% | 1.3% | pumpswap 54%, 53% still trading, 10% names reused, median age 34 d, dev data for 1%, top-20 wallets 41% inside |
| 20 | 150 | 68.0% | 1,784 | 26.5 | pump-fun 62.0%, pumpswap 28.7%, raydium 6.0%, stonkfun 1.3%, +3 more | 4.7% | 2.7% | pump-fun 62%, 32% still trading, 5% names reused, median age 27 d, dev data for 3%, top-20 wallets 77% inside |
| 21 | 148 | 48.0% | 2,788 | 33.2 | pumpswap 50.0%, pump-fun 30.4%, raydium 6.1%, meteora-dbc 6.1%, +4 more | 10.8% | 0.0% | pumpswap 50%, 52% still trading, 11% names reused, median age 33 d, dev data for 0%, top-20 wallets 60% inside |
| 22 | 141 | 46.1% | 2,893 | 48.1 | pumpswap 47.5%, raydium 26.2%, pump-fun 12.8%, meteora-damm-v2 6.4%, +3 more | 10.6% | 2.8% | pumpswap 48%, 54% still trading, 11% names reused, median age 48 d, dev data for 3%, top-20 wallets 32% inside |
| 23 | 137 | 83.9% | 1,601 | 14.2 | pump-fun 86.9%, pumpswap 11.7%, raydium-clmm 0.7%, meteora-damm-v2 0.7% | 5.8% | 0.7% | pump-fun 87%, 16% still trading, 6% names reused, median age 14 d, dev data for 1%, top-20 wallets 36% inside |
| 24 | 134 | 50.7% | 2,403 | 36.6 | pumpswap 44.8%, pump-fun 28.4%, raydium 16.4%, stonkfun 3.7%, +4 more | 6.7% | 1.5% | pumpswap 45%, 49% still trading, 7% names reused, median age 37 d, dev data for 1%, top-20 wallets 65% inside |
| 25 | 134 | 87.3% | 1,582 | 31.9 | pump-fun 92.5%, pumpswap 5.2%, meteora-damm-v2 1.5%, raydium-launchlab 0.7% | 12.7% | 0.8% | pump-fun 93%, 13% still trading, 13% names reused, median age 32 d, dev data for 1%, top-20 wallets 25% inside |
| 26 | 132 | 68.2% | 2,015 | 25.4 | pump-fun 64.4%, pumpswap 24.2%, meteora-dbc 5.3%, raydium-launchlab 2.3%, +3 more | 11.4% | 0.0% | pump-fun 64%, 32% still trading, 11% names reused, median age 25 d, dev data for 0%, top-20 wallets 43% inside |
| 27 | 128 | 72.7% | 1,694 | 51.0 | pumpswap 57.8%, pump-fun 39.1%, stonkfun 1.6%, raydium 0.8%, +1 more | 1.6% | 2.3% | pumpswap 58%, 27% still trading, 2% names reused, median age 51 d, dev data for 2%, top-20 wallets 38% inside |
| 28 | 124 | 56.5% | 1,614 | 44.4 | pump-fun 67.7%, pumpswap 20.2%, stonkfun 3.2%, meteora-damm-v2 3.2%, +4 more | 3.2% | 2.4% | pump-fun 68%, 44% still trading, 3% names reused, median age 44 d, dev data for 2%, top-20 wallets 19% inside |
| 29 | 124 | 63.7% | 1,608 | 33.8 | pumpswap 84.7%, raydium 7.3%, pump-fun 5.6%, meteora-damm-v2 2.4% | 1.6% | 0.8% | pumpswap 85%, 36% still trading, 2% names reused, median age 34 d, dev data for 1%, top-20 wallets 92% inside |
| 30 | 120 | 85.0% | 1,582 | 19.0 | pump-fun 99.2%, pumpswap 0.8% | 10.8% | 1.7% | pump-fun 99%, 15% still trading, 11% names reused, median age 19 d, dev data for 2%, top-20 wallets 40% inside |
| 31 | 117 | 78.6% | 1,720 | 29.4 | pump-fun 58.1%, pumpswap 33.3%, raydium 6.8%, meteora-damm-v2 1.7% | 1.7% | 1.7% | pump-fun 58%, 21% still trading, 2% names reused, median age 29 d, dev data for 2%, top-20 wallets 65% inside |
| 32 | 116 | 67.2% | 2,252 | 22.9 | pump-fun 42.2%, pumpswap 33.6%, raydium-launchlab 9.5%, meteora-damm-v2 6.0%, +3 more | 11.2% | 0.0% | pump-fun 42%, 33% still trading, 11% names reused, median age 23 d, dev data for 0%, top-20 wallets 77% inside |
| 33 | 114 | 74.6% | 1,640 | 16.9 | pump-fun 80.7%, pumpswap 18.4%, stonkfun 0.9% | 1.8% | 0.0% | pump-fun 81%, 25% still trading, 2% names reused, median age 17 d, dev data for 0%, top-20 wallets 28% inside |
| 34 | 113 | 70.8% | 1,764 | 22.0 | pump-fun 92.0%, pumpswap 7.1%, meteora-damm-v2 0.9% | 1.8% | 0.0% | pump-fun 92%, 29% still trading, 2% names reused, median age 22 d, dev data for 0%, top-20 wallets 48% inside |
| 35 | 113 | 67.3% | 1,869 | 14.3 | pump-fun 72.6%, pumpswap 26.5%, raydium 0.9% | 1.8% | 1.8% | pump-fun 73%, 33% still trading, 2% names reused, median age 14 d, dev data for 2%, top-20 wallets 58% inside |
| 36 | 113 | 23.9% | 3,374 | 15.1 | pumpswap 83.2%, pump-fun 8.0%, meteora-damm-v2 7.1%, raydium 1.8% | 14.2% | 0.0% | pumpswap 83%, 76% still trading, 14% names reused, median age 15 d, dev data for 0%, top-20 wallets 13% inside |
| 37 | 109 | 69.7% | 1,637 | 14.3 | pump-fun 61.5%, pumpswap 36.7%, meteora-damm-v2 0.9%, meteora-dbc 0.9% | 1.8% | 0.0% | pump-fun 61%, 30% still trading, 2% names reused, median age 14 d, dev data for 0%, top-20 wallets 39% inside |
| 38 | 102 | 63.7% | 2,156 | 56.0 | pumpswap 36.3%, pump-fun 23.5%, meteora-dbc 19.6%, raydium 12.7%, +3 more | 3.9% | 3.9% | pumpswap 36%, 36% still trading, 4% names reused, median age 56 d, dev data for 4%, top-20 wallets 68% inside |
| 39 | 102 | 67.7% | 1,631 | 22.0 | pump-fun 48.0%, pumpswap 47.1%, raydium 2.9%, stonkfun 2.0% | 3.9% | 2.0% | pump-fun 48%, 32% still trading, 4% names reused, median age 22 d, dev data for 2%, top-20 wallets 51% inside |
| 40 | 101 | 68.3% | 1,625 | 16.2 | pump-fun 74.3%, pumpswap 25.7% | 2.0% | 1.0% | pump-fun 74%, 32% still trading, 2% names reused, median age 16 d, dev data for 1%, top-20 wallets 23% inside |
| 41 | 100 | 73.0% | 1,782 | 19.9 | pump-fun 60.0%, pumpswap 27.0%, raydium 4.0%, stonkfun 3.0%, +3 more | 6.0% | 0.0% | pump-fun 60%, 27% still trading, 6% names reused, median age 20 d, dev data for 0%, top-20 wallets 74% inside |
| 42 | 98 | 81.6% | 1,814 | 16.1 | pump-fun 74.5%, pumpswap 11.2%, raydium-launchlab 6.1%, meteora-dbc 3.1%, +3 more | 2.0% | 0.0% | pump-fun 74%, 18% still trading, 2% names reused, median age 16 d, dev data for 0%, top-20 wallets 17% inside |
| 43 | 98 | 68.4% | 1,658 | 12.5 | pump-fun 71.4%, pumpswap 18.4%, meteora-dbc 3.1%, raydium 2.0%, +4 more | 4.1% | 0.0% | pump-fun 71%, 32% still trading, 4% names reused, median age 12 d, dev data for 0%, top-20 wallets 70% inside |
| 44 | 98 | 76.5% | 13,656 | 20.1 | raydium-launchlab 49.0%, pump-fun 36.7%, pumpswap 11.2%, stonkfun 2.0%, +1 more | 6.1% | 3.1% | raydium-launchlab 49%, 23% still trading, 6% names reused, median age 20 d, dev data for 3%, top-20 wallets 53% inside |
| 45 | 96 | 72.9% | 1,779 | 35.2 | pump-fun 60.4%, pumpswap 30.2%, stonkfun 5.2%, raydium-launchlab 3.1%, +1 more | 3.1% | 2.1% | pump-fun 60%, 27% still trading, 3% names reused, median age 35 d, dev data for 2%, top-20 wallets 46% inside |
| 46 | 95 | 72.6% | 1,607 | 13.8 | pump-fun 84.2%, pumpswap 14.7%, stonkfun 1.1% | 4.2% | 0.0% | pump-fun 84%, 27% still trading, 4% names reused, median age 14 d, dev data for 0%, top-20 wallets 30% inside |
| 47 | 91 | 64.8% | 1,745 | 16.9 | pump-fun 74.7%, pumpswap 24.2%, stonkfun 1.1% | 2.2% | 0.0% | pump-fun 75%, 35% still trading, 2% names reused, median age 17 d, dev data for 0%, top-20 wallets 39% inside |
| 48 | 90 | 65.6% | 1,737 | 20.6 | pump-fun 88.9%, pumpswap 11.1% | 0.0% | 0.0% | pump-fun 89%, 34% still trading, 0% names reused, median age 21 d, dev data for 0%, top-20 wallets 40% inside |
| 49 | 89 | 56.2% | 2,109 | 30.1 | pump-fun 44.9%, pumpswap 20.2%, raydium-launchlab 11.2%, meteora-dbc 11.2%, +3 more | 0.0% | 0.0% | pump-fun 45%, 44% still trading, 0% names reused, median age 30 d, dev data for 0%, top-20 wallets 67% inside |
| 50 | 88 | 77.3% | 1,635 | 14.1 | pump-fun 81.8%, pumpswap 17.0%, raydium 1.1% | 6.8% | 1.1% | pump-fun 82%, 23% still trading, 7% names reused, median age 14 d, dev data for 1%, top-20 wallets 76% inside |
| 51 | 86 | 68.6% | 2,257 | 40.3 | pump-fun 31.4%, pumpswap 22.1%, raydium 18.6%, raydium-launchlab 12.8%, +4 more | 2.3% | 0.0% | pump-fun 31%, 31% still trading, 2% names reused, median age 40 d, dev data for 0%, top-20 wallets 65% inside |
| 52 | 83 | 77.1% | 1,984 | 32.2 | pumpswap 67.5%, pump-fun 27.7%, raydium 2.4%, stonkfun 2.4% | 6.0% | 2.4% | pumpswap 67%, 23% still trading, 6% names reused, median age 32 d, dev data for 2%, top-20 wallets 58% inside |
| 53 | 83 | 72.3% | 1,637 | 21.5 | pump-fun 66.3%, pumpswap 31.3%, raydium 2.4% | 4.8% | 0.0% | pump-fun 66%, 28% still trading, 5% names reused, median age 21 d, dev data for 0%, top-20 wallets 44% inside |
| 54 | 82 | 36.6% | 2,035 | 15.2 | pumpswap 93.9%, pump-fun 6.1% | 0.0% | 0.0% | pumpswap 94%, 63% still trading, 0% names reused, median age 15 d, dev data for 0%, top-20 wallets 14% inside |
| 55 | 81 | 69.1% | 1,693 | 19.1 | pump-fun 55.6%, pumpswap 43.2%, raydium 1.2% | 4.9% | 0.0% | pump-fun 56%, 31% still trading, 5% names reused, median age 19 d, dev data for 0%, top-20 wallets 57% inside |
| 56 | 81 | 82.7% | 1,673 | 17.0 | pump-fun 84.0%, pumpswap 12.3%, stonkfun 2.5%, meteora-damm-v2 1.2% | 2.5% | 0.0% | pump-fun 84%, 17% still trading, 2% names reused, median age 17 d, dev data for 0%, top-20 wallets 60% inside |
| 57 | 80 | 61.3% | 2,972 | 25.3 | pumpswap 28.8%, pump-fun 26.2%, raydium-launchlab 26.2%, raydium 12.5%, +3 more | 2.5% | 2.5% | pumpswap 29%, 39% still trading, 2% names reused, median age 25 d, dev data for 2%, top-20 wallets 37% inside |
| 58 | 76 | 71.0% | 1,845 | 19.8 | pump-fun 48.7%, pumpswap 27.6%, raydium-launchlab 6.6%, raydium 5.3%, +4 more | 0.0% | 1.3% | pump-fun 49%, 29% still trading, 0% names reused, median age 20 d, dev data for 1%, top-20 wallets 50% inside |
| 59 | 71 | 46.5% | 2,653 | 29.9 | pumpswap 47.9%, pump-fun 31.0%, raydium 8.5%, meteora-damm-v2 4.2%, +4 more | 8.5% | 0.0% | pumpswap 48%, 54% still trading, 8% names reused, median age 30 d, dev data for 0%, top-20 wallets 66% inside |
| 60 | 70 | 70.0% | 1,768 | 19.1 | pump-fun 87.1%, pumpswap 10.0%, meteora-dbc 1.4%, stonkfun 1.4% | 2.9% | 0.0% | pump-fun 87%, 30% still trading, 3% names reused, median age 19 d, dev data for 0%, top-20 wallets 30% inside |
| 61 | 69 | 68.1% | 1,785 | 15.4 | pump-fun 75.4%, pumpswap 23.2%, letsbonk-fun 1.4% | 2.9% | 0.0% | pump-fun 75%, 32% still trading, 3% names reused, median age 15 d, dev data for 0%, top-20 wallets 51% inside |
| 62 | 69 | 65.2% | 1,759 | 25.1 | pump-fun 59.4%, pumpswap 29.0%, raydium 7.2%, raydium-launchlab 2.9%, +1 more | 8.7% | 0.0% | pump-fun 59%, 35% still trading, 9% names reused, median age 25 d, dev data for 0%, top-20 wallets 55% inside |
| 63 | 69 | 82.6% | 1,737 | 22.3 | pump-fun 66.7%, meteora-dbc 13.0%, pumpswap 8.7%, raydium-launchlab 8.7%, +2 more | 0.0% | 0.0% | pump-fun 67%, 17% still trading, 0% names reused, median age 22 d, dev data for 0%, top-20 wallets 29% inside |
| 64 | 69 | 75.4% | 1,798 | 29.4 | pump-fun 75.4%, pumpswap 10.1%, stonkfun 4.3%, raydium 4.3%, +4 more | 5.8% | 1.5% | pump-fun 75%, 25% still trading, 6% names reused, median age 29 d, dev data for 1%, top-20 wallets 37% inside |
| 65 | 67 | 70.2% | 1,633 | 16.5 | pump-fun 58.2%, pumpswap 28.4%, raydium-launchlab 6.0%, meteora-damm-v2 3.0%, +3 more | 3.0% | 0.0% | pump-fun 58%, 30% still trading, 3% names reused, median age 16 d, dev data for 0%, top-20 wallets 57% inside |
| 66 | 66 | 66.7% | 2,103 | 56.2 | raydium-launchlab 50.0%, meteora-dbc 16.7%, pump-fun 10.6%, pumpswap 9.1%, +5 more | 0.0% | 1.5% | raydium-launchlab 50%, 33% still trading, 0% names reused, median age 56 d, dev data for 2%, top-20 wallets 79% inside |
| 67 | 65 | 61.5% | 1,775 | 54.5 | pumpswap 52.3%, pump-fun 33.8%, raydium 9.2%, stonkfun 3.1%, +1 more | 0.0% | 1.5% | pumpswap 52%, 38% still trading, 0% names reused, median age 54 d, dev data for 2%, top-20 wallets 58% inside |
| 68 | 65 | 63.1% | 1,819 | 32.9 | pump-fun 49.2%, pumpswap 30.8%, stonkfun 6.2%, raydium 4.6%, +3 more | 4.6% | 1.5% | pump-fun 49%, 37% still trading, 5% names reused, median age 33 d, dev data for 2%, top-20 wallets 57% inside |
| 69 | 65 | 76.9% | 1,619 | 29.6 | pump-fun 87.7%, pumpswap 12.3% | 3.1% | 0.0% | pump-fun 88%, 23% still trading, 3% names reused, median age 30 d, dev data for 0%, top-20 wallets 82% inside |
| 70 | 63 | 52.4% | 2,559 | 48.4 | pumpswap 50.8%, pump-fun 15.9%, meteora-dbc 14.3%, meteora-damm-v2 12.7%, +1 more | 12.7% | 4.8% | pumpswap 51%, 48% still trading, 13% names reused, median age 48 d, dev data for 5%, top-20 wallets 46% inside |
| 71 | 63 | 77.8% | 1,991 | 19.2 | pump-fun 76.2%, pumpswap 15.9%, stonkfun 4.8%, raydium 3.2% | 3.2% | 1.6% | pump-fun 76%, 22% still trading, 3% names reused, median age 19 d, dev data for 2%, top-20 wallets 48% inside |
| 72 | 61 | 77.0% | 2,660 | 13.6 | pump-fun 83.6%, pumpswap 11.5%, orca 4.9% | 19.7% | 0.0% | pump-fun 84%, 23% still trading, 20% names reused, median age 14 d, dev data for 0%, top-20 wallets 69% inside |
| 73 | 61 | 55.7% | 2,204 | 49.0 | pumpswap 67.2%, pump-fun 13.1%, raydium 9.8%, meteora-damm-v2 6.6%, +2 more | 8.2% | 0.0% | pumpswap 67%, 44% still trading, 8% names reused, median age 49 d, dev data for 0%, top-20 wallets 76% inside |
| 74 | 61 | 67.2% | 2,192 | 13.9 | pump-fun 55.7%, meteora-dbc 16.4%, pumpswap 14.8%, meteora-damm-v2 4.9%, +3 more | 6.6% | 0.0% | pump-fun 56%, 33% still trading, 7% names reused, median age 14 d, dev data for 0%, top-20 wallets 91% inside |
| 75 | 60 | 61.7% | 1,677 | 21.0 | pump-fun 76.7%, pumpswap 18.3%, stonkfun 3.3%, meteora-damm-v2 1.7% | 3.3% | 1.7% | pump-fun 77%, 38% still trading, 3% names reused, median age 21 d, dev data for 2%, top-20 wallets 79% inside |
| 76 | 60 | 76.7% | 2,596 | 57.2 | stonkfun 86.7%, raydium-launchlab 6.7%, pump-fun 5.0%, pumpswap 1.7% | 0.0% | 0.0% | stonkfun 87%, 23% still trading, 0% names reused, median age 57 d, dev data for 0%, top-20 wallets 25% inside |
| 77 | 60 | 66.7% | 1,952 | 35.2 | pumpswap 45.0%, pump-fun 23.3%, meteora-damm-v2 13.3%, raydium-launchlab 10.0%, +2 more | 3.3% | 0.0% | pumpswap 45%, 33% still trading, 3% names reused, median age 35 d, dev data for 0%, top-20 wallets 50% inside |
| 78 | 60 | 83.3% | 1,704 | 23.3 | pump-fun 63.3%, pumpswap 36.7% | 0.0% | 1.7% | pump-fun 63%, 17% still trading, 0% names reused, median age 23 d, dev data for 2%, top-20 wallets 65% inside |
| 79 | 60 | 68.3% | 1,636 | 15.6 | pump-fun 90.0%, pumpswap 6.7%, stonkfun 1.7%, letsbonk-fun 1.7% | 6.7% | 0.0% | pump-fun 90%, 32% still trading, 7% names reused, median age 16 d, dev data for 0%, top-20 wallets 62% inside |
| 80 | 59 | 78.0% | 1,645 | 11.5 | pump-fun 79.7%, pumpswap 16.9%, raydium 1.7%, stonkfun 1.7% | 3.4% | 5.1% | pump-fun 80%, 22% still trading, 3% names reused, median age 11 d, dev data for 5%, top-20 wallets 65% inside |
| 81 | 58 | 75.9% | 2,076 | 36.4 | pump-fun 86.2%, pumpswap 10.3%, stonkfun 3.4% | 10.3% | 10.3% | pump-fun 86%, 24% still trading, 10% names reused, median age 36 d, dev data for 10%, top-20 wallets 43% inside |
| 82 | 57 | 47.4% | 1,799 | 20.1 | pumpswap 36.8%, pump-fun 33.3%, raydium 14.0%, meteora-damm-v2 3.5%, +4 more | 0.0% | 0.0% | pumpswap 37%, 53% still trading, 0% names reused, median age 20 d, dev data for 0%, top-20 wallets 73% inside |
| 83 | 57 | 57.9% | 2,368 | 55.1 | meteora-damm-v2 47.4%, pump-fun 29.8%, pumpswap 12.3%, raydium 5.3%, +2 more | 0.0% | 1.8% | meteora-damm-v2 47%, 42% still trading, 0% names reused, median age 55 d, dev data for 2%, top-20 wallets 96% inside |
| 84 | 57 | 82.5% | 2,065 | 14.3 | pump-fun 75.4%, pumpswap 21.1%, stonkfun 3.5% | 0.0% | 1.8% | pump-fun 75%, 18% still trading, 0% names reused, median age 14 d, dev data for 2%, top-20 wallets 45% inside |
| 85 | 56 | 69.6% | 1,757 | 32.4 | pumpswap 55.4%, pump-fun 26.8%, raydium 12.5%, raydium-launchlab 3.6%, +1 more | 7.1% | 0.0% | pumpswap 55%, 30% still trading, 7% names reused, median age 32 d, dev data for 0%, top-20 wallets 61% inside |
| 86 | 56 | 60.7% | 1,855 | 55.6 | pumpswap 53.6%, pump-fun 33.9%, raydium 7.1%, stonkfun 3.6%, +1 more | 0.0% | 0.0% | pumpswap 54%, 39% still trading, 0% names reused, median age 56 d, dev data for 0%, top-20 wallets 12% inside |
| 87 | 55 | 61.8% | 2,198 | 26.2 | pump-fun 54.5%, pumpswap 29.1%, meteora-damm-v2 5.5%, meteora-dbc 3.6%, +3 more | 7.3% | 1.8% | pump-fun 55%, 38% still trading, 7% names reused, median age 26 d, dev data for 2%, top-20 wallets 35% inside |
| 88 | 55 | 54.5% | 1,673 | 22.3 | pump-fun 50.9%, pumpswap 47.3%, meteora-damm-v2 1.8% | 10.9% | 0.0% | pump-fun 51%, 45% still trading, 11% names reused, median age 22 d, dev data for 0%, top-20 wallets 86% inside |
| 89 | 54 | 75.9% | 1,862 | 24.2 | pump-fun 57.4%, pumpswap 25.9%, stonkfun 7.4%, raydium 3.7%, +3 more | 7.4% | 0.0% | pump-fun 57%, 24% still trading, 7% names reused, median age 24 d, dev data for 0%, top-20 wallets 41% inside |
| 90 | 54 | 72.2% | 1,731 | 15.5 | pump-fun 85.2%, pumpswap 9.3%, raydium 1.9%, stonkfun 1.9%, +1 more | 7.4% | 0.0% | pump-fun 85%, 28% still trading, 7% names reused, median age 16 d, dev data for 0%, top-20 wallets 64% inside |
| 91 | 54 | 77.8% | 1,664 | 19.3 | pump-fun 75.9%, pumpswap 22.2%, raydium 1.9% | 11.1% | 0.0% | pump-fun 76%, 22% still trading, 11% names reused, median age 19 d, dev data for 0%, top-20 wallets 76% inside |
| 92 | 54 | 87.0% | 1,669 | 14.1 | pump-fun 72.2%, pumpswap 16.7%, meteora-dbc 11.1% | 3.7% | 0.0% | pump-fun 72%, 13% still trading, 4% names reused, median age 14 d, dev data for 0%, top-20 wallets 62% inside |
| 93 | 53 | 73.6% | 1,802 | 14.2 | pump-fun 58.5%, pumpswap 22.6%, stonkfun 9.4%, raydium-launchlab 5.7%, +1 more | 7.5% | 1.9% | pump-fun 58%, 26% still trading, 8% names reused, median age 14 d, dev data for 2%, top-20 wallets 44% inside |
| 94 | 52 | 75.0% | 1,584 | 20.8 | pump-fun 90.4%, pumpswap 9.6% | 0.0% | 0.0% | pump-fun 90%, 25% still trading, 0% names reused, median age 21 d, dev data for 0%, top-20 wallets 23% inside |
| 95 | 52 | 78.8% | 2,011 | 47.2 | pumpswap 36.5%, pump-fun 30.8%, stonkfun 25.0%, raydium 7.7% | 0.0% | 0.0% | pumpswap 37%, 21% still trading, 0% names reused, median age 47 d, dev data for 0%, top-20 wallets 35% inside |
| 96 | 51 | 80.4% | 1,610 | 18.0 | pump-fun 78.4%, pumpswap 21.6% | 7.8% | 2.0% | pump-fun 78%, 20% still trading, 8% names reused, median age 18 d, dev data for 2%, top-20 wallets 57% inside |
| 97 | 51 | 52.9% | 2,286 | 37.2 | meteora-damm-v2 66.7%, pump-fun 19.6%, meteora 3.9%, meteora-dbc 3.9%, +3 more | 11.8% | 2.0% | meteora-damm-v2 67%, 47% still trading, 12% names reused, median age 37 d, dev data for 2%, top-20 wallets 92% inside |
| 98 | 51 | 70.6% | 1,869 | 22.0 | pump-fun 64.7%, pumpswap 33.3%, raydium-launchlab 2.0% | 0.0% | 0.0% | pump-fun 65%, 29% still trading, 0% names reused, median age 22 d, dev data for 0%, top-20 wallets 42% inside |
| 99 | 51 | 86.3% | 1,666 | 30.0 | pump-fun 58.8%, pumpswap 29.4%, stonkfun 5.9%, raydium-launchlab 3.9%, +1 more | 7.8% | 2.0% | pump-fun 59%, 14% still trading, 8% names reused, median age 30 d, dev data for 2%, top-20 wallets 86% inside |
| 100 | 50 | 62.0% | 1,630 | 25.1 | pump-fun 52.0%, pumpswap 34.0%, raydium 4.0%, raydium-launchlab 4.0%, +2 more | 12.0% | 0.0% | pump-fun 52%, 38% still trading, 12% names reused, median age 25 d, dev data for 0%, top-20 wallets 61% inside |
| 101 | 50 | 52.0% | 2,677 | 30.1 | pumpswap 48.0%, pump-fun 44.0%, raydium 6.0%, meteora-damm-v2 2.0% | 0.0% | 0.0% | pumpswap 48%, 48% still trading, 0% names reused, median age 30 d, dev data for 0%, top-20 wallets 48% inside |
| 102 | 49 | 67.3% | 2,167 | 40.4 | pump-fun 44.9%, pumpswap 36.7%, raydium 10.2%, stonkfun 6.1%, +1 more | 0.0% | 0.0% | pump-fun 45%, 33% still trading, 0% names reused, median age 40 d, dev data for 0%, top-20 wallets 59% inside |
| 103 | 49 | 73.5% | 1,618 | 15.0 | pump-fun 93.9%, pumpswap 6.1% | 0.0% | 0.0% | pump-fun 94%, 27% still trading, 0% names reused, median age 15 d, dev data for 0%, top-20 wallets 28% inside |
| 104 | 48 | 85.4% | 1,786 | 22.2 | pump-fun 60.4%, pumpswap 25.0%, stonkfun 6.2%, raydium 4.2%, +2 more | 8.3% | 0.0% | pump-fun 60%, 15% still trading, 8% names reused, median age 22 d, dev data for 0%, top-20 wallets 52% inside |
| 105 | 48 | 77.1% | 1,682 | 19.6 | pump-fun 60.4%, pumpswap 20.8%, raydium 8.3%, meteora-damm-v2 6.2%, +2 more | 8.3% | 0.0% | pump-fun 60%, 23% still trading, 8% names reused, median age 20 d, dev data for 0%, top-20 wallets 68% inside |
| 106 | 47 | 42.5% | 3,741 | 54.4 | pumpswap 59.6%, raydium 19.1%, meteora-dbc 6.4%, pump-fun 6.4%, +3 more | 4.3% | 4.3% | pumpswap 60%, 57% still trading, 4% names reused, median age 54 d, dev data for 4%, top-20 wallets 83% inside |
| 107 | 46 | 63.0% | 1,698 | 53.7 | pumpswap 47.8%, pump-fun 39.1%, raydium 10.9%, raydium-launchlab 2.2% | 4.3% | 0.0% | pumpswap 48%, 37% still trading, 4% names reused, median age 54 d, dev data for 0%, top-20 wallets 64% inside |
| 108 | 46 | 47.8% | 3,514 | 65.7 | raydium 41.3%, pumpswap 34.8%, pump-fun 13.0%, meteora-damm-v2 6.5%, +2 more | 0.0% | 2.2% | raydium 41%, 52% still trading, 0% names reused, median age 66 d, dev data for 2%, top-20 wallets 24% inside |
| 109 | 45 | 77.8% | 1,722 | 35.8 | pump-fun 48.9%, pumpswap 35.6%, raydium 6.7%, meteora-damm-v2 4.4%, +1 more | 4.4% | 0.0% | pump-fun 49%, 22% still trading, 4% names reused, median age 36 d, dev data for 0%, top-20 wallets 69% inside |
| 110 | 45 | 68.9% | 1,618 | 39.5 | pumpswap 73.3%, pump-fun 24.4%, meteora-damm-v2 2.2% | 8.9% | 0.0% | pumpswap 73%, 31% still trading, 9% names reused, median age 39 d, dev data for 0%, top-20 wallets 82% inside |
| 111 | 45 | 62.2% | 1,877 | 28.1 | pump-fun 53.3%, pumpswap 37.8%, meteora-damm-v2 4.4%, raydium 2.2%, +1 more | 0.0% | 0.0% | pump-fun 53%, 38% still trading, 0% names reused, median age 28 d, dev data for 0%, top-20 wallets 61% inside |
| 112 | 44 | 72.7% | 1,592 | 11.3 | pump-fun 84.1%, pumpswap 15.9% | 22.7% | 2.3% | pump-fun 84%, 27% still trading, 23% names reused, median age 11 d, dev data for 2%, top-20 wallets 93% inside |
| 113 | 44 | 86.4% | 1,628 | 10.2 | pump-fun 88.6%, pumpswap 9.1%, stonkfun 2.3% | 0.0% | 0.0% | pump-fun 89%, 14% still trading, 0% names reused, median age 10 d, dev data for 0%, top-20 wallets 17% inside |
| 114 | 43 | 69.8% | 1,944 | 15.9 | pump-fun 67.4%, pumpswap 16.3%, raydium 7.0%, raydium-launchlab 4.7%, +1 more | 0.0% | 2.3% | pump-fun 67%, 30% still trading, 0% names reused, median age 16 d, dev data for 2%, top-20 wallets 77% inside |
| 115 | 43 | 79.1% | 2,143 | 32.3 | pumpswap 48.8%, pump-fun 44.2%, raydium 2.3%, orca 2.3%, +1 more | 0.0% | 0.0% | pumpswap 49%, 21% still trading, 0% names reused, median age 32 d, dev data for 0%, top-20 wallets 17% inside |
| 116 | 42 | 85.7% | 1,614 | 13.0 | pump-fun 92.9%, pumpswap 7.1% | 4.8% | 0.0% | pump-fun 93%, 14% still trading, 5% names reused, median age 13 d, dev data for 0%, top-20 wallets 17% inside |
| 117 | 41 | 78.0% | 1,917 | 40.4 | pumpswap 43.9%, pump-fun 41.5%, raydium 9.8%, stonkfun 2.4%, +1 more | 4.9% | 0.0% | pumpswap 44%, 22% still trading, 5% names reused, median age 40 d, dev data for 0%, top-20 wallets 43% inside |
| 118 | 41 | 53.7% | 2,141 | 46.1 | pumpswap 36.6%, pump-fun 31.7%, raydium 12.2%, raydium-clmm 9.8%, +2 more | 4.9% | 0.0% | pumpswap 37%, 46% still trading, 5% names reused, median age 46 d, dev data for 0%, top-20 wallets 75% inside |
| 119 | 41 | 75.6% | 1,985 | 24.3 | pump-fun 61.0%, pumpswap 26.8%, raydium-launchlab 7.3%, stonkfun 4.9% | 4.9% | 2.4% | pump-fun 61%, 24% still trading, 5% names reused, median age 24 d, dev data for 2%, top-20 wallets 47% inside |
| 120 | 41 | 73.2% | 1,887 | 25.9 | pump-fun 53.7%, pumpswap 24.4%, stonkfun 9.8%, raydium-launchlab 4.9%, +3 more | 0.0% | 0.0% | pump-fun 54%, 27% still trading, 0% names reused, median age 26 d, dev data for 0%, top-20 wallets 33% inside |
| 121 | 40 | 75.0% | 1,871 | 28.3 | pump-fun 55.0%, pumpswap 27.5%, stonkfun 10.0%, raydium-launchlab 5.0%, +1 more | 0.0% | 5.0% | pump-fun 55%, 25% still trading, 0% names reused, median age 28 d, dev data for 5%, top-20 wallets 85% inside |
| 122 | 39 | 74.4% | 1,720 | 20.2 | pump-fun 48.7%, pumpswap 28.2%, raydium 12.8%, raydium-launchlab 5.1%, +2 more | 0.0% | 2.6% | pump-fun 49%, 26% still trading, 0% names reused, median age 20 d, dev data for 3%, top-20 wallets 33% inside |
| 123 | 38 | 84.2% | 143 | 9.0 | pump-fun 92.1%, pumpswap 5.3%, meteora-damm-v2 2.6% | 5.3% | 0.0% | pump-fun 92%, 16% still trading, 5% names reused, median age 9 d, dev data for 0%, top-20 wallets 10% inside |
| 124 | 37 | 54.0% | 1,904 | 28.4 | pumpswap 56.8%, pump-fun 24.3%, raydium 8.1%, meteora-damm-v2 5.4%, +2 more | 0.0% | 0.0% | pumpswap 57%, 46% still trading, 0% names reused, median age 28 d, dev data for 0%, top-20 wallets 83% inside |
| 125 | 37 | 73.0% | 1,785 | 14.0 | pump-fun 78.4%, pumpswap 16.2%, stonkfun 5.4% | 5.4% | 0.0% | pump-fun 78%, 27% still trading, 5% names reused, median age 14 d, dev data for 0%, top-20 wallets 73% inside |
| 126 | 36 | 77.8% | 2,314 | 27.9 | pump-fun 83.3%, pumpswap 5.6%, stonkfun 2.8%, meteora-damm-v2 2.8%, +2 more | 13.9% | 0.0% | pump-fun 83%, 22% still trading, 14% names reused, median age 28 d, dev data for 0%, top-20 wallets 34% inside |
| 127 | 36 | 63.9% | 1,723 | 17.4 | pump-fun 66.7%, pumpswap 30.6%, raydium 2.8% | 0.0% | 0.0% | pump-fun 67%, 36% still trading, 0% names reused, median age 17 d, dev data for 0%, top-20 wallets 48% inside |
| 128 | 36 | 94.4% | 1,571 | 12.1 | pump-fun 80.6%, pumpswap 16.7%, raydium-launchlab 2.8% | 0.0% | 0.0% | pump-fun 81%, 6% still trading, 0% names reused, median age 12 d, dev data for 0%, top-20 wallets 47% inside |
| 129 | 35 | 68.6% | 2,002 | 20.1 | pump-fun 42.9%, raydium-launchlab 17.1%, meteora-dbc 11.4%, meteora-damm-v2 8.6%, +3 more | 5.7% | 0.0% | pump-fun 43%, 31% still trading, 6% names reused, median age 20 d, dev data for 0%, top-20 wallets 33% inside |
| 130 | 34 | 47.1% | 4,238 | 39.6 | pumpswap 29.4%, meteora-damm-v2 26.5%, raydium 14.7%, pump-fun 14.7%, +3 more | 0.0% | 0.0% | pumpswap 29%, 53% still trading, 0% names reused, median age 40 d, dev data for 0%, top-20 wallets 61% inside |
| 131 | 34 | 73.5% | 1,806 | 12.9 | pump-fun 70.6%, pumpswap 23.5%, stonkfun 2.9%, letsbonk-fun 2.9% | 0.0% | 0.0% | pump-fun 71%, 26% still trading, 0% names reused, median age 13 d, dev data for 0%, top-20 wallets 38% inside |
| 132 | 34 | 61.8% | 1,838 | 43.6 | pumpswap 58.8%, pump-fun 32.4%, raydium 5.9%, stonkfun 2.9% | 0.0% | 2.9% | pumpswap 59%, 38% still trading, 0% names reused, median age 44 d, dev data for 3%, top-20 wallets 70% inside |
| 133 | 33 | 66.7% | 1,653 | 24.6 | pump-fun 69.7%, pumpswap 27.3%, raydium 3.0% | 0.0% | 0.0% | pump-fun 70%, 33% still trading, 0% names reused, median age 25 d, dev data for 0%, top-20 wallets 68% inside |
| 134 | 33 | 78.8% | 1,798 | 22.1 | pump-fun 54.5%, pumpswap 39.4%, raydium-launchlab 6.1% | 6.1% | 6.1% | pump-fun 55%, 21% still trading, 6% names reused, median age 22 d, dev data for 6%, top-20 wallets 46% inside |
| 135 | 31 | 35.5% | 3,241 | 29.0 | pumpswap 71.0%, pump-fun 9.7%, raydium 6.5%, meteora-damm-v2 3.2%, +3 more | 0.0% | 0.0% | pumpswap 71%, 65% still trading, 0% names reused, median age 29 d, dev data for 0%, top-20 wallets 68% inside |
| 136 | 31 | 77.4% | 1,637 | 43.2 | pump-fun 74.2%, pumpswap 25.8% | 0.0% | 0.0% | pump-fun 74%, 23% still trading, 0% names reused, median age 43 d, dev data for 0%, top-20 wallets 24% inside |
| 137 | 30 | 70.0% | 1,767 | 37.4 | pump-fun 43.3%, pumpswap 26.7%, raydium-launchlab 13.3%, meteora 6.7%, +3 more | 0.0% | 0.0% | pump-fun 43%, 30% still trading, 0% names reused, median age 37 d, dev data for 0%, top-20 wallets 49% inside |
| 138 | 30 | 66.7% | 1,579 | 16.9 | pump-fun 76.7%, pumpswap 16.7%, stonkfun 6.7% | 10.0% | 0.0% | pump-fun 77%, 33% still trading, 10% names reused, median age 17 d, dev data for 0%, top-20 wallets 90% inside |
| 139 | 29 | 65.5% | 1,697 | 36.9 | pump-fun 51.7%, pumpswap 34.5%, raydium 6.9%, stonkfun 3.4%, +1 more | 0.0% | 0.0% | pump-fun 52%, 34% still trading, 0% names reused, median age 37 d, dev data for 0%, top-20 wallets 35% inside |
| 140 | 29 | 48.3% | 1,758 | 15.3 | pump-fun 79.3%, pumpswap 20.7% | 0.0% | 0.0% | pump-fun 79%, 52% still trading, 0% names reused, median age 15 d, dev data for 0%, top-20 wallets 30% inside |
| 141 | 29 | 65.5% | 2,621 | 20.0 | pump-fun 48.3%, pumpswap 20.7%, bags-fm 13.8%, meteora-damm-v2 10.3%, +1 more | 17.2% | 0.0% | pump-fun 48%, 34% still trading, 17% names reused, median age 20 d, dev data for 0%, top-20 wallets 48% inside |
| 142 | 29 | 79.3% | 1,823 | 10.6 | pump-fun 93.1%, meteora-dbc 6.9% | 0.0% | 0.0% | pump-fun 93%, 21% still trading, 0% names reused, median age 11 d, dev data for 0%, top-20 wallets 82% inside |
| 143 | 28 | 53.6% | 1,891 | 24.2 | pumpswap 53.6%, pump-fun 32.1%, stonkfun 7.1%, bags-fm 7.1% | 14.3% | 3.6% | pumpswap 54%, 46% still trading, 14% names reused, median age 24 d, dev data for 4%, top-20 wallets 87% inside |
| 144 | 28 | 75.0% | 2,028 | 14.0 | pump-fun 82.1%, pumpswap 10.7%, raydium 3.6%, stonkfun 3.6% | 0.0% | 0.0% | pump-fun 82%, 25% still trading, 0% names reused, median age 14 d, dev data for 0%, top-20 wallets 21% inside |
| 145 | 27 | 48.1% | 2,465 | 19.0 | pump-fun 70.4%, pumpswap 14.8%, raydium-clmm 7.4%, raydium 3.7%, +1 more | 0.0% | 3.7% | pump-fun 70%, 52% still trading, 0% names reused, median age 19 d, dev data for 4%, top-20 wallets 71% inside |
| 146 | 27 | 74.1% | 1,708 | 10.9 | pump-fun 81.5%, pumpswap 14.8%, raydium-launchlab 3.7% | 0.0% | 0.0% | pump-fun 81%, 26% still trading, 0% names reused, median age 11 d, dev data for 0%, top-20 wallets 80% inside |
| 147 | 27 | 81.5% | 1,643 | 19.5 | pump-fun 70.4%, pumpswap 25.9%, raydium 3.7% | 14.8% | 0.0% | pump-fun 70%, 19% still trading, 15% names reused, median age 20 d, dev data for 0%, top-20 wallets 26% inside |
| 148 | 26 | 65.4% | 2,156 | 64.0 | pumpswap 50.0%, pump-fun 34.6%, raydium 11.5%, raydium-clmm 3.8% | 0.0% | 0.0% | pumpswap 50%, 35% still trading, 0% names reused, median age 64 d, dev data for 0%, top-20 wallets 60% inside |
| 149 | 26 | 57.7% | 1,731 | 25.1 | pump-fun 69.2%, pumpswap 30.8% | 0.0% | 0.0% | pump-fun 69%, 42% still trading, 0% names reused, median age 25 d, dev data for 0%, top-20 wallets 59% inside |
| 150 | 26 | 76.9% | 2,197 | 18.7 | pump-fun 46.2%, raydium-launchlab 26.9%, stonkfun 19.2%, pumpswap 3.8%, +1 more | 15.4% | 3.9% | pump-fun 46%, 23% still trading, 15% names reused, median age 19 d, dev data for 4%, top-20 wallets 84% inside |
| 151 | 26 | 88.5% | 1,609 | 11.5 | pump-fun 73.1%, pumpswap 19.2%, raydium-launchlab 3.8%, meteora-dbc 3.8% | 15.4% | 0.0% | pump-fun 73%, 12% still trading, 15% names reused, median age 12 d, dev data for 0%, top-20 wallets 60% inside |
| 152 | 25 | 64.0% | 2,037 | 21.4 | pump-fun 48.0%, pumpswap 36.0%, stonkfun 16.0% | 0.0% | 0.0% | pump-fun 48%, 36% still trading, 0% names reused, median age 21 d, dev data for 0%, top-20 wallets 36% inside |
| 153 | 25 | 72.0% | 1,724 | 11.5 | pump-fun 72.0%, pumpswap 24.0%, bags-fm 4.0% | 8.0% | 0.0% | pump-fun 72%, 28% still trading, 8% names reused, median age 12 d, dev data for 0%, top-20 wallets 70% inside |
| 154 | 24 | 66.7% | 1,653 | 30.6 | pump-fun 66.7%, pumpswap 16.7%, stonkfun 12.5%, raydium 4.2% | 0.0% | 0.0% | pump-fun 67%, 33% still trading, 0% names reused, median age 31 d, dev data for 0%, top-20 wallets 21% inside |
| 155 | 24 | 41.7% | 2,645 | 22.6 | pump-fun 79.2%, pumpswap 16.7%, stonkfun 4.2% | 0.0% | 0.0% | pump-fun 79%, 58% still trading, 0% names reused, median age 23 d, dev data for 0%, top-20 wallets 31% inside |
| 156 | 24 | 75.0% | 1,985 | 30.4 | pump-fun 58.3%, stonkfun 12.5%, pumpswap 12.5%, raydium 8.3%, +1 more | 8.3% | 0.0% | pump-fun 58%, 25% still trading, 8% names reused, median age 30 d, dev data for 0%, top-20 wallets 53% inside |
| 157 | 24 | 79.2% | 1,664 | 29.4 | pump-fun 70.8%, meteora-dbc 16.7%, raydium 8.3%, raydium-launchlab 4.2% | 0.0% | 8.3% | pump-fun 71%, 21% still trading, 0% names reused, median age 29 d, dev data for 8%, top-20 wallets 56% inside |
| 158 | 24 | 66.7% | 1,671 | 14.6 | pump-fun 58.3%, pumpswap 33.3%, stonkfun 8.3% | 0.0% | 4.2% | pump-fun 58%, 33% still trading, 0% names reused, median age 15 d, dev data for 4%, top-20 wallets 22% inside |
| 159 | 23 | 87.0% | 2,166 | 19.1 | pump-fun 43.5%, raydium-launchlab 26.1%, pumpswap 21.7%, bags-fm 8.7% | 0.0% | 0.0% | pump-fun 43%, 13% still trading, 0% names reused, median age 19 d, dev data for 0%, top-20 wallets 54% inside |
| 160 | 22 | 72.7% | 1,642 | 30.7 | pump-fun 77.3%, pumpswap 22.7% | 9.1% | 0.0% | pump-fun 77%, 27% still trading, 9% names reused, median age 31 d, dev data for 0%, top-20 wallets 79% inside |
| 161 | 22 | 77.3% | 1,619 | 15.4 | pump-fun 100.0% | 0.0% | 0.0% | pump-fun 100%, 23% still trading, 0% names reused, median age 15 d, dev data for 0%, top-20 wallets 43% inside |
| 162 | 21 | 76.2% | 1,619 | 11.7 | pump-fun 100.0% | 0.0% | 0.0% | pump-fun 100%, 24% still trading, 0% names reused, median age 12 d, dev data for 0%, top-20 wallets 70% inside |
| 163 | 21 | 95.2% | 1,660 | 14.4 | pump-fun 76.2%, pumpswap 14.3%, raydium 4.8%, stonkfun 4.8% | 0.0% | 0.0% | pump-fun 76%, 5% still trading, 0% names reused, median age 14 d, dev data for 0%, top-20 wallets 45% inside |
| 164 | 21 | 52.4% | 2,410 | 13.5 | pump-fun 57.1%, pumpswap 23.8%, bags-fm 4.8%, raydium-launchlab 4.8%, +2 more | 0.0% | 0.0% | pump-fun 57%, 48% still trading, 0% names reused, median age 14 d, dev data for 0%, top-20 wallets 63% inside |
| 165 | 21 | 76.2% | 1,594 | 24.1 | pump-fun 100.0% | 9.5% | 4.8% | pump-fun 100%, 24% still trading, 10% names reused, median age 24 d, dev data for 5%, top-20 wallets 14% inside |
| 166 | 21 | 85.7% | 1,655 | 24.1 | pump-fun 76.2%, pumpswap 23.8% | 0.0% | 0.0% | pump-fun 76%, 14% still trading, 0% names reused, median age 24 d, dev data for 0%, top-20 wallets 58% inside |
| 167 | 20 | 70.0% | 2,093 | 28.5 | pump-fun 60.0%, pumpswap 25.0%, meteora-damm-v2 10.0%, meteora-dbc 5.0% | 0.0% | 0.0% | pump-fun 60%, 30% still trading, 0% names reused, median age 28 d, dev data for 0%, top-20 wallets 54% inside |
| 168 | 20 | 85.0% | 1,648 | 16.3 | pump-fun 70.0%, pumpswap 15.0%, stonkfun 15.0% | 25.0% | 0.0% | pump-fun 70%, 15% still trading, 25% names reused, median age 16 d, dev data for 0%, top-20 wallets 64% inside |
| 169 | 20 | 70.0% | 1,591 | 10.1 | pump-fun 90.0%, pumpswap 10.0% | 10.0% | 0.0% | pump-fun 90%, 30% still trading, 10% names reused, median age 10 d, dev data for 0%, top-20 wallets 33% inside |
| 170 | 20 | 65.0% | 1,719 | 45.3 | pumpswap 45.0%, pump-fun 40.0%, meteora-damm-v2 10.0%, stonkfun 5.0% | 0.0% | 0.0% | pumpswap 45%, 35% still trading, 0% names reused, median age 45 d, dev data for 0%, top-20 wallets 15% inside |
| 171 | 20 | 75.0% | 1,860 | 14.1 | pump-fun 55.0%, pumpswap 40.0%, meteora-dbc 5.0% | 0.0% | 0.0% | pump-fun 55%, 25% still trading, 0% names reused, median age 14 d, dev data for 0%, top-20 wallets 41% inside |
| 172 | 20 | 75.0% | 1,669 | 19.2 | pump-fun 55.0%, pumpswap 40.0%, raydium-launchlab 5.0% | 0.0% | 0.0% | pump-fun 55%, 25% still trading, 0% names reused, median age 19 d, dev data for 0%, top-20 wallets 53% inside |
| 173 | 20 | 80.0% | 1,617 | 11.9 | pump-fun 85.0%, pumpswap 10.0%, raydium 5.0% | 0.0% | 0.0% | pump-fun 85%, 20% still trading, 0% names reused, median age 12 d, dev data for 0%, top-20 wallets 17% inside |

## 3. Confidence per core

Still together at C = 250 / 1,000 = the largest number of the core's tokens in one single 5+ core at that cutoff, divided by the core's size (data/derived/sensitivity_cores.parquet). high: both 95%+; medium: the lower of the two 80% to under 95%; low: otherwise.

All 136 cores: high 124, medium 4, low 8. Cores with 20+ tokens: high 76, medium 3, low 4.
Check: for the unchanged cores among the 30 largest, the shares equal the 'still together' table in maprefine.md.

**Core 2 merged into core 1.** Its 1,707 tokens now have stable_core_id = 1 and one sub-core of their own; core ids were not renumbered; core 2's row was removed from cores.parquet. merged_into is null in every remaining row (the only merged core, 2, has no row); core 1's absorbed_core_ids = '2' and the sub-core's former_core_id = 2 record the merge. Core 1's statistics, label, centre and confidence were recomputed on the merged set of 21,770 tokens with the same functions as before (r3_core_outcomes.stats / label; still-together on the merged set).

| core 1 | before (20,063 tokens) | after (merged) |
|---|---|---|
| tokens | 20063 | 21770 |
| zero 24h volume | 67.3% | 66.4% |
| still trading | 32.7% | 33.6% |
| median reserve (USD) | 1,769 | 1,734 |
| median age (days) | 25.42 | 25.97 |
| top DEX | pump-fun | pump-fun |
| top DEX share | 59.4% | 56.0% |
| names reused | 42.7% | 42.6% |
| token-info coverage | 1.0% | 1.3% |
| distinct devs (covered tokens) | 155 | 192 |
| top-3 dev share | 3.4% | 3.1% |
| top-20 wallets inside | 97.4% | 97.0% |
| label | pump-fun 59%, 33% still trading, 43% names reused, median age 25 d, dev data for 1%, top-20 wallets 97% inside | pump-fun 56%, 34% still trading, 43% names reused, median age 26 d, dev data for 1%, top-20 wallets 97% inside |
| confidence (shares at 250 / 1,000) | | high (98.0% / 99.5%) |

Every core:

| core | tokens | at 250: share | core (size) | at 1,000: share | core (size) | confidence |
|---|---|---|---|---|---|---|
| 1 | 21,770 | 98.0% | 1 (21,501) | 99.5% | 1 (22,254) | high |
| 3 | 1,689 | 100.0% | 2 (1,689) | 100.0% | 2 (1,689) | high |
| 4 | 1,646 | 99.2% | 3 (1,634) | 99.6% | 3 (1,640) | high |
| 5 | 1,505 | 100.0% | 4 (1,505) | 100.0% | 4 (1,505) | high |
| 6 | 1,095 | 99.7% | 5 (1,094) | 99.9% | 5 (1,097) | high |
| 7 | 723 | 87.0% | 6 (830) | 69.8% | 6 (839) | low |
| 8 | 700 | 100.0% | 7 (700) | 100.0% | 7 (700) | high |
| 9 | 521 | 100.0% | 8 (521) | 100.0% | 8 (521) | high |
| 10 | 505 | 100.0% | 9 (505) | 100.0% | 9 (505) | high |
| 11 | 495 | 100.0% | 10 (495) | 100.0% | 10 (495) | high |
| 12 | 493 | 99.8% | 11 (493) | 100.0% | 11 (494) | high |
| 13 | 489 | 100.0% | 12 (489) | 100.0% | 12 (489) | high |
| 14 | 487 | 100.0% | 13 (487) | 100.0% | 13 (487) | high |
| 15 | 476 | 100.0% | 14 (476) | 100.0% | 14 (476) | high |
| 16 | 417 | 100.0% | 15 (417) | 100.0% | 15 (417) | high |
| 17 | 409 | 100.0% | 16 (409) | 100.0% | 16 (409) | high |
| 18 | 375 | 100.0% | 18 (375) | 100.0% | 17 (375) | high |
| 19 | 371 | 98.4% | 17 (392) | 84.9% | 6 (839) | medium |
| 20 | 363 | 100.0% | 19 (363) | 100.0% | 18 (363) | high |
| 21 | 356 | 100.0% | 20 (356) | 100.0% | 19 (356) | high |
| 22 | 297 | 100.0% | 21 (297) | 100.0% | 20 (297) | high |
| 23 | 291 | 100.0% | 22 (291) | 100.0% | 21 (291) | high |
| 24 | 262 | 100.0% | 23 (262) | 100.0% | 22 (262) | high |
| 25 | 257 | 100.0% | 24 (257) | 100.0% | 23 (257) | high |
| 26 | 242 | 100.0% | 25 (242) | 100.0% | 24 (242) | high |
| 27 | 227 | 100.0% | 26 (227) | 100.0% | 25 (227) | high |
| 28 | 226 | 100.0% | 27 (226) | 100.0% | 26 (226) | high |
| 29 | 225 | 100.0% | 28 (225) | 100.0% | 27 (225) | high |
| 30 | 225 | 100.0% | 29 (225) | 100.0% | 28 (225) | high |
| 31 | 222 | 100.0% | 30 (222) | 100.0% | 29 (222) | high |
| 32 | 218 | 100.0% | 31 (218) | 100.0% | 30 (218) | high |
| 33 | 215 | 100.0% | 32 (215) | 100.0% | 31 (215) | high |
| 34 | 204 | 100.0% | 33 (204) | 100.0% | 32 (204) | high |
| 35 | 190 | 100.0% | 34 (190) | 100.0% | 34 (190) | high |
| 36 | 186 | 100.0% | 35 (186) | 100.0% | 35 (186) | high |
| 37 | 184 | 99.5% | 36 (184) | 99.5% | 33 (193) | high |
| 38 | 176 | 100.0% | 37 (176) | 100.0% | 36 (176) | high |
| 39 | 169 | 100.0% | 38 (169) | 100.0% | 37 (169) | high |
| 40 | 156 | 100.0% | 39 (156) | 100.0% | 39 (156) | high |
| 41 | 152 | 100.0% | 40 (153) | 100.0% | 40 (152) | high |
| 42 | 147 | 100.0% | 41 (147) | 100.0% | 41 (147) | high |
| 43 | 145 | 100.0% | 42 (145) | 100.0% | 42 (145) | high |
| 44 | 144 | 100.0% | 43 (144) | 100.0% | 43 (144) | high |
| 45 | 143 | 100.0% | 44 (143) | 100.0% | 44 (143) | high |
| 46 | 142 | 100.0% | 45 (142) | 100.0% | 45 (142) | high |
| 47 | 142 | 98.6% | 6 (830) | 90.1% | 1 (22,254) | medium |
| 48 | 140 | 100.0% | 46 (140) | 100.0% | 46 (140) | high |
| 49 | 138 | 100.0% | 47 (138) | 100.0% | 47 (138) | high |
| 50 | 135 | 100.0% | 48 (135) | 100.0% | 48 (135) | high |
| 51 | 132 | 100.0% | 49 (132) | 100.0% | 49 (132) | high |
| 52 | 114 | 100.0% | 50 (114) | 100.0% | 51 (114) | high |
| 53 | 111 | 100.0% | 51 (111) | 100.0% | 52 (111) | high |
| 54 | 103 | 68.0% | 60 (82) | 58.2% | 50 (131) | low |
| 55 | 101 | 100.0% | 52 (101) | 100.0% | 53 (101) | high |
| 56 | 98 | 100.0% | 53 (98) | 100.0% | 54 (98) | high |
| 57 | 96 | 100.0% | 54 (96) | 100.0% | 55 (96) | high |
| 58 | 90 | 100.0% | 56 (90) | 100.0% | 56 (90) | high |
| 59 | 89 | 100.0% | 55 (91) | 100.0% | 57 (89) | high |
| 60 | 88 | 100.0% | 57 (88) | 100.0% | 58 (88) | high |
| 61 | 87 | 100.0% | 58 (87) | 100.0% | 59 (87) | high |
| 62 | 86 | 100.0% | 59 (86) | 100.0% | 60 (86) | high |
| 63 | 86 | 40.7% | 72 (35) | 66.3% | 50 (131) | low |
| 64 | 79 | 100.0% | 61 (79) | 100.0% | 61 (79) | high |
| 65 | 79 | 100.0% | 1 (21,501) | 100.0% | 62 (79) | high |
| 66 | 75 | 100.0% | 62 (75) | 100.0% | 63 (75) | high |
| 67 | 75 | 100.0% | 63 (75) | 100.0% | 38 (163) | high |
| 68 | 73 | 100.0% | 64 (73) | 100.0% | 38 (163) | high |
| 69 | 64 | 90.6% | 65 (64) | 92.2% | 64 (60) | medium |
| 70 | 48 | 100.0% | 66 (48) | 100.0% | 67 (48) | high |
| 71 | 46 | 100.0% | 67 (46) | 100.0% | 68 (46) | high |
| 72 | 45 | 100.0% | 68 (45) | 100.0% | 69 (45) | high |
| 73 | 41 | 100.0% | 69 (41) | 100.0% | 65 (56) | high |
| 74 | 41 | 100.0% | 70 (41) | 100.0% | 70 (41) | high |
| 75 | 36 | 100.0% | 71 (36) | 100.0% | 73 (36) | high |
| 76 | 34 | 100.0% | 74 (34) | 100.0% | 74 (35) | high |
| 77 | 32 | 100.0% | 76 (32) | 96.9% | 76 (32) | high |
| 78 | 32 | 100.0% | 77 (32) | 100.0% | 77 (32) | high |
| 79 | 29 | 100.0% | 6 (830) | 100.0% | 72 (39) | high |
| 80 | 29 | 100.0% | 1 (21,501) | 100.0% | 78 (29) | high |
| 81 | 23 | 100.0% | 79 (23) | 100.0% | 79 (23) | high |
| 82 | 23 | 65.2% | 75 (34) | 100.0% | 1 (22,254) | low |
| 83 | 22 | 100.0% | 80 (22) | 100.0% | 80 (22) | high |
| 84 | 20 | 100.0% | 81 (20) | 100.0% | 81 (20) | high |
| 85 | 17 | 100.0% | 84 (17) | 100.0% | 84 (17) | high |
| 86 | 16 | 100.0% | 85 (16) | 100.0% | 83 (17) | high |
| 87 | 15 | 100.0% | 86 (15) | 100.0% | 65 (56) | high |
| 88 | 15 | 100.0% | 87 (15) | 100.0% | 38 (163) | high |
| 89 | 14 | 100.0% | 82 (17) | 100.0% | 86 (14) | high |
| 90 | 14 | 100.0% | 88 (14) | 100.0% | 87 (14) | high |
| 91 | 13 | 100.0% | 89 (13) | 100.0% | 88 (13) | high |
| 92 | 12 | 100.0% | 91 (12) | 100.0% | 90 (12) | high |
| 93 | 11 | 100.0% | 93 (11) | 100.0% | 91 (11) | high |
| 94 | 11 | 100.0% | 95 (11) | 100.0% | 92 (11) | high |
| 95 | 11 | 100.0% | 96 (11) | 100.0% | 93 (11) | high |
| 96 | 11 | 100.0% | 97 (11) | 100.0% | 94 (11) | high |
| 97 | 10 | 100.0% | 98 (10) | 100.0% | 95 (10) | high |
| 98 | 10 | 100.0% | 99 (10) | 90.0% | 96 (10) | medium |
| 99 | 10 | 100.0% | 100 (10) | 100.0% | 97 (10) | high |
| 100 | 10 | 100.0% | 101 (10) | 100.0% | 98 (10) | high |
| 101 | 9 | 100.0% | 103 (9) | 100.0% | 99 (9) | high |
| 102 | 9 | 100.0% | 104 (9) | 100.0% | 100 (9) | high |
| 103 | 9 | 100.0% | 1 (21,501) | 55.6% | 1 (22,254) | low |
| 104 | 9 | 100.0% | 107 (9) | 100.0% | 101 (9) | high |
| 105 | 8 | 100.0% | 108 (8) | 100.0% | 102 (8) | high |
| 106 | 8 | 100.0% | 6 (830) | 100.0% | 103 (8) | high |
| 107 | 8 | 62.5% | 127 (5) | 100.0% | 105 (8) | low |
| 108 | 8 | 100.0% | 109 (8) | 100.0% | 106 (8) | high |
| 109 | 8 | 100.0% | 110 (8) | 100.0% | 107 (8) | high |
| 110 | 8 | 100.0% | 111 (8) | 100.0% | 108 (8) | high |
| 111 | 8 | 100.0% | 113 (8) | 100.0% | 109 (8) | high |
| 112 | 8 | 100.0% | 114 (8) | 100.0% | 110 (8) | high |
| 113 | 7 | 71.4% | 133 (5) | 100.0% | 112 (7) | low |
| 114 | 6 | 100.0% | 115 (6) | 100.0% | 113 (6) | high |
| 115 | 6 | 100.0% | 116 (6) | 100.0% | 114 (6) | high |
| 116 | 6 | 100.0% | 117 (6) | 100.0% | 115 (6) | high |
| 117 | 6 | 100.0% | 119 (6) | 100.0% | 116 (6) | high |
| 118 | 6 | 100.0% | 120 (6) | 33.3% | 1 (22,254) | low |
| 119 | 6 | 100.0% | 121 (6) | 100.0% | 117 (6) | high |
| 120 | 6 | 100.0% | 122 (6) | 100.0% | 118 (6) | high |
| 121 | 6 | 100.0% | 123 (6) | 100.0% | 119 (6) | high |
| 122 | 6 | 100.0% | 124 (6) | 100.0% | 120 (6) | high |
| 123 | 6 | 100.0% | 125 (6) | 100.0% | 121 (6) | high |
| 124 | 5 | 100.0% | 126 (5) | 100.0% | 122 (5) | high |
| 125 | 5 | 100.0% | 128 (5) | 100.0% | 123 (5) | high |
| 126 | 5 | 100.0% | 130 (5) | 100.0% | 125 (5) | high |
| 127 | 5 | 100.0% | 131 (5) | 100.0% | 126 (5) | high |
| 128 | 5 | 100.0% | 1 (21,501) | 100.0% | 127 (5) | high |
| 129 | 5 | 100.0% | 132 (5) | 100.0% | 128 (5) | high |
| 130 | 5 | 100.0% | 1 (21,501) | 100.0% | 129 (5) | high |
| 131 | 5 | 100.0% | 134 (5) | 100.0% | 130 (5) | high |
| 132 | 5 | 100.0% | 135 (5) | 100.0% | 131 (5) | high |
| 133 | 5 | 100.0% | 136 (5) | 100.0% | 132 (5) | high |
| 134 | 5 | 100.0% | 138 (5) | 100.0% | 134 (5) | high |
| 135 | 5 | 100.0% | 139 (5) | 100.0% | 135 (5) | high |
| 136 | 5 | 100.0% | 140 (5) | 100.0% | 136 (5) | high |
| 137 | 5 | 100.0% | 141 (5) | 100.0% | 137 (5) | high |

Sub-core confidence: not computed and not in subcores.parquet. Sub-cores were built only at cutoff 500, so there is nothing at 250 or 1,000 to compare them with; their stability over seeds is what defines them (8 of 10 runs).

## Pictures and files

- research/map_by_subcore.png: area of core 1, coloured by the new sub_core_id (8 largest coloured, 9+ one neutral, core 1 tokens in no stable sub-core lighter grey, tokens outside core 1 dark grey, 30 largest numbered).
- research/map_by_core.png and research/map_by_crowd.png re-rendered from the updated tokens.parquet (core 2 now drawn as core 1); layout unchanged.
- data/derived/tokens.parquet (50,000 rows): token_address, name, x, y, linked, stable_core_id, stable_group_size, best_run_community_id, best_run_community_size, hub_group, creation_time, dex, vol24_usd, reserve_usd, stable_core_id_v1, hub_group_v1, best_run_community_id_v1, sub_core_id, sub_core_id_v1
- data/derived/cores.parquet (136 rows): core_id, label, tokens, share_zero_vol24, share_traded_24h, vol24_missing, median_reserve_usd, median_age_days, created_earliest, created_latest, dex_mix, top_dex, top_dex_share, n_dex, share_name_repeated, token_info_tokens, token_info_coverage, dev_lookup_full, distinct_dev_addresses, share_with_dev_address, top3_dev_share, top_dev_tokens, top20_wallets, top20_wallet_inside_share, main_v1_core, has_sub_cores, centre_x, centre_y, confidence, confidence_share_c250, confidence_share_c1000, merged_into, absorbed_core_ids
- data/derived/subcores.parquet (354 rows): sub_core_id, parent_core_id, label, tokens, share_zero_vol24, share_traded_24h, vol24_missing, median_reserve_usd, median_age_days, created_earliest, created_latest, dex_mix, top_dex, top_dex_share, n_dex, share_name_repeated, token_info_tokens, token_info_coverage, dev_lookup_full, distinct_dev_addresses, share_with_dev_address, top3_dev_share, top_dev_tokens, top20_wallets, top20_wallet_inside_share, former_core_id, centre_x, centre_y
- also: data/derived/stable_subcores.npz (10 runs at resolution 8 and the stable ids), r7.json, r8.json, r9.json, token_info_calls_refine2.json

## Problems

1. The 10 runs at resolution 8 were re-run (not saved before); reproduction checked on the best run (ARI 1.0).
2. 'merged_into ... null except where noted' with core 2's row removed: no remaining row is merged, so merged_into is null everywhere; the merge is recorded in absorbed_core_ids (core 1) and former_core_id (subcores.parquet).
3. Core 1's developer columns after the merge use cached token info only (no new lookups for core 1).
4. Confidence uses the cutoff-250 and cutoff-1,000 cores as built in maprefine.md (communities defining hubs = previous best run, seed 8).
5. sub_core_id now refers to stable sub-cores; 2,014 core-1 tokens are in no stable sub-core of 5+ and have a null sub_core_id.

Runtime and peak memory (peak working set of the step's main process):

| step | seconds | peak MB | finished (UTC) |
|---|---|---|---|
| r7_lookups | 1109.6 | 483.9 | 2026-12-03 22:53:39 UTC |
| r8_stable_subcores | 24.4 | 411.1 | 2026-12-03 22:35:51 UTC |
| r9_confidence | 5.1 | 539.7 | 2026-12-03 22:53:53 UTC |
