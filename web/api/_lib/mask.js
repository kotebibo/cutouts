// Token names from CoinGecko pass the rule of web/scripts/mask-names.mjs (obscenity's English preset with the same local
// adjustments, then the LDNOOBW English list on whole words). The vendored packages are copied next to this file by
// scripts/assemble-deploy.mjs (./vendor/); when they cannot be loaded, every name is hidden (as serve.mjs does on failure).
const SKIP = new Set(["scat", "poof", "big black", "twinkie", "escort", "butt", "viagra"]);

let ready = null;

async function build() {
  const mod = await import("./vendor/obscenity/dist/index.js");
  const o = mod.default ?? mod;
  const { DataSet, RegExpMatcher, englishDataset, englishRecommendedTransformers, pattern } = o;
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
  const list = (await import("./vendor/ldnoobw-en.js")).default;
  const entries = list.map((w) => String(w).trim().toLowerCase()).filter((w) => w && !SKIP.has(w));
  const singleWords = new Set(entries.filter((w) => !w.includes(" ")));
  const phrases = entries.filter((w) => w.includes(" ")).map((w) => ` ${w.split(/\s+/).join(" ")} `);
  const prepare = (s) => s.replace(/[$@]/g, "").replace(/(^|[^\p{L}])\d+(?=$|[^\p{L}])/gu, "$1 ");
  const listMatch = (s) => {
    const words = s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
    if (words.some((w) => singleWords.has(w))) return true;
    const joined = ` ${words.join(" ")} `;
    return phrases.some((p) => joined.includes(p));
  };
  return (s) => typeof s === "string" && s.length > 0 && (matcher.hasMatch(prepare(s)) || listMatch(s));
}

/** true for each string holding a slur or explicit term; every string true when the matcher cannot be loaded. */
export async function maskedFlags(strings) {
  if (!ready) {
    ready = build();
    ready.catch(() => {
      ready = null;
    });
  }
  try {
    const isMasked = await ready;
    return strings.map((s) => isMasked(s));
  } catch {
    return strings.map(() => true);
  }
}

/** serve.mjs maskResult: name and symbol both dropped when either matches (or when the check fails). */
export async function maskTokenInfo(ti) {
  const vals = [ti.name, ti.symbol].filter((x) => typeof x === "string" && x.length > 0);
  if (!vals.length) return ti;
  const flags = await maskedFlags(vals);
  if (!flags.some(Boolean)) return ti;
  return { ...ti, name: null, symbol: null, name_masked: true };
}
