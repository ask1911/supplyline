/* Plain-language text for the patient app (EN/FR).
   Rules: no model numbers, never tell people to stockpile or buy extra, always point to a pharmacist. */

import type { Lang } from "./i18n";

export const P = {
  en: {
    myMeds: "My medications",
    myMedsH: ["My ", "medications"],
    unseenSr: (n: number) => `, ${n} new`,
    medsCount: (n: number) => `${n} saved`,
    needLook: (n: number) => (n === 1 ? "1 needs a look" : `${n} need a look`),
    needLookSub: "Short now, expected short, or at high risk. Open each one to see what to do.",
    allClear: "All looking normal",
    allClearSub: "Keep filling your prescriptions as usual. We’ll show changes here.",
    navMeds: "My meds",
    search: "Search",
    help: "Help",
    alerts: "Changes",
    searchPh: "Search a medication, e.g. amox, salbutamol",
    searchHint: "Not sure how to spell it? Type the first few letters and pick from the list.",
    suggestH: "Medicines",
    didYouMean: "Did you mean…",
    productsN: (n: number) => `${n} product${n === 1 ? "" : "s"}`,
    brandOf: (m: string) => `Brand of ${m}`,
    resultsH: (n: number) => `Products (${n}${n >= 20 ? "+" : ""})`,
    noPins: "Search a medication you take and tap “Save” to add it here.",
    saved: "Your list is saved on this phone, with no account. We keep a copy only if you turn on notifications.",
    save: "Save to My medications",
    savedBtn: "Saved ✓",
    remove: "Remove",
    back: "‹ Back",
    means: "What this means",
    why: "Why is this happening?",
    qs: "Questions to ask your pharmacist",
    q: [
      "Is there another approved version if this one runs out?",
      "Should I refill at my usual time?",
      "Is a different strength or form OK for me?",
    ],
    others: (n: number) =>
      n === 0
        ? "We didn’t find another available version that works the same way right now. Talk to your pharmacist or doctor about options."
        : "There are other approved versions with the same ingredient. Your pharmacist can check if one is right for you.",
    copy: "Copy the questions",
    copied: "Copied",
    cant: "Can’t get your medication? Who to contact ›",
    e911: "Emergency? Call 911 now.",
    helpH: "Can’t get your medication? Here’s who to contact",
    helpList: [
      ["Your pharmacist", "Can often switch to another approved version, change the strength or form, or find stock nearby."],
      ["Your doctor or nurse practitioner", "Can prescribe a safe alternative."],
      ["811 health line", "Free advice from a nurse, 24/7, in most provinces (Health811 in Ontario, 811 in Québec, BC and others)."],
      ["Never stop a medication on your own", "Ask a health professional first, even if you can’t find it."],
    ] as [string, string][],
    disclaimer: "Supplyline gives information, not medical advice.",
    dataDate: (d: string) => `Health Canada data from ${d}`,
    findPharmacy: "Find a pharmacy near me ↗",
    noResults: "No medication found. Try the name on your label.",
    changesH: "Changes for your saved medications",
    changesNone: "No changes since last month for your saved medications.",
    changesEmpty: "Save medications to see changes here.",
    now: "Now",
    was: "Last month",
    wasLabel: { short: "Short", high: "May run short", rising: "Watch", low: "Normal" } as Record<string, string>,
  },
  fr: {
    myMeds: "Mes médicaments",
    myMedsH: ["Mes ", "médicaments"],
    unseenSr: (n: number) => `, ${n} nouveau${n > 1 ? "x" : ""}`,
    medsCount: (n: number) => `${n} enregistré${n > 1 ? "s" : ""}`,
    needLook: (n: number) => (n === 1 ? "1 à vérifier" : `${n} à vérifier`),
    needLookSub: "En pénurie, pénurie prévue ou risque élevé. Ouvrez chacun pour savoir quoi faire.",
    allClear: "Tout semble normal",
    allClearSub: "Continuez à renouveler vos ordonnances comme d’habitude. Les changements s’afficheront ici.",
    navMeds: "Mes méd.",
    search: "Recherche",
    help: "Aide",
    alerts: "Changements",
    searchPh: "Chercher un médicament, ex. amox, salbutamol",
    searchHint: "Pas sûr de l’orthographe? Tapez les premières lettres et choisissez dans la liste.",
    suggestH: "Médicaments",
    didYouMean: "Vouliez-vous dire…",
    productsN: (n: number) => `${n} produit${n === 1 ? "" : "s"}`,
    brandOf: (m: string) => `Marque de ${m}`,
    resultsH: (n: number) => `Produits (${n}${n >= 20 ? "+" : ""})`,
    noPins: "Cherchez un médicament que vous prenez et touchez « Enregistrer » pour l’ajouter ici.",
    saved: "Votre liste est enregistrée sur ce téléphone, sans compte. Nous en gardons une copie seulement si vous activez les notifications.",
    save: "Enregistrer dans Mes médicaments",
    savedBtn: "Enregistré ✓",
    remove: "Retirer",
    back: "‹ Retour",
    means: "Ce que ça veut dire",
    why: "Pourquoi ça arrive?",
    qs: "Questions à poser à votre pharmacien ou pharmacienne",
    q: [
      "Y a-t-il une autre version approuvée si celle-ci vient à manquer?",
      "Dois-je renouveler à la date habituelle?",
      "Une autre teneur ou forme me convient-elle?",
    ],
    others: (n: number) =>
      n === 0
        ? "Nous n’avons pas trouvé d’autre version disponible qui agit de la même façon en ce moment. Parlez des options avec votre pharmacien ou votre médecin."
        : "Il existe d’autres versions approuvées avec le même ingrédient. Votre pharmacien peut vérifier si l’une d’elles vous convient.",
    copy: "Copier les questions",
    copied: "Copié",
    cant: "Impossible d’obtenir votre médicament? Qui contacter ›",
    e911: "Urgence? Composez le 911 maintenant.",
    helpH: "Impossible d’obtenir votre médicament? Voici qui contacter",
    helpList: [
      ["Votre pharmacien ou pharmacienne", "Peut souvent passer à une autre version approuvée, changer la teneur ou la forme, ou trouver du stock à proximité."],
      ["Votre médecin ou infirmière praticienne", "Peut prescrire une solution de rechange sûre."],
      ["Ligne santé 811", "Conseils gratuits d’une infirmière, 24 h sur 24, dans la plupart des provinces (Info-Santé 811 au Québec)."],
      ["N’arrêtez jamais un médicament de vous-même", "Demandez d’abord à un professionnel de la santé, même si vous ne le trouvez pas."],
    ] as [string, string][],
    disclaimer: "Supplyline donne de l’information, pas un avis médical.",
    dataDate: (d: string) => `Données de Santé Canada du ${d}`,
    findPharmacy: "Trouver une pharmacie près de moi ↗",
    noResults: "Aucun médicament trouvé. Essayez le nom sur votre étiquette.",
    changesH: "Changements pour vos médicaments enregistrés",
    changesNone: "Aucun changement depuis le mois dernier pour vos médicaments enregistrés.",
    changesEmpty: "Enregistrez des médicaments pour voir les changements ici.",
    now: "Maintenant",
    was: "Le mois dernier",
    wasLabel: { short: "En pénurie", high: "Pourrait manquer", rising: "À surveiller", low: "Normal" } as Record<string, string>,
  },
} as const;

