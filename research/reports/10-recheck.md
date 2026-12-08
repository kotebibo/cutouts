WEB SEARCH FAILED after 14 successful searches

# Prior-art recheck: Callout Receipts

Idea:
Callout Receipts (Track 01 Analytics, Data & Media). For memecoin traders deciding which Pump.fun callers to follow, it shows each caller's record as a follower would have lived it: the result of buying 1, 5 or 15 minutes after each call, after price impact, and whether the caller's own wallet sold into that buying. The aim is to let traders choose callers on follower results instead of reward-leaderboard rank.

Web search status:
- The test search ("CoinGecko API Solana") worked and returned CoinGecko's Solana API page plus news from 17 Nov 2026 that the Solana Foundation backs CoinGecko.
- 14 web searches succeeded, counting the test search.
- The 15th and 16th searches failed. The tool said the session's web search budget was used up (200 calls shared by all agents in the session). I stopped searching at that point, as instructed.
- Because of that, three things were never searched: CoinGecko's own tutorials and Builder Kit, the big tools one by one (Jupiter, Birdeye, DexScreener, GeckoTerminal, Phantom, Solscan, Step Finance, RugCheck, Squads), and the same-hackathon check on X and GitHub.
- The verdict below is based on an incomplete search.

Gate verdict: PARTIAL (based on an incomplete search)

No live product I found does the whole job. None of them reports what a follower got when buying 1, 5 or 15 minutes after a Pump.fun callout, after price impact, next to whether the caller's own wallet sold into that buying. Several things are close:

- **Pump.fun itself.** It changed Callout Rewards on 10 Oct 2026 so that payouts "track whether followers actually benefited from a recommendation." This weakens the idea's framing of "follower results instead of reward-leaderboard rank": Pump.fun now says its reward rank already includes follower benefit. However, the method is not published, and I found no public per-caller display of follower results.
- **TrenchLens.** It runs simulated copy-trade wallets that follow each KOL's calls. This is a follower-side simulation, but it covers X-style KOL posts, not Pump.fun callouts. It does not mention entry delay, price impact or caller selling, and it currently shows 0 KOL profiles.
- **Kaizen KOL Intelligence.** It tracks each KOL's calls with win rate, verified PnL, "time to dump" and a backtesting strategy builder. Follower wallet buy/sell data is listed as "coming soon".
- **Corvus.** It ranks Telegram callers by win rate and ROI, measured from the market cap at the time of the call.
- **PhineasSOL on Gate.com.** In posts dated 26 Aug and 15 Sep 2026, this user took the top 50 Pump.fun callers ranked by all-time earnings and re-ranked them by the average return of their last 100 calls. That is the same "results instead of reward rank" idea, done once by hand, with no stated delay, price impact or caller-selling check.

**Single clearest difference:** each call would get a receipt with two things the others lack:
1. A delayed, impact-adjusted follower entry. Every product above measures from the call price or market cap, or from the KOL's own trades.
2. A flag showing whether the caller's wallet sold into follower buying. MadeOnSol describes this "buy-post-dump" pattern in words only and reports no count or rate.

**Would a user notice it in 10 seconds?**
- The caller-sold flag on each call: probably yes. It is a visible, binary marker that no leaderboard I found shows.
- The 1, 5 and 15 minute after-impact numbers: probably not. On screen they look like another ROI column unless they appear next to the call-price ROI or Pump.fun's reward rank.

## Closest existing things

