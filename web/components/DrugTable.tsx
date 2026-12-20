import Link from "next/link";
import Badge from "./Badge";
import type { Drug } from "@/lib/data";
import { T, fmtDate, nice, reportReason, type Lang } from "@/lib/i18n";
import { drugLine, drugName } from "@/lib/view";

/** Server-rendered table for "short now" and search results. */
export default function DrugTable({ drugs, lang, mode }: { drugs: Drug[]; lang: Lang; mode: "short" | "search" }) {
  const t = T[lang];
  const heads = mode === "short" ? [t.thDrug, t.thMaker, t.status, t.thReason, t.thSince, t.thRepl] : [t.thDrug, t.thMaker, t.thRisk];
  const td = "border-b border-[rgb(0_77_53/0.08)] px-4 py-3";
  return (
    <div className="overflow-x-auto">
      <table className="w-full md:min-w-[720px] border-separate border-spacing-0 text-[14px]">
        <thead>
          <tr className="text-left text-[13px] text-muted">
            {heads.map((h, i) => (
              <th key={h} scope="col" className={`border-b border-[rgb(0_77_53/0.10)] bg-soft/60 px-4 py-2.5 font-semibold first:pl-4 md:first:pl-6 ${i >= 1 ? "hidden md:table-cell" : ""}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {drugs.map((d) => (
            <tr key={d.din} className="align-top hover:bg-white/70">
              <td className={`${td} pl-4 md:pl-6`}>
                <Link href={`/pharmacist/drug/${d.din}`} className="font-semibold hover:text-ink hover:underline">
                  {drugName(d, lang)}
                </Link>
                <div className="line-clamp-2 text-[13px] text-muted">
                  {drugLine(d, lang)} · {t.din} {d.din}
                </div>
                <div className="mt-1.5 md:hidden">
                  <Badge level={d.level} status={d.status} lang={lang} />
                </div>
              </td>
              <td className={`${td} hidden text-muted md:table-cell`}>{nice(d.company)}</td>
              <td className={`${td} hidden md:table-cell`}>
                <Badge level={d.level} status={d.status} lang={lang} />
              </td>
              {mode === "short" && (
                <>
                  <td className={`${td} hidden md:table-cell`}>
                    {reportReason(d.report?.reason, lang)}
                    {d.report?.tier3 && <div className="text-[12px] font-semibold text-high">{t.tier3}</div>}
                  </td>
                  <td className={`${td} hidden whitespace-nowrap md:table-cell`}>{fmtDate(d.report?.start, lang)}</td>
                  <td className={`${td} hidden pr-6 md:table-cell`}>
                    {d.replacements.length ? (
                      <Link href={`/pharmacist/drug/${d.din}`} className="font-semibold text-ink hover:underline">
                        {d.replacements.length} →
                      </Link>
                    ) : (
                      <span className="text-muted">{t.none}</span>
                    )}
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