type StatusKey = "short" | "anticipated" | "high" | "rising" | "low";

export function statusKey(status: string, level?: string | null): StatusKey {
  if (status === "short") return "short";
  if (status === "anticipated") return "anticipated";
  return level === "high" ? "high" : level === "rising" ? "rising" : "low";
}

/** Headline + what-to-do for each status. Never "stock up"; always "refill as usual" or "talk to your pharmacist". */
export const STATUS: Record<StatusKey, Record<Lang, { title: string; short: string; means: string }>> = {
  short: {
    en: {
      title: "Short right now",
      short: "Call your pharmacy before you run out.",
      means:
        "Some pharmacies may not have it. Don’t stop taking it on your own. Call your pharmacy a few days before you run out: your pharmacist can often switch you to another approved version.",
    },
    fr: {
      title: "En pénurie en ce moment",
      short: "Appelez votre pharmacie avant d’en manquer.",
      means:
        "Certaines pharmacies pourraient ne pas en avoir. N’arrêtez pas de le prendre de vous-même. Appelez votre pharmacie quelques jours avant d’en manquer : votre pharmacien peut souvent vous passer à une autre version approuvée.",
    },
  },
  anticipated: {
    en: {
      title: "Shortage expected",
      short: "Refill at your usual time. No need to buy extra.",
      means:
        "The company told Health Canada a shortage may start soon. Nothing changes for you today. Refill at your usual time; buying extra makes shortages worse for everyone.",
    },
    fr: {
      title: "Pénurie prévue",
      short: "Renouvelez à la date habituelle. Inutile d’en acheter plus.",
      means:
        "Le fabricant a informé Santé Canada qu’une pénurie pourrait commencer bientôt. Rien ne change pour vous aujourd’hui. Renouvelez à la date habituelle : acheter plus aggrave les pénuries pour tout le monde.",
    },
  },
  high: {
    en: {
      title: "May run short soon",
      short: "Refill at your usual time. Ask about a backup.",
      means:
        "It is not short yet, but we see warning signs. Keep refilling at your usual time, with no need to buy extra. At your next visit, ask your pharmacist what the backup would be.",
    },
    fr: {
      title: "Pourrait manquer bientôt",
      short: "Renouvelez à la date habituelle. Demandez s’il existe une solution de rechange.",
      means:
        "Il n’est pas en pénurie, mais nous voyons des signes d’alerte. Continuez de renouveler à la date habituelle, sans en acheter plus. À votre prochaine visite, demandez à votre pharmacien quelle serait la solution de rechange.",
    },
  },
  rising: {
    en: { title: "Watch", short: "Nothing to do now.", means: "There are a few warning signs, but nothing is short. Nothing to do now. We’ll show it here if that changes." },
    fr: {
      title: "À surveiller",
      short: "Rien à faire pour l’instant.",
      means: "Il y a quelques signes d’alerte, mais rien n’est en pénurie. Rien à faire pour l’instant. Nous l’indiquerons ici si ça change.",
    },
  },
  low: {
    en: { title: "Normal", short: "No warning signs.", means: "No warning signs right now. Nothing to do." },
    fr: { title: "Normal", short: "Aucun signe d’alerte.", means: "Aucun signe d’alerte en ce moment. Rien à faire." },
  },
};

