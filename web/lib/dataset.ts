// How the dataset is described on the site (meta description, sidebar, landing). The README uses the same two
// sentences; keep them in step when the wording changes. Numbers come from facts.json and lib/rules.ts.
import { fact } from "./facts";
import { PULL_DATE_TEXT, SAMPLE_MAX_DAYS, SAMPLE_MIN_DAYS, SKEW_AGE_FROM_DAYS } from "./rules";

export const SITE_NAME = "Cutouts";

/** The one-line description of the site (owner, 9 Dec): used in metadata, the landing lede and the site image. */
export const SITE_DESCRIPTION = `Same wallets, different tokens: ${fact("dataset_tokens")} Solana tokens placed by the wallets they share, and who bought each token's first minute.`;

export const DATASET_DESC = `${fact("dataset_tokens")} Solana pools created ${SAMPLE_MIN_DAYS} to ${SAMPLE_MAX_DAYS} days before ${PULL_DATE_TEXT} that CoinGecko's pool listing still returned`;

export const DATASET_CAVEAT = `Pools with no recent trades drop out of the listing, so tokens that stopped trading long ago are under-represented and those aged ${SKEW_AGE_FROM_DAYS} to ${SAMPLE_MAX_DAYS} days are over-represented.`;

export const DISCLAIMER = "Past patterns, not a prediction or a recommendation.";

export const COINGECKO_URL = "https://www.coingecko.com";
export const ATTRIBUTION = "Data provided by CoinGecko";
