## 3. Out-of-time test

Scripts: analysis/p3_common.py, p3_build.py, p3_compare.py. Outputs: data/derived/oot/ (split.npz, hubs_train.npz, links_train.npz, communities_train.npz, test_tokens.parquet, build.json, proof3.json, runlog.json). No API calls. Seeds: link-count sampling 7; Louvain 0-9; bootstrap 42 (2,000 resamples).

### Split

| | tokens | created (UTC) |
|---|---|---|
| training (created before 2026-11-02 00:00 UTC) | 27,834 | 2026-09-03 00:25 to 2026-11-01 23:44 |
| test (created on or after it; age at T0 7.0 to 30.0 days) | 22,166 | 2026-11-02 00:00 to 2026-11-25 00:18 |

### Training-only map

Cutoffs scaled to training tokens: part 1 = more than 278.34 tokens (1%), part 1 exception community under 1,391.7 tokens (5%), part 2 = 20 to 278.34 tokens. k = training tokens per wallet. Kept wallets on more than 500 training tokens: 92.

| | value |
|---|---|
| First pass: hubs (kept wallets on more than 1% of training tokens) | 175 |
| First pass: links (estimated beforehand 2,030,969, 95% CI 1,972,718 to 2,089,221) | 2,072,862 |
| First pass: best run seed (communities for the hub rule) | 1 |
| Part 1 hubs | 152 |
| Part 1 exception (not hubs) | 23 |
| Part 2 hubs | 142 |
| **Hubs** | **294** |
| Hubs that are also full-run v2 hubs | 259 (full-run v2 hubs on training tokens: 346) |
| Estimated links (5,000 sampled tokens) | 2,114,733 (95% CI 2,054,063 to 2,175,402); stop line 8,000,000 |
| **Links** | **2,155,589** |
| Training tokens with no link | 3,007 |
| Best run seed / pairwise ARI over 10 runs (mean, min) | 9 / 0.9922, 0.9819 |
| **Stable cores (5+ tokens)** | **83** (54 with 20+) |
| **Training tokens in cores** | **24,598** (88.4%) |
| 10 largest cores | 8,904, 1,689, 1,505, 1,081, 872, 746, 672, 517, 494, 476 |
| ARI with the full-run cores on the same training tokens (tokens in a core in either) | 0.954 |

### Matching test tokens to training cores

| | tokens |
|---|---|
| Test tokens | 22,166 |
| with at least one kept non-hub wallet | 22,147 |
| **Matched** (3+ wallets shared with one training core) | **18,627** (84.0%) |
| **Unmatched** | **3,539** |
| unmatched with 1-2 wallets shared with their best core / with 0 | 2,439 / 1,100 |
| matched: median / max wallets shared with the best core | 31 / 88 |
| matched with 3+ wallets in 2 or more cores | 12,874 |
| matched whose best core is core 1 (8,904 training tokens) | 13,716 |
| distinct best cores among matched | 40 |
| matched if the full-run v2 hubs are also removed (reference) | 18,264 (matched both ways 18,264; same best core 18,246) |
| kept non-hub wallet entries on test tokens / of those, wallet also on a training token | 1,024,827 / 586,129 |
| kept non-hub wallets per test token, matched: p25 / median / p75 | 45 / 50 / 67 (under 10: 895) |
| kept non-hub wallets per test token, unmatched: p25 / median / p75 | 2 / 4 / 47 (under 10: 2,430) |

Best cores of matched tokens (10 most common): core 1 (8,904 training tokens): 13,716, core 20 (241 training tokens): 1,575, core 6 (746 training tokens): 999, core 5 (872 training tokens): 680, core 28 (206 training tokens): 283, core 26 (215 training tokens): 272, core 39 (100 training tokens): 257, core 64 (10 training tokens): 214, core 14 (406 training tokens): 146, core 54 (20 training tokens): 126.

Three most common best cores per age bin: 7-10: core 1 2,850, core 6 390, core 5 141; 10-15: core 1 4,461, core 6 325, core 5 115; 15-20: core 1 2,799, core 6 142, core 5 65; 20-25: core 1 2,065, core 6 83, core 5 68; 25-30: core 1 1,541, core 20 1,433, core 5 291.

| age at T0 (days) | test tokens | matched | unmatched | share matched |
|---|---|---|---|---|
| 7-10 | 4,771 | 3,569 | 1,202 | 74.8% |
| 10-15 | 6,179 | 5,053 | 1,126 | 81.8% |
| 15-20 | 3,541 | 3,069 | 472 | 86.7% |
| 20-25 | 2,844 | 2,346 | 498 | 82.5% |
| 25-30 | 4,831 | 4,590 | 241 | 95.0% |
| all | 22,166 | 18,627 | 3,539 | 84.0% |

