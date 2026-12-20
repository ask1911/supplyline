import { getDrug } from "@/lib/data";
import { nice } from "@/lib/i18n";
import { drugLine, drugName } from "@/lib/view";
import type { Lang } from "@/lib/i18n";

/** POST /api/lookup {dins: string[], lang} → status of each known DIN (used by My stock and My meds).
 *  Only DINs are sent: no patient or stock numbers leave the browser. */
export async function POST(req: Request) {
  let body: { dins?: unknown; lang?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const lang: Lang = body.lang === "fr" ? "fr" : "en";
  const dins = Array.isArray(body.dins) ? body.dins.slice(0, 2000).map((x) => String(x).replace(/\D/g, "").padStart(8, "0")) : [];
  const drugs = Object.fromEntries(
    dins.flatMap((din) => {
      const d = getDrug(din);
      if (!d) return [];
      return [
        [
          din,
          {
            din,
            name: drugName(d, lang),
            line: drugLine(d, lang),
            maker: nice(d.company),
            status: d.status,
            level: d.level ?? "low",
            replacements: d.replacements.length,
            prev: d.prev ?? null,
          },
        ],
      ];
    }),
  );
  return Response.json({ drugs });
}
