# Note to CoinGecko about three data findings (draft; not sent)

Hello CoinGecko team,

We built Cutouts (https://cutouts-henna.vercel.app) for the Long Tail hackathon on your on-chain API: 50,000 Solana
tokens from the pool listing, linked by their top traders and top holders. Three things we noticed in the data, in
case they are useful:

1. **The saved 24-hour volume is often stale.** We compared the 24-hour volume in the token records
   (`/onchain/networks/solana/tokens/multi`, pulled 2 Dec 2026) with the daily candles of the same tokens' pools
   (`/onchain/networks/solana/pools/{pool}/ohlcv/day`). Of 27,586 tokens whose saved 24-hour volume was above zero,
   19,196 had no trading at all in the 1 Dec 2026 daily candle of their listing pool or migrated pool.

2. **Reported liquidity counts both sides of a pool.** The reported reserve includes the token itself, while a seller
   is paid only from the other side. With pool composition (`/onchain/networks/solana/pools/multi/<pools>?include_composition=true`) we
   measured the SOL, USDC or USDT side. In one group of tokens (417 of them use the name or symbol of a coin listed on
   CoinGecko, at a different address), the median reported reserve is $114,299,012 and the median SOL, USDC or USDT
   side is $10.40; 92.9% of the group's tokens have under $100 on that side.

3. **The pool listing leans toward recently traded pools.** Pools with no recent trades drop out of the megafilter
   listing, so a sample drawn from it holds few tokens that stopped trading long ago: of our 50,000 tokens created
   7 to 90 days before the pull, 14,610 were 80 to 90 days old.

If these are expected behaviours, a note in the docs would help other builders; if not, we hope the numbers help.
Scripts and details are in our repository (README, "What we found about the data"). Thank you for the API: the
project rests on it.