### Matched vs unmatched: outcomes

Raw daily candles, listing + second pool summed per UTC day, days up to and including 2026-12-01; the 2026-11-25 day dropped when under $1 (5,983 test tokens). Medians for days and volumes, shares for the rest; 95% ranges from 2,000 resamples of tokens within each group and bin. Age-adjusted difference = bin differences weighted by test tokens per bin (7-10: 4,771, 10-15: 6,179, 15-20: 3,541, 20-25: 2,844, 25-30: 4,831). Test tokens with no SOL/USDC/USDT-side liquidity value (counted as not above $100): 4,469.

Overall:

| measure | matched (95% range) | unmatched (95% range) | pooled difference (95% range) | age-adjusted difference (95% range) |
|---|---|---|---|---|
| Days with $1+ of trading (median) | 3 (3 to 3) | 2 (2 to 2) | +1 (+1 to +1) | +1.49 (+1.33 to +1.62) |
| Share with a $1+ day starting 72 h or more after creation | 68.8% (68.1% to 69.4%) | 59.4% (57.8% to 61.0%) | +9.4 pp (+7.7 pp to +11.1 pp) | +3.1 pp (+1.5 pp to +4.8 pp) |
| First-24h volume, USD (median) | $12,302 ($11,768 to $12,996) | $85.85 ($75.44 to $96.53) | +$12,216 (+$11,682 to +$12,905) | +$14,854 (+$14,117 to +$15,676) |
| Lifetime volume, USD (median) | $14,404 ($13,807 to $14,978) | $135 ($121 to $148) | +$14,269 (+$13,671 to +$14,845) | +$17,411 (+$16,654 to +$18,394) |
| Share with quote-side liquidity above $100 | 18.7% (18.2% to 19.3%) | 4.7% (4.0% to 5.4%) | +14.0 pp (+13.1 pp to +14.9 pp) | +13.7 pp (+12.7 pp to +14.7 pp) |

Days with $1+ of trading (median):

| age (days) | matched n | unmatched n | matched (95% range) | unmatched (95% range) | difference (95% range) |
|---|---|---|---|---|---|
| 7-10 | 3,569 | 1,202 | 2 (2 to 2) | 2 (2 to 2) | +0 (+0 to +0) |
| 10-15 | 5,053 | 1,126 | 4 (4 to 4) | 2 (2 to 2) | +2 (+2 to +2) |
| 15-20 | 3,069 | 472 | 6 (5 to 6) | 2 (2 to 2) | +4 (+3 to +4) |
| 20-25 | 2,346 | 498 | 6 (6 to 7) | 2 (2 to 2) | +4 (+4 to +5) |
| 25-30 | 4,590 | 241 | 1 (1 to 1) | 2 (2 to 2) | -1 (-1 to -1) |
| all (pooled) | 18,627 | 3,539 | 3 (3 to 3) | 2 (2 to 2) | +1 (+1 to +1) |
| all (age-adjusted) | | | | | +1.49 (+1.33 to +1.62) |

Share with a $1+ day starting 72 h or more after creation:

| age (days) | matched n | unmatched n | matched (95% range) | unmatched (95% range) | difference (95% range) |
|---|---|---|---|---|---|
| 7-10 | 3,569 | 1,202 | 44.4% (42.8% to 46.1%) | 28.1% (25.5% to 30.6%) | +16.3 pp (+13.4 pp to +19.2 pp) |
| 10-15 | 5,053 | 1,126 | 86.8% (85.8% to 87.7%) | 75.8% (73.3% to 78.3%) | +10.9 pp (+8.2 pp to +13.6 pp) |
| 15-20 | 3,069 | 472 | 94.7% (93.8% to 95.4%) | 87.7% (84.7% to 90.7%) | +7.0 pp (+3.8 pp to +10.0 pp) |
| 20-25 | 2,346 | 498 | 94.2% (93.3% to 95.1%) | 62.2% (58.2% to 66.5%) | +32.0 pp (+27.6 pp to +36.2 pp) |
| 25-30 | 4,590 | 241 | 37.5% (36.2% to 38.9%) | 77.2% (72.2% to 82.6%) | -39.7 pp (-45.2 pp to -34.2 pp) |
| all (pooled) | 18,627 | 3,539 | 68.8% (68.1% to 69.4%) | 59.4% (57.8% to 61.0%) | +9.4 pp (+7.7 pp to +11.1 pp) |
| all (age-adjusted) | | | | | +3.1 pp (+1.5 pp to +4.8 pp) |

First-24h volume, USD (median):

