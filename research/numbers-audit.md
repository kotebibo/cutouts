# Numbers audit

Written by analysis/n8_verify.py (`npm run verify` in web/). Every number the site shows, where it comes from, and whether it recomputes from data/derived.

Result: PASS: facts 0, data files 0, launch rows 0, page numbers 0, rendered pages 0, share images 0, drafts 0, random list 0, profiles 0 failing.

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
| pool_wallets_total | 10,718 | research/launchmap.md:81 | 10,718 | ok |
| pool_wallets_distinct | 10,450 | research/launchmap.md:81 | 10,450 | ok |
| pool_wallets_seen_at_launch | 7,386 | research/launchmap.md:81 | 7,386 | ok |
| related_pairs_raw | 835 | research/mapproof.md:474 | 835 | ok |
| related_pairs_shuffled | 1,513.9 | research/mapproof.md:474 | 1,513.9 | ok |
| bots_top5_share | 5.5% | research/launchmap.md:91 | 5.5% | ok |
| bots_core1_top5_share | 3.6% | research/launchmap.md:91 | 3.6% | ok |
| bots_median_sol | 0.00062 SOL | research/launchmap.md:92 | 0.00062 SOL | ok |
| bots_core1_median_sol | 0.350 SOL | research/launchmap.md:92 | 0.350 SOL | ok |
| bots_under_0001_sol | 58.4% | research/launchmap.md:93 | 58.4% | ok |
| bots_core1_under_0001_sol | 3.5% | research/launchmap.md:93 | 3.5% | ok |
| bots_age_median | 37.9 days | research/launchmap.md:95 | 37.9 days | ok |
| bots_core1_age_median | 34.1 days | research/launchmap.md:95 | 34.1 days | ok |
| bots_age_p25 | 23.2 | research/launchmap.md:96 | 23.2 | ok |
| bots_age_p75 | 53.6 days | research/launchmap.md:96 | 53.6 days | ok |
| bots_age_under_1d | 1.2% | research/launchmap.md:97 | 1.2% | ok |
| bots_sold_share | 49.1% | research/launchmap.md:99 | 49.1% | ok |
| bots_core1_sold_share | 97.8% | research/launchmap.md:99 | 97.8% | ok |
| bots_match_amounts | did not match | research/launchmap.md:91 | did not match | ok |
| bots_match_fresh | did not match | research/launchmap.md:95 | did not match | ok |
| bots_match_sells | did not match | research/launchmap.md:99 | did not match | ok |
| holdout_A_same_core | 97 | research/launchmap.md:133 | 97 | ok |
| holdout_read_A | 100 | research/launchmap.md:137 | 100 | ok |
| holdout_read_B | 97 | research/launchmap.md:137 | 97 | ok |
| holdout_A_buyers | 124.0 | research/launchmap.md:138 | 124.0 | ok |
| holdout_B_buyers | 7.0 | research/launchmap.md:138 | 7.0 | ok |
| holdout_A_pool_buyers | 103.0 | research/launchmap.md:139 | 103.0 | ok |
| holdout_B_pool_buyers | 0.0 | research/launchmap.md:139 | 0.0 | ok |
| holdout_A_5plus | 97.0% | research/launchmap.md:140 | 97.0% | ok |
| holdout_B_5plus | 0.0% | research/launchmap.md:140 | 0.0% | ok |
| holdout_A_pool_share | 84.7% | research/launchmap.md:141 | 84.7% | ok |
| holdout_B_pool_share | 0.0% | research/launchmap.md:141 | 0.0% | ok |
| core12_reported_reserve | $114,299,012 | research/launchmap.md:118 | $114,299,012 | ok |
| core12_sellable | $10.40 | research/launchmap.md:118 | $10.40 | ok |
| core12_sellable_under_100 | 92.9% | research/launchmap.md:118 | 92.9% | ok |
| regular_top_launches | 67 | research/launchmap.md:77 | 67 | ok |
| regular_top_median_buy | $0.0047 | research/launchmap.md:77 | $0.0047 | ok |
| hero_buys | 7,171 | research/launchmap.md:79 | 7,171 | ok |
| hero_regular_share | 64.8% | research/launchmap.md:79 | 64.8% | ok |
| hero_wallet_second | 21 | research/launchmap.md:79 | 21 | ok |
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
| census_probe_pools | 50 | research/launchmap.md:125 | 50 | ok |
| census_probe_recovered | 44 | research/launchmap.md:125 | 44 | ok |
| census_probe_share | 88.0% | research/launchmap.md:125 | 88.0% | ok |
| census_recovered | 2,682 | research/launchmap.md:127 | 2,682 | ok |
| census_flagged | 19 | research/launchmap.md:127 | 19 | ok |
| census_flagged_share | 0.7% | research/launchmap.md:127 | 0.7% | ok |
| census_overlap | 0 | research/launchmap.md:127 | 0 | ok |
| census_overlap_share | 0.0% | research/launchmap.md:127 | 0.0% | ok |
| fee_pump_before_sampled | 300 | research/reframe.md:124 | 300 | ok |
| fee_pump_before_read | 290 | research/reframe.md:124 | 290 | ok |
| fee_pump_before_sub_cent_share | 0.3% | research/reframe.md:124 | 0.3% | ok |
| fee_pump_before_sub_cent_lo | 0.0% | research/reframe.md:124 | 0.0% | ok |
| fee_pump_before_sub_cent_hi | 1.2% | research/reframe.md:124 | 1.2% | ok |
| fee_pump_before_under_1usd_share | 2.8% | research/reframe.md:124 | 2.8% | ok |
| fee_pump_before_under_1usd_lo | 1.2% | research/reframe.md:124 | 1.2% | ok |
| fee_pump_before_under_1usd_hi | 4.9% | research/reframe.md:124 | 4.9% | ok |
| fee_pump_after_sampled | 300 | research/reframe.md:125 | 300 | ok |
| fee_pump_after_read | 291 | research/reframe.md:125 | 291 | ok |
| fee_pump_after_sub_cent_share | 0.0% | research/reframe.md:125 | 0.0% | ok |
| fee_pump_after_sub_cent_lo | 0.0% | research/reframe.md:125 | 0.0% | ok |
| fee_pump_after_sub_cent_hi | 0.0% | research/reframe.md:125 | 0.0% | ok |
| fee_pump_after_under_1usd_share | 3.1% | research/reframe.md:125 | 3.1% | ok |
| fee_pump_after_under_1usd_lo | 1.1% | research/reframe.md:125 | 1.1% | ok |
| fee_pump_after_under_1usd_hi | 5.4% | research/reframe.md:125 | 5.4% | ok |
| fee_other_before_sampled | 150 | research/reframe.md:126 | 150 | ok |
| fee_other_before_read | 150 | research/reframe.md:126 | 150 | ok |
| fee_other_before_sub_cent_share | 9.3% | research/reframe.md:126 | 9.3% | ok |
| fee_other_before_sub_cent_lo | 5.2% | research/reframe.md:126 | 5.2% | ok |
| fee_other_before_sub_cent_hi | 14.2% | research/reframe.md:126 | 14.2% | ok |
| fee_other_before_under_1usd_share | 14.7% | research/reframe.md:126 | 14.7% | ok |
| fee_other_before_under_1usd_lo | 9.2% | research/reframe.md:126 | 9.2% | ok |
| fee_other_before_under_1usd_hi | 20.7% | research/reframe.md:126 | 20.7% | ok |
| fee_other_after_sampled | 150 | research/reframe.md:127 | 150 | ok |
| fee_other_after_read | 150 | research/reframe.md:127 | 150 | ok |
| fee_other_after_sub_cent_share | 12.7% | research/reframe.md:127 | 12.7% | ok |
| fee_other_after_sub_cent_lo | 7.4% | research/reframe.md:127 | 7.4% | ok |
| fee_other_after_sub_cent_hi | 17.9% | research/reframe.md:127 | 17.9% | ok |
| fee_other_after_under_1usd_share | 20.0% | research/reframe.md:127 | 20.0% | ok |
| fee_other_after_under_1usd_lo | 13.9% | research/reframe.md:127 | 13.9% | ok |
| fee_other_after_under_1usd_hi | 26.0% | research/reframe.md:127 | 26.0% | ok |
| funding_g16_funders | 32 | research/funding2.md:94 | 32 | ok |
| funding_g16_top3 | 90.8% | research/funding2.md:94 | 90.8% | ok |
| funding_g16_creator_any | 4 | research/funding2.md:120 | 4 | ok |
| funding_g17_funders | 28 | research/funding2.md:95 | 28 | ok |
| funding_g17_top3 | 93.5% | research/funding2.md:95 | 93.5% | ok |
| funding_g17_creator_any | 0 | research/funding2.md:163 | 0 | ok |
| funding_g22_funders | 31 | research/funding2.md:96 | 31 | ok |
| funding_g22_top3 | 74.8% | research/funding2.md:96 | 74.8% | ok |
| funding_g22_creator_any | 194 | research/funding2.md:168 | 194 | ok |
| funding_spread_top3_lo | 6.0% | research/funding2.md:113 | 6.0% | ok |
| funding_spread_top3_hi | 28.0% | research/funding2.md:113 | 28.0% | ok |
| funding_c1_funders | 44 | research/funding2.md:111 | 44 | ok |
| funding_c1_with_funder | 49 | research/funding2.md:111 | 49 | ok |
| funding_checked | 20 | research/funding2.md:60 | 20 | ok |
| funding_judged | 1 | research/funding2.md:60 | 1 | ok |
| funding_g22_creator_first | 98 | research/funding2.md:168 | 98 | ok |
| funding_g22_creator_token_buyers | 72 | research/funding2.md:174 | 72 | ok |
| funding_g22_creator_token_first | 61 | research/funding2.md:174 | 61 | ok |

## 2. Site data rebuilt from data/derived

