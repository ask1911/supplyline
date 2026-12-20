import Link from "next/link";
import { AlertTriangle, ArrowRight, FileText, ShieldAlert, TrendingUp, type LucideIcon } from "lucide-react";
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

  const stats: [string, number, LucideIcon, string, string][] = [
    [t.statHigh, s.counts.high, ShieldAlert, "bg-high-bg text-high", "/pharmacist"],
    [t.statRising, s.counts.rising, TrendingUp, "bg-rising-bg text-[#92400E]", "/pharmacist"],
    [t.statShort, s.counts.short_now + s.counts.anticipated, AlertTriangle, "bg-page text-text", "/pharmacist/short"],
    [t.statReports, s.counts.reports_total, FileText, "bg-soft text-ink", "/pharmacist/proof"],
  ];

  return (
    <>
      <div>
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] sm:text-[32px]">
          {t.dashH[0]}
          <span className="accent text-ink">{t.dashH[1]}</span>
        </h1>
        <p className="mt-1 text-[15px] text-muted">{t.dashSub}</p>
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(([label, n, Icon, tone, href]) => (
          <Link key={label} href={href} className="glass group flex flex-col">
            <div className="flex flex-col items-start gap-2.5 px-4 pt-4 pb-3 sm:flex-row sm:items-center sm:gap-3 sm:px-5">
              <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}>
                <Icon size={19} aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] leading-snug font-medium text-muted">{label}</p>
                <p className="text-[26px] leading-tight font-semibold tracking-[-0.02em]">{fmtNum(n, lang)}</p>
              </div>
            </div>
            <p className="mt-auto flex items-center gap-1 border-t border-line px-4 py-2.5 text-[13px] font-semibold text-ink sm:px-5">
              {t.open} <ArrowRight size={14} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
            </p>
          </Link>
        ))}
      </div>
      <Watchlist rows={rows} lang={lang} />
    </>
  );
}