| age (days) | matched n | unmatched n | matched (95% range) | unmatched (95% range) | difference (95% range) |
|---|---|---|---|---|---|
| 7-10 | 3,569 | 1,202 | $7,611 ($7,026 to $8,292) | $54.24 ($42.33 to $69.79) | +$7,557 (+$6,973 to +$8,236) |
| 10-15 | 5,053 | 1,126 | $15,480 ($14,401 to $16,920) | $135 ($110 to $152) | +$15,346 (+$14,269 to +$16,790) |
| 15-20 | 3,069 | 472 | $25,530 ($22,515 to $28,380) | $60.13 ($43.12 to $76.79) | +$25,470 (+$22,453 to +$28,324) |
| 20-25 | 2,346 | 498 | $26,646 ($23,730 to $30,264) | $172 ($132 to $338) | +$26,474 (+$23,566 to +$30,070) |
| 25-30 | 4,590 | 241 | $6,861 ($6,092 to $7,467) | $52.04 ($28.39 to $72.32) | +$6,809 (+$6,040 to +$7,406) |
| all (pooled) | 18,627 | 3,539 | $12,302 ($11,768 to $12,996) | $85.85 ($75.44 to $96.53) | +$12,216 (+$11,682 to +$12,905) |
| all (age-adjusted) | | | | | +$14,854 (+$14,117 to +$15,676) |

Lifetime volume, USD (median):

| age (days) | matched n | unmatched n | matched (95% range) | unmatched (95% range) | difference (95% range) |
|---|---|---|---|---|---|
| 7-10 | 3,569 | 1,202 | $8,166 ($7,610 to $8,969) | $72.94 ($59.56 to $89.23) | +$8,093 (+$7,540 to +$8,901) |
| 10-15 | 5,053 | 1,126 | $17,984 ($16,274 to $19,434) | $167 ($149 to $201) | +$17,816 (+$16,116 to +$19,278) |
| 15-20 | 3,069 | 472 | $29,851 ($27,410 to $32,962) | $91.16 ($73.45 to $123) | +$29,760 (+$27,301 to +$32,882) |
| 20-25 | 2,346 | 498 | $33,746 ($30,430 to $38,753) | $344 ($267 to $515) | +$33,402 (+$30,037 to +$38,372) |
| 25-30 | 4,590 | 241 | $7,714 ($7,084 to $8,425) | $86.01 ($63.11 to $158) | +$7,628 (+$6,992 to +$8,344) |
| all (pooled) | 18,627 | 3,539 | $14,404 ($13,807 to $14,978) | $135 ($121 to $148) | +$14,269 (+$13,671 to +$14,845) |
| all (age-adjusted) | | | | | +$17,411 (+$16,654 to +$18,394) |

Share with quote-side liquidity above $100:

| age (days) | matched n | unmatched n | matched (95% range) | unmatched (95% range) | difference (95% range) |
|---|---|---|---|---|---|
| 7-10 | 3,569 | 1,202 | 12.0% (11.0% to 13.2%) | 4.0% (2.9% to 5.2%) | +8.1 pp (+6.5 pp to +9.5 pp) |
| 10-15 | 5,053 | 1,126 | 18.6% (17.6% to 19.7%) | 5.1% (3.8% to 6.4%) | +13.5 pp (+11.9 pp to +15.3 pp) |
| 15-20 | 3,069 | 472 | 29.0% (27.4% to 30.7%) | 5.3% (3.4% to 7.4%) | +23.7 pp (+21.0 pp to +26.3 pp) |
| 20-25 | 2,346 | 498 | 26.4% (24.6% to 28.1%) | 4.4% (2.6% to 6.4%) | +22.0 pp (+19.3 pp to +24.4 pp) |
| 25-30 | 4,590 | 241 | 13.3% (12.3% to 14.3%) | 5.8% (3.3% to 8.7%) | +7.5 pp (+4.3 pp to +10.3 pp) |
| all (pooled) | 18,627 | 3,539 | 18.7% (18.2% to 19.3%) | 4.7% (4.0% to 5.4%) | +14.0 pp (+13.1 pp to +14.9 pp) |
| all (age-adjusted) | | | | | +13.7 pp (+12.7 pp to +14.7 pp) |

### Developer baseline

Developer address from saved token info. Repeat developer = the address is the developer of at least one training token with saved info.

| | tokens |
|---|---|
| Training tokens with saved token info | 9,945 of 27,834 (35.7%) |
| Training tokens with a developer address / distinct addresses | 9,341 / 5,818 |
| Test tokens with saved token info | 4,334 of 22,166 (19.6%) |
| Test tokens with a known developer address | 4,089 (18.4%); distinct addresses 1,915 |
| repeat developer | 770 |
| new developer | 3,319 |
| token info saved, no developer address | 245 |
| no token info saved | 17,832 |
| known developer address: matched / unmatched tokens | 3,750 of 18,627 / 339 of 3,539 |
| repeat developer addresses (distinct) / repeat-developer tokens from the 5 most common | 31 / 616 |
| repeat-developer tokens in the 25-30 bin | 751 of 770 |

