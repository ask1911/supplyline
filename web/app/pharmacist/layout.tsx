import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import LangSwitch from "@/components/LangSwitch";
import SideNav from "@/components/SideNav";
import { getSummary } from "@/lib/data";
import { T, fmtDate, fmtNum } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function PharmacistLayout({ children }: LayoutProps<"/pharmacist">) {
  const lang = await getLang();
  const t = T[lang];
  const s = getSummary();

  return (
    <div className="flex min-h-screen flex-col gap-3 p-3 sm:gap-4 sm:p-4 lg:flex-row">
      <aside className="flex flex-col gap-3 rounded-3xl border border-white/20 bg-ink p-4 text-white lg:gap-6 lg:p-5 shadow-[0_16px_40px_rgb(0_77_53/0.22),inset_0_1px_0_rgb(255_255_255/0.18)] lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] lg:w-64 lg:shrink-0">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3 px-1">
            <Image src="/sp-mark.png" alt={t.homeAlt} width={64} height={30} className="h-[26px] w-auto brightness-0 invert lg:h-[30px]" />
            <span className="font-wordmark text-[20px] lg:text-[22px]">Supplyline</span>
          </Link>
          <Link href="/patient" className="rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-semibold lg:hidden">
            {t.patientOpen}
          </Link>
        </div>
        <SideNav
          items={[
            { href: "/pharmacist", label: t.navWatch, icon: "watch", count: s.counts.high + s.counts.rising },
            { href: "/pharmacist/short", label: t.navShort, icon: "short", count: s.counts.short_now + s.counts.anticipated },
            { href: "/pharmacist/alerts", label: t.navAlerts, icon: "alerts" },
            { href: "/pharmacist/stock", label: t.navStock, icon: "stock" },
            { href: "/pharmacist/proof", label: t.navProof, icon: "proof" },
          ]}
        />
        <div className="hidden flex-1 lg:block" />
        <Link href="/patient" className="hidden rounded-full px-4 py-2 text-[14px] font-semibold text-white/90 hover:bg-white/15 lg:block">
          {t.patientOpen}
        </Link>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <header className="glass flex flex-wrap items-center gap-3 px-5 py-3">
          <form action="/pharmacist/search" role="search" className="flex min-w-60 flex-1 items-center gap-2 rounded-full border border-[rgb(0_77_53/0.14)] bg-white/90 py-1 pr-1 pl-4">
            <Search size={18} className="text-muted" aria-hidden />
            <label htmlFor="q" className="sr-only">
              {t.search}
            </label>
            <input id="q" name="q" placeholder={t.search} className="min-w-0 flex-1 bg-transparent py-1.5 text-[15px] outline-none placeholder:text-muted" />
            <button className="rounded-full bg-ink px-4 py-1.5 text-[14px] font-semibold text-white shadow-[0_6px_16px_rgb(0_107_74/0.3)]">{t.searchBtn}</button>
          </form>
          <span className="text-[13px] text-muted">{t.dataDate(fmtDate(s.data_date, lang))}</span>
          <LangSwitch lang={lang} />
        </header>

        <main className="flex flex-col gap-4">{children}</main>

        <footer className="px-2 pb-2 text-[13px] text-muted">
          {t.footer} · {fmtNum(s.counts.reports_total, lang)} {t.statReports.toLowerCase()}
        </footer>
      </div>
    </div>
  );
}
