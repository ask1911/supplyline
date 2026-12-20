import { searchDrugs } from "@/lib/data";
import { suggest } from "@/lib/search";
import { drugLine, drugName } from "@/lib/view";
import type { Lang } from "@/lib/i18n";

/** GET /api/search?q=amox&lang=fr → medicine suggestions (typo-tolerant) + up to 20 compact matches. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").slice(0, 80);
  const lang: Lang = url.searchParams.get("lang") === "fr" ? "fr" : "en";
  const results = searchDrugs(q, 20).map((d) => ({
    din: d.din,
    name: drugName(d, lang),
    line: drugLine(d, lang),
    status: d.status,
    level: d.level ?? "low",
  }));
  return Response.json({ suggestions: suggest(q, lang), results });
}