/** Model reasons in plain words (no numbers). Several model signals share one sentence. */
const PLAIN: Record<string, { en: string; fr: string }> = {
  co: { en: "The company that makes it has had many supply problems lately.", fr: "Le fabricant a eu beaucoup de problèmes d’approvisionnement récemment." },
  comol: { en: "Other strengths of this medicine from the same company are short or expected to be.", fr: "D’autres teneurs de ce médicament du même fabricant sont en pénurie ou en pénurie prévue." },
  past: { en: "This product has run short before.", fr: "Ce produit a déjà été en pénurie." },
  recent: { en: "It was short recently.", fr: "Il était en pénurie récemment." },
  mol: { en: "Other versions of this medicine are short or expected to be.", fr: "D’autres versions de ce médicament sont en pénurie ou en pénurie prévue." },
  few: { en: "Only a few companies make it.", fr: "Seulement quelques fabricants le produisent." },
  atc: { en: "Similar medicines are short or expected to be.", fr: "Des médicaments semblables sont en pénurie ou en pénurie prévue." },
  inj: { en: "Injected medicines run short more often.", fr: "Les médicaments injectables manquent plus souvent." },
};

function group(key: string): keyof typeof PLAIN | null {
  if (key.startsWith("comol_")) return "comol";
  if (key.startsWith("co_")) return "co";
  if (key === "din_days_since_last") return "recent";
  if (key.startsWith("din_")) return "past";
  if (key === "mol_n_products" || key === "mol_n_companies") return "few";
  if (key.startsWith("mol_")) return "mol";
  if (key.startsWith("atc_")) return "atc";
  if (key === "injectable") return "inj";
  return null;
}

export function plainReasons(keys: string[], lang: Lang): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const k of keys) {
    const g = group(k);
    if (g && !seen.has(g)) {
      seen.add(g);
      out.push(PLAIN[g][lang]);
    }
  }
  return out;
}

/** Plain reason for a current shortage, from Health Canada's reason code. */
export function plainReportReason(reason: string | null | undefined, lang: Lang): string | null {
  const map: Record<string, { en: string; fr: string }> = {
    "Disruption of the manufacture of the drug.": { en: "The company had a problem making it.", fr: "Le fabricant a eu un problème de production." },
    "Demand increase for the drug.": { en: "More people need it than usual.", fr: "Plus de gens en ont besoin que d’habitude." },
    "Delay in shipping of the drug.": { en: "Deliveries are late.", fr: "Les livraisons sont en retard." },
    "Shortage of an active ingredient.": { en: "The main ingredient is hard to get.", fr: "L’ingrédient principal est difficile à obtenir." },
    "Shortage of an inactive ingredient or component.": { en: "Another part of the product is hard to get.", fr: "Une autre composante du produit est difficile à obtenir." },
    "Requirements related to complying with good manufacturing practices.": {
      en: "The factory has to fix a quality issue.",
      fr: "L’usine doit corriger un problème de qualité.",
    },
  };
  return reason ? map[reason]?.[lang] ?? null : null;
}