| age at T0 (days) | test tokens | known developer | repeat | new |
|---|---|---|---|---|
| 7-10 | 4,771 | 378 | 4 | 374 |
| 10-15 | 6,179 | 404 | 2 | 402 |
| 15-20 | 3,541 | 180 | 8 | 172 |
| 20-25 | 2,844 | 222 | 5 | 217 |
| 25-30 | 4,831 | 2,905 | 751 | 2,154 |

Overall (repeat developer vs new developer; age weights = all test tokens per bin):

| measure | repeat developer (95% range) | new developer (95% range) | pooled difference (95% range) | age-adjusted difference (95% range) |
|---|---|---|---|---|
| Days with $1+ of trading (median) | 1 (1 to 1) | 1 (1 to 1) | +0 (+0 to +0) | +2.11 (+1.44 to +3.43) |
| Share with a $1+ day starting 72 h or more after creation | 2.5% (1.4% to 3.6%) | 19.2% (17.9% to 20.5%) | -16.7 pp (-18.5 pp to -15.0 pp) | +17.8 pp (+4.7 pp to +30.6 pp) |
| First-24h volume, USD (median) | $2,248 ($1,551 to $3,159) | $5,824 ($5,204 to $6,583) | -$3,576 (-$4,666 to -$2,479) | +$14,400 (-$24,276 to +$402,027) |
| Lifetime volume, USD (median) | $2,248 ($1,551 to $3,159) | $5,962 ($5,330 to $6,658) | -$3,714 (-$4,773 to -$2,609) | +$25,440 (-$26,661 to +$412,815) |
| Share with quote-side liquidity above $100 | 0.8% (0.3% to 1.4%) | 8.0% (7.1% to 8.9%) | -7.2 pp (-8.3 pp to -6.0 pp) | +4.3 pp (-14.4 pp to +22.6 pp) |

Days with $1+ of trading (median):

| age (days) | repeat n | new n | repeat (95% range) | new (95% range) | difference (95% range) |
|---|---|---|---|---|---|
| 7-10 | 4 | 374 | 2 (1 to 7) | 1 (1 to 1) | +1 (+0 to +6) |
| 10-15 | 2 | 402 | 10.5 (10 to 11) | 3 (3 to 4) | +7.5 (+6.5 to +8) |
| 15-20 | 8 | 172 | 3 (1.98 to 4) | 5 (4 to 7) | -2 (-4 to -0.5) |
| 20-25 | 5 | 217 | 2 (1 to 11) | 1 (1 to 2) | +1 (-1 to +10) |
| 25-30 | 751 | 2,154 | 1 (1 to 1) | 1 (1 to 1) | +0 (+0 to +0) |
| all (pooled) | 770 | 3,319 | 1 (1 to 1) | 1 (1 to 1) | +0 (+0 to +0) |
| all (age-adjusted) | | | | | +2.11 (+1.44 to +3.43) |

Share with a $1+ day starting 72 h or more after creation:

| age (days) | repeat n | new n | repeat (95% range) | new (95% range) | difference (95% range) |
|---|---|---|---|---|---|
| 7-10 | 4 | 374 | 50.0% (0.0% to 100.0%) | 17.1% (13.4% to 20.9%) | +32.9 pp (-17.1 pp to +83.4 pp) |
| 10-15 | 2 | 402 | 100.0% (100.0% to 100.0%) | 61.9% (57.2% to 66.7%) | +38.1 pp (+33.3 pp to +42.8 pp) |
| 15-20 | 8 | 172 | 75.0% (49.7% to 100.0%) | 81.4% (75.6% to 87.2%) | -6.4 pp (-37.5 pp to +20.9 pp) |
| 20-25 | 5 | 217 | 60.0% (20.0% to 100.0%) | 45.6% (39.2% to 52.1%) | +14.4 pp (-28.8 pp to +56.2 pp) |
| 25-30 | 751 | 2,154 | 0.8% (0.3% to 1.5%) | 3.9% (3.1% to 4.8%) | -3.1 pp (-4.2 pp to -2.1 pp) |
| all (pooled) | 770 | 3,319 | 2.5% (1.4% to 3.6%) | 19.2% (17.9% to 20.5%) | -16.7 pp (-18.5 pp to -15.0 pp) |
| all (age-adjusted) | | | | | +17.8 pp (+4.7 pp to +30.6 pp) |

First-24h volume, USD (median):

