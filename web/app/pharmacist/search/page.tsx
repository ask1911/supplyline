import DrugTable from "@/components/DrugTable";
import Link from "next/link";
import { searchDrugs } from "@/lib/data";
import { suggest } from "@/lib/search";
import { T } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata = { title: "Search · Supplyline" };

export default async function SearchPage({ searchParams }: PageProps<"/pharmacist/search">) {
  const lang = await getLang();
  const t = T[lang];
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").slice(0, 80);
  const drugs = searchDrugs(q);
  const sugg = suggest(q, lang, 8);
  const fuzzy = sugg.length > 0 && sugg.every((x) => x.fuzzy);
  return (
    <section className="glass overflow-hidden">
      <div className="px-6 pt-5 pb-4">
        <h1 className="text-[22px] font-semibold">
          {t.searchBtn}: “{q}”
        </h1>
        {sugg.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-semibold text-muted">{fuzzy ? (lang === "fr" ? "Vouliez-vous dire :" : "Did you mean:") : lang === "fr" ? "Médicaments :" : "Medicines:"}</span>
            {sugg.map((x) => (
              <Link
                key={`${x.kind}|${x.label}|${x.sub}`}
                href={`/pharmacist/search?q=${encodeURIComponent(x.query)}`}
                className="rounded-full bg-soft px-3 py-1 text-[13px] font-semibold text-ink hover:bg-white"
              >
                {x.label}
                <span className="font-normal text-muted"> · {x.kind === "medicine" ? x.products : x.sub}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
      {drugs.length ? <DrugTable drugs={drugs} lang={lang} mode="search" /> : <p className="px-6 pb-8 text-muted">{t.noMatch}</p>}
    </section>
  );
}
