# Reframe round (9 Dec 2026)

Four items from the owner, before any UI work, in this order. Numbers only. Decisions are logged in BUILDLOG.md
(rows dated 2026-12-09 under "Reframe").

## 1. Framing

One-line description, now the site's description (web/lib/dataset.ts SITE_DESCRIPTION), the landing lede, the page
metadata, the default share image and the README's opening line:

> See which wallets bought in a token's first minute, and where else they have shown up.

Removed: "a check for bought crowds" (README, landing, drafts), "Holder and buy counts can be bought." (methods page),
"the map is the evidence" (landing, methods, lookup page, README). Searched the site source, README files, drafts and
share-image code for "bought crowd", "hired", "fake", "can be bought": 0 occurrences left. The methods page keeps the
bot-check and census sections unchanged.

## 2. Accuracy bugs

(filled when the site agent reports)

## 3. Make it tryable

(filled when the site agent and the hosted-route agent report)

## 4. Before and after the fee

Script: analysis/n15_fee.py; output data/derived/fee.json; raw data data/raw/rpc/fee/.

How each sample was drawn (the same in both periods):
- Periods (UTC days, inclusive): before 20 to 30 Nov 2026 (11 days), after 6 to 8 Dec 2026 (3 days).
- One-minute windows drawn at random, uniformly over the period, without repeats (seeded per group); every token
  creation in a drawn minute is taken until the group's count is reached (the last minute trimmed at random). Every
  launch in a period has the same chance of selection; the drawn minutes are the clusters for the 95% ranges.
- Pump.fun creations: the transactions of Pump.fun's mint-authority account (TSLvdd1pWpHVjahSpsvCXUbgwsL3JAcvokwaKt1eokM),
  which appears only in Pump.fun creations (in a probe, every transaction of that account initialised a mint through
  the Pump.fun program).
- Other launchpad: all transactions of the launchpad program in the drawn minute, keeping those that initialise a mint
  through it. Chosen between Meteora DBC and Raydium LaunchLab by creations in 20 random minutes per period.
- First minute: read with the token check's reader (analysis/lookup.py chain_first_minute) for every token: ascending
  order on the mint, the 60 seconds after the first transaction, creator excluded, the project's buyer and size rules.
  No 2,000-transaction skip (it would drop more of the older, longer-lived launches). A launch whose first minute holds
  more than 1,000 successful transactions is counted as "too large" and left out of the shares.
- Why not CoinGecko's pool listing: it drops pools with no recent trades, and the before-period launches have had 9 to
  19 days to drop out against 1 to 3 days for the after period.

(results filled when the run ends)
