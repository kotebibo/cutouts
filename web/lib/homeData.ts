// Home's first paint, read at build time (owner, 15 Dec 2026: the example buttons and Port's album page are in the static
// HTML, so they show without waiting for a data fetch). The same files the browser would otherwise fetch:
//   public/data/lookup_examples.json   the saved examples (names, first-minute buyers, regulars, group, badge)
//   public/data/token_funding.json     how many buyers got their first SOL from one wallet
//   public/data/token_static/NN.json   one row per first-minute buyer (NN: FNV-1a of the address mod 256)
// Server only: app/page.tsx calls it while the static export is built.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { shardName } from "@/components/lookup/evidence";
import type { ExamplesFile } from "@/components/lookup/types";
import { decodeEntities } from "@/lib/format";
import { FUNDING_SAME_WALLET_MIN } from "@/lib/rules";

export type HomeCell = { got: boolean; t: number };
export type HomeExample = { token: string; name: string };
export type HomeAlbum = {
  token: string;
  name: string;
  coreId: number | null;
  confirmed: boolean;
  buyers: number;
  regulars: number;
  /** buyers whose first SOL came from the token's most common funder, when it funded FUNDING_SAME_WALLET_MIN or more */
  sameWallet: number | null;
  /** one per first-minute buyer, in the order of their first buy; got: a regular of a confirmed group */
  cells: HomeCell[];
};

const DATA = join(process.cwd(), "public", "data");
const read = <T,>(rel: string): T | null => {
  try {
    return JSON.parse(readFileSync(join(DATA, rel), "utf-8")) as T;
  } catch {
    return null;
  }
};

type FundingFile = { tokens: Record<string, { top_funder: string | null; top_funder_buyers: number }> };
type TokenShard = { t: Record<string, [string | null, { b?: unknown[][] } | null]> };

export function homeData(): { examples: HomeExample[]; album: HomeAlbum | null } {
  const ex = read<ExamplesFile>("lookup_examples.json");
  const list = ex?.examples ?? [];
  const examples = list.slice(0, 3).map((e) => ({ token: e.token, name: decodeEntities(e.name || e.symbol || "Example") }));
  const e = list[0];
  const fm = e?.result.first_minute;
  if (!e || !fm || fm.status !== "ok") return { examples, album: null };

  const f = read<FundingFile>("token_funding.json")?.tokens[e.token];
  const sameWallet = f && f.top_funder && f.top_funder_buyers >= FUNDING_SAME_WALLET_MIN ? f.top_funder_buyers : null;

  // the same rows and order as useBuyerCells (components/home/AlbumPage.tsx) reads in the browser
  const rows = read<TokenShard>(`token_static/${shardName(e.token)}.json`)?.t[e.token]?.[1]?.b ?? [];
  const cells = rows
    .map((r) => ({ got: Array.isArray(r[9]) && (r[9] as unknown[]).length > 0, t: Number(r[3]) || 0, w: String(r[0]) }))
    .sort((a, b) => a.t - b.t || (a.w < b.w ? -1 : 1))
    .map(({ got, t }) => ({ got, t }));

  return {
    examples,
    album: {
      token: e.token,
      name: decodeEntities(e.name || e.symbol || "Example"),
      coreId: e.result.dataset.core_id ?? null,
      confirmed: !!e.result.dataset.core_confirmed,
      buyers: Number(fm.buyers),
      regulars: Number(fm.pool_wallets),
      sameWallet,
      cells,
    },
  };
}
