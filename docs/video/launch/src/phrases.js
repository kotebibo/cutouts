// The subtitles' phrases: each voiceover line as written (vo.json caption: digits, SOL), cut into short phrases, every word
// timed by the transcript's word timings (vo-words.json, scripts/words.py). Shared by the video (src/Captions.tsx) and
// the render script (scripts/render.mjs writes the .srt from the same phrases). Plain JavaScript taking its data as
// arguments, so both can load it.

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * Times each written word from the transcript. The transcript splits some written words ("2,356" is "2" ",356";
 * "long-tail" is "long" "tail"; "MarsCoin" is "Mars" "Coin,") and hears others differently ("3" as "three", "SOL" as
 * "soul"): a written word takes the start of the first transcript word it covers and the end of the last.
 * @param {string} text the line as written
 * @param {[string, number, number][]} words transcript words: [word, start s, end s], line-relative
 * @returns {{ text: string, start: number, end: number }[]}
 */
export function align(text, words) {
  const out = [];
  let j = 0;
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const n = norm(w);
    if (j >= words.length) throw new Error(`no transcript word left for "${w}"`);
    let k = 1;
    // a written word the transcript split in two or three
    if (norm(words[j][0]) !== n) {
      for (let m = 2; m <= 3 && j + m <= words.length; m++) {
        if (words.slice(j, j + m).map((x) => norm(x[0])).join("") === n) {
          k = m;
          break;
        }
      }
    }
    // otherwise one word heard differently ("three" for "3", "soul" for "SOL"): taken one for one
    out.push({ text: w, start: words[j][1], end: words[j + k - 1][2] });
    j += k;
  }
  if (j !== words.length) throw new Error(`${words.length - j} transcript words left over after "${text}"`);
  return out;
}

// words a phrase should not end on ("of | the same wallet")
const WEAK = new Set(["a", "an", "the", "of", "in", "on", "to", "by", "from", "at", "its", "their", "and", "or", "with", "for", "that", "is", "are", "were", "was", "every", "any", "this", "we", "it", "who", "same", "first", "other", "sent"]);

/** Splits one clause into the fewest phrases of at most maxChars, as even as possible, not ending a phrase on a WEAK
 *  word or on a number ("60 | seconds"). */
function splitClause(ws, maxChars) {
  const n = ws.length;
  const txt = (i, j) => ws.slice(i, j).map((w) => w.text).join(" ");
  if (txt(0, n).length <= maxChars) return [ws];
  let k = 0;
  for (let i = 0; i < n; k++) {
    let j = i + 1;
    while (j < n && txt(i, j + 1).length <= maxChars) j++;
    i = j;
  }
  const target = (txt(0, n).length - (k - 1)) / k;
  const cost = (i, j) => {
    const len = txt(i, j).length;
    if (len > maxChars && j - i > 1) return Infinity;
    let c = (len - target) ** 2;
    if (j < n) {
      const last = ws[j - 1].text;
      if (WEAK.has(last.toLowerCase())) c += 400;
      if (/\d$/.test(last)) c += 600;
    }
    return c;
  };
  const dp = Array.from({ length: k + 1 }, () => Array(n + 1).fill(Infinity));
  const back = Array.from({ length: k + 1 }, () => Array(n + 1).fill(-1));
  dp[0][0] = 0;
  for (let m = 1; m <= k; m++) {
    for (let j = m; j <= n; j++) {
      for (let i = m - 1; i < j; i++) {
        const c = dp[m - 1][i] + cost(i, j);
        if (c < dp[m][j]) {
          dp[m][j] = c;
          back[m][j] = i;
        }
      }
    }
  }
  const out = [];
  for (let m = k, j = n; m > 0; m--) {
    const i = back[m][j];
    out.unshift(ws.slice(i, j));
    j = i;
  }
  return out;
}

/**
 * Cuts a line's timed words into phrases of at most maxChars characters (a single longer word stays whole): first into
 * clauses, ending one at a sentence's end or a colon, and at a comma once it holds two words or more; then each clause
 * too long for one phrase into the fewest, most even phrases (splitClause).
 * @param {{ text: string, start: number, end: number }[]} words
 * @param {number} maxChars
 */
export function phrases(words, maxChars) {
  const clauses = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    if (/[.?!:]$/.test(w.text) || (/,$/.test(w.text) && cur.length >= 2)) {
      clauses.push(cur);
      cur = [];
    }
  }
  if (cur.length) clauses.push(cur);
  const out = clauses.flatMap((c) => splitClause(c, maxChars));
  // a lone word after a comma joins the phrase before when the two fit in maxChars + 2 ("…any Solana token, live.")
  for (let i = out.length - 1; i > 0; i--) {
    const prev = out[i - 1];
    const joined = [...prev, ...out[i]].map((w) => w.text).join(" ");
    if (out[i].length === 1 && /,$/.test(prev[prev.length - 1].text) && joined.length <= maxChars + 2) {
      out[i - 1] = [...prev, ...out[i]];
      out.splice(i, 1);
    }
  }
  return out.map((ws) => ({ words: ws, start: ws[0].start, end: ws[ws.length - 1].end, text: ws.map((w) => w.text).join(" ") }));
}

/** Phrase limits: the launch video (1920 wide) and the square clips (1080 wide). */
export const MAX_CHARS = { wide: 38, square: 26 };

/** When phrases show (seconds): a phrase comes `early` before its first word and stays until the next one comes; the
 *  line's last phrase, or one followed by a pause longer than `gap`, stays `hold` after its last word, then fades. */
export const TIMING = { early: 0.08, hold: 0.8, gap: 1.2 };

/**
 * A phrase's time on screen, in seconds into its line: [from, to] (to before the fade).
 * @param {{start: number, end: number}[]} ps the line's phrases
 * @param {number} i
 */
export function phraseSpan(ps, i) {
  const p = ps[i];
  const next = ps[i + 1];
  const to = !next ? p.end + TIMING.hold : next.start - p.end > TIMING.gap ? p.end + TIMING.hold : next.start - TIMING.early;
  return [p.start - TIMING.early, to];
}

/**
 * A line's phrases, ready to show.
 * @param {{lines: Record<string, {text: string, caption?: string}>}} vo
 * @param {Record<string, [string, number, number][]>} voWords
 * @param {string} line
 * @param {number} maxChars
 */
export function linePhrases(vo, voWords, line, maxChars) {
  const l = vo.lines[line];
  return phrases(align(l.caption ?? l.text, voWords[line] ?? []), maxChars);
}
