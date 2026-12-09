// Settings of the hosted lookup. Every value that changes behaviour comes from an environment variable; keys are read
// here only and are never logged, echoed or written.
//
//   SOLANA_RPC_URL                 RPC endpoint with its key (Helius: getTransactionsForAddress)       required
//   COINGECKO_API_KEY              CoinGecko Pro key (x-cg-pro-api-key)                                  required
//   DAILY_RPC_CAP                  RPC calls per UTC day, every HTTP attempt counted (default 5,000; 0 = turned off)
//   DAILY_CG_CAP                   CoinGecko calls per UTC day (default 1,000)
//   LOOKUP_VISITOR_LIMIT           uncached lookups per visitor per window (default 5)
//   LOOKUP_VISITOR_WINDOW_S        the window in seconds (default 600)
//   UPSTASH_REDIS_REST_URL/_TOKEN  shared limits and result cache (Upstash REST); the Vercel Marketplace store sets
//   KV_REST_API_URL/_TOKEN         these two instead, and either pair is accepted
//   STATIC_ORIGIN                  where the site's static files are read from (default: the production domain on
//                                  Vercel, else the request's own host); tests point it at a local server
export const SCHEMA = 3;
export const WINDOW_S = 60;
export const MAX_TXS = 1000;
export const SUB_CENT = 0.01;
export const DEADLINE_MS = 25_000; // analysis/lookup.py DEADLINE_S
export const HARD_TIMEOUT_MS = 45_000; // the whole request (the function's maxDuration is 60 s)
export const RPC_REQUEST_TIMEOUT_MS = 15_000;
export const RPC_GAP_MS = 200; // 5 calls/s per lookup, as lookup.py's shared rate
export const RPC_PARALLEL = 5;
export const CG_BASE = "https://pro-api.coingecko.com/api/v3";
export const CG_TIMEOUT_MS = 15_000;
export const CG_GAP_MS = 250;
export const CG_TTL_S = 6 * 3600;
export const RESULT_TTL_S = 86_400;
export const CACHE_OK = "public, s-maxage=86400";

function int(v, dflt, min = 0) {
  if (v === undefined || v === null || String(v).trim() === "") return dflt;
  const n = Number(String(v).replace(/[,_\s]/g, ""));
  return Number.isFinite(n) && n >= min ? Math.floor(n) : dflt;
}

/** Read on every request, so a test can change the environment between calls. */
export function settings(env = process.env) {
  const redisUrl = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL || "";
  const redisToken = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN || "";
  return {
    rpcUrl: env.SOLANA_RPC_URL || "",
    cgKey: env.COINGECKO_API_KEY || "",
    dailyRpcCap: int(env.DAILY_RPC_CAP, 5000),
    dailyCgCap: int(env.DAILY_CG_CAP, 1000),
    visitorLimit: int(env.LOOKUP_VISITOR_LIMIT, 5, 1),
    visitorWindowS: int(env.LOOKUP_VISITOR_WINDOW_S, 600, 1),
    // https only, except a local test server (scripts/test-hosted-lookup.mjs runs a stand-in Upstash on 127.0.0.1)
    redisUrl: /^https:\/\/|^http:\/\/127\.0\.0\.1(:\d+)?(\/|$)/.test(redisUrl) ? redisUrl.replace(/\/+$/, "") : "",
    redisToken,
    staticOrigin: env.STATIC_ORIGIN || "",
    vercelEnv: env.VERCEL_ENV || "",
    productionHost: env.VERCEL_PROJECT_PRODUCTION_URL || "",
  };
}

/** Which required keys are missing (names only). */
export function missingKeys(s) {
  const out = [];
  if (!/^https?:\/\//.test(s.rpcUrl)) out.push("SOLANA_RPC_URL");
  if (!s.cgKey) out.push("COINGECKO_API_KEY");
  return out;
}

/** Plain messages (analysis/lookup.py MSG; the two budget messages speak of the hosted daily limits). */
export const MSG = {
  invalid_address: "This is not a Solana address (base58, 32 to 44 characters, 32 bytes).",
  too_large: "This token's first minute holds more than 1,000 transactions; the lookup reads at most 1,000.",
  no_transactions: "The chain shows no transactions for this address.",
  not_a_mint: "This address is a Solana account but not a token mint, so it has no launch to read.",
  first_call_failed:
    "The chain read could not list this token's first transactions (the RPC provider returned an error). This can happen for addresses with very long histories.",
  rpc_error: "The chain read stopped part way (the RPC provider returned errors), so the first minute is not shown.",
  rpc_rate_limited: "The RPC provider is rate-limiting requests right now; try again in a few minutes.",
  rpc_cap: "The live lookup reached today's limit of chain calls part way through this read, so the first minute is not shown.",
  timeout: "The chain read took too long and was stopped.",
  too_recent: "This token is less than 90 seconds old, so its first minute is not over (or not final) yet. Try again in a minute.",
  not_read_static: "This token's first minute was not read from the chain in the saved sample.",
  cg_not_listed: "CoinGecko lists no pools for this token.",
  cg_failed: "CoinGecko data could not be fetched right now.",
  cg_cap: "The live lookup has reached today's limit of CoinGecko calls.",
  no_list: "No saved list for this token.",
  daily_cap: "The live lookup has reached today's limit; tokens in the dataset are still answered from the snapshot.",
};
