# Four short posts (drafts; nothing posted)

## 1. First look
I mapped 50,000 Solana tokens by the wallets that trade and hold them. Tokens sharing wallets sit together,
and the map breaks into 136 islands. Some of them launch the same way every time. Cutouts checks any token
against them. Data provided by CoinGecko.

## 2. The finding that turned out wrong
Early on: "835 pairs of islands share 5 or more token names." It looked like copycat launches. Then
the baseline: shuffle tokens between islands at random, keeping sizes, 200 times. Random islands shared names more
often (1,513.9 pairs on average). The list now keeps only the 251 pairs above their own
99th percentile; about 20.2 would pass by chance.

## 3. The launch pattern
In 9 islands, the same wallets buy in the first minute launch after launch, mostly in sub-cent buys:
median first-minute buy $0.064, against $30.60 in the general crowd. Those wallets
form each island's wallet pool. Held out: on tokens never read before whose top lists hold 5 or more pool wallets,
the median first minute had {holdout_A_pool_buyers} pool wallets among {holdout_A_buyers} buyers; tokens created at the
same time without them had {holdout_B_pool_buyers}. The check tells you how many pool wallets a token's first minute holds.

## 4. Submission day
Cutouts is in for CoinGecko's Long Tail hackathon: a check for bought crowds, with the map of 50,000
Solana tokens as its evidence. Paste a token, see what was observed. Past patterns, not a prediction or a
recommendation.
