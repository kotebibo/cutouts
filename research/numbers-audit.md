# Numbers audit

Written by analysis/n8_verify.py (`npm run verify` in web/). Every number the site shows, where it comes from, and whether it recomputes from data/derived.

Result: PASS: facts 0, data files 0, launch rows 0, page numbers 0 failing.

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
| pool_wallets_total | 10,718 | research/launchmap.md:77 | 10,718 | ok |
| pool_wallets_distinct | 10,450 | research/launchmap.md:77 | 10,450 | ok |
| pool_wallets_seen_at_launch | 7,386 | research/launchmap.md:77 | 7,386 | ok |
| related_pairs_raw | 835 | research/mapproof.md:474 | 835 | ok |
| related_pairs_shuffled | 1,513.9 | research/mapproof.md:474 | 1,513.9 | ok |
| bots_top5_share | 5.5% | research/launchmap.md:87 | 5.5% | ok |
| bots_core1_top5_share | 3.6% | research/launchmap.md:87 | 3.6% | ok |
| bots_median_sol | 0.00062 SOL | research/launchmap.md:88 | 0.00062 SOL | ok |
| bots_core1_median_sol | 0.350 SOL | research/launchmap.md:88 | 0.350 SOL | ok |
| bots_under_0001_sol | 58.4% | research/launchmap.md:89 | 58.4% | ok |
| bots_core1_under_0001_sol | 3.5% | research/launchmap.md:89 | 3.5% | ok |
| bots_age_median | 37.9 days | research/launchmap.md:91 | 37.9 days | ok |
| bots_core1_age_median | 34.1 days | research/launchmap.md:91 | 34.1 days | ok |
| bots_age_p25 | 23.2 | research/launchmap.md:92 | 23.2 | ok |
| bots_age_p75 | 53.6 days | research/launchmap.md:92 | 53.6 days | ok |
| bots_age_under_1d | 1.2% | research/launchmap.md:93 | 1.2% | ok |
| bots_sold_share | 49.1% | research/launchmap.md:95 | 49.1% | ok |
| bots_core1_sold_share | 97.8% | research/launchmap.md:95 | 97.8% | ok |
| bots_match_amounts | did not match | research/launchmap.md:87 | did not match | ok |
| bots_match_fresh | did not match | research/launchmap.md:91 | did not match | ok |
| bots_match_sells | did not match | research/launchmap.md:95 | did not match | ok |
| holdout_read_A | 100 | research/launchmap.md:131 | 100 | ok |
| holdout_read_B | 97 | research/launchmap.md:131 | 97 | ok |
| holdout_A_buyers | 124.0 | research/launchmap.md:132 | 124.0 | ok |
| holdout_B_buyers | 7.0 | research/launchmap.md:132 | 7.0 | ok |
| holdout_A_pool_buyers | 103.0 | research/launchmap.md:133 | 103.0 | ok |
| holdout_B_pool_buyers | 0.0 | research/launchmap.md:133 | 0.0 | ok |
| holdout_A_5plus | 97.0% | research/launchmap.md:134 | 97.0% | ok |
| holdout_B_5plus | 0.0% | research/launchmap.md:134 | 0.0% | ok |
| holdout_A_pool_share | 84.7% | research/launchmap.md:135 | 84.7% | ok |
| holdout_B_pool_share | 0.0% | research/launchmap.md:135 | 0.0% | ok |
| core12_reported_reserve | $114,299,012 | research/launchmap.md:114 | $114,299,012 | ok |
| core12_sellable | $10.40 | research/launchmap.md:114 | $10.40 | ok |
| core12_sellable_under_100 | 92.9% | research/launchmap.md:114 | 92.9% | ok |
| launch_cores_read | 39 | research/launchmap.md:9 | 39 | ok |
| launch_tokens_read | 775 | research/launchmap.md:9 | 775 | ok |
| launch_skipped | 1,343 | research/launchmap.md:9 | 1,343 | ok |
| launch_confirmed | 9 | research/launchmap.md:11 | 9 | ok |
| launch_not_confirmed | 30 | research/launchmap.md:11 | 30 | ok |
| launch_not_checked | 97 | research/launchmap.md:11 | 97 | ok |
| launch_confirmed_median_buy | $0.064 | research/launchmap.md:13 | $0.064 | ok |
| core1_median_buy | $30.60 | research/launchmap.md:17 | $30.60 | ok |
| core1_share_under_1usd | 10.9% | research/launchmap.md:17 | 10.9% | ok |
| core1_share_recurring | 8.7% | research/launchmap.md:17 | 8.7% | ok |
| core1_tokens_read | 120 | research/launchmap.md:17 | 120 | ok |
| rpc_calls | 73,129 | research/launchmap.md:5 | 73,129 | ok |
| families | 5 | research/launchmap.md:65 | 5 | ok |
| families_cores | 64 | research/launchmap.md:65 | 64 | ok |
| families_tokens | 35,022 | research/launchmap.md:65 | 35,022 | ok |
| census_probe_pools | 50 | research/launchmap.md:121 | 50 | ok |
| census_probe_recovered | 44 | research/launchmap.md:121 | 44 | ok |
| census_probe_share | 88.0% | research/launchmap.md:121 | 88.0% | ok |
| census_recovered | 2,682 | research/launchmap.md:123 | 2,682 | ok |
| census_flagged | 19 | research/launchmap.md:123 | 19 | ok |
| census_flagged_share | 0.7% | research/launchmap.md:123 | 0.7% | ok |
| census_overlap | 0 | research/launchmap.md:123 | 0 | ok |
| census_overlap_share | 0.0% | research/launchmap.md:123 | 0.0% | ok |

