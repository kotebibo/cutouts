// View state kept in the URL hash so a link reopens the same view:
// #x=12.3&y=-4.5&z=2.10&t=<token address>&c=<core id>&s=<sub-core id>&m=<colour mode>&u=1 (unlinked shown)&age=all
// A link with only c=<core id> (the start-here links, /map/#c=3) opens that core; Explorer also applies hash changes.
// (age=recent: tokens 30 days old or less at the pull; without it, or with age=all, the map shows every age)
import type { AgeMode } from "./age";
import type { ColorMode } from "./colors";

export type UrlState = {
  x?: number;
  y?: number;
  z?: number;
  token?: string;
  core?: number;
  sub?: number;
  mode?: ColorMode;
  unlinked?: boolean;
  age?: AgeMode;
};

const MODES: ColorMode[] = ["core", "family", "sub", "hub", "activity"];

export function readUrl(): UrlState {
  if (typeof window === "undefined") return {};
  const p = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const num = (k: string) => {
    const v = p.get(k);
    if (v === null || v === "") return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };
  const m = p.get("m") as ColorMode | null;
  return {
    x: num("x"),
    y: num("y"),
    z: num("z"),
    token: p.get("t") ?? undefined,
    core: num("c"),
    sub: num("s"),
    mode: m && MODES.includes(m) ? m : undefined,
    unlinked: p.get("u") === "1",
    age: p.get("age") === "all" ? "all" : p.get("age") === "recent" ? "recent" : undefined,
  };
}

export function writeUrl(s: UrlState) {
  const p = new URLSearchParams();
  if (s.x !== undefined && s.y !== undefined && s.z !== undefined) {
    p.set("x", s.x.toFixed(2));
    p.set("y", s.y.toFixed(2));
    p.set("z", s.z.toFixed(2));
  }
  if (s.token) p.set("t", s.token);
  if (s.core) p.set("c", String(s.core));
  if (s.sub) p.set("s", String(s.sub));
  if (s.mode && s.mode !== "core") p.set("m", s.mode);
  if (s.unlinked) p.set("u", "1");
  if (s.age === "recent") p.set("age", "recent");
  const hash = p.toString();
  const url = `${window.location.pathname}${window.location.search}${hash ? `#${hash}` : ""}`;
  if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    window.history.replaceState(null, "", url);
  }
}
