import Watchlist from "@/components/Watchlist";
import { getSummary, getWatchlist } from "@/lib/data";
import { T, fmtNum } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { toWatchRow } from "@/lib/view";

export const metadata = { title: "Watchlist · Supplyline" };

export default async function Dashboard() {
  const lang = await getLang();
  const t = T[lang];
  const s = getSummary();
  const rows = getWatchlist().map((d) => toWatchRow(d, lang));

  const stats: [string, number, string][] = [
    [t.statHigh, s.counts.high, "text-high"],
    [t.statRising, s.counts.rising, "text-[#92400E]"],
    [t.statShort, s.counts.short_now + s.counts.anticipated, "text-text"],
    [t.statReports, s.counts.reports_total, "text-ink"],
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(([label, n, color]) => (
          <div key={label} className="glass px-5 py-4">
            <p className="text-[14px] font-medium text-muted">{label}</p>
            <p className={`text-[40px] leading-tight font-bold tracking-[-0.02em] ${color}`}>{fmtNum(n, lang)}</p>
          </div>
        ))}
      </div>
      <Watchlist rows={rows} lang={lang} />
    </>
  );
}
