# Numbers audit

Written by analysis/n8_verify.py (`npm run verify` in web/). Every number the site shows, where it comes from, and whether it recomputes from data/derived.

Result: FAIL: facts 1, data files 0, launch rows 0, page numbers 1 failing.

## 1. Facts (web/lib/facts.json)

| key | shown | source | recomputed from data/derived | result |
|---|---|---|---|---|
| dataset_tokens | 50,000 | research/mapproof.md:1075 | 50,000 | ok |
| tokens_30d | 22,166 | research/mapproof.md:1079 | 22,166 | ok |
| cores | 136 | research/mapproof.md:1082 | 136 | ok |
| cores_zero_30d | 40 | research/mapproof.md:1082 | 40 | ok |
| linked_tokens | 43,647 | research/mapproof.md:1080 | 43,647 | ok |
| hubs | 361 | research/maprefine.md:38 | 361 | ok |
| links | 3,901,325 | research/maprefine.md:752 | 3,901,325 | ok |
| ari_500_250 | 0.8848 | research/maprefine.md:763 | 0.8848 | ok |
| ari_500_1000 | 0.8734 | research/maprefine.md:764 | 0.8734 | ok |
| nov25_tokens | 22,499 | research/mapfix.md:43 | 22,499 | ok |
| nov25_median_usd | $0.03 | research/mapfix.md:45 | $0.03 | ok |
| vol24_positive | 27,586 | research/mapfix.md:52 | 27,586 | ok |
| vol24_stale | 19,196 | research/mapfix.md:53 | 19,196 | ok |
| borrowed_tokens | 4,297 | research/mapfix.md:73 | 4,297 | ok |
| borrowed_core | 12 | research/mapfix.md:78 | 12 | ok |
| borrowed_core_count | 417 | research/mapfix.md:78 | 417 | ok |
| related_pairs | 251 | research/mapproof.md:476 | 251 | ok |
| related_pairs_chance | 20.2 | research/mapproof.md:476 | 20.2 | ok |
| oot_test_tokens | 22,166 | research/mapproof.md:774 | 22,166 | ok |
| oot_matched | 18,627 | research/mapproof.md:776 | 18,627 | ok |
| oot_matched_share | 84.0% | research/mapproof.md:776 | 84.0% | ok |
| oot_matched_share_round | 84% | research/mapproof.md:776 | 84% | ok |
| oot_band_days | +1.39 | research/mapproof.md:1005 | +1.39 | ok |
| oot_band_vol24 | -$31,851 | research/mapproof.md:1025 | -$31,851 | ok |
| oot_band_lifetime | -$82,690 | research/mapproof.md:1035 | -$82,690 | ok |
| nov25_chain_wallets | 86 | research/mapproof.md:240 | 86 | ok |
| nov25_chain_trades | 390 | research/mapproof.md:240 | 390 | ok |
| age_80_90_tokens | 14,610 | research/review-2026-12-05-fix-round.md:10 | 14,610 | ok |
| pool_wallets_total | 5,328 | research/launchmap.md:73 | 5,328 | ok |
| pool_wallets_distinct | 5,139 | research/launchmap.md:73 | 5,139 | ok |
| pool_wallets_seen_at_launch | 2,672 | research/launchmap.md:73 | 2,672 | ok |
| related_pairs_raw | 835 | research/mapproof.md:474 | 835 | ok |
| related_pairs_shuffled | 1,513.9 | research/mapproof.md:474 | 1,513.9 | ok |
| bots_top5_share | 5.5% | research/launchmap.md:83 | 5.5% | ok |
| bots_core1_top5_share | 4.4% | research/launchmap.md:83 | 4.4% | ok |
| bots_median_sol | 0.00061 SOL | research/launchmap.md:84 | 0.00061 SOL | ok |
| bots_core1_median_sol | 0.348 SOL | research/launchmap.md:84 | 0.348 SOL | ok |
| bots_under_0001_sol | 72.5% | research/launchmap.md:85 | 72.5% | ok |
| bots_core1_under_0001_sol | 4.0% | research/launchmap.md:85 | 4.0% | ok |
| bots_age_median | 40.9 days | research/launchmap.md:87 | 40.9 days | ok |
| bots_core1_age_median | 28.9 days | research/launchmap.md:87 | 28.9 days | ok |
| bots_age_p25 | 37.6 | research/launchmap.md:88 | 37.6 | ok |
| bots_age_p75 | 43.9 days | research/launchmap.md:88 | 43.9 days | ok |
| bots_age_under_1d | 0.8% | research/launchmap.md:89 | 0.8% | ok |
| bots_sold_share | 86.8% | research/launchmap.md:91 | 86.8% | ok |
| bots_core1_sold_share | 97.7% | research/launchmap.md:91 | 97.7% | ok |
| bots_match_amounts | did not match | research/launchmap.md:83 | did not match | ok |
| bots_match_fresh | did not match | research/launchmap.md:87 | did not match | ok |
| bots_match_sells | did not match | research/launchmap.md:91 | did not match | ok |
| launch_cores_read | 35 | research/launchmap.md:9 | 35 | ok |
| launch_tokens_read | 260 | research/launchmap.md:9 | 260 | ok |
| launch_skipped | 393 | research/launchmap.md:9 | 393 | ok |
| launch_confirmed | 5 | research/launchmap.md:11 | 5 | ok |
| launch_not_confirmed | 30 | research/launchmap.md:11 | 30 | ok |
| launch_not_checked | 101 | research/launchmap.md:11 | 101 | ok |
| launch_confirmed_median_buy | $0.063 | research/launchmap.md:13 | $0.063 | ok |
| core1_median_buy | $30.82 | research/launchmap.md:17 | $30.82 | ok |
| core1_share_under_1usd | 11.7% | research/launchmap.md:17 | 11.7% | ok |
| core1_share_recurring | 7.0% | research/launchmap.md:17 | 7.0% | ok |
| core1_tokens_read | 60 | research/launchmap.md:17 | 60 | ok |
| rpc_calls | 61,696 | research/launchmap.md:NOT FOUND | 61,696 | FAIL |
| families | 5 | research/launchmap.md:61 | 5 | ok |
| families_cores | 64 | research/launchmap.md:61 | 64 | ok |
| families_tokens | 35,022 | research/launchmap.md:61 | 35,022 | ok |

