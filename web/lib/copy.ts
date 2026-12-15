import { fact } from "./facts";

// Headings shared by more than one page (owner, 9 Dec).

/** Older check heading, kept for the share image text. */
export const CHECK_HEADING = "Has this crowd been here before?";

/** The landing's headline (owner, 15 Dec: lead with the map); also on the site's default share image. */
export const HEADLINE = "Same wallets. Different tokens.";
/** The one sentence under it. */
export const HOME_SENTENCE = `${fact("dataset_tokens")} Solana tokens, placed by the wallets they share.`;
/** The token check on the landing, under the map. */
export const CHECK_TITLE = "Check a token";
export const CHECK_SENTENCE = "Paste any Solana token. See who bought it in its first minute, and where those wallets show up on the map.";

/** The map page (app/map/page.tsx); a core opens with #c=<id>, at every token age. */
export const MAP_PATH = "/map/";
export const mapCoreHref = (core: number) => `${MAP_PATH}#c=${core}&age=all`;

/** What the map shows (the map page's sidebar and the landing's map band). */
export const MAP_LEDE = `Each dot is one of ${fact("dataset_tokens")} Solana tokens; tokens sit close when the same wallets trade or hold them.`;

/** The result page of a token (app/token/[address]). */
export const tokenHref = (address: string) => `/token/${address}/`;