| age (days) | repeat n | new n | repeat (95% range) | new (95% range) | difference (95% range) |
|---|---|---|---|---|---|
| 7-10 | 4 | 374 | $462 ($12.11 to $21,575) | $3,688 ($1,983 to $5,170) | -$3,226 (-$4,656 to +$17,863) |
| 10-15 | 2 | 402 | $106,610 ($72.51 to $213,147) | $34,690 ($20,207 to $67,300) | +$71,920 (-$52,810 to +$185,659) |
| 15-20 | 8 | 172 | $45,768 ($402 to $218,361) | $22,763 ($15,635 to $50,608) | +$23,005 (-$32,595 to +$182,716) |
| 20-25 | 5 | 217 | $13,967 ($50.41 to $3,024,968) | $78,476 ($57,029 to $105,926) | -$64,509 (-$100,507 to +$2,947,758) |
| 25-30 | 751 | 2,154 | $2,187 ($1,544 to $3,115) | $3,805 ($3,414 to $4,396) | -$1,618 (-$2,554 to -$678) |
| all (pooled) | 770 | 3,319 | $2,248 ($1,551 to $3,159) | $5,824 ($5,204 to $6,583) | -$3,576 (-$4,666 to -$2,479) |
| all (age-adjusted) | | | | | +$14,400 (-$24,276 to +$402,027) |

Lifetime volume, USD (median):

| age (days) | repeat n | new n | repeat (95% range) | new (95% range) | difference (95% range) |
|---|---|---|---|---|---|
| 7-10 | 4 | 374 | $694 ($12.11 to $21,669) | $3,745 ($2,132 to $5,380) | -$3,051 (-$4,689 to +$17,876) |
| 10-15 | 2 | 402 | $153,313 ($638 to $305,988) | $37,340 ($23,268 to $74,447) | +$115,973 (-$54,719 to +$278,496) |
| 15-20 | 8 | 172 | $45,837 ($444 to $218,369) | $30,831 ($19,244 to $63,845) | +$15,006 (-$46,305 to +$176,635) |
| 20-25 | 5 | 217 | $13,967 ($52.69 to $3,025,024) | $78,478 ($57,029 to $106,190) | -$64,510 (-$100,479 to +$2,947,813) |
| 25-30 | 751 | 2,154 | $2,187 ($1,544 to $3,115) | $3,805 ($3,414 to $4,405) | -$1,618 (-$2,558 to -$678) |
| all (pooled) | 770 | 3,319 | $2,248 ($1,551 to $3,159) | $5,962 ($5,330 to $6,658) | -$3,714 (-$4,773 to -$2,609) |
| all (age-adjusted) | | | | | +$25,440 (-$26,661 to +$412,815) |

Share with quote-side liquidity above $100:

| age (days) | repeat n | new n | repeat (95% range) | new (95% range) | difference (95% range) |
|---|---|---|---|---|---|
| 7-10 | 4 | 374 | 0.0% (0.0% to 0.0%) | 6.1% (3.7% to 8.8%) | -6.1 pp (-8.8 pp to -3.7 pp) |
| 10-15 | 2 | 402 | 50.0% (0.0% to 100.0%) | 20.4% (16.7% to 24.4%) | +29.6 pp (-22.9 pp to +82.1 pp) |
| 15-20 | 8 | 172 | 25.0% (0.0% to 62.5%) | 34.9% (27.9% to 41.9%) | -9.9 pp (-37.2 pp to +24.1 pp) |
| 20-25 | 5 | 217 | 20.0% (0.0% to 60.0%) | 24.9% (19.4% to 30.9%) | -4.9 pp (-28.6 pp to +36.5 pp) |
| 25-30 | 751 | 2,154 | 0.3% (0.0% to 0.7%) | 2.1% (1.5% to 2.7%) | -1.8 pp (-2.6 pp to -1.1 pp) |
| all (pooled) | 770 | 3,319 | 0.8% (0.3% to 1.4%) | 8.0% (7.1% to 8.9%) | -7.2 pp (-8.3 pp to -6.0 pp) |
| all (age-adjusted) | | | | | +4.3 pp (-14.4 pp to +22.6 pp) |

Matched status by developer status:

| | repeat developer | new developer | info, no developer address | no token info |
|---|---|---|---|---|
| matched | 770 | 2,980 | 205 | 14,672 |
| unmatched | 0 | 339 | 40 | 3,160 |

Matched tokens with a new developer address: **2,980**; with a repeat developer address: 770; none known: 14,877 (token info without a developer address 205, no token info 14,672).

Runtime and peak memory (process peak working set): p3_build 71.4 s, peak 635.4 MB; p3_compare 14.9 s, peak 315.8 MB (the first p3_compare run, with a cold file cache for the candle files of the 22,166 test tokens, took 292.0 s, peak 316.4 MB; same numbers).

