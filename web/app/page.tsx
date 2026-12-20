import Image from "next/image";
import Link from "next/link";
import LangSwitch from "@/components/LangSwitch";
import { getSummary, heldYears } from "@/lib/data";
import { fmtDate, fmtNum, type Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

const H = {
  en: {
    home: "Supplyline home",
    kicker: "Early warning for Canada’s medicine supply",
    h1: "See drug shortages coming before the shelf is empty.",
    lede: "Supplyline learns from every shortage report filed with Health Canada since 2017 to flag drugs likely to run short in the next 60 days, explains why, and finds approved replacements.",
    pharmTitle: "For pharmacists →",
    pharmBody: "Watchlist, what changed this month, your own stock, replacements and patient notes in English or French.",
    patTitle: "For patients →",
    patBody: "Check your medications in plain language. No account; your list stays on your phone.",
    stat1: (x: string) => `${x}× more likely`,
    stat1b: (y: string) => `High-risk drugs ran short within 60 days far more often than average, tested on ${y} data the model never saw.`,
    stat2b: "shortage reports learned from",
    stat3b: "drugs short or expected short today",
    built: "Built during ForgeHacks, December 20–27, 2026",
    data: (d: string) => `Data: Health Canada Drug Shortages and Drug Product Database, ${d} · US FDA shortage list (flag only)`,
    legal: "Decision support, not medical advice. Emergency? Call 911.",
  },
  fr: {
    home: "Accueil Supplyline",
    kicker: "Alerte précoce pour l’approvisionnement en médicaments au Canada",
    h1: "Voyez venir les pénuries avant que la tablette soit vide.",
    lede: "Supplyline apprend de chaque déclaration de pénurie faite à Santé Canada depuis 2017 pour signaler les médicaments susceptibles de manquer dans les 60 prochains jours, explique pourquoi et trouve des remplacements approuvés.",
    pharmTitle: "Pour les pharmaciens →",
    pharmBody: "Liste de surveillance, changements du mois, votre propre stock, remplacements et notes pour les patients en français ou en anglais.",
    patTitle: "Pour les patients →",
    patBody: "Vérifiez vos médicaments en langage simple. Aucun compte; votre liste reste sur votre téléphone.",
    stat1: (x: string) => `${x} fois plus probable`,
    stat1b: (y: string) => `Les médicaments à risque élevé ont manqué dans les 60 jours bien plus souvent que la moyenne, testé sur des données ${y} que le modèle n’avait jamais vues.`,
    stat2b: "déclarations de pénurie analysées",
    stat3b: "médicaments en pénurie ou en pénurie prévue aujourd’hui",
    built: "Créé pendant ForgeHacks, du 20 au 27 décembre 2026",
    data: (d: string) =>
      `Données : pénuries et Base de données sur les produits pharmaceutiques de Santé Canada, ${d} · liste des pénuries de la FDA (indicateur seulement)`,
    legal: "Aide à la décision, pas un avis médical. Urgence? Composez le 911.",
  },
} satisfies Record<Lang, unknown>;

export default async function Home() {
  const lang = await getLang();
  const t = H[lang];
  const s = getSummary();
  const times = s.levels.high.times_average.toLocaleString(lang === "fr" ? "fr-CA" : "en-CA", { maximumFractionDigits: 1 });

  return (
    <>
      <header className="relative z-10 flex items-center justify-between gap-3 bg-white px-[5%] py-4 shadow-[0_6px_24px_rgb(0_77_53/0.08)]">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/sp-mark.png" alt={t.home} width={72} height={34} className="h-[30px] w-auto sm:h-[34px]" priority />
          <span className="font-wordmark text-[24px] text-brand sm:text-[28px]">Supplyline</span>
        </Link>
        <LangSwitch lang={lang} />
      </header>

      <main className="flex flex-1 flex-col items-center gap-12 bg-ink px-[5%] pt-16 pb-16 text-white sm:pt-22">
        <div className="flex max-w-[860px] flex-col items-center gap-5 text-center">
          <span className="glass-dark rounded-full px-3.5 py-1.5 text-[12px] font-semibold tracking-[0.08em] uppercase sm:text-[13px]">{t.kicker}</span>
          <h1 className="text-[36px] leading-[1.08] font-bold tracking-[-0.02em] sm:text-[56px]">{t.h1}</h1>
          <p className="max-w-[660px] text-[17px] leading-[1.55] sm:text-[19px]">{t.lede}</p>
        </div>

        <div className="grid w-full max-w-[880px] gap-4 sm:grid-cols-2">
          <Link href="/pharmacist" className="glass-dark flex flex-col gap-1 px-7 py-5 text-left transition-transform hover:-translate-y-0.5">
            <span className="text-[20px] font-bold">{t.pharmTitle}</span>
            <span className="text-[15px]">{t.pharmBody}</span>
          </Link>
          <Link href="/patient" className="glass-dark flex flex-col gap-1 px-7 py-5 text-left transition-transform hover:-translate-y-0.5">
            <span className="text-[20px] font-bold">{t.patTitle}</span>
            <span className="text-[15px]">{t.patBody}</span>
          </Link>
        </div>

        <div className="grid w-full max-w-[880px] gap-4 sm:grid-cols-3">
          <Link href="/pharmacist/proof" className="glass-dark px-6 py-4 hover:-translate-y-0.5">
            <p className="text-[26px] font-bold">{t.stat1(times)}</p>
            <p className="text-[13px] leading-snug text-white/90">{t.stat1b(heldYears(lang))}</p>
          </Link>
          <div className="glass-dark px-6 py-4">
            <p className="text-[26px] font-bold">{fmtNum(s.counts.reports_total, lang)}</p>
            <p className="text-[13px] text-white/90">{t.stat2b}</p>
          </div>
          <div className="glass-dark px-6 py-4">
            <p className="text-[26px] font-bold">{fmtNum(s.counts.short_now + s.counts.anticipated, lang)}</p>
            <p className="text-[13px] text-white/90">{t.stat3b}</p>
          </div>
        </div>

        <p className="text-[14px] text-white/90">{t.built}</p>
      </main>

      <footer className="flex flex-wrap justify-between gap-2 bg-white px-[5%] py-5 text-[13px] text-muted">
        <span>{t.data(fmtDate(s.data_date, lang))}</span>
        <span>{t.legal}</span>
      </footer>
    </>
  );
}