| Name | URL | What it does | What it lacks compared with this idea |
|---|---|---|---|
| Pump.fun Callout Rewards (as reported by Crypto Briefing, 10 Oct 2026) | https://cryptobriefing.com/pump-fun-callout-rewards-follower-profits/ | From the 10 Oct 2026 payout, rewards "track whether followers actually benefited from a recommendation". Low-cap callouts are rewarded at a reduced rate, and high-frequency callers were cut back on 4 Oct. Free and built into Pump.fun. Solana. | The method is not published ("has not published its exact methodology") and can change without notice. The article mentions no public per-caller follower PnL, no delayed-entry or price-impact numbers, and no display of caller selling. Historical leaderboard data does not reflect the new algorithm. |
| TrenchLens (Call Trail and /kols pages) | https://trenchlens.pages.dev/call-trail and https://trenchlens.pages.dev/kols | Call Trail plots posts from a whitelist of 64 KOL handles on a token's chart: green dot for a call near the bottom, red dot for a call at the top ("exit liquidity"). The /kols page lists a "Pre-Mig %", an alpha score, "Copy-trade wallets (180d)" (simulated equal-size wallets following each KOL's calls, ranked by median return) and a 60-day hit rate. Marked v0.1 and "personal alpha tool". No date or price shown. | It covers KOL posts (the platform is not named; nothing about Pump.fun callouts). It does not mention a 1, 5 or 15 minute entry delay, price impact, or whether the KOL wallet sold. The /kols page currently shows 0 KOL profiles. No CoinGecko use is mentioned. Maintenance status is unknown. |
| Kaizen Labs KOL Intelligence | https://kaizen-labs.gitbook.io/kaizen-labs-docs/platform-overview/kol-intelligence | Live features: per-KOL call tracking with win rate, average X, "verified PnL", counts of 3x to 100x calls, time to ATH, "time to dump", and a strategy builder with backtests and equity curves. "Coming soon": Community Buy Data (follower wallets, sniper vs. holder split, buy/sell and PnL). | It does not say whether the metrics come from the KOL's trades or from follower outcomes. It does not mention delayed-entry simulation, slippage or price impact, or detecting the KOL selling into followers. Solana coverage is listed only under a "coming soon" item. No price or date is shown. |
| Corvus (from its help-center docs) | https://help.mindgains.trade/tracking-telegram-caller-performance-sc0n8 | A Telegram caller leaderboard by win rate, average ROI and call count, with 24H, 7D and 30D tabs. Calls are shown as "Called @ MC -> Current MC". Free users see the top 5; Pro gets the full board and alerts. | It covers Telegram calls only, not Pump.fun callouts. It measures from the market cap at the time of the call, with no delayed entry, slippage or caller-wallet selling. The chain is not named. No date is shown. |
| PhineasSOL re-ranking of the top 50 Pump.fun callers (Gate.com posts) | https://www.gate.com/profile/PhineasSOL | Posts from 26 Aug 2026 and 15 Sep 2026 that re-rank the top 50 Pump.fun callers (ranked by all-time earnings) by the average return of their last 100 calls, showing how many places each caller moved. | It is a one-off manual analysis, not a product. It states no entry delay, price impact or caller-selling check, and links no tool. |
| MadeOnSol (KOL Tracker and blog) | https://madeonsol.com/blog/what-is-a-kol-in-crypto and https://madeonsol.com/blog/how-to-evaluate-solana-signal-callers-win-rate-roi | KOL wallet tracking for over 1,000 named Solana KOL wallets: win rate, PnL, hold time, profit factor, and an API. The blog describes the "buy-post-dump" pattern in words. Blog posts dated May/June 2026, updated 15 Sep 2026. | It measures the KOL wallets' own trades, not follower outcomes. It does not measure 1, 5 or 15 minute delayed entries, slippage or price impact. It gives no count or rate of KOLs selling into follower demand. It does not link KOL wallets to Pump.fun callouts. |
| Light Terminal (as described in MadeOnSol's review) | https://madeonsol.com/blog/light-terminal-review-social-trading-solana | A Solana social-trading platform. Creators publish strategy cards that followers can copy automatically. Its leaderboard shows win rate, ROI, followers and consistency, "derived from on-chain activity". Review dated 26 May 2026, updated 30 Sep 2026. | It does not say whether scores come from the creator's trades or from follower outcomes. It has no delay, price-impact or creator-selling metric. It covers its own creators, not Pump.fun callers. |
| Kolscan / Solana Tracker KOL leaderboard (as described by Kalkine Media, 16 Jul 2026) | https://kalkinemedia.com/education/guides/kolscan-how-solanas-smart-money-gets-ranked | Ranks Solana KOL wallets by realized PnL, win rate, ROI and trade count, over windows from 1 day to all time. The article says Pump.fun bought the original kolscan.io in mid-2025 (single source). | It ranks the KOLs' own trading, not follower outcomes. It has no delayed-entry returns and no post-call sell tracking. The article itself notes that copying from a feed means entering later at a different price. |

## Same-hackathon entries found

Not searched. The web search budget ran out before I reached this step, so none of these searches was run and X was never searched:
- X: "Long Tail hackathon" Pump.fun caller (since 1 Dec 2026)
- X: "CoinGecko hackathon" callouts / KOL caller (since 1 Dec 2026)
- X: "#LongTail" caller follower (since 1 Dec 2026)
- GitHub: "Long Tail hackathon" / "CoinGecko hackathon" caller / callout (repos since 1 Dec 2026)

Status: unknown. This is not a "none found" result.

## Searches run

These are the 14 successful web searches, with what each returned.
1. **CoinGecko API Solana** (test): CoinGecko's Solana API page, a changelog entry, third-party skill guides, and news from 17 Nov 2026 that the Solana Foundation backs CoinGecko. No prior art.
2. **Pump.fun callers leaderboard rewards**: News on Pump.fun Callout Rewards. Protos reports about $700K paid to callers of mostly tiny tokens. Crypto Briefing reports the 10 Oct 2026 change tying rewards to follower profits. I opened the Crypto Briefing article.
3. **memecoin caller tracker win rate telegram calls performance solana**: The MadeOnSol guide on evaluating callers (opened), Corvus help docs (opened through a redirect), a TraderRanker beta page (not opened; the summary called its numbers placeholder data), Telegram channels, and an Apify launch tracker.
4. **KOL wallet tracker solana did the caller sell after calling**: MadeOnSol KOL Tracker, the KOL API blog and the "Do KOL calls actually make money?" post (opened), Solana Tracker KOL docs, and Moby's KOL tracker page. None matched a post to the caller's later sale.
5. **pump.fun callouts follower PnL dashboard tool caller analytics**: Callouts launch coverage (January 2026; one call per 6 hours; global leaderboard), the PhineasSOL Gate.com profile, and Bitquery Dexrabbit pages. No caller follower-PnL dashboard found.
6. **Corvus telegram caller leaderboard solana win rate ROI**: Corvus help docs, a MadeOnSol wallet leaderboard API post, the Sect Bot leaderboards gitbook, and Telegram channels. No Solana-specific version of Corvus confirmed.
7. **backtest following crypto calls delayed entry 5 minutes slippage caller dumped on followers**: Generic backtesting articles (HackerNoon, Buildix, dev.to, TradingView). No study of caller dumping on followers or of delayed follower entry on memecoin calls.
8. **"callouts" pump.fun leaderboard caller stats followers profit how ranking works 2026**: Callouts launch news and the PhineasSOL posts. No official scoring documentation found.
9. **github pump.fun callouts caller performance tracker**: The GitHub repo nirholas/pumpkit, with a group call-tracking bot with leaderboards and PNL cards (not opened, unverified), plus news articles. No repo specifically about Pump.fun callouts follower outcomes.
10. **github telegram crypto call channel tracker solana memecoin calls ROI bot**: The GitHub repos Sycosmile/Daemonbot (group call leaderboard, ATH multipliers) and nirholas/pumpkit, plus several Solana Telegram alert or wallet bots. None opened, all unverified. None was described as doing delayed follower entry or caller selling.
11. **which crypto callers actually make followers money tool shows follower returns not caller returns**: AlphaBotCalls (a caller reputation bot; win/loss/rug categories), Cryptify AI, a wallet-finder tutorial, and Sorsa MCP. None opened. None was described as computing follower returns.
12. **Colosseum hackathon KOL caller accountability onchain track record shill dump project**: TrenchLens Call Trail (opened), Kaizen KOL Intelligence (opened), SolSignal (Colosseum Agent Hackathon; verifiable AI-agent trading calls; not opened), DevCred (Colosseum; developer reputation; not relevant). No Colosseum project on caller follower outcomes found.
13. **Superteam Earn hackathon winner KOL call tracker memecoin influencer scorecard**: Xfinder (HackQuest; AI KOL ranking from Twitter data), Fantasy KOL (Devfolio; drafts KOL wallets scored on onchain PnL), PumpKit (Devfolio), Superteam Earn listings (Bubblemaps top traders, a Solscan monitoring hackathon), and a dev.to post on MemeScan. None opened. No Superteam winners list found. None was described as measuring follower outcomes.
14. **kolscan KOL leaderboard solana influencer sells after tweet**: The Kalkine Kolscan guide (opened), Solana Tracker leaderboard docs, a Blockchain.news anecdote (March 2025) about KOLs dumping about a minute after tweeting, and MadeOnSol pages. No tool linking a tweet or call to a later sale.

These two searches failed with "web search budget is used up":
15. CoinGecko API tutorial track KOL calls telegram signals onchain DEX token performance
16. memecoin call "exit liquidity" checker caller wallet sold while followers bought tool solana

These pages were opened:
- cryptobriefing.com (Callout Rewards article)
- madeonsol.com: what-is-a-kol-in-crypto, how-to-evaluate-solana-signal-callers-win-rate-roi, light-terminal-review-social-trading-solana
- help.mindgains.trade (Corvus docs; reached through a redirect from mindgains.hc.ferndesk.com)
- gate.com/profile/PhineasSOL
- trenchlens.pages.dev/call-trail and /kols
- kaizen-labs.gitbook.io KOL Intelligence
- kalkinemedia.com Kolscan guide

## What you could not verify

- **CoinGecko tutorials and Builder Kit.** Not searched (budget ran out), so I cannot rule out a CoinGecko tutorial that tracks callers or KOL calls.
- **Big existing tools.** Jupiter, Birdeye, DexScreener, GeckoTerminal, Phantom, Solscan, Step Finance, RugCheck and Squads were not searched one by one. Their caller or KOL features are unchecked.
- **Same-hackathon entries.** X and GitHub were not searched for "Long Tail hackathon", "CoinGecko hackathon" or "#LongTail". Status unknown.
- **Pump.fun's own app.** I did not open pump.fun. I don't know whether the app now shows per-caller follower PnL or follower outcomes on the caller leaderboard, which would be the strongest possible EXISTS match. I also don't know how the post-10 Oct reward formula measures follower benefit.
- **Kolscan ownership.** "Pump.fun bought kolscan.io in mid-2025" comes from a single source (Kalkine) and is unverified. If true, Pump.fun holds KOL wallet data that could link callers to their sells.
- **GitHub repos.** nirholas/pumpkit and Sycosmile/Daemonbot were not opened. What they do and how recently they were updated is unverified.
- **Other unopened products.** TraderRanker, AlphaBotCalls, Xfinder, Fantasy KOL, SolSignal, Solana Tracker's KOL API, Moby's KOL tracker, Sect Bot leaderboards and the MadeOnSol KOL Tracker page itself were not opened. All are unverified and not counted.
- **Pricing and maintenance.** Corvus has a free top-5 view and a paid Pro tier. TrenchLens and Kaizen show no prices. Last-update dates were not visible for Corvus, TrenchLens or Kaizen.
