// Reads a JSON array of strings on stdin and writes a JSON array of booleans to stdout:
// true when the string contains a slur or explicit term. Called by build_data.py; it never prints the strings.
//
// Matcher: obscenity's English preset (vendored, see ./vendor/obscenity/SOURCE.md) with its recommended transformers
// (confusable characters, leetspeak, case, repeated letters). Local adjustments for token names, found by checking
// which terms matched in the 2 Dec data:
//  - "$" and "@" are removed before matching. Crypto names use them as cashtags ("$CAT"), and leetspeak would read
//    them as letters ("$CAT" -> "scat", "@@$$" -> "aass").
//  - Numbers standing alone are removed before matching ("455" would read as "ass").
//  - The phrase "scat" is dropped (it matched cat tickers); "anusha" and "okyanus" are whitelisted for "anus".
// Second layer: the LDNOOBW English list (./vendor/ldnoobw/SOURCE.md), matched on whole words only, with a few
// entries skipped (listed in SKIP below and in that SOURCE.md).
import { readFileSync } from "node:fs";
import { DataSet, RegExpMatcher, englishDataset, englishRecommendedTransformers, pattern } from "./vendor/obscenity/dist/index.mjs";

const dataset = new DataSet()
  .addAll(englishDataset)
  .removePhrasesIf((p) => p.metadata?.originalWord === "scat" || p.metadata?.originalWord === "anus")
  .addPhrase((p) =>
    p
      .setMetadata({ originalWord: "anus" })
      .addPattern(pattern`anus`)
      .addWhitelistedTerm("an us")
      .addWhitelistedTerm("tetanus")
      .addWhitelistedTerm("uranus")
      .addWhitelistedTerm("janus")
      .addWhitelistedTerm("manus")
      .addWhitelistedTerm("anusha")
      .addWhitelistedTerm("okyanus"),
  );

const matcher = new RegExpMatcher({ ...dataset.build(), ...englishRecommendedTransformers });

function prepare(s) {
  return s.replace(/[$@]/g, "").replace(/(^|[^\p{L}])\d+(?=$|[^\p{L}])/gu, "$1 ");
}

// Second layer: LDNOOBW English list (vendored, ./vendor/ldnoobw/SOURCE.md), whole words or word runs only.
const SKIP = new Set(["scat", "poof", "big black", "twinkie", "escort", "butt", "viagra"]);
const listFile = new URL("./vendor/ldnoobw/en.txt", import.meta.url);
const entries = readFileSync(listFile, "utf8")
  .split(/\r?\n/)
  .map((w) => w.trim().toLowerCase())
  .filter((w) => w && !SKIP.has(w));
const singleWords = new Set(entries.filter((w) => !w.includes(" ")));
const phrases = entries.filter((w) => w.includes(" ")).map((w) => ` ${w.split(/\s+/).join(" ")} `);

function listMatch(s) {
  const words = s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  if (words.some((w) => singleWords.has(w))) return true;
  const joined = ` ${words.join(" ")} `;
  return phrases.some((p) => joined.includes(p));
}

const isMasked = (s) => typeof s === "string" && s.length > 0 && (matcher.hasMatch(prepare(s)) || listMatch(s));

let input = "";
process.stdin.setEncoding("utf8");
for await (const chunk of process.stdin) input += chunk;
const strings = JSON.parse(input);
if (!Array.isArray(strings)) throw new Error("expected a JSON array of strings");
process.stdout.write(JSON.stringify(strings.map(isMasked)));
