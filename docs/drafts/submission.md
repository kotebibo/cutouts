# Submission draft: Cutouts

**One sentence.** The first-minute crowd is the same crowd: one wallet bought $0.0047 in the first minute of
67 launches. See who bought a token's first minute, and where they have shown up before: Cutouts reads
a Solana token's first minute and places its buyers on a map of 50,000 tokens linked by shared wallets.

**Who it is for.** Anyone looking at a new Solana token's holder and buy counts and wanting to know what stands behind
them: researchers, journalists, listing reviewers, and traders doing their own checks. The check shows what was
observed for one token, with the evidence one click away.

**What you can do.**
- Paste a token address. The check returns its first-minute buyers, how many of them are regulars and which pool
  (with how many read launches that pool was seen on), the share of its first-minute buys under $1 next to core 1's,
  how many buys were under one cent, how many of its top traders and holders
  are regulars, a name check against CoinGecko's listed coins, liquidity on the SOL, USDC or USDT side next to the
  reported figure, and its last day with $1 or more of trading. A launch timeline shows every first-minute buy, pool
  wallets in colour, next to a typical core 1 launch.
- Open the map: 136 cores (groups of tokens tied together by the same wallets) over 50,000 tokens. Each
  core shows its launch badge ("launch pattern confirmed", "not confirmed", "not checked"), the numbers behind it, its
  regulars and its family.
- Download the regulars (10,450 distinct wallets) with a data dictionary.
- Read the methods page: how the map, the pools and the badge were made, and what did and did not hold up.

**How CoinGecko is used.** The pool listing (megafilter) gave the sample of 50,000 Solana pools; top traders
and top holders gave the wallet lists the map is built from; daily candles, pool composition (liquidity by side),
token info, the coins list and markets gave outcomes, sellable liquidity, developer addresses and borrowed names; the
trades endpoint is the live check's fallback for the first minute of a token under 24 hours old. CoinGecko's own fields also
turned up a finding: of 27,586 tokens with a positive saved 24-hour volume, 19,196 had no trading in
the 1 Dec daily candle.

**How Solana is used.** CoinGecko's trades cover only the last 24 hours, so launches were read from the chain: every
transaction of 775 sampled tokens' mints and pools, the first 60 seconds of each, the creator's first
sell, and where buyers got their first SOL (73,129 RPC calls). With the local server, the live check reads a
token's first minute in a few calls with an ascending-order RPC method (up to 1,000 successful first-minute
transactions); the hosted copy answers the dataset's tokens from the 2 Dec snapshot.

**Method and limits.** Tokens are linked when 3 or more of the same wallets appear in both tokens' top-trader or
top-holder lists, after removing 361 hub wallets; cores are groups that stay together in 8 of 10 community-detection
runs. A core's launch badge reads "launch pattern confirmed" when at least 25% of its first-minute buyers return across
its read launches and its median first-minute buy is under $1 (9 cores). An out-of-sample check on
tokens never read before: tokens whose top lists hold 5 or more regulars had a median of 103.0
regulars among 124.0 first-minute buyers; tokens created at the same time with no regular in their
lists had 0.0. 97 of the 100 tokens in the first group belong to the core whose
pool they matched, so this shows that regulars in top lists go with regulars at launch, not that the pools
predict other groups' tokens. A one-day census of new pools: 0.7% of launches whose first minute could be read had 20 or more first-minute buys under one cent, and 0.0% of those had 5 or more first-minute buyers from one known core's regulars. Limits: the listing returns
only pools that traded recently, so long-dead tokens are missing; wallet lists are top lists at the pull, not every
wallet; launches were read only for tokens with 2,000 or fewer transactions. An out-of-time test found that belonging
to a group does not predict how a token ends: 84% of newer tokens matched an older group and
matched tokens did not end worse; among tokens with similar wallet counts they had more trading days (+1.39)
but lower volume (-$31,851 in the first 24 hours). That test covers any group, not only confirmed pools. Past
patterns, not a prediction or a recommendation.