Check: recomputed $1+ day counts equal activity.parquet active_days_1usd for 22,166 of 22,166 test tokens; lifetime and first-24h volume equal activity.parquet for 16,183 and 16,183 of the 16,183 tokens with no 25 Nov candle dropped.

### Matched vs unmatched within wallet-count bands

Band = kept non-hub wallets listed for the test token (the count used for matching). Same five measures, 25 Nov rule and 2,000 resamples as above. Values pool all ages in the band; the difference is age-adjusted inside the band (age bins weighted by test tokens in each band x bin cell). Left out: 901 test tokens with 0-2 such wallets (all unmatched; they cannot match).

| band (wallets) | matched n | unmatched n | test tokens per age bin 7-10 / 10-15 / 15-20 / 20-25 / 25-30 (matched + unmatched) |
|---|---|---|---|
| 3-9 | 895 | 1,529 | 216 + 463 / 302 + 523 / 162 + 240 / 114 + 193 / 101 + 110 |
| 10-29 | 2,234 | 172 | 651 + 61 / 678 + 67 / 319 + 20 / 258 + 14 / 328 + 10 |
| 30-49 | 5,299 | 90 | 1,427 + 44 / 1,666 + 13 / 835 + 2 / 671 + 27 / 700 + 4 |
| 50+ | 10,199 | 847 | 1,275 + 323 / 2,407 + 262 / 1,753 + 58 / 1,303 + 162 / 3,461 + 42 |

Band x bin cells with under 10 unmatched tokens (kept in the age adjustment; unmatched count shown): 30-49 x 15-20: 2; 30-49 x 25-30: 4.

Days with $1+ of trading (median):

| band (wallets) | matched n | unmatched n | matched (95% range) | unmatched (95% range) | age-adjusted difference (95% range) |
|---|---|---|---|---|---|
| 3-9 | 895 | 1,529 | 2 (2 to 2) | 2 (2 to 2) | +0 (-0.09 to +0.17) |
| 10-29 | 2,234 | 172 | 2 (2 to 2) | 2 (2 to 2) | -0.17 (-0.9 to +0.41) |
| 30-49 | 5,299 | 90 | 3 (3 to 3) | 1 (0.5 to 1) | +0.04 (-1.58 to +1.69) |
| 50+ | 10,199 | 847 | 5 (5 to 5) | 1 (1 to 1) | +2.7 (+1.83 to +3.25) |
| all bands (band-and-age-adjusted) | | | | | +1.39 (+0.76 to +1.9) |

Share with a $1+ day starting 72 h or more after creation:

| band (wallets) | matched n | unmatched n | matched (95% range) | unmatched (95% range) | age-adjusted difference (95% range) |
|---|---|---|---|---|---|
| 3-9 | 895 | 1,529 | 75.8% (73.1% to 78.7%) | 70.3% (67.8% to 72.7%) | +2.8 pp (-0.5 pp to +6.0 pp) |
| 10-29 | 2,234 | 172 | 66.5% (64.5% to 68.4%) | 59.9% (52.3% to 66.9%) | +2.4 pp (-3.9 pp to +8.9 pp) |
| 30-49 | 5,299 | 90 | 70.5% (69.3% to 71.7%) | 23.3% (14.4% to 32.2%) | +21.8 pp (+11.8 pp to +31.7 pp) |
| 50+ | 10,199 | 847 | 67.7% (66.8% to 68.6%) | 36.6% (33.4% to 40.0%) | +17.7 pp (+12.3 pp to +23.2 pp) |
| all bands (band-and-age-adjusted) | | | | | +15.3 pp (+11.2 pp to +19.3 pp) |

First-24h volume, USD (median):

| band (wallets) | matched n | unmatched n | matched (95% range) | unmatched (95% range) | age-adjusted difference (95% range) |
|---|---|---|---|---|---|
| 3-9 | 895 | 1,529 | $316 ($287 to $357) | $79.98 ($72.39 to $92.41) | +$237 (+$201 to +$282) |
| 10-29 | 2,234 | 172 | $1,189 ($1,131 to $1,254) | $427 ($272 to $600) | +$781 (-$14.23 to +$898) |
| 30-49 | 5,299 | 90 | $8,638 ($8,227 to $9,033) | $5.53 ($0.47 to $1,197) | -$8,575 (-$29,100 to +$6,485) |
| 50+ | 10,199 | 847 | $44,041 ($41,809 to $46,174) | $53,764 ($46,769 to $68,367) | -$57,355 (-$102,422 to -$21,688) |
| all bands (band-and-age-adjusted) | | | | | -$31,851 (-$56,678 to -$13,064) |

Lifetime volume, USD (median):

