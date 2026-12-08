# Token map: fix round

Scripts: analysis/fixapi.py, f0_probe*.py, f1_ohlcv.py, f1b_activity.py, f2_liquidity.py, f3_borrowed.py, f4_launch.py, f4b_linking.py, f5_sample.py, f6_related.py, f7_final.py, f8_report.py. Numbers only.

API calls (ledger data/derived/api_calls_fix.json): **59,273** of 60,000, retries included. Per part: A 56,861 (statuses {'200': 56789}, retries 62); B 1,000 (statuses {'200': 1000}, retries 0); C 5 (statuses {'200': 5}, retries 0); D 1,377 (statuses {'200': 1375}, retries 2); E 3 (statuses {'200': 3}, retries 0); probe 27 (statuses {'404': 6, '200': 21}, retries 0).

Rates: part A 350 calls/min (detached Windows process); parts B and D 45/min; parts C and E 5/min; probes 30/min; the small parts ran one after another next to part A, so all processes together stayed at or under 400/min.

## A. Real activity (daily OHLCV)

Endpoint test on 3 tokens that moved from the pump-fun bonding curve to pumpswap (data/raw/probe/a_*):

| token | token-level endpoint | bonding-curve pool | pumpswap pool |
|---|---|---|---|
| 5Bqnv7Wt...pump | 3 days, 12-01 to 12-03, $172,546 | 1 day, 12-01, $54,454 | 3 days, 12-01 to 12-03, $172,546 |
| CaJY5b6N...pump | 2 days, 10-17 and 12-01, $6,741 | 2 days, 10-17 and 12-01, $6,741 | 2 days, 12-01 and 12-03, $7,081 |
| HSjStsku...pump | 3 days, 12-01 to 12-03, $224,728 | 15 days, 10-26 to 12-01, $74,518 | 3 days, 12-01 to 12-03, $224,728 |

The token-level endpoint returned exactly one pool's candles (the pumpswap pool for two tokens, the curve pool for one), so it does not cover a token across graduation. Used instead: the pool-level endpoint /onchain/networks/solana/pools/{pool}/ohlcv/day?limit=1000&currency=usd on the listing pool of every token, plus the launchpad's migrated destination pool where the launch completed and that pool differs from the listing pool; the two are summed per day.

Part A run: start: 56,807 tasks (50,000 listing pools, 6,807 second pools); calls so far 0; rate 350/min  
finished: 56,807/56,807 tasks; results {'skipped': 54356, '200': 2451}; calls 56,861; retries 62; 8.5 min

Listing-pool OHLCV statuses: {'200': 50000}; tokens with second-pool candles: 6,807.

Definitions (daily candles, UTC days; 'as of the pull' = days up to 2026-12-01, since the listing was fetched 2026-12-02 00:20-01:00 UTC):

- first_trade_day / last_trade_day / active_days: first, last and number of days with volume > 0
- vol_first_24h_usd: volume of the creation UTC day plus the next UTC day (daily candles cannot cut at 24 hours; this covers the first 24 hours and up to 24 hours more)
- vol_lifetime_usd: all volume up to 2026-12-01; vol_7d_before_pull_usd: 2026-11-25 to 2026-12-01
- 24 hours before the pull: approximated by the 2026-12-01 candle (00:00-24:00 UTC; the listing fetch was 20-60 minutes later)
- activity_status: within_7d (last trade 2026-11-25 or later), within_30d (2026-11-02 to 2026-11-24), older, no_trades, no_data
- *_1usd columns: the same, counting only days with at least $1 of volume

| activity_status | any volume | $1+ days only |
|---|---|---|
| within_7d | 49,514 | 28,056 |
| within_30d | 470 | 6,433 |
| older | 13 | 14,536 |
| no_trades | 3 | 975 |
| no_data | 0 | 0 |

Tokens whose last trading day had under $1 of volume: 24,958. Most common last trading days: 2026-11-25 (22,499), 2026-12-01 (10,081), 2026-11-30 (4,257), 2026-11-29 (3,463), 2026-11-26 (3,439), 2026-11-27 (3,194), 2026-11-28 (2,581), 2026-11-23 (147), 2026-11-24 (105), 2026-11-22 (60).

2026-11-25 is the last trading day of 22,499 tokens; their volume that day: median $0.03, p90 $6.89, under $1 for 18,926. The same tokens on the $1 basis: within_7d 3,573, within_30d 4,177, older 14,260, no_trades 489.

Saved vol24 (pool record at the listing) against the 2026-12-01 candle:

| | tokens |
|---|---|
| compared (OHLCV available) | 50,000 |
| saved vol24 > 0 | 27,586 |
| **saved vol24 > 0 and no volume on 2026-12-01** | **19,196** |
| saved vol24 = 0 and volume on 2026-12-01 | 1,691 |
| both > 0 / both 0 | 8,390 / 20,723 |

Active days median 5.0 (p90 26.0), tokens with one active day 735; life (last - first trade day) median 32.0 days, 0 days for 735; lifetime volume median $18,854 (p90 $842,202); first-24h volume median $15,266; tokens with volume in the 7 days before the pull 49,514.

## B. Real liquidity

Test (data/raw/probe/b_*): /onchain/networks/solana/pools/{pool} has only reserve_in_usd; with include_composition=true it adds base_token_balance, base_token_liquidity_usd, quote_token_balance and quote_token_liquidity_usd. /pools/multi/{50 pools}?include_composition=true returns the same per pool (50 pools per call tested). So the two sides are available and the reserve-vs-FDV fallback was not needed.

Main pool per token: {'listing': 43193, 'migrated_destination': 6807}. 49,998 pools in 1,000 calls; pools returned 49,998.

quote_liquidity_usd = USD liquidity of the SOL, USDC or USDT side. Side found: {'SOL': 40193, 'NaN': 8268, 'USDC': 1446, 'USDT': 93}. liquidity_flag: {'NaN': 41731, 'no SOL/USDC/USDT side': 8268, 'quote side value missing': 1}.

Among 41,731 tokens with a value: zero 109, under $100 33,403, under $1,000 39,882, median $0.28, p90 $300. Values are as of the part B run (2026-12-03/04), not the pull.

## C. Borrowed names

Top 1,000 coins by market cap (/coins/markets, 4 pages of 250) and /coins/list?include_platform=true: 234 of the 1,000 have a Solana address; 26 of those addresses are in the sample (not flagged).

**Flagged: 4,297 tokens** (normalised name or symbol equal to one of the 1,000 coins, different address). By field: {'symbol': 2899, 'both': 1219, 'name': 179}.
Symbol-only matches: 2,899; of these the coin symbol has 1-2 characters in 701 and 3 characters in 856. Flagged tokens whose matched coin is matched by 100+ sampled tokens: 1,000.

Most matched coins: super-inu-2 (218), artificial-inu-3 (196), stonk-3 (174), memecoin-2 (162), solana (126), bitcoin (124), dogelon-mars (99), pi-network (95), official-trump (83), pump-fun (75), marscoin-4 (69), pepe (67), marscat-token (61), useless-3 (58), dogecoin (58), cash-cat (52), anonymous-cat (49), nvidia-robinhood-tokenized-stock (45), usd-coin (45), terra-luna-2 (44).

Per core (cores with 20+ tokens): 1: 1551, 3: 143, 4: 124, 5: 86, 6: 104, 7: 40, 8: 0, 9: 58, 10: 41, 11: 45, 12: 417, 13: 30, 14: 77, 15: 44, 16: 34, 17: 29, 18: 31, 19: 16, 20: 40, 21: 36, 22: 31, 23: 21, 24: 27, 25: 27, 26: 22, 27: 23, 28: 19, 29: 15, 30: 23, 31: 13, 32: 16, 33: 12, 34: 19, 35: 5, 36: 13, 37: 17, 38: 12, 39: 8, 40: 5, 41: 10, 42: 21, 43: 8, 44: 16, 45: 9, 46: 9, 47: 1, 48: 16, 49: 16, 50: 8, 51: 12, 52: 1, 53: 9, 54: 7, 55: 33, 56: 7, 57: 5, 58: 9, 59: 16, 60: 18, 61: 3, 62: 17, 63: 6, 64: 24, 65: 6, 66: 19, 67: 14, 68: 6, 69: 2, 70: 1, 71: 4, 72: 6, 73: 1, 74: 3, 75: 2, 76: 3, 77: 4, 78: 5, 79: 0, 80: 2, 81: 3, 82: 7, 83: 21, 84: 0.

## D. Launch pattern and small trades

Checked first (data/raw/probe/d_*): the trades endpoint (/pools/{pool}/trades) returned only trades from the last 24 hours (at most 300) with tx_from_address, volume_in_usd, kind and block_timestamp; minute OHLCV is still returned for the launch day of 90-day-old pools but has no trade counts and no wallets.

Sample: {'old': 300, 'mid': 150, 'core1': 150} tokens (old cores [3, 5, 6, 8, 9, 10, 11, 15, 16, 17, 18, 23, 24, 25, 26, 28, 29, 30, 31, 32, 33, 34, 36, 38, 41, 44, 45, 46, 52, 53, 55, 59, 60, 61, 62, 64, 66, 73, 81, 84]; mid cores [13, 14, 20, 21, 22, 27, 35, 39, 40, 42, 43, 48, 49, 50, 51, 56, 58, 69, 72, 74, 82, 83]; core 1 sub-cores: 173).

| measure | measurable? | tokens with data (of 600) |
|---|---|---|
| seconds between first and last trade on launch day | yes, at minute resolution (minute candles) | 597 |
| trades in the first 60 seconds | no (minute candles carry volume only; trades cover the last 24 hours) | 0 |
| distinct wallets in the first 60 seconds | no (same reason) | 0 |
| share of first-minute buys under $1 | no (same reason) | 0 |
| most recent trades under $1, their dates and wallets | yes, last 24 hours at fetch time (2026-12-04), up to 300 trades | 42 |