## 2. Site data rebuilt from data/derived

Files in web/public/data not made by build_data.py (made by their own scripts, e.g. the lookup's analysis/lookup_examples.py): lookup_examples.json.

| file | result |
|---|---|
| cores.json | ok |
| launch.json | ok |
| manifest.json | ok |
| points.bin | ok |
| pools.bin | ok |
| strings.bin | ok |
| subcores.json | ok |
| wallet_pools.csv | ok |
| wallet_pools_dictionary.md | ok |

## 3. Launch numbers per core against research/launchmap.md

| core | numbers checked | report line | result |
|---|---|---|---|
| 1 | 60, $30.82, 11.7%, 7.0%, 131,082, not confirmed | research/launchmap.md:17 | ok |
| 3 | 30, $0.055, 94.7%, 73.1%, 2,043, confirmed | research/launchmap.md:18 | ok |
| 5 | 10, $0.082, 94.5%, 30.8%, 1,956, confirmed | research/launchmap.md:19 | ok |
| 6 | 10, $0.037, 69.8%, 7.3%, 6,668, not confirmed | research/launchmap.md:20 | ok |
| 8 | 10, $155.13, 13.5%, 35.4%, 757, not confirmed | research/launchmap.md:21 | ok |
| 9 | 10, $0.047, 58.3%, 24.0%, 836, not confirmed | research/launchmap.md:22 | ok |
| 10 | 10, $4.87, 26.7%, 5.7%, 1,383, not confirmed | research/launchmap.md:23 | ok |
| 11 | 10, $13.93, 44.9%, 26.5%, 918, not confirmed | research/launchmap.md:24 | ok |
| 13 | 3, $7.75, 18.1%, 29.5%, 271, not confirmed | research/launchmap.md:25 | ok |
| 14 | 3, $8.89, 17.5%, 10.3%, 246, not confirmed | research/launchmap.md:26 | ok |
| 15 | 10, $0.049, 57.3%, 28.5%, 850, confirmed | research/launchmap.md:27 | ok |
| 16 | 10, $0.0065, 62.2%, 24.5%, 1,955, not confirmed | research/launchmap.md:28 | ok |
| 17 | 10, $0.96, 50.2%, 24.4%, 1,772, not confirmed | research/launchmap.md:29 | ok |
| 18 | 10, $0.0045, 70.6%, 11.6%, 1,781, not confirmed | research/launchmap.md:30 | ok |
| 20 | 3, $1.01, 50.0%, 3.8%, 978, not confirmed | research/launchmap.md:31 | ok |
| 21 | 3, $2.52, 30.9%, 51.4%, 152, not confirmed | research/launchmap.md:32 | ok |
| 22 | 3, $0.38, 97.4%, 14.4%, 827, not confirmed | research/launchmap.md:33 | ok |
| 23 | 10, $0.021, 72.9%, 15.4%, 756, not confirmed | research/launchmap.md:34 | ok |
| 27 | 3, $0.76, 64.4%, 17.8%, 338, not confirmed | research/launchmap.md:35 | ok |
| 35 | 3, $18.25, 26.2%, 31.2%, 302, not confirmed | research/launchmap.md:36 | ok |
| 39 | 3, $0.57, 74.0%, 45.2%, 218, confirmed | research/launchmap.md:37 | ok |
| 40 | 3, $8.41, 16.8%, 59.3%, 260, not confirmed | research/launchmap.md:38 | ok |
| 42 | 3, $5.76, 35.9%, 25.7%, 303, not confirmed | research/launchmap.md:39 | ok |
| 43 | 3, $8.14, 20.6%, 53.4%, 206, not confirmed | research/launchmap.md:40 | ok |
| 48 | 3, $1.87, 43.9%, 27.8%, 227, not confirmed | research/launchmap.md:41 | ok |
| 49 | 3, $2.30, 37.8%, 17.6%, 254, not confirmed | research/launchmap.md:42 | ok |
| 50 | 3, $3.67, 21.3%, 48.8%, 233, not confirmed | research/launchmap.md:43 | ok |
| 51 | 3, $6.83, 18.9%, 33.5%, 224, not confirmed | research/launchmap.md:44 | ok |
| 56 | 3, $0.49, 60.2%, 34.3%, 261, confirmed | research/launchmap.md:45 | ok |
| 58 | 2, $3.84, 25.2%, 36.4%, 196, not confirmed | research/launchmap.md:46 | ok |
| 69 | 2, $1.60, 15.0%, 0.0%, 340, not confirmed | research/launchmap.md:47 | ok |
| 72 | 2, $0.50, 72.3%, 0.0%, 224, not confirmed | research/launchmap.md:48 | ok |
| 74 | 2, $1.21, 42.3%, 0.0%, 206, not confirmed | research/launchmap.md:49 | ok |
| 82 | 2, $24.95, 25.0%, 0.0%, 115, not confirmed | research/launchmap.md:50 | ok |
| 83 | 2, 110, not confirmed | research/launchmap.md:51 | ok |

## 4. Numbers in page text (web/out/*.html)

| page | number | source | result |
|---|---|---|---|
| out/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/index.html | 50,000 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/index.html | 60 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/methods/index.html | $0.03 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/methods/index.html | +1.39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/methods/index.html | -$31,851 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/methods/index.html | -$82,690 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/methods/index.html | 0.00061 | fact bots_median_sol (research/launchmap.md:84) | ok |
| out/methods/index.html | 0.001 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 0.01 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 0.348 | fact bots_core1_median_sol (research/launchmap.md:84) | ok |
| out/methods/index.html | 0.8% | fact bots_age_under_1d (research/launchmap.md:89) | ok |
| out/methods/index.html | 0.8734 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/methods/index.html | 0.8848 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/methods/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/methods/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/methods/index.html | 101 | fact launch_not_checked (research/launchmap.md:11) | ok |
| out/methods/index.html | 136 | fact cores (research/mapproof.md:1082) | ok |
| out/methods/index.html | 14,610 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/methods/index.html | 19,196 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/methods/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/methods/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 2,672 | fact pool_wallets_seen_at_launch (research/launchmap.md:73) | ok |
| out/methods/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/methods/index.html | 20.2 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/methods/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 2026 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 22,166 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/methods/index.html | 22,499 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/methods/index.html | 24 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/methods/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 250 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 251 | fact related_pairs (research/mapproof.md:476) | ok |
| out/methods/index.html | 260 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/methods/index.html | 27,586 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/methods/index.html | 28.9 | fact bots_core1_age_median (research/launchmap.md:87) | ok |
| out/methods/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/methods/index.html | 3,901,325 | fact links (research/maprefine.md:752) | ok |
| out/methods/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/methods/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/methods/index.html | 35,022 | fact families_tokens (research/launchmap.md:61) | ok |
| out/methods/index.html | 361 | fact hubs (research/maprefine.md:38) | ok |
| out/methods/index.html | 37.6 | fact bots_age_p25 (research/launchmap.md:88) | ok |
| out/methods/index.html | 390 | fact nov25_chain_trades (research/mapproof.md:240) | ok |
| out/methods/index.html | 393 | fact launch_skipped (research/launchmap.md:9) | ok |
| out/methods/index.html | 4.0% | fact oot_matched_share (research/mapproof.md:776) | ok |
| out/methods/index.html | 4.4% | fact bots_core1_top5_share (research/launchmap.md:83) | ok |
| out/methods/index.html | 40.9 | fact bots_age_median (research/launchmap.md:87) | ok |
| out/methods/index.html | 43.9 | fact bots_age_p75 (research/launchmap.md:88) | ok |
| out/methods/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/methods/index.html | 5,139 | fact pool_wallets_distinct (research/launchmap.md:73) | ok |
| out/methods/index.html | 5,328 | fact pool_wallets_total (research/launchmap.md:73) | ok |
| out/methods/index.html | 5.5% | fact bots_top5_share (research/launchmap.md:83) | ok |
| out/methods/index.html | 50% | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 50,000 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/methods/index.html | 500 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 60 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/methods/index.html | 60,947 | not a fact or rule constant | FAIL |
| out/methods/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/methods/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/methods/index.html | 72.5% | fact bots_under_0001_sol (research/launchmap.md:85) | ok |
| out/methods/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/methods/index.html | 80 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 84% | fact oot_matched_share_round (research/mapproof.md:776) | ok |
| out/methods/index.html | 86 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/methods/index.html | 86.8% | fact bots_sold_share (research/launchmap.md:91) | ok |
| out/methods/index.html | 90 | fact links (research/maprefine.md:752) | ok |
| out/methods/index.html | 97.7% | fact bots_core1_sold_share (research/launchmap.md:91) | ok |
| out/methods/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |

