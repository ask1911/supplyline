import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fuzzyMatcher } from "./search";

/* Data written by the Python pipeline (pipeline/src/pipeline/export.py).
   Every number the app shows comes from these files. */

export type Level = "high" | "rising" | "low";
export type Status = "ok" | "short" | "anticipated";

export type Reason = { key: string; value: number };

export type Replacement = { din: string; same_strength: boolean; same_form: boolean };

export type Drug = {
  din: string;
  brand: string;
  brand_fr: string | null;
  company: string;
  molecule: string;
  ingredients_fr: string | null;
  strength: string | null;
  form: string | null;
  form_fr: string | null;
  route: string | null;
  route_fr: string | null;
  atc: string | null;
  atc_name: string | null;
  us_short: boolean;
  /** Status one month earlier: 'short', a risk level, or null if not on the market then. */
  prev: "short" | Level | null;
  replacements: Replacement[];
  status: Status;
  level?: Level;
  score?: number | null;
  reasons?: Reason[];
  /** No shortage report on record since 2017. */
  first?: boolean;
  report?: {
    id: string;
    reason: string | null;
    tier3: boolean;
    start: string | null;
    estimated_end: string | null;
  };
};

type LevelStats = { hit_rate: number; times_average: number; share_of_drugs: number };
type Eval = {
  rows: number;
  shortages: number;
  base_rate: number;
  roc_auc: number;
  pr_auc: number;
  precision_top100: number;
  recall_top100: number;
};

export type Summary = {
  data_date: string;
  counts: { drugs: number; short_now: number; anticipated: number; high: number; rising: number; first_time: number; reports_total: number };
  levels: {
    high_cutoff: number;
    rising_cutoff: number;
    high: LevelStats;
    rising: LevelStats;
    low: LevelStats;
    average_rate: number;
  };
  backtest: {
    horizon_days: number;
    top_k: number;
    splits: Record<string, [string, string]>;
    results: Record<"test_2023_2024" | "recent_2025_2026", { model: Eval; baseline: Eval }>;
    permutation_importance_pr_auc_drop: Record<string, number>;
    /** Held-out years: the harder questions (pipeline/train.py, fair_comparison). */
    fair: {
      rule_same_size: { hit_rate: number; times_average: number };
      caught_high: number;
      caught_high_or_rising: number;
      first_time: {
        share_of_reports: number;
        average_rate: number;
        roc_auc: number;
        rule_roc_auc: number;
        flagged_hit_rate: number;
        flagged_times_average: number;
        caught: number;
      };
    };
  };
};

const dir = path.join(process.cwd(), "data");

let cache: { drugs: Drug[]; byDin: Map<string, Drug>; byMolecule: Map<string, Drug[]>; summary: Summary } | null =
  null;

function load() {
  if (cache) return cache;
  const drugs = JSON.parse(readFileSync(path.join(dir, "drugs.json"), "utf8")) as Drug[];
  const summary = JSON.parse(readFileSync(path.join(dir, "summary.json"), "utf8")) as Summary;
  const byDin = new Map(drugs.map((d) => [d.din, d]));
  const byMolecule = new Map<string, Drug[]>();
  for (const d of drugs) {
    const list = byMolecule.get(d.molecule) ?? [];
    list.push(d);
    byMolecule.set(d.molecule, list);
  }
  cache = { drugs, byDin, byMolecule, summary };
  return cache;
}

export const getSummary = () => load().summary;
export const getDrug = (din: string) => load().byDin.get(din);

/** Drugs rated High or Rising, highest risk first. */
export function getWatchlist(): Drug[] {
  return load()
    .drugs.filter((d) => d.status === "ok" && (d.level === "high" || d.level === "rising"))
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
}

/** Drugs in a public shortage right now (actual first, then anticipated), newest first. */
export function getShortNow(): Drug[] {
  return load()
    .drugs.filter((d) => d.status !== "ok")
    .sort(
      (a, b) =>
        (a.status === "short" ? 0 : 1) - (b.status === "short" ? 0 : 1) ||
        (b.report?.start ?? "").localeCompare(a.report?.start ?? ""),
    );
}

/** Other marketed products with the same active ingredient(s): the supply picture. */
export function getSameIngredient(d: Drug) {
  const all = load().byMolecule.get(d.molecule) ?? [d];
  return {
    products: all.length,
    makers: new Set(all.map((x) => x.company)).size,
    shortNow: all.filter((x) => x.status !== "ok").length,
  };
}

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Search by brand name (EN/FR), ingredient, maker or DIN. Exact DIN and name starts come first. */
export function searchDrugs(q: string, limit = 60): Drug[] {
  const term = fold(q.trim());
  if (term.length < 2) return [];
  const scored: [number, Drug][] = [];
  const fuzzy = term.length >= 4 ? fuzzyMatcher(term) : null;
  for (const d of load().drugs) {
    const name = fold(`${d.brand} ${d.brand_fr ?? ""}`);
    const ing = fold(`${d.molecule} ${d.ingredients_fr ?? ""}`);
    let s = -1;
    if (d.din === term.padStart(8, "0")) s = 100;
    else if (name.startsWith(term) || ing.startsWith(term)) s = 50;
    else if (name.includes(term) || ing.includes(term)) s = 30;
    else if (fold(d.company).includes(term)) s = 10;
    else if (fuzzy) {
      // close spelling: "cetirizen" → cetirizine, "amoxicilin" → amoxicillin
      const m = fuzzy(d.din);
      if (m > 0) s = 5 + m;
    }
    if (s < 0) continue;
    const risk = d.status !== "ok" ? 3 : d.level === "high" ? 2 : d.level === "rising" ? 1 : 0;
    scored.push([s + risk, d]);
  }
  // close spellings only when the exact letters found nothing
  const exact = scored.filter(([sc]) => sc >= 10);
  return (exact.length ? exact : scored)
    .sort((a, b) => b[0] - a[0] || a[1].brand.localeCompare(b[1].brand))
    .slice(0, limit)
    .map(([, d]) => d);
}

export type ChangeKind = "new_short" | "raised" | "resolved" | "lowered";
export type Change = { drug: Drug; kind: ChangeKind; flagged: boolean };

const RANK = { low: 0, rising: 1, high: 2 } as const;

/** What changed since last month's snapshot. `flagged`: became short after we had it at High/Rising. */
export function getChanges(): Change[] {
  const out: Change[] = [];
  for (const d of load().drugs) {
    if (!d.prev) continue;
    const shortNow = d.status !== "ok";
    if (shortNow && d.prev !== "short") out.push({ drug: d, kind: "new_short", flagged: d.prev === "high" || d.prev === "rising" });
    else if (!shortNow && d.prev === "short") out.push({ drug: d, kind: "resolved", flagged: false });
    else if (!shortNow && d.prev !== "short") {
      const a = RANK[d.prev], b = RANK[d.level ?? "low"];
      if (b > a) out.push({ drug: d, kind: "raised", flagged: false });
      else if (b < a) out.push({ drug: d, kind: "lowered", flagged: false });
    }
  }
  return out;
}
export const getAllDrugs = () => load().drugs;

/** Years of the held-out test ("2025–26" / "2025–2026"). It grows as monthly refreshes add labelled months. */
export function heldYears(lang: "en" | "fr") {
  const [a, b] = getSummary().backtest.splits?.recent_2025_2026 ?? ["2025-01-01", "2026-10-01"];
  const y0 = a.slice(0, 4), y1 = b.slice(0, 4);
  if (y0 === y1) return y0;
  return lang === "fr" ? `${y0}–${y1}` : `${y0}–${y1.slice(2)}`;
}
