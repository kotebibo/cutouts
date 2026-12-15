# Long Tail Track submission form: answers (draft; not submitted)

Numbers as in web/lib/facts.json and the README on 15 Dec 2026. One line per answer, so each pastes into the form without breaks.

## Link to your submission

https://cutouts-henna.vercel.app

## Tweet link

(the link to the X post, option A in docs/drafts/x-post.md, once posted)

## Public GitHub repository

https://github.com/kotebibo/cutouts

## Demo video, up to 3 minutes

(the YouTube or Loom link to docs/video/cutouts-demo.mp4, 2:30, once uploaded)

## Project name and one-line pitch

Cutouts: same wallets, different tokens. A map of 50,000 long-tail Solana tokens placed by the wallets they share, where you can paste any token to see who bought its first minute, which of those wallets come back launch after launch, and who funded them.

## What role does CoinGecko API play in your project?

It is the dataset. The 50,000 tokens were drawn from CoinGecko's on-chain pool listing (megafilter, Solana pools created 7 to 90 days before 2 Dec 2026), and each token's top traders and top holders gave its wallet list. Two tokens are tied when 3 or more of the same wallets appear in both lists: 3,901,325 ties, which form 136 groups. That is the map. Daily candles gave trading activity, pool composition gave the SOL, USDC or USDT side a seller is actually paid from, token info gave developer addresses, and the coins list flagged tokens using an established coin's name at a different address. About 178,900 calls in all, every one from the server, never the browser. The live site also calls CoinGecko for any token you paste.

## How does your project use Solana?

The chain supplies what the API cannot: CoinGecko's trades cover the last 24 hours, so who bought at launch had to be read from Solana. Over JSON-RPC we read the first 60 seconds of 2,356 launches, every buy with its wallet and amount. In 43 groups, the same wallets come back among the first-minute buyers at launch after launch (the regulars). For the regulars we traced where each wallet's first SOL came from. 135,695 RPC calls in all. On the site, any token's first minute is read live from the chain, and every buy and funder links to Solscan.

## Team members' X handles

(yours)

## Any feedback on building with CoinGecko API?

Top traders and top holders per token are what made this possible: wallet lists for 50,000 long-tail tokens. Three things we ran into, with numbers in the README ("What we found about the data"):
1. The saved 24-hour volume is often stale: of 27,586 tokens whose saved 24-hour volume was above zero, 19,196 had no trading at all in the 1 Dec 2026 daily candle of their pool.
2. The reported reserve counts both sides of a pool, the token itself included. In one group of tokens the median reported reserve is $114,299,012 and the median SOL, USDC or USDT side is $10.40. Pool composition gives the sellable side; a note in the docs would help other builders.
3. The pool listing leans toward recently traded pools, so tokens aged 80 to 90 days are over-represented in a sample drawn from it: 14,610 of our 50,000.

A longer window on pool trades (now 24 hours) would let launch-time questions be answered from the API alone.

## Anything else?

Every number on the site is recomputed from the data by one command (npm run verify), and the README runs from a clean clone. The site reports what was observed on the chain and in CoinGecko's data: funding says where a wallet's first SOL came from, not who controls it. Past patterns, not a prediction or a recommendation. Data provided by CoinGecko. 