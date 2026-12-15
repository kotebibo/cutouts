# Product

<!-- impeccable:product-schema 1 -->

> Written 9 Dec 2026 without an interview: the owner asked for an overnight redesign and said feedback comes in the
> morning. Facts below come from the owner's briefs (research/NIGHT.md, research/reframe.md), the README and the
> reports; lines marked (inferred) are not confirmed by the owner.

## Platform

web

## Users

- People looking at a newly launched Solana token who want to know who bought it in its first minute and whether
  those wallets have shown up together before: researchers and analysts, journalists, listing reviewers, and traders
  doing their own checks (README, submission draft).
- Hackathon judges for CoinGecko's "Long Tail" hackathon, Track 01 (Analytics, Data & Media), who give it about five
  minutes, often from the deployed static site (judge reviews in research/judge-round-*.md).
- (inferred) Most visitors arrive with one token address in hand, or from a shared link to one token's result.

## Product Purpose

See who bought a token's first minute, and where they have shown up before. Headline (owner, binding): "The
first-minute crowd is the same crowd." The site answers one question per token: "Has this crowd been here before?"
Success: a visitor pastes or picks a token and, in seconds, sees its first-minute buyers, how many are regulars of a
known group, how their buys compare with a typical launch, and the evidence for every number.

## Positioning

The first minute is read from the Solana chain itself (CoinGecko's trade data covers only 24 hours), and every
first-minute buyer is placed against a map of 50,000 tokens linked by shared wallets, so a token's crowd can be traced
to the groups of launches it keeps turning up in. Every number links to the transaction, pool or group behind it.

## Operating Context

- The token check: address in, result card out (first-minute buyers, regulars, buys under $1 against core 1's range,
  launch timeline with replay, buyer list with Solscan links, top traders and holders, name check, reported against
  sellable liquidity, last day with $1+ of trading, share image).
- The map: deck.gl scatter of 50,000 tokens placed by shared wallets; cores (groups), families, colour modes, an age
  filter; a core opens a details panel and a profile page.
- Methods page (plain words, all numbers from the analysis), downloads page (CSV files with notes), wallet pages.
- Static site on Vercel (https://cutouts-henna.vercel.app); a live chain lookup exists for the local server and is
  being prepared as a serverless route. Data snapshot: 2 Dec 2026.

## Capabilities and Constraints

- Next.js 16 static export, deck.gl 9.4 map, no backend for the static site; no API calls or keys in the browser.
- Every number on screen comes from web/lib/facts.json or the built data files and must pass `npm run verify`; never
  type numbers into copy.
- Terminology (owner): "regulars" for recurring wallets; "launch pattern confirmed" badge; cores and families; "sub-cent
  buys"; the dataset sentence "50,000 Solana pools created 7 to 90 days before 2 Dec 2026 that CoinGecko's pool listing
  still returned" with its caveat.
- Wording rules (owner): describe what the numbers show; never "bought crowds", "hired", "fake", "operator", "scam",
  "wash trading", "safe", "unsafe", "avoid", or "buy" as advice; never say a crowd or token "was bought".
- "Data provided by CoinGecko" with a link on every view that shows its data. "Past patterns, not a prediction or a
  recommendation." stays.
- The map defaults to all ages with the confirmed cores highlighted (owner, reframe item 3; nine then, 43 since every group was read on 15 Dec).

## Brand Commitments

- Name: Cutouts. Headline "The first-minute crowd is the same crowd." Subline uses audited facts ("One wallet bought
  $0.0047 in the first minute of 67 launches. See who bought a token's first minute, and where they have shown up
  before."). Lookup label "Has this crowd been here before?" (owner, binding copy).
- No logo or visual identity has been committed; the incumbent look is a dark analyst tool the owner called in need of
  "serious work" (owner, 9 Dec).

## Evidence on Hand

Real data only: research/launchmap.md, research/profiles.md, research/mapproof.md, research/reframe.md and the data
files in web/public/data (cores, launches, three example tokens with full first-minute reads, wallet shards). No
testimonials, users, press or partners exist; none may be invented.

## Product Principles

1. One token, one answer: the check comes first; the map is where the answer leads.
2. Every number has its evidence one click away.
3. Describe what was observed; never judge a token or a wallet.
4. Honest about limits: the sample, the snapshot date and what the groups are built from are stated where they matter.

## Accessibility & Inclusion

(inferred) WCAG 2.1 AA as the floor: keyboard access to the check, map controls and panels; text contrast; reduced
motion respected (the replay already has a step control).
