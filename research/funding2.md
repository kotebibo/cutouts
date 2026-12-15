# Funding follow-up: groups 16, 17 and 22 (9 Dec 2026)

Scripts: analysis/n19_funding2.py (steps 1 to 3), analysis/n19b_examples.py (home example candidates),
analysis/n19c_report.py (this report and web/public/data/funding.json). Outputs: data/derived/funding2.json,
data/derived/funding2_examples.json. Raw reads: data/raw/rpc/funding/ (shared with the first funding study) and
data/raw/rpc/funding2/.
Solana RPC calls: 3,181 in data/derived/rpc_calls_funding2.json (budget 40,000); HTTP 429 answers: 0. CoinGecko calls: 0 new (labels from the saved trader and holder lists).
Numbers only; no interpretation.

## Rules (fixed before this run's results were read)

- Funder: the sender of a wallet's first incoming SOL, searched in its first 25 transactions (the rule
  of the first funding study, research/reframe.md section 5).
- Step 1 checked the 18 distinct funders of the first study's samples of groups 16, 17 and 22 (50 regulars each,
  seed 16), plus every funder among the three most common of a step 2 sample that was not one of them (2 more).
  Per funder: transactions (up to 20 pages of 1,000 signatures; "20,000+" means the count stopped there);
  first and latest transaction; a sample of its history (its first 300 transactions, the 100 from its first
  funding of a traced regular, its latest 300; failed transactions left out). In the sample, direct transfers only
  (top-level instructions, so swaps and other program calls do not count): wallets it sent SOL, wallets whose
  balance was 0 before that transfer ("first SOL"), token mints it sent, wallets it sent SOL or tokens, and how many
  of those are regulars of a confirmed group or first-minute buyers of a launch read from the chain.
- Labels: a hub of the map, or a CoinGecko address label or flag in the saved trader and holder lists. Solscan's
  public pages and API answered HTTP 403 to a script on 9 Dec, so no Solscan label could be read.
- Judged an exchange or service wallet when (A) it carries such a label, or (B) it has 10,000 or more transactions,
  sends SOL or tokens to 100 or more distinct wallets in the sample, and under 25% of those wallets are
  regulars or first-minute buyers in the dataset.
- Step 2: 400 regulars at random (seed 19) of each of groups 16, 17 and 22 (each has more than 400), traced as above.
- Step 3: creators of a group's tokens = corrected creators of its tokens read from the chain plus developer
  addresses in saved token info; a wallet created a token when it is either. Traced regulars = both samples. For a
  creator that sent SOL to a traced regular: its group tokens' first-minute buyers (saved chain reads; otherwise read
  now with the token check's reader, same buyer rules), each traced as above.

## 1. The funders of groups 16, 17 and 22

