# Review of the fix round (research/mapfix.md)

Written 5 Dec 2026, 02:15 Tbilisi time, after reading the full report.

## The main result: the sample is skewed, and now we know how

- CoinGecko's pool listing returns about 78,000 pools for the whole 7-to-90-day range. Solana launches far more tokens than that. The 50,000 sampled are most of what the listing still shows.
- Old pools appear in the listing only if something traded on them recently. In the re-test on 3 past windows, every old pool returned had volume in the last 30 days.
- 22,499 tokens (45% of the dataset) last traded on 25 Nov 2026, with a median of $0.03 traded that day. Something made penny trades on tens of thousands of dead pools on one day, and that is why they are in the sample.
- Age spread: 14,610 tokens are 80 to 90 days old, against roughly 1,000 to 1,500 per five-day bin in the middle of the range.

Consequences:
- The dataset cannot be called "50,000 recently launched tokens". Accurate wording: "50,000 Solana pools created 7 to 90 days before 2 Dec 2026 that CoinGecko's pool listing still returned".
- No statement about what share of tokens die is possible. Dead tokens with no recent trade were never in the data.
- Tokens aged 30 days or less (about 22,000) are much less affected, because the listing has not dropped them yet. This is the fairest part of the dataset.

## What held up

- The old-cohort islands behave differently: median 9.5 minutes of trading on launch day, against 236 minutes in core 1, with a median $3,615 of volume in the first minute.
- The stale volume field is confirmed: 19,196 tokens had positive saved 24h volume with no trading in the 1 Dec daily candle. Worth reporting to CoinGecko as feedback.
- Borrowed names: 4,297 tokens use the name or symbol of a top-1,000 coin with a different address.
- Real liquidity is now measured on the SOL, USDC or USDT side only. Median $0.28. 8,268 tokens have no such side.
- On a $1-or-more basis, last trading day: 28,056 within 7 days of the pull, 6,433 at 8 to 30 days, 14,536 over 30 days, 975 never.

## What is still unproven

1. Whether the islands are held together by launch buyers. This is the core claim. CoinGecko's API cannot answer it: the trades endpoint covers only the last 24 hours, and minute candles carry no wallets. The only evidence so far is one token opened by hand (about 15 wallets bought within 5 seconds, creator sold 2 seconds later).
2. Who made the 25 Nov penny trades. If the same wallets that launched the tokens, that is a finding. If an unrelated bot, nearly half the sample is there by accident.
3. "835 pairs of cores share 5 or more names" proves little. Popular meme names are reused by everyone. It needs a baseline: how often two random groups of the same size share names.

Items 1 and 2 need Solana transaction history read directly from the chain (an RPC provider). The hackathon rules allow other data sources alongside CoinGecko.

## Decisions taken from this review

| Decision | Chosen over | What decided it | What would reverse it |
|---|---|---|---|
| Reword the dataset description everywhere | Keeping "50,000 recently launched tokens" | The listing only returns pools with recent trades; 45% of the sample last traded on one day for cents | Evidence that the listing is complete for the window |
| Default the site to tokens 30 days old or less | Showing all ages by default | Younger pools have not yet been dropped by the listing | Finding that young pools are filtered too |
| Read launch transactions from the chain for a sample | Relying on CoinGecko data alone | The core claim cannot be tested without first-minute wallets | CoinGecko exposing historical trades with wallets |
| Run the out-of-time test only on tokens created on or after 2 Nov | Testing on all ages | Older tokens were selected on a later outcome (still being traded) | A sample drawn without that filter |
| Replace the related-cores list with pairs that beat a shuffled baseline | Listing every pair sharing 5 or more names | Shared names are common by chance | Baseline showing the raw count is already rare |

## How the next results will be read

- Launch-buyer check: if most linking wallets are first-minute buyers that recur across tokens in the same core, "launched by the same script" is supported and can be shown. If not, the islands mean something else. This check is Gate 2.
- Out-of-time test: the number that matters is the gap between matched and unmatched tokens of the same age, not the level. A small or zero gap gets reported as such.
