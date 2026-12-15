# Wallet pools: data dictionary

File: wallet_pools.csv (28,369 rows). One row per wallet per core, for the cores whose launch badge is "launch pattern
confirmed" (cores 3, 5, 9, 15, 16, 17, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 36, 38, 39, 41, 44, 45, 46, 48, 52, 53, 55, 59, 60, 62, 64, 66, 68, 78, 81, 88, 91, 104, 115, 134). Made by analysis/n2_launch_cores.py from data/derived (no API calls).

A core's wallet pool is its linking wallets: wallets that appear in the saved top-trader or top-holder lists
(CoinGecko, pulled 2 Dec 2026) of 2 or more of the core's tokens, after removing hubs (wallets on so many tokens that
they would link everything) and addresses CoinGecko labels (exchanges, pools). A wallet can be in more than one pool.

| column | meaning |
|---|---|
| core_id | the core (group of tokens on the map) whose pool this wallet is in |
| wallet | Solana wallet address |
| core_tokens_listed | how many of the core's tokens list this wallet as a top trader or holder |
| launches_seen_this_core | how many of the core's tokens read from the chain had this wallet among their first-minute buyers |
| launches_seen_any | the same, over every token read from the chain (2,356 tokens, any core) |
| seen_buying_at_launch | "yes" if launches_seen_any is 1 or more; "not yet" otherwise (only a sample of launches was read) |

First-minute buyer: a wallet that bought the token in the first 60 seconds after its first transaction, the token's
creator excepted. Only tokens with 2,000 or fewer transactions were read. This file describes what was observed; it
does not say who controls a wallet.