Files in web/public/data not made by build_data.py (made by their own scripts, e.g. the lookup's analysis/lookup_examples.py): core1_launches.json, core_profiles.json, funding.json, hero_helicorder.json, lookup_examples.json, lookup_random.json.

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

Pages generated at build time from a data file (BUILD_TIME_DATA: /core/ and /data/ from public/data/core_profiles.json, /share/<token>/ from public/data/lookup_examples.json) may also show that file's values in the site's formats, as section 5 allows for the files a page loads. Dates are taken out before numbers are read.

| page | number | source | result |
|---|---|---|---|
| out/core/1/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/core/10/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/core/100/index.html | 100 | fact holdout_read_A (research/launchmap.md:137) | ok |
| out/core/101/index.html | 101 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/102/index.html | 102 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/103/index.html | 103 | fact holdout_A_pool_buyers (research/launchmap.md:139) | ok |
| out/core/104/index.html | 104 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/105/index.html | 105 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/106/index.html | 106 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/107/index.html | 107 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/108/index.html | 108 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/109/index.html | 109 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/11/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/core/110/index.html | 110 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/111/index.html | 111 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/112/index.html | 112 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/113/index.html | 113 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/114/index.html | 114 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/core/115/index.html | 115 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/116/index.html | 116 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/117/index.html | 117 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/118/index.html | 118 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/119/index.html | 119 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/12/index.html | 12 | fact borrowed_core (research/mapfix.md:78) | ok |
| out/core/120/index.html | 120 | fact core1_tokens_read (research/launchmap.md:17) | ok |
| out/core/121/index.html | 121 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/122/index.html | 122 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/123/index.html | 123 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/124/index.html | 124 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/core/125/index.html | 125 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/126/index.html | 126 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/127/index.html | 127 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/128/index.html | 128 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/129/index.html | 129 | fact rpc_calls (research/launchmap.md:5) | ok |
| out/core/13/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/core/130/index.html | 130 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/131/index.html | 131 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/132/index.html | 132 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/133/index.html | 133 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/134/index.html | 134 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/135/index.html | 135 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/136/index.html | 136 | fact cores (research/mapproof.md:1082) | ok |
| out/core/137/index.html | 137 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/14/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/core/15/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/core/16/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/core/17/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/core/18/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/core/19/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/core/20/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/core/21/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/core/22/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/core/23/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/core/24/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/core/25/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/core/26/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/core/27/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/core/28/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/core/29/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/core/3/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/core/30/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/core/31/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/core/32/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/core/33/index.html | 33 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/34/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/core/35/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/core/36/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/core/37/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/core/38/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/core/39/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/core/4/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/core/40/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/core/41/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/core/42/index.html | 42 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/43/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/core/44/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/core/45/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/core/46/index.html | 46 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/47/index.html | 47 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/core/48/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/core/49/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/core/5/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/core/50/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/core/51/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/core/52/index.html | 52 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/53/index.html | 53 | fact bots_age_p75 (research/launchmap.md:96) | ok |
| out/core/54/index.html | 54 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/55/index.html | 55 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/56/index.html | 56 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/57/index.html | 57 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/58/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/core/59/index.html | 59 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/6/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/core/60/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/core/61/index.html | 61 | fact hubs (research/maprefine.md:38) | ok |
| out/core/62/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/core/63/index.html | 63 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/64/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/core/65/index.html | 65 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/66/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/core/67/index.html | 67 | fact regular_top_launches (research/launchmap.md:77) | ok |
| out/core/68/index.html | 68 | fact census_recovered (research/launchmap.md:127) | ok |
| out/core/69/index.html | 69 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/core/7/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/core/70/index.html | 70 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/71/index.html | 71 | fact pool_wallets_total (research/launchmap.md:81) | ok |
| out/core/72/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/core/73/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/core/74/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/core/75/index.html | 75 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/core/76/index.html | 76 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/77/index.html | 77 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/core/78/index.html | 78 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/79/index.html | 79 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/8/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/core/80/index.html | 80 | rule constant (web/lib/rules.ts) | ok |
| out/core/81/index.html | 81 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/82/index.html | 82 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/core/83/index.html | 83 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/core/84/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/core/85/index.html | 85 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/core/86/index.html | 86 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/core/87/index.html | 87 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/core/88/index.html | 88 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/core/89/index.html | 89 | value in core_profiles.json (the page is generated from it at build time) | ok |
| out/core/9/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/core/90/index.html | 90 | fact links (research/maprefine.md:752) | ok |
| out/core/91/index.html | 91 | fact fee_pump_after_read (research/reframe.md:125) | ok |
| out/core/92/index.html | 92 | fact core12_sellable_under_100 (research/launchmap.md:118) | ok |
| out/core/93/index.html | 93 | fact funding_g17_top3 (research/funding2.md:95) | ok |
| out/core/94/index.html | 94 | fact funding_g22_creator_any (research/funding2.md:168) | ok |
| out/core/95/index.html | 95 | rule constant (web/lib/rules.ts) | ok |
| out/core/96/index.html | 96 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/core/97/index.html | 97 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/core/98/index.html | 98 | fact funding_g22_creator_first (research/funding2.md:168) | ok |
| out/core/99/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/1/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/1/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/1/index.html | $0.69 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/1/index.html | $1,734 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/1/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/1/index.html | $69.63 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | $7.03 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/1/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/1/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/1/index.html | 1,789 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 10.9% | fact core1_share_under_1usd (research/launchmap.md:17) | ok |
| out/groups/1/index.html | 120 | fact core1_tokens_read (research/launchmap.md:17) | ok |
| out/groups/1/index.html | 131,082 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 156 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 18.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/1/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/1/index.html | 2.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/1/index.html | 21,770 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 22,152 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/1/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/1/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/1/index.html | 293 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 37.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 39.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/1/index.html | 5.2% | fact fee_other_before_sub_cent_lo (research/reframe.md:126) | ok |
| out/groups/1/index.html | 57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/1/index.html | 65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 67 | fact regular_top_launches (research/launchmap.md:77) | ok |
| out/groups/1/index.html | 68 | fact census_recovered (research/launchmap.md:127) | ok |
| out/groups/1/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/1/index.html | 7.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 70.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/1/index.html | 75 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/1/index.html | 8.0 | fact census_probe_share (research/launchmap.md:125) | ok |
| out/groups/1/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/1/index.html | 82 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/1/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/10/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/10/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/10/index.html | $0.31 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | $0.56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/10/index.html | $1.00 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/10/index.html | $2.97 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/10/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/10/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/10/index.html | 1,383 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/10/index.html | 16.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/10/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/10/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/10/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/10/index.html | 205 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/10/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/10/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/10/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/10/index.html | 50.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | 505 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | 6.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/10/index.html | 7.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | 8.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/10/index.html | 87.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/10/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/10/index.html | 99.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/100/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/100/index.html | $0.0025 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/100/index.html | $0.0071 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/100/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/100/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/100/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/100/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/100/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/100/index.html | 100 | fact holdout_read_A (research/launchmap.md:137) | ok |
| out/groups/100/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/100/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/100/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/100/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/100/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/100/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/100/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/101/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/101/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/101/index.html | $972.09 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/101/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/101/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/101/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/101/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/101/index.html | 101 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/101/index.html | 11.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/101/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/101/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/101/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/101/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/101/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/101/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/101/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/101/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/102/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/102/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/102/index.html | $13,996 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/102/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/102/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/102/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/102/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/102/index.html | 102 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/102/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/102/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/102/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/102/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/102/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/102/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/102/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/102/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/103/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/103/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/103/index.html | $13,762 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/103/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/103/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/103/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/103/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/103/index.html | 103 | fact holdout_A_pool_buyers (research/launchmap.md:139) | ok |
| out/groups/103/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/103/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/103/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/103/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/103/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/103/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/103/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/104/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/104/index.html | $0.0000025 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/104/index.html | $1,578 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/104/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/104/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/104/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/104/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/104/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/104/index.html | 104 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/104/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/104/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/104/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/104/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/104/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/104/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/104/index.html | 98 | fact funding_g22_creator_first (research/funding2.md:168) | ok |
| out/groups/104/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/105/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/105/index.html | $0.0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/105/index.html | $0.000000068 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/105/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/105/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/105/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/105/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/105/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/105/index.html | 105 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/105/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/105/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/105/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/105/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/105/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/105/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/105/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/106/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/106/index.html | $1,824 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/106/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/106/index.html | $286.83 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/106/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/106/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/106/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/106/index.html | 106 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/106/index.html | 12.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/106/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/106/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/106/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/106/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/106/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/106/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/106/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/106/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/107/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/107/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/107/index.html | $2,262 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/107/index.html | $516.77 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/107/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/107/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/107/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/107/index.html | 107 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/107/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/107/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/107/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/107/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/107/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/107/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/107/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/107/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/108/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/108/index.html | $1,280 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/108/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/108/index.html | $18.47 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/108/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/108/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/108/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/108/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/108/index.html | 108 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/108/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/108/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/108/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/108/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/108/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/108/index.html | 63 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/108/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/108/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/109/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/109/index.html | $1,415 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/109/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/109/index.html | $62.56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/109/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/109/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/109/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/109/index.html | 109 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/109/index.html | 12.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/109/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/109/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/109/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/109/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/109/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/109/index.html | 25.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/109/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/109/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/109/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/11/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/11/index.html | $0.0031 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/11/index.html | $0.010 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | $0.032 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/11/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/11/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/11/index.html | $5.00 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | $83.80 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/11/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/11/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/11/index.html | 1,531 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 1.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 10.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 10.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 10.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 10.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/11/index.html | 13.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 14.2 | fact fee_other_before_sub_cent_hi (research/reframe.md:126) | ok |
| out/groups/11/index.html | 14.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 147.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/11/index.html | 15.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 15.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/11/index.html | 16.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 16.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/11/index.html | 17.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/11/index.html | 19.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/11/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/11/index.html | 2.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/11/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/11/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/11/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/11/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/11/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/11/index.html | 25.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/11/index.html | 26.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/11/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/11/index.html | 29.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/11/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/11/index.html | 31.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/11/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/11/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/11/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/11/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/11/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/11/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/11/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/11/index.html | 42.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/11/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/11/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/11/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 47.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/11/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/11/index.html | 495 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 53 | fact bots_age_p75 (research/launchmap.md:96) | ok |
| out/groups/11/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/11/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/11/index.html | 648 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 77 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/11/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/11/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/11/index.html | 89 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/11/index.html | 9.1% | fact bots_sold_share (research/launchmap.md:99) | ok |
| out/groups/11/index.html | 918 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/11/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/11/index.html | 99.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/110/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/110/index.html | $0.0017 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/110/index.html | $0.0051 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/110/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/110/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/110/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/110/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/110/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/110/index.html | 110 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/110/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/110/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/110/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/110/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/110/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/110/index.html | 79 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/110/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/110/index.html | 87.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/110/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/111/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/111/index.html | $1.68 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/111/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/111/index.html | $3.98 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/111/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/111/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/111/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/111/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/111/index.html | 111 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/111/index.html | 118 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/111/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/111/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/111/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/111/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/111/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/111/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/111/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/112/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/112/index.html | $0.36 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/112/index.html | $1.66 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/112/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/112/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/112/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/112/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/112/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/112/index.html | 112 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/112/index.html | 143 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/112/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/112/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/112/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/112/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/112/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/112/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/112/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/113/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/113/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/113/index.html | $2,374 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/113/index.html | $553.97 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/113/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/113/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/113/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/113/index.html | 113 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/113/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/113/index.html | 14.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/113/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/113/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/113/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/113/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/113/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/113/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/113/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/114/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/114/index.html | $0.000018 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/114/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/114/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/114/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/114/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/114/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/114/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/114/index.html | 114 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/114/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/114/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/114/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/114/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/114/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/114/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/114/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/114/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/115/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/115/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/115/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/115/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/115/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/115/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/115/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/115/index.html | 115 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/115/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/115/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/115/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/115/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/115/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/115/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/115/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/115/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/116/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/116/index.html | $1,802 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/116/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/116/index.html | $260.89 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/116/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/116/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/116/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/116/index.html | 116 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/116/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/116/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/116/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/116/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/116/index.html | 33.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/116/index.html | 59 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/116/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/116/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/116/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/117/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/117/index.html | $1,638 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/117/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/117/index.html | $68.89 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/117/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/117/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/117/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/117/index.html | 117 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/117/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/117/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/117/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/117/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/117/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/117/index.html | 50.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/117/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/117/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/117/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/118/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/118/index.html | $1,500 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/118/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/118/index.html | $121.76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/118/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/118/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/118/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/118/index.html | 118 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/118/index.html | 16.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/118/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/118/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/118/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/118/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/118/index.html | 33.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/118/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/118/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/118/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/118/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/119/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/119/index.html | $0.0019 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/119/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/119/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/119/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/119/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/119/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/119/index.html | 119 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/119/index.html | 16.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/119/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/119/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/119/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/119/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/119/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/119/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/119/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/119/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/12/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/12/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/12/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/12/index.html | $10.40 | fact core12_sellable (research/launchmap.md:118) | ok |
| out/groups/12/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/12/index.html | $114,299,012 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/12/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/12/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/12/index.html | 0.0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/12/index.html | 0.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/12/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/12/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/12/index.html | 12 | fact borrowed_core (research/mapfix.md:78) | ok |
| out/groups/12/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/12/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/12/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/12/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/12/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/12/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/12/index.html | 333 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/12/index.html | 493 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/12/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/12/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/12/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/12/index.html | 84.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/12/index.html | 92.9% | fact core12_sellable_under_100 (research/launchmap.md:118) | ok |
| out/groups/12/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/120/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/120/index.html | $1,599 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/120/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/120/index.html | $181.31 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/120/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/120/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/120/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/120/index.html | 120 | fact core1_tokens_read (research/launchmap.md:17) | ok |
| out/groups/120/index.html | 16.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/120/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/120/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/120/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/120/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/120/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/120/index.html | 33.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/120/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/120/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/120/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/121/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/121/index.html | $0.0028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/121/index.html | $0.0071 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/121/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/121/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/121/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/121/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/121/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/121/index.html | 121 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/121/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/121/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/121/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/121/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/121/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/121/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/121/index.html | 83.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/121/index.html | 91 | fact fee_pump_after_read (research/reframe.md:125) | ok |
| out/groups/121/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/122/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/122/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/122/index.html | $2.09 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/122/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/122/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/122/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/122/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/122/index.html | 122 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/122/index.html | 132 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/122/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/122/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/122/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/122/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/122/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/122/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/122/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/123/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/123/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/123/index.html | $2.78 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/123/index.html | $4.23 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/123/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/123/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/123/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/123/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/123/index.html | 123 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/123/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/123/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/123/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/123/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/123/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/123/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/123/index.html | 68 | fact census_recovered (research/launchmap.md:127) | ok |
| out/groups/123/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/124/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/124/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/124/index.html | $5,049 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/124/index.html | $7.89 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/124/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/124/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/124/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/124/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/124/index.html | 124 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/124/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/124/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/124/index.html | 20.0% | fact fee_other_after_under_1usd_share (research/reframe.md:127) | ok |
| out/groups/124/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/124/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/124/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/124/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/124/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/124/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/125/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/125/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/125/index.html | $111.98 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/125/index.html | $2,770 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/125/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/125/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/125/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/125/index.html | 125 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/125/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/125/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/125/index.html | 20.0% | fact fee_other_after_under_1usd_share (research/reframe.md:127) | ok |
| out/groups/125/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/125/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/125/index.html | 40.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/125/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/125/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/125/index.html | 68 | fact census_recovered (research/launchmap.md:127) | ok |
| out/groups/125/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/126/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/126/index.html | $1,354 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/126/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/126/index.html | $53.07 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/126/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/126/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/126/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/126/index.html | 126 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/126/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/126/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/126/index.html | 20.0% | fact fee_other_after_under_1usd_share (research/reframe.md:127) | ok |
| out/groups/126/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/126/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/126/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/126/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/126/index.html | 60.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/126/index.html | 65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/126/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/127/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/127/index.html | $1,440 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/127/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/127/index.html | $71.62 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/127/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/127/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/127/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/127/index.html | 127 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/127/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/127/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/127/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/127/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/127/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/127/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/127/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/127/index.html | 80.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/127/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/128/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/128/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/128/index.html | $17,238 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/128/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/128/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/128/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/128/index.html | 128 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/128/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/128/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/128/index.html | 20.0% | fact fee_other_after_under_1usd_share (research/reframe.md:127) | ok |
| out/groups/128/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/128/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/128/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/128/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/128/index.html | 80.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/128/index.html | 96 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/128/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/129/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/129/index.html | $0.0027 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/129/index.html | $0.0071 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/129/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/129/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/129/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/129/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/129/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/129/index.html | 129 | fact rpc_calls (research/launchmap.md:5) | ok |
| out/groups/129/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/129/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/129/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/129/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/129/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/129/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/129/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/129/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/13/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/13/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/13/index.html | $0.22 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | $0.46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/13/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/13/index.html | $14.24 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | $3.11 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/13/index.html | $8.68 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/13/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/13/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/13/index.html | 1.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 100.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/13/index.html | 13.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/13/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/13/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/13/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/13/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/13/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/13/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/13/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/13/index.html | 235 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/13/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/13/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/13/index.html | 271 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 29.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/13/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/13/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/13/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/13/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/13/index.html | 410 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/13/index.html | 47 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/13/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/13/index.html | 489 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/13/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/13/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/13/index.html | 52 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 57.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/13/index.html | 6.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/13/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/13/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/13/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/13/index.html | 87.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/13/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/130/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/130/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/130/index.html | $2,003 | year | ok |
| out/groups/130/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/130/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/130/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/130/index.html | 130 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/130/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/130/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/130/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/130/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/130/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/130/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/130/index.html | 80.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/130/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/130/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/131/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/131/index.html | $10.62 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/131/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/131/index.html | $4.14 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/131/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/131/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/131/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/131/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/131/index.html | 131 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/131/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/131/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/131/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/131/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/131/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/131/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/131/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/131/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/132/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/132/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/132/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/132/index.html | $2.85 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/132/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/132/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/132/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/132/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/132/index.html | 132 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/132/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/132/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/132/index.html | 20.0% | fact fee_other_after_under_1usd_share (research/reframe.md:127) | ok |
| out/groups/132/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/132/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/132/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/132/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/132/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/132/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/133/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/133/index.html | $0.86 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/133/index.html | $1.78 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/133/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/133/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/133/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/133/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/133/index.html | 133 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/133/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/133/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/133/index.html | 20.0% | fact fee_other_after_under_1usd_share (research/reframe.md:127) | ok |
| out/groups/133/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/133/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/133/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/133/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/133/index.html | 71 | fact pool_wallets_total (research/launchmap.md:81) | ok |
| out/groups/133/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/134/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/134/index.html | $0.55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/134/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/134/index.html | $340.60 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/134/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/134/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/134/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/134/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/134/index.html | 134 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/134/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/134/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/134/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/134/index.html | 20.0% | fact fee_other_after_under_1usd_share (research/reframe.md:127) | ok |
| out/groups/134/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/134/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/134/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/134/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/134/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/135/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/135/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/135/index.html | $4.73 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/135/index.html | $9.96 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/135/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/135/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/135/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/135/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/135/index.html | 135 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/135/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/135/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/135/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/135/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/135/index.html | 40.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/135/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/135/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/135/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/136/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/136/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/136/index.html | $3,034 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/136/index.html | $50,296 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/136/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/136/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/136/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/136/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/136/index.html | 136 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/136/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/136/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/136/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/136/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/136/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/136/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/136/index.html | 60.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/136/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/137/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/137/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/137/index.html | $2.40 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/137/index.html | $4.61 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/137/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/137/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/137/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/137/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/137/index.html | 137 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/137/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/137/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/137/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/137/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/137/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/137/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/137/index.html | 67 | fact regular_top_launches (research/launchmap.md:77) | ok |
| out/groups/137/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/14/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/14/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/14/index.html | $0.22 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | $0.46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/14/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/14/index.html | $13.57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | $2.73 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/14/index.html | $7.86 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/14/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/14/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/14/index.html | 1.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 1.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/14/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/14/index.html | 15.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 16.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/14/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/14/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/14/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/14/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/14/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/14/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/14/index.html | 230 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/14/index.html | 246 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/14/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/14/index.html | 29.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/14/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/14/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/14/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/14/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/14/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/14/index.html | 431 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 47 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/14/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/14/index.html | 487 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/14/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/14/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/14/index.html | 53.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/14/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/14/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/14/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/14/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/14/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/14/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 84.0 | fact oot_matched_share (research/mapproof.md:776) | ok |
| out/groups/14/index.html | 93.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/14/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/15/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/15/index.html | $0.0028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/15/index.html | $0.016 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | $0.029 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | $0.049 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/15/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/15/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/15/index.html | $95.51 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/15/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/15/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/15/index.html | 1,787 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 10.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 10.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/15/index.html | 11.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 12.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 13.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 14.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 14.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 14.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 14.7 | fact fee_other_before_under_1usd_share (research/reframe.md:126) | ok |
| out/groups/15/index.html | 14.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 14.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/15/index.html | 153.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/15/index.html | 16.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 16.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 16.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/15/index.html | 18.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/15/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/15/index.html | 2.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/15/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/15/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/15/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/15/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/15/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/15/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/15/index.html | 25.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 25.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/15/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/15/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/15/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/15/index.html | 29.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/15/index.html | 30.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/15/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/15/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/15/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/15/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/15/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/15/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/15/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/15/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/15/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/15/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/15/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/15/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 47 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/15/index.html | 476 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/15/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/15/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/15/index.html | 50.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 54 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 56.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 560 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/15/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/15/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/15/index.html | 85 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/15/index.html | 850 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 89 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 896 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/15/index.html | 9.2% | fact fee_other_before_under_1usd_lo (research/reframe.md:126) | ok |
| out/groups/15/index.html | 9.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 9.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/15/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/15/index.html | 99.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/16/index.html | $0.0030 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | $0.0031 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | $0.0038 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | $0.0055 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/16/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/16/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/16/index.html | $13.60 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/16/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/16/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/16/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/16/index.html | 1,384 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 1,710 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 1,955 | year | ok |
| out/groups/16/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/16/index.html | 10.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 107.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/16/index.html | 11.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 12.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 12.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 12.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 13.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 13.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 13.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 14.2 | fact fee_other_before_sub_cent_hi (research/reframe.md:126) | ok |
| out/groups/16/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/16/index.html | 15.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/16/index.html | 16.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/16/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/16/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/16/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/16/index.html | 2.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/16/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/16/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/16/index.html | 22.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/16/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/16/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/16/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/16/index.html | 25.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/16/index.html | 26.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/16/index.html | 27.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/16/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/16/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/16/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/16/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/16/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/16/index.html | 346 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/16/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/16/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/16/index.html | 400 | rule constant (web/lib/rules.ts) | ok |
| out/groups/16/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/16/index.html | 417 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/16/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/16/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/16/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 47.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/16/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/16/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 53 | fact bots_age_p75 (research/launchmap.md:96) | ok |
| out/groups/16/index.html | 55.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/16/index.html | 65.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 70 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/16/index.html | 75 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/16/index.html | 8.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 8.4 | fact bots_under_0001_sol (research/launchmap.md:93) | ok |
| out/groups/16/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/16/index.html | 812 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/16/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/16/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/16/index.html | 9.2 | fact fee_other_before_under_1usd_lo (research/reframe.md:126) | ok |
| out/groups/16/index.html | 90.8% | fact funding_g16_top3 (research/funding2.md:94) | ok |
| out/groups/16/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/16/index.html | 99.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/17/index.html | $0.0030 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | $0.0051 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/17/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/17/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/17/index.html | $24.97 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/17/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/17/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/17/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/17/index.html | 1,334 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 1,772 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 1,779 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 10.4 | fact core12_sellable (research/launchmap.md:118) | ok |
| out/groups/17/index.html | 10.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/17/index.html | 12.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 12.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 12.7 | fact fee_other_after_sub_cent_share (research/reframe.md:127) | ok |
| out/groups/17/index.html | 13.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 13.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 13.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 133.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 14.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/17/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/17/index.html | 16.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/17/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/17/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/17/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/17/index.html | 2.7 | fact fee_other_after_sub_cent_share (research/reframe.md:127) | ok |
| out/groups/17/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/17/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/17/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/17/index.html | 22.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/17/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/17/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/17/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/17/index.html | 25.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 25.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/17/index.html | 26.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/17/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/17/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/17/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/17/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/17/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/17/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/17/index.html | 357 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/17/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/17/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/17/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/17/index.html | 400 | rule constant (web/lib/rules.ts) | ok |
| out/groups/17/index.html | 409 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/17/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/17/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/17/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/17/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/17/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 51.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 52.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 54 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/17/index.html | 61.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 63 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/17/index.html | 7.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 70 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/17/index.html | 8.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 8.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/17/index.html | 8.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 8.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/17/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/17/index.html | 93.5% | fact funding_g17_top3 (research/funding2.md:95) | ok |
| out/groups/17/index.html | 932 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/17/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/17/index.html | 99.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/18/index.html | $0.0026 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | $0.0046 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | $0.0071 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | $0.0098 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/18/index.html | $0.98 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/18/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/18/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/18/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/18/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/18/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/18/index.html | 1,194 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 1,781 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/18/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 118 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/18/index.html | 14.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 172 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/18/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/18/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/18/index.html | 2.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/18/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/18/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/18/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/18/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/18/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/18/index.html | 37.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 375 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/18/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 56.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/18/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/18/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/18/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/18/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/18/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/18/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/18/index.html | 75.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/18/index.html | 8.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/18/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/18/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/18/index.html | 99.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/19/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/19/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/19/index.html | $1,609 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/19/index.html | $169.48 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | $21.14 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/19/index.html | $59.05 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | $6.43 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/19/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/19/index.html | 1,756 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 12.9% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 162 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/19/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/19/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/19/index.html | 2.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/19/index.html | 21.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/19/index.html | 24.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/19/index.html | 3,276 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/19/index.html | 371 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 378 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 4.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 56.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/19/index.html | 8.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/19/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/19/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/20/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/20/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/20/index.html | $0.32 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | $0.46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | $0.65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/20/index.html | $1.72 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/20/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/20/index.html | $37.83 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/20/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/20/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/20/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 11.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 11.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/20/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/20/index.html | 148 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 15.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 16.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/20/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/20/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/20/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/20/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/20/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/20/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/20/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/20/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/20/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/20/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/20/index.html | 29.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/20/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/20/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/20/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/20/index.html | 363 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/20/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/20/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/20/index.html | 41.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/20/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/20/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/20/index.html | 5.4 | fact fee_pump_after_under_1usd_hi (research/reframe.md:125) | ok |
| out/groups/20/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/20/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/20/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/20/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/20/index.html | 6.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/20/index.html | 7.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/20/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/20/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/20/index.html | 86.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 893 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 978 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/20/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/21/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/21/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/21/index.html | $0.32 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | $0.67 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | $0.86 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/21/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/21/index.html | $2.52 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/21/index.html | $4.50 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/21/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/21/index.html | 1.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 10.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/21/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/21/index.html | 152 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 169 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/21/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/21/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/21/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/21/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/21/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/21/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/21/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/21/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/21/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/21/index.html | 29.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/21/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/21/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/21/index.html | 356 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/21/index.html | 378 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/21/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/21/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/21/index.html | 44.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/21/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/21/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/21/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/21/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/21/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/21/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/21/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/21/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/21/index.html | 85.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 93.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/21/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/22/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/22/index.html | $0.0026 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | $0.0030 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/22/index.html | $0.15 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | $0.45 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | $0.48 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/22/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/22/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/22/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/22/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/22/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/22/index.html | 1.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 10.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 10.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 101 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/22/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/22/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/22/index.html | 15.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/22/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/22/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/22/index.html | 19.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 194 | fact funding_g22_creator_any (research/funding2.md:168) | ok |
| out/groups/22/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/22/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/22/index.html | 2.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 2.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/22/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/22/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/22/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/22/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/22/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/22/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/22/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/22/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/22/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/22/index.html | 297 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/22/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/22/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/22/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/22/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/22/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/22/index.html | 396 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/22/index.html | 400 | rule constant (web/lib/rules.ts) | ok |
| out/groups/22/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/22/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/22/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/22/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/22/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/22/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/22/index.html | 534 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/22/index.html | 6.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 6.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/22/index.html | 65.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 699 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/22/index.html | 7.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 7.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 71.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/22/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/22/index.html | 74.8% | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/22/index.html | 75 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/22/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/22/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/22/index.html | 821 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 827 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 88 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/22/index.html | 97.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 97.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/22/index.html | 98 | fact funding_g22_creator_first (research/funding2.md:168) | ok |
| out/groups/22/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/23/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/23/index.html | $0.0026 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | $0.0071 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/23/index.html | $0.020 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | $0.021 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/23/index.html | $1.25 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/23/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/23/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/23/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/23/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/23/index.html | 1.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 1.1 | fact fee_pump_after_under_1usd_lo (research/reframe.md:125) | ok |
| out/groups/23/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/23/index.html | 10.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 10.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/23/index.html | 11.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/23/index.html | 15.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/23/index.html | 16.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 16.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/23/index.html | 18.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 19.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 19.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/23/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/23/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/23/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/23/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/23/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/23/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/23/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/23/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/23/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/23/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/23/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/23/index.html | 291 | fact fee_pump_after_read (research/reframe.md:125) | ok |
| out/groups/23/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/23/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/23/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/23/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/23/index.html | 35.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/23/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/23/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/23/index.html | 39.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/23/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/23/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/23/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/23/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/23/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/23/index.html | 555 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/23/index.html | 6.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 6.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/23/index.html | 7.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 7.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 72.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 756 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 8.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/23/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/23/index.html | 87 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/23/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/23/index.html | 9.2 | fact fee_other_before_under_1usd_lo (research/reframe.md:126) | ok |
| out/groups/23/index.html | 9.3 | fact fee_other_before_sub_cent_share (research/reframe.md:126) | ok |
| out/groups/23/index.html | 9.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 9.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 9.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/23/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/23/index.html | 99.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/24/index.html | $0.0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/24/index.html | $0.015 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/24/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/24/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/24/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/24/index.html | 1.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 10.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/24/index.html | 11.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 14.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/24/index.html | 15.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/24/index.html | 16.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/24/index.html | 17.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/24/index.html | 18.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/24/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/24/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/24/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/24/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/24/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/24/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/24/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/24/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/24/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/24/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/24/index.html | 262 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/24/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/24/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/24/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/24/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/24/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/24/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/24/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/24/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/24/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/24/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/24/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/24/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 5.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/24/index.html | 547 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 6.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 6.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/24/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/24/index.html | 7.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/24/index.html | 8.0 | fact census_probe_share (research/launchmap.md:125) | ok |
| out/groups/24/index.html | 8.4 | fact bots_under_0001_sol (research/launchmap.md:93) | ok |
| out/groups/24/index.html | 8.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 8.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/24/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/24/index.html | 9.3 | fact fee_other_before_sub_cent_share (research/reframe.md:126) | ok |
| out/groups/24/index.html | 9.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/24/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/24/index.html | 99.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/25/index.html | $0.0095 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | $0.014 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/25/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/25/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/25/index.html | 10.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 10.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/25/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/25/index.html | 14.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/25/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/25/index.html | 16.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 16.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/25/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/25/index.html | 18.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/25/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/25/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/25/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/25/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/25/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/25/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/25/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/25/index.html | 257 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/25/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/25/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/25/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/25/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/25/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/25/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/25/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/25/index.html | 394 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/25/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/25/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/25/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/25/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/25/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 5.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 5.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/25/index.html | 6.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/25/index.html | 7.0 | fact holdout_B_buyers (research/launchmap.md:138) | ok |
| out/groups/25/index.html | 7.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 7.9 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/25/index.html | 8.4 | fact bots_under_0001_sol (research/launchmap.md:93) | ok |
| out/groups/25/index.html | 8.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/25/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/25/index.html | 9.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/25/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/25/index.html | 99.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/26/index.html | $0.0076 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/26/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/26/index.html | 0.7 | fact census_flagged_share (research/launchmap.md:127) | ok |
| out/groups/26/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/26/index.html | 1,064 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 1.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 1.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/26/index.html | 10.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/26/index.html | 13.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 14.2 | fact fee_other_before_sub_cent_hi (research/reframe.md:126) | ok |
| out/groups/26/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/26/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/26/index.html | 16.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 16.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/26/index.html | 17.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/26/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/26/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/26/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/26/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/26/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/26/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/26/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/26/index.html | 242 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/26/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/26/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/26/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/26/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/26/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/26/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/26/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/26/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/26/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/26/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/26/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/26/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/26/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/26/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/26/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/26/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 47 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/26/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/26/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 5.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 5.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 5.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/26/index.html | 7.0 | fact holdout_B_buyers (research/launchmap.md:138) | ok |
| out/groups/26/index.html | 7.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/26/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 8.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 8.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 8.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 8.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 8.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/26/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/26/index.html | 9.1% | fact bots_sold_share (research/launchmap.md:99) | ok |
| out/groups/26/index.html | 9.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 9.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/26/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/26/index.html | 99.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/27/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/27/index.html | $0.28 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | $0.40 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | $0.57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | $0.76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/27/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/27/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/27/index.html | $4.20 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/27/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/27/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/27/index.html | 1.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 10.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 10.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/27/index.html | 11.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/27/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/27/index.html | 17.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 180 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/27/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/27/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/27/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/27/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/27/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/27/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/27/index.html | 227 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/27/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/27/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/27/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/27/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/27/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 3.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/27/index.html | 338 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/27/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/27/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/27/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/27/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/27/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/27/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/27/index.html | 5.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/27/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/27/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/27/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/27/index.html | 64.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/27/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/27/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/27/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/27/index.html | 84.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 95.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/27/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/28/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/28/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/28/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/28/index.html | 0.7 | fact census_flagged_share (research/launchmap.md:127) | ok |
| out/groups/28/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/28/index.html | 1.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 1.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/28/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/28/index.html | 13.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 13.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 14.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/28/index.html | 15.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/28/index.html | 16.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/28/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/28/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/28/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/28/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/28/index.html | 226 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/28/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/28/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/28/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/28/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/28/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/28/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/28/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/28/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/28/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/28/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/28/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/28/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/28/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/28/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/28/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/28/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/28/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 5.4 | fact fee_pump_after_under_1usd_hi (research/reframe.md:125) | ok |
| out/groups/28/index.html | 5.5 | fact bots_top5_share (research/launchmap.md:91) | ok |
| out/groups/28/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/28/index.html | 6.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 6.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/28/index.html | 7.8 | fact bots_core1_sold_share (research/launchmap.md:99) | ok |
| out/groups/28/index.html | 7.9 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/28/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/28/index.html | 783 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 8.4% | fact bots_under_0001_sol (research/launchmap.md:93) | ok |
| out/groups/28/index.html | 8.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/28/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/28/index.html | 9.3 | fact fee_other_before_sub_cent_share (research/reframe.md:126) | ok |
| out/groups/28/index.html | 9.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 98.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/28/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/29/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/29/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/29/index.html | $0.25 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/29/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/29/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/29/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/29/index.html | 1,699 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/29/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/29/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/29/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/29/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/29/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/29/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/29/index.html | 225 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/29/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/29/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/29/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/29/index.html | 3.2 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/29/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/29/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/29/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/29/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/29/index.html | 6.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/29/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/29/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/29/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/29/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/29/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/29/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/29/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/29/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/29/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/29/index.html | 98.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/29/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/29/index.html | 99.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/3/index.html | $0.0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/3/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/3/index.html | $0.030 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | $0.055 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | $0.084 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | $0.26 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/3/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/3/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/3/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/3/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/3/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/3/index.html | 1,077 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | 1,327 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | 1,452 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | 1,689 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | 118.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/3/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/3/index.html | 2,043 | year | ok |
| out/groups/3/index.html | 20.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/3/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/3/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/3/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/3/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/3/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/3/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/3/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/3/index.html | 5.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/3/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/3/index.html | 74.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | 8.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/3/index.html | 94.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/3/index.html | 99.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/3/index.html | 99.9% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/30/index.html | $0.0028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | $0.025 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/30/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/30/index.html | 0.8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/30/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/30/index.html | 10.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/30/index.html | 13.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 13.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 14.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/30/index.html | 15.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/30/index.html | 16.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/30/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/30/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/30/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/30/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/30/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/30/index.html | 225 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/30/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/30/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/30/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/30/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/30/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/30/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/30/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/30/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/30/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/30/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/30/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/30/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/30/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/30/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/30/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/30/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 551 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/30/index.html | 7.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 7.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 7.9 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/30/index.html | 8.4 | fact bots_under_0001_sol (research/launchmap.md:93) | ok |
| out/groups/30/index.html | 8.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 8.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/30/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/30/index.html | 9.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/30/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/31/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/31/index.html | $0.0031 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | $0.011 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/31/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/31/index.html | 0.9 | fact core1_share_under_1usd (research/launchmap.md:17) | ok |
| out/groups/31/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/31/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/31/index.html | 1.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/31/index.html | 12.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/31/index.html | 13.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 14.7 | fact fee_other_before_under_1usd_share (research/reframe.md:126) | ok |
| out/groups/31/index.html | 14.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/31/index.html | 15.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/31/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/31/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/31/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/31/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/31/index.html | 2.7 | fact fee_other_after_sub_cent_share (research/reframe.md:127) | ok |
| out/groups/31/index.html | 2.9 | fact core12_sellable_under_100 (research/launchmap.md:118) | ok |
| out/groups/31/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/31/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/31/index.html | 222 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/31/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/31/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/31/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/31/index.html | 26.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/31/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/31/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/31/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 3.6 | fact bots_core1_top5_share (research/launchmap.md:91) | ok |
| out/groups/31/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/31/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/31/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/31/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/31/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/31/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/31/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/31/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/31/index.html | 4.9 | fact fee_pump_before_under_1usd_hi (research/reframe.md:124) | ok |
| out/groups/31/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/31/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/31/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/31/index.html | 5.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 5.9% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/31/index.html | 6.0 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/31/index.html | 6.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/31/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/31/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/31/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/31/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/31/index.html | 7.0 | fact holdout_B_buyers (research/launchmap.md:138) | ok |
| out/groups/31/index.html | 7.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/31/index.html | 731 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 8.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 8.4 | fact bots_under_0001_sol (research/launchmap.md:93) | ok |
| out/groups/31/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/31/index.html | 9.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 97.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/31/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/32/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/32/index.html | $0.020 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/32/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/32/index.html | 0.8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/32/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/32/index.html | 1.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/32/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/32/index.html | 12.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 12.7 | fact fee_other_after_sub_cent_share (research/reframe.md:127) | ok |
| out/groups/32/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/32/index.html | 14.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/32/index.html | 15.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 15.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/32/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/32/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/32/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/32/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/32/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/32/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/32/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/32/index.html | 218 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/32/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/32/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/32/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/32/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/32/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/32/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/32/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/32/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/32/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/32/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/32/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/32/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/32/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/32/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/32/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/32/index.html | 4.8 | fact hero_regular_share (research/launchmap.md:79) | ok |
| out/groups/32/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/32/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/32/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/32/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/32/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 5.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 5.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 6.0 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/32/index.html | 6.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/32/index.html | 7.0 | fact holdout_B_buyers (research/launchmap.md:138) | ok |
| out/groups/32/index.html | 7.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 7.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 7.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 7.8 | fact bots_core1_sold_share (research/launchmap.md:99) | ok |
| out/groups/32/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/32/index.html | 8.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 8.4 | fact bots_under_0001_sol (research/launchmap.md:93) | ok |
| out/groups/32/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/32/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/32/index.html | 9.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 921 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/32/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/32/index.html | 99.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/33/index.html | $0.014 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | $0.018 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/33/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/33/index.html | 0.7 | fact census_flagged_share (research/launchmap.md:127) | ok |
| out/groups/33/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/33/index.html | 1.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/33/index.html | 12.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 12.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/33/index.html | 14.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 14.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/33/index.html | 15.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/33/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/33/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/33/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/33/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/33/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/33/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/33/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/33/index.html | 215 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/33/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/33/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/33/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/33/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/33/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/33/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/33/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/33/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/33/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/33/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/33/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/33/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/33/index.html | 4.8 | fact hero_regular_share (research/launchmap.md:79) | ok |
| out/groups/33/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/33/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/33/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/33/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 485 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 5.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 5.4 | fact fee_pump_after_under_1usd_hi (research/reframe.md:125) | ok |
| out/groups/33/index.html | 5.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 6.0 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/33/index.html | 6.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 6.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/33/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/33/index.html | 7.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 7.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/33/index.html | 8.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 8.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/33/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/33/index.html | 9.3 | fact fee_other_before_sub_cent_share (research/reframe.md:126) | ok |
| out/groups/33/index.html | 96.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/33/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/34/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/34/index.html | $0.0032 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | $0.0095 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/34/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/34/index.html | 0.7 | fact census_flagged_share (research/launchmap.md:127) | ok |
| out/groups/34/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/34/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/34/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/34/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/34/index.html | 12 | fact borrowed_core (research/mapfix.md:78) | ok |
| out/groups/34/index.html | 12.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 12.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 13.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/34/index.html | 14.2 | fact fee_other_before_sub_cent_hi (research/reframe.md:126) | ok |
| out/groups/34/index.html | 14.7 | fact fee_other_before_under_1usd_share (research/reframe.md:126) | ok |
| out/groups/34/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/34/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/34/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/34/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/34/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/34/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/34/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/34/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/34/index.html | 204 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/34/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/34/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/34/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/34/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/34/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/34/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/34/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/34/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/34/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/34/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/34/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/34/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/34/index.html | 4.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 4.8 | fact hero_regular_share (research/launchmap.md:79) | ok |
| out/groups/34/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/34/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/34/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/34/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/34/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 5.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 6.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 6.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/34/index.html | 7.0 | fact holdout_B_buyers (research/launchmap.md:138) | ok |
| out/groups/34/index.html | 7.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 7.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 7.9 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/34/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/34/index.html | 785 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/34/index.html | 8.0 | fact census_probe_share (research/launchmap.md:125) | ok |
| out/groups/34/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/34/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/34/index.html | 9.2 | fact fee_other_before_under_1usd_lo (research/reframe.md:126) | ok |
| out/groups/34/index.html | 9.3% | fact fee_other_before_sub_cent_share (research/reframe.md:126) | ok |
| out/groups/34/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/34/index.html | 99.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/35/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/35/index.html | $0.33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | $0.68 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | $0.94 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/35/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/35/index.html | $18.25 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/35/index.html | $35.32 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/35/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/35/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/35/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/35/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/35/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/35/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/35/index.html | 144 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/35/index.html | 190 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/35/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/35/index.html | 2.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 2.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/35/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/35/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/35/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/35/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/35/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/35/index.html | 26.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/35/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/35/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 302 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 31.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/35/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/35/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/35/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/35/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/35/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/35/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/35/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/35/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/35/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/35/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/35/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/35/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/35/index.html | 70.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/35/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/35/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/35/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/35/index.html | 96.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/35/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/36/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/36/index.html | $0.0061 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | $0.0071 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/36/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/36/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/36/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/36/index.html | 1.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 10.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/36/index.html | 11.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 12.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/36/index.html | 13.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 13.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/36/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/36/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/36/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/36/index.html | 186 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/36/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/36/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/36/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/36/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/36/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/36/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/36/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/36/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/36/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/36/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/36/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/36/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/36/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/36/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/36/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/36/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/36/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/36/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/36/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/36/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/36/index.html | 4.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 4.7 | fact holdout_A_pool_share (research/launchmap.md:141) | ok |
| out/groups/36/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/36/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/36/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/36/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 5.4 | fact fee_pump_after_under_1usd_hi (research/reframe.md:125) | ok |
| out/groups/36/index.html | 6.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 6.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 6.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 6.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 6.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/36/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/36/index.html | 7.0 | fact holdout_B_buyers (research/launchmap.md:138) | ok |
| out/groups/36/index.html | 7.0% | fact holdout_A_5plus (research/launchmap.md:140) | ok |
| out/groups/36/index.html | 7.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 7.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/36/index.html | 8.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/36/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/36/index.html | 97.8% | fact bots_core1_sold_share (research/launchmap.md:99) | ok |
| out/groups/36/index.html | 988 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/36/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/37/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/37/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/37/index.html | $2.67 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/37/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/37/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/37/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/37/index.html | 184 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/37/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/37/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/37/index.html | 2.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/37/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/37/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/37/index.html | 3.0 | fact holdout_A_pool_buyers (research/launchmap.md:139) | ok |
| out/groups/37/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/37/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/37/index.html | 437 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/37/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/37/index.html | 54 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/37/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/37/index.html | 63 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/37/index.html | 69 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/37/index.html | 770 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/37/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/37/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/37/index.html | 82.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/37/index.html | 9.2% | fact fee_other_before_under_1usd_lo (research/reframe.md:126) | ok |
| out/groups/37/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/38/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/38/index.html | $0.021 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | $0.023 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/38/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/38/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/38/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/38/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/38/index.html | 10.4 | fact core12_sellable (research/launchmap.md:118) | ok |
| out/groups/38/index.html | 10.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/38/index.html | 11.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 13.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/38/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/38/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/38/index.html | 176 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/38/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/38/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/38/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/38/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/38/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/38/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/38/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/38/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/38/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/38/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/38/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/38/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/38/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/38/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/38/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/38/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/38/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/38/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/38/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/38/index.html | 4.0 | fact oot_matched_share (research/mapproof.md:776) | ok |
| out/groups/38/index.html | 4.2 | fact fee_other_before_sub_cent_hi (research/reframe.md:126) | ok |
| out/groups/38/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/38/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/38/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/38/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 5.4 | fact fee_pump_after_under_1usd_hi (research/reframe.md:125) | ok |
| out/groups/38/index.html | 5.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 6.0 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/38/index.html | 6.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 6.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 6.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/38/index.html | 604 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 7.0 | fact holdout_B_buyers (research/launchmap.md:138) | ok |
| out/groups/38/index.html | 7.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/38/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/38/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/38/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/38/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/38/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/39/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/39/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/39/index.html | $0.19 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | $0.33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | $0.57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | $0.67 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/39/index.html | $1.10 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/39/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/39/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/39/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/39/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/39/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/39/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/39/index.html | 145 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 169 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 188 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/39/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/39/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/39/index.html | 2.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/39/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/39/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/39/index.html | 218 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/39/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/39/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/39/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/39/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/39/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/39/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/39/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/39/index.html | 4.7% | fact holdout_A_pool_share (research/launchmap.md:141) | ok |
| out/groups/39/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/39/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/39/index.html | 45.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/39/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/39/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/39/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/39/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/39/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/39/index.html | 6.0% | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/39/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/39/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/39/index.html | 7.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/39/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/39/index.html | 74.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/39/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/39/index.html | 85 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/39/index.html | 89.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 91.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/39/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/4/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/4/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/4/index.html | $0.59 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | $0.99 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/4/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/4/index.html | $18.52 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | $3.48 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/4/index.html | $7.26 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/4/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/4/index.html | 1,646 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | 1.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | 10.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/4/index.html | 18.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/4/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/4/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/4/index.html | 233 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/4/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/4/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/4/index.html | 28.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | 3,736 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/4/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/4/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/4/index.html | 7.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | 8.0 | fact census_probe_share (research/launchmap.md:125) | ok |
| out/groups/4/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/4/index.html | 97.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/4/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/40/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/40/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/40/index.html | $0.23 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | $0.47 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/40/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/40/index.html | $13.89 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | $2.17 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/40/index.html | $8.31 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/40/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/40/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/40/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/40/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 114.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 121 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/40/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/40/index.html | 156 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/40/index.html | 17.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/40/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/40/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/40/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/40/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/40/index.html | 204 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/40/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/40/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/40/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/40/index.html | 260 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/40/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/40/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 3.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/40/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/40/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/40/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/40/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/40/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/40/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/40/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/40/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/40/index.html | 59.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/40/index.html | 7.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/40/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/40/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/40/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/40/index.html | 84.0% | fact oot_matched_share (research/mapproof.md:776) | ok |
| out/groups/40/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/41/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/41/index.html | $0.0087 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | $0.021 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/41/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/41/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/41/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/41/index.html | 1.1 | fact fee_pump_after_under_1usd_lo (research/reframe.md:125) | ok |
| out/groups/41/index.html | 10.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 10.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/41/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/41/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/41/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/41/index.html | 152 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/41/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/41/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/41/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/41/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/41/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/41/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/41/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/41/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/41/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/41/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/41/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/41/index.html | 3.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/41/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/41/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/41/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 333 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/41/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/41/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/41/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/41/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/41/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/41/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/41/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 5.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 5.4 | fact fee_pump_after_under_1usd_hi (research/reframe.md:125) | ok |
| out/groups/41/index.html | 5.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 6.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 6.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 6.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/41/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/41/index.html | 8.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/41/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/41/index.html | 98.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/41/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/42/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/42/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/42/index.html | $0.47 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | $0.48 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | $0.98 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/42/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/42/index.html | $16.17 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/42/index.html | $5.76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/42/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/42/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/42/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/42/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/42/index.html | 14.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 147 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/42/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/42/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/42/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/42/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/42/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/42/index.html | 202 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/42/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/42/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/42/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/42/index.html | 25.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/42/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/42/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 303 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/42/index.html | 35.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/42/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/42/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/42/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/42/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/42/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/42/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/42/index.html | 52 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/42/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/42/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/42/index.html | 7.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/42/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/42/index.html | 8.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/42/index.html | 85.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 93.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/42/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/43/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/43/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/43/index.html | $0.33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | $0.69 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/43/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/43/index.html | $15.09 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | $2.11 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/43/index.html | $8.14 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/43/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/43/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/43/index.html | 1.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 12 | fact borrowed_core (research/mapfix.md:78) | ok |
| out/groups/43/index.html | 127 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/43/index.html | 135.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/43/index.html | 145 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/43/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/43/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/43/index.html | 2.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/43/index.html | 20.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/43/index.html | 206 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/43/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/43/index.html | 238 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/43/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/43/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/43/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/43/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/43/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/43/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/43/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/43/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/43/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/43/index.html | 5.5% | fact bots_top5_share (research/launchmap.md:91) | ok |
| out/groups/43/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/43/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/43/index.html | 53.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/43/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/43/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/43/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/43/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/43/index.html | 91.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/43/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/44/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/44/index.html | $0.025 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/44/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/44/index.html | 0.6 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/44/index.html | 0.9 | fact core1_share_under_1usd (research/launchmap.md:17) | ok |
| out/groups/44/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/44/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/44/index.html | 10.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 10.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/44/index.html | 11.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/44/index.html | 144 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/44/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/44/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/44/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/44/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/44/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/44/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/44/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/44/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/44/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/44/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/44/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/44/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/44/index.html | 275 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/44/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/44/index.html | 3.5 | fact bots_core1_under_0001_sol (research/launchmap.md:93) | ok |
| out/groups/44/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/44/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/44/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/44/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/44/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/44/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/44/index.html | 4.0 | fact oot_matched_share (research/mapproof.md:776) | ok |
| out/groups/44/index.html | 4.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 4.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 4.8 | fact hero_regular_share (research/launchmap.md:79) | ok |
| out/groups/44/index.html | 4.9 | fact fee_pump_before_under_1usd_hi (research/reframe.md:124) | ok |
| out/groups/44/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/44/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/44/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/44/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 5.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 5.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/44/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/44/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/44/index.html | 8.4 | fact bots_under_0001_sol (research/launchmap.md:93) | ok |
| out/groups/44/index.html | 8.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/44/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/44/index.html | 9.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/44/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/44/index.html | 99.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/45/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/45/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/45/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/45/index.html | 1.1 | fact fee_pump_after_under_1usd_lo (research/reframe.md:125) | ok |
| out/groups/45/index.html | 10.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 10.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 10.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/45/index.html | 12 | fact borrowed_core (research/mapfix.md:78) | ok |
| out/groups/45/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/45/index.html | 143 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/45/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/45/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/45/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/45/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/45/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/45/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/45/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/45/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/45/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/45/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/45/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/45/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/45/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/45/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/45/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/45/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/45/index.html | 3.5 | fact bots_core1_under_0001_sol (research/launchmap.md:93) | ok |
| out/groups/45/index.html | 3.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/45/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/45/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/45/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/45/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/45/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/45/index.html | 4.2 | fact fee_other_before_sub_cent_hi (research/reframe.md:126) | ok |
| out/groups/45/index.html | 4.7 | fact holdout_A_pool_share (research/launchmap.md:141) | ok |
| out/groups/45/index.html | 4.8 | fact hero_regular_share (research/launchmap.md:79) | ok |
| out/groups/45/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/45/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/45/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/45/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 474 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 5.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 5.5 | fact bots_top5_share (research/launchmap.md:91) | ok |
| out/groups/45/index.html | 5.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 5.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/45/index.html | 6.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 6.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 6.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/45/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/45/index.html | 8.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/45/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/45/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/45/index.html | 9.2 | fact fee_other_before_under_1usd_lo (research/reframe.md:126) | ok |
| out/groups/45/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/45/index.html | 99.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/46/index.html | $0.022 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/46/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/46/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/46/index.html | 10.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 10.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/46/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/46/index.html | 142 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/46/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/46/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/46/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/46/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/46/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/46/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/46/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/46/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/46/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/46/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/46/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/46/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/46/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/46/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/46/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/46/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/46/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/46/index.html | 396 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 4.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 4.8 | fact hero_regular_share (research/launchmap.md:79) | ok |
| out/groups/46/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/46/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/46/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/46/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 5.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 5.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 6.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 6.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/46/index.html | 8.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 8.4 | fact bots_under_0001_sol (research/launchmap.md:93) | ok |
| out/groups/46/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/46/index.html | 88.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/46/index.html | 9.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/46/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/46/index.html | 99.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/47/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/47/index.html | $1,742 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/47/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/47/index.html | $98.57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/47/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/47/index.html | 0.7% | fact census_flagged_share (research/launchmap.md:127) | ok |
| out/groups/47/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/47/index.html | 1.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/47/index.html | 142 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/47/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/47/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/47/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/47/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/47/index.html | 47 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/47/index.html | 50.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/47/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/47/index.html | 746 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/47/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/48/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/48/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/48/index.html | $0.21 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | $0.34 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | $0.69 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/48/index.html | $1.83 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/48/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/48/index.html | $8.01 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/48/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/48/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 11.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/48/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/48/index.html | 140 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/48/index.html | 19.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 194 | fact funding_g22_creator_any (research/funding2.md:168) | ok |
| out/groups/48/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/48/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/48/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/48/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/48/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/48/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/48/index.html | 227 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/48/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/48/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/48/index.html | 27.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/48/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/48/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/48/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/48/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/48/index.html | 44.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/48/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/48/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/48/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/48/index.html | 54 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/48/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/48/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/48/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/48/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/48/index.html | 84.0 | fact oot_matched_share (research/mapproof.md:776) | ok |
| out/groups/48/index.html | 90.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/48/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/49/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/49/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/49/index.html | $0.33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | $0.55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | $0.69 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/49/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/49/index.html | $18.68 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | $2.30 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/49/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/49/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/49/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/49/index.html | 1.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 11.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/49/index.html | 138 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/49/index.html | 17.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 176 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/49/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/49/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/49/index.html | 2.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/49/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/49/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/49/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/49/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/49/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/49/index.html | 254 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/49/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/49/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/49/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/49/index.html | 37.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/49/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/49/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/49/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/49/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/49/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/49/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/49/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/49/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/49/index.html | 6.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/49/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/49/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/49/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/49/index.html | 94.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 95.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/49/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/5/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/5/index.html | $0.0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/5/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/5/index.html | $0.039 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | $0.081 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | $0.22 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | $0.38 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/5/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/5/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/5/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/5/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/5/index.html | 1,201 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | 1,334 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | 1,505 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | 1,956 | year | ok |
| out/groups/5/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | 128.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/5/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/5/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/5/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/5/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/5/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/5/index.html | 28.0% | fact funding_spread_top3_hi (research/funding2.md:113) | ok |
| out/groups/5/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/5/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/5/index.html | 4.9% | fact fee_pump_before_under_1usd_hi (research/reframe.md:124) | ok |
| out/groups/5/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/5/index.html | 5.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/5/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/5/index.html | 63.9% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/5/index.html | 852 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | 94.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/5/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/5/index.html | 99.9% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/50/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/50/index.html | $0.39 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | $0.80 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/50/index.html | $1.24 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/50/index.html | $18.41 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | $3.65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/50/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/50/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/50/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/50/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/50/index.html | 135 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/50/index.html | 165 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/50/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/50/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/50/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/50/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/50/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/50/index.html | 21.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/50/index.html | 233 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/50/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/50/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/50/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/50/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/50/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/50/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/50/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/50/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/50/index.html | 48.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/50/index.html | 5.9% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/50/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/50/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/50/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/50/index.html | 7.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/50/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/50/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/50/index.html | 80 | rule constant (web/lib/rules.ts) | ok |
| out/groups/50/index.html | 88.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/50/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/50/index.html | 97.0 | fact holdout_A_5plus (research/launchmap.md:140) | ok |
| out/groups/50/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/51/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/51/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/51/index.html | $0.24 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | $0.50 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/51/index.html | $1.76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/51/index.html | $12.45 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/51/index.html | $6.78 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/51/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/51/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/51/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/51/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/51/index.html | 117.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/51/index.html | 132 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/51/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/51/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/51/index.html | 19.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/51/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/51/index.html | 2.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/51/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/51/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/51/index.html | 212 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/51/index.html | 224 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/51/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/51/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/51/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/51/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 33.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/51/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/51/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/51/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/51/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/51/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/51/index.html | 5.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/51/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/51/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/51/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/51/index.html | 6.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/51/index.html | 71 | fact pool_wallets_total (research/launchmap.md:81) | ok |
| out/groups/51/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/51/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/51/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/51/index.html | 87.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/51/index.html | 9.1% | fact bots_sold_share (research/launchmap.md:99) | ok |
| out/groups/51/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/52/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/52/index.html | $0.00068 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/52/index.html | $0.0017 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/52/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/52/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/52/index.html | 0.9% | fact core1_share_under_1usd (research/launchmap.md:17) | ok |
| out/groups/52/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/52/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/52/index.html | 114 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/52/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/52/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/52/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/52/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/52/index.html | 52 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/52/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/52/index.html | 683 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/52/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/53/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/53/index.html | $0.0045 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/53/index.html | $0.021 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/53/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/53/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/53/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/53/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/53/index.html | 111 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/53/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/53/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/53/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/53/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/53/index.html | 256 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/53/index.html | 53 | fact bots_age_p75 (research/launchmap.md:96) | ok |
| out/groups/53/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/53/index.html | 8.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/53/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/53/index.html | 99.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/54/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/54/index.html | $1,625 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/54/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/54/index.html | $109.59 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/54/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/54/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/54/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/54/index.html | 1.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/54/index.html | 103 | fact holdout_A_pool_buyers (research/launchmap.md:139) | ok |
| out/groups/54/index.html | 12 | fact borrowed_core (research/mapfix.md:78) | ok |
| out/groups/54/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/54/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/54/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/54/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/54/index.html | 3.0 | fact holdout_A_pool_buyers (research/launchmap.md:139) | ok |
| out/groups/54/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/54/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/54/index.html | 437 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/54/index.html | 47.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/54/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/54/index.html | 54 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/54/index.html | 6.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/54/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/54/index.html | 63 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/54/index.html | 69 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/54/index.html | 7.8% | fact bots_core1_sold_share (research/launchmap.md:99) | ok |
| out/groups/54/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/54/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/54/index.html | 931 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/54/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/55/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/55/index.html | $0.0026 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/55/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/55/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/55/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/55/index.html | 0.8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/55/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/55/index.html | 1.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/55/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/55/index.html | 101 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/55/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/55/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/55/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/55/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/55/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/55/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/55/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/55/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/55/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/55/index.html | 3.6 | fact bots_core1_top5_share (research/launchmap.md:91) | ok |
| out/groups/55/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/55/index.html | 32.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/55/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/55/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/55/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/55/index.html | 594 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/55/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/55/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/55/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/55/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/55/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/55/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/55/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/55/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/55/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/55/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/55/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/56/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/56/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/56/index.html | $0.033 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | $0.33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | $0.49 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | $0.68 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/56/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/56/index.html | $2.79 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/56/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/56/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/56/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/56/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 114.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/56/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/56/index.html | 176 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/56/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/56/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/56/index.html | 2.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/56/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/56/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/56/index.html | 210 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/56/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/56/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/56/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/56/index.html | 261 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/56/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/56/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 3.1% | fact fee_pump_after_under_1usd_share (research/reframe.md:125) | ok |
| out/groups/56/index.html | 34.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/56/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/56/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/56/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/56/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/56/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/56/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/56/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/56/index.html | 5.4 | fact fee_pump_after_under_1usd_hi (research/reframe.md:125) | ok |
| out/groups/56/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/56/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/56/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/56/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/56/index.html | 6.0% | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/56/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/56/index.html | 60.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/56/index.html | 7.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/56/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/56/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/56/index.html | 91.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/56/index.html | 98 | fact funding_g22_creator_first (research/funding2.md:168) | ok |
| out/groups/56/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/57/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/57/index.html | $0.0028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/57/index.html | $0.0071 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/57/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/57/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/57/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/57/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/57/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/57/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/57/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/57/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/57/index.html | 22,152 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/57/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/57/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/57/index.html | 5.2% | fact fee_other_before_sub_cent_lo (research/reframe.md:126) | ok |
| out/groups/57/index.html | 57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/57/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/57/index.html | 65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/57/index.html | 67 | fact regular_top_launches (research/launchmap.md:77) | ok |
| out/groups/57/index.html | 68 | fact census_recovered (research/launchmap.md:127) | ok |
| out/groups/57/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/57/index.html | 75 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/57/index.html | 793 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/57/index.html | 82 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/57/index.html | 90.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/57/index.html | 96 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/57/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/57/index.html | 99.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/58/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/58/index.html | $0.32 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | $0.66 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | $0.93 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/58/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/58/index.html | $3.84 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/58/index.html | $8.34 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/58/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/58/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/58/index.html | 10.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 12 | fact borrowed_core (research/mapfix.md:78) | ok |
| out/groups/58/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/58/index.html | 130 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/58/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/58/index.html | 196 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/58/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/58/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/58/index.html | 2.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 2.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 2.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/58/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/58/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/58/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/58/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/58/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/58/index.html | 25.9% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/58/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/58/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 3.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/58/index.html | 35.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/58/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/58/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/58/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/58/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/58/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/58/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/58/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/58/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/58/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/58/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/58/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/58/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/58/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/58/index.html | 88.0 | fact census_probe_share (research/launchmap.md:125) | ok |
| out/groups/58/index.html | 90 | fact links (research/maprefine.md:752) | ok |
| out/groups/58/index.html | 90.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/58/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/59/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/59/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/59/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/59/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/59/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/59/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/59/index.html | 18.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/59/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/59/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/59/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/59/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/59/index.html | 253 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/59/index.html | 59 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/59/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/59/index.html | 89 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/59/index.html | 98.9% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/59/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/6/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/6/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/6/index.html | $0.011 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | $0.022 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | $0.044 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/6/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/6/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/6/index.html | $5.01 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/6/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/6/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/6/index.html | 1,095 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 1,394 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/6/index.html | 10.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/6/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/6/index.html | 16.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/6/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/6/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/6/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/6/index.html | 226 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/6/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/6/index.html | 26.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/6/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 3.1 | fact fee_pump_after_under_1usd_share (research/reframe.md:125) | ok |
| out/groups/6/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/6/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/6/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/6/index.html | 4.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/6/index.html | 5.5 | fact bots_top5_share (research/launchmap.md:91) | ok |
| out/groups/6/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 59.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/6/index.html | 6,668 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/6/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/6/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/6/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/6/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/6/index.html | 70.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/6/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/6/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/6/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 9.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 94.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 97.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/6/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/60/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/60/index.html | $0.0071 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/60/index.html | $0.020 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/60/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/60/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/60/index.html | 0.7 | fact census_flagged_share (research/launchmap.md:127) | ok |
| out/groups/60/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/60/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/60/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/60/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/60/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/60/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/60/index.html | 20.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/60/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/60/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/60/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/60/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/60/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/60/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/60/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/60/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/60/index.html | 593 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/60/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/60/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/60/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/60/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/60/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/60/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/60/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/60/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/60/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/60/index.html | 88 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/60/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/61/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/61/index.html | $0.0014 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/61/index.html | $0.0017 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/61/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/61/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/61/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/61/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/61/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/61/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/61/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/61/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/61/index.html | 3.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/61/index.html | 420 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/61/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/61/index.html | 61 | fact hubs (research/maprefine.md:38) | ok |
| out/groups/61/index.html | 87 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/61/index.html | 97.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/61/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/62/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/62/index.html | $0.0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/62/index.html | $0.00000095 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/62/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/62/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/62/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/62/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/62/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/62/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/62/index.html | 19.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/62/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/62/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/62/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/62/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/62/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/62/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/62/index.html | 3.2 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/62/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/62/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/62/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/62/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/62/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/62/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/62/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/62/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/62/index.html | 688 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/62/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/62/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/62/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/62/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/62/index.html | 86 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/62/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/62/index.html | 98.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/62/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/63/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/63/index.html | $1,561 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/63/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/63/index.html | $61.90 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/63/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/63/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/63/index.html | 1.1 | fact fee_pump_after_under_1usd_lo (research/reframe.md:125) | ok |
| out/groups/63/index.html | 1.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/63/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/63/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/63/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/63/index.html | 2.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/63/index.html | 2.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/63/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/63/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/63/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/63/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/63/index.html | 437 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/63/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/63/index.html | 54 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/63/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/63/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/63/index.html | 60.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/63/index.html | 63 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/63/index.html | 69 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/63/index.html | 7.0% | fact holdout_A_5plus (research/launchmap.md:140) | ok |
| out/groups/63/index.html | 856 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/63/index.html | 86 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/63/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/63/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/64/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/64/index.html | $0.000041 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/64/index.html | $0.0030 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/64/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/64/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/64/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/64/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/64/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/64/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/64/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/64/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/64/index.html | 2.9 | fact core12_sellable_under_100 (research/launchmap.md:118) | ok |
| out/groups/64/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/64/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/64/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/64/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/64/index.html | 30.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/64/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/64/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/64/index.html | 440 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/64/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/64/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/64/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/64/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/64/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/64/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/64/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/64/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/64/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/64/index.html | 79 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/64/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/64/index.html | 98.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/64/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/65/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/65/index.html | $0.0066 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/65/index.html | $0.014 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/65/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/65/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/65/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/65/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/65/index.html | 1.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/65/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/65/index.html | 189 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/65/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/65/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/65/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/65/index.html | 22,152 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/65/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/65/index.html | 39.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/65/index.html | 57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/65/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/65/index.html | 65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/65/index.html | 67 | fact regular_top_launches (research/launchmap.md:77) | ok |
| out/groups/65/index.html | 68 | fact census_recovered (research/launchmap.md:127) | ok |
| out/groups/65/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/65/index.html | 7.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/65/index.html | 75 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/65/index.html | 79 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/65/index.html | 82 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/65/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/66/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/66/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/66/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/66/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/66/index.html | 0.6 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/66/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/66/index.html | 1.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/66/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/66/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/66/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/66/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/66/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/66/index.html | 2.7 | fact fee_other_after_sub_cent_share (research/reframe.md:127) | ok |
| out/groups/66/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/66/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/66/index.html | 25.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/66/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/66/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/66/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/66/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/66/index.html | 472 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/66/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/66/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/66/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/66/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/66/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/66/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/66/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/66/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/66/index.html | 75 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/66/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/66/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/66/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/66/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/67/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/67/index.html | $0.61 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/67/index.html | $1.08 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/67/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/67/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/67/index.html | 0.6 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/67/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/67/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/67/index.html | 1.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/67/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/67/index.html | 18.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/67/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/67/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/67/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/67/index.html | 22,152 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/67/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/67/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/67/index.html | 37.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/67/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/67/index.html | 57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/67/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/67/index.html | 6.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/67/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/67/index.html | 65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/67/index.html | 67 | fact regular_top_launches (research/launchmap.md:77) | ok |
| out/groups/67/index.html | 68 | fact census_recovered (research/launchmap.md:127) | ok |
| out/groups/67/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/67/index.html | 724 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/67/index.html | 75 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/67/index.html | 82 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/67/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/68/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/68/index.html | $1.85 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/68/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/68/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/68/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/68/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/68/index.html | 1.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/68/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/68/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/68/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/68/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/68/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/68/index.html | 22,152 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/68/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/68/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/68/index.html | 5.5% | fact bots_top5_share (research/launchmap.md:91) | ok |
| out/groups/68/index.html | 57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/68/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/68/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/68/index.html | 65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/68/index.html | 67 | fact regular_top_launches (research/launchmap.md:77) | ok |
| out/groups/68/index.html | 68 | fact census_recovered (research/launchmap.md:127) | ok |
| out/groups/68/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/68/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/68/index.html | 75 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/68/index.html | 771 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/68/index.html | 8.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/68/index.html | 82 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/68/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/69/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/69/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/69/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/69/index.html | $1.48 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/69/index.html | $1.60 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/69/index.html | $1.72 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/69/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/69/index.html | $269.09 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/69/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/69/index.html | $782.93 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/69/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/69/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/69/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/69/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/69/index.html | 1.1 | fact fee_pump_after_under_1usd_lo (research/reframe.md:125) | ok |
| out/groups/69/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/69/index.html | 12 | fact borrowed_core (research/mapfix.md:78) | ok |
| out/groups/69/index.html | 15.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/69/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/69/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/69/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/69/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/69/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/69/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/69/index.html | 29.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/69/index.html | 3.1% | fact fee_pump_after_under_1usd_share (research/reframe.md:125) | ok |
| out/groups/69/index.html | 340 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/69/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/69/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/69/index.html | 437 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/69/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/69/index.html | 54 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/69/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/69/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/69/index.html | 63 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/69/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/69/index.html | 69 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/69/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/69/index.html | 9.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/69/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/7/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/7/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/7/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/7/index.html | $1,570 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | $1.58 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/7/index.html | $21.80 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | $26.59 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/7/index.html | $7.89 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/7/index.html | 0.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/7/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/7/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/7/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/7/index.html | 13.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/7/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/7/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/7/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/7/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/7/index.html | 21.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/7/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/7/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/7/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 3.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/7/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/7/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/7/index.html | 4,486 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 5.5% | fact bots_top5_share (research/launchmap.md:91) | ok |
| out/groups/7/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/7/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/7/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/7/index.html | 617 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/7/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/7/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/7/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/7/index.html | 723 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/7/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 8.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/7/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 86.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/7/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/70/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/70/index.html | $1,643 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/70/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/70/index.html | $161.96 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/70/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/70/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/70/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/70/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/70/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/70/index.html | 2.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/70/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/70/index.html | 202 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/70/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/70/index.html | 29.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/70/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/70/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/70/index.html | 70 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/70/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/71/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/71/index.html | $1,939 | year | ok |
| out/groups/71/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/71/index.html | $5.87 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/71/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/71/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/71/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/71/index.html | 183 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/71/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/71/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/71/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/71/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/71/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/71/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/71/index.html | 71 | fact pool_wallets_total (research/launchmap.md:81) | ok |
| out/groups/71/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/71/index.html | 91.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/71/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/72/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/72/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/72/index.html | $0.15 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | $0.33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | $0.50 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | $0.67 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/72/index.html | $1.13 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/72/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/72/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/72/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/72/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/72/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/72/index.html | 1.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/72/index.html | 13.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/72/index.html | 14.9% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/72/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/72/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/72/index.html | 2.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/72/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/72/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/72/index.html | 21.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/72/index.html | 224 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/72/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/72/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/72/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/72/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/72/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/72/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/72/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/72/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/72/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/72/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/72/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/72/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/72/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/72/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/72/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/72/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/72/index.html | 72.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/72/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/72/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/72/index.html | 93.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/72/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/73/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/73/index.html | $0.0017 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | $0.0071 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/73/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/73/index.html | 0.2 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/73/index.html | 0.6 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/73/index.html | 0.7 | fact census_flagged_share (research/launchmap.md:127) | ok |
| out/groups/73/index.html | 0.8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/73/index.html | 0.9 | fact core1_share_under_1usd (research/launchmap.md:17) | ok |
| out/groups/73/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/73/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/73/index.html | 1.1 | fact fee_pump_after_under_1usd_lo (research/reframe.md:125) | ok |
| out/groups/73/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/73/index.html | 1.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 1.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 1.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 1.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 1.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/73/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/73/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/73/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/73/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/73/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/73/index.html | 177 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/73/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/73/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/73/index.html | 2.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 2.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 2.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 2.7 | fact fee_other_after_sub_cent_share (research/reframe.md:127) | ok |
| out/groups/73/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/73/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/73/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/73/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/73/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/73/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 3.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/73/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/73/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/73/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/73/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/73/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/73/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/73/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/73/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/73/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/73/index.html | 5.5 | fact bots_top5_share (research/launchmap.md:91) | ok |
| out/groups/73/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/73/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/73/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/73/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/73/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/73/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/73/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/73/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/73/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/73/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/73/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/74/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/74/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/74/index.html | $0.33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | $0.57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | $0.67 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/74/index.html | $1.21 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | $1.89 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/74/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/74/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/74/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/74/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/74/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/74/index.html | 1.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/74/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | 114 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/74/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/74/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/74/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/74/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/74/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/74/index.html | 2.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/74/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/74/index.html | 206 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/74/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/74/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/74/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/74/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/74/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/74/index.html | 3,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/74/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/74/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/74/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/74/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | 42.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/74/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/74/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/74/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/74/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/74/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/74/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | 57.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/74/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/74/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/74/index.html | 7.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/74/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/74/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/74/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/74/index.html | 92.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/74/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/75/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/75/index.html | $1,490 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/75/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/75/index.html | $123.71 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/75/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/75/index.html | 0.6 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/75/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/75/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/75/index.html | 1.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/75/index.html | 18.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/75/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/75/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/75/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/75/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/75/index.html | 22,152 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/75/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/75/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/75/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/75/index.html | 33.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/75/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/75/index.html | 396 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/75/index.html | 5.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/75/index.html | 57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/75/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/75/index.html | 65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/75/index.html | 67 | fact regular_top_launches (research/launchmap.md:77) | ok |
| out/groups/75/index.html | 68 | fact census_recovered (research/launchmap.md:127) | ok |
| out/groups/75/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/75/index.html | 75 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/75/index.html | 82 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/75/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/76/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/76/index.html | $1,299 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/76/index.html | $24.62 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/76/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/76/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/76/index.html | 1.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/76/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/76/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/76/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/76/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/76/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/76/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/76/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/76/index.html | 278 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/76/index.html | 29.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | 3.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/76/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/76/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/76/index.html | 4.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/76/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/76/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/76/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/76/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/76/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/76/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/76/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/76/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | 8.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | 94.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/76/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/77/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/77/index.html | $1,495 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/77/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/77/index.html | $98.58 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/77/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/77/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/77/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/77/index.html | 12.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/77/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/77/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/77/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/77/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/77/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/77/index.html | 50.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/77/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/77/index.html | 77 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/77/index.html | 83 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/77/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/78/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/78/index.html | $0.41 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/78/index.html | $0.70 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/78/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/78/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/78/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/78/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/78/index.html | 15.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/78/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/78/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/78/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/78/index.html | 216 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/78/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/78/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/78/index.html | 46.9% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/78/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/78/index.html | 78 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/78/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/79/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/79/index.html | $1,925 | year | ok |
| out/groups/79/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/79/index.html | $326.55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/79/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/79/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/79/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/79/index.html | 110 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/79/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/79/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/79/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/79/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/79/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/79/index.html | 3.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/79/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/79/index.html | 79 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/79/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/8/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/8/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/8/index.html | $0.017 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/8/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/8/index.html | $13.65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | $173.60 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/8/index.html | $397.29 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/8/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/8/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/8/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/8/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | 14.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/8/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/8/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/8/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/8/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/8/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/8/index.html | 322 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | 53.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | 55.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | 577 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/8/index.html | 700 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | 757 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/8/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/8/index.html | 8.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/8/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/8/index.html | 99.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/80/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/80/index.html | $1,122 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/80/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/80/index.html | $4.68 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/80/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/80/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/80/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/80/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/80/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/80/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/80/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/80/index.html | 6.9% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/80/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/80/index.html | 72.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/80/index.html | 80 | rule constant (web/lib/rules.ts) | ok |
| out/groups/80/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/81/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/81/index.html | $0.000065 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/81/index.html | $0.0032 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/81/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/81/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/81/index.html | 0.2 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/81/index.html | 0.6 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/81/index.html | 0.8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/81/index.html | 0.9 | fact core1_share_under_1usd (research/launchmap.md:17) | ok |
| out/groups/81/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/81/index.html | 1.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/81/index.html | 1.1 | fact fee_pump_after_under_1usd_lo (research/reframe.md:125) | ok |
| out/groups/81/index.html | 1.3 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/81/index.html | 1.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/81/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/81/index.html | 115 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/81/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/81/index.html | 13.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/81/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/81/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/81/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/81/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/81/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/81/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/81/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/81/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/81/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/81/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/81/index.html | 3,167 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/81/index.html | 3.1 | fact fee_pump_after_under_1usd_share (research/reframe.md:125) | ok |
| out/groups/81/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/81/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/81/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/81/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/81/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/81/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/81/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/81/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/81/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/81/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/81/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/81/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/81/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/81/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/81/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/81/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/81/index.html | 95.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/81/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/82/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/82/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/82/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/82/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/82/index.html | $3.49 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/82/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/82/index.html | $35.40 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/82/index.html | $403.65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/82/index.html | $60.58 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/82/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/82/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/82/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/82/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/82/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/82/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/82/index.html | 115 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/82/index.html | 18.2% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/82/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/82/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/82/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/82/index.html | 22,152 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/82/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/82/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/82/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/82/index.html | 30.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/82/index.html | 5.5 | fact bots_top5_share (research/launchmap.md:91) | ok |
| out/groups/82/index.html | 57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/82/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/82/index.html | 65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/82/index.html | 67 | fact regular_top_launches (research/launchmap.md:77) | ok |
| out/groups/82/index.html | 68 | fact census_recovered (research/launchmap.md:127) | ok |
| out/groups/82/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/82/index.html | 75 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/82/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/82/index.html | 82 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/82/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/83/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/83/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/83/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/83/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/83/index.html | $180.36 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/83/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/83/index.html | $364,617,032 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/83/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/83/index.html | 0.0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/83/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/83/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/83/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/83/index.html | 110 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/83/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/83/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/83/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/83/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/83/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/83/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/83/index.html | 31.8% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/83/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/83/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/83/index.html | 83 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/83/index.html | 95.5% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/83/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/84/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/84/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/84/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/84/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/84/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/84/index.html | 0.7 | fact census_flagged_share (research/launchmap.md:127) | ok |
| out/groups/84/index.html | 0.8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/84/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/84/index.html | 1.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/84/index.html | 1.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/84/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/84/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/84/index.html | 118 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/84/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/84/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/84/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/84/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/84/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/84/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/84/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/84/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/84/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/84/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/84/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/84/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/84/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/84/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/84/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/84/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/84/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/84/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/84/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/84/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/84/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/84/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/84/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/84/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/84/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/84/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/84/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/84/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/84/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/84/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/84/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/85/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/85/index.html | $1,317 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/85/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/85/index.html | $27.39 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/85/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/85/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/85/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/85/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/85/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/85/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/85/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/85/index.html | 5.9% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/85/index.html | 57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/85/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/85/index.html | 82.4% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/85/index.html | 85 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/85/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/86/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/86/index.html | $1,606 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/86/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/86/index.html | $7.23 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/86/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/86/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/86/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/86/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/86/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/86/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/86/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/86/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/86/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/86/index.html | 54 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/86/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/86/index.html | 86 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/86/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/87/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/87/index.html | $0.000011 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/87/index.html | $0.0029 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/87/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/87/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/87/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/87/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/87/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/87/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/87/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/87/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/87/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/87/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/87/index.html | 54 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/87/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/87/index.html | 87 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/87/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/88/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/88/index.html | $0.35 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/88/index.html | $0.67 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/88/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/88/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/88/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/88/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/88/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/88/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/88/index.html | 197 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/88/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/88/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/88/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/88/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/88/index.html | 26.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/88/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/88/index.html | 88 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/88/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/89/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/89/index.html | $1,778 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/89/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/89/index.html | $233.15 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/89/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/89/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/89/index.html | 106 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/89/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/89/index.html | 14.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/89/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/89/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/89/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/89/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/89/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/89/index.html | 7.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/89/index.html | 89 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/89/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/9/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/9/index.html | $0.0031 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | $0.0073 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | $0.01 | rule constant (web/lib/rules.ts) | ok |
| out/groups/9/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | $0.049 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | $1 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/9/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/9/index.html | $30.60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/9/index.html | $75.41 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/9/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/9/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/9/index.html | 1,871 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 10.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 10.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/9/index.html | 11.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 13.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 13.4 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 14.7 | fact fee_other_before_under_1usd_share (research/reframe.md:126) | ok |
| out/groups/9/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/9/index.html | 15.2 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 15.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 15.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 158.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/9/index.html | 16.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 16.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/9/index.html | 17.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 18.0 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 18.7 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 19.9 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/9/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/9/index.html | 2.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/9/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/9/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/9/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/9/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/9/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/groups/9/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/9/index.html | 26.6 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 27.1 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/9/index.html | 3.3 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/9/index.html | 30.5 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/9/index.html | 31.8 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/9/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/9/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/9/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/9/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/9/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/9/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/9/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/9/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/9/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 47 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/9/index.html | 47.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/9/index.html | 5,421 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/9/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/9/index.html | 521 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 56.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 6.0% | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/9/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/9/index.html | 602 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 61 | fact hubs (research/maprefine.md:38) | ok |
| out/groups/9/index.html | 63 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/9/index.html | 77 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/9/index.html | 8.7% | fact core1_share_recurring (research/launchmap.md:17) | ok |
| out/groups/9/index.html | 836 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/9/index.html | 85 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/9/index.html | 891 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/9/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/9/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/9/index.html | 99.6% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/90/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/90/index.html | $0.32 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/90/index.html | $0.64 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/90/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/90/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/90/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/90/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/90/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/90/index.html | 138 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/90/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/90/index.html | 14.3% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/90/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/90/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/90/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/90/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/90/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/90/index.html | 90 | fact links (research/maprefine.md:752) | ok |
| out/groups/90/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/91/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/91/index.html | $0.028 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/91/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/91/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/91/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/91/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/91/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/91/index.html | 165 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/91/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/91/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/91/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/91/index.html | 23.1% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/91/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/91/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/91/index.html | 91 | fact fee_pump_after_read (research/reframe.md:125) | ok |
| out/groups/91/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/92/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/92/index.html | $1,707 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/92/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/92/index.html | $223.90 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/92/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/92/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/92/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/92/index.html | 12 | fact borrowed_core (research/mapfix.md:78) | ok |
| out/groups/92/index.html | 16.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/92/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/92/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/92/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/92/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/92/index.html | 41.7% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/92/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/92/index.html | 67 | fact regular_top_launches (research/launchmap.md:77) | ok |
| out/groups/92/index.html | 92 | fact core12_sellable_under_100 (research/launchmap.md:118) | ok |
| out/groups/92/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/93/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/93/index.html | $0.0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/93/index.html | $0.00000020 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/93/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/93/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/93/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/93/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/93/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/93/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/93/index.html | 153 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/93/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/93/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/93/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/93/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/93/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/93/index.html | 93 | fact funding_g17_top3 (research/funding2.md:95) | ok |
| out/groups/93/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/94/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/94/index.html | $1,818 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/94/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/94/index.html | $270.29 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/94/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/94/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/94/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/94/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/94/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/94/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/94/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/94/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/94/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/94/index.html | 82 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/94/index.html | 9.1% | fact bots_sold_share (research/launchmap.md:99) | ok |
| out/groups/94/index.html | 94 | fact funding_g22_creator_any (research/funding2.md:168) | ok |
| out/groups/94/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/95/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/95/index.html | $0.0020 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/95/index.html | $0.0071 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/95/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/95/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/95/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/95/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/95/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/95/index.html | 147 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/95/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/95/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/95/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/95/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/95/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/95/index.html | 9.1% | fact bots_sold_share (research/launchmap.md:99) | ok |
| out/groups/95/index.html | 95 | rule constant (web/lib/rules.ts) | ok |
| out/groups/95/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/96/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/96/index.html | $0.0024 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/96/index.html | $0.0031 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/96/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/96/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/96/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/96/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/96/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/96/index.html | 146 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/96/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/96/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/96/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/96/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/96/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/96/index.html | 9.1% | fact bots_sold_share (research/launchmap.md:99) | ok |
| out/groups/96/index.html | 96 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/96/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/97/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/97/index.html | $1,845 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/97/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/97/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/97/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/97/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/97/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/97/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/97/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/97/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/97/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/97/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/97/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/97/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/97/index.html | 97 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/97/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/98/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/98/index.html | $1,611 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/98/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/98/index.html | $3.24 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/98/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/98/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/groups/98/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/98/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/98/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/98/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/98/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/98/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/98/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/98/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/98/index.html | 60.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/98/index.html | 98 | fact funding_g22_creator_first (research/funding2.md:168) | ok |
| out/groups/98/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/99/index.html | $0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/groups/99/index.html | $0.0034 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/99/index.html | $0.0071 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/99/index.html | $100 | rule constant (web/lib/rules.ts) | ok |
| out/groups/99/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/99/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/99/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/99/index.html | 10.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/99/index.html | 100.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/99/index.html | 132 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/99/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/99/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/groups/99/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/groups/99/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/99/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/99/index.html | 70.0% | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/99/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/index.html | 1,095 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 1,505 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 1,646 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 1,689 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/index.html | 100 | fact holdout_read_A (research/launchmap.md:137) | ok |
| out/groups/index.html | 101 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 102 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 103 | fact holdout_A_pool_buyers (research/launchmap.md:139) | ok |
| out/groups/index.html | 104 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 105 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 106 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 107 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 108 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 109 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 11 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/index.html | 110 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 111 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 112 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 113 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 114 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/groups/index.html | 115 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 116 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 117 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 118 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 119 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 12 | fact borrowed_core (research/mapfix.md:78) | ok |
| out/groups/index.html | 120 | fact core1_tokens_read (research/launchmap.md:17) | ok |
| out/groups/index.html | 121 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 122 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 123 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 124 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/index.html | 125 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 126 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 127 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 128 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 129 | fact rpc_calls (research/launchmap.md:5) | ok |
| out/groups/index.html | 13 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/index.html | 130 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 131 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 132 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 133 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 134 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 135 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 136 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/index.html | 137 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 138 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 14 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/groups/index.html | 140 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 142 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 143 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 144 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 145 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 147 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 15 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/groups/index.html | 152 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 156 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/index.html | 169 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/index.html | 176 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 18 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/index.html | 184 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 186 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/index.html | 190 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/groups/index.html | 204 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 21 | fact hero_wallet_second (research/launchmap.md:79) | ok |
| out/groups/index.html | 21,770 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 215 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 218 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/index.html | 222 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 225 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 226 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 227 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 23 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/groups/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/groups/index.html | 242 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/groups/index.html | 257 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 26 | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/groups/index.html | 262 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 27 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/groups/index.html | 29 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/index.html | 291 | fact fee_pump_after_read (research/reframe.md:125) | ok |
| out/groups/index.html | 297 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/groups/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/groups/index.html | 33 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 34 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/index.html | 35 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/index.html | 356 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 36 | fact cores (research/mapproof.md:1082) | ok |
| out/groups/index.html | 363 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 37 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/groups/index.html | 371 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 375 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 38 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/groups/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/groups/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/groups/index.html | 409 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 41 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/index.html | 417 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/groups/index.html | 42 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 43 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/groups/index.html | 45 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/groups/index.html | 46 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 47 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/index.html | 476 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 48 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/index.html | 487 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 489 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/groups/index.html | 493 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 495 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/groups/index.html | 505 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 51 | fact related_pairs (research/mapproof.md:476) | ok |
| out/groups/index.html | 52 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 521 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 53 | fact bots_age_p75 (research/launchmap.md:96) | ok |
| out/groups/index.html | 54 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 55 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 56 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 57 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 58 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/index.html | 59 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 6 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/groups/index.html | 61 | fact hubs (research/maprefine.md:38) | ok |
| out/groups/index.html | 62 | fact oot_matched (research/mapproof.md:776) | ok |
| out/groups/index.html | 63 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/index.html | 65 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 66 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/groups/index.html | 67 | fact regular_top_launches (research/launchmap.md:77) | ok |
| out/groups/index.html | 68 | fact census_recovered (research/launchmap.md:127) | ok |
| out/groups/index.html | 69 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/groups/index.html | 70 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 700 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 71 | fact pool_wallets_total (research/launchmap.md:81) | ok |
| out/groups/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/groups/index.html | 723 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 73 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/index.html | 74 | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/groups/index.html | 75 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/index.html | 76 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 77 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/groups/index.html | 78 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 79 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/index.html | 80 | rule constant (web/lib/rules.ts) | ok |
| out/groups/index.html | 81 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 82 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/groups/index.html | 83 | fact related_pairs_raw (research/mapproof.md:474) | ok |
| out/groups/index.html | 84 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/index.html | 85 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/groups/index.html | 86 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/groups/index.html | 87 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/groups/index.html | 88 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/groups/index.html | 89 | value in core_profiles.json, cores.json, launch.json, funding.json (the page is generated from it at build time) | ok |
| out/groups/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/groups/index.html | 90 | fact links (research/maprefine.md:752) | ok |
| out/groups/index.html | 91 | fact fee_pump_after_read (research/reframe.md:125) | ok |
| out/groups/index.html | 92 | fact core12_sellable_under_100 (research/launchmap.md:118) | ok |
| out/groups/index.html | 93 | fact funding_g17_top3 (research/funding2.md:95) | ok |
| out/groups/index.html | 94 | fact funding_g22_creator_any (research/funding2.md:168) | ok |
| out/groups/index.html | 95 | rule constant (web/lib/rules.ts) | ok |
| out/groups/index.html | 96 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/groups/index.html | 97 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/groups/index.html | 98 | fact funding_g22_creator_first (research/funding2.md:168) | ok |
| out/groups/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/methods/index.html | $0.0047 | fact regular_top_median_buy (research/launchmap.md:77) | ok |
| out/methods/index.html | $0.03 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/methods/index.html | $10.40 | fact core12_sellable (research/launchmap.md:118) | ok |
| out/methods/index.html | $114,299,012 | fact core12_reported_reserve (research/launchmap.md:118) | ok |
| out/methods/index.html | +1.39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/methods/index.html | -$31,851 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/methods/index.html | -$82,690 | fact oot_band_lifetime (research/mapproof.md:1035) | ok |
| out/methods/index.html | 0 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/methods/index.html | 0.0 | fact nov25_median_usd (research/mapfix.md:45) | ok |
| out/methods/index.html | 0.0% | fact holdout_B_5plus (research/launchmap.md:140) | ok |
| out/methods/index.html | 0.00062 | fact bots_median_sol (research/launchmap.md:92) | ok |
| out/methods/index.html | 0.001 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 0.01 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 0.3% | fact fee_pump_before_sub_cent_share (research/reframe.md:124) | ok |
| out/methods/index.html | 0.350 | fact bots_core1_median_sol (research/launchmap.md:92) | ok |
| out/methods/index.html | 0.7% | fact census_flagged_share (research/launchmap.md:127) | ok |
| out/methods/index.html | 0.8734 | fact ari_500_1000 (research/maprefine.md:764) | ok |
| out/methods/index.html | 0.8848 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/methods/index.html | 1 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/methods/index.html | 1,000 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 1,343 | fact launch_skipped (research/launchmap.md:9) | ok |
| out/methods/index.html | 1.1% | fact fee_pump_after_under_1usd_lo (research/reframe.md:125) | ok |
| out/methods/index.html | 1.2% | fact bots_age_under_1d (research/launchmap.md:97) | ok |
| out/methods/index.html | 10 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/methods/index.html | 10,000 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 10,450 | fact pool_wallets_distinct (research/launchmap.md:81) | ok |
| out/methods/index.html | 10,718 | fact pool_wallets_total (research/launchmap.md:81) | ok |
| out/methods/index.html | 100 | fact holdout_read_A (research/launchmap.md:137) | ok |
| out/methods/index.html | 103.0 | fact holdout_A_pool_buyers (research/launchmap.md:139) | ok |
| out/methods/index.html | 12 | fact borrowed_core (research/mapfix.md:78) | ok |
| out/methods/index.html | 12.7% | fact fee_other_after_sub_cent_share (research/reframe.md:127) | ok |
| out/methods/index.html | 124.0 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/methods/index.html | 13.9% | fact fee_other_after_under_1usd_lo (research/reframe.md:127) | ok |
| out/methods/index.html | 136 | fact cores (research/mapproof.md:1082) | ok |
| out/methods/index.html | 14,610 | fact age_80_90_tokens (research/review-2026-12-05-fix-round.md:10) | ok |
| out/methods/index.html | 14.2% | fact fee_other_before_sub_cent_hi (research/reframe.md:126) | ok |
| out/methods/index.html | 14.7% | fact fee_other_before_under_1usd_share (research/reframe.md:126) | ok |
| out/methods/index.html | 150 | fact fee_other_before_sampled (research/reframe.md:126) | ok |
| out/methods/index.html | 16 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/methods/index.html | 16, | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 17 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/methods/index.html | 17, | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 17.9% | fact fee_other_after_sub_cent_hi (research/reframe.md:127) | ok |
| out/methods/index.html | 19 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/methods/index.html | 19,196 | fact vol24_stale (research/mapfix.md:53) | ok |
| out/methods/index.html | 194 | fact funding_g22_creator_any (research/funding2.md:168) | ok |
| out/methods/index.html | 2 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/methods/index.html | 2,000 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 2,682 | fact census_recovered (research/launchmap.md:127) | ok |
| out/methods/index.html | 2.8% | fact fee_pump_before_under_1usd_share (research/reframe.md:124) | ok |
| out/methods/index.html | 20 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/methods/index.html | 20.0% | fact fee_other_after_under_1usd_share (research/reframe.md:127) | ok |
| out/methods/index.html | 20.2 | fact related_pairs_chance (research/mapproof.md:476) | ok |
| out/methods/index.html | 20.7% | fact fee_other_before_under_1usd_hi (research/reframe.md:126) | ok |
| out/methods/index.html | 200 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 22 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/methods/index.html | 22, | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/methods/index.html | 22,166 | fact tokens_30d (research/mapproof.md:1079) | ok |
| out/methods/index.html | 22,499 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/methods/index.html | 23.2 | fact bots_age_p25 (research/launchmap.md:96) | ok |
| out/methods/index.html | 24 | fact holdout_A_buyers (research/launchmap.md:138) | ok |
| out/methods/index.html | 25 | fact links (research/maprefine.md:752) | ok |
| out/methods/index.html | 25% | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 250 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 251 | fact related_pairs (research/mapproof.md:476) | ok |
| out/methods/index.html | 26.0% | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/methods/index.html | 27,586 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/methods/index.html | 28 | fact funding_g17_funders (research/funding2.md:95) | ok |
| out/methods/index.html | 28.0% | fact funding_spread_top3_hi (research/funding2.md:113) | ok |
| out/methods/index.html | 290 | fact fee_pump_before_read (research/reframe.md:124) | ok |
| out/methods/index.html | 291 | fact fee_pump_after_read (research/reframe.md:125) | ok |
| out/methods/index.html | 3 | fact cores (research/mapproof.md:1082) | ok |
| out/methods/index.html | 3,901,325 | fact links (research/maprefine.md:752) | ok |
| out/methods/index.html | 3.1% | fact fee_pump_after_under_1usd_share (research/reframe.md:125) | ok |
| out/methods/index.html | 3.5% | fact bots_core1_under_0001_sol (research/launchmap.md:93) | ok |
| out/methods/index.html | 3.6% | fact bots_core1_top5_share (research/launchmap.md:91) | ok |
| out/methods/index.html | 30 | fact launch_not_confirmed (research/launchmap.md:11) | ok |
| out/methods/index.html | 300 | fact fee_pump_before_sampled (research/reframe.md:124) | ok |
| out/methods/index.html | 31 | fact oot_band_vol24 (research/mapproof.md:1025) | ok |
| out/methods/index.html | 32 | fact links (research/maprefine.md:752) | ok |
| out/methods/index.html | 34.1 | fact bots_core1_age_median (research/launchmap.md:95) | ok |
| out/methods/index.html | 35,022 | fact families_tokens (research/launchmap.md:65) | ok |
| out/methods/index.html | 361 | fact hubs (research/maprefine.md:38) | ok |
| out/methods/index.html | 37.9 | fact bots_age_median (research/launchmap.md:95) | ok |
| out/methods/index.html | 39 | fact oot_band_days (research/mapproof.md:1005) | ok |
| out/methods/index.html | 390 | fact nov25_chain_trades (research/mapproof.md:240) | ok |
| out/methods/index.html | 4 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/methods/index.html | 4.9% | fact fee_pump_before_under_1usd_hi (research/reframe.md:124) | ok |
| out/methods/index.html | 40 | fact cores_zero_30d (research/mapproof.md:1082) | ok |
| out/methods/index.html | 400 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 417 | fact borrowed_core_count (research/mapfix.md:78) | ok |
| out/methods/index.html | 44 | fact census_probe_recovered (research/launchmap.md:125) | ok |
| out/methods/index.html | 49 | fact nov25_tokens (research/mapfix.md:43) | ok |
| out/methods/index.html | 49.1% | fact bots_sold_share (research/launchmap.md:99) | ok |
| out/methods/index.html | 5 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/methods/index.html | 5.2% | fact fee_other_before_sub_cent_lo (research/reframe.md:126) | ok |
| out/methods/index.html | 5.4% | fact fee_pump_after_under_1usd_hi (research/reframe.md:125) | ok |
| out/methods/index.html | 5.5% | fact bots_top5_share (research/launchmap.md:91) | ok |
| out/methods/index.html | 50 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/methods/index.html | 50% | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 50,000 | fact dataset_tokens (research/mapproof.md:1075) | ok |
| out/methods/index.html | 500 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 53.6 | fact bots_age_p75 (research/launchmap.md:96) | ok |
| out/methods/index.html | 58.4% | fact bots_under_0001_sol (research/launchmap.md:93) | ok |
| out/methods/index.html | 6.0% | fact fee_other_after_under_1usd_hi (research/reframe.md:127) | ok |
| out/methods/index.html | 60 | fact core1_median_buy (research/launchmap.md:17) | ok |
| out/methods/index.html | 61 | fact hubs (research/maprefine.md:38) | ok |
| out/methods/index.html | 64 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/methods/index.html | 64.8% | fact hero_regular_share (research/launchmap.md:79) | ok |
| out/methods/index.html | 67 | fact regular_top_launches (research/launchmap.md:77) | ok |
| out/methods/index.html | 7 | fact linked_tokens (research/mapproof.md:1080) | ok |
| out/methods/index.html | 7,171 | fact hero_buys (research/launchmap.md:79) | ok |
| out/methods/index.html | 7,386 | fact pool_wallets_seen_at_launch (research/launchmap.md:81) | ok |
| out/methods/index.html | 7.0 | fact holdout_B_buyers (research/launchmap.md:138) | ok |
| out/methods/index.html | 7.4% | fact fee_other_after_sub_cent_lo (research/reframe.md:127) | ok |
| out/methods/index.html | 72 | fact funding_g22_creator_token_buyers (research/funding2.md:174) | ok |
| out/methods/index.html | 73,129 | fact rpc_calls (research/launchmap.md:5) | ok |
| out/methods/index.html | 74.8% | fact funding_g22_top3 (research/funding2.md:96) | ok |
| out/methods/index.html | 775 | fact launch_tokens_read (research/launchmap.md:9) | ok |
| out/methods/index.html | 8 | fact ari_500_250 (research/maprefine.md:763) | ok |
| out/methods/index.html | 80 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 84% | fact oot_matched_share_round (research/mapproof.md:776) | ok |
| out/methods/index.html | 84.7% | fact holdout_A_pool_share (research/launchmap.md:141) | ok |
| out/methods/index.html | 86 | fact vol24_positive (research/mapfix.md:52) | ok |
| out/methods/index.html | 88.0% | fact census_probe_share (research/launchmap.md:125) | ok |
| out/methods/index.html | 9 | fact links (research/maprefine.md:752) | ok |
| out/methods/index.html | 9.2% | fact fee_other_before_under_1usd_lo (research/reframe.md:126) | ok |
| out/methods/index.html | 9.3% | fact fee_other_before_sub_cent_share (research/reframe.md:126) | ok |
| out/methods/index.html | 90 | fact links (research/maprefine.md:752) | ok |
| out/methods/index.html | 90.8% | fact funding_g16_top3 (research/funding2.md:94) | ok |
| out/methods/index.html | 92.9% | fact core12_sellable_under_100 (research/launchmap.md:118) | ok |
| out/methods/index.html | 93.5% | fact funding_g17_top3 (research/funding2.md:95) | ok |
| out/methods/index.html | 95 | rule constant (web/lib/rules.ts) | ok |
| out/methods/index.html | 97 | fact borrowed_tokens (research/mapfix.md:73) | ok |
| out/methods/index.html | 97.0% | fact holdout_A_5plus (research/launchmap.md:140) | ok |
| out/methods/index.html | 97.8% | fact bots_core1_sold_share (research/launchmap.md:99) | ok |
| out/methods/index.html | 98 | fact funding_g22_creator_first (research/funding2.md:168) | ok |
| out/methods/index.html | 99 | fact nov25_tokens (research/mapfix.md:43) | ok |

## 5. Rendered pages (headless Chrome, web/out served on a free local port)

Chrome: `C:/Program Files/Google/Chrome/Application/chrome.exe`. Pages are opened one at a time, each in a fresh headless Chrome, with every request outside the local server blocked. Visible text only: names, symbols, coin labels and addresses are left out (elements marked data-name, code); chart text is read apart as axis marks.

### 5a. Numbers in the rendered text

Each number must be a fact text (web/lib/facts.json), a rule constant (web/lib/rules.ts), a date, a value in a data file the page loaded (cores.json, launch.json, lookup_examples.json, core1_launches.json, token_static / wallet_static shards, ...) in one of the site's formats, or derived from those files the way the page derives it (map legend and view counts from points.bin, the card's sub-cent and sellable shares, regulars of other cores, buyer-list filter counts, the pool-free summary's places among core 1's launches, the wallet page's launch counts; recomputed here).

| page | numbers | fact | rule constant | date | data file | derived | FAIL | browser errors |
|---|---|---|---|---|---|---|---|---|
| landing | 3 | 0 | 1 | 0 | 2 | 0 | 0 | none |
| lookup-example-1 | 90 | 15 | 18 | 10 | 50 | 5 | 0 | none |
| lookup-example-2 | 26 | 8 | 8 | 9 | 9 | 0 | 0 | none |
| lookup-example-3 | 72 | 11 | 13 | 8 | 43 | 5 | 0 | none |
| token-shell | 94 | 15 | 18 | 9 | 57 | 3 | 0 | none |
| core1 | 44 | 9 | 14 | 3 | 21 | 0 | 0 | none |
| core3 | 40 | 8 | 13 | 4 | 18 | 0 | 0 | none |
| groups | 182 | 29 | 16 | 0 | 137 | 0 | 0 | none |
| map | 25 | 6 | 7 | 2 | 9 | 3 | 0 | none |
| methods | 202 | 109 | 36 | 25 | 48 | 8 | 0 | none |
| wallet | 48 | 11 | 11 | 4 | 23 | 0 | 0 | none |

### 5b. Launch figures against research/launchmap.md

Every element marked data-fig (core 1's and the confirmed cores' launch figures on the panels, the start-here list, the token cards and the wallet page) against that core's row; the core panels must show each figure listed for them.

| page | figure | core | shown | research/launchmap.md | result |
|---|---|---|---|---|---|
| lookup-example-1 | pool_launches_seen | 3 | 30 | line 18: 30 | ok |
| lookup-example-1 | share_buys_under_1usd | 1 | 10.9% | line 17: 10.9% | ok |
| lookup-example-1 | share_sub_cent_buys | 1 | 2.0% | line 17: 2.0% | ok |
| lookup-example-1 | pool_wallets | 3 | 2,043 | line 18: 2,043 | ok |
| lookup-example-1 | tokens_read | 1 | 120 | line 17: 120 | ok |
| lookup-example-1 | median_buy_usd | 1 | $30.60 | line 17: $30.60 | ok |
| lookup-example-1 | median_first_minute_buyers | 1 | 8.0 | line 17: 8.0 | ok |
| lookup-example-2 | median_first_minute_buyers | 1 | 8.0 | line 17: 8.0 | ok |
| lookup-example-2 | share_buys_under_1usd | 1 | 10.9% | line 17: 10.9% | ok |
| lookup-example-2 | pool_wallets | 3 | 2,043 | line 18: 2,043 | ok |
| lookup-example-2 | pool_launches_seen | 3 | 30 | line 18: 30 | ok |
| lookup-example-2 | tokens_read | 1 | 120 | line 17: 120 | ok |
| lookup-example-3 | share_buys_under_1usd | 1 | 10.9% | line 17: 10.9% | ok |
| lookup-example-3 | share_sub_cent_buys | 1 | 2.0% | line 17: 2.0% | ok |
| lookup-example-3 | tokens_read | 1 | 120 | line 17: 120 | ok |
| lookup-example-3 | median_buy_usd | 1 | $30.60 | line 17: $30.60 | ok |
| lookup-example-3 | median_first_minute_buyers | 1 | 8.0 | line 17: 8.0 | ok |
| token-shell | pool_launches_seen | 16 | 30 | line 31: 30 | ok |
| token-shell | share_buys_under_1usd | 1 | 10.9% | line 17: 10.9% | ok |
| token-shell | share_sub_cent_buys | 1 | 2.0% | line 17: 2.0% | ok |
| token-shell | pool_wallets | 16 | 1,955 | line 31: 1,955 | ok |
| token-shell | tokens_read | 1 | 120 | line 17: 120 | ok |
| token-shell | median_buy_usd | 1 | $30.60 | line 17: $30.60 | ok |
| token-shell | median_first_minute_buyers | 1 | 8.0 | line 17: 8.0 | ok |
| token-shell | pool_wallets | 9 | 836 | line 24: 836 | ok |
| token-shell | pool_launches_seen | 9 | 30 | line 24: 30 | ok |
| core1 | tokens | 1 | 21,770 | line 17: 21,770 | ok |
| core1 | share_buyers_recurring | 1 | 8.7% | line 17: 8.7% | ok |
| core1 | median_buy_usd | 1 | $30.60 | line 17: $30.60 | ok |
| core1 | launch_badge | 1 | Not confirmed | line 17: not confirmed | ok |
| core1 | buyers_recurring | 1 | 156 | line 17: 156 | ok |
| core1 | first_minute_buyers | 1 | 1,789 | line 17: 1,789 | ok |
| core1 | median_first_minute_buyers | 1 | 8.0 | line 17: 8.0 | ok |
| core1 | share_buys_under_1usd | 1 | 10.9% | line 17: 10.9% | ok |
| core1 | share_sub_cent_buys | 1 | 2.0% | line 17: 2.0% | ok |
| core1 | tokens_read | 1 | 120 | line 17: 120 | ok |
| core1 | skipped_over_2000 | 1 | 293 | line 17: 293 | ok |
| core1 | linking_wallets | 1 | 131,082 | line 17: 131,082 | ok |
| core1 | median_reported_reserve | 1 | $1,734 | line 119: $1,734 | ok |
| core1 | median_sellable | 1 | $0.69 | line 119: $0.69 | ok |
| core1 | share_sellable_under_100 | 1 | 70.3% | line 119: 70.3% | ok |
| core3 | launch_badge | 3 | Pattern confirmed | line 18: confirmed | ok |
| core3 | tokens | 3 | 1,689 | line 18: 1,689 | ok |
| core3 | pool_wallets | 3 | 2,043 | line 18: 2,043 | ok |
| core3 | median_buy_usd | 3 | $0.055 | line 18: $0.055 | ok |
| core3 | share_buyers_recurring | 3 | 74.2% | line 18: 74.2% | ok |
| core3 | buyers_recurring | 3 | 1,077 | line 18: 1,077 | ok |
| core3 | first_minute_buyers | 3 | 1,452 | line 18: 1,452 | ok |
| core3 | share_buyers_recurring | 1 | 8.7% | line 17: 8.7% | ok |
| core3 | median_buy_usd | 1 | $30.60 | line 17: $30.60 | ok |
| core3 | median_first_minute_buyers | 3 | 118.5 | line 18: 118.5 | ok |
| core3 | share_buys_under_1usd | 3 | 94.7% | line 18: 94.7% | ok |
| core3 | share_sub_cent_buys | 3 | 5.6% | line 18: 5.6% | ok |
| core3 | tokens_read | 3 | 30 | line 18: 30 | ok |
| core3 | skipped_over_2000 | 3 | 0 | line 18: 0 | ok |
| core3 | pool_wallets_seen_at_launch | 3 | 1,327 | line 18: 1,327 | ok |
| core3 | pool_launches_seen | 3 | 30 | line 18: 30 | ok |
| core3 | median_reported_reserve | 3 | $0.0000015 | line 109: $0.0000015 | ok |
| core3 | median_sellable | 3 | $0.26 | line 109: $0.26 | ok |
| core3 | share_sellable_under_100 | 3 | 99.9% | line 109: 99.9% | ok |
| methods | pool_wallets | 3 | 2,043 | line 18: 2,043 | ok |
| methods | pool_wallets_seen_at_launch | 3 | 1,327 | line 18: 1,327 | ok |
| methods | median_buy_usd | 3 | $0.055 | line 18: $0.055 | ok |
| methods | tokens | 1 | 21,770 | line 17: 21,770 | ok |
| methods | median_buy_usd | 1 | $30.60 | line 17: $30.60 | ok |
| wallet | pool_wallets | 3 | 2,043 | line 18: 2,043 | ok |
| wallet | pool_wallets | 5 | 1,956 | line 20: 1,956 | ok |
| wallet | pool_wallets | 9 | 836 | line 24: 836 | ok |
| wallet | pool_wallets | 16 | 1,955 | line 31: 1,955 | ok |
| wallet | pool_wallets | 17 | 1,772 | line 32: 1,772 | ok |
| wallet | pool_wallets | 22 | 827 | line 37: 827 | ok |

## 6. Share-image URLs in the built pages (web/out)

Hosts: https://cutouts-henna.vercel.app.

| page | image | result |
|---|---|---|
| out/404/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/404/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/404.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/404.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/_not-found/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/_not-found/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/1/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/1/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/10/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/10/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/100/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/100/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/101/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/101/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/102/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/102/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/103/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/103/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/104/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/104/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/105/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/105/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/106/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/106/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/107/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/107/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/108/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/108/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/109/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/109/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/11/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/11/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/110/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/110/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/111/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/111/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/112/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/112/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/113/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/113/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/114/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/114/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/115/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/115/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/116/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/116/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/117/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/117/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/118/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/118/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/119/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/119/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/12/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/12/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/120/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/120/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/121/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/121/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/122/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/122/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/123/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/123/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/124/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/124/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/125/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/125/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/126/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/126/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/127/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/127/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/128/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/128/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/129/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/129/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/13/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/13/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/130/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/130/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/131/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/131/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/132/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/132/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/133/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/133/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/134/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/134/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/135/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/135/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/136/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/136/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/137/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/137/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/14/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/14/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/15/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/15/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/16/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/16/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/17/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/17/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/18/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/18/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/19/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/19/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/20/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/20/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/21/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/21/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/22/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/22/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/23/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/23/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/24/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/24/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/25/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/25/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/26/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/26/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/27/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/27/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/28/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/28/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/29/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/29/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/3/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/3/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/30/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/30/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/31/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/31/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/32/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/32/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/33/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/33/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/34/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/34/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/35/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/35/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/36/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/36/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/37/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/37/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/38/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/38/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/39/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/39/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/4/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/4/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/40/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/40/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/41/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/41/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/42/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/42/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/43/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/43/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/44/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/44/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/45/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/45/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/46/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/46/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/47/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/47/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/48/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/48/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/49/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/49/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/5/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/5/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/50/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/50/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/51/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/51/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/52/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/52/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/53/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/53/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/54/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/54/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/55/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/55/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/56/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/56/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/57/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/57/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/58/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/58/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/59/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/59/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/6/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/6/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/60/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/60/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/61/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/61/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/62/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/62/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/63/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/63/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/64/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/64/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/65/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/65/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/66/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/66/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/67/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/67/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/68/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/68/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/69/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/69/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/7/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/7/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/70/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/70/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/71/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/71/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/72/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/72/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/73/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/73/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/74/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/74/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/75/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/75/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/76/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/76/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/77/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/77/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/78/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/78/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/79/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/79/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/8/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/8/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/80/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/80/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/81/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/81/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/82/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/82/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/83/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/83/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/84/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/84/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/85/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/85/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/86/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/86/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/87/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/87/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/88/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/88/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/89/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/89/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/9/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/9/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/90/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/90/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/91/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/91/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/92/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/92/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/93/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/93/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/94/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/94/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/95/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/95/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/96/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/96/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/97/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/97/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/98/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/98/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/99/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/99/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/core/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/data/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/data/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/1/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/1/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/10/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/10/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/100/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/100/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/101/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/101/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/102/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/102/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/103/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/103/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/104/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/104/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/105/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/105/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/106/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/106/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/107/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/107/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/108/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/108/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/109/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/109/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/11/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/11/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/110/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/110/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/111/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/111/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/112/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/112/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/113/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/113/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/114/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/114/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/115/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/115/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/116/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/116/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/117/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/117/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/118/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/118/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/119/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/119/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/12/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/12/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/120/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/120/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/121/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/121/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/122/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/122/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/123/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/123/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/124/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/124/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/125/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/125/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/126/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/126/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/127/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/127/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/128/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/128/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/129/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/129/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/13/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/13/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/130/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/130/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/131/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/131/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/132/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/132/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/133/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/133/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/134/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/134/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/135/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/135/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/136/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/136/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/137/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/137/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/14/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/14/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/15/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/15/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/16/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/16/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/17/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/17/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/18/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/18/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/19/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/19/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/20/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/20/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/21/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/21/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/22/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/22/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/23/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/23/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/24/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/24/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/25/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/25/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/26/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/26/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/27/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/27/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/28/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/28/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/29/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/29/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/3/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/3/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/30/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/30/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/31/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/31/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/32/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/32/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/33/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/33/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/34/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/34/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/35/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/35/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/36/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/36/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/37/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/37/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/38/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/38/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/39/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/39/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/4/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/4/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/40/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/40/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/41/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/41/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/42/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/42/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/43/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/43/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/44/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/44/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/45/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/45/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/46/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/46/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/47/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/47/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/48/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/48/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/49/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/49/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/5/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/5/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/50/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/50/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/51/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/51/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/52/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/52/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/53/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/53/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/54/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/54/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/55/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/55/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/56/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/56/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/57/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/57/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/58/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/58/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/59/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/59/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/6/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/6/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/60/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/60/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/61/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/61/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/62/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/62/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/63/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/63/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/64/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/64/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/65/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/65/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/66/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/66/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/67/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/67/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/68/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/68/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/69/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/69/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/7/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/7/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/70/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/70/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/71/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/71/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/72/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/72/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/73/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/73/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/74/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/74/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/75/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/75/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/76/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/76/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/77/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/77/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/78/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/78/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/79/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/79/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/8/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/8/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/80/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/80/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/81/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/81/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/82/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/82/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/83/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/83/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/84/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/84/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/85/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/85/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/86/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/86/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/87/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/87/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/88/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/88/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/89/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/89/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/9/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/9/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/90/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/90/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/91/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/91/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/92/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/92/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/93/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/93/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/94/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/94/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/95/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/95/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/96/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/96/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/97/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/97/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/98/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/98/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/99/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/99/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/groups/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/lookup/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/lookup/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/map/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/map/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/methods/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/methods/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/share/22xagf1TAoyHSiQ32qGK6NC7LeYhtMYZPLTfMAcAgRUX/index.html | og:image: https://cutouts-henna.vercel.app/og/22xagf1TAoyHSiQ32qGK6NC7LeYhtMYZPLTfMAcAgRUX.png | ok |
| out/share/22xagf1TAoyHSiQ32qGK6NC7LeYhtMYZPLTfMAcAgRUX/index.html | twitter:image: https://cutouts-henna.vercel.app/og/22xagf1TAoyHSiQ32qGK6NC7LeYhtMYZPLTfMAcAgRUX.png | ok |
| out/share/4h5LwnV248hPw1Z9qUxnyxxKfHQkfheyocx1JLWxpump/index.html | og:image: https://cutouts-henna.vercel.app/og/4h5LwnV248hPw1Z9qUxnyxxKfHQkfheyocx1JLWxpump.png | ok |
| out/share/4h5LwnV248hPw1Z9qUxnyxxKfHQkfheyocx1JLWxpump/index.html | twitter:image: https://cutouts-henna.vercel.app/og/4h5LwnV248hPw1Z9qUxnyxxKfHQkfheyocx1JLWxpump.png | ok |
| out/share/EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N/index.html | og:image: https://cutouts-henna.vercel.app/og/EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N.png | ok |
| out/share/EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N/index.html | twitter:image: https://cutouts-henna.vercel.app/og/EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N.png | ok |
| out/token/22xagf1TAoyHSiQ32qGK6NC7LeYhtMYZPLTfMAcAgRUX/index.html | og:image: https://cutouts-henna.vercel.app/og/22xagf1TAoyHSiQ32qGK6NC7LeYhtMYZPLTfMAcAgRUX.png | ok |
| out/token/22xagf1TAoyHSiQ32qGK6NC7LeYhtMYZPLTfMAcAgRUX/index.html | twitter:image: https://cutouts-henna.vercel.app/og/22xagf1TAoyHSiQ32qGK6NC7LeYhtMYZPLTfMAcAgRUX.png | ok |
| out/token/4h5LwnV248hPw1Z9qUxnyxxKfHQkfheyocx1JLWxpump/index.html | og:image: https://cutouts-henna.vercel.app/og/4h5LwnV248hPw1Z9qUxnyxxKfHQkfheyocx1JLWxpump.png | ok |
| out/token/4h5LwnV248hPw1Z9qUxnyxxKfHQkfheyocx1JLWxpump/index.html | twitter:image: https://cutouts-henna.vercel.app/og/4h5LwnV248hPw1Z9qUxnyxxKfHQkfheyocx1JLWxpump.png | ok |
| out/token/_/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/token/_/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/token/EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N/index.html | og:image: https://cutouts-henna.vercel.app/og/EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N.png | ok |
| out/token/EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N/index.html | twitter:image: https://cutouts-henna.vercel.app/og/EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N.png | ok |
| out/wallet/index.html | og:image: https://cutouts-henna.vercel.app/og/default.png | ok |
| out/wallet/index.html | twitter:image: https://cutouts-henna.vercel.app/og/default.png | ok |

## 7. Drafts (docs/drafts/*.md): no unfilled placeholder

Files: 4; placeholders found: 0.

| line | text | result |
|---|---|---|
| docs/drafts/note-to-coingecko.md:7 | `{pool}` | ok: a URL path template |

## 8. Random-token button (web/public/data/lookup_random.json)

Tokens with a saved first minute: 775; with at least one buyer besides the creator: 712; in the list: 712; missing from the list: 0; in the list without a saved first minute with buyers: 0. ok

## 9. Core profiles, downloads and the card's record fields (item 6)

Profile pages: 136 built for 136 report rows (research/profiles.md); figures checked per page: tokens, median sellable, sellable under $100, stale 24h volume, borrowed name, read from chain, creation dates, the badge, and the three first-minute figures where tokens were read; each list row (/groups/) shows the group, its token count and its badge.

- out\data\downloads\groups_per_token.csv identical to data\derived\downloads\groups_per_token.csv: ok
- out\data\downloads\groups_per_token_notes.md identical to data\derived\downloads\groups_per_token_notes.md: ok
- out\data\downloads\wallet_pools.csv identical to data\derived\wallet_pools.csv: ok
- out\data\downloads\wallet_pools_dictionary.md identical to data\derived\wallet_pools_dictionary.md: ok

Card record fields: 50,000 tokens in lookup_static, 19,196 flagged stale (research/profiles.md: 19,196); core sizes for 136 cores; mismatches against token_flags: 0. ok

