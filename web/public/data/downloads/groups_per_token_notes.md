# Groups per token: notes

File: groups_per_token.csv (50,000 rows, one per token). Made by analysis/n17_profiles.py from data/derived (no API
calls).

| column | meaning |
|---|---|
| token_address | Solana token (mint) address |
| core_id | the stable core (group) the token belongs to; empty when the token is in no core (43,149 of the tokens are in one of 136 cores) |
| core_size | number of tokens in that core |
| sub_core_id | sub-core inside core 1 (empty elsewhere) |
| family_id | family of cores the core belongs to (empty when the core is in no family) |
| launch_badge | the core's launch badge: confirmed, not confirmed or not checked |

How the groups were made: two tokens are linked when at least 3 of the same wallets appear in both tokens' saved
top-trader or top-holder lists (CoinGecko, pulled 2 Dec 2026), after removing hub wallets and labelled addresses; a core
is a group of 5 or more tokens that land together in at least 8 of 10 community-detection runs.

Known limits: the sample is 50,000 Solana pools that CoinGecko's pool listing still returned on 2 Dec 2026, so tokens
with no recent trades are under-represented; wallet lists are top lists at the pull, not every wallet and not as of
launch; groups are defined by shared wallets, so wallets recurring within a group is partly built in. Past patterns,
not a prediction or a recommendation.
