# Submission description: Cutouts (draft)

**Same wallets. Different tokens.**

Cutouts maps 50,000 long-tail Solana tokens by the wallets they share. From CoinGecko, we pulled the top traders and
holders of each one; two tokens are tied when the same wallets appear in both lists. 3,901,325 ties
form 136 groups: tokens sitting side by side because the same crowd trades and holds them.

Zoom in and it gets sharper. For 2,356 launches, the first minute was read from the Solana chain. In 43 groups, the same
wallets come back among the first-minute buyers at launch after launch: the regulars. 369 wallets bought Port in its
first minute; 292 of them got their first SOL from the same wallet. MarsCoin had 80 first-minute buyers; 64 were sent
SOL by the token's creator. Goku, for contrast: 395 buyers, 392 different funders. Funding says where a wallet's first
SOL came from, not who controls it.

Paste any Solana token to see who bought its first 60 seconds, which of them are regulars, and where those wallets sit
on the map; every buy and funder links to Solscan.

CoinGecko: about 178,900 API calls (pool listing, top traders and holders, candles, pool composition). Solana: 135,695
RPC calls for launches and funding. Every number on the site is recomputed from the data by one command, and the README
runs from a clean clone.

Live: https://cutouts-henna.vercel.app. Data provided by CoinGecko. Past patterns, not a prediction or a recommendation.
