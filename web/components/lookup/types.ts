// Shape of a token lookup result. Made by analysis/lookup.py (live, through GET /api/lookup in web/scripts/serve.mjs),
// by analysis/lookup_examples.py (web/public/data/lookup_examples.json) and, for dataset tokens on a static host,
// rebuilt from web/public/data/lookup_static/NN.json by ./static.ts. Keep in step with analysis/lookup.py (SCHEMA 3; its evidence fields
// first_sig, creator_sell_sig, median_buy_sigs and buyer_list are typed in ./evidence.ts, FirstMinuteEvidence).

/** A confirmed core's wallet pool and how many of the looked-up wallets are in it. */
export type PoolRef = {
  core_id: number;
  wallets: number;
  pool_size?: number | null;
  launches_seen?: number | null;
  /** true when this pool is the core the token itself belongs to (its saved lists helped define the pool) */
  own_core?: boolean;
};

export type FirstMinuteStatus =
  | "ok"
  | "too_large"
  | "no_transactions"
  | "not_a_mint"
  | "first_call_failed"
  | "rpc_error"
  | "rpc_rate_limited"
  | "rpc_cap"
  | "timeout"
  | "too_recent"
  | "not_read";

/** One first-minute buy: [seconds after t0 (0-60), buy size in USD or null, pool core id or 0 for other wallets]. */
export type TimelineBuy = [number, number | null, number];

export type FirstMinute = {
  status: FirstMinuteStatus;
  /** plain sentence when status is not "ok" */
  message?: string;
  source?: "chain" | "saved_chain_read" | "coingecko_trades";
  t0?: string | null;
  t0_epoch?: number | null;
  /** successful first-minute transactions (live chain read only) */
  transactions?: number | null;
  buyers?: number;
  buys?: number;
  /** wallets with at least one first-minute buy under $0.01 */
  sub_cent_buyers?: number | null;
  sub_cent_buys?: number | null;
  median_buy_usd?: number | null;
  share_buys_under_1usd?: number | null;
  /** first-minute buyers that are pool wallets of any confirmed core */
  pool_wallets?: number;
  pool?: PoolRef | null;
  pools?: PoolRef[];
  creator?: string | null;
  /** seconds after t0 of the creator's first sell, when found (may be over 60) */
  creator_sell_s?: number | null;
  creator_buy_usd?: number;
  timeline?: TimelineBuy[];
  note?: string;
};

export type TopList = {
  status: "ok" | "unavailable";
  listed?: number;
  pool_wallets?: number;
  pool?: PoolRef | null;
  message?: string;
};

export type TopLists = {
  status: "ok" | "unavailable";
  source?: "snapshot" | "coingecko";
  as_of?: string;
  message?: string;
  traders?: TopList;
  holders?: TopList;
};

export type NameCheck = {
  status: "ok" | "unavailable";
  source?: "snapshot" | "coingecko";
  /** borrowed: same name/symbol as a listed coin whose Solana address differs (or that lists none);
   *  same_address: the token is that listed coin; no_match: no listed coin with this name or symbol */
  result?: "borrowed" | "same_address" | "no_match";
  field?: "name" | "symbol" | "both" | null;
  coin?: { id?: string | null; name: string | null; symbol: string | null; solana_address: string | null; rank?: number | null } | null;
  message?: string;
};

export type Liquidity = {
  status: "ok" | "unavailable";
  source?: "snapshot" | "coingecko";
  as_of?: string;
  /** USD on the SOL, USDC or USDT side of the main pool (what can be sold into) */
  quote_usd?: number | null;
  quote_token?: "SOL" | "USDC" | "USDT" | null;
  /** the pool's reported liquidity (both sides) */
  reported_usd?: number | null;
  flag?: string | null;
  pool?: string | null;
  message?: string;
};

export type LastDay = {
  status: "ok" | "no_day" | "unavailable";
  source?: "snapshot" | "coingecko";
  as_of?: string;
  /** last UTC day with $1 or more of trading, YYYY-MM-DD */
  day?: string | null;
  message?: string;
};

export type Core1Stats = {
  core_id: number;
  tokens_read: number;
  median_first_minute_buyers: number | null;
  median_buy_usd: number | null;
  share_buys_under_1usd: number | null;
  share_sub_cent_buys: number | null;
  buys: number | null;
};

export type LookupResult = {
  ok: true;
  schema: number;
  token: string;
  generated_at?: string;
  cached?: boolean;
  dataset: {
    in_dataset: boolean;
    core_id: number | null;
    sub_core_id: number | null;
    core_confirmed: boolean;
    snapshot_date: string;
  };
  /** name_masked: the server hid the name and symbol (they hold a slur or explicit term; scripts/mask-names.mjs) */
  token_info: { name: string | null; symbol: string | null; created: string | null; name_masked?: boolean };
  core1: Core1Stats | null;
  notes: string[];
  first_minute: FirstMinute;
  top_lists: TopLists | null;
  name_check: NameCheck | null;
  liquidity: Liquidity | null;
  last_day: LastDay | null;
  rpc_calls?: number;
  cg_calls?: number;
  seconds?: number;
  /** where the result came from in the browser: the live route, the static snapshot files, or a precomputed example */
  origin?: "live" | "static" | "example";
};

export type LookupError = {
  ok: false;
  schema?: number;
  error: string;
  message: string;
  retry_after_s?: number;
};

export type Core1Typical = {
  token: string;
  core_id: number;
  t0_epoch: number;
  buyers: number;
  buys: number;
  median_buy_usd: number | null;
  sub_cent_buys: number | null;
  pool_wallets: number;
  creator_sell_s: number | null;
  timeline: TimelineBuy[];
  picked_by: string;
};

export type ExampleToken = {
  /** older files: the whole chip text */
  label: string;
  /** short plain tag: "pool launch", "borrowed name", "general crowd" */
  tag?: string;
  /** name and symbol as the map ships them (masked at build time); null when masked or missing */
  name?: string | null;
  symbol?: string | null;
  name_masked?: boolean;
  core_id?: number;
  token: string;
  picked_by: string;
  result: LookupResult;
};

export type ExamplesFile = {
  schema: number;
  generated_at: string;
  core1_typical: Core1Typical | null;
  examples: ExampleToken[];
};

/** web/public/data/lookup_random.json (analysis/lookup_index.py): dataset tokens whose first minute was read from the
 *  chain and has at least one buyer other than the creator. */
export type RandomFile = {
  schema: number;
  rule: string;
  min_buyers?: number;
  read_tokens?: number;
  eligible: number;
  tokens: string[];
};
