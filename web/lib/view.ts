import type { Drug } from "./data";
import type { Lang } from "./i18n";
import { nice, reasonText } from "./i18n";

/** Display name in the reader's language. */
export function drugName(d: Drug, lang: Lang): string {
  return nice(lang === "fr" && d.brand_fr ? d.brand_fr : d.brand);
}

/** 'Gabapentin · 300mg · Capsule' */
export function drugLine(d: Drug, lang: Lang): string {
  const ing = lang === "fr" && d.ingredients_fr ? d.ingredients_fr.replace(/\s*\(.*?\)/g, "") : nice(d.molecule.replaceAll("+", " + "));
  const form = lang === "fr" ? d.form_fr ?? nice(d.form) : nice(d.form);
  return [ing, d.strength
      ?.toLowerCase()
      .replace(/(\d)([a-zµ%])/g, "$1 $2")
      .replace(/\bml\b/g, "mL"), form].filter(Boolean).join(" · ");
}

export function reasonLines(d: Drug, lang: Lang): string[] {
  return (d.reasons ?? []).map((r) => reasonText(r.key, r.value, d.company, lang));
}

/** Compact row sent to the browser for the watchlist table. */
export type WatchRow = {
  din: string;
  name: string;
  line: string;
  maker: string;
  level: "high" | "rising";
  reasons: string[];
  us: boolean;
  /** Never reported short since 2017. */
  first: boolean;
};

export function toWatchRow(d: Drug, lang: Lang): WatchRow {
  return {
    din: d.din,
    name: drugName(d, lang),
    line: drugLine(d, lang),
    maker: nice(d.company),
    level: d.level === "high" ? "high" : "rising",
    reasons: reasonLines(d, lang),
    us: d.us_short,
    first: !!d.first,
  };
}
