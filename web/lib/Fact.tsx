// A number from web/lib/facts.json in page text, marked with its key: `npm run verify` checks that every element marked
// data-fact shows exactly that fact, and no longer accepts an untagged number because it appears in some fact's text.
import type React from "react";
import { factText } from "./facts";

export function F({ k }: { k: string }) {
  return <span data-fact={k}>{factText(k) ?? "n/a"}</span>;
}

/** A sentence held as a plain string (also used in page metadata) with each listed fact's text marked where it occurs. */
export function Tagged({ text, keys }: { text: string; keys: string[] }) {
  let parts: (string | React.ReactElement)[] = [text];
  for (const k of keys) {
    const t = factText(k);
    if (!t) continue;
    parts = parts.flatMap((p) => {
      if (typeof p !== "string") return [p];
      const i = p.indexOf(t);
      return i < 0 ? [p] : [p.slice(0, i), <span key={k} data-fact={k}>{t}</span>, p.slice(i + t.length)];
    });
  }
  return <>{parts}</>;
}