| band (wallets) | matched n | unmatched n | matched (95% range) | unmatched (95% range) | age-adjusted difference (95% range) |
|---|---|---|---|---|---|
| 3-9 | 895 | 1,529 | $482 ($431 to $527) | $116 ($102 to $132) | +$365 (+$319 to +$418) |
| 10-29 | 2,234 | 172 | $1,578 ($1,513 to $1,640) | $586 ($469 to $795) | +$957 (+$186 to +$1,109) |
| 30-49 | 5,299 | 90 | $9,783 ($9,273 to $10,241) | $41.59 ($0.68 to $1,557) | -$187,222 (-$388,339 to +$7,746) |
| 50+ | 10,199 | 847 | $51,918 ($48,942 to $54,001) | $54,794 ($47,002 to $72,519) | -$68,139 (-$109,000 to -$23,078) |
| all bands (band-and-age-adjusted) | | | | | -$82,690 (-$146,194 to -$16,432) |

Share with quote-side liquidity above $100:

| band (wallets) | matched n | unmatched n | matched (95% range) | unmatched (95% range) | age-adjusted difference (95% range) |
|---|---|---|---|---|---|
| 3-9 | 895 | 1,529 | 1.7% (0.9% to 2.6%) | 2.4% (1.6% to 3.1%) | -0.7 pp (-1.8 pp to +0.5 pp) |
| 10-29 | 2,234 | 172 | 3.5% (2.7% to 4.3%) | 5.8% (2.9% to 9.9%) | -3.5 pp (-8.3 pp to +0.6 pp) |
| 30-49 | 5,299 | 90 | 4.5% (4.0% to 5.1%) | 7.8% (3.3% to 13.3%) | -8.2 pp (-19.3 pp to +2.8 pp) |
| 50+ | 10,199 | 847 | 31.0% (30.0% to 31.9%) | 13.2% (11.0% to 15.6%) | +12.6 pp (+7.6 pp to +17.1 pp) |
| all bands (band-and-age-adjusted) | | | | | +4.0 pp (+0.2 pp to +7.9 pp) |

Overall, band-and-age-adjusted (matched - unmatched; 20 band x bin cells, 21,265 test tokens, each cell weighted by its test-token count):

| measure | difference (95% range) |
|---|---|
| Days with $1+ of trading (median) | +1.39 (+0.76 to +1.9) |
| Share with a $1+ day starting 72 h or more after creation | +15.3 pp (+11.2 pp to +19.3 pp) |
| First-24h volume, USD (median) | -$31,851 (-$56,678 to -$13,064) |
| Lifetime volume, USD (median) | -$82,690 (-$146,194 to -$16,432) |
| Share with quote-side liquidity above $100 | +4.0 pp (+0.2 pp to +7.9 pp) |

Cells behind the overall line (cell difference x cell weight / all weights; the two largest contributions shown):

| measure | cells with matched above / below / equal to unmatched | two largest contributions (cell, unmatched n: contribution) |
|---|---|---|
| Days with $1+ of trading (median) | 9 / 4 / 7 | 50+ x 20-25, 162: +0.62; 50+ x 15-20, 58: +0.43 |
| Share with a $1+ day starting 72 h or more after creation | 16 / 4 / 0 | 50+ x 20-25, 162: +5.2 pp; 50+ x 25-30, 42: -4.3 pp |
| First-24h volume, USD (median) | 16 / 4 / 0 | 50+ x 25-30, 42: -$25,361; 50+ x 10-15, 262: -$3,897 |
| Lifetime volume, USD (median) | 16 / 4 / 0 | 30-49 x 15-20, 2: -$49,228; 50+ x 25-30, 42: -$31,570 |
| Share with quote-side liquidity above $100 | 9 / 11 / 0 | 50+ x 20-25, 162: +2.4 pp; 50+ x 10-15, 262: +2.2 pp |

Script: analysis/p3_bands.py; 4.3 s, peak 223.7 MB.

### Decisions (task 3)

