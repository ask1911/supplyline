import DrugTable from "@/components/DrugTable";
import { searchDrugs } from "@/lib/data";
import { T } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata = { title: "Search · Supplyline" };

export default async function SearchPage({ searchParams }: PageProps<"/pharmacist/search">) {
  const lang = await getLang();
  const t = T[lang];
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").slice(0, 80);
  const drugs = searchDrugs(q);
  return (
    <section className="glass overflow-hidden">
      <div className="px-6 pt-5 pb-4">
        <h1 className="text-[22px] font-bold">
          {t.searchBtn}: “{q}”
        </h1>
      </div>
      {drugs.length ? <DrugTable drugs={drugs} lang={lang} mode="search" /> : <p className="px-6 pb-8 text-muted">{t.noMatch}</p>}
    </section>
  );
}
