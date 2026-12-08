You are doing prior-art and feasibility research for one hackathon idea. I am a solo
developer deciding what to build. My biggest risk is building something that already
exists, so your main job is to try hard to find existing versions of this idea. Finding
one is a useful result, not a failure. Do not be encouraging. Report what you find.

HACKATHON CONTEXT
- "Long Tail": a CoinGecko API hackathon on Solana, run on Superteam Earn. Build window
  1-15 Dec 2026. Solo entry, about 10 working evenings available.
- The project must use Solana (onchain data, wallet connect, a transaction, or a Solana
  program) and CoinGecko API data must be a core part of the product.
- Judges score: usefulness for a specific user; CoinGecko data driving the product;
  execution a judge can run from the README; meaningful Solana use; design and a
  3-minute demo.
- Reskinned templates and projects that only mention CoinGecko are not considered.
- Solo developer who builds with AI coding agents. Code volume is NOT a constraint:
  assume a full web app with several features, a backend, and a data pipeline can be
  built in days. Do not shrink an idea or lower a score because it "sounds like a lot
  of code".
- The real constraints are: (1) anything that needs real-world time to pass or data
  that must be collected live, (2) correctness that must be verified by hand,
  (3) access or approvals from third parties, (4) onchain programs that hold user
  funds, (5) data that does not exist or has too little history.
  Judge feasibility only against these five.
  
THE IDEA TO RESEARCH
[paste one idea here: name, track, one-sentence description]

WHAT TO DO, IN ORDER

1. Restate the idea in one sentence as "For [specific user], it does [job], so they can
   [outcome]." If you cannot name a specific user, say so.

2. Prior-art search. Run at least 8 different searches. Cover all of these:
   - live products and websites that do this job
   - GitHub repositories
   - past hackathon winners (Superteam Earn, Colosseum, Solana hackathons)
   - features inside big existing tools (Jupiter, Birdeye, DexScreener, GeckoTerminal,
     CoinGecko itself, Phantom, Solscan, Step Finance, RugCheck, Squads)
   - published studies or blog posts, if the idea is partly research
   - CoinGecko's own tutorials and Builder Kit, since a tutorial copy would be rejected
   Search with different wordings, including the plain description a normal user would
   type, not just my name for the idea.

3. For every match, open the page and record: name, URL, what it does, whether it is
   live and maintained (last update date if visible), whether it is free, whether it
   covers Solana, and exactly what it does NOT do that my idea would.

4. Give a gate verdict, one of:
   - EXISTS: a live product already does the same job for the same user. 
   - PARTIAL: something close exists. State the single clearest difference my version
     would have, and whether a user would notice it in 10 seconds.
   - NONE FOUND: list the searches you ran so I can judge how hard you looked.

5. Data check. Find the specific CoinGecko API endpoints this idea needs, in
   docs.coingecko.com. For each: the endpoint path, what it returns, which plan it
   needs (I have the Analyst plan), and how far back its history goes. Mark each one
   "confirmed in docs" or "could not confirm". You cannot run API calls, so never
   write that something "works".

6. Name the single hardest technical part and the single strongest objection a
   skeptical judge would raise.

7. Suggest a score from 1 to 5 for each line, with one sentence of evidence each:
   Usefulness, Finishability, CoinGecko data at work, Differentiation,
   Solana integration, Demo story, Attention (would someone share a screenshot).
   A score above 3 requires a link or a specific finding. Without proof, give 3 or less.

RULES
- Only cite URLs you opened in this session. Never write a URL from memory.
- If you are not sure something exists, say "unverified" and do not count it.
- If a search returns nothing, say so. Do not fill gaps with plausible guesses.
- Dates matter: today is 2 December 2026. Prefer sources from 2026.
- Do not suggest new ideas or improvements. Research this one only.

OUTPUT FORMAT
Idea: 
One-sentence restatement:
Gate verdict: EXISTS / PARTIAL / NONE FOUND
Closest existing things (table: name | URL | what it does | what it lacks):
Searches run:
CoinGecko endpoints (table: endpoint | returns | plan | history | confirmed?):
Hardest part:
Strongest objection:
Suggested scores (table: criterion | score | evidence):
What you could not verify: