// Everything the video shows that comes from the site: the takes' logs (scripts/record-raw.mjs), the voiceover's lengths
// and word timings (scripts/tts.py, scripts/words.py), and the data copied by scripts/assets.mjs and scripts/map-data.py.
import homeTake from "../public/data/home.json";
import resultTake from "../public/data/result.json";
import fundingTake from "../public/data/funding.json";
import mapTake from "../public/data/map.json";
import groupTake from "../public/data/group.json";
import liveTake from "../public/data/live.json";
import vo from "../public/data/vo.json";
import voWords from "../public/data/vo-words.json";
import figures from "../public/data/figures.json";
import bubblesPort from "../public/data/bubbles-port.json";
import bubblesMars from "../public/data/bubbles-mars.json";
import bubblesGoku from "../public/data/bubbles-goku.json";
import helicorder from "../public/data/helicorder.json";
import portTimeline from "../public/data/port-timeline.json";
import mapMeta from "../public/data/map-meta.json";

export type Take = { duration: number; cursor: number[][]; clicks: number[]; keys: number[]; marks: Record<string, number> };
export type Bubbles = { w: number; h: number; nodes: { k: string; r: number; reg?: number; x: number; y: number; n?: number }[]; links: number[][] };

export const TAKES: Record<string, Take> = {
  home: homeTake, result: resultTake, funding: fundingTake, map: mapTake, group: groupTake, live: liveTake,
} as unknown as Record<string, Take>;
export const VO = vo as { lines: Record<string, { file: string; seconds: number; text: string; caption?: string }> };
export const WORDS = voWords as unknown as Record<string, [string, number, number][]>;
export const FIG = figures as unknown as {
  cg_calls: string;
  dataset_tokens: string;
  linked_tokens: string;
  links: string;
  cores: string;
  vol24_stale: string;
  launch_confirmed: string;
  launch_tokens_read: string;
  regular_top_launches: string;
  regular_top_median_buy: string;
  funded_groups: number;
  confirmed_ids: number[];
  funded_ids: number[];
  port: { buyers: number; top_funder_buyers: number };
  mars: { buyers: number; creator_any: number };
  goku: { buyers: number; distinct_funders: number };
};
export const FANS = { port: bubblesPort, mars: bubblesMars, goku: bubblesGoku } as unknown as Record<string, Bubbles>;
export const HELI = helicorder as unknown as { wallet: string; launches: number; rows: { token: string; core: number; t0: number; buys: [number, number, number][] }[] };
export const PORT_TL = portTimeline as unknown as { buyers: number; timeline: [number, number, number][] };
export const MAP = mapMeta as unknown as { count: number; linked: number; every: [number, number, number, number]; palette: string[]; labels: { id: number; x: number; y: number }[]; largest: number; frame: [number, number, number, number] };

/** Seconds into a voiceover line where the first word matching `re` (at or after `after` seconds) starts (0 if none). */
export function wordAt(line: string, re: RegExp, after = 0): number {
  const w = WORDS[line]?.find((x) => x[1] >= after && re.test(x[0]));
  return w ? w[1] : 0;
}
export const num = (n: number) => n.toLocaleString("en-US");
