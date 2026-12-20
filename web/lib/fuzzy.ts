/* Typo-tolerant matching for medicine names. Pure, unit-tested in fuzzy.test.ts. */

export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Optimal string alignment distance (Levenshtein + swapped neighbours), stopping early above `max`. */
export function editDistance(a: string, b: string, max = 3): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

/** How many typos we forgive: none for very short input, 1 for 4–5 letters, 2 from 6 letters. */
export const allowedTypos = (n: number) => (n < 4 ? 0 : n < 6 ? 1 : 2);

/**
 * Score how well a typed term matches one word of a name (both folded).
 * 3 = word starts with term, 2 = contains it, 1 = close spelling (whole word or its start), 0 = no match.
 */
export function matchWord(term: string, word: string): number {
  if (word.startsWith(term)) return 3;
  if (term.length >= 3 && word.includes(term)) return 2;
  const k = allowedTypos(term.length);
  if (!k) return 0;
  // the typed text may be a misspelled start ("cetiriz") or a misspelled whole word ("cetirizen")
  if (editDistance(term, word.slice(0, term.length), k) <= k) return 1;
  if (editDistance(term, word, k) <= k) return 1;
  return 0;
}

/** Best score of a (possibly multi-word) query against a set of words: every query word must match. */
export function matchWords(query: string, words: string[]): number {
  const parts = fold(query).split(/[^a-z0-9]+/).filter(Boolean);
  if (!parts.length) return 0;
  let total = 3;
  for (const p of parts) {
    let best = 0;
    for (const w of words) {
      best = Math.max(best, matchWord(p, w));
      if (best === 3) break;
    }
    if (!best) return 0;
    total = Math.min(total, best);
  }
  return total;
}

export const wordsOf = (s: string) => fold(s).split(/[^a-z0-9]+/).filter((w) => w.length > 1);

/* Salt words that are not the medicine itself: "cetirizine hydrochloride" → "cetirizine",
   "chlorhydrate de cétirizine" → "cétirizine". Works word by word so accents are kept for display. */
const SALTS = new Set(
  (
    "hydrochloride hcl hydrobromide sodium disodium potassium calcium magnesium sulfate sulphate maleate mesylate besylate " +
    "citrate phosphate acetate tartrate bitartrate succinate fumarate hemifumarate bromide monohydrate dihydrate trihydrate " +
    "hemihydrate anhydrous hyclate propionate dipropionate valerate furoate nitrate lactate gluconate tromethamine mononitrate " +
    "dimesylate hydrate " +
    "chlorhydrate bromhydrate bromure sodique disodique potassique calcique magnesique anhydre"
  ).split(" "),
);
const KEEP_WHOLE = /^(chloride|bicarbonate|carbonate|oxide|hydroxide|iodide|fluoride|chlorure)$/;

/** Plain medicine name from an ingredient string; keeps the original if stripping would leave nothing useful. */
export function baseName(ingredient: string): string {
  const out: string[] = [];
  let afterSalt = false;
  for (const tok of ingredient.trim().split(/\s+/)) {
    const f = fold(tok).replace(/[^a-z']/g, "");
    if (SALTS.has(f)) {
      afterSalt = true;
      continue;
    }
    if (afterSalt && f === "de") {
      afterSalt = false;
      continue;
    }
    if (afterSalt && f.startsWith("d'")) {
      afterSalt = false;
      out.push(tok.slice(2));
      continue;
    }
    afterSalt = false;
    out.push(tok);
  }
  const res = out.join(" ").trim();
  if (res.length < 3 || KEEP_WHOLE.test(fold(res))) return ingredient.trim();
  return res;
}