Regulars funded = traced regulars whose first SOL came from this wallet (first study's sample / step 2 sample).

| funder | group: regulars funded | transactions | first transaction | age (days) | latest transaction | sample transactions | wallets sent SOL | of those, first SOL | most common SOL amount (share of its SOL transfers) | token mints sent | wallets sent SOL or tokens | of those, regulars | of those, in the dataset | label | exchange or service | why |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ECCY...mFez | 16: 44 / 346 | 2,003 | 14 Aug 2026 | 122.5 | 30 Aug 2026 | 600 | 599 | 598 | 0.02 SOL (99.7%) | 0 | 599 | 511 | 573 (95.7%) | none | no | under 10,000 transactions, 25% or more of recipients are in the dataset |
| DEFR...cjA7 | 16: 1 / 0 | 473 | 6 Sep 2026 | 99.9 | 9 Sep 2026 | 386 | 25 | 5 | 0.0175 SOL (57.8%) | 0 | 25 | 1 | 1 (4.0%) | map hub | yes | label: map hub |
| Cczo...UrVR | 16: 1 / 4 | 3,721 | 1 Sep 2026 | 104.4 | 2 Sep 2026 | 600 | 316 | 305 | 2 SOL (14.2%) | 0 | 316 | 280 | 297 (94.0%) | none | no | under 10,000 transactions, 25% or more of recipients are in the dataset |
| 8TWh...QaNH | 16: 1 / 0 | 20,000+ | 21 Aug 2026 | 115.9 | 9 Dec 2026 | 561 | 9 | 2 | 0.1 SOL (0.7%) | 0 | 9 | 1 | 1 (11.1%) | none | no | under 100 recipients in the sample |
| A7Cx...bybC | 16: 1 / 7 | 494 | 1 Sep 2026 | 104.8 | 2 Sep 2026 | 441 | 151 | 148 | 1.6 SOL (22.6%) | 0 | 151 | 60 | 60 (39.7%) | none | no | under 10,000 transactions, 25% or more of recipients are in the dataset |
| DW45...Rafa | 16: 1 / 0 | 259 | 30 Aug 2026 | 106.8 | 22 Oct 2026 | 259 | 1 | 1 | 4 SOL (26.6%) | 0 | 1 | 1 | 1 (100.0%) | none | no | under 10,000 transactions, under 100 recipients in the sample, 25% or more of recipients are in the dataset |
| 9JNn...DHDD | 16: 1 / 0 | 20,000+ | 24 Aug 2026 | 112.7 | 9 Dec 2026 | 557 | 8 | 2 | 0.00001 SOL (0.7%) | 0 | 8 | 1 | 1 (12.5%) | none | no | under 100 recipients in the sample |
| FC49...YVn6 | 17: 46 / 357 | 2,005 | 14 Aug 2026 | 122.5 | 25 Aug 2026 | 600 | 597 | 596 | 0.02 SOL (99.7%) | 0 | 597 | 453 | 553 (92.6%) | none | no | under 10,000 transactions, 25% or more of recipients are in the dataset |
| EXLV...93VN | 17: 1 / 1 | 20,000+ | 30 Aug 2026 | 106.8 | 19 Oct 2026 | 571 | 7 | 2 | 0.00001 SOL (0.7%) | 0 | 7 | 1 | 1 (14.3%) | none | no | under 100 recipients in the sample |
| E4Fc...bPHB | 17: 2 / 13 | 7,594 | 25 Aug 2026 | 111.9 | 25 Aug 2026 | 660 | 318 | 103 | 0.2 SOL (65.2%) | 0 | 318 | 80 | 80 (25.2%) | none | no | under 10,000 transactions, 25% or more of recipients are in the dataset |
| 9idS...PxJe | 17: 1 / 0 | 1 | 10 Sep 2026 | 95.4 | 10 Sep 2026 | 1 | 1 | 1 | 102.578693 SOL (100.0%) | 0 | 1 | 1 | 1 (100.0%) | none | no | under 10,000 transactions, under 100 recipients in the sample, 25% or more of recipients are in the dataset |
| HuiF...pzHe | 22: 3 / 15 | 4,233 | 15 Sep 2025 | 455.7 | 7 Nov 2026 | 598 | 214 | 212 | 0.005 SOL (96.2%) | 4 | 571 | 34 | 77 (13.5%) | none | no | under 10,000 transactions |
| 96dx...61ss | 22: 10 / 97 | 6,368 | 15 Sep 2025 | 455.7 | 16 Nov 2026 | 598 | 214 | 212 | 0.005 SOL (95.9%) | 4 | 562 | 200 | 200 (35.6%) | none | no | under 10,000 transactions, 25% or more of recipients are in the dataset |
| cYCW...xtMK | 22: 13 / 98 | 4,226 | 15 Sep 2025 | 455.5 | 3 Nov 2026 | 599 | 205 | 204 | 0.005 SOL (97.8%) | 4 | 564 | 200 | 200 (35.5%) | none | no | under 10,000 transactions, 25% or more of recipients are in the dataset |
| H8Sw...5czx | 22: 15 / 101 | 5,462 | 15 Sep 2025 | 455.7 | 21 Sep 2026 | 598 | 315 | 313 | 0.005 SOL (55.0%) | 5 | 315 | 200 | 200 (63.5%) | none | no | under 10,000 transactions, 25% or more of recipients are in the dataset |
| F8Jt...TScH | 22: 5 / 50 | 367 | 30 Oct 2026 | 46.1 | 30 Oct 2026 | 367 | 105 | 103 | 0.01 SOL (96.2%) | 2 | 1,126 | 100 | 100 (8.9%) | none | no | under 10,000 transactions |
| 8Eqa...VLRT | 22: 1 / 9 | 162 | 30 Oct 2026 | 45.3 | 4 Nov 2026 | 162 | 59 | 59 | 0.3 SOL (90.6%) | 0 | 59 | 23 | 37 (62.7%) | none | no | under 10,000 transactions, under 100 recipients in the sample, 25% or more of recipients are in the dataset |
| FFhB...57n5 | 22: 1 / 1 | 20,000+ | 2 Oct 2026 | 73.7 | 9 Dec 2026 | 698 | 56 | 9 | 0.00001 SOL (39.0%) | 1 | 56 | 1 | 1 (1.8%) | none | no | under 100 recipients in the sample |
| CUhv...p6i2 | 16: 0 / 10 | 62 | 4 Sep 2026 | 101.8 | 4 Sep 2026 | 62 | 59 | 58 | 3 SOL (84.8%) | 0 | 59 | 56 | 58 (98.3%) | none | no | under 10,000 transactions, under 100 recipients in the sample, 25% or more of recipients are in the dataset |
| 5NWu...GtCy | 17: 0 / 4 | 48 | 14 Aug 2026 | 122.5 | 25 Aug 2026 | 48 | 44 | 43 | 5 SOL (90.9%) | 0 | 44 | 12 | 15 (34.1%) | none | no | under 10,000 transactions, under 100 recipients in the sample, 25% or more of recipients are in the dataset |

Exchange or service check: 1 of 20 funders judged an exchange or service wallet (DEFR...cjA7 (map hub)); traced regulars it funded: 1 in the first study's sample, 0 in step 2.
First transaction on 15 Sep 2025: 4 funders (HuiF...pzHe, 96dx...61ss, cYCW...xtMK, H8Sw...5czx).
First transaction on 14 Aug 2026: 3 funders (ECCY...mFez, FC49...YVn6, 5NWu...GtCy).
First transaction on 1 Sep 2026: 2 funders (Cczo...UrVR, A7Cx...bybC).
First transaction on 30 Aug 2026: 2 funders (DW45...Rafa, EXLV...93VN).
First transaction on 30 Oct 2026: 2 funders (F8Jt...TScH, 8Eqa...VLRT).

Full addresses:

- ECCY...mFez: ECCYYedBgTsvEz6zTTCM68wQ6pqLyZYjxqBetbCXmFez
- DEFR...cjA7: DEFRxr4i3Pr8pVCYtzdhNaBxUELNBpuGGNsweuKAcjA7
- Cczo...UrVR: Cczo7BQxuV3oxpDJB2CQv2d9SGFwwTzaLtwXXYaUUrVR
- 8TWh...QaNH: 8TWhhc8RDPkfHa7icsLeDwQiziJQ7ZQBanVmCSHnQaNH
- A7Cx...bybC: A7CxJ8v856tFYpQBQgC6SCvv57avokaKnGAwWpZMbybC
- DW45...Rafa: DW45HjG83ng77pcthxbMbUmqdpHS4eqGg6Jofcw1Rafa
- 9JNn...DHDD: 9JNnUeuaGPuZhLV9zBfFFrf52ifboCSTaNYvKSdWDHDD
- FC49...YVn6: FC49Hwkgcupq1jjmTV1bV8fzrbtk42KYZQPGCntrYVn6
- EXLV...93VN: EXLVreS8kozNiw4RmwXHvQDwrgSBqiVMindk6wtg93VN
- E4Fc...bPHB: E4Fcm23Libxz4jctF5dsWUbivWySCkU2vT4khKvqbPHB
- 9idS...PxJe: 9idSzKt776ZkHBjfgZQnhm5W8xWFLDpmihhWsLSrPxJe
- HuiF...pzHe: HuiFvQa3RVFZYpxyhshHbxJqxoZhxWzuaYRcJLQGpzHe
- 96dx...61ss: 96dxaLq8y1PabkfUEvm2B2Mi8uhAuUTkoZCd949P61ss
- cYCW...xtMK: cYCWX7gPVhKWC6cCHEb5L96o5PPkybXT9j3gsg7xtMK
- H8Sw...5czx: H8SwnZvcy5MwSSSLkan2wty8TakcB6tC5pfqLkSj5czx
- F8Jt...TScH: F8JtKqk1GKwqWGYzHwYbDLMt4nefe4AquPfeSTHGTScH
- 8Eqa...VLRT: 8Eqasa4Mj3sXGihD8EV9iU83CHKh7PDG2k2usWRyVLRT
- FFhB...57n5: FFhBbsoLrpK97cZKRBywgWyK5jmuVjYwzGKuuDTN57n5
- CUhv...p6i2: CUhv5bA4rSaeTWcq4fTGm9pqdccXcTFyFqfXQwRSp6i2
- 5NWu...GtCy: 5NWuTUaWgtnwicF3re2XhvwVDb4NsyKoZJeKzt4bGtCy

## 2. Wider trace: 400 regulars per group

| group | regulars in group | traced | read errors | no SOL in first 25 transactions | with a funder | distinct funders | top three funders cover | most common funders (regulars funded) | without exchange or service funders: wallets, distinct funders, top three cover |
|---|---|---|---|---|---|---|---|---|---|
| group 16, 400 traced | 1,955 | 400 | 0 | 0 | 400 | 32 | 90.8% | ECCY...mFez 346, CUhv...p6i2 10, A7Cx...bybC 7, FV2p...KGcU 4, Cczo...UrVR 4 | 400, 32, 90.8% |
| group 17, 400 traced | 1,772 | 400 | 0 | 0 | 400 | 28 | 93.5% | FC49...YVn6 357, E4Fc...bPHB 13, 5NWu...GtCy 4, BSzY...CRUq 2, AuhC...hcBA 1 | 400, 28, 93.5% |
| group 22, 400 traced | 827 | 400 | 0 | 4 | 396 | 31 | 74.8% | H8Sw...5czx 101, cYCW...xtMK 98, 96dx...61ss 97, F8Jt...TScH 50, HuiF...pzHe 15 | 396, 31, 74.8% |

First study (50 per group), for comparison:

| group | traced | with a funder | distinct funders | top three funders cover |
|---|---|---|---|---|
| group 3, 50 traced | 50 | 49 | 42 | 20.4% |
| group 5, 50 traced | 50 | 50 | 39 | 28.0% |
| group 9, 50 traced | 50 | 50 | 50 | 6.0% |
| group 15, 50 traced | 50 | 50 | 46 | 14.0% |
| group 16, 50 traced | 50 | 50 | 7 | 92.0% |
| group 17, 50 traced | 50 | 50 | 4 | 98.0% |
| group 22, 50 traced | 50 | 48 | 7 | 79.2% |
| group 23, 50 traced | 50 | 50 | 46 | 14.0% |
| group 24, 50 traced | 50 | 49 | 49 | 6.1% |
| group 25, 50 traced | 50 | 50 | 48 | 10.0% |
| group 26, 50 traced | 50 | 50 | 50 | 6.0% |
| group 27, 50 traced | 50 | 50 | 50 | 6.0% |
| group 28, 50 traced | 50 | 50 | 12 | 82.0% |
| group 29, 50 traced | 50 | 50 | 50 | 6.0% |
| group 30, 50 traced | 50 | 50 | 50 | 6.0% |
| group 31, 50 traced | 50 | 50 | 50 | 6.0% |
| group 32, 50 traced | 50 | 50 | 50 | 6.0% |
| group 33, 50 traced | 50 | 49 | 49 | 6.1% |
| group 34, 50 traced | 50 | 50 | 46 | 14.0% |
| group 36, 50 traced | 50 | 50 | 50 | 6.0% |
| group 38, 50 traced | 50 | 50 | 50 | 6.0% |
| group 39, 50 traced | 50 | 49 | 49 | 6.1% |
| group 41, 50 traced | 50 | 50 | 50 | 6.0% |
| group 44, 50 traced | 50 | 50 | 38 | 30.0% |
| group 45, 50 traced | 50 | 50 | 50 | 6.0% |
| group 46, 50 traced | 50 | 50 | 50 | 6.0% |
| group 48, 50 traced | 50 | 49 | 49 | 6.1% |
| group 52, 50 traced | 50 | 50 | 50 | 6.0% |
| group 53, 50 traced | 50 | 50 | 50 | 6.0% |
| group 55, 50 traced | 50 | 50 | 50 | 6.0% |
| group 59, 50 traced | 50 | 49 | 48 | 8.2% |
| group 60, 50 traced | 50 | 50 | 50 | 6.0% |
| group 62, 50 traced | 50 | 50 | 50 | 6.0% |
| group 64, 50 traced | 50 | 50 | 17 | 72.0% |
| group 66, 50 traced | 50 | 50 | 50 | 6.0% |
| group 68, 50 traced | 50 | 48 | 48 | 6.2% |
| group 78, 50 traced | 50 | 48 | 48 | 6.2% |
| group 81, 50 traced | 50 | 50 | 50 | 6.0% |
| group 88, 50 traced | 50 | 50 | 50 | 6.0% |
| group 91, 50 traced | 50 | 50 | 47 | 12.0% |
| group 104, 50 traced | 50 | 50 | 49 | 8.0% |
| group 115, 4 traced | 4 | 4 | 4 | 75.0% |
| group 134, 16 traced | 16 | 16 | 7 | 75.0% |
| group 1 first-minute buyers (baseline), 50 traced | 50 | 50 | 45 | 14.0% |

Spread groups (3, 5, 9, 15, 23, 24, 25, 26, 27, 29, 30, 31, 32, 33, 34, 36, 38, 39, 41, 44, 45, 46, 48, 52, 53, 55, 59, 60, 62, 66, 68, 78, 81, 88, 91, 104, 115): 37 groups; where 50 regulars were traced, top three funders cover 6.0% to 30.0% of traced regulars (group 115: 4 regulars, all traced, 4 funders).

Concentrated in the first study (28, 64, 134): group 28, 39 of 50 traced regulars from the most common funder, top three funders cover 82.0%; group 64, 18 of 50 traced regulars from the most common funder, top three funders cover 72.0%; group 134, 9 of 16 traced regulars from the most common funder, top three funders cover 75.0%.

## 3. Creator link

### Group 16

Group 16: 417 tokens, 242 creator wallets. Traced regulars (both samples): 442; received SOL from a creator of the group's tokens in their first 25 transactions: 4; first SOL from one: 3; creators that sent SOL to a traced regular: 16.
Creator link, 400 traced, group 16: received SOL from a creator 4; first SOL from a creator 3.

| creator | traced regulars: first SOL from it | traced regulars: any SOL from it (first 25 transactions) | group tokens it created | token | first-minute buyers | read | first SOL from this creator | any SOL from this creator | regulars of the group among the buyers |
|---|---|---|---|---|---|---|---|---|---|
| Acp7...biNi | 3 | 3 | 10 | 2YBC...HHTA | 172 | read now | 0 (0.0%) | 0 (0.0%) | 141 |
|  | | | | 61sV...zS9d | 170 | read now | 0 (0.0%) | 0 (0.0%) | 139 |
|  | | | | 69QK...oPjz | 26 | read now | 1 (3.8%) | 1 (3.8%) | 16 |
|  | | | | 79U9...pA4Z | 47 | saved read | 2 (4.3%) | 2 (4.3%) | 33 |
|  | | | | 8JuX...jFCY | 101 | read now | 6 (5.9%) | 6 (5.9%) | 81 |
|  | | | | AFCV...MtHs | 29 | read now | 0 (0.0%) | 0 (0.0%) | 16 |
|  | | | | Avgo...tnsW | 155 | read now | 0 (0.0%) | 0 (0.0%) | 132 |
|  | | | | D67k...aQrN | 215 | read now | 15 (7.0%) | 15 (7.0%) | 175 |
|  | | | | DNEG...YUuA | 169 | read now | 24 (14.2%) | 24 (14.2%) | 109 |
|  | | | | U7Ei...U7zi | 63 | saved read | 7 (11.1%) | 7 (11.1%) | 46 |
| 4t5i...zv6M | 0 | 1 | 2 | 4E75...W9FB | 51 | read now | 0 (0.0%) | 0 (0.0%) | 41 |
|  | | | | H3eK...zHu1 | 89 | read now | 0 (0.0%) | 0 (0.0%) | 74 |
| 5cGo...QG3o | 0 | 1 | 1 | 8zSg...Xd4q | 101 | read now | 0 (0.0%) | 0 (0.0%) | 88 |
| 5jcH...QKrN | 0 | 1 | 1 | CjR9...pvWL | 86 | read now | 0 (0.0%) | 0 (0.0%) | 69 |
| 6RPL...XQZJ | 0 | 1 | 1 | 3EjF...iaU1 | 107 | read now | 0 (0.0%) | 0 (0.0%) | 93 |
| 7jod...fAHT | 0 | 1 | 1 | DBpe...zP1a | 109 | read now | 0 (0.0%) | 0 (0.0%) | 95 |
| 9c4K...P4YN | 0 | 1 | 1 | 6yQC...4UmJ | 99 | read now | 0 (0.0%) | 0 (0.0%) | 84 |
| 9uGN...URFH | 0 | 1 | 1 | ERtV...XDkc | 114 | read now | 0 (0.0%) | 0 (0.0%) | 94 |
| 9vrq...Ps1n | 0 | 1 | 1 | C7ex...Rmko | 110 | read now | 0 (0.0%) | 0 (0.0%) | 92 |
| ACTn...Ydu8 | 0 | 1 | 1 | AzDn...ZapS | 80 | read now | 0 (0.0%) | 0 (0.0%) | 69 |
| AM49...EXRp | 0 | 1 | 1 | LFU9...MUWf | 50 | read now | 0 (0.0%) | 0 (0.0%) | 35 |
| ECDa...i7kV | 0 | 1 | 1 | 72ux...WTo3 | 91 | read now | 0 (0.0%) | 0 (0.0%) | 79 |
| FbAr...c64T | 0 | 1 | 1 | Hc5R...qqwd | 66 | read now | 0 (0.0%) | 0 (0.0%) | 54 |
| Hfab...Jdge | 0 | 1 | 2 | 38ix...9drK | 92 | read now | 0 (0.0%) | 0 (0.0%) | 78 |
|  | | | | 6aQb...VBYm | 76 | read now | 0 (0.0%) | 0 (0.0%) | 65 |
| JvbT...iUma | 0 | 1 | 1 | AMfD...x5xi | 89 | read now | 0 (0.0%) | 0 (0.0%) | 76 |
| L1Tv...oqEx | 0 | 1 | 1 | A215...hz94 | 116 | read now | 0 (0.0%) | 0 (0.0%) | 102 |

Acp7...biNi, its 10 group tokens together: 1,147 first-minute buyers; first SOL from it 55 (4.8%); any SOL from it 55 (4.8%).
4t5i...zv6M, its 2 group tokens together: 140 first-minute buyers; first SOL from it 0 (0.0%); any SOL from it 0 (0.0%).
Hfab...Jdge, its 2 group tokens together: 168 first-minute buyers; first SOL from it 0 (0.0%); any SOL from it 0 (0.0%).
One traced regular (BGM1...5isS) received SOL from 15 of these creators in its first 25 transactions; its first SOL came from GvGw...fGqd.

Creator addresses: Acp7...biNi Acp7wNgoW3rdKYqJGouYWeCyTy1DWNpjsM8gvgCjbiNi; 4t5i...zv6M 4t5i1aPHhY5fjuk7EHzyC2Cqj8R9oEkYsQa3KgfGzv6M; 5cGo...QG3o 5cGo66AxxLYw8zA38fDBHKN6XKmUHcyH5j4VARJnQG3o; 5jcH...QKrN 5jcHWa8QU11MSRv5Q8kJvH76NpVPHuUik6wHkeCnQKrN; 6RPL...XQZJ 6RPLzirr9cBRrz2iSqo2GTZoqtzniXFpbTiR6D93XQZJ; 7jod...fAHT 7jodJtcqA2n5F1xcmu2525gZkwtueFCQgbT7nfADfAHT; 9c4K...P4YN 9c4KmHVq38PgnHTUJKHEPBTA3VsV8K9zHFqhSLKKP4YN; 9uGN...URFH 9uGNorXHRBpUUwrVZL5k3H2i2gdHsLnyQWkjVx7pURFH; 9vrq...Ps1n 9vrqY7JAXUGyd72BNE9JCyNA2aUEZZyKq96fUBJCPs1n; ACTn...Ydu8 ACTnVe4RUS4Pma5z2LvUSov593f5ZdqA5jDzdB4KYdu8; AM49...EXRp AM49jS6guUsrdB12yDgFdU3UJfuDzvwfhYHgRqoxEXRp; ECDa...i7kV ECDaL5hWcybJWjg5en3u3eyEdzS9ZfC2G4JNbNwbi7kV; FbAr...c64T FbArbhpfGbK7T3sE3Mgq3K2TVpxouuGDEjpazsRnc64T; Hfab...Jdge Hfabp3mY31b1KvRv9iNVTcZkNSEeyq9e8ZRrCAftJdge; JvbT...iUma JvbTqiX3afUndnc2ibWtaKDLLZPr9mXfiGshekRiUma; L1Tv...oqEx L1TvRDpamrCNEnhLrJhXZfuq3zDgSVziVZ1KoynoqEx.
Token addresses: 2YBC...HHTA 2YBCh1JCfUpBeP1bA2CbezMJdSHpgk4Uvmt7SsssHHTA; 61sV...zS9d 61sVgMWJPkQVeA6vzmhMP3DVvhL8V4djAWJpuxGKzS9d; 69QK...oPjz 69QKQhg2ctd77cjm7hthCJYVDNrncnj52jSAmxb7oPjz; 79U9...pA4Z 79U9aW8Nppvz7qW1XLoTqMNjpwB8tW7cjxkm5hZQpA4Z; 8JuX...jFCY 8JuXNyNMDdf32Kuy5WpLXvbqFhi1iyjpepZCjUtjjFCY; AFCV...MtHs AFCVgvn2xSVVSkMFhZ1nr2M1Db3vLZhJFsBmDrAiMtHs; Avgo...tnsW AvgoH441JFSKKaC9Y2QtT3VgSJRjLciG8gAEzB54tnsW; D67k...aQrN D67kqxjF61tM4dpLk7faT1dvs34qqC3X26WB9cWVaQrN; DNEG...YUuA DNEGT8YUKAJvjyrWxL7odUSdX1k1nz6Xroc4chjxYUuA; U7Ei...U7zi U7EiEeCULdBx1iYCXcWSpUsa7joQ3Hi9AUGUULNU7zi; 4E75...W9FB 4E753tWNQRaM29qYgVPYnBmuCKrNJHHYhqKHvoy8W9FB; H3eK...zHu1 H3eKk5UYujiinxU7zU6h4yYWF4WxJ8SRc3Ya42tYzHu1; 8zSg...Xd4q 8zSgpC4RmbkQTuBSKZhGG3gYpvqBvMVDKFo8ZS4tXd4q; CjR9...pvWL CjR9MamVZ2fd3x1qjRw25ZgFWFjrB8CA9shUHYDUpvWL; 3EjF...iaU1 3EjFx1AXzD6ueukUcmh6KXmCj1wGPxq1MhKioRn5iaU1; DBpe...zP1a DBpe2aLmoeRhGJF3Fnhfhi2xyzW4qUuYCbPPH2frzP1a; 6yQC...4UmJ 6yQCfpZWjTaCHT52aT7JAnjSupUK7euskaubmjwi4UmJ; ERtV...XDkc ERtVZFMCxjk1CkoehLmFbmtSzUGMVCoPL6cj7UbTXDkc; C7ex...Rmko C7exkFb1qfPKmA2qr6wjfHjahW7e1cjtZLdAD33HRmko; AzDn...ZapS AzDnERZznbsq2t8ZUEM2Lgz4BvndgttP4GCfpje1ZapS; LFU9...MUWf LFU9ZjfkHi87SGqqWzzXkcE1c6GzfQx2tyFEGMaMUWf; 72ux...WTo3 72uxtpwTVtCQ7iMt2EG4a6nGFnpMofZ436o63ZLtWTo3; Hc5R...qqwd Hc5RswchDLdH5jpVPoJxgJN3wnzJNJ1P1PM49y4zqqwd; 38ix...9drK 38ixTT4vf84eQCSzTg4eiJvyswk5m3kQXNt7Ugo79drK; 6aQb...VBYm 6aQbxV7DNxvfmPqg9XkBqCdwzTzAJuXspsaEqiHKVBYm; AMfD...x5xi AMfDCivNkcmn6EV8viKKrv5p8Quxe8hGRc9bkuJRx5xi; A215...hz94 A215Msmp8BYCWzcPmyVKG5xEdJ4QaTYPbCP2uRfwhz94.

### Group 17

Group 17: 409 tokens, 262 creator wallets. Traced regulars (both samples): 440; received SOL from a creator of the group's tokens in their first 25 transactions: 0; first SOL from one: 0; creators that sent SOL to a traced regular: 0.
Creator link, 400 traced, group 17: received SOL from a creator 0; first SOL from a creator 0.

### Group 22

Group 22: 297 tokens, 293 creator wallets. Traced regulars (both samples): 421; received SOL from a creator of the group's tokens in their first 25 transactions: 204; first SOL from one: 102; creators that sent SOL to a traced regular: 5.
Creator link, 400 traced, group 22: received SOL from a creator 194; first SOL from a creator 98.

| creator | traced regulars: first SOL from it | traced regulars: any SOL from it (first 25 transactions) | group tokens it created | token | first-minute buyers | read | first SOL from this creator | any SOL from this creator | regulars of the group among the buyers |
|---|---|---|---|---|---|---|---|---|---|
| 9NHx...j9L8 | 0 | 102 | 1 | MZGM...3tzk | 80 | saved read | 1 (1.2%) | 64 (80.0%) | 66 |
| B3Yk...xpWR | 0 | 102 | 1 | HPzZ...UTe3 | 67 | saved read | 1 (1.5%) | 57 (85.1%) | 59 |
| cYCW...xtMK | 102 | 102 | 1 | Bpm6...j5rz | 72 | read now | 61 (84.7%) | 61 (84.7%) | 64 |
| 5PSx...BZKf | 0 | 92 | 1 | A8MV...hbu8 | 67 | read now | 1 (1.5%) | 49 (73.1%) | 59 |
| H9R7...nC6F | 0 | 17 | 1 | 6o5m...q653 | 64 | read now | 1 (1.6%) | 8 (12.5%) | 56 |


| first SOL from | received SOL from these creators | traced regulars |
|---|---|---|
| 96dx...61ss | 9NHx...j9L8 | 102 |
| cYCW...xtMK | B3Yk...xpWR, cYCW...xtMK, 5PSx...BZKf | 75 |
| cYCW...xtMK | B3Yk...xpWR, cYCW...xtMK, 5PSx...BZKf, H9R7...nC6F | 17 |
| cYCW...xtMK | B3Yk...xpWR, cYCW...xtMK | 10 |

Creator addresses: 9NHx...j9L8 9NHxG8tPD4PeFNMiv6oKkcXj6eDK4oFLfnjJoVd9j9L8; B3Yk...xpWR B3YkAyARoA2bqpgGMMBBFZMa26Rvfi6k1yAdFnZrxpWR; cYCW...xtMK cYCWX7gPVhKWC6cCHEb5L96o5PPkybXT9j3gsg7xtMK; 5PSx...BZKf 5PSxsAXdLYiPKCMA9jqYi6ghWrxuQrLnYxGUk2BYBZKf; H9R7...nC6F H9R7XyNzQ53WEaM4NQddtiERcq8qZp5sWBEt4z3qnC6F.
Token addresses: MZGM...3tzk MZGMQoqgkYDWUTdkj8DtDPMsXv8vpVQJ8ZcYqXN3tzk; HPzZ...UTe3 HPzZ1FBQASDE9PqYCxiJzrQBJLCgoNMdKVQg3PRNUTe3; Bpm6...j5rz Bpm6AcYAhca2pGHH3tKAjispSy7Pa3p4rqVpFsKj5rz; A8MV...hbu8 A8MVCu2g7ws9WLrTbsmmUXaFtKSLyLnzDv2fdMw8hbu8; 6o5m...q653 6o5mHJ6VSihXFpPyFQdUYzf4KSUw4saYcjArn8PFq653.

## 4. Site

- Each confirmed group's page has a "Who funded the regulars" fold (web/public/data/funding.json, written by this
  script): traced regulars, distinct funders and the top three funders' share; groups 16, 17 and 22 from step 2,
  the other groups from the first study. Groups whose top three funders cover under 50%, or whose most common funder funded one regular, say they were funded by many
  wallets. The creator line appears where traced regulars received SOL from a creator of the group's tokens.
