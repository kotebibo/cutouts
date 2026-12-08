# Note to CoinGecko about the 24h volume field (draft; not sent)

Hello CoinGecko team,

While building a map of Solana tokens with the on-chain API (Analyst plan), we compared the saved 24-hour volume
field of the token records (/onchain/networks/solana/tokens/multi, pulled 2 Dec 2026) with the daily candles of the
same tokens' pools (/onchain/networks/solana/pools/{pool}/ohlcv/day).

Of 27,586 tokens whose saved 24-hour volume was above zero, 19,196 had no trading at all in the 1 Dec
daily candle of their listing pool or migrated pool. The 24h figure seems to keep a last non-zero value for pools that
have stopped trading. Details and scripts: research/mapfix.md (section A) in our repository.

If that is expected behaviour, a note in the docs would help; if not, we hope the numbers are useful. Thank you for the
API: it made the project possible.
