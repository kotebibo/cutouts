# Voiceover script

Read by Kokoro (voice `af_heart`) in `cutouts-demo.mp4`. The source of truth is `launch/scripts/tts.py`. There, numbers
are written out as words and SOL as "soul" (written SOL, the voice spells it out), so each is said the way people say
it; the subtitles use the lines as written below. Each line sets the length of its scene.

The story follows the judging criteria: the map first (the insight, from CoinGecko data), how it is built, the regulars
on chain (Solana), the token check and who funded the buyers (the product a trader would use next week), any token
live, and one command that checks every number (it runs from the README).

| Scene | On screen | Voice |
|---|---|---|
| Hook | All 50,000 tokens fly into the map's layout, unlinked ones in a band below; the camera pushes in to the linked tokens; the confirmed groups' labels pop (those that stay inside the picture, clear of the count, the subtitles and each other: 26 of the 43 in the video, 25 in the square clip) | 50,000 Solana tokens. Every dot is one token, and tokens that share wallets end up side by side. |
| Title | The tagline, then the mark and the name | Same wallets. Different tokens. This is Cutouts. |
| Problem | Port's real first minute fills a 60-second axis; "New interest?" and "The same crowd?" | When a token launches, hundreds of wallets buy in its first minute. Is that new interest, or the same crowd that turns up every time? From the token's own page, you can't tell. |
| Built | CoinGecko API, /top_traders and /top_holders, the call count; two tokens' wallet lists, three shared wallets light up, "Tied"; then 50,000 tokens, 3.9M ties, 136 groups over the map | So we pulled 50,000 long-tail Solana tokens from CoinGecko, with the top traders and holders of each one: about 179,000 calls in all. When 3 or more of the same wallets turn up on two tokens, we tie them together. That makes 3.9 million ties, and 136 groups. |
| Map | The site's map: Play fills it by creation date; Group 17's label clicked | Here's the map. Press play, and it fills in by creation date. Click any group to fly to it. |
| Group | Group 17's page: "Who funded the regulars" opened | Every group has its own page: its tokens, its regulars, and who funded them. |
| Chain | 2,356 launches read from Solana; nine launches of the regular seen most, its buy marked on each; 277 launches, median buy $0.46 | Then we went on chain. For 2,356 launches, we read every buy in the first 60 seconds straight from Solana. In 43 groups, the same wallets come back at launch after launch. One wallet bought in the first minute of 277 launches, with a median buy of 46 cents. |
| Home | Close-up: Port's address typed, Check pressed | Paste a token, and see who bought its first minute. |
| Album | Close-up on the squares, then the four numbers | Every square is one buyer. Yellow ones are regulars: wallets seen together at other launches of the same group. |
| Scrub | Close-up on the minute chart as the slider runs | Scrub through the minute, second by second. |
| Fan | Port's funding fan builds: 369 buyers, then the one wallet behind 292 of them | Then see who funded them. 369 wallets bought Port in its first minute. 292 of them got their first SOL from the same wallet. |
| Funding | Close-up: the main funder clicked, its card and Solscan link | Click it, and every number links to its evidence on chain. |
| Compare | MarsCoin's creator fan, then Goku's crowd of funders | MarsCoin: 64 of its 80 buyers were sent SOL by the token's creator. Goku, for contrast: 395 buyers, 392 funders. |
| Live | Close-up: HOLY AURA's address typed, Check pressed | And it works on any Solana token, live. This one was 12 minutes old. |
| Live result | "Reading the first minute…", a stopwatch from the click, then the result: 1 regular of 21 buyers, most in Group 3 | Cutouts read its first minute from the chain in seconds, and found a regular of group 3. |
| Verify | A terminal: `npm run verify` and its real summary line, PASS | Every number on the site is recomputed from the data by one command, and it all runs from the README. |
| Outro | The name, the tagline, the site's address, "Data provided by CoinGecko", the disclaimer | Cutouts. Same wallets, different tokens. Data provided by CoinGecko. |

339 words; 124.4 seconds of speech.

Where the figures come from: every number on a custom screen is read by `launch/scripts/assets.mjs` from
`web/lib/facts.json`, the site's data files and the README's CoinGecko call table (about 178,900 calls in all, said
as "about 179,000"). The live scene's token, HOLY AURA (`3NtGQ6yQw87CYBZxGJicbUX416qMGtHqMFzrBiAsJafx`), was created at
01:05:53 UTC on 15 Dec 2026 and read at 01:17:50 UTC, 12 minutes later; the local server logged the read as a live one
(5.3 s on the server; the stopwatch shows 9.1 s from the click to the result on screen).
