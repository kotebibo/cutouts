# Who funded them: first-minute buyers of 100 tokens traced to their first-SOL funder (10 Dec 2026)

Scripts: analysis/n21_bubbles_trace.py (trace), analysis/n21b_bubbles_site.py (layout, site files, this report).
Outputs: data/derived/bubbles_trace.json; web/public/data/bubbles/<token>.json (one per token); the traced tokens
marked in web/public/data/token_funding.json. Numbers only; no interpretation.

## Selection

Tokens with a saved first minute and 2 or more first-minute buyers. The brief asked for 40 from group 17, 30 from
group 16, 20 from group 22 and 10 from groups with spread funding. Group 17 has 30 tokens with a saved first minute,
so all 30 were taken and the 10 it could not supply came from group 22 (all 30 of its tokens). Group 16: all 30.
Spread groups (3, 5, 9, 15, 39, 56): Goku plus 9 at random (seed 21). Port, Rob and MarsCoin are included.

## Coverage and calls

Tokens: 100. First-minute buyers: 11,378 (one row per token and buyer); traced (first 25 transactions read): 11,378 (100.0%). Funder reads with an error: 0.
Solana RPC calls: 4,405 in data/derived/rpc_calls_bubbles.json (budget 30,000; wallets already read by the funding studies cost nothing); HTTP 429 answers: 0. CoinGecko calls: 0.
Tokens in the site's funding file without a bubble file: 0.

## Per group

| group | tokens | first-minute buyers | buyers whose first SOL came from their token's most common funder | tokens with a funder of 2+ buyers | tokens whose creator sent SOL to a buyer |
|---|---|---|---|---|---|
| group 3 | 2 | 516 | 5 (1.0%) | 2 | 0 |
| group 5 | 1 | 159 | 3 (1.9%) | 1 | 0 |
| group 9 | 3 | 342 | 3 (0.9%) | 0 | 0 |
| group 15 | 2 | 119 | 37 (31.1%) | 2 | 0 |
| group 16 | 30 | 3,638 | 2,301 (63.2%) | 30 | 2 |
| group 17 | 30 | 4,383 | 2,796 (63.8%) | 30 | 0 |
| group 22 | 30 | 2,058 | 1,617 (78.6%) | 30 | 29 |
| group 39 | 1 | 91 | 2 (2.2%) | 1 | 0 |
| group 56 | 1 | 72 | 3 (4.2%) | 1 | 0 |

## Per token

