/* Safety check for AI-written patient notes. Pure functions, unit-tested in note-check.test.ts.
   Rule: the model gives the numbers, the AI only writes the words. Any number the AI writes must
   already be in the facts we gave it, and it must never tell people to stockpile. */

/** Numbers in a text: 800, 7.5, 7,5, 2026-12-01 → [800, 7.5, 7.5, 2026, 12, 1]. Normalised as strings. */
export function numbersIn(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\d+(?:[.,]\d+)?/g)) {
    // "7,5" (French decimal) and "7.5" are the same number; "01" and "1" too.
    const n = Number(m[0].replace(",", "."));
    if (Number.isFinite(n)) out.push(String(n));
  }
  return out;
}

/** Phone numbers every note may mention. */
export const ALWAYS_ALLOWED = ["811", "911"];

/** Words that tell people to buy extra. Matched on accent-folded, lower-case text. */
export const BLOCKED = [
  // English
  "stockpile",
  "stock up",
  "stocking up",
  "buy extra",
  "buy more",
  "extra supply",
  "extra supplies",
  "hoard",
  "fill early",
  "refill early",
  "get extra",
  "before it runs out everywhere",
  // French (accents folded)
  "faire des reserves",
  "faire des provisions",
  "provisions",
  "stocker",
  "acheter plus",
  "acheter davantage",
  "en acheter davantage",
  "accumuler",
  "renouveler plus tot",
  "renouveler a l'avance",
];

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’`]/g, "'")
    .toLowerCase();

/** Phrases that say NOT to buy extra are fine: "no need to buy extra", "pas besoin d'en acheter plus". */
const NEGATION = /(?:^|[^a-z])(?:(?:no need to|don't|do not|never|not|no reason to|pas besoin|inutile|ne|sans)(?:[^a-z]|$)|n')/;

function blockedHits(text: string): string[] {
  const t = fold(text);
  const hits: string[] = [];
  for (const word of BLOCKED) {
    let i = t.indexOf(word);
    while (i !== -1) {
      const before = t.slice(Math.max(0, i - 24), i);
      if (!NEGATION.test(before)) {
        hits.push(word);
        break;
      }
      i = t.indexOf(word, i + 1);
    }
  }
  return hits;
}

export type CheckResult = { ok: true } | { ok: false; problems: string[] };

/** facts: every string we gave the AI (names, strengths, dates as written). */
/** Length limit grows with the facts (some vaccines list 20 ingredients). */
export function checkNote(text: string, facts: string[], maxChars = 1000 + facts.join("").length): CheckResult {
  const problems: string[] = [];
  if (!text.trim()) problems.push("empty");
  if (text.length > maxChars) problems.push(`too long (${text.length} chars)`);

  const allowed = new Set([...ALWAYS_ALLOWED, ...facts.flatMap(numbersIn)]);
  const bad = [...new Set(numbersIn(text).filter((n) => !allowed.has(n)))];
  if (bad.length) problems.push(`numbers not in the facts: ${bad.join(", ")}`);

  const hits = blockedHits(text);
  if (hits.length) problems.push(`stockpiling words: ${hits.join(", ")}`);

  if (/%/.test(text) && !facts.some((f) => f.includes("%"))) problems.push("percent sign (risk scores are not for patients)");

  return problems.length ? { ok: false, problems } : { ok: true };
}
