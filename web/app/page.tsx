import Image from "next/image";
import Link from "next/link";
import LangSwitch from "@/components/LangSwitch";
import { ArrowRight, ArrowUpRight, Pill, Stethoscope } from "lucide-react";
import Badge from "@/components/Badge";
import { getSummary, getWatchlist, heldYears } from "@/lib/data";
import { toWatchRow } from "@/lib/view";
import { fmtDate, fmtNum, type Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

const H = {
  en: {
    home: "Supplyline home",
    kicker: "Early warning for Canada’s medicine supply",
    h1: ["See drug shortages coming ", "before", " the shelf is empty."],
    navPharm: "For pharmacists",
    navPat: "For patients",
    navProof: "Does it work?",
    cta: "Open dashboard",
    ctaPat: "Check my medications",
    trust: "Free · English and French · No account needed",
    previewTitle: "Watchlist",
    previewSub: (d: string) => `Health Canada data · ${d}`,
    previewAll: "See all",
    high: "High risk",
    rising: "Rising",
    howH: ["How Supplyline ", "works"],
    howSub: "From public reports to a plain answer, in four steps.",
    steps: [
      ["Read every report", "26,762 shortage reports filed with Health Canada since 2017, plus every marketed drug."],
      ["Score every drug", "A model trained on past shortages rates 11,515 drugs for the next 60 days."],
      ["Explain and replace", "Each flag comes with its reasons and, where one exists, possible replacements ranked by their own risk."],
      ["Say it plainly", "Notes and alerts for patients in English or French. Never “buy extra”."],
    ],
    step: "Step",
    whoH: ["Built for the ", "counter", " and the kitchen table"],
    lede: "Supplyline learns from every shortage report filed with Health Canada since 2017 to flag drugs likely to run short in the next 60 days, explains why, and looks for approved replacements.",
    pharmTitle: "For pharmacists",
    pharmBody: "Watchlist, what changed this month, your own stock, replacements and patient notes in English or French.",
    patTitle: "For patients",
    patBody: "Check your medications in plain language. No account; your list is saved on your phone.",
    stat1: (x: string) => `${x}× more likely`,
    stat1b: (y: string) => `to run short within 60 days than the average drug, if we rate it High. Tested on ${y} data the model never saw. See how a simple rule compares.`,
    stat2b: "shortage reports learned from",
    stat3b: "drugs short or expected short today",
    built: "Built during ForgeHacks, December 20–27, 2026",
    data: (d: string) => `Data: Health Canada Drug Shortages and Drug Product Database, ${d} · US FDA shortage list (flag only)`,
    legal: "Decision support, not medical advice. Emergency? Call 911.",
  },
  fr: {
    home: "Accueil Supplyline",
    kicker: "Alerte précoce pour l’approvisionnement en médicaments au Canada",
    h1: ["Voyez venir les pénuries ", "avant", " que la tablette soit vide."],
    navPharm: "Pharmaciens",
    navPat: "Patients",
    navProof: "Est-ce que ça marche?",
    cta: "Ouvrir le tableau de bord",
    ctaPat: "Vérifier mes médicaments",
    trust: "Gratuit · Français et anglais · Aucun compte",
    previewTitle: "Liste de surveillance",
    previewSub: (d: string) => `Données de Santé Canada · ${d}`,
    previewAll: "Tout voir",
    high: "Risque élevé",
    rising: "En hausse",
    howH: ["Comment Supplyline ", "fonctionne"],
    howSub: "Des déclarations publiques à une réponse claire, en quatre étapes.",
    steps: [
      ["Lire chaque déclaration", "26 762 déclarations de pénurie faites à Santé Canada depuis 2017, et chaque médicament commercialisé."],
      ["Évaluer chaque médicament", "Un modèle entraîné sur les pénuries passées évalue 11 515 médicaments pour les 60 prochains jours."],
      ["Expliquer et remplacer", "Chaque alerte vient avec ses raisons et, s’il y en a, des remplacements possibles classés selon leur propre risque."],
      ["Le dire simplement", "Des notes et des alertes pour les patients, en français ou en anglais. Jamais « achetez-en plus »."],
    ],
    step: "Étape",
    whoH: ["Pensé pour le ", "comptoir", " et la table de cuisine"],
    lede: "Supplyline apprend de chaque déclaration de pénurie faite à Santé Canada depuis 2017 pour signaler les médicaments susceptibles de manquer dans les 60 prochains jours, explique pourquoi et cherche des remplacements approuvés.",
    pharmTitle: "Pour les pharmaciens",
    pharmBody: "Liste de surveillance, changements du mois, votre propre stock, remplacements et notes pour les patients en français ou en anglais.",
    patTitle: "Pour les patients",
    patBody: "Vérifiez vos médicaments en langage simple. Aucun compte; votre liste est enregistrée sur votre téléphone.",
    stat1: (x: string) => `${x} fois plus probable`,
    stat1b: (y: string) => `de manquer dans les 60 jours que la moyenne, pour un médicament à risque élevé. Testé sur des données ${y} que le modèle n’avait jamais vues. Voyez la comparaison avec une règle simple.`,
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
  const seen = new Set<string>();
  const preview = getWatchlist()
    .map((d) => toWatchRow(d, lang))
    .filter((r) => !seen.has(r.name) && seen.add(r.name))
    .slice(0, 4);
  const date = fmtDate(s.data_date, lang);

  return (
    <>
      <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/sp-mark.png" alt={t.home} width={72} height={34} className="h-[28px] w-auto sm:h-[32px]" priority />
          <span className="font-wordmark text-[24px] text-brand sm:text-[26px]">Supplyline</span>
        </Link>
        <nav className="hidden items-center gap-7 text-[15px] font-medium text-muted md:flex">
          <Link href="/pharmacist" className="hover:text-text">{t.navPharm}</Link>
          <Link href="/patient" className="hover:text-text">{t.navPat}</Link>
          <Link href="/pharmacist/proof" className="hover:text-text">{t.navProof}</Link>
        </nav>
        <div className="flex items-center gap-3">
          <LangSwitch lang={lang} />
          <Link href="/pharmacist" className="hidden rounded-full bg-ink px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-deep sm:block">
            {t.cta}
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        {/* hero */}
        <section className="mx-auto grid w-full max-w-[1200px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 pt-8 pb-16 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-14 lg:pb-24">
          <div className="flex min-w-0 flex-col items-start gap-6">
            <span className="flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-[13px] font-medium text-muted">
              <span aria-hidden className="size-2 rounded-full bg-mint" />
              {t.kicker}
            </span>
            <h1 className="text-[42px] leading-[1.04] font-semibold tracking-[-0.035em] text-text sm:text-[64px]">
              {t.h1[0]}
              <span className="accent text-ink">{t.h1[1]}</span>
              {t.h1[2]}
            </h1>
            <p className="max-w-[540px] text-[17px] leading-[1.6] text-muted sm:text-[18px]">{t.lede}</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/pharmacist" className="flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[15px] font-semibold text-white hover:bg-deep">
                {t.cta} <ArrowRight size={18} aria-hidden />
              </Link>
              <Link href="/patient" className="flex items-center gap-2 rounded-full border border-line bg-card px-6 py-3.5 text-[15px] font-semibold text-text hover:border-ink">
                {t.ctaPat}
              </Link>
            </div>
            <p className="text-[13px] text-muted">{t.trust}</p>
          </div>

          {/* live preview, framed in brand green */}
          <div className="relative min-w-0">
            <div className="rounded-[30px] bg-ink p-2.5 shadow-[0_30px_60px_-20px_rgb(10_77_54/0.45)] lg:rotate-[-1.5deg]">
              <div className="rounded-[22px] bg-card p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <p className="text-[17px] font-semibold">{t.previewTitle}</p>
                    <p className="text-[12px] text-muted">{t.previewSub(date)}</p>
                  </div>
                  <Link href="/pharmacist" className="flex items-center gap-1 text-[13px] font-semibold text-ink">
                    {t.previewAll} <ArrowUpRight size={15} aria-hidden />
                  </Link>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl border border-line px-4 py-3">
                    <p className="text-[12px] text-muted">{t.high}</p>
                    <p className="text-[28px] leading-tight font-semibold text-high">{fmtNum(s.counts.high, lang)}</p>
                  </div>
                  <div className="rounded-2xl border border-line px-4 py-3">
                    <p className="text-[12px] text-muted">{t.rising}</p>
                    <p className="text-[28px] leading-tight font-semibold text-[#92400E]">{fmtNum(s.counts.rising, lang)}</p>
                  </div>
                </div>
                <ul className="mt-3 divide-y divide-line">
                  {preview.map((r) => (
                    <li key={r.din}>
                      <Link href={`/pharmacist/drug/${r.din}`} className="flex items-center gap-3 py-3 hover:bg-page/60">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-semibold">{r.name}</p>
                          <p className="truncate text-[12px] text-muted">{r.reasons[0] ?? r.line}</p>
                        </div>
                        <Badge level={r.level} lang={lang} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <Link
              href="/pharmacist/proof"
              className="absolute -bottom-5 left-4 flex items-center gap-2 rounded-full bg-card px-4 py-2.5 text-[13px] font-semibold shadow-[0_12px_30px_rgb(23_32_27/0.12)] ring-1 ring-line sm:left-[-18px]"
            >
              <span aria-hidden className="grid size-6 place-items-center rounded-full bg-mint text-[11px] font-bold text-deep">✓</span>
              {t.stat1(times)}
            </Link>
          </div>
        </section>

        {/* stats */}
        <section className="border-y border-line bg-card">
          <div className="mx-auto grid w-full max-w-[1200px] gap-8 px-5 py-10 sm:grid-cols-3 sm:px-8">
            <Link href="/pharmacist/proof" className="group">
              <p className="text-[40px] leading-none font-semibold tracking-[-0.03em] text-ink">{t.stat1(times)}</p>
              <p className="mt-2 max-w-[320px] text-[14px] leading-snug text-muted group-hover:text-text">{t.stat1b(heldYears(lang))}</p>
            </Link>
            <div>
              <p className="text-[40px] leading-none font-semibold tracking-[-0.03em] text-ink">{fmtNum(s.counts.reports_total, lang)}</p>
              <p className="mt-2 text-[14px] text-muted">{t.stat2b}</p>
            </div>
            <div>
              <p className="text-[40px] leading-none font-semibold tracking-[-0.03em] text-ink">{fmtNum(s.counts.short_now + s.counts.anticipated, lang)}</p>
              <p className="mt-2 text-[14px] text-muted">{t.stat3b}</p>
            </div>
          </div>
        </section>

        {/* how it works */}
        <section className="mx-auto w-full max-w-[1200px] px-5 py-20 sm:px-8">
          <div className="mx-auto max-w-[620px] text-center">
            <h2 className="text-[36px] leading-[1.1] font-semibold tracking-[-0.03em] sm:text-[48px]">
              {t.howH[0]}
              <span className="accent text-ink">{t.howH[1]}</span>
            </h2>
            <p className="mt-3 text-[16px] text-muted">{t.howSub}</p>
          </div>
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.steps.map(([title, body], i) => (
              <li key={title} className="glass flex flex-col gap-3 p-6">
                <span className="w-fit rounded-full bg-ink px-3 py-1 text-[12px] font-semibold text-white">
                  {t.step} 0{i + 1}
                </span>
                <h3 className="text-[19px] leading-snug font-semibold">{title}</h3>
                <p className="text-[14px] leading-relaxed text-muted">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* who it's for */}
        <section className="mx-auto w-full max-w-[1200px] px-5 pb-20 sm:px-8">
          <h2 className="mb-8 text-center text-[32px] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-[42px]">
            {t.whoH[0]}
            <span className="accent text-ink">{t.whoH[1]}</span>
            {t.whoH[2]}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Link href="/pharmacist" className="group flex min-h-[240px] flex-col justify-between rounded-[28px] bg-ink p-8 text-white">
              <div className="flex items-start justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-white/12">
                  <Stethoscope size={22} aria-hidden />
                </span>
                <span className="grid size-11 place-items-center rounded-full bg-white text-ink transition-transform group-hover:rotate-45">
                  <ArrowUpRight size={20} aria-hidden />
                </span>
              </div>
              <div>
                <p className="text-[26px] font-semibold tracking-[-0.02em]">{t.pharmTitle}</p>
                <p className="mt-1.5 max-w-[440px] text-[15px] leading-relaxed text-white/80">{t.pharmBody}</p>
              </div>
            </Link>
            <Link href="/patient" className="group flex min-h-[240px] flex-col justify-between rounded-[28px] border border-line bg-[linear-gradient(135deg,#e3f6ec_0%,#ffffff_70%)] p-8">
              <div className="flex items-start justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-mint/25 text-deep">
                  <Pill size={22} aria-hidden />
                </span>
                <span className="grid size-11 place-items-center rounded-full bg-ink text-white transition-transform group-hover:rotate-45">
                  <ArrowUpRight size={20} aria-hidden />
                </span>
              </div>
              <div>
                <p className="text-[26px] font-semibold tracking-[-0.02em]">{t.patTitle}</p>
                <p className="mt-1.5 max-w-[440px] text-[15px] leading-relaxed text-muted">{t.patBody}</p>
              </div>
            </Link>
          </div>
          <p className="mt-10 text-center text-[14px] text-muted">{t.built}</p>
        </section>
      </main>

      <footer className="border-t border-line bg-card">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap justify-between gap-2 px-5 py-6 text-[13px] text-muted sm:px-8">
          <span>{t.data(date)}</span>
          <span>{t.legal}</span>
        </div>
      </footer>
    </>
  );
}