| token | group | buyers | traced | first SOL from the most common funder | distinct funders | funders drawn (2+ buyers) | sent SOL by the token's creator | first SOL from the creator | funders sent SOL by the creator | caption |
|---|---|---|---|---|---|---|---|---|---|---|
| Goku (EQH5...7J1N) | 3 | 395 | 395 | 2 | 392 | 3 | 0 | 0 | 0 | Funded by many wallets: 392 different funders for 395 buyers. |
| Trump $1 Coin (Gg4p...fteC) | 3 | 121 | 121 | 3 | 118 | 2 | 0 | 0 | 0 | Funded by many wallets: 118 different funders for 121 buyers. |
| All roads lead to solana. (DoD3...JjyF) | 5 | 159 | 159 | 3 | 156 | 2 | 0 | 0 | 0 | Funded by many wallets: 156 different funders for 159 buyers. |
| HODLer Index (AoVQ...t8wv) | 9 | 163 | 163 | 1 | 163 | 0 | 0 | 0 | 0 | Funded by many wallets: 163 different funders for 163 buyers. |
| Bracat (EQGp...d3Gg) | 9 | 155 | 155 | 1 | 155 | 0 | 0 | 0 | 0 | Funded by many wallets: 155 different funders for 155 buyers. |
| ELON (7XZq...kgHF) | 9 | 24 | 24 | 1 | 24 | 0 | 0 | 0 | 0 | Funded by many wallets: 24 different funders for 24 buyers. |
| peg (GHXP...Ar3b) | 15 | 82 | 82 | 27 | 49 | 3 | 0 | 0 | 0 | 27 of 82 buyers got their first SOL from one wallet. |
| STRATEGY (6CGQ...5QuT) | 15 | 37 | 37 | 10 | 28 | 1 | 0 | 0 | 0 | 10 of 37 buyers got their first SOL from one wallet. |
| The Joker (GEC6...JY2A) | 16 | 409 | 409 | 346 | 30 | 5 | 0 | 0 | 6 | 346 of 409 buyers got their first SOL from one wallet. |
| Pushin' 🅿️ (73yD...sESJ) | 16 | 287 | 287 | 245 | 31 | 2 | 0 | 0 | 0 | 245 of 287 buyers got their first SOL from one wallet. |
| 币安版微策略 (5Ea4...KUM5) | 16 | 221 | 221 | 164 | 33 | 2 | 0 | 0 | 0 | 164 of 221 buyers got their first SOL from one wallet. |
| Kabosu (8mgb...WNrU) | 16 | 194 | 194 | 124 | 43 | 6 | 0 | 0 | 0 | 124 of 194 buyers got their first SOL from one wallet. |
| stonkcat (EXmb...Aas8) | 16 | 185 | 185 | 122 | 17 | 2 | 0 | 0 | 0 | 122 of 185 buyers got their first SOL from one wallet. |
| Memecoin for kids (HTeK...tv9R) | 16 | 185 | 185 | 125 | 31 | 5 | 0 | 0 | 0 | 125 of 185 buyers got their first SOL from one wallet. |
| CN6900 (LUhv...MNEa) | 16 | 182 | 182 | 146 | 19 | 3 | 0 | 0 | 0 | 146 of 182 buyers got their first SOL from one wallet. |
| Shovels (AaZX...nERk) | 16 | 177 | 177 | 132 | 30 | 3 | 0 | 0 | 0 | 132 of 177 buyers got their first SOL from one wallet. |
| Collectible Coin (FPLS...t835) | 16 | 151 | 151 | 91 | 37 | 6 | 0 | 0 | 0 | 91 of 151 buyers got their first SOL from one wallet. |
| Oxa (49s4...yeNK) | 16 | 136 | 136 | 68 | 43 | 3 | 0 | 0 | 0 | 68 of 136 buyers got their first SOL from one wallet. |
| Exponential Trust Fund (CD7r...o11a) | 16 | 126 | 126 | 71 | 23 | 2 | 0 | 0 | 0 | 71 of 126 buyers got their first SOL from one wallet. |
| ember dog (72Js...oyqt) | 16 | 123 | 123 | 66 | 33 | 2 | 0 | 0 | 0 | 66 of 123 buyers got their first SOL from one wallet. |
| Petverse (7STQ...dQf5) | 16 | 114 | 114 | 53 | 36 | 3 | 0 | 0 | 0 | 53 of 114 buyers got their first SOL from one wallet. |
| Treasurycoin (HFfy...nsFk) | 16 | 113 | 113 | 61 | 32 | 2 | 0 | 0 | 0 | 61 of 113 buyers got their first SOL from one wallet. |
| Boring Company Coin (A4Fj...uPbz) | 16 | 112 | 112 | 57 | 31 | 2 | 0 | 0 | 0 | 57 of 112 buyers got their first SOL from one wallet. |
| bleuchip.in (21pK...mrR8) | 16 | 102 | 102 | 55 | 32 | 2 | 0 | 0 | 0 | 55 of 102 buyers got their first SOL from one wallet. |
| The Hustler Cell (9UKA...iLbd) | 16 | 82 | 82 | 37 | 26 | 4 | 0 | 0 | 0 | 37 of 82 buyers got their first SOL from one wallet. |
| Pushin' 🅿️ (6ejd...nrLG) | 16 | 80 | 80 | 54 | 19 | 2 | 0 | 0 | 0 | 54 of 80 buyers got their first SOL from one wallet. |
| Elon Coin (CgLf...6NKP) | 16 | 80 | 80 | 38 | 31 | 2 | 0 | 0 | 0 | 38 of 80 buyers got their first SOL from one wallet. |
| NASDUCK (87WJ...PbNR) | 16 | 78 | 78 | 35 | 27 | 3 | 0 | 0 | 0 | 35 of 78 buyers got their first SOL from one wallet. |
| Toly Memes (4mkE...djC1) | 16 | 69 | 69 | 30 | 26 | 5 | 0 | 0 | 0 | 30 of 69 buyers got their first SOL from one wallet. |
| Exponential Trust Fund (5sFN...HKz7) | 16 | 65 | 65 | 20 | 24 | 3 | 0 | 0 | 0 | 20 of 65 buyers got their first SOL from one wallet. |
| pumpcat (TxuR...N7C1) | 16 | 63 | 63 | 34 | 18 | 2 | 0 | 0 | 0 | 34 of 63 buyers got their first SOL from one wallet. |
| The "Investor" (U7Ei...U7zi) | 16 | 63 | 63 | 40 | 18 | 2 | 7 | 7 | 0 | 40 of 63 buyers got their first SOL from one wallet. |
| can I pair it with ur mom (A8yd...Y1SY) | 16 | 56 | 56 | 23 | 19 | 3 | 0 | 0 | 0 | 23 of 56 buyers got their first SOL from one wallet. |
| 911 (5VUq...Z4T9) | 16 | 48 | 48 | 16 | 24 | 3 | 0 | 0 | 0 | 16 of 48 buyers got their first SOL from one wallet. |
| DEBTCOIN (79U9...pA4Z) | 16 | 47 | 47 | 23 | 17 | 4 | 2 | 2 | 0 | 23 of 47 buyers got their first SOL from one wallet. |
| Over The Counter Cat (Bdwc...1xUH) | 16 | 38 | 38 | 10 | 16 | 4 | 0 | 0 | 0 | 10 of 38 buyers got their first SOL from one wallet. |
| Act III : The AI Blackout (DuMu...iwi4) | 16 | 33 | 33 | 12 | 18 | 4 | 0 | 0 | 0 | 12 of 33 buyers got their first SOL from one wallet. |
| South America (AnQq...MDTG) | 16 | 19 | 19 | 3 | 16 | 2 | 0 | 0 | 0 | 3 of 19 buyers got their first SOL from one wallet. |
| Port (61bf...8zUt) | 17 | 369 | 369 | 292 | 25 | 3 | 0 | 0 | 0 | 292 of 369 buyers got their first SOL from one wallet. |
| Rob (7EmR...UuDV) | 17 | 315 | 315 | 245 | 35 | 4 | 0 | 0 | 0 | 245 of 315 buyers got their first SOL from one wallet. |
| Pushin' 🅿️ (A6v9...rTLN) | 17 | 276 | 276 | 200 | 24 | 4 | 0 | 0 | 0 | 200 of 276 buyers got their first SOL from one wallet. |
| Solana nike (4x6B...bZEQ) | 17 | 233 | 233 | 175 | 30 | 4 | 0 | 0 | 0 | 175 of 233 buyers got their first SOL from one wallet. |
| 八戒喊创币 (6XnT...DPFA) | 17 | 230 | 230 | 164 | 25 | 3 | 0 | 0 | 0 | 164 of 230 buyers got their first SOL from one wallet. |
| wechat doge (A9GJ...3889) | 17 | 194 | 194 | 104 | 26 | 3 | 0 | 0 | 0 | 104 of 194 buyers got their first SOL from one wallet. |
| DATACENTER (AyXn...mZEU) | 17 | 192 | 192 | 146 | 20 | 3 | 0 | 0 | 0 | 146 of 192 buyers got their first SOL from one wallet. |
| Cat Processing Unit (J7te...yxGX) | 17 | 189 | 189 | 109 | 25 | 4 | 0 | 0 | 0 | 109 of 189 buyers got their first SOL from one wallet. |
| The Gooner (59zv...etFq) | 17 | 181 | 181 | 126 | 11 | 3 | 0 | 0 | 0 | 126 of 181 buyers got their first SOL from one wallet. |
| Clockers Room (UhSw...h2HV) | 17 | 176 | 176 | 134 | 17 | 3 | 0 | 0 | 0 | 134 of 176 buyers got their first SOL from one wallet. |
| BUB (6DVx...DGoS) | 17 | 174 | 174 | 99 | 24 | 4 | 0 | 0 | 0 | 99 of 174 buyers got their first SOL from one wallet. |
| The Addiction Bird (5Mw9...QncU) | 17 | 146 | 146 | 92 | 14 | 4 | 0 | 0 | 0 | 92 of 146 buyers got their first SOL from one wallet. |
| RUSSEL CROW (D6PE...UEKH) | 17 | 142 | 142 | 72 | 22 | 3 | 0 | 0 | 0 | 72 of 142 buyers got their first SOL from one wallet. |
| chess (Dq1w...nwSe) | 17 | 136 | 136 | 71 | 19 | 3 | 0 | 0 | 0 | 71 of 136 buyers got their first SOL from one wallet. |
| Fake Bitcoin (RYt8...8YLt) | 17 | 136 | 136 | 90 | 25 | 3 | 0 | 0 | 0 | 90 of 136 buyers got their first SOL from one wallet. |
| cyberbeer (A6WD...biy2) | 17 | 130 | 130 | 70 | 30 | 4 | 0 | 0 | 0 | 70 of 130 buyers got their first SOL from one wallet. |
| XCoins (D82y...N6ho) | 17 | 129 | 129 | 74 | 29 | 3 | 0 | 0 | 0 | 74 of 129 buyers got their first SOL from one wallet. |
| 14145 (AZvh...cYm1) | 17 | 127 | 127 | 70 | 29 | 4 | 0 | 0 | 0 | 70 of 127 buyers got their first SOL from one wallet. |
| 小股东 (B9Eb...Y869) | 17 | 124 | 124 | 67 | 26 | 3 | 0 | 0 | 0 | 67 of 124 buyers got their first SOL from one wallet. |
| Onramp (DuLQ...BPsq) | 17 | 102 | 102 | 72 | 23 | 4 | 0 | 0 | 0 | 72 of 102 buyers got their first SOL from one wallet. |
| FLETCH (9Qye...1wvL) | 17 | 96 | 96 | 47 | 29 | 3 | 0 | 0 | 0 | 47 of 96 buyers got their first SOL from one wallet. |
| What The Dog Doin? (CCX2...fJqa) | 17 | 95 | 95 | 71 | 18 | 3 | 0 | 0 | 0 | 71 of 95 buyers got their first SOL from one wallet. |
| Keyboard Monkey (5WNP...qUAJ) | 17 | 93 | 93 | 36 | 30 | 4 | 0 | 0 | 0 | 36 of 93 buyers got their first SOL from one wallet. |
| Fear Of Missing Out (2WVr...nL1L) | 17 | 76 | 76 | 25 | 25 | 3 | 0 | 0 | 0 | 25 of 76 buyers got their first SOL from one wallet. |
| 129303 (Dhzb...WMmT) | 17 | 74 | 74 | 40 | 22 | 4 | 0 | 0 | 0 | 40 of 74 buyers got their first SOL from one wallet. |
| KIRKINATORX (FF75...iksy) | 17 | 71 | 71 | 25 | 29 | 3 | 0 | 0 | 0 | 25 of 71 buyers got their first SOL from one wallet. |
| Market Cap (Fbug...1JcX) | 17 | 67 | 67 | 44 | 17 | 3 | 0 | 0 | 0 | 44 of 67 buyers got their first SOL from one wallet. |
| Pump House (E4yb...moDC) | 17 | 46 | 46 | 16 | 16 | 3 | 0 | 0 | 0 | 16 of 46 buyers got their first SOL from one wallet. |
| B500 (GGhX...u5vx) | 17 | 33 | 33 | 9 | 18 | 3 | 0 | 0 | 0 | 9 of 33 buyers got their first SOL from one wallet. |
| Lenny (C9AP...XF5Z) | 17 | 31 | 31 | 11 | 12 | 4 | 0 | 0 | 0 | 11 of 31 buyers got their first SOL from one wallet. |
| MarsCoin (MZGM...3tzk) | 22 | 80 | 80 | 63 | 17 | 2 | 64 | 1 | 0 | 64 of 80 buyers were sent SOL by the token's creator. |
| Voice Memos (3F2Q...MM2v) | 22 | 78 | 78 | 59 | 19 | 2 | 1 | 1 | 0 | 59 of 78 buyers got their first SOL from one wallet. |
| Anakin Skywalker (AjYf...imad) | 22 | 78 | 78 | 61 | 17 | 2 | 1 | 1 | 0 | 61 of 78 buyers got their first SOL from one wallet. |
| Peace Coin (Ap1f...tRWy) | 22 | 77 | 77 | 63 | 14 | 2 | 1 | 1 | 0 | 63 of 77 buyers got their first SOL from one wallet. |
| NIO (name hidden) (BoK5...W5r8) | 22 | 76 | 76 | 59 | 17 | 2 | 1 | 1 | 0 | 59 of 76 buyers got their first SOL from one wallet. |
| FLOAT (4FFV...Z3c9) | 22 | 75 | 75 | 59 | 16 | 2 | 1 | 1 | 0 | 59 of 75 buyers got their first SOL from one wallet. |
| Nuclear War Is Bad For Kittens (4HRQ...pump) | 22 | 75 | 75 | 59 | 16 | 2 | 1 | 1 | 0 | 59 of 75 buyers got their first SOL from one wallet. |
| Just Stealth It (FGPY...bonk) | 22 | 75 | 75 | 59 | 16 | 2 | 1 | 1 | 0 | 59 of 75 buyers got their first SOL from one wallet. |
| MAMESUKE (HdFC...xVRk) | 22 | 75 | 75 | 62 | 13 | 2 | 1 | 1 | 0 | 62 of 75 buyers got their first SOL from one wallet. |
| Ombro (6wtf...pump) | 22 | 74 | 74 | 59 | 15 | 2 | 1 | 1 | 0 | 59 of 74 buyers got their first SOL from one wallet. |
| Peak (86tp...jyjk) | 22 | 74 | 74 | 57 | 17 | 2 | 1 | 1 | 0 | 57 of 74 buyers got their first SOL from one wallet. |
| MAMESUKE (AHd3...bonk) | 22 | 74 | 74 | 58 | 16 | 2 | 1 | 1 | 0 | 58 of 74 buyers got their first SOL from one wallet. |
| PerpScape (7b7d...pump) | 22 | 73 | 73 | 61 | 12 | 2 | 1 | 1 | 0 | 61 of 73 buyers got their first SOL from one wallet. |
| MAMESUKE (Bdhn...uycc) | 22 | 73 | 73 | 58 | 15 | 2 | 1 | 1 | 0 | 58 of 73 buyers got their first SOL from one wallet. |
| Peace Coin (A1ze...rD4U) | 22 | 72 | 72 | 57 | 15 | 2 | 1 | 1 | 0 | 57 of 72 buyers got their first SOL from one wallet. |
| Frank (5s3z...bonk) | 22 | 71 | 71 | 58 | 13 | 2 | 1 | 1 | 0 | 58 of 71 buyers got their first SOL from one wallet. |
| OpenBot (4Cke...CjfB) | 22 | 70 | 70 | 55 | 15 | 2 | 1 | 1 | 0 | 55 of 70 buyers got their first SOL from one wallet. |
| usesperm.fun (6EPQ...pump) | 22 | 70 | 70 | 57 | 13 | 2 | 1 | 1 | 0 | 57 of 70 buyers got their first SOL from one wallet. |
| Anakin Skywalker (BPpG...aMkR) | 22 | 70 | 70 | 53 | 17 | 2 | 1 | 1 | 0 | 53 of 70 buyers got their first SOL from one wallet. |
| Power Inu (5JbW...pump) | 22 | 69 | 69 | 53 | 16 | 2 | 1 | 1 | 0 | 53 of 69 buyers got their first SOL from one wallet. |
| STONKS (E5DY...E5vb) | 22 | 69 | 69 | 55 | 14 | 2 | 1 | 1 | 0 | 55 of 69 buyers got their first SOL from one wallet. |
| World War III (49dq...BrxX) | 22 | 68 | 68 | 55 | 13 | 2 | 1 | 1 | 0 | 55 of 68 buyers got their first SOL from one wallet. |
| Authentic Inu (6fsN...HEfQ) | 22 | 68 | 68 | 53 | 15 | 2 | 1 | 1 | 0 | 53 of 68 buyers got their first SOL from one wallet. |
| Just Stealth It (8PhT...Daws) | 22 | 68 | 68 | 54 | 14 | 2 | 1 | 1 | 0 | 54 of 68 buyers got their first SOL from one wallet. |
| unpooled (HPzZ...UTe3) | 22 | 67 | 67 | 56 | 11 | 2 | 57 | 1 | 0 | 57 of 67 buyers were sent SOL by the token's creator. |
| Cyber (AExA...LmYF) | 22 | 66 | 66 | 53 | 13 | 2 | 1 | 1 | 0 | 53 of 66 buyers got their first SOL from one wallet. |
| Anakin Skywalker (42RB...YnKP) | 22 | 65 | 65 | 51 | 14 | 2 | 1 | 1 | 0 | 51 of 65 buyers got their first SOL from one wallet. |
| Peace Coin (AAoZ...89WL) | 22 | 62 | 62 | 49 | 13 | 2 | 1 | 1 | 0 | 49 of 62 buyers got their first SOL from one wallet. |
| Peace Coin (GfuV...KT4A) | 22 | 35 | 35 | 19 | 16 | 2 | 1 | 1 | 0 | 19 of 35 buyers got their first SOL from one wallet. |
| DBC UI 主网验证 902422 (8hKa...SbE9) | 22 | 11 | 11 | 2 | 10 | 1 | 0 | 0 | 0 | 2 of 11 buyers got their first SOL from one wallet. |
| HAMSTER (9QoH...sBu8) | 39 | 91 | 91 | 2 | 88 | 3 | 0 | 0 | 0 | Funded by many wallets: 88 different funders for 91 buyers. |
| Monero-Chan (524e...iWKX) | 56 | 72 | 72 | 3 | 67 | 4 | 0 | 0 | 0 | Funded by many wallets: 67 different funders for 72 buyers. |

