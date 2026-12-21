/* English and French text. Sentences that contain numbers are fixed templates filled from the
   pipeline's data, so no number is ever invented by a language model. */

export type Lang = "en" | "fr";

export const T = {
  en: {
    homeAlt: "Supplyline home",
    pharmacist: "Pharmacist",
    navWatch: "Watchlist",
    dashH: ["What to watch ", "this month"],
    dashSub: "Drugs most likely to get a new shortage report in the next 60 days.",
    navShort: "Shortages",
    navProof: "Does it work?",
    navStock: "My stock",
    noteJump: "Create patient note",
    navAlerts: "Changes",
    patientOpen: "Patient app ↗",
    patientCard: "Plain-language answers for the people you serve.",
    patientView: "Patient view",
    patientSoon: "coming soon",
    search: "Search any drug, ingredient or DIN",
    searchBtn: "Search",
    dataDate: (d: string) => `Data from Health Canada, ${d}`,
    statHigh: "High risk",
    statRising: "Rising",
    statShort: "Short or expected short",
    statReports: "Shortage reports analysed",
    watchTitle: "Watchlist",
    watchSub: "Drugs likely to have a shortage reported in the next 60 days",
    all: "All",
    high: "High",
    rising: "Rising",
    low: "Low",
    shortNow: "Short now",
    anticipated: "Shortage expected",
    filter: "Filter this list",
    firstOnly: "Never short before",
    firstNote: "No shortage reported since 2017, so looking at past shortages can’t flag these. The reasons come from the maker, the ingredient and similar products.",
    thDrug: "Drug",
    thMaker: "Maker",
    thRisk: "Risk",
    thWhy: "Main reason",
    thReason: "Reason given",
    thSince: "Since",
    thEnd: "Expected end",
    thRepl: "Replacements",
    why: "Why",
    open: "Open",
    showMore: (n: number) => `Show ${n} more`,
    noMatch: "No drugs match.",
    shortTitle: "Short or expected short in Canada",
    shortSub: "Shortages reported by manufacturers to Health Canada that are still open",
    tier3: "Tier 3: highest impact",
    unknown: "Not given",
    none: "None found",
    back: "← Back",
    din: "DIN",
    status: "Status",
    riskTitle: "Shortage risk, next 60 days",
    levelMeaning: (lv: string, hit: number, times: number, years: string) =>
      `In testing on ${years}, drugs rated ${lv} had a shortage reported within 60 days ${hit}% of the time: ${times}× the average drug.`,
    whyTitle: "Why it’s flagged",
    whyLowTitle: "What we see",
    whyNone: "No strong warning signs right now.",
    reportTitle: "Current shortage report",
    reportId: "Report",
    viewReport: "View on Health Canada’s site ↗",
    supplyTitle: "Supply picture",
    sameIngredient: "Products with this ingredient",
    makers: "Makers",
    shortAmong: "Short or expected short",
    usShort: "Also short in the US",
    usShortNote: "The US FDA lists this ingredient as in shortage right now.",
    usNo: "Not on the US shortage list",
    replTitle: "Possible replacements",
    replSub: "Approved by Health Canada, same active ingredient, route and release type (long-acting is never matched with regular). Same strength first, then lowest risk. A pharmacist decides every change.",
    replNone: "No other approved product with this ingredient, route and release type is available right now.",
    sameStrength: "Same strength",
    diffStrength: "Different strength",
    diffForm: "Different form",
    footer: "Decision support, not medical advice. Emergency? Call 911.",
    proofTitle: "Does it work?",
    proofSub:
      "We trained the model only on 2018–2022, then asked it to predict months it had never seen. We compare it with a simple rule anyone could use: “drugs that ran short before will run short again.”",
    proofHeld: (years: string) => `${years}: held out, never used for any design choice`,
    proofTest: "2023–24: used while choosing signals, so slightly optimistic",
    mModel: "Supplyline",
    mBase: "Simple rule",
    mRoc: "Ranking quality (ROC-AUC, 0.5 = guessing)",
    mPr: (base: number) => `Precision–recall (PR-AUC, guessing = ${base})`,
    mTop: "Top-100 watchlist: share that really ran short",
    levelsTitle: "What the risk levels mean",
    levelRow: (pct: number, hit: number, times: number) =>
      `${pct}% of drugs · ${hit}% had a shortage reported within 60 days · ${times}× average`,
    signalsTitle: "Strongest warning signs",
    fairTitle: "The harder questions",
    fairSub: (y: string) => `Same held-out test, ${y}.`,
    fairRuleQ: "Would the simple rule do as well?",
    fairRule: (m: number, r: number) =>
      `Nearly, for picking the riskiest drugs. Give both the same number of drugs and High finds shortages ${m}× as often as average; the simple rule, ${r}×.`,
    fairFirstQ: "And drugs that never ran short before?",
    fairFirst: (roc: number, times: number) =>
      `This is where the model earns its place. The simple rule can’t rank them at all (0.5, a coin flip). Supplyline scores ${roc}, and the ones it flagged were ${times}× as likely to run short as the average never-short drug.`,
    fairFirstMiss: (hit: number, caught: number) => `Still hard: ${hit}% of those flags came true, and they caught ${caught}% of first-time shortages.`,
    fairMissQ: "How much does it miss?",
    fairMiss: (h: number, hr: number) =>
      `High catches ${h}% of upcoming shortage reports; High and Rising together, ${hr}%. A “Low” rating is not a promise.`,
    limitsTitle: "Limits, stated plainly",
    limits: [
      "Most shortage reports are filed when a shortage starts, so Supplyline predicts reports, not the stock on your shelf.",
      "Health Canada’s product list only includes drugs on the market today, so drugs discontinued since 2018 are missing from training.",
      "Sudden events, like a recall at one factory, give little warning and are often missed.",
      "US shortage data only covers current listings, so it is shown as context and not used by the model.",
    ],
  },
  fr: {
    homeAlt: "Accueil Supplyline",
    pharmacist: "Pharmacien",
    navWatch: "Liste de surveillance",
    dashH: ["À surveiller ", "ce mois-ci"],
    dashSub: "Les médicaments les plus susceptibles d’avoir une nouvelle déclaration de pénurie dans les 60 prochains jours.",
    navShort: "Pénuries",
    navProof: "Est-ce que ça marche?",
    navStock: "Mon stock",
    noteJump: "Créer une note patient",
    navAlerts: "Changements",
    patientOpen: "App patient ↗",
    patientCard: "Des réponses en langage simple pour vos patients.",
    patientView: "Vue patient",
    patientSoon: "bientôt",
    search: "Chercher un médicament, un ingrédient ou un DIN",
    searchBtn: "Chercher",
    dataDate: (d: string) => `Données de Santé Canada, ${d}`,
    statHigh: "Risque élevé",
    statRising: "En hausse",
    statShort: "En pénurie ou prévue",
    statReports: "Déclarations de pénurie analysées",
    watchTitle: "Liste de surveillance",
    watchSub: "Médicaments susceptibles de faire l’objet d’une pénurie déclarée dans les 60 prochains jours",
    all: "Tous",
    high: "Élevé",
    rising: "En hausse",
    low: "Faible",
    shortNow: "En pénurie",
    anticipated: "Pénurie prévue",
    filter: "Filtrer cette liste",
    firstOnly: "Jamais en pénurie avant",
    firstNote: "Aucune pénurie déclarée depuis 2017 : l’historique ne peut donc pas les signaler. Les raisons viennent du fabricant, de l’ingrédient et de produits semblables.",
    thDrug: "Médicament",
    thMaker: "Fabricant",
    thRisk: "Risque",
    thWhy: "Raison principale",
    thReason: "Raison déclarée",
    thSince: "Depuis",
    thEnd: "Fin prévue",
    thRepl: "Remplacements",
    why: "Pourquoi",
    open: "Ouvrir",
    showMore: (n: number) => `Afficher ${n} de plus`,
    noMatch: "Aucun médicament ne correspond.",
    shortTitle: "En pénurie ou en pénurie prévue au Canada",
    shortSub: "Pénuries déclarées par les fabricants à Santé Canada et toujours en cours",
    tier3: "Niveau 3 : impact le plus élevé",
    unknown: "Non précisé",
    none: "Aucun",
    back: "← Retour",
    din: "DIN",
    status: "Statut",
    riskTitle: "Risque de pénurie, 60 prochains jours",
    levelMeaning: (lv: string, hit: number, times: number, years: string) =>
      `Lors des tests sur ${years}, les médicaments classés « ${lv} » ont eu une pénurie déclarée dans les 60 jours ${fmtNum(hit, "fr")} % du temps : ${fmtNum(times, "fr")} fois la moyenne.`,
    whyTitle: "Pourquoi il est signalé",
    whyLowTitle: "Ce que nous voyons",
    whyNone: "Aucun signal d’alerte important pour l’instant.",
    reportTitle: "Déclaration de pénurie en cours",
    reportId: "Déclaration",
    viewReport: "Voir sur le site de Santé Canada ↗",
    supplyTitle: "Approvisionnement",
    sameIngredient: "Produits avec cet ingrédient",
    makers: "Fabricants",
    shortAmong: "En pénurie ou prévue",
    usShort: "Aussi en pénurie aux États-Unis",
    usShortNote: "La FDA américaine indique que cet ingrédient est en pénurie en ce moment.",
    usNo: "Absent de la liste des pénuries américaines",
    replTitle: "Remplacements possibles",
    replSub:
      "Approuvés par Santé Canada, même ingrédient actif, même voie et même type de libération (une version à action prolongée n’est jamais associée à une version ordinaire). Même teneur d’abord, puis risque le plus faible. Le pharmacien décide de chaque changement.",
    replNone: "Aucun autre produit approuvé avec cet ingrédient, cette voie et ce type de libération n’est disponible en ce moment.",
    sameStrength: "Même teneur",
    diffStrength: "Teneur différente",
    diffForm: "Forme différente",
    footer: "Aide à la décision, pas un avis médical. Urgence? Composez le 911.",
    proofTitle: "Est-ce que ça marche?",
    proofSub:
      "Nous avons entraîné le modèle uniquement sur 2018–2022, puis lui avons demandé de prédire des mois qu’il n’avait jamais vus. Nous le comparons à une règle simple : « les médicaments déjà en pénurie le seront de nouveau ».",
    proofHeld: (years: string) => `${years} : mis de côté, jamais utilisé pour un choix de conception`,
    proofTest: "2023–2024 : utilisé pour choisir les signaux, donc un peu optimiste",
    mModel: "Supplyline",
    mBase: "Règle simple",
    mRoc: "Qualité du classement (ROC-AUC, 0,5 = au hasard)",
    mPr: (base: number) => `Précision–rappel (PR-AUC, au hasard = ${fmtNum(base, "fr")})`,
    mTop: "Liste des 100 premiers : part réellement en pénurie",
    levelsTitle: "Ce que veulent dire les niveaux de risque",
    levelRow: (pct: number, hit: number, times: number) =>
      `${fmtNum(pct, "fr")} % des médicaments · ${fmtNum(hit, "fr")} % ont eu une pénurie déclarée dans les 60 jours · ${fmtNum(times, "fr")} fois la moyenne`,
    signalsTitle: "Signaux d’alerte les plus forts",
    fairTitle: "Les questions plus difficiles",
    fairSub: (y: string) => `Même test sur des données mises de côté, ${y}.`,
    fairRuleQ: "La règle simple ferait-elle aussi bien?",
    fairRule: (m: number, r: number) =>
      `Presque, pour repérer les médicaments les plus à risque. À nombre égal de médicaments, le niveau Élevé trouve des pénuries ${fmtNum(m, "fr")} fois plus souvent que la moyenne; la règle simple, ${fmtNum(r, "fr")} fois.`,
    fairFirstQ: "Et les médicaments jamais en pénurie auparavant?",
    fairFirst: (roc: number, times: number) =>
      `C’est là que le modèle est vraiment utile. La règle simple ne peut pas les classer (0,5, comme à pile ou face). Supplyline obtient ${fmtNum(roc, "fr")}, et ceux qu’il a signalés étaient ${fmtNum(times, "fr")} fois plus susceptibles de manquer que la moyenne de ce groupe.`,
    fairFirstMiss: (hit: number, caught: number) =>
      `Cela reste difficile : ${fmtNum(hit, "fr")} % de ces alertes se sont confirmées, et elles ont détecté ${fmtNum(caught, "fr")} % des premières pénuries.`,
    fairMissQ: "Qu’est-ce qui lui échappe?",
    fairMiss: (h: number, hr: number) =>
      `Le niveau Élevé détecte ${fmtNum(h, "fr")} % des déclarations à venir; Élevé et En hausse ensemble, ${fmtNum(hr, "fr")} %. Un risque « Faible » n’est pas une promesse.`,
    limitsTitle: "Limites, en toute franchise",
    limits: [
      "La plupart des déclarations sont faites au début d’une pénurie : Supplyline prédit les déclarations, pas le stock sur vos tablettes.",
      "La liste de Santé Canada ne contient que les médicaments commercialisés aujourd’hui : ceux retirés depuis 2018 manquent à l’entraînement.",
      "Les événements soudains, comme un rappel dans une usine, donnent peu d’avertissement et sont souvent manqués.",
      "Les données américaines ne couvrent que les pénuries actuelles : elles sont affichées comme contexte, sans être utilisées par le modèle.",
    ],
  },
} as const;