- Split on tokens.parquet creation_time (first pool creation): training before 2026-11-02 00:00 UTC, test on or after.
- Hub cutoffs scaled to the training set: part 1 at more than 1% of training tokens (278.34) and the part 1 exception at a community under 5% of training tokens (1,391.7), because the full run's 500 and 2,500 are 1% and 5% of 50,000 (common.HUB_SHARE; r1b comment). The 20-token floor, the 50% top share and the 10-community count are kept as absolute numbers.
- k (tokens per wallet) counts training tokens only, for the hub rule and for the link weight 1/ln(1+k).
- First pass = the s1 rule on training tokens (kept wallets on more than 1% of training tokens), links and Louvain x10; its best run (highest modularity) supplies the communities for the two-part rule, applied once; the top community of a wallet is the lowest community id among ties, as in r1b.
- The NON_PERSON filter uses wallets.parquet 'flagged', i.e. labels seen on any of the 50,000 tokens (a label describes the address, not the token).
- Link counts estimated by sampling 5,000 training tokens (seed 7) before both builds; both were under 8 million, so both were built.
- 'Shares 3+ non-hub wallets with one training core' read as: distinct kept non-hub wallets of the test token (traders and holders) that are on at least one training token of that core, counted per core; matched when the highest per-core count is 3 or more. Not read as 3+ wallets shared with a single training token. Wallets are pooled within a core, never across cores.
- Best core = highest count; ties go to the lower core id (the larger core).
- The 25 Nov rule is applied to the day total (listing + second pool summed) before every measure.
- 'Starts 3 or more days after creation' = a UTC day with $1+ of volume whose 00:00 start is at least 72 h after creation_time.
- Quote-side liquidity: tokens with no SOL/USDC/USDT-side value count as not above $100 (same denominator as share_quote_liquidity_lt_100usd in f7).
- Age bins: 5-day bins of age at T0; the youngest test token is 7.0 days, so the first bin is 7-10; the 25-30 bin includes 9 tokens aged 30.00-30.01 days (created 2026-11-02 00:00-00:19 UTC).
- Bootstrap: tokens resampled with replacement within each group (and bin), 2,000 times; one generator per stratum seeded [42, family, bin, group], and the same resampled tokens are used for all five measures; ranges are 2.5th-97.5th percentiles. Group differences use independent resamples of the two groups.
- Age-adjusted difference weights each bin by all test tokens in it, for both comparisons (so the developer baseline is standardised to the same age mix as the matched comparison).
- Developer address: first saved token-info file found (data/raw/token_info/, then research/maptest/raw/step5_token_info/), as r3_core_outcomes.dev_of. 'Known' = status 200 with a non-empty developer_address. Repeat = the address appears as developer of at least one training token with saved info.
- A reference count of matches with the full-run v2 hubs also removed is reported; it uses information from after the split and is not the test.
- Wallet-count bands: edges 3-9, 10-29, 30-49 and 50+ kept non-hub wallets per test token (the count used for matching); 0-2 left out because such tokens cannot match. Within a band, both groups' values pool all ages in the band, and the age-adjusted difference weights each age bin by the test tokens in that band x bin cell. The overall line weights every band x bin cell with both groups present by its test-token count. A band with under 30 unmatched tokens would be shown as counts only and left out of the overall line (none was). Bootstrap keys [42, 3, band, bin, group].

### Problems (task 3)

- Wallet lists are as of 2 Dec 2026, not as of launch: the training side includes trading and holding after 2 Nov, so the wallets that define a training core are not the wallets known on 2 Nov.
- The training set contains only pools the listing still returned at the pull (pools with no recent trades drop out of the listing), so training cores are built from survivors.
- The hub set comes from training tokens only. A wallet that became active across many tokens only after 2 Nov is not a hub and can count toward a core if it is on one training token of it. With the full-run v2 hubs also removed, 18,264 of the 18,627 matched tokens stay matched.
- Larger cores pool more wallets, so a test token reaches 3 shared wallets with a large core more easily: 13,716 of 18,627 matched tokens have core 1 (8,904 training tokens) as best core, and 12,874 have 3+ wallets in two or more cores.
- Matched and unmatched tokens differ in how many wallets the pull listed: median 50 kept non-hub wallets for matched tokens, 4 for unmatched (2,430 of 3,539 unmatched tokens have under 10; 1,100 share no wallet with any core). The comparison does not hold wallet count fixed.
- The 25-30 bin is mostly a burst: 3,993 of its 4,831 test tokens were created 2-4 Nov; 1,541 of its matched tokens have core 1 as best core and 1,433 core 20 (241 training tokens). This is the bin where the days and the 72 h measures change sign.
- Developer baseline: the bins under 25 days hold 4, 2, 8, 5 repeat-developer tokens (19 in all) and carry 78.2% of the age weights, so the age-adjusted developer differences rest on those few tokens; 751 of 770 repeat-developer tokens are in the 25-30 bin, and the 5 most common of the 31 repeat addresses account for 616 of the 770 repeat-developer tokens.
- Developer coverage is partial and not random: token info was looked up for whole cores of 20-599 tokens of the full run (which itself used the test tokens' wallets), plus files saved in the first test (research/maptest/raw/step5_token_info/). Training developers without saved info are missing, so some 'new' developer addresses may be repeats.
- Liquidity is as of the fix round (2026-12-03/04), not the pull.
- Daily candles cannot cut at 24 hours: first-24h volume covers the creation UTC day and the next day (24 to 48 hours).
- Test tokens are 7 to 30 days old and training tokens 30 to 90 days old, so the test is 30 days forward at most.
