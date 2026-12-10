"use client";

// Funding data for one token, only where its first-minute buyers were traced (no live tracing):
// - web/public/data/token_funding.json (analysis/n20_token_funding.py): the most common first-SOL funder among the buyers,
//   how many buyers it funded, the token's creator and how many buyers it sent SOL to;
// - web/public/data/bubbles/<token>.json (analysis/n21b_bubbles_site.py): the "Who funded them" view, laid out at build time.
import { useEffect, useState } from "react";

export type TokenFunding = {
  core_id: number;
  buyers: number;
  with_funder: number;
  distinct_funders: number;
  top_funder: string | null;
  top_funder_buyers: number;
  creator: string | null;
  creator_any: number;
  creator_first: number;
  /** a "Who funded them" file exists for this token */
  bubbles?: boolean;
};

export type BubbleNode = {
  /** b: a first-minute buyer, f: a funder of 2 or more of them, c: the token's creator */
  k: "b" | "f" | "c";
  id: string;
  x: number;
  y: number;
  r: number;
  /** buyers: regular of a confirmed group */
  reg?: boolean;
  /** buyers: first-minute buy in USD (sum of its buys) */
  usd?: number | null;
  /** funders and the creator: buyers here it funded (first SOL) or sent SOL to */
  n?: number;
  /** funders: regulars among those buyers */
  nreg?: number;
  /** funders: regulars it funded across all traced tokens */
  regAll?: number;
  /** the creator also funded (first SOL) this many buyers here */
  first?: number;
  /** funders: this funder was itself sent SOL by the token's creator (in its first 25 transactions) */
  fromCreator?: boolean;
};

export type BubbleFile = {
  token: string;
  buyers: number;
  distinct_funders: number;
  funders_drawn: number;
  funders_single: number;
  no_funder: number;
  top_funder_buyers: number;
  creator_any: number;
  caption: string;
  w: number;
  h: number;
  nodes: BubbleNode[];
  /** [buyer index, funder or creator index] */
  links: [number, number][];
};

type FundingFile = { first_transactions: number; tokens: Record<string, TokenFunding> };

let fileP: Promise<FundingFile | null> | null = null;
function loadFunding(): Promise<FundingFile | null> {
  if (!fileP) {
    fileP = fetch("/data/token_funding.json")
      .then((r) => (r.ok ? (r.json() as Promise<FundingFile>) : null))
      .catch(() => null);
  }
  return fileP;
}

export function useFunding(token: string): { funding: TokenFunding | null; bubbles: BubbleFile | null } {
  const [got, setGot] = useState<{ token: string; funding: TokenFunding | null; bubbles: BubbleFile | null } | null>(null);
  useEffect(() => {
    let live = true;
    (async () => {
      const f = (await loadFunding())?.tokens[token] ?? null;
      let b: BubbleFile | null = null;
      if (f?.bubbles) {
        b = await fetch(`/data/bubbles/${token}.json`)
          .then((r) => (r.ok ? (r.json() as Promise<BubbleFile>) : null))
          .catch(() => null);
      }
      if (live) setGot({ token, funding: f, bubbles: b });
    })();
    return () => {
      live = false;
    };
  }, [token]);
  return got && got.token === token ? { funding: got.funding, bubbles: got.bubbles } : { funding: null, bubbles: null };
}
