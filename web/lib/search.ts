import "server-only";
import { getAllDrugs, type Drug } from "./data";
import { baseName, fold, matchWords, wordsOf } from "./fuzzy";
import { nice, type Lang } from "./i18n";

/* Suggestions as you type, grouped by medicine ("Cetirizine", 29 products) and by brand ("Reactine").
   Typos are forgiven (see fuzzy.ts), so "cetirizen" still finds cetirizine. */

type Medicine = { key: string; en: string; fr: string; words: string[]; products: number; short: number; brands: Map<string, number> };
type Brand = { key: string; label: string; medicine: Medicine; words: string[]; products: number };

const uniq = (xs: string[]) => [...new Set(xs)];

function medicineNames(d: Drug) {
  const en = uniq(d.molecule.split("+").map((p) => baseName(p.toLowerCase()))).join(" + ");
  const fr = uniq(
    (d.ingredients_fr ?? d.molecule)
      .split(/;|\+/)
      .map((p) => baseName(p.replace(/\(.*?\)/g, "").trim().toLowerCase()))
      .filter(Boolean),
  ).join(" + ");
  return { en, fr: fr || en };
}

/** "REACTINE 20 MG TABLET" → "Reactine": the brand up to the first word with a number. */
function brandStem(brand: string) {
  const out: string[] = [];
  for (const w of brand.split(/\s+/)) {
    if (/\d/.test(w)) break;
    out.push(w);
  }
  return nice(out.join(" ") || brand);
}

let index: { meds: Medicine[]; brands: Brand[]; drugWords: Map<string, string[]>; vocab: string[] } | null = null;

function build() {
  if (index) return index;
  const meds = new Map<string, Medicine>();
  const brands = new Map<string, Brand>();
  const drugWords = new Map<string, string[]>();
  for (const d of getAllDrugs()) {
    const n = medicineNames(d);
    const key = fold(n.en);
    let m = meds.get(key);
    if (!m) {
      m = { key, en: nice(n.en), fr: nice(n.fr), words: uniq([...wordsOf(n.en), ...wordsOf(n.fr)]), products: 0, short: 0, brands: new Map() };
      meds.set(key, m);
    }
    m.products++;
    if (d.status !== "ok") m.short++;
    const stem = brandStem(d.brand);
    m.brands.set(stem, (m.brands.get(stem) ?? 0) + 1);
    const bkey = `${fold(stem)}|${key}`;
    const b = brands.get(bkey);
    if (b) b.products++;
    else brands.set(bkey, { key: bkey, label: stem, medicine: m, words: wordsOf(stem), products: 1 });
    drugWords.set(d.din, uniq([...wordsOf(`${d.brand} ${d.brand_fr ?? ""}`), ...wordsOf(n.en), ...wordsOf(n.fr), ...wordsOf(d.molecule)]));
  }
  const vocab = uniq([...drugWords.values()].flat());
  index = { meds: [...meds.values()], brands: [...brands.values()], drugWords, vocab };
  return index;
}

export type Suggestion = {
  kind: "medicine" | "brand";
  label: string;
  /** For a medicine: a few brand names. For a brand: its medicine. */
  sub: string;
  /** What to search when the suggestion is picked. */
  query: string;
  products: number;
  short: number;
  /** True when the match is a close spelling, not the exact letters typed. */
  fuzzy: boolean;
};

export function suggest(q: string, lang: Lang, limit = 8): Suggestion[] {
  const term = q.trim();
  if (fold(term).length < 2) return [];
  const { meds, brands } = build();
  const name = (m: Medicine) => (lang === "fr" ? m.fr : m.en);

  const medHits = meds
    .map((m) => ({ m, s: matchWords(term, m.words) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.m.products - a.m.products)
    .slice(0, 6)
    .map(
      ({ m, s }): Suggestion => ({
        kind: "medicine",
        label: name(m),
        sub: [...m.brands.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([b]) => b)
          .join(", "),
        query: name(m),
        products: m.products,
        short: m.short,
        fuzzy: s === 1,
      }),
    );

  // Brands: skip generic names that just repeat the medicine ("Apo-Cetirizine"); group variants
  // ("Tylenol Extra Strength", "Tylenol Regular Strength") under the brand word that matched.
  const groups = new Map<string, Suggestion & { s: number }>();
  for (const b of brands) {
    const s = matchWords(term, b.words);
    if (!s) continue;
    const medWords = new Set(b.medicine.words);
    const own = b.words.filter((w) => !medWords.has(w) && !GENERIC_PREFIX.has(w));
    if (!own.length) continue;
    const word = own.find((w) => matchWords(term, [w]) > 0);
    if (!word) continue;
    const label = nice(word);
    const k = `${word}|${b.medicine.key}`;
    const g = groups.get(k);
    if (g) g.products += b.products;
    else groups.set(k, { kind: "brand", label, sub: name(b.medicine), query: label, products: b.products, short: 0, fuzzy: s === 1, s });
  }
  const brandHits = [...groups.values()]
    .sort((a, b) => b.s - a.s || b.products - a.products)
    .slice(0, Math.max(2, limit - medHits.length))
    .map((g): Suggestion => ({ kind: g.kind, label: g.label, sub: g.sub, query: g.query, products: g.products, short: g.short, fuzzy: g.fuzzy }));

  const all = [...medHits, ...brandHits];
  // close spellings only help when the exact letters found little
  const exact = all.filter((x) => !x.fuzzy);
  return (exact.length ? exact : all).slice(0, limit);
}

/* Company prefixes on generic names: "Apo-", "Teva-", "Jamp", "Pms"… are not brands to suggest. */
const GENERIC_PREFIX = new Set(
  "apo teva jamp pms sandoz mylan auro mint nat ach sivem riva taro accel ag bio m med mar ran van jamp-k act co dom pro priva nra sanis zym ipg pharma".split(" "),
);

/** Typo-tolerant matcher for one query: matches each query word against the vocabulary once. */
export function fuzzyMatcher(q: string): (din: string) => number {
  const { vocab, drugWords } = build();
  const parts = fold(q).split(/[^a-z0-9]+/).filter(Boolean);
  if (!parts.length) return () => 0;
  const hits = parts.map((p) => {
    const m = new Map<string, number>();
    for (const w of vocab) {
      const sc = matchWords(p, [w]);
      if (sc) m.set(w, sc);
    }
    return m;
  });
  return (din) => {
    const words = drugWords.get(din) ?? [];
    let total = 3;
    for (const h of hits) {
      let best = 0;
      for (const w of words) best = Math.max(best, h.get(w) ?? 0);
      if (!best) return 0;
      total = Math.min(total, best);
    }
    return total;
  };
}
/** Words of a drug's names (brand, ingredient EN/FR, plain medicine name), for typo-tolerant search. */
export const drugWords = (din: string) => build().drugWords.get(din) ?? [];
