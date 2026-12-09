import { fact } from "./facts";

// Headings shared by more than one page (owner, 9 Dec).

/** The token check's heading: the landing's check box and the /lookup/ page. */
export const CHECK_HEADING = "Has this crowd been here before?";

/** The landing's headline (owner, 9 Dec); also on the site's default share image. */
export const HEADLINE = "The first-minute crowd is the same crowd.";

/** The map page (app/map/page.tsx); a core opens with #c=<id>, at every token age. */
export const MAP_PATH = "/map/";
export const mapCoreHref = (core: number) => `${MAP_PATH}#c=${core}&age=all`;

/** What the map shows (the map page's sidebar and the landing's map band). */
export const MAP_LEDE = `Each dot is one of ${fact("dataset_tokens")} Solana tokens, and tokens sit close together when the same wallets trade or hold them; wallets seen together across launches of the same core are its regulars.`;
