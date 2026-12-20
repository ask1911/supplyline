import Image from "next/image";
import Link from "next/link";
import { Search, Smartphone } from "lucide-react";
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
    <div className="flex min-h-screen flex-col lg:flex-row lg:bg-[linear-gradient(to_right,var(--card)_16rem,var(--line)_16rem,var(--line)_calc(16rem+1px),transparent_calc(16rem+1px))]">
      <aside className="flex flex-col gap-3 border-b border-line bg-card px-4 py-3 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:gap-6 lg:border-r lg:border-b-0 lg:px-4 lg:py-6">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 px-2">
            <Image src="/sp-mark.png" alt={t.homeAlt} width={64} height={30} className="h-[24px] w-auto lg:h-[26px]" />
            <span className="font-wordmark text-[20px] text-brand lg:text-[21px]">Supplyline</span>
          </Link>
          <Link href="/patient" className="rounded-full border border-line px-3 py-1.5 text-[13px] font-semibold text-ink lg:hidden">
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
        <Link href="/patient" className="hidden flex-col gap-1 rounded-2xl border border-line bg-[linear-gradient(160deg,#e3f6ec_0%,#ffffff_75%)] p-4 lg:flex">
          <span className="grid size-9 place-items-center rounded-full bg-ink text-white">
            <Smartphone size={17} aria-hidden />
          </span>
          <span className="mt-2 text-[14px] font-semibold">{t.patientOpen}</span>
          <span className="text-[12px] leading-snug text-muted">{t.patientCard}</span>
        </Link>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-5 px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
        <header className="flex flex-wrap items-center gap-3">
          <form action="/pharmacist/search" role="search" className="flex min-w-60 flex-1 items-center gap-2 rounded-full border border-line bg-card py-1 pr-1 pl-4 focus-within:border-ink">
            <Search size={18} className="text-muted" aria-hidden />
            <label htmlFor="q" className="sr-only">
              {t.search}
            </label>
            <input id="q" name="q" placeholder={t.search} className="min-w-0 flex-1 bg-transparent py-1.5 text-[15px] outline-none placeholder:text-muted" />
            <button className="rounded-full bg-ink px-4 py-1.5 text-[14px] font-semibold text-white hover:bg-deep">{t.searchBtn}</button>
          </form>
          <span className="hidden items-center gap-2 rounded-full border border-line bg-card px-3 py-2 text-[13px] text-muted sm:flex">
            <span aria-hidden className="size-2 rounded-full bg-mint" />
            {t.dataDate(fmtDate(s.data_date, lang))}
          </span>
          <LangSwitch lang={lang} />
        </header>

        <main className="flex flex-col gap-5">{children}</main>

        <footer className="pt-2 text-[13px] text-muted">
          {t.footer} · {fmtNum(s.counts.reports_total, lang)} {t.statReports.toLowerCase()}
        </footer>
      </div>
    </div>
  );
}
