# Weekend desk: locked test design

Status: LOCKED on the date of this file's first public commit. No result was computed before that commit.
Any later change goes in the change log at the bottom, with date and reason. Results from changed rules are labelled "exploratory".

All times are New York local time (ET), following its daylight-saving switch.

## 1. The questions

- **Question A (before futures reopen):** at Sunday 18:00, does the direction of a stock token's weekend move predict the direction of the real stock's Monday gap better than dumb guesses?
- **Question B (after futures reopen):** at Sunday 20:00, does the token say anything about the stock that index futures do not already say?
- **Question C (money):** would trading on the token's signal have made money after costs?

## 2. Definitions

- **Friday close:** the stock's official daily closing price on the last trading day before the weekend.
- **Monday open:** the stock's official opening price (09:30 regular session) on the next trading day. If Monday is a market holiday, the next trading day is used.
- **Monday gap:** Monday open / Friday close - 1.
- **Token Friday reference:** close of the token's hourly candle ending Friday 16:00.
- **Token move at a cutoff:** token price at the cutoff / token Friday reference - 1. The token is compared with its own Friday price so that any standing premium or discount cancels out.
- **Cutoff A:** close of the token's hourly candle ending Sunday 18:00.
- **Cutoff B:** close of the token's hourly candle ending Sunday 20:00.
- **Futures move:** ES (S&P 500 futures) price at cutoff B / ES price at Friday 16:00 - 1. ES is used for every stock. No per-stock sensitivity is fitted.
- **Bitcoin move:** BTC price at cutoff A / BTC price at Friday 16:00 - 1.

## 3. Which tokens count

Decided weekend by weekend, using only information available at that weekend's cutoff A:

1. The token is listed in CoinGecko's tokenized-stock data and has a Solana token address.
2. Its underlying is a US-listed stock or ETF with daily price data.
3. It has at least one trade in the hour before cutoff A.
4. Its Solana trading volume from Friday 20:00 to cutoff A is at least $10,000.
5. The underlying has no split or ex-dividend date on the Monday.
6. If several Solana tokens track the same stock, only the one with the highest weekend volume counts.

## 4. Which weekends count

- **Historical set:** every weekend from 4 July 2026 through 28-29 November 2026 that has at least 15 eligible tokens.
- **Live set:** 5-6 December and 12-13 December 2026. Predictions are published before Sunday 21:00. Live results are reported separately and never pooled with the historical set.

## 5. Scoring

- Direction is scored only when the Monday gap is at least 0.5% in either direction. Size comparisons use all rows.
- A token move of exactly zero counts as a miss.

**Question A.** Hit rate = share of scored rows where the sign of the token move at cutoff A equals the sign of the Monday gap. Compared against:
- always guess "up"
- copy the sign of the bitcoin move
- coin flip (50%)

Balanced accuracy (average of the hit rate on up-gaps and on down-gaps) is reported next to every hit rate.

**Question B.** Token extra = token move at cutoff B - futures move. Stock extra = Monday gap - (ES at Monday 09:30 / ES at Friday 16:00 - 1). Hit rate = share of rows where the two have the same sign, scored only when stock extra is at least 0.5% in either direction. Compared against a coin flip. Also reported: hit rate of the futures move alone against the Monday gap.

**Question C.** Rule: at cutoff A, if the token move is +0.5% or more, buy the token; sell at the close of its hourly candle ending Monday 10:00. Long only, because these tokens cannot be sold short. Cost: 0.6% per round trip, fixed. Reported: average return per trade before and after cost, number of trades, worst weekend, and the same rule applied to "buy every eligible token every weekend" as the comparison.

## 6. Statistics and wording

- The weekend is the unit, not the stock. Stocks move together within a weekend.
- 95% ranges come from resampling whole weekends 10,000 times.
- The words "edge" or "predicts" are used only if the low end of the range for (token hit rate - best baseline hit rate) is above zero. Otherwise the result is described as "no detectable advantage".
- Any positive result is called "suggestive", because the sample is roughly 14 weekends.

## 7. Data sources

- Token and bitcoin prices, volumes, pools: CoinGecko API (Analyst plan).
- Stock daily open and close: Alpaca or Yahoo Finance daily bars.
- ES futures hourly bars: Yahoo Finance (unofficial, not back-adjusted).

## 8. Known limits, stated up front

- About 14 usable weekends. A real but small advantage would usually go undetected.
- Hourly candles: the cutoff prices can be up to an hour old for thinly traded tokens.
- ES measures the whole market, not single-stock news.
- From 6 December 2026, US stocks are scheduled to trade overnight from Sunday 21:00. The historical set describes the old schedule. For the live set, the first overnight price is reported as an extra target if the data can be obtained, labelled exploratory.
- The fixed 0.6% cost is an assumption. Pool-based cost estimates, if added, are exploratory.

## 9. Change log

(empty)
