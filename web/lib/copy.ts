import { fact } from "./facts";

// Headings shared by more than one page (owner, 9 Dec).

/** Older check heading, kept for the share image text. */
export const CHECK_HEADING = "Has this crowd been here before?";

/** The landing's headline (owner, 9 Dec); also on the site's default share image. */
export const HEADLINE = "Who bought in the first minute?";
/** The one sentence under it (owner, 9 Dec). */
export const HOME_SENTENCE = "Paste a Solana token. See if its first buyers are regulars.";

/** The map page (app/map/page.tsx); a core opens with #c=<id>, at every token age. */
export const MAP_PATH = "/map/";
export const mapCoreHref = (core: number) => `${MAP_PATH}#c=${core}&age=all`;

/** What the map shows (the map page's sidebar and the landing's map band). */
export const MAP_LEDE = `Each dot is one of ${fact("dataset_tokens")} Solana tokens; tokens sit close when the same wallets trade or hold them.`;

/** The result page of a token (app/token/[address]). */
export const tokenHref = (address: string) => `/token/${address}/`;
