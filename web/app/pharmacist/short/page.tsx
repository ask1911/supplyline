import DrugTable from "@/components/DrugTable";
import { getShortNow } from "@/lib/data";
import { T, fmtNum } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata = { title: "Short now · Supplyline" };

export default async function ShortNow() {
  const lang = await getLang();
  const t = T[lang];
  const drugs = getShortNow();
  return (
    <section className="glass overflow-hidden">
      <div className="px-6 pt-5 pb-4">
        <h1 className="text-[22px] font-semibold">
          {t.shortTitle} <span className="font-normal text-muted">({fmtNum(drugs.length, lang)})</span>
        </h1>
        <p className="text-[14px] text-muted">{t.shortSub}</p>
      </div>
      <DrugTable drugs={drugs} lang={lang} mode="short" />
    </section>
  );
}