| group | tokens | launch data | launch-day span median (p25 / p75) | span 0 (one minute) | first-minute volume median | with trades last 24 h | trades last 24 h | of those under $1 | dates of under-$1 trades | wallets making under-$1 trades |
|---|---|---|---|---|---|---|---|---|---|---|
| old | 300 | 300 | 9.5 min (3.0 / 32.0) | 12 | $3,615 | 1 | 1 | 1 (100.0%) | 2026-12-03 (1) | 1 |
| mid | 150 | 150 | 453.0 min (120.0 / 673.2) | 4 | $992 | 14 | 372 | 139 (37.4%) | 2026-12-03 (11) | 36 |
| core1 | 150 | 147 | 236.0 min (63.0 / 636.5) | 4 | $4,056 | 27 | 752 | 288 (38.3%) | 2026-12-03 (22) | 103 |

Linking wallets of the old-cohort cores (kept non-hub wallets on 2+ of the core's tokens) against the wallets making the recent under-$1 trades on the core's sampled tokens. First-minute wallets cannot be measured (see above).

| core | tokens | sampled | sampled with trades last 24 h | linking wallets | under-$1 trade wallets | in both | share of linking wallets among under-$1 traders | share of under-$1 traders that are linking wallets |
|---|---|---|---|---|---|---|---|---|
| 3 | 1,689 | 8 | 0 | 2,043 | 0 | 0 | 0.0% |  |
| 5 | 1,505 | 8 | 0 | 1,956 | 0 | 0 | 0.0% |  |
| 6 | 1,095 | 8 | 0 | 6,668 | 0 | 0 | 0.0% |  |
| 8 | 700 | 8 | 0 | 757 | 0 | 0 | 0.0% |  |
| 9 | 521 | 8 | 0 | 836 | 0 | 0 | 0.0% |  |
| 10 | 505 | 8 | 1 | 1,383 | 1 | 0 | 0.0% | 0.0% |
| 11 | 495 | 8 | 0 | 918 | 0 | 0 | 0.0% |  |
| 15 | 476 | 8 | 0 | 850 | 0 | 0 | 0.0% |  |
| 16 | 417 | 8 | 0 | 1,955 | 0 | 0 | 0.0% |  |
| 17 | 409 | 8 | 0 | 1,772 | 0 | 0 | 0.0% |  |
| 18 | 375 | 8 | 0 | 1,781 | 0 | 0 | 0.0% |  |
| 23 | 291 | 8 | 0 | 756 | 0 | 0 | 0.0% |  |
| 24 | 262 | 8 | 0 | 547 | 0 | 0 | 0.0% |  |
| 25 | 257 | 8 | 0 | 394 | 0 | 0 | 0.0% |  |
| 26 | 242 | 8 | 0 | 1,064 | 0 | 0 | 0.0% |  |
| 28 | 226 | 8 | 0 | 783 | 0 | 0 | 0.0% |  |
| 29 | 225 | 8 | 0 | 1,699 | 0 | 0 | 0.0% |  |
| 30 | 225 | 8 | 0 | 551 | 0 | 0 | 0.0% |  |
| 31 | 222 | 8 | 0 | 731 | 0 | 0 | 0.0% |  |
| 32 | 218 | 8 | 0 | 921 | 0 | 0 | 0.0% |  |
| 33 | 215 | 7 | 0 | 485 | 0 | 0 | 0.0% |  |
| 34 | 204 | 7 | 0 | 785 | 0 | 0 | 0.0% |  |
| 36 | 186 | 7 | 0 | 988 | 0 | 0 | 0.0% |  |
| 38 | 176 | 7 | 0 | 604 | 0 | 0 | 0.0% |  |
| 41 | 152 | 7 | 0 | 333 | 0 | 0 | 0.0% |  |
| 44 | 144 | 7 | 0 | 275 | 0 | 0 | 0.0% |  |
| 45 | 143 | 7 | 0 | 474 | 0 | 0 | 0.0% |  |
| 46 | 142 | 7 | 0 | 396 | 0 | 0 | 0.0% |  |
| 52 | 114 | 7 | 0 | 683 | 0 | 0 | 0.0% |  |
| 53 | 111 | 7 | 0 | 256 | 0 | 0 | 0.0% |  |
| 55 | 101 | 7 | 0 | 594 | 0 | 0 | 0.0% |  |
| 59 | 89 | 7 | 0 | 253 | 0 | 0 | 0.0% |  |
| 60 | 88 | 7 | 0 | 593 | 0 | 0 | 0.0% |  |
| 61 | 87 | 7 | 0 | 420 | 0 | 0 | 0.0% |  |
| 62 | 86 | 7 | 0 | 688 | 0 | 0 | 0.0% |  |
| 64 | 79 | 7 | 0 | 440 | 0 | 0 | 0.0% |  |
| 66 | 75 | 7 | 0 | 472 | 0 | 0 | 0.0% |  |
| 73 | 41 | 7 | 0 | 177 | 0 | 0 | 0.0% |  |
| 81 | 23 | 7 | 0 | 115 | 0 | 0 | 0.0% |  |
| 84 | 20 | 7 | 0 | 118 | 0 | 0 | 0.0% |  |
| all | | | | 37,514 | 1 | 0 | | |

## E. How the sample was drawn

Listing call in the pull (data/scripts/pull.py): `/onchain/pools/megafilter?networks=solana&sort=pool_created_at_desc&page=N&pool_created_hour_min=..&pool_created_hour_max=..`; 20 pools per page; one-hour absolute windows from 7 to 90 days before T0 = 2026-12-02 00:19:41 UTC (1,992 windows); a window was listed in full when page 1 held under 20 pools or the estimated total was 100 or fewer, otherwise random non-overlapping slices were listed (up to 3 pages per slice, until 100 pools or 12 slices). No volume, liquidity or activity filter. Then /onchain/networks/solana/tokens/multi/{50}?include=top_pools for the first-pool check, the 7-90-day age filter, wSOL and 65 stablecoins excluded, an even per-window cap (68) and a seeded random draw.

- 2026-12-02 00:19 UTC: Phase B (pool listing): 1,992 of 1,992 one-hour windows to list.
- 2026-12-02 00:20 UTC: PROBLEM: the first Phase B run listed every page of each one-hour window. The window 7 days back held about 20 pools per 30 seconds (roughly 2,400 per hour), so full listing would have used a large share of the quota. Stopped after 107 pages (moved to `data/raw/megafilter_fullhour_attempt1/`, not used). Phase B now lists a window completely only if page 1 suggests 100 or fewer pools; otherwise it collects about 100 pools from random slices of the hour (page 1 of the full hour is kept as a density probe and not used for sampling).
- 2026-12-02 00:21 UTC: Phase B (pool listing): 1,992 of 1,992 one-hour windows to list.
- 2026-12-02 00:52 UTC: Phase B: 1,992/1,992 windows listed (1,741 listed completely, 251 sampled by random slices); 65,676 pool rows collected; estimated pools in range 78,084; 5,142 calls this run.
- 2026-12-02 00:53 UTC: Phase C (first-pool check): 61,136 candidate tokens, 1,223 of 1,223 tokens/multi batches to fetch.
- 2026-12-02 01:01 UTC: Phase D (allocation): 61,136 candidates, 60,728 eligible, sample 50,000 (reused 2,000). Per-window cap 68; 1,653 of 1,992 windows had fewer eligible tokens than the cap. Tokens per day: min 151, median 320, max 1,625. Counters: {'first_pool_outside_7_90d': 490, 'reused_not_in_new_listing': 82}.

Re-test of the listing call on 3 past windows (page 1, same absolute hour):

| window | start (UTC) | age at T0 (days) | pools now | pools at the pull | same pools | returned pools in the sample | of those with no volume in the 30 days before the re-test |
|---|---|---|---|---|---|---|---|
| 1778 | 2026-09-11 21:19 | 81.1 | 17 | 14 | 11 | 7 | 0 |
| 1271 | 2026-10-03 00:19 | 60.0 | 6 | 5 | 3 | 3 | 0 |
| 671 | 2026-10-28 00:19 | 35.0 | 15 | 16 | 12 | 11 | 0 |

Age at T0, 5-day bins (days): [5, 10) 4,771, [10, 15) 6,179, [15, 20) 3,541, [20, 25) 2,844, [25, 30) 4,822, [30, 35) 2,232, [35, 40) 1,543, [40, 45) 1,526, [45, 50) 1,246, [50, 55) 1,375, [55, 60) 1,168, [60, 65) 1,189, [65, 70) 1,014, [70, 75) 1,063, [75, 80) 877, [80, 85) 6,501, [85, 90) 8,109 (min 7.0, max 90.0).

## F. Related cores

83 cores with 20+ tokens, 3,403 pairs; pairs sharing at least one name or developer: 2,124; 5+ shared names: 835; 5+ shared developers: 1. Developer coverage under 50% (token info saved for under half of the tokens): cores [1, 3, 4, 5, 6, 7, 8]; all other cores with 20+ tokens have full coverage.

<details><summary>All 835 pairs with 5+ shared names or developers</summary>

| core | core | shared names | shared developers |
|---|---|---|---|
| 1 | 5 | 249 | 0 |
| 1 | 3 | 228 | 0 |
| 1 | 4 | 216 | 0 |
| 1 | 6 | 159 | 0 |
| 1 | 9 | 145 | 0 |
| 3 | 5 | 133 | 0 |
| 1 | 11 | 132 | 0 |
| 1 | 15 | 126 | 0 |
| 1 | 14 | 111 | 0 |
| 1 | 7 | 109 | 0 |
| 1 | 20 | 107 | 0 |
| 1 | 16 | 98 | 0 |
| 1 | 22 | 95 | 0 |
| 1 | 13 | 94 | 0 |
| 1 | 17 | 91 | 0 |
| 1 | 21 | 90 | 0 |
| 11 | 15 | 89 | 0 |
| 1 | 25 | 88 | 0 |
| 9 | 15 | 85 | 0 |
| 1 | 23 | 81 | 0 |
| 5 | 11 | 78 | 0 |
| 9 | 11 | 77 | 0 |
| 5 | 15 | 72 | 0 |
| 1 | 24 | 71 | 0 |
| 1 | 28 | 71 | 0 |
| 1 | 27 | 70 | 0 |
| 16 | 17 | 70 | 0 |
| 5 | 6 | 68 | 0 |
| 1 | 30 | 65 | 0 |
| 3 | 6 | 64 | 0 |
| 3 | 9 | 63 | 0 |
| 3 | 11 | 63 | 0 |
| 9 | 17 | 63 | 0 |
| 5 | 9 | 60 | 0 |
| 9 | 16 | 60 | 0 |
| 1 | 39 | 58 | 0 |
| 1 | 26 | 57 | 0 |
| 1 | 65 | 57 | 0 |
| 1 | 18 | 55 | 0 |
| 9 | 24 | 55 | 0 |
| 1 | 36 | 54 | 0 |
| 1 | 43 | 54 | 0 |
| 15 | 17 | 54 | 0 |
| 1 | 10 | 53 | 0 |
| 11 | 16 | 53 | 0 |
| 3 | 15 | 52 | 0 |
| 3 | 16 | 51 | 0 |
| 6 | 9 | 51 | 0 |
| 9 | 25 | 51 | 0 |
| 1 | 32 | 50 | 0 |
| 1 | 34 | 50 | 0 |
| 5 | 16 | 50 | 0 |
| 9 | 23 | 50 | 0 |
| 15 | 24 | 50 | 0 |
| 1 | 38 | 49 | 0 |
| 1 | 67 | 49 | 0 |
| 5 | 25 | 49 | 0 |
| 11 | 23 | 49 | 0 |
| 15 | 16 | 49 | 0 |
| 1 | 40 | 48 | 0 |
| 6 | 16 | 48 | 0 |
| 6 | 17 | 48 | 0 |
| 11 | 25 | 48 | 0 |
| 1 | 19 | 47 | 0 |
| 1 | 31 | 47 | 0 |
| 9 | 26 | 47 | 0 |
| 13 | 14 | 47 | 0 |
| 1 | 33 | 46 | 0 |
| 1 | 35 | 46 | 0 |
| 1 | 51 | 46 | 0 |
| 1 | 45 | 45 | 0 |
| 3 | 28 | 45 | 0 |
| 1 | 46 | 43 | 0 |
| 3 | 17 | 43 | 0 |
| 3 | 25 | 43 | 0 |
| 6 | 11 | 43 | 0 |
| 11 | 17 | 43 | 0 |
| 15 | 25 | 43 | 0 |
| 1 | 12 | 42 | 0 |
| 9 | 31 | 42 | 0 |
| 16 | 33 | 42 | 0 |
| 17 | 24 | 42 | 0 |
| 1 | 29 | 41 | 0 |
| 1 | 37 | 41 | 0 |
| 1 | 48 | 41 | 0 |
| 5 | 24 | 41 | 0 |
| 6 | 15 | 41 | 0 |
| 6 | 31 | 41 | 0 |
| 9 | 36 | 41 | 0 |
| 16 | 32 | 41 | 0 |
| 4 | 10 | 40 | 5 |
| 1 | 63 | 40 | 0 |
| 5 | 23 | 40 | 0 |
| 6 | 18 | 40 | 0 |
| 11 | 24 | 40 | 0 |
| 15 | 26 | 40 | 0 |
| 9 | 32 | 39 | 0 |
| 11 | 28 | 39 | 0 |
| 11 | 30 | 39 | 0 |
| 17 | 26 | 39 | 0 |
| 17 | 36 | 39 | 0 |
| 17 | 33 | 38 | 0 |
| 17 | 34 | 38 | 0 |
| 1 | 50 | 37 | 0 |
| 5 | 17 | 37 | 0 |
| 6 | 26 | 37 | 0 |
| 9 | 28 | 37 | 0 |
| 9 | 38 | 37 | 0 |
| 15 | 36 | 37 | 0 |
| 17 | 32 | 37 | 0 |
| 23 | 25 | 37 | 0 |
| 5 | 28 | 36 | 0 |
| 15 | 23 | 36 | 0 |
| 16 | 24 | 36 | 0 |
| 16 | 26 | 36 | 0 |
| 1 | 41 | 35 | 0 |
| 3 | 14 | 35 | 0 |
| 5 | 31 | 35 | 0 |
| 6 | 14 | 35 | 0 |
| 15 | 32 | 35 | 0 |
| 17 | 31 | 35 | 0 |
| 1 | 54 | 34 | 1 |
| 3 | 23 | 34 | 0 |
| 6 | 24 | 34 | 0 |
| 16 | 36 | 34 | 0 |
| 17 | 23 | 34 | 0 |
| 6 | 29 | 33 | 0 |
| 9 | 33 | 33 | 0 |
| 15 | 30 | 33 | 0 |
| 16 | 31 | 33 | 0 |
| 1 | 42 | 32 | 0 |
| 6 | 32 | 32 | 0 |
| 6 | 38 | 32 | 0 |
| 9 | 30 | 32 | 0 |
| 11 | 26 | 32 | 0 |
| 16 | 38 | 32 | 0 |
| 25 | 28 | 32 | 0 |
| 3 | 29 | 31 | 0 |
| 5 | 29 | 31 | 0 |
| 9 | 45 | 31 | 0 |
| 11 | 32 | 31 | 0 |
| 15 | 28 | 31 | 0 |
| 15 | 33 | 31 | 0 |
| 16 | 34 | 31 | 0 |
| 16 | 44 | 31 | 0 |
| 20 | 22 | 31 | 0 |
| 23 | 26 | 31 | 0 |
| 26 | 33 | 31 | 0 |
| 1 | 56 | 30 | 0 |
| 1 | 58 | 30 | 0 |
| 5 | 26 | 30 | 0 |
| 6 | 33 | 30 | 0 |
| 9 | 34 | 30 | 0 |
| 9 | 46 | 30 | 0 |
| 11 | 33 | 30 | 0 |
| 11 | 45 | 30 | 0 |
| 15 | 38 | 30 | 0 |
| 17 | 44 | 30 | 0 |
| 26 | 34 | 30 | 0 |
| 26 | 36 | 30 | 0 |
| 31 | 38 | 30 | 0 |
| 1 | 68 | 29 | 0 |
| 1 | 75 | 29 | 0 |
| 5 | 14 | 29 | 0 |
| 6 | 34 | 29 | 0 |
| 11 | 31 | 29 | 0 |
| 11 | 36 | 29 | 0 |
| 15 | 45 | 29 | 0 |
| 23 | 24 | 29 | 0 |
| 23 | 38 | 29 | 0 |
| 26 | 32 | 29 | 0 |
| 33 | 34 | 29 | 0 |
| 3 | 18 | 28 | 0 |
| 3 | 26 | 28 | 0 |
| 3 | 30 | 28 | 0 |
| 4 | 7 | 28 | 0 |
| 6 | 36 | 28 | 0 |
| 16 | 28 | 28 | 0 |
| 24 | 26 | 28 | 0 |
| 31 | 33 | 28 | 0 |
| 1 | 69 | 27 | 0 |
| 3 | 4 | 27 | 0 |
| 5 | 18 | 27 | 0 |
| 5 | 30 | 27 | 0 |
| 6 | 7 | 27 | 0 |
| 15 | 31 | 27 | 0 |
| 16 | 30 | 27 | 0 |
| 17 | 38 | 27 | 0 |
| 26 | 31 | 27 | 0 |
| 31 | 32 | 27 | 0 |
| 32 | 36 | 27 | 0 |
| 14 | 20 | 26 | 1 |
| 1 | 44 | 26 | 0 |
| 1 | 49 | 26 | 0 |
| 3 | 7 | 26 | 0 |
| 3 | 31 | 26 | 0 |
| 3 | 32 | 26 | 0 |
| 3 | 46 | 26 | 0 |
| 5 | 34 | 26 | 0 |
| 6 | 23 | 26 | 0 |
| 6 | 25 | 26 | 0 |
| 9 | 14 | 26 | 0 |
| 9 | 44 | 26 | 0 |
| 11 | 34 | 26 | 0 |
| 15 | 34 | 26 | 0 |
| 16 | 23 | 26 | 0 |
| 17 | 28 | 26 | 0 |
| 17 | 30 | 26 | 0 |
| 20 | 27 | 26 | 0 |
| 22 | 27 | 26 | 0 |
| 23 | 28 | 26 | 0 |
| 23 | 30 | 26 | 0 |
| 23 | 31 | 26 | 0 |
| 26 | 28 | 26 | 0 |
| 38 | 44 | 26 | 0 |
| 3 | 24 | 25 | 0 |
| 4 | 5 | 25 | 0 |
| 5 | 38 | 25 | 0 |
| 6 | 13 | 25 | 0 |
| 9 | 18 | 25 | 0 |
| 24 | 28 | 25 | 0 |
| 24 | 30 | 25 | 0 |
| 24 | 32 | 25 | 0 |
| 31 | 36 | 25 | 0 |
| 34 | 36 | 25 | 0 |
| 36 | 38 | 24 | 1 |
| 5 | 32 | 24 | 0 |
| 5 | 33 | 24 | 0 |
| 11 | 46 | 24 | 0 |
| 14 | 22 | 24 | 0 |
| 15 | 46 | 24 | 0 |
| 16 | 25 | 24 | 0 |
| 17 | 25 | 24 | 0 |
| 31 | 34 | 24 | 0 |
| 32 | 34 | 24 | 0 |
| 34 | 38 | 24 | 0 |
| 5 | 7 | 23 | 0 |
| 5 | 45 | 23 | 0 |
| 5 | 46 | 23 | 0 |
| 15 | 41 | 23 | 0 |
| 23 | 33 | 23 | 0 |
| 25 | 26 | 23 | 0 |
| 25 | 30 | 23 | 0 |
| 33 | 38 | 23 | 0 |
| 24 | 31 | 22 | 1 |
| 3 | 13 | 22 | 0 |
| 3 | 36 | 22 | 0 |
| 3 | 45 | 22 | 0 |
| 6 | 30 | 22 | 0 |
| 15 | 44 | 22 | 0 |
| 17 | 45 | 22 | 0 |
| 23 | 36 | 22 | 0 |
| 1 | 76 | 21 | 0 |
| 5 | 36 | 21 | 0 |
| 6 | 41 | 21 | 0 |
| 11 | 41 | 21 | 0 |
| 23 | 32 | 21 | 0 |
| 23 | 34 | 21 | 0 |
| 28 | 30 | 21 | 0 |
| 33 | 36 | 21 | 0 |
| 3 | 38 | 20 | 0 |
| 6 | 45 | 20 | 0 |
| 6 | 55 | 20 | 0 |
| 14 | 15 | 20 | 0 |
| 14 | 16 | 20 | 0 |
| 14 | 27 | 20 | 0 |
| 16 | 45 | 20 | 0 |
| 21 | 22 | 20 | 0 |
| 24 | 33 | 20 | 0 |
| 33 | 45 | 20 | 0 |
| 1 | 59 | 19 | 0 |
| 1 | 64 | 19 | 0 |
| 3 | 34 | 19 | 0 |
| 6 | 28 | 19 | 0 |
| 14 | 17 | 19 | 0 |
| 17 | 18 | 19 | 0 |
| 24 | 45 | 19 | 0 |
| 25 | 34 | 19 | 0 |
| 25 | 36 | 19 | 0 |
| 25 | 38 | 19 | 0 |
| 26 | 30 | 19 | 0 |
| 26 | 38 | 19 | 0 |
| 26 | 45 | 19 | 0 |
| 32 | 33 | 19 | 0 |
| 20 | 21 | 18 | 1 |
| 1 | 57 | 18 | 0 |
| 3 | 33 | 18 | 0 |
| 4 | 6 | 18 | 0 |
| 6 | 44 | 18 | 0 |
| 11 | 14 | 18 | 0 |
| 11 | 38 | 18 | 0 |
| 11 | 44 | 18 | 0 |
| 13 | 22 | 18 | 0 |
| 14 | 18 | 18 | 0 |
| 14 | 38 | 18 | 0 |
| 16 | 46 | 18 | 0 |
| 17 | 41 | 18 | 0 |
| 22 | 51 | 18 | 0 |
| 24 | 34 | 18 | 0 |
| 24 | 36 | 18 | 0 |
| 24 | 38 | 18 | 0 |
| 25 | 45 | 18 | 0 |
| 26 | 41 | 18 | 0 |
| 26 | 44 | 18 | 0 |
| 32 | 38 | 18 | 0 |
| 9 | 13 | 17 | 0 |
| 13 | 20 | 17 | 0 |
| 13 | 23 | 17 | 0 |
| 22 | 40 | 17 | 0 |
| 28 | 32 | 17 | 0 |
| 34 | 44 | 17 | 0 |
| 36 | 44 | 17 | 0 |
| 37 | 63 | 17 | 0 |
| 38 | 45 | 17 | 0 |
| 16 | 18 | 16 | 1 |
| 1 | 55 | 16 | 0 |
| 11 | 13 | 16 | 0 |
| 13 | 15 | 16 | 0 |
| 13 | 17 | 16 | 0 |
| 14 | 28 | 16 | 0 |
| 14 | 31 | 16 | 0 |
| 17 | 46 | 16 | 0 |
| 18 | 23 | 16 | 0 |
| 24 | 25 | 16 | 0 |
| 24 | 41 | 16 | 0 |
| 24 | 46 | 16 | 0 |
| 25 | 46 | 16 | 0 |
| 28 | 45 | 16 | 0 |
| 30 | 32 | 16 | 0 |
| 30 | 33 | 16 | 0 |
| 31 | 44 | 16 | 0 |
| 32 | 44 | 16 | 0 |
| 33 | 44 | 16 | 0 |
| 1 | 53 | 15 | 0 |
| 5 | 13 | 15 | 0 |
| 7 | 29 | 15 | 0 |
| 11 | 18 | 15 | 0 |
| 13 | 34 | 15 | 0 |
| 14 | 23 | 15 | 0 |
| 16 | 41 | 15 | 0 |
| 18 | 29 | 15 | 0 |
| 18 | 31 | 15 | 0 |
| 22 | 35 | 15 | 0 |
| 22 | 42 | 15 | 0 |
| 23 | 45 | 15 | 0 |
| 23 | 46 | 15 | 0 |
| 25 | 32 | 15 | 0 |
| 28 | 31 | 15 | 0 |
| 28 | 36 | 15 | 0 |
| 28 | 38 | 15 | 0 |
| 30 | 34 | 15 | 0 |
| 20 | 56 | 14 | 4 |
| 20 | 39 | 14 | 3 |
| 20 | 49 | 14 | 3 |
| 20 | 50 | 14 | 2 |
| 1 | 70 | 14 | 0 |
| 1 | 73 | 14 | 0 |
| 1 | 77 | 14 | 0 |
| 1 | 81 | 14 | 0 |
| 3 | 10 | 14 | 0 |
| 6 | 37 | 14 | 0 |
| 6 | 73 | 14 | 0 |
| 9 | 41 | 14 | 0 |
| 13 | 16 | 14 | 0 |
| 14 | 24 | 14 | 0 |
| 14 | 26 | 14 | 0 |
| 14 | 29 | 14 | 0 |
| 14 | 32 | 14 | 0 |
| 14 | 51 | 14 | 0 |
| 15 | 18 | 14 | 0 |
| 25 | 41 | 14 | 0 |
| 33 | 41 | 14 | 0 |
| 34 | 46 | 14 | 0 |
| 1 | 61 | 13 | 0 |
| 1 | 66 | 13 | 0 |
| 1 | 72 | 13 | 0 |
| 3 | 41 | 13 | 0 |
| 3 | 62 | 13 | 0 |
| 4 | 9 | 13 | 0 |
| 4 | 13 | 13 | 0 |
| 5 | 20 | 13 | 0 |
| 5 | 41 | 13 | 0 |
| 6 | 10 | 13 | 0 |
| 6 | 59 | 13 | 0 |
| 9 | 29 | 13 | 0 |
| 13 | 21 | 13 | 0 |
| 14 | 33 | 13 | 0 |
| 15 | 29 | 13 | 0 |
| 18 | 24 | 13 | 0 |
| 18 | 38 | 13 | 0 |
| 20 | 51 | 13 | 0 |
| 21 | 35 | 13 | 0 |
| 22 | 49 | 13 | 0 |
| 25 | 31 | 13 | 0 |
| 25 | 33 | 13 | 0 |
| 28 | 33 | 13 | 0 |
| 28 | 34 | 13 | 0 |
| 28 | 41 | 13 | 0 |
| 31 | 41 | 13 | 0 |
| 32 | 45 | 13 | 0 |
| 36 | 45 | 13 | 0 |
| 44 | 45 | 13 | 0 |
| 18 | 26 | 12 | 1 |
| 18 | 34 | 12 | 1 |
| 1 | 74 | 12 | 0 |
| 3 | 53 | 12 | 0 |
| 4 | 11 | 12 | 0 |
| 4 | 21 | 12 | 0 |
| 4 | 37 | 12 | 0 |
| 5 | 64 | 12 | 0 |
| 6 | 20 | 12 | 0 |
| 6 | 46 | 12 | 0 |
| 6 | 66 | 12 | 0 |
| 7 | 14 | 12 | 0 |
| 7 | 37 | 12 | 0 |
| 13 | 18 | 12 | 0 |
| 13 | 25 | 12 | 0 |
| 13 | 36 | 12 | 0 |
| 14 | 34 | 12 | 0 |
| 14 | 48 | 12 | 0 |
| 18 | 28 | 12 | 0 |
| 18 | 32 | 12 | 0 |
| 18 | 36 | 12 | 0 |
| 20 | 40 | 12 | 0 |
| 21 | 39 | 12 | 0 |
| 23 | 44 | 12 | 0 |
| 30 | 31 | 12 | 0 |
| 30 | 36 | 12 | 0 |
| 34 | 45 | 12 | 0 |
| 43 | 58 | 12 | 0 |
| 54 | 69 | 12 | 0 |
| 34 | 73 | 11 | 1 |
| 4 | 14 | 11 | 0 |
| 4 | 20 | 11 | 0 |
| 4 | 29 | 11 | 0 |
| 6 | 63 | 11 | 0 |
| 7 | 18 | 11 | 0 |
| 9 | 55 | 11 | 0 |
| 13 | 26 | 11 | 0 |
| 13 | 29 | 11 | 0 |
| 13 | 31 | 11 | 0 |
| 16 | 55 | 11 | 0 |
| 17 | 29 | 11 | 0 |
| 21 | 40 | 11 | 0 |
| 21 | 51 | 11 | 0 |
| 22 | 48 | 11 | 0 |
| 23 | 41 | 11 | 0 |
| 27 | 51 | 11 | 0 |
| 28 | 44 | 11 | 0 |
| 30 | 38 | 11 | 0 |
| 30 | 46 | 11 | 0 |
| 31 | 55 | 11 | 0 |
| 32 | 46 | 11 | 0 |
| 36 | 46 | 11 | 0 |
| 20 | 48 | 10 | 1 |
| 1 | 47 | 10 | 0 |
| 1 | 60 | 10 | 0 |
| 3 | 20 | 10 | 0 |
| 4 | 17 | 10 | 0 |
| 4 | 18 | 10 | 0 |
| 4 | 22 | 10 | 0 |
| 4 | 24 | 10 | 0 |
| 4 | 27 | 10 | 0 |
| 4 | 63 | 10 | 0 |
| 4 | 67 | 10 | 0 |
| 5 | 22 | 10 | 0 |
| 5 | 53 | 10 | 0 |
| 6 | 60 | 10 | 0 |
| 6 | 62 | 10 | 0 |
| 6 | 64 | 10 | 0 |
| 6 | 69 | 10 | 0 |
| 6 | 76 | 10 | 0 |
| 7 | 68 | 10 | 0 |
| 7 | 76 | 10 | 0 |
| 14 | 25 | 10 | 0 |
| 16 | 73 | 10 | 0 |
| 22 | 39 | 10 | 0 |
| 26 | 73 | 10 | 0 |
| 27 | 49 | 10 | 0 |
| 28 | 46 | 10 | 0 |
| 31 | 45 | 10 | 0 |
| 32 | 73 | 10 | 0 |
| 35 | 50 | 10 | 0 |
| 38 | 41 | 10 | 0 |
| 1 | 62 | 9 | 0 |
| 3 | 12 | 9 | 0 |
| 3 | 76 | 9 | 0 |
| 5 | 44 | 9 | 0 |
| 5 | 62 | 9 | 0 |
| 5 | 73 | 9 | 0 |
| 6 | 54 | 9 | 0 |
| 7 | 9 | 9 | 0 |
| 7 | 11 | 9 | 0 |
| 7 | 13 | 9 | 0 |
| 7 | 15 | 9 | 0 |
| 9 | 10 | 9 | 0 |
| 9 | 73 | 9 | 0 |
| 10 | 11 | 9 | 0 |
| 10 | 17 | 9 | 0 |
| 13 | 24 | 9 | 0 |
| 13 | 27 | 9 | 0 |
| 13 | 30 | 9 | 0 |
| 13 | 33 | 9 | 0 |
| 13 | 38 | 9 | 0 |
| 13 | 48 | 9 | 0 |
| 14 | 35 | 9 | 0 |
| 14 | 36 | 9 | 0 |
| 14 | 42 | 9 | 0 |
| 14 | 44 | 9 | 0 |
| 14 | 46 | 9 | 0 |
| 14 | 55 | 9 | 0 |
| 14 | 56 | 9 | 0 |
| 18 | 25 | 9 | 0 |
| 18 | 55 | 9 | 0 |
| 18 | 62 | 9 | 0 |
| 20 | 42 | 9 | 0 |
| 21 | 42 | 9 | 0 |
| 24 | 44 | 9 | 0 |
| 26 | 46 | 9 | 0 |
| 26 | 55 | 9 | 0 |
| 29 | 62 | 9 | 0 |
| 31 | 73 | 9 | 0 |
| 32 | 41 | 9 | 0 |
| 35 | 39 | 9 | 0 |
| 36 | 41 | 9 | 0 |
| 41 | 45 | 9 | 0 |
| 54 | 63 | 9 | 0 |
| 15 | 66 | 8 | 1 |
| 18 | 41 | 8 | 1 |
| 18 | 45 | 8 | 1 |
| 18 | 73 | 8 | 1 |
| 1 | 71 | 8 | 0 |
| 1 | 78 | 8 | 0 |
| 4 | 12 | 8 | 0 |
| 4 | 16 | 8 | 0 |
| 4 | 42 | 8 | 0 |
| 4 | 76 | 8 | 0 |
| 5 | 10 | 8 | 0 |
| 5 | 21 | 8 | 0 |
| 5 | 66 | 8 | 0 |
| 6 | 81 | 8 | 0 |
| 7 | 20 | 8 | 0 |
| 7 | 54 | 8 | 0 |
| 9 | 66 | 8 | 0 |
| 11 | 29 | 8 | 0 |
| 13 | 32 | 8 | 0 |
| 13 | 49 | 8 | 0 |
| 13 | 51 | 8 | 0 |
| 14 | 21 | 8 | 0 |
| 14 | 49 | 8 | 0 |
| 21 | 48 | 8 | 0 |
| 21 | 58 | 8 | 0 |
| 22 | 56 | 8 | 0 |
| 22 | 74 | 8 | 0 |
| 25 | 29 | 8 | 0 |
| 25 | 44 | 8 | 0 |
| 27 | 48 | 8 | 0 |
| 27 | 72 | 8 | 0 |
| 29 | 31 | 8 | 0 |
| 30 | 41 | 8 | 0 |
| 30 | 44 | 8 | 0 |
| 30 | 45 | 8 | 0 |
| 31 | 46 | 8 | 0 |
| 31 | 60 | 8 | 0 |
| 35 | 48 | 8 | 0 |
| 35 | 51 | 8 | 0 |
| 35 | 58 | 8 | 0 |
| 37 | 54 | 8 | 0 |
| 38 | 73 | 8 | 0 |
| 55 | 66 | 8 | 0 |
| 18 | 53 | 7 | 2 |
| 18 | 61 | 7 | 1 |
| 34 | 41 | 7 | 1 |
| 44 | 73 | 7 | 1 |
| 1 | 52 | 7 | 0 |
| 1 | 84 | 7 | 0 |
| 3 | 21 | 7 | 0 |
| 3 | 64 | 7 | 0 |
| 3 | 66 | 7 | 0 |
| 4 | 15 | 7 | 0 |
| 4 | 23 | 7 | 0 |
| 4 | 31 | 7 | 0 |
| 4 | 46 | 7 | 0 |
| 5 | 42 | 7 | 0 |
| 5 | 59 | 7 | 0 |
| 5 | 60 | 7 | 0 |
| 6 | 12 | 7 | 0 |
| 6 | 53 | 7 | 0 |
| 7 | 28 | 7 | 0 |
| 7 | 57 | 7 | 0 |
| 7 | 63 | 7 | 0 |
| 7 | 69 | 7 | 0 |
| 9 | 22 | 7 | 0 |
| 10 | 31 | 7 | 0 |
| 11 | 22 | 7 | 0 |
| 11 | 73 | 7 | 0 |
| 13 | 35 | 7 | 0 |
| 13 | 40 | 7 | 0 |
| 14 | 30 | 7 | 0 |
| 14 | 40 | 7 | 0 |
| 14 | 45 | 7 | 0 |
| 14 | 50 | 7 | 0 |
| 14 | 73 | 7 | 0 |
| 15 | 55 | 7 | 0 |
| 15 | 60 | 7 | 0 |
| 15 | 73 | 7 | 0 |
| 17 | 55 | 7 | 0 |
| 17 | 73 | 7 | 0 |
| 18 | 33 | 7 | 0 |
| 18 | 44 | 7 | 0 |
| 18 | 46 | 7 | 0 |
| 18 | 59 | 7 | 0 |
| 18 | 64 | 7 | 0 |
| 18 | 81 | 7 | 0 |
| 20 | 35 | 7 | 0 |
| 21 | 43 | 7 | 0 |
| 22 | 43 | 7 | 0 |
| 22 | 50 | 7 | 0 |
| 22 | 72 | 7 | 0 |
| 22 | 75 | 7 | 0 |
| 23 | 29 | 7 | 0 |
| 24 | 29 | 7 | 0 |
| 24 | 66 | 7 | 0 |
| 24 | 73 | 7 | 0 |
| 26 | 66 | 7 | 0 |
| 27 | 35 | 7 | 0 |
| 27 | 56 | 7 | 0 |
| 29 | 38 | 7 | 0 |
| 29 | 64 | 7 | 0 |
| 29 | 76 | 7 | 0 |
| 31 | 64 | 7 | 0 |
| 31 | 66 | 7 | 0 |
| 33 | 55 | 7 | 0 |
| 33 | 73 | 7 | 0 |
| 36 | 73 | 7 | 0 |
| 38 | 46 | 7 | 0 |
| 39 | 43 | 7 | 0 |
| 39 | 50 | 7 | 0 |
| 39 | 58 | 7 | 0 |
| 42 | 51 | 7 | 0 |
| 43 | 51 | 7 | 0 |
| 48 | 49 | 7 | 0 |
| 48 | 50 | 7 | 0 |
| 20 | 72 | 6 | 2 |
| 67 | 68 | 6 | 1 |
| 3 | 19 | 6 | 0 |
| 3 | 43 | 6 | 0 |
| 3 | 44 | 6 | 0 |
| 3 | 59 | 6 | 0 |
| 3 | 61 | 6 | 0 |
| 4 | 25 | 6 | 0 |
| 4 | 28 | 6 | 0 |
| 4 | 30 | 6 | 0 |
| 4 | 51 | 6 | 0 |
| 4 | 57 | 6 | 0 |
| 4 | 65 | 6 | 0 |
| 5 | 27 | 6 | 0 |
| 5 | 39 | 6 | 0 |
| 5 | 43 | 6 | 0 |
| 5 | 51 | 6 | 0 |
| 5 | 76 | 6 | 0 |
| 6 | 27 | 6 | 0 |
| 6 | 52 | 6 | 0 |
| 6 | 68 | 6 | 0 |
| 7 | 17 | 6 | 0 |
| 7 | 25 | 6 | 0 |
| 7 | 45 | 6 | 0 |
| 9 | 21 | 6 | 0 |
| 9 | 27 | 6 | 0 |
| 9 | 76 | 6 | 0 |
| 10 | 24 | 6 | 0 |
| 10 | 30 | 6 | 0 |
| 11 | 84 | 6 | 0 |
| 13 | 19 | 6 | 0 |
| 13 | 28 | 6 | 0 |
| 13 | 42 | 6 | 0 |
| 13 | 50 | 6 | 0 |
| 13 | 67 | 6 | 0 |
| 13 | 68 | 6 | 0 |
| 13 | 72 | 6 | 0 |
| 14 | 41 | 6 | 0 |
| 14 | 62 | 6 | 0 |
| 14 | 64 | 6 | 0 |
| 14 | 72 | 6 | 0 |
| 14 | 81 | 6 | 0 |
| 15 | 20 | 6 | 0 |
| 15 | 21 | 6 | 0 |
| 15 | 22 | 6 | 0 |
| 16 | 29 | 6 | 0 |
| 17 | 22 | 6 | 0 |
| 17 | 60 | 6 | 0 |
| 17 | 66 | 6 | 0 |
| 18 | 30 | 6 | 0 |
| 20 | 29 | 6 | 0 |
| 20 | 43 | 6 | 0 |
| 21 | 27 | 6 | 0 |
| 21 | 28 | 6 | 0 |
| 22 | 23 | 6 | 0 |
| 22 | 68 | 6 | 0 |
| 23 | 73 | 6 | 0 |
| 23 | 81 | 6 | 0 |
| 24 | 27 | 6 | 0 |
| 24 | 64 | 6 | 0 |
| 26 | 29 | 6 | 0 |
| 26 | 60 | 6 | 0 |
| 27 | 42 | 6 | 0 |
| 28 | 64 | 6 | 0 |
| 28 | 73 | 6 | 0 |
| 28 | 81 | 6 | 0 |
| 29 | 33 | 6 | 0 |
| 29 | 45 | 6 | 0 |
| 31 | 52 | 6 | 0 |
| 32 | 55 | 6 | 0 |
| 32 | 60 | 6 | 0 |
| 35 | 49 | 6 | 0 |
| 36 | 60 | 6 | 0 |
| 37 | 69 | 6 | 0 |
| 38 | 55 | 6 | 0 |
| 39 | 48 | 6 | 0 |
| 41 | 44 | 6 | 0 |
| 44 | 46 | 6 | 0 |
| 45 | 73 | 6 | 0 |
| 48 | 51 | 6 | 0 |
| 49 | 74 | 6 | 0 |
| 51 | 56 | 6 | 0 |
| 53 | 59 | 6 | 0 |
| 63 | 69 | 6 | 0 |
| 41 | 73 | 5 | 1 |
| 3 | 22 | 5 | 0 |
| 3 | 48 | 5 | 0 |
| 3 | 55 | 5 | 0 |
| 3 | 60 | 5 | 0 |
| 3 | 73 | 5 | 0 |
| 3 | 81 | 5 | 0 |
| 3 | 84 | 5 | 0 |
| 4 | 19 | 5 | 0 |
| 4 | 26 | 5 | 0 |
| 4 | 36 | 5 | 0 |
| 4 | 38 | 5 | 0 |
| 4 | 48 | 5 | 0 |
| 4 | 49 | 5 | 0 |
| 4 | 68 | 5 | 0 |
| 5 | 55 | 5 | 0 |
| 5 | 61 | 5 | 0 |
| 5 | 81 | 5 | 0 |
| 6 | 19 | 5 | 0 |
| 6 | 22 | 5 | 0 |
| 6 | 42 | 5 | 0 |
| 6 | 61 | 5 | 0 |
| 7 | 10 | 5 | 0 |
| 7 | 16 | 5 | 0 |
| 7 | 24 | 5 | 0 |
| 7 | 36 | 5 | 0 |
| 7 | 46 | 5 | 0 |
| 7 | 62 | 5 | 0 |
| 7 | 64 | 5 | 0 |
| 7 | 65 | 5 | 0 |
| 9 | 19 | 5 | 0 |
| 9 | 20 | 5 | 0 |
| 9 | 43 | 5 | 0 |
| 9 | 52 | 5 | 0 |
| 9 | 59 | 5 | 0 |
| 9 | 60 | 5 | 0 |
| 9 | 81 | 5 | 0 |
| 10 | 14 | 5 | 0 |
| 10 | 15 | 5 | 0 |
| 10 | 18 | 5 | 0 |
| 10 | 20 | 5 | 0 |
| 10 | 27 | 5 | 0 |
| 10 | 29 | 5 | 0 |
| 10 | 32 | 5 | 0 |
| 10 | 33 | 5 | 0 |
| 10 | 34 | 5 | 0 |
| 10 | 41 | 5 | 0 |
| 11 | 81 | 5 | 0 |
| 12 | 20 | 5 | 0 |
| 13 | 41 | 5 | 0 |
| 13 | 44 | 5 | 0 |
| 13 | 45 | 5 | 0 |
| 13 | 46 | 5 | 0 |
| 13 | 55 | 5 | 0 |
| 14 | 43 | 5 | 0 |
| 15 | 48 | 5 | 0 |
| 15 | 59 | 5 | 0 |
| 15 | 81 | 5 | 0 |
| 16 | 60 | 5 | 0 |
| 16 | 61 | 5 | 0 |
| 16 | 64 | 5 | 0 |
| 17 | 20 | 5 | 0 |
| 18 | 20 | 5 | 0 |
| 18 | 22 | 5 | 0 |
| 18 | 60 | 5 | 0 |
| 18 | 66 | 5 | 0 |
| 19 | 21 | 5 | 0 |
| 20 | 24 | 5 | 0 |
| 20 | 30 | 5 | 0 |
| 21 | 23 | 5 | 0 |
| 21 | 30 | 5 | 0 |
| 21 | 50 | 5 | 0 |
| 21 | 68 | 5 | 0 |
| 22 | 28 | 5 | 0 |
| 23 | 42 | 5 | 0 |
| 23 | 48 | 5 | 0 |
| 23 | 59 | 5 | 0 |
| 23 | 76 | 5 | 0 |
| 24 | 55 | 5 | 0 |
| 25 | 55 | 5 | 0 |
| 26 | 76 | 5 | 0 |
| 26 | 84 | 5 | 0 |
| 27 | 30 | 5 | 0 |
| 27 | 39 | 5 | 0 |
| 27 | 40 | 5 | 0 |
| 28 | 29 | 5 | 0 |
| 29 | 32 | 5 | 0 |
| 29 | 42 | 5 | 0 |
| 29 | 55 | 5 | 0 |
| 30 | 73 | 5 | 0 |
| 31 | 81 | 5 | 0 |
| 32 | 66 | 5 | 0 |
| 32 | 81 | 5 | 0 |
| 34 | 60 | 5 | 0 |
| 34 | 84 | 5 | 0 |
| 35 | 40 | 5 | 0 |
| 35 | 74 | 5 | 0 |
| 38 | 61 | 5 | 0 |
| 41 | 66 | 5 | 0 |
| 42 | 56 | 5 | 0 |
| 43 | 50 | 5 | 0 |
| 45 | 55 | 5 | 0 |
| 50 | 51 | 5 | 0 |
| 51 | 58 | 5 | 0 |
| 55 | 60 | 5 | 0 |
| 55 | 73 | 5 | 0 |
| 57 | 68 | 5 | 0 |
| 60 | 73 | 5 | 0 |

</details>

## Labels (rebuilt from parts A-D)

- core 1 (21,770): pump-fun 56%, median life 21 d, last $1+ day over 30 d before the pull for 1%, 43% names reused, 7% borrowed names, launch-day trading span median 236 min (150 sampled)
- core 3 (1,689): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 58% names reused, 8% borrowed names, launch-day trading span median 5 min (8 sampled)
- core 4 (1,646): pump-fun 56%, median life 3 d, last $1+ day over 30 d before the pull for 3%, 38% names reused, 8% borrowed names
- core 5 (1,505): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 35% names reused, 6% borrowed names, launch-day trading span median 4 min (8 sampled)
- core 6 (1,095): pumpswap 97%, median life under 1 d, last $1+ day over 30 d before the pull for 94%, 72% names reused, 10% borrowed names, launch-day trading span median 40 min (8 sampled)
- core 7 (723): pump-fun 53%, median life 9 d, last $1+ day over 30 d before the pull for 1%, 67% names reused, 6% borrowed names
- core 8 (700): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 92%, 7% names reused, 0% borrowed names, launch-day trading span median 8 min (8 sampled)
- core 9 (521): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 99%, 32% names reused, 11% borrowed names, launch-day trading span median 8 min (8 sampled)
- core 10 (505): pumpswap 94%, median life under 1 d, last $1+ day over 30 d before the pull for 89%, 25% names reused, 8% borrowed names, launch-day trading span median 291 min (8 sampled)
- core 11 (495): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 29% names reused, 9% borrowed names, launch-day trading span median 3 min (8 sampled)
- core 12 (493): raydium-clmm 100%, median life 54 d, last $1+ day over 30 d before the pull for 0%, 79% names reused, 85% borrowed names
- core 13 (489): meteora-damm-v2 64%, median life under 1 d, last $1+ day over 30 d before the pull for 42%, 64% names reused, 6% borrowed names, launch-day trading span median 124 min (7 sampled)
- core 14 (487): meteora-damm-v2 66%, median life under 1 d, last $1+ day over 30 d before the pull for 44%, 67% names reused, 16% borrowed names, launch-day trading span median 25 min (7 sampled)
- core 15 (476): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 42% names reused, 9% borrowed names, launch-day trading span median 4 min (8 sampled)
- core 16 (417): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 38% names reused, 8% borrowed names, launch-day trading span median 16 min (8 sampled)
- core 17 (409): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 37% names reused, 7% borrowed names, launch-day trading span median 14 min (8 sampled)
- core 18 (375): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 98%, 57% names reused, 8% borrowed names, launch-day trading span median 52 min (8 sampled)
- core 19 (371): pumpswap 81%, median life 32 d, last $1+ day over 30 d before the pull for 5%, 1% names reused, 4% borrowed names
- core 20 (363): meteora-damm-v2 96%, median life under 1 d, last $1+ day over 30 d before the pull for 9%, 40% names reused, 11% borrowed names, launch-day trading span median 128 min (7 sampled)
- core 21 (356): meteora-damm-v2 100%, median life under 1 d, last $1+ day over 30 d before the pull for 26%, 56% names reused, 10% borrowed names, launch-day trading span median 120 min (7 sampled)
- core 22 (297): meteora-damm-v2 92%, median life under 1 d, last $1+ day over 30 d before the pull for 9%, 67% names reused, 10% borrowed names, launch-day trading span median 0 min (7 sampled)
- core 23 (291): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 45% names reused, 7% borrowed names, launch-day trading span median 18 min (8 sampled)
- core 24 (262): pumpswap 99%, median life under 1 d, last $1+ day over 30 d before the pull for 99%, 35% names reused, 10% borrowed names, launch-day trading span median 16 min (8 sampled)
- core 25 (257): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 37% names reused, 11% borrowed names, launch-day trading span median 10 min (8 sampled)
- core 26 (242): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 45% names reused, 9% borrowed names, launch-day trading span median 4 min (8 sampled)
- core 27 (227): meteora-damm-v2 95%, median life under 1 d, last $1+ day over 30 d before the pull for 4%, 84% names reused, 10% borrowed names, launch-day trading span median 752 min (7 sampled)
- core 28 (226): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 97%, 26% names reused, 8% borrowed names, launch-day trading span median 8 min (8 sampled)
- core 29 (225): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 99%, 56% names reused, 7% borrowed names, launch-day trading span median 8 min (8 sampled)
- core 30 (225): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 49% names reused, 10% borrowed names, launch-day trading span median 6 min (8 sampled)
- core 31 (222): pumpswap 98%, median life under 1 d, last $1+ day over 30 d before the pull for 98%, 55% names reused, 6% borrowed names, launch-day trading span median 8 min (8 sampled)
- core 32 (218): pumpswap 99%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 44% names reused, 7% borrowed names, launch-day trading span median 24 min (8 sampled)
- core 33 (215): pumpswap 95%, median life under 1 d, last $1+ day over 30 d before the pull for 99%, 47% names reused, 6% borrowed names, launch-day trading span median 12 min (7 sampled)
- core 34 (204): pumpswap 99%, median life under 1 d, last $1+ day over 30 d before the pull for 98%, 44% names reused, 9% borrowed names, launch-day trading span median 2 min (7 sampled)
- core 35 (190): meteora-damm-v2 100%, median life under 1 d, last $1+ day over 30 d before the pull for 19%, 75% names reused, 3% borrowed names, launch-day trading span median 120 min (7 sampled)
- core 36 (186): pumpswap 99%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 48% names reused, 7% borrowed names, launch-day trading span median 2 min (7 sampled)
- core 37 (184): pump-fun 58%, median life 4 d, last $1+ day over 30 d before the pull for 0%, 60% names reused, 9% borrowed names
- core 38 (176): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 98%, 49% names reused, 7% borrowed names, launch-day trading span median 11 min (7 sampled)
- core 39 (169): meteora-damm-v2 99%, median life under 1 d, last $1+ day over 30 d before the pull for 8%, 37% names reused, 5% borrowed names, launch-day trading span median 680 min (7 sampled)
- core 40 (156): meteora-damm-v2 99%, median life under 1 d, last $1+ day over 30 d before the pull for 5%, 71% names reused, 3% borrowed names, launch-day trading span median 122 min (7 sampled)
- core 41 (152): pumpswap 98%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 33% names reused, 7% borrowed names, launch-day trading span median 7 min (7 sampled)
- core 42 (147): meteora-damm-v2 99%, median life under 1 d, last $1+ day over 30 d before the pull for 14%, 77% names reused, 14% borrowed names, launch-day trading span median 640 min (7 sampled)
- core 43 (145): meteora-damm-v2 100%, median life under 1 d, last $1+ day over 30 d before the pull for 13%, 10% names reused, 6% borrowed names, launch-day trading span median 494 min (7 sampled)
- core 44 (144): pumpswap 99%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 26% names reused, 11% borrowed names, launch-day trading span median 4 min (7 sampled)
- core 45 (143): pumpswap 99%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 43% names reused, 6% borrowed names, launch-day trading span median 3 min (7 sampled)
- core 46 (142): pumpswap 98%, median life under 1 d, last $1+ day over 30 d before the pull for 91%, 20% names reused, 6% borrowed names, launch-day trading span median 17 min (7 sampled)
- core 47 (142): pump-fun 84%, median life 15 d, last $1+ day over 30 d before the pull for 0%, 18% names reused, 1% borrowed names
- core 48 (140): meteora-damm-v2 100%, median life under 1 d, last $1+ day over 30 d before the pull for 16%, 69% names reused, 11% borrowed names, launch-day trading span median 527 min (7 sampled)
- core 49 (138): meteora-damm-v2 100%, median life under 1 d, last $1+ day over 30 d before the pull for 17%, 89% names reused, 12% borrowed names, launch-day trading span median 734 min (7 sampled)
- core 50 (135): meteora-damm-v2 99%, median life under 1 d, last $1+ day over 30 d before the pull for 19%, 34% names reused, 6% borrowed names, launch-day trading span median 124 min (7 sampled)
- core 51 (132): meteora-damm-v2 98%, median life under 1 d, last $1+ day over 30 d before the pull for 11%, 67% names reused, 9% borrowed names, launch-day trading span median 120 min (7 sampled)
- core 52 (114): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 17% names reused, 1% borrowed names, launch-day trading span median 24 min (7 sampled)
- core 53 (111): pumpswap 99%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 54% names reused, 8% borrowed names, launch-day trading span median 40 min (7 sampled)
- core 54 (103): pumpswap 81%, median life 35 d, last $1+ day over 30 d before the pull for 1%, 49% names reused, 7% borrowed names
- core 55 (101): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 74% names reused, 33% borrowed names, launch-day trading span median 30 min (7 sampled)
- core 56 (98): meteora-damm-v2 100%, median life under 1 d, last $1+ day over 30 d before the pull for 3%, 86% names reused, 7% borrowed names, launch-day trading span median 493 min (7 sampled)
- core 57 (96): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 14%, 56% names reused, 5% borrowed names
- core 58 (90): meteora-damm-v2 100%, median life under 1 d, last $1+ day over 30 d before the pull for 14%, 26% names reused, 10% borrowed names, launch-day trading span median 684 min (7 sampled)
- core 59 (89): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 71% names reused, 18% borrowed names, launch-day trading span median 40 min (7 sampled)
- core 60 (88): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 92%, 74% names reused, 20% borrowed names, launch-day trading span median 21 min (7 sampled)
- core 61 (87): pumpswap 99%, median life under 1 d, last $1+ day over 30 d before the pull for 91%, 38% names reused, 3% borrowed names, launch-day trading span median 134 min (7 sampled)
- core 62 (86): pumpswap 98%, median life under 1 d, last $1+ day over 30 d before the pull for 98%, 87% names reused, 20% borrowed names, launch-day trading span median 7 min (7 sampled)
- core 63 (86): pumpswap 92%, median life 11 d, last $1+ day over 30 d before the pull for 0%, 56% names reused, 7% borrowed names
- core 64 (79): pumpswap 97%, median life under 1 d, last $1+ day over 30 d before the pull for 99%, 49% names reused, 30% borrowed names, launch-day trading span median 8 min (7 sampled)
- core 65 (79): meteora-damm-v2 78%, median life under 1 d, last $1+ day over 30 d before the pull for 0%, 22% names reused, 8% borrowed names
- core 66 (75): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 99%, 75% names reused, 25% borrowed names, launch-day trading span median 31 min (7 sampled)
- core 67 (75): meteora-damm-v2 81%, median life under 1 d, last $1+ day over 30 d before the pull for 0%, 37% names reused, 19% borrowed names
- core 68 (73): meteora-dbc 55%, median life under 1 d, last $1+ day over 30 d before the pull for 0%, 74% names reused, 8% borrowed names
- core 69 (64): meteora-damm-v2 75%, median life 28 d, last $1+ day over 30 d before the pull for 0%, 20% names reused, 3% borrowed names, launch-day trading span median 330 min (7 sampled)
- core 70 (48): pumpswap 81%, median life 28 d, last $1+ day over 30 d before the pull for 0%, 0% names reused, 2% borrowed names
- core 71 (46): meteora-dbc 100%, median life 36 d, last $1+ day over 30 d before the pull for 0%, 4% names reused, 9% borrowed names
- core 72 (45): meteora-damm-v2 100%, median life under 1 d, last $1+ day over 30 d before the pull for 18%, 87% names reused, 13% borrowed names, launch-day trading span median 250 min (6 sampled)
- core 73 (41): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 56% names reused, 2% borrowed names, launch-day trading span median 145 min (7 sampled)
- core 74 (41): meteora-damm-v2 100%, median life under 1 d, last $1+ day over 30 d before the pull for 2%, 76% names reused, 7% borrowed names, launch-day trading span median 771 min (6 sampled)
- core 75 (36): pumpswap 97%, median life 4 d, last $1+ day over 30 d before the pull for 3%, 14% names reused, 6% borrowed names
- core 76 (34): pumpswap 91%, median life 15 d, last $1+ day over 30 d before the pull for 29%, 21% names reused, 9% borrowed names
- core 77 (32): pumpswap 94%, median life 20 d, last $1+ day over 30 d before the pull for 0%, 0% names reused, 12% borrowed names
- core 78 (32): meteora-damm-v2 88%, median life under 1 d, last $1+ day over 30 d before the pull for 0%, 50% names reused, 16% borrowed names
- core 79 (29): pumpswap 97%, median life 31 d, last $1+ day over 30 d before the pull for 3%, 0% names reused, 0% borrowed names
- core 80 (29): meteora-dbc 69%, median life 53 d, last $1+ day over 30 d before the pull for 0%, 0% names reused, 7% borrowed names
- core 81 (23): pumpswap 87%, median life under 1 d, last $1+ day over 30 d before the pull for 87%, 17% names reused, 13% borrowed names, launch-day trading span median 13 min (7 sampled)
- core 82 (23): pump-fun 96%, median life 24 d, last $1+ day over 30 d before the pull for 0%, 0% names reused, 30% borrowed names, launch-day trading span median 628 min (6 sampled)
- core 83 (22): raydium-clmm 100%, median life 24 d, last $1+ day over 30 d before the pull for 0%, 50% names reused, 95% borrowed names, launch-day trading span median 568 min (6 sampled)
- core 84 (20): pumpswap 100%, median life under 1 d, last $1+ day over 30 d before the pull for 100%, 20% names reused, 0% borrowed names, launch-day trading span median 14 min (7 sampled)

Sub-cores of core 1 with labels: 173 (in subcores.parquet).

## Data contract

- tokens.parquet: token_address, name, x, y, linked, stable_core_id, stable_group_size, best_run_community_id, best_run_community_size, hub_group, creation_time, dex, vol24_usd, reserve_usd, stable_core_id_v1, hub_group_v1, best_run_community_id_v1, sub_core_id, sub_core_id_v1, first_trade_day, last_trade_day, active_days, vol_first_24h_usd, vol_lifetime_usd, vol_7d_before_pull_usd, activity_status, activity_status_1usd, last_trade_day_1usd, active_days_1usd, life_days, life_days_1usd, vol_24h_before_pull_approx_usd, last_trade_day_any, main_pool, quote_side_token, quote_liquidity_usd, liquidity_flag, borrowed_name, borrowed_name_match, borrowed_name_field
- cores.parquet: core_id, tokens, share_zero_vol24, share_traded_24h, vol24_missing, median_reserve_usd, median_age_days, created_earliest, created_latest, dex_mix, top_dex, top_dex_share, n_dex, share_name_repeated, token_info_tokens, token_info_coverage, dev_lookup_full, distinct_dev_addresses, share_with_dev_address, top3_dev_share, top_dev_tokens, top20_wallets, top20_wallet_inside_share, main_v1_core, has_sub_cores, centre_x, centre_y, confidence, confidence_share_c250, confidence_share_c1000, merged_into, absorbed_core_ids, share_active_7d, share_active_30d, share_older, share_no_trades, share_no_ohlcv, share_active_7d_1usd, share_active_30d_1usd, share_older_1usd, share_no_trades_1usd, median_life_days, median_active_days_1usd, median_vol_lifetime_usd, median_quote_liquidity_usd, share_quote_liquidity_lt_100usd, borrowed_name_count, share_borrowed_name, share_name_reused, top_dex_name, top_dex_share_now, launch_sample_tokens, median_launch_span_minutes, share_recent_trades_under_1usd, label, related_cores
- subcores.parquet: sub_core_id, parent_core_id, tokens, share_zero_vol24, share_traded_24h, vol24_missing, median_reserve_usd, median_age_days, created_earliest, created_latest, dex_mix, top_dex, top_dex_share, n_dex, share_name_repeated, token_info_tokens, token_info_coverage, dev_lookup_full, distinct_dev_addresses, share_with_dev_address, top3_dev_share, top_dev_tokens, top20_wallets, top20_wallet_inside_share, former_core_id, centre_x, centre_y, share_active_7d, share_active_30d, share_older, share_no_trades, share_no_ohlcv, share_active_7d_1usd, share_active_30d_1usd, share_older_1usd, share_no_trades_1usd, median_life_days, median_active_days_1usd, median_vol_lifetime_usd, median_quote_liquidity_usd, share_quote_liquidity_lt_100usd, borrowed_name_count, share_borrowed_name, share_name_reused, top_dex_name, top_dex_share_now, launch_sample_tokens, median_launch_span_minutes, share_recent_trades_under_1usd, label
- new: data/derived/activity.parquet, liquidity.parquet, borrowed.parquet, launch_sample.parquet, related_cores.parquet

## Decisions

1. Part A endpoint: pool-level daily OHLCV (/onchain/networks/solana/pools/{pool}/ohlcv/day?limit=1000&currency=usd), not the token-level endpoint, because the token-level endpoint returned one pool only and missed bonding-curve history in the 3-token test.
1. Part A pools: the listing pool of every token (50,000 calls) plus the launchpad's migrated_destination_pool_address where the launch completed and it differs from the listing pool (6,807 calls); a different saved top pool (332 tokens) was not fetched, to stay inside 60,000 calls.
1. Volumes of the listing and second pool are summed per UTC day.
1. 'As of the pull' = UTC days up to and including 2026-12-01; the 2026-12-02 candle is excluded because most of that day is after the listing fetch.
1. vol_first_24h_usd = volume of the creation UTC day plus the next UTC day (upper bound for the first 24 hours with daily candles).
1. 24 hours before the pull = the 2026-12-01 candle.
1. activity_status: within_7d = last trade on or after 2026-11-25; within_30d = 2026-11-02 to 2026-11-24; older = before 2026-11-02; no_trades; no_data. share_active_30d counts within_7d and within_30d together.
1. A second, $1 basis (days with at least $1 of volume) is kept next to the literal any-volume columns (activity_status_1usd etc.), because many tokens show one day of a few cents long after launch; labels use the $1 basis.
1. Part B: /pools/multi/{50}?include_composition=true; main pool = migrated destination pool when the launch completed and it differs from the listing pool, else the listing pool; quote_liquidity_usd = the SOL (wSOL), USDC or USDT side; liquidity_flag = 'no SOL/USDC/USDT side' or 'pool not returned' when no value.
1. Part C: names and symbols normalised to lower-case letters and digits; name matched to name and symbol to symbol; the token's own address equal to the coin's Solana address is not flagged; the reported coin is the one matched on both fields first, then by market-cap rank. 'Very short' = coin symbol of 1-2 characters (3-character symbols reported separately); 'generic' approximated by coins matched by 100+ sampled tokens.
1. Part D sample: cores with 20+ tokens only; old = median age over 80 days (300 tokens), mid = 25-35 days without core 1 (150), core 1 = its sub-cores of 20+ tokens (150); equal numbers per core (water-filling), seed 42.
1. Part D launch day = the creation UTC day; minute candles of the listing pool from creation to the end of that day (1-2 calls); span = last minus first minute with volume (minute resolution).
1. Part D recent trades from the main pool (as in part B); 'small' = volume_in_usd under $1; wallets = tx_from_address.
1. Linking wallets of a core = kept non-hub (v2 rule) wallets on 2+ of its tokens.
1. Part E re-test windows: pull windows about 85, 60 and 35 days before T0 that were listed in full with 5-20 pools; inactivity measured on the part A candles of the returned pools that are in the sample, against the re-test date.
1. Part F: shared names = distinct normalised names in both cores; shared developers from saved token info only; pairs saved in both directions when at least one is shared; related_cores lists pairs with 5+ of either as 'core (names n, devs m)'.
1. Ledger: one file per part in data/derived/api_calls_fix_parts/ (written only by that part's process) and the aggregate data/derived/api_calls_fix.json; per-part caps add up to under 60,000.
1. Labels: top DEX and share, median life ($1 basis), share whose last $1+ day is over 30 days before the pull, names reused, borrowed names, launch-day span where sampled. No wording about intent.
1. cores.parquet carries median_life_days (first to last $1+ day) instead of median_life_minutes: daily candles resolve days only; minute-level launch timing is median_launch_span_minutes from the part D sample.
1. The site uses the $1 basis (activity_status_1usd for token colours, share_active_7d_1usd in the core list and core panel) and keeps the any-volume columns in the details, because on any volume 49,514 of 50,000 tokens fall in within_7d.

## Problems

- Six probe calls returned 404 because Git Bash rewrote the leading '/' of the API path into a Windows path; they are counted in the ledger. Paths were passed from Python afterwards.
- Graduated pools are only known from launchpad_details saved at the pull; tokens without launchpad_details that moved to another pool use the listing pool alone.
- Liquidity and recent trades are as of the fix round (2026-12-03/04), not the pull.
- The trades endpoint covers only the last 24 hours: launch-minute trades, wallets and buy sizes are not available for any sampled token.
- Part A paused for about 8 hours because the PC went into standby: the log line at 52,000 tasks is 2026-12-04 01:33:38 UTC, the next (54,000) is 10:20:20 UTC. It was stopped at 10:21 UTC with 54,356 of 56,807 files saved and restarted at 21:48 UTC; the restart skipped those 54,356 and fetched 2,451 (finished 21:56:24 UTC, all 56,807 tokens status 200). No data was lost.
- f7_final.py failed on its first run (KeyError 'dex': tokens.parquet already carries dex, and the merge with tokens_base produced dex_x / dex_y); it now uses the existing column and was rerun.

Runtime and peak memory (peak working set of the step's main process; part A ran detached, see fix_A.log):

| step | seconds | peak MB | finished (UTC) |
|---|---|---|---|
| f2_liquidity (fetch run) | 1418.6 | 214.3 | 2026-12-03 23:26:20 UTC |
| f1b_activity | 397.8 | 196.4 | 2026-12-04 22:03:22 UTC |
| f2_liquidity (re-parse, no calls) | 1.9 | 212.1 | 2026-12-03 23:26:36 UTC |
| f3_borrowed | 121.9 | 176.1 | 2026-12-03 23:05:18 UTC |
| f4_launch | 1956.5 | 178.6 | 2026-12-03 23:59:03 UTC |
| f4b_linking | 0.4 | 405.3 | 2026-12-03 23:59:11 UTC |
| f5_sample | 38.7 | 235.1 | 2026-12-04 22:04:22 UTC |
| f6_related | 3.4 | 117.4 | 2026-12-03 23:06:35 UTC |
| f7_final | 4.0 | 208.1 | 2026-12-04 22:04:39 UTC |