- How it works: a section on the funding study and one on the fee study; the sentence on the map's starting view
  corrected (the map opens on every age).
- Result page: "Group 1 median" now reads "Typical launch". Map: opens fitted to the window; a group label flies to the group.

## 5. Proposed home example (not applied)

| token | group | first transaction | first-minute buyers | regulars among them | buys under $1 | median buy | first SOL from the most common funder | distinct first funders | any SOL from the token's creator |
|---|---|---|---|---|---|---|---|---|---|
| Port (61bf...8zUt) | 17 | 2026-09-06 | 369 | 298 | 77.2% | $0.0039 | 292 (FC49...YVn6) | 25 | 0 |
| Rob (7EmR...UuDV) | 17 | 2026-09-06 | 315 | 253 | 71.7% | $0.0040 | 245 (FC49...YVn6) | 35 | 0 |
| MarsCoin (MZGM...3tzk) | 22 | 2026-10-30 | 80 | 67 | 95.7% | $0.4788 | 63 (96dx...61ss) | 17 | 64 |

Proposed: Port (61bf6EKDCEZ7ZStTpPo5vaB49qcUPmGJSXHnWX538zUt), group 17. Panel title in the Goku form: "Port: 369 buyers in 60 seconds. 298 were regulars." A second line the numbers support: "292 of them got their first SOL from the same wallet."
Applying it needs the token in web/public/data/lookup_examples.json (analysis/lookup_examples.py) and new share images.

