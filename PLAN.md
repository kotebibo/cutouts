# Token map: development plan

Hackathon: Long Tail (CoinGecko API on Solana), Track 01 Analytics, Data & Media.
Submission deadline: 15 Dec 2026, 23:59 UTC (16 Dec, 03:59 Tbilisi). Target: submit by 15 Dec, 20:00 Tbilisi.
All dates below are Tbilisi time.

## What is being built

A zoomable map of about 50,000 recently launched Solana tokens. Tokens sit close together when the same wallets
trade or hold them. The map shows the big bot crowds as neighbourhoods and coordinated token factories as islands.

Three things a user can do:
1. Explore the map: zoom from the whole universe to one island.
2. Look up a token: paste an address, see its neighbourhood and how that neighbourhood's tokens ended up.
3. Open an island page: its tokens, the wallets that tie them together, launch dates, share now dead.

Extra section if time allows: what changed in the first week after Pump.fun's first-block fee (4 Dec).

## Day by day

| Date | Work | Done when |
|---|---|---|
| Wed 2 Dec | 50,000-token pull runs (about 11 hours). Evening: create public GitHub repo with .gitignore covering .env.local and data/raw. Write the weekend logger (insurance, 1-2 hours). | Pull finished or resumable. Repo exists. |
| Thu 3 Dec | Full-scale analysis: weighted links, communities, stability across 10 runs. Compute a 2D layout. Render a rough first map (plain scatter, no polish). | GATE 1 decided tonight (see below). |
| Fri 4 Dec | Outcomes per token from the saved pool records (alive or dead, liquidity left, price change). Stats per island. Weekend logger running before Sat 05:00. Confirm Pump.fun fee start time from their own announcement. | Every island has a track record. Logger is live. |
| Sat 5 Dec | Pull the "before" batch: about 5,000 tokens launched 27 Nov to 2 Dec, Pump.fun plus other launchpads. Start the map front end: tiled data, level of detail, WebGL rendering, zoom and pan. | Batch saved. Map zooms smoothly over all points. |
| Sun 6 Dec | Hover, click, search. Token lookup page. | Paste an address, land on its spot on the map. |
| Mon 7 Dec | Island pages. Precompute everything into static files so the app runs without re-pulling data. | Island page shows tokens, shared wallets, outcomes. |
| Tue 8 Dec | Stable islands only: keep tokens that stay together across runs. Auto-labels for neighbourhoods. Check the 10 largest islands by hand on a block explorer. | GATE 2 decided tonight. |
| Wed 9 Dec | Solana use beyond reading data: connect a wallet and see which neighbourhoods your own tokens are in. Live lookup for a token not in the dataset (2 API calls, placed on the map). | Works with a real wallet. |
| Thu 10 Dec | Deploy. README with setup, .env.example, "How CoinGecko API is used", "How Solana is used". CoinGecko attribution on every data view. Feature freeze. | A stranger can open the live link and use it. |
| Fri 11 Dec | Polish and performance. Buffer for whatever slipped. | No known broken paths. |
| Sat 12 Dec | Pull the "after" batch: tokens launched 4 to 9 Dec. Run the before/after comparison. Add the section. | Section live, or cut. |
| Sun 13 Dec | Methods page in plain words. Record the 3-minute demo video. | Video uploaded. |
| Mon 14 Dec | Fresh-clone test: follow the README on a clean folder. Screenshots. Draft the public post. | Clean run works first time. |
| Tue 15 Dec | Submit by 20:00. Publish the post. | Submitted. |

## Gates

**Gate 1, Thu 3 Dec night: does it hold at full scale?**
Go if all three are true:
- Islands still exist at 50,000 tokens and do not merge into one mass.
- At least half of the tokens in islands stay in the same island across runs.
- The rough map is readable: separate regions are visible without explanation.
If not: switch to the weekend desk on Friday. The logger is already running, so no live weekend is lost.

**Gate 2, Tue 8 Dec night: are the islands real?**
Check the 10 largest islands by hand. If at least 7 are clearly coordinated (same names reused, same funding, same pattern),
keep the "factories" framing. If fewer, present it as a map of trading crowds and drop the word "operator" everywhere.

## Cut order if time runs short

Cut from the top first:
1. Before/after fee section
2. Live lookup for tokens outside the dataset
3. Wallet connect view
4. Auto-labels

Never cut: stable islands, outcomes per island, a README a judge can follow, the demo video.

## Rules to keep

- No claim that a wallet group is one person or a scam. Say "wallets that repeatedly trade the same tokens".
- Every number on screen can be regenerated from the saved data with one command.
- API key only in .env.local, never committed.
- Quota: about 494,000 calls at the start. Main pull about 110,000. Two fee batches about 10,000 each. Keep at least 100,000 in reserve for live lookups and judging week.
- Analyst API access ends 31 Dec. Results are announced 22 Dec, so the live site must keep working from saved data alone.