Token addresses: 2WVr...nL1L 2WVrR81NeG2s5ocTjfuQp8Nox2a5qPLqR3qMhHSjnL1L; 4x6B...bZEQ 4x6B3to2ucBmbCMXvQfncy2j7eomGDuyhCuQrcbzbZEQ; 59zv...etFq 59zvaywrr8SFj1xwhHuMx6ZWpZiEsXfRRNft6AxQetFq; 5Mw9...QncU 5Mw9ScYHComQg1fZQAaWMZJwv69964djRXsUAwhsQncU; 5WNP...qUAJ 5WNPqQEEN6Wt7Y2J1Vi9vHvYYgyREXum59RF47ZqUAJ; 61bf...8zUt 61bf6EKDCEZ7ZStTpPo5vaB49qcUPmGJSXHnWX538zUt; 6DVx...DGoS 6DVxBPQzDHiRTZ3AmEj6E1q7Kwd2B6QzhwR57bcaDGoS; 6XnT...DPFA 6XnT5b8SbMpXLe4vqANwA85i7TXkZ5qWpUNZvwSTDPFA; 7EmR...UuDV 7EmR1tB3me6XigxgS6e2fBurbEahnvnvjYnVotAcUuDV; 9Qye...1wvL 9Qye6MfhHZnrT9c1GwvmokirFxcwGPgoaYeRbaWq1wvL; A6WD...biy2 A6WDwCemvHwpbEs14EpKg1Xgd7qHHtxydgtNWZ4Nbiy2; A6v9...rTLN A6v92sAv3Cgjk18WMPn8CrqeLPGCpzQEYo4TXst3rTLN; A9GJ...3889 A9GJ4GVT4We5vvsKytsxT343asuH3Zh1oBqx8r5t3889; AZvh...cYm1 AZvhTtwihLd7YAtxzVjx1WA12iYMum7Eq6W1C2JKcYm1; AyXn...mZEU AyXnKqixicQuqwwPcmxJJ2WLDrgUQiVz5CdCE6T2mZEU; B9Eb...Y869 B9Eb2teHJHW6Nx2hmPHGvqyc52MysMppvFAvRAkQY869; C9AP...XF5Z C9APnFF5VZE4CrWxJXiozFMwsos5orQagEm3R135XF5Z; CCX2...fJqa CCX2Drxbo5C2YwTDGcJxChUJMxSH2jKtb15KN2fZfJqa; D6PE...UEKH D6PEzriENMHs9VtGXPMQr1RHnKWjQrjfd2D7UyyaUEKH; D82y...N6ho D82yJb9aTBPr4pifKDtxdxC96UXaULaaKAyFK7c9N6ho; Dhzb...WMmT DhzbaLi7mw8ZzHxDvjS66NiyNe31KWhA6RgjHYGfWMmT; Dq1w...nwSe Dq1w74syGKCGv4heu9NdByX6rd3Y2zW8CBMoGTebnwSe; DuLQ...BPsq DuLQFEB1FYF6sBUAtLujRpqemvh9Df9RC44ErhgKBPsq; E4yb...moDC E4ybv8R3qDzZ6LnWvg6AfpsQZX2EGtdxGx5pR8RRmoDC; FF75...iksy FF75zFSrkCY6ruw9wBfFSQraXQ4ZJMD1ed8hAE5miksy; Fbug...1JcX FbugjHZCzX7FkSZpgsXtaCdg7oe9qp9X942UDXNe1JcX; GGhX...u5vx GGhX1hMkwF5vfrWFCchQveBBnyQzpvyB5oXbWgJ8u5vx; J7te...yxGX J7te77xUzRvco3GLtDRupQCuCUXj5m5DjJDsdSVEyxGX; RYt8...8YLt RYt8PmL9qQyrP7H3W6qsc7CF8iMv5UsoLYpoTUq8YLt; UhSw...h2HV UhSwUrf91pTk4CZD76UK6C3oVsE7kFmADwc1nzfh2HV; 21pK...mrR8 21pKdcnNb3qxbgN44mwx61PqYpxZ7PhyHk9J4xgCmrR8; 49s4...yeNK 49s4H6Qua2zgjnovnLQysr7uSLch5uacp6skempEyeNK; 4mkE...djC1 4mkE65ri28qMZ4LLEpBwWBuJudERZApkUzuXYoGUdjC1; 5Ea4...KUM5 5Ea4d1ZYMamn8peQnppPXRE6UmqPkfn7r1JoWrHQKUM5; 5VUq...Z4T9 5VUq7652VndRjkaBhTUvM1SpFVQ9jN9Nwb45kvQCZ4T9; 5sFN...HKz7 5sFNxPGsk2jrWsAtMTwBUmaeYLSBA4rGXUVaY1fMHKz7; 6ejd...nrLG 6ejduhsrGxuj7GqsBnJf94Cok4ACQY137PKsn1nFnrLG; 72Js...oyqt 72JsbPobq9KCbfsmHcvotSSqmYaXs5N3ebP8LTiroyqt; 73yD...sESJ 73yDqRF8gBtUsdk7F1XNKJ9oFPwNYfCLZ2aTdFeBsESJ; 79U9...pA4Z 79U9aW8Nppvz7qW1XLoTqMNjpwB8tW7cjxkm5hZQpA4Z; 7STQ...dQf5 7STQt2fjQPwtZYErgm8LdbhpqGkN7BWoBEgWUWQqdQf5; 87WJ...PbNR 87WJNEccXwhhg6wCNydAqwkhfQ3ZfqtYDwUBf4cRPbNR; 8mgb...WNrU 8mgbskepKxqze9WVLL2yWD8aRQ35717ayKgh19HrWNrU; 9UKA...iLbd 9UKAMFHtsEjhmx18d1aaGnY6vQXeCNxzsJJrcQkfiLbd; A4Fj...uPbz A4FjKcgkafbyKwwqYjcNycLf56snWmQhr3MYYiRLuPbz; A8yd...Y1SY A8ydxiXhqkj1dMw3GCPMicuMxU7nWgnkpsmRcqnzY1SY; AaZX...nERk AaZXMTenLLYrCpHdwjkqZCx4CUgf1aXEwE5cDRWxnERk; AnQq...MDTG AnQqhJfYfF32pvnMchosjbLkv6oJ1nv3h1AN3kc5MDTG; Bdwc...1xUH BdwcfoJt81RgGQquyFDDURvFma4qPZvFpEHFHwQx1xUH; CD7r...o11a CD7rYMmFpzCRF4qmAfTeNYYMLQPuSx82JMXkLc2no11a; CgLf...6NKP CgLfU56NeFNXUAxYg6HeksiVx4NPm4okqcaaa7Hv6NKP; DuMu...iwi4 DuMuxc1WN6RyvEDaWqKUPpnpoXZ35cp2M2nXhncZiwi4; EXmb...Aas8 EXmb7VhycPxihDUVEE4tcLB5o8TnPrF9tqntNCuaAas8; FPLS...t835 FPLSpqSnL5dnRTbD5sTT4ap6L2eUCGuuhYKk3drKt835; GEC6...JY2A GEC6C1kaaZzJ1vdc6HFj9Wv9sa1XVweKKLwAwzatJY2A; HFfy...nsFk HFfydxG2AtshKoimounw4LMcNnNHo4Fe2RxQFdLHnsFk; HTeK...tv9R HTeKthve1dNJvQmMrt6rhadMz6DMhDEGrSbf5n4Xtv9R; LUhv...MNEa LUhvMDsJahtvcKT3xNA6tWgT3dbLqcGotg4WN4GMNEa; TxuR...N7C1 TxuRx9JDUocYmxCS7tU2fxAQnWHzvHiHhZW9j5YN7C1; U7Ei...U7zi U7EiEeCULdBx1iYCXcWSpUsa7joQ3Hi9AUGUULNU7zi; 3F2Q...MM2v 3F2QczR3rrNZB9rjrT5AsXfGT8NVxw5GucmVBa8xMM2v; 42RB...YnKP 42RBUbmussAhmnuG9grhNcvBav4YPCaGsUbUaCsbYnKP; 49dq...BrxX 49dqdoodugNKKk4v1HNM7s2E3JzKBWjtcM82eST6BrxX; 4Cke...CjfB 4CkeiJUpMM7pyfTErrSSegvVFGRJRp3vNkSk7n3QCjfB; 4FFV...Z3c9 4FFVcwb6dmPnHLZ98hqmHWtxxEomnA2fhBRS7cwbZ3c9; 4HRQ...pump 4HRQy5RZwioiaBWec9GDy4hHC2ZXpe4Nw59yFVTGpump; 5JbW...pump 5JbWzrDd5N9WwkRZr8DWsFBivDBmQ1BP3NALbR6Ypump; 5s3z...bonk 5s3zwTp5GDGkGpHL4p2YGis9b1qkbje2X4jRdLTWbonk; 6EPQ...pump 6EPQ1zxcTSCLrA9iExE3UJ8EhNxtZjYzBnviPpMCpump; 6fsN...HEfQ 6fsNaVddyxR1paNaAA1WFKadhsGEhJz2nRX5u29ZHEfQ; 6wtf...pump 6wtfsuSGXyp5qF6GseE4bHMvdUipYGtDbYok3hVopump; 7b7d...pump 7b7d4nSTeLzgTniRr7KgZVG2qrmfqy97Q6w77txopump; 86tp...jyjk 86tpCtyKgK2Q6TXDN2FFBYHBPrsnN5AXuCrc9VCrjyjk; 8PhT...Daws 8PhTW5aorRcxihBSeZLP9xTXYy6s9FbUXhRhFDDFDaws; 8hKa...SbE9 8hKaPzULpcKX4oK8LrCyhHFphGboo31531wTUsaiSbE9; A1ze...rD4U A1zeGye5ysoSCHUvS8M7MqDR1CRx4FJhWHYjiG3BrD4U; AAoZ...89WL AAoZwxP3iYagoE2H9x7Bn72sdWvPAe38UgUTxv4T89WL; AExA...LmYF AExA8aJ5HR2QJHDAfCtXFWENq3k9jDf9Hq2WBstkLmYF; AHd3...bonk AHd3VUvR2qQK3hRfKQ7GE8d11M7QdaqbHYKQArPEbonk; AjYf...imad AjYfFJXBkugXu2caYACE7HDuxQ8uzzh33mqpZijXimad; Ap1f...tRWy Ap1fQvFpdeycLgU6NwCbHMwJxqnHAVM1ATE4rwV4tRWy; BPpG...aMkR BPpGaXrMyGKW9RRdf5Q57q3c2UHpgLJDxyKzeAtVaMkR; Bdhn...uycc BdhncoBgcVkugexfABE44DvQZjUkFJ9rs674cnVVuycc; BoK5...W5r8 BoK5MtnzoeZsrtxbiu1eSMMvnTayx4Pb52EvwzSgW5r8; E5DY...E5vb E5DYC3GSgfV46dD4R7f3HQ9PhEtfZQH4WXF1BQUyE5vb; FGPY...bonk FGPYvSmGCaTPEiBjUzrNb1Gnvve3iqzBtqwshSoTbonk; GfuV...KT4A GfuVeSo4fB5v8ApDo8Gwwc71qsADp14Rn1yHwx6QKT4A; HPzZ...UTe3 HPzZ1FBQASDE9PqYCxiJzrQBJLCgoNMdKVQg3PRNUTe3; HdFC...xVRk HdFCDu3ihTocXpr6K9dFyDkqYx7ksfP8HabtrkojxVRk; MZGM...3tzk MZGMQoqgkYDWUTdkj8DtDPMsXv8vpVQJ8ZcYqXN3tzk; EQH5...7J1N EQH5VbPHY83gG6Y1ZY9A5cQh8CFrjrHywj3ZCeDr7J1N; 524e...iWKX 524eWq9PoDwoWTKn6VB7e7EgZ1a6mduFwfAUJLJFiWKX; 9QoH...sBu8 9QoHUeEYr1AiLSik9SmFjPsQzmRtdAjpxv364G9wsBu8; EQGp...d3Gg EQGpAPwFjMMqoA9c1WGBovhtM5pcofWQmjUfEHMMd3Gg; DoD3...JjyF DoD3CoGhp6RK56Mh4vQ1esGnwJ8JjaSXFXoTQDctJjyF; 7XZq...kgHF 7XZqoLxTssMm8HEDJMn2VYDG3uNTREQnfZUyoZyvkgHF; AoVQ...t8wv AoVQUtPBhF6vdHvvPngULDFvCcmiWLpkksHPy9R8t8wv; Gg4p...fteC Gg4p7yB5TKkJzxNPMDafL4kKS4tDgThWB6ik2gBifteC; 6CGQ...5QuT 6CGQGcwvvPNVJQew538LyR7QG6NNbsR4APMXsqNB5QuT; GHXP...Ar3b GHXPCd9oGZimZgSYzxT1c8CLvrTZxLGQW9TFHX28Ar3b.