## 2. Site data rebuilt from data/derived

Files in web/public/data not made by build_data.py (made by their own scripts, e.g. the lookup's analysis/lookup_examples.py): lookup_examples.json, lookup_random.json.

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
| 1 | 120, $30.60, 10.9%, 8.7%, 131,082, not confirmed | research/launchmap.md:17 | ok |
| 3 | 30, $0.055, 94.7%, 74.2%, 2,043, confirmed | research/launchmap.md:18 | ok |
| 4 | 30, $3.48, 28.1%, 10.7%, 3,736, not confirmed | research/launchmap.md:19 | ok |
| 5 | 30, $0.081, 94.7%, 63.9%, 1,956, confirmed | research/launchmap.md:20 | ok |
| 6 | 30, $0.044, 70.4%, 16.2%, 6,668, not confirmed | research/launchmap.md:21 | ok |
| 7 | 30, $7.89, 21.8%, 8.1%, 4,486, not confirmed | research/launchmap.md:22 | ok |
| 8 | 30, $173.60, 14.4%, 55.8%, 757, not confirmed | research/launchmap.md:23 | ok |
| 9 | 30, $0.049, 56.1%, 47.6%, 836, confirmed | research/launchmap.md:24 | ok |
| 10 | 30, $1.00, 50.6%, 16.6%, 1,383, not confirmed | research/launchmap.md:25 | ok |
| 11 | 30, $5.00, 47.5%, 42.3%, 918, not confirmed | research/launchmap.md:26 | ok |
| 12 | 30, 333, not confirmed | research/launchmap.md:27 | ok |
| 13 | 30, $8.68, 13.8%, 57.3%, 271, not confirmed | research/launchmap.md:28 | ok |
| 14 | 30, $7.86, 16.2%, 53.4%, 246, not confirmed | research/launchmap.md:29 | ok |
| 15 | 30, $0.049, 56.4%, 50.1%, 850, confirmed | research/launchmap.md:30 | ok |
| 16 | 30, $0.0055, 65.4%, 47.5%, 1,955, confirmed | research/launchmap.md:31 | ok |
| 17 | 30, $0.0051, 61.6%, 52.4%, 1,772, confirmed | research/launchmap.md:32 | ok |
| 18 | 30, $0.0046, 75.2%, 14.4%, 1,781, not confirmed | research/launchmap.md:33 | ok |
| 19 | 30, $21.14, 8.3%, 21.5%, 3,276, not confirmed | research/launchmap.md:34 | ok |
| 20 | 30, $1.72, 41.0%, 16.6%, 978, not confirmed | research/launchmap.md:35 | ok |
| 21 | 30, $2.52, 29.1%, 44.7%, 152, not confirmed | research/launchmap.md:36 | ok |
| 22 | 30, $0.45, 97.5%, 65.0%, 827, confirmed | research/launchmap.md:37 | ok |
| 23 | 10, $0.021, 72.8%, 15.7%, 756, not confirmed | research/launchmap.md:38 | ok |
| 27 | 3, $0.76, 64.7%, 17.8%, 338, not confirmed | research/launchmap.md:39 | ok |
| 35 | 3, $18.25, 26.2%, 31.2%, 302, not confirmed | research/launchmap.md:40 | ok |
| 39 | 3, $0.57, 74.5%, 45.2%, 218, confirmed | research/launchmap.md:41 | ok |
| 40 | 3, $8.31, 17.0%, 59.3%, 260, not confirmed | research/launchmap.md:42 | ok |
| 42 | 3, $5.76, 35.7%, 25.7%, 303, not confirmed | research/launchmap.md:43 | ok |
| 43 | 3, $8.14, 20.6%, 53.4%, 206, not confirmed | research/launchmap.md:44 | ok |
| 48 | 3, $1.83, 44.2%, 27.8%, 227, not confirmed | research/launchmap.md:45 | ok |
| 49 | 3, $2.30, 37.8%, 17.6%, 254, not confirmed | research/launchmap.md:46 | ok |
| 50 | 3, $3.65, 21.5%, 48.5%, 233, not confirmed | research/launchmap.md:47 | ok |
| 51 | 3, $6.78, 19.1%, 33.5%, 224, not confirmed | research/launchmap.md:48 | ok |
| 56 | 3, $0.49, 60.6%, 34.3%, 261, confirmed | research/launchmap.md:49 | ok |
| 58 | 2, $3.84, 25.9%, 35.4%, 196, not confirmed | research/launchmap.md:50 | ok |
| 69 | 2, $1.60, 15.0%, 0.0%, 340, not confirmed | research/launchmap.md:51 | ok |
| 72 | 2, $0.50, 72.3%, 0.0%, 224, not confirmed | research/launchmap.md:52 | ok |
| 74 | 2, $1.21, 42.3%, 0.0%, 206, not confirmed | research/launchmap.md:53 | ok |
| 82 | 2, $35.40, 18.2%, 0.0%, 115, not confirmed | research/launchmap.md:54 | ok |
| 83 | 2, 110, not confirmed | research/launchmap.md:55 | ok |

## 4. Numbers in page text (web/out/*.html)

| page | number | source | result |
|---|---|---|---|
| out/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/index.html | 50,000 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/lookup/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/lookup/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:114) | ok |
| out/lookup/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/lookup/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/lookup/index.html | 2026, | rule constant (web/lib/rules.ts) | ok |
| out/lookup/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/methods/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/methods/index.html | $0.03 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/methods/index.html | $10.40 | fact core12_sellable (research/launchmap.md:114) | ok |
| out/methods/index.html | $114,299,012 | fact core12_reported_reserve (research/launchmap.md:114) | ok |
| out/methods/index.html | +1.39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/methods/index.html | -$31,851 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/methods/index.html | -$82,690 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/methods/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/methods/index.html | 0.0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/methods/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:134) | ok |
| out/methods/index.html | 0.00062 | fact bots_median_sol (research/launchmap.md:88) | ok |
| out/methods/index.html | 0.001 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 0.01 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 0.350 | fact bots_core1_median_sol (research/launchmap.md:88) | ok |
| out/methods/index.html | 0.7% | fact census_flagged_share (research/launchmap.md:123) | ok |
| out/methods/index.html | 0.8734 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/methods/index.html | 0.8848 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/methods/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/methods/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 1,343 | fact launch_skipped (research/launchmap.md:9) | ok |
| out/methods/index.html | 1.2% | fact bots_age_under_1d (research/launchmap.md:93) | ok |
| out/methods/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/methods/index.html | 10,450 | fact pool_wallets_distinct (research/launchmap.md:77) | ok |
| out/methods/index.html | 10,718 | fact pool_wallets_total (research/launchmap.md:77) | ok |
| out/methods/index.html | 100 | fact holdout_read_A (research/launchmap.md:131) | ok |
| out/methods/index.html | 103.0 | fact holdout_A_pool_buyers (research/launchmap.md:133) | ok |
| out/methods/index.html | 12 | fact borrowed_core (research/mapfix.md:78) | ok |
| out/methods/index.html | 124.0 | fact holdout_A_buyers (research/launchmap.md:132) | ok |
| out/methods/index.html | 136 | fact cores (research/mapproof.md:1082) | ok |
| out/methods/index.html | 14,610 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/methods/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/methods/index.html | 19,196 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/methods/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/methods/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 2,682 | fact census_recovered (research/launchmap.md:123) | ok |
| out/methods/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/methods/index.html | 20.2 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/methods/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 2026 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 22,166 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/methods/index.html | 22,499 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/methods/index.html | 23.2 | fact bots_age_p25 (research/launchmap.md:92) | ok |
| out/methods/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:132) | ok |
| out/methods/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/methods/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 250 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 251 | fact related_pairs (research/mapproof.md:476) | ok |
| out/methods/index.html | 27,586 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/methods/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/methods/index.html | 3,901,325 | fact links (research/maprefine.md:752) | ok |
| out/methods/index.html | 3.5% | fact bots_core1_under_0001_sol (research/launchmap.md:89) | ok |
| out/methods/index.html | 3.6% | fact bots_core1_top5_share (research/launchmap.md:87) | ok |
| out/methods/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/methods/index.html | 34.1 | fact bots_core1_age_median (research/launchmap.md:91) | ok |
| out/methods/index.html | 35,022 | fact families_tokens (research/launchmap.md:65) | ok |
| out/methods/index.html | 361 | fact hubs (research/maprefine.md:38) | ok |
| out/methods/index.html | 37.9 | fact bots_age_median (research/launchmap.md:91) | ok |
| out/methods/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/methods/index.html | 390 | fact nov25_chain_trades (research/mapproof.md:240) | ok |
| out/methods/index.html | 417 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/methods/index.html | 44 | fact census_probe_recovered (research/launchmap.md:121) | ok |
| out/methods/index.html | 49.1% | fact bots_sold_share (research/launchmap.md:95) | ok |
| out/methods/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/methods/index.html | 5.5% | fact bots_top5_share (research/launchmap.md:87) | ok |
| out/methods/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/methods/index.html | 50% | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 50,000 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/methods/index.html | 500 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 53.6 | fact bots_age_p75 (research/launchmap.md:92) | ok |
| out/methods/index.html | 58.4% | fact bots_under_0001_sol (research/launchmap.md:89) | ok |
| out/methods/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/methods/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/methods/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/methods/index.html | 7,386 | fact pool_wallets_seen_at_launch (research/launchmap.md:77) | ok |
| out/methods/index.html | 7.0 | fact holdout_B_buyers (research/launchmap.md:132) | ok |
| out/methods/index.html | 73,129 | fact rpc_calls (research/launchmap.md:5) | ok |
| out/methods/index.html | 775 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/methods/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/methods/index.html | 80 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 84% | fact oot_matched_share_round (research/mapproof.md:776) | ok |
| out/methods/index.html | 84.7% | fact holdout_A_pool_share (research/launchmap.md:135) | ok |
| out/methods/index.html | 86 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/methods/index.html | 88.0% | fact census_probe_share (research/launchmap.md:121) | ok |
| out/methods/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/methods/index.html | 90 | fact links (research/maprefine.md:752) | ok |
| out/methods/index.html | 92.9% | fact core12_sellable_under_100 (research/launchmap.md:114) | ok |
| out/methods/index.html | 97 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/methods/index.html | 97.0% | fact holdout_A_5plus (research/launchmap.md:134) | ok |
| out/methods/index.html | 97.8% | fact bots_core1_sold_share (research/launchmap.md:95) | ok |
| out/methods/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/wallet/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/wallet/index.html | 2026 | rule constant (web/lib/rules.ts) | ok |