export function fmtNum(n: number, lang: Lang): string {
  return n.toLocaleString(lang === "fr" ? "fr-CA" : "en-CA");
}

export function fmtDate(iso: string | null | undefined, lang: Lang): string {
  if (!iso) return "—";
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA", { year: "numeric", month: "short", day: "numeric" });
}

/** 'APO-GABAPENTIN' -> 'Apo-Gabapentin'; keeps short codes like USP and units as they are. */
export function nice(s: string | null | undefined): string {
  if (!s) return "";
  return s
    .toLowerCase()
    .replace(/(^|[\s\-/(+])([a-zàâçéèêëîïôûùüÿ])/g, (_, a, b) => a + b.toUpperCase())
    .replace(/\b(Ulc|Bgp|Usp|Bp|Ph\.?eur|Hcl|Iv|Im|Xl|Sr|Cr|Er|Er|Dr|Ec|Od|Mg|Ml|Mcg)\b/g, (m) => m.toUpperCase())
    .replace(/\bMG\b/g, "mg")
    .replace(/\bML\b/g, "mL")
    .replace(/\bMCG\b/g, "mcg");
}

/** Health Canada reason codes, translated. */
const REPORT_REASONS: Record<string, { en: string; fr: string }> = {
  "Disruption of the manufacture of the drug.": {
    en: "Manufacturing problem",
    fr: "Problème de fabrication",
  },
  "Demand increase for the drug.": { en: "Higher demand", fr: "Hausse de la demande" },
  "Delay in shipping of the drug.": { en: "Shipping delay", fr: "Retard d’expédition" },
  "Shortage of an active ingredient.": { en: "Active ingredient shortage", fr: "Pénurie d’ingrédient actif" },
  "Shortage of an inactive ingredient or component.": {
    en: "Inactive ingredient or component shortage",
    fr: "Pénurie d’ingrédient inactif ou de composant",
  },
  "Requirements related to complying with good manufacturing practices.": {
    en: "Manufacturing quality requirements",
    fr: "Exigences de bonnes pratiques de fabrication",
  },
  "Other (Please describe in comments)": { en: "Other", fr: "Autre" },
};

export function reportReason(r: string | null | undefined, lang: Lang): string {
  if (!r) return T[lang].unknown;
  return REPORT_REASONS[r]?.[lang] ?? r;
}

export function levelLabel(level: string | undefined, lang: Lang): string {
  const t = T[lang];
  return level === "high" ? t.high : level === "rising" ? t.rising : t.low;
}

/** Turn one model reason (feature key + its real value) into a sentence. */
export function reasonText(key: string, value: number, company: string, lang: Lang): string {
  const v = Math.round(value);
  const n = fmtNum(v, lang);
  const pct = fmtNum(Math.round(value * 100), lang);
  const co = nice(company);
  const s = (one: string, many: string) => (v === 1 ? one : many);
  const en: Record<string, string> = {
    co_n_90: `${co} filed ${n} shortage ${s("report", "reports")} in the last 90 days`,
    co_n_30: `${co} filed ${n} shortage ${s("report", "reports")} in the last 30 days`,
    co_n_365: `${co} filed ${n} shortage ${s("report", "reports")} in the past year`,
    co_open_now: `${co} has ${n} ${s("product", "products")} short or expected to run short`,
    co_open_share: `${pct}% of ${co}’s products are short or expected to run short`,
    comol_open_now: `${n} other ${s("version", "versions")} of this drug from the same maker ${s("is", "are")} short or expected to run short`,
    comol_n_90: `The same maker reported ${n} ${s("shortage", "shortages")} for other versions of this drug in the last 90 days`,
    din_n_past: `This product has had ${n} shortage ${s("report", "reports")} since 2017`,
    din_n_365: `This product had ${n} shortage ${s("report", "reports")} in the past year`,
    din_days_since_last: `Its last shortage ended ${n} ${s("day", "days")} ago`,
    din_mean_duration: `Its past shortages lasted ${n} days on average`,
    mol_open_now: `${n} other ${s("product", "products")} with this ingredient ${s("is", "are")} short or expected to run short`,
    mol_open_share: `${pct}% of products with this ingredient are short or expected to run short`,
    mol_n_30: `${n} shortage ${s("report", "reports")} for this ingredient in the last 30 days`,
    mol_n_90: `${n} shortage ${s("report", "reports")} for this ingredient in the last 90 days`,
    mol_n_365: `${n} shortage ${s("report", "reports")} for this ingredient in the past year`,
    mol_n_products: `Only ${n} ${s("product", "products")} with this ingredient on the market`,
    mol_n_companies: `Only ${n} ${s("maker", "makers")} of this ingredient`,
    atc_open_now: `${n} ${s("drug", "drugs")} in the same drug class ${s("is", "are")} short or expected to run short`,
    atc_n_90: `${n} shortage ${s("report", "reports")} in the same drug class in the last 90 days`,
    injectable: `Injectable drugs run short more often`,
  };
  const fr: Record<string, string> = {
    co_n_90: `${co} a déclaré ${n} ${s("pénurie", "pénuries")} au cours des 90 derniers jours`,
    co_n_30: `${co} a déclaré ${n} ${s("pénurie", "pénuries")} au cours des 30 derniers jours`,
    co_n_365: `${co} a déclaré ${n} ${s("pénurie", "pénuries")} au cours de la dernière année`,
    co_open_now: `${co} a ${n} ${s("produit", "produits")} en pénurie ou en pénurie prévue`,
    co_open_share: `${pct} % des produits de ${co} sont en pénurie ou en pénurie prévue`,
    comol_open_now: `${n} ${s("autre version", "autres versions")} de ce médicament du même fabricant ${s("est", "sont")} en pénurie ou en pénurie prévue`,
    comol_n_90: `Le même fabricant a déclaré ${n} ${s("pénurie", "pénuries")} pour d’autres versions de ce médicament au cours des 90 derniers jours`,
    din_n_past: `Ce produit a fait l’objet de ${n} ${s("déclaration", "déclarations")} de pénurie depuis 2017`,
    din_n_365: `Ce produit a fait l’objet de ${n} ${s("déclaration", "déclarations")} de pénurie au cours de la dernière année`,
    din_days_since_last: `Sa dernière pénurie a pris fin il y a ${n} ${s("jour", "jours")}`,
    din_mean_duration: `Ses pénuries passées ont duré ${n} jours en moyenne`,
    mol_open_now: `${n} ${s("autre produit", "autres produits")} avec cet ingrédient ${s("est", "sont")} en pénurie ou en pénurie prévue`,
    mol_open_share: `${pct} % des produits avec cet ingrédient sont en pénurie ou en pénurie prévue`,
    mol_n_30: `${n} ${s("déclaration", "déclarations")} de pénurie pour cet ingrédient au cours des 30 derniers jours`,
    mol_n_90: `${n} ${s("déclaration", "déclarations")} de pénurie pour cet ingrédient au cours des 90 derniers jours`,
    mol_n_365: `${n} ${s("déclaration", "déclarations")} de pénurie pour cet ingrédient au cours de la dernière année`,
    mol_n_products: `Seulement ${n} ${s("produit", "produits")} avec cet ingrédient sur le marché`,
    mol_n_companies: `Seulement ${n} ${s("fabricant", "fabricants")} de cet ingrédient`,
    atc_open_now: `${n} ${s("médicament", "médicaments")} de la même classe ${s("est", "sont")} en pénurie ou en pénurie prévue`,
    atc_n_90: `${n} ${s("déclaration", "déclarations")} de pénurie dans la même classe au cours des 90 derniers jours`,
    injectable: `Les médicaments injectables sont plus souvent en pénurie`,
  };
  return (lang === "fr" ? fr : en)[key] ?? key;
}

/** Short names for model signals (the Proof page). */
export const SIGNAL_NAMES: Record<string, { en: string; fr: string }> = {
  co_n_90: { en: "Maker’s shortage reports, last 90 days", fr: "Déclarations du fabricant, 90 derniers jours" },
  co_n_365: { en: "Maker’s shortage reports, past year", fr: "Déclarations du fabricant, dernière année" },
  co_n_30: { en: "Maker’s shortage reports, last 30 days", fr: "Déclarations du fabricant, 30 derniers jours" },
  din_days_since_last: { en: "Days since this product’s last shortage", fr: "Jours depuis la dernière pénurie du produit" },
  din_n_past: { en: "This product’s past shortages", fr: "Pénuries passées du produit" },
  din_n_365: { en: "This product’s shortages, past year", fr: "Pénuries du produit, dernière année" },
  din_mean_duration: { en: "How long its past shortages lasted", fr: "Durée de ses pénuries passées" },
  comol_n_90: { en: "Same maker, same drug: reports in last 90 days", fr: "Même fabricant, même médicament : 90 derniers jours" },
  comol_n_products: { en: "Versions of this drug from the same maker", fr: "Versions de ce médicament du même fabricant" },
  comol_open_now: { en: "Same maker, same drug: short or expected", fr: "Même fabricant, même médicament : en pénurie ou prévue" },
  co_n_products: { en: "Size of the maker’s product range", fr: "Taille de la gamme du fabricant" },
  co_open_now: { en: "Maker’s products short or expected", fr: "Produits du fabricant en pénurie ou prévue" },
  co_open_share: { en: "Share of maker’s products short or expected", fr: "Part des produits du fabricant en pénurie ou prévue" },
  mol_n_90: { en: "Reports for this ingredient, last 90 days", fr: "Déclarations pour cet ingrédient, 90 derniers jours" },
  mol_n_products: { en: "Products with this ingredient", fr: "Produits avec cet ingrédient" },
};
